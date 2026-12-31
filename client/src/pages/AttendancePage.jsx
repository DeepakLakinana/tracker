import React, { useMemo, useState } from 'react';
import { Check, Copy, Plus, ShieldAlert, ShieldCheck, Trash2 } from 'lucide-react';
import { useAppData } from '../context/AppDataContext.jsx';
import { computeAttendanceStats } from '../utils/studyMath.js';
import { formatShortDate } from '../utils/istDate.js';
import { Button, Input, Modal, Select, Tag } from '../components/ui.jsx';

const STATUS_META = {
  present: { label: 'Present', tone: 'safe' },
  absent: { label: 'Absent', tone: 'risk' },
  ieee_od: { label: 'IEEE (Claim)', tone: 'gold' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

const OD_STATUS_ORDER = ['pending_letter', 'submitted', 'claimed'];
const OD_LABELS = {
  pending_letter: 'Pending letter',
  submitted: 'Submitted',
  claimed: 'Claimed ✓',
};

export default function AttendancePage() {
  const { data, settings, todayIST, upsertRecord, deleteRecord } = useAppData();
  const [section, setSection] = useState('overview'); // overview | log | ieee
  const [copied, setCopied] = useState(false);
  const [copyErr, setCopyErr] = useState('');

  // Quick-log modal from subject card (+)
  const [quickTarget, setQuickTarget] = useState(null);
  const [quickType, setQuickType] = useState('class'); // class | double_class | lab
  const [quickDate, setQuickDate] = useState(todayIST);
  const [quickNote, setQuickNote] = useState('');

  const subjects = useMemo(
    () => (data.subjects || []).filter((s) => s.isActive !== false),
    [data.subjects]
  );

  const subjectById = useMemo(
    () => new Map(subjects.map((s) => [s.clientId, s])),
    [subjects]
  );

  const logs = data.attendanceLogs || [];

  const subjectCards = useMemo(() => {
    return subjects.map((subj) => {
      const subLogs = logs.filter((l) => l.subjectId === subj.clientId);
      const stats = computeAttendanceStats({
        openingPresent: subj.openingPresent || 0,
        openingTotal: subj.openingTotal || 0,
        logs: subLogs,
      });
      return { subj, stats };
    });
  }, [subjects, logs]);

  const overall = useMemo(() => {
    let openP = 0;
    let openT = 0;
    for (const s of subjects) {
      openP += Math.max(0, Math.trunc(Number(s.openingPresent) || 0));
      openT += Math.max(Math.trunc(Number(s.openingPresent) || 0), Math.trunc(Number(s.openingTotal) || 0));
    }
    const activeLogs = logs.filter((l) => subjectById.has(l.subjectId));
    return computeAttendanceStats({ openingPresent: openP, openingTotal: openT, logs: activeLogs });
  }, [subjects, subjectById, logs]);

  const ieeeOdLogs = useMemo(
    () =>
      logs
        .filter((l) => l.status === 'ieee_od' && subjectById.has(l.subjectId))
        .sort((a, b) => b.date.localeCompare(a.date) || (b.clientUpdatedAt || '').localeCompare(a.clientUpdatedAt || '')),
    [logs, subjectById]
  );

  const sortedLogs = useMemo(
    () =>
      logs
        .filter((l) => subjectById.has(l.subjectId))
        .sort((a, b) => b.date.localeCompare(a.date) || (b.clientUpdatedAt || '').localeCompare(a.clientUpdatedAt || '')),
    [logs, subjectById]
  );

  const cycleOdStatus = (log) => {
    const idx = OD_STATUS_ORDER.indexOf(log.ieeeClaimStatus || 'pending_letter');
    const next = OD_STATUS_ORDER[(idx + 1) % OD_STATUS_ORDER.length];
    upsertRecord('attendanceLogs', { ...log, ieeeClaimStatus: next });
  };

  const handleCopyIeeeLetter = async () => {
    const pending = ieeeOdLogs.filter((l) => l.ieeeClaimStatus !== 'claimed');
    const rows = pending.length > 0 ? pending : ieeeOdLogs;
    const lines = [
      'IEEE Attendance Claim Dates:',
      '',
      ...rows.map((l) => {
        const s = subjectById.get(l.subjectId);
        const typeLabel = l.sessionType === 'lab' ? 'Lab' : 'Class';
        const hrs = Math.max(1, Math.trunc(Number(l.hours) || 1));
        return `• ${l.date} (${formatShortDate(l.date)}) — ${typeLabel} (${hrs} hr${hrs === 1 ? '' : 's'}) — ${s ? `${s.code} ${s.name}` : 'Subject'}${l.note ? ` [${l.note}]` : ''} (${OD_LABELS[l.ieeeClaimStatus || 'pending_letter']})`;
      }),
      '',
      `Total hours to claim: ${rows.reduce((sum, l) => sum + Math.max(1, Math.trunc(Number(l.hours) || 1)), 0)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setCopyErr('');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyErr('Clipboard blocked on this browser — use HTTPS or copy manually.');
    }
  };

  const openQuickLog = (subj) => {
    setQuickTarget(subj);
    setQuickType('class');
    setQuickDate(todayIST);
    setQuickNote('');
  };

  const handleQuickLog = (quickStatus) => {
    if (!quickTarget) return;
    upsertRecord('attendanceLogs', {
      date: quickDate,
      subjectId: quickTarget.clientId,
      period: 1,
      sessionType: quickType === 'lab' ? 'lab' : 'class',
      hours: quickType === 'class' ? 1 : 2,
      status: quickStatus,
      ieeeClaimStatus: 'pending_letter',
      note: quickNote.trim(),
    });
    setQuickTarget(null);
  };

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="comic-card-red p-5">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <Tag tone="red">85% Eligibility Shield</Tag>
          <Tag tone={settings.attendanceEnabled ? 'safe' : 'gold'}>
            {settings.attendanceEnabled ? 'Active' : 'Paused'}
          </Tag>
        </div>
        <h1 className="text-2xl font-bold text-ink">85% Shield & IEEE Claims</h1>
        <p className="mt-1 text-sm text-ink-soft">
          Track daily classes, cancelled periods, confirmed % vs with-IEEE-claimed %, and copy claim dates.
        </p>
      </div>

      {/* Overall stat strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className={overall.status === 'risk' ? 'comic-card-red p-4' : 'comic-card p-4'}>
          <p className="font-mono text-[11px] uppercase text-ink-soft">Confirmed %</p>
          <p
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              overall.status === 'risk'
                ? 'text-risk'
                : overall.status === 'warn'
                  ? 'text-warn'
                  : 'text-safe'
            }`}
          >
            {overall.confirmedPct.toFixed(1)}%
          </p>
          <p className="font-mono text-[11px] text-ink-soft tabular-nums">
            {overall.confirmedPresent}/{overall.total} hrs
          </p>
        </div>

        <div className="comic-card-gold p-4">
          <p className="font-mono text-[11px] uppercase text-ink-soft">If claimed</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-warn">
            {overall.ifOdApprovedPct.toFixed(1)}%
          </p>
          <p className="font-mono text-[11px] text-ink-soft tabular-nums">
            {overall.pendingOdCount} pending claim{overall.pendingOdCount === 1 ? '' : 's'}
          </p>
        </div>

        <div className="comic-card p-4">
          <p className="font-mono text-[11px] uppercase text-ink-soft">
            {overall.status === 'risk' ? 'Must attend' : 'Safe skips'}
          </p>
          <p
            className={`mt-1 font-mono text-2xl font-bold tabular-nums ${
              overall.status === 'risk' ? 'text-risk' : 'text-safe'
            }`}
          >
            {overall.status === 'risk' ? overall.classesNeeded : overall.safeSkips}
          </p>
          <p className="text-[11px] text-ink-soft">
            {overall.status === 'risk' ? 'periods to hit 85%' : 'periods safely'}
          </p>
        </div>

        <div className="comic-card p-4">
          <p className="font-mono text-[11px] uppercase text-ink-soft">Cancelled</p>
          <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-ink">
            {overall.cancelledCount}
          </p>
          <p className="text-[11px] text-ink-soft">Excluded from math</p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Subject Shields' },
          { id: 'log', label: `History (${sortedLogs.length})` },
          { id: 'ieee', label: `IEEE Claims (${ieeeOdLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSection(tab.id)}
            className={`min-h-[40px] rounded-xl border-2 px-4 text-xs font-bold comic-press ${
              section === tab.id
                ? 'border-[#0A0A0C] bg-[#2563EB] text-white shadow-comic-sm'
                : 'border-border bg-surface text-ink-soft hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {section === 'overview' ? (
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {subjectCards.map(({ subj, stats }) => (
            <article
              key={subj.clientId}
              className={`p-4 space-y-3 ${
                stats.status === 'risk'
                  ? 'comic-card-red'
                  : stats.status === 'warn'
                    ? 'comic-card-gold'
                    : 'comic-card'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono text-xs font-bold text-accent">{subj.code}</span>
                  <h2 className="line-clamp-2 break-words text-sm font-bold text-ink">{subj.name}</h2>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openQuickLog(subj)}
                    aria-label={`Log attendance for ${subj.code}`}
                    title={`Log ${subj.code}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#0A0A0C] bg-[#2563EB] text-white shadow-comic-sm comic-press hover:opacity-95"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {stats.status === 'risk' ? (
                    <ShieldAlert className="h-5 w-5 shrink-0 text-risk" aria-hidden="true" />
                  ) : (
                    <ShieldCheck
                      className={`h-5 w-5 shrink-0 ${stats.status === 'warn' ? 'text-warn' : 'text-safe'}`}
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-surface-muted/70 p-3 font-mono text-xs tabular-nums">
                <div>
                  <p className="text-[10px] uppercase text-ink-soft">Confirmed</p>
                  <p className="text-lg font-bold text-ink">{stats.confirmedPct.toFixed(1)}%</p>
                  <p className="text-[10px] text-ink-soft">
                    {stats.confirmedPresent}/{stats.total}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase text-ink-soft">If claimed</p>
                  <p className="text-lg font-bold text-warn">{stats.ifOdApprovedPct.toFixed(1)}%</p>
                  <p className="text-[10px] text-ink-soft">
                    {stats.ifOdApprovedPresent}/{stats.total}
                  </p>
                </div>
              </div>

              <div className="text-xs">
                <span className={stats.status === 'risk' ? 'font-bold text-risk' : 'font-semibold text-safe'}>
                  {stats.total === 0
                    ? 'No classes counted yet'
                    : stats.status === 'risk'
                      ? `Attend ${stats.classesNeeded} period${stats.classesNeeded === 1 ? '' : 's'} to hit 85%`
                      : `Can skip ${stats.safeSkips} period${stats.safeSkips === 1 ? '' : 's'} safely`}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {section === 'log' ? (
        <div className="space-y-4">
          {sortedLogs.length === 0 ? (
            <p className="comic-card p-5 text-sm text-ink-soft">
              No attendance logged yet. Tap <span className="font-bold text-ink">+</span> on any subject card to add a class or lab.
            </p>
          ) : (
            <div className="comic-card divide-y divide-border">
              {sortedLogs.map((l) => {
                const s = subjectById.get(l.subjectId);
                const meta = STATUS_META[l.status] || STATUS_META.present;
                const hrs = Math.max(1, Math.trunc(Number(l.hours) || 1));
                const typeLabel = l.sessionType === 'lab' ? 'Lab' : 'Class';
                return (
                  <div key={l.clientId} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-semibold text-ink">
                        <span className="font-mono text-xs text-accent">{s?.code || 'SUBJ'}</span> · {typeLabel} · {hrs} hr{hrs === 1 ? '' : 's'}
                      </p>
                      <p className="text-xs text-ink-soft">
                        <span className="font-mono tabular-nums">{formatShortDate(l.date)}</span>
                        {l.note ? ` · ${l.note}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Tag tone={meta.tone}>{meta.label}</Tag>
                      <button
                        type="button"
                        onClick={() => deleteRecord('attendanceLogs', l.clientId)}
                        aria-label="Delete attendance log"
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-soft hover:bg-risk/15 hover:text-risk"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {section === 'ieee' ? (
        <div className="space-y-4">
          <div className="comic-card-gold p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink">IEEE Attendance Claim List</h2>
              <p className="text-xs text-ink-soft">
                Unapproved dates count as absent in Confirmed %, and present in If claimed %.
              </p>
            </div>
            <Button variant="gold" size="sm" onClick={handleCopyIeeeLetter} disabled={ieeeOdLogs.length === 0}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy for letter'}
            </Button>
            {copyErr ? <p className="w-full text-xs font-semibold text-risk">{copyErr}</p> : null}
          </div>

          {ieeeOdLogs.length === 0 ? (
            <p className="comic-card p-5 text-sm text-ink-soft">
              Tap <span className="font-bold text-ink">+</span> on a subject card and choose <span className="font-bold text-ink">IEEE (Claim)</span> — it appears right here.
            </p>
          ) : (
            <div className="comic-card divide-y divide-border">
              {ieeeOdLogs.map((l) => {
                const s = subjectById.get(l.subjectId);
                const st = l.ieeeClaimStatus || 'pending_letter';
                const hrs = Math.max(1, Math.trunc(Number(l.hours) || 1));
                const typeLabel = l.sessionType === 'lab' ? 'Lab' : 'Class';
                return (
                  <div key={l.clientId} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-bold text-ink">
                        <span className="font-mono text-xs text-accent">{s?.code || 'SUBJ'}</span> · {formatShortDate(l.date)} · {typeLabel} ({hrs} hr{hrs === 1 ? '' : 's'})
                      </p>
                      <p className="text-xs text-ink-soft">{l.note || 'IEEE event duty'}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => cycleOdStatus(l)}
                      className="inline-flex min-h-[44px] flex-col items-end justify-center gap-0.5 px-1 transition-transform active:scale-95"
                    >
                      <Tag tone={st === 'claimed' ? 'safe' : st === 'submitted' ? 'blue' : 'gold'}>
                        {OD_LABELS[st]}
                      </Tag>
                      <span className="text-[10px] text-ink-soft">Update status</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      <Modal
        open={Boolean(quickTarget)}
        onClose={() => setQuickTarget(null)}
        title={quickTarget ? `Log ${quickTarget.code}` : 'Log attendance'}
      >
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              id="quick-att-date"
              label="Date"
              type="date"
              value={quickDate}
              onChange={(e) => setQuickDate(e.target.value)}
              className="font-mono tabular-nums"
            />
            <Select
              id="quick-att-type"
              label="Type"
              value={quickType}
              onChange={(e) => setQuickType(e.target.value)}
            >
              <option value="class">Class (1 period · 55m)</option>
              <option value="double_class">Double Class (2 periods)</option>
              <option value="lab">Lab (2 hrs)</option>
            </Select>
          </div>
          <Input
            id="quick-att-note"
            label="Note (optional)"
            value={quickNote}
            onChange={(e) => setQuickNote(e.target.value)}
            placeholder="Event name or reason…"
          />
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={() => handleQuickLog('present')}>Present</Button>
            <Button variant="red" onClick={() => handleQuickLog('absent')}>Absent</Button>
            <Button variant="gold" onClick={() => handleQuickLog('ieee_od')}>IEEE (Claim)</Button>
            <Button variant="secondary" onClick={() => handleQuickLog('cancelled')}>Cancelled</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
