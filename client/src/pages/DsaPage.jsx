import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Circle,
  ExternalLink,
  Flame,
  PlayCircle,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext.jsx';
import { APNA_COLLEGE_DSA_MODULES } from '../data/apnaCollegeDsa.js';
import {
  APNA_COLLEGE_DAILY_PLAN,
  DAILY_PLAN_PHASES,
  computeExamAwareSchedule,
} from '../data/apnaCollegeDailyPlan.js';
import { LEETCODE_MAP } from '../data/leetcodeMap.js';
import { computeNextReview, SR_INTERVALS_DAYS } from '../utils/studyMath.js';
import { addDaysDateOnly, diffDaysDateOnly, formatShortDate } from '../utils/istDate.js';
import { Button, Input, Modal, Select, Tag } from '../components/ui.jsx';

const MISTAKE_TAGS = ['Wrong Pattern', 'Edge Case', 'TLE', 'Bug'];

export default function DsaPage() {
  const { data, settings, todayIST, upsertRecord, deleteRecord, updateSettings } = useAppData();
  const [section, setSection] = useState('daily'); // daily | practice | reviews
  const [phaseFilter, setPhaseFilter] = useState('All');
  const [expandedDoneDays, setExpandedDoneDays] = useState({});
  const planStartDate = useMemo(() => {
    if (settings?.dsaPlanStartDate && /^\d{4}-\d{2}-\d{2}$/.test(settings.dsaPlanStartDate)) {
      return settings.dsaPlanStartDate;
    }
    try {
      const saved = localStorage.getItem('bench:dsa-plan-start');
      if (saved && /^\d{4}-\d{2}-\d{2}$/.test(saved)) return saved;
    } catch {
      // ignore storage errors
    }
    return '2027-01-01';
  }, [settings?.dsaPlanStartDate]);

  const scheduleByDay = useMemo(
    () =>
      computeExamAwareSchedule(
        APNA_COLLEGE_DAILY_PLAN,
        planStartDate,
        addDaysDateOnly,
        diffDaysDateOnly
      ),
    [planStartDate]
  );
  const updatePlanStartDate = (nextDate) => {
    if (!nextDate) return;
    updateSettings({ dsaPlanStartDate: nextDate });
    try {
      localStorage.setItem('bench:dsa-plan-start', nextDate);
    } catch {
      // ignore storage errors
    }
  };
  const [selectedModId, setSelectedModId] = useState('oops');
  const [diffFilter, setDiffFilter] = useState('All');
  const [modNoteDraft, setModNoteDraft] = useState('');
  const [modNoteSaved, setModNoteSaved] = useState('');
  const [modNoteDirty, setModNoteDirty] = useState(false);
  const [showNoteBox, setShowNoteBox] = useState(false);
  const [updateStageOnEdit, setUpdateStageOnEdit] = useState(false);

  // Log problem modal
  const [logTarget, setLogTarget] = useState(null);
  const [outcome, setOutcome] = useState('clean');
  const [mistakeTag, setMistakeTag] = useState('');
  const [timeMinutes, setTimeMinutes] = useState('20');
  const [insightNote, setInsightNote] = useState('');

  // Custom problem modal
  const [customOpen, setCustomOpen] = useState(false);
  const [cTitle, setCTitle] = useState('');
  const [cUrl, setCUrl] = useState('');
  const [cDiff, setCDiff] = useState('Medium');
  const [cPattern, setCPattern] = useState('');

  const progressByMod = useMemo(() => {
    const map = new Map();
    for (const p of data.dsaProgress || []) {
      map.set(p.moduleId, p);
    }
    return map;
  }, [data.dsaProgress]);

  // Day completion stored cleanly inside dsaProgress using moduleId = 'day-01'..'day-33'
  // insightNote holds JSON flags {"w":true,"s":false,"r":false} — zero schema changes, syncs offline!
  const getDayFlags = (dayNum) => {
    const modId = `day-${String(dayNum).padStart(2, '0')}`;
    const rec = progressByMod.get(modId);
    const planItem = APNA_COLLEGE_DAILY_PLAN.find((d) => d.day === dayNum);
    const isNotesOnly = Boolean(planItem?.notesOnly);
    let flags = { w: isNotesOnly, s: false, r: false };
    if (rec?.insightNote) {
      try {
        const parsed = JSON.parse(rec.insightNote);
        flags = { w: isNotesOnly ? true : Boolean(parsed.w), s: Boolean(parsed.s), r: Boolean(parsed.r) };
      } catch {
        // Ignore legacy plain string
      }
    }
    return { modId, rec, flags, complete: flags.w && flags.s && flags.r };
  };

  const toggleDayFlag = (dayNum, key) => {
    const { modId, rec, flags } = getDayFlags(dayNum);
    const nextFlags = { ...flags, [key]: !flags[key] };
    const allDone = nextFlags.w && nextFlags.s && nextFlags.r;
    const anyDone = nextFlags.w || nextFlags.s || nextFlags.r;
    upsertRecord('dsaProgress', {
      clientId: rec?.clientId || `dsa-${modId}`,
      moduleId: modId,
      status: allDone ? 'mastered' : anyDone ? 'practicing' : 'not_started',
      confidence: allDone ? 3 : anyDone ? 2 : 1,
      insightNote: JSON.stringify(nextFlags),
      updatedDate: todayIST,
    });
  };

  const completedDaysCount = useMemo(
    () => APNA_COLLEGE_DAILY_PLAN.filter((d) => getDayFlags(d.day).complete).length,
    [progressByMod]
  );

  const currentDayItem = useMemo(
    () =>
      APNA_COLLEGE_DAILY_PLAN.find((d) => !getDayFlags(d.day).complete) ||
      APNA_COLLEGE_DAILY_PLAN[APNA_COLLEGE_DAILY_PLAN.length - 1],
    [progressByMod]
  );

  const visibleDays = useMemo(
    () =>
      phaseFilter === 'All'
        ? APNA_COLLEGE_DAILY_PLAN
        : APNA_COLLEGE_DAILY_PLAN.filter((d) => d.phase === phaseFilter),
    [phaseFilter]
  );

  const getModProgress = (mod) =>
    progressByMod.get(mod.id) || {
      clientId: `dsa-mod-${mod.id}`,
      moduleId: mod.id,
      status: mod.defaultStatus,
      confidence: mod.defaultStatus === 'mastered' ? 3 : 1,
      insightNote: '',
      updatedDate: null,
    };

  const problemLogs = data.dsaProblemLogs || [];
  const latestLogByKey = useMemo(() => {
    const map = new Map();
    const sorted = [...problemLogs].sort((a, b) =>
      (b.clientUpdatedAt || b.solvedDate || '').localeCompare(a.clientUpdatedAt || a.solvedDate || '')
    );
    for (const log of sorted) {
      if (!map.has(log.problemKey)) map.set(log.problemKey, log);
    }
    return map;
  }, [problemLogs]);

  const reviewBuckets = useMemo(() => {
    const due = [];
    const upcoming = [];
    const retired = [];
    for (const log of latestLogByKey.values()) {
      if (log.retired) retired.push(log);
      else if (log.nextReviewDate && log.nextReviewDate <= todayIST) due.push(log);
      else if (log.nextReviewDate) upcoming.push(log);
    }
    due.sort((a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate));
    upcoming.sort((a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate));
    return { due, upcoming, retired };
  }, [latestLogByKey, todayIST]);

  const openLogModal = (prob, modId) => {
    const existing = latestLogByKey.get(prob.key);
    setLogTarget({ ...prob, moduleId: modId, existing });
    setOutcome(existing?.outcome || 'clean');
    setMistakeTag(existing?.mistakeTag || '');
    setTimeMinutes(existing?.timeMinutes ? String(existing.timeMinutes) : '20');
    setInsightNote(existing?.insightNote || '');
    setUpdateStageOnEdit(false);
  };

  const handleSaveLog = (e) => {
    e.preventDefault();
    if (!logTarget) return;
    const isEditing = Boolean(logTarget.existing);
    const prevStage = isEditing ? logTarget.existing.reviewStage : 0;
    const next = isEditing
      ? updateStageOnEdit
        ? computeNextReview({ currentStage: prevStage, outcome, today: todayIST })
        : {
            reviewStage: logTarget.existing.reviewStage,
            nextReviewDate: logTarget.existing.nextReviewDate,
            retired: Boolean(logTarget.existing.retired),
          }
      : {
          reviewStage: 0,
          nextReviewDate: addDaysDateOnly(todayIST, SR_INTERVALS_DAYS[0]),
          retired: false,
        };

    upsertRecord('dsaProblemLogs', {
      clientId: logTarget.existing?.clientId || `dsa-prob-${logTarget.key}`,
      problemKey: logTarget.key,
      moduleId: logTarget.moduleId,
      title: logTarget.title,
      url: logTarget.url || '',
      difficulty: logTarget.difficulty || 'Medium',
      pattern: logTarget.pattern || '',
      outcome,
      mistakeTag: outcome === 'clean' ? null : mistakeTag || null,
      insightNote: insightNote.trim(),
      timeMinutes: Math.max(0, Number(timeMinutes) || 0),
      solvedDate: isEditing ? (logTarget.existing.solvedDate || todayIST) : todayIST,
      reviewStage: next.reviewStage,
      nextReviewDate: next.nextReviewDate,
      retired: next.retired,
    });

    // Auto-check the day's Solve flag if all questions for that day are now logged
    if (logTarget.moduleId?.startsWith('day-')) {
      const dayNum = Number(logTarget.moduleId.replace('day-', ''));
      const dayItem = APNA_COLLEGE_DAILY_PLAN.find((d) => d.day === dayNum);
      if (dayItem) {
        const allSolved = dayItem.questions.every(
          (q) => q.key === logTarget.key || latestLogByKey.has(q.key)
        );
        const { modId, rec, flags } = getDayFlags(dayNum);
        if (allSolved && !flags.s) {
          const nextFlags = { ...flags, s: true };
          const allDone = nextFlags.w && nextFlags.s && nextFlags.r;
          upsertRecord('dsaProgress', {
            clientId: rec?.clientId || `dsa-${modId}`,
            moduleId: modId,
            status: allDone ? 'mastered' : 'practicing',
            confidence: allDone ? 3 : 2,
            insightNote: JSON.stringify(nextFlags),
            updatedDate: todayIST,
          });
        }
      }
    }
    setLogTarget(null);
  };

  const handleAddCustomProblem = (e) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    const prob = {
      key: `custom-${Date.now()}`,
      title: cTitle.trim(),
      url: cUrl.trim(),
      difficulty: cDiff,
      pattern: cPattern.trim() || 'Custom',
    };
    setCustomOpen(false);
    setCTitle('');
    setCUrl('');
    setCPattern('');
    openLogModal(prob, selectedModId);
  };

  const quickReview = (log, revOutcome) => {
    const next = computeNextReview({
      currentStage: log.reviewStage,
      outcome: revOutcome,
      today: todayIST,
    });
    upsertRecord('dsaProblemLogs', {
      ...log,
      outcome: revOutcome,
      solvedDate: todayIST,
      reviewStage: next.reviewStage,
      nextReviewDate: next.nextReviewDate,
      retired: next.retired,
    });
  };

  const activeMod =
    APNA_COLLEGE_DSA_MODULES.find((m) => m.id === selectedModId) || APNA_COLLEGE_DSA_MODULES[1];

  const savedModNote = getModProgress(activeMod).insightNote || '';

  React.useEffect(() => {
    setModNoteDraft(savedModNote);
    setModNoteDirty(false);
    setModNoteSaved('');
  }, [selectedModId]);

  React.useEffect(() => {
    if (!modNoteDirty) {
      setModNoteDraft(savedModNote);
    }
  }, [savedModNote, modNoteDirty]);

  const curatedList = LEETCODE_MAP[selectedModId] || [];
  const curatedKeys = new Set(curatedList.map((p) => p.key));
  const customForMod = Array.from(latestLogByKey.values())
    .filter((l) => l.moduleId === selectedModId && !curatedKeys.has(l.problemKey))
    .map((l) => ({
      key: l.problemKey,
      title: l.title,
      url: l.url,
      difficulty: l.difficulty || 'Medium',
      pattern: l.pattern || 'Custom',
    }));
  const recommended = [...curatedList, ...customForMod].filter(
    (p) => diffFilter === 'All' || p.difficulty === diffFilter
  );

  const diffTone = (d) => (d === 'Easy' ? 'safe' : d === 'Hard' ? 'red' : 'gold');
  const pct = Math.round((completedDaysCount / APNA_COLLEGE_DAILY_PLAN.length) * 100);

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="comic-card-red p-5 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Tag tone="red">Apna College Alpha · Java</Tag>
              <Tag tone="gold">
                <Flame className="h-3 w-3" aria-hidden="true" />
                Up next: Day {currentDayItem.day}
              </Tag>
            </div>
            <h1 className="text-2xl font-bold text-ink">37-Day Daily DSA Roadmap</h1>
            <p className="mt-1 text-sm text-ink-soft">
              Starts with 4 days of notes-only warmup revision, then follows Apna College from OOPs through Segment Trees — scheduled by date.
            </p>
          </div>

          <div className="flex gap-5 font-mono tabular-nums shrink-0">
            <div>
              <p className="text-[11px] uppercase text-ink-soft">Days Done</p>
              <p className="text-2xl font-bold text-safe">
                {completedDaysCount}
                <span className="text-sm text-ink-soft">/{APNA_COLLEGE_DAILY_PLAN.length}</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-ink-soft">Due Review</p>
              <p className={`text-2xl font-bold ${reviewBuckets.due.length > 0 ? 'text-warn' : 'text-ink'}`}>
                {reviewBuckets.due.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase text-ink-soft">Solved</p>
              <p className="text-2xl font-bold text-accent">{latestLogByKey.size}</p>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between font-mono text-[11px] font-bold text-ink-soft tabular-nums">
            <span>OVERALL ROADMAP</span>
            <span>{pct}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full border-2 border-[#0A0A0C] bg-surface-muted">
            <div className="h-full bg-[#22C55E] transition-[width]" style={{ width: `${pct}%` }} />
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'daily', label: 'Daily Plan (Watch · Solve · Revise)' },
          { id: 'practice', label: 'Topic → LeetCode' },
          { id: 'reviews', label: `Revision Queue (${reviewBuckets.due.length})` },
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

      {section === 'daily' ? (
        <div className="space-y-4">
          {/* Compact Phase Filter + Start Date Picker */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={phaseFilter}
                onChange={(e) => setPhaseFilter(e.target.value)}
                aria-label="Filter roadmap by phase"
                className="min-h-[40px] max-w-full rounded-xl border-2 border-border bg-surface px-3 text-base sm:text-sm font-bold text-ink"
              >
                {DAILY_PLAN_PHASES.map((p) => (
                  <option key={p} value={p}>
                    {p === 'All' ? `All phases (${APNA_COLLEGE_DAILY_PLAN.length} days)` : p}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-soft">
                <span>Start:</span>
                <input
                  type="date"
                  value={planStartDate}
                  onChange={(e) => updatePlanStartDate(e.target.value)}
                  className="min-h-[40px] rounded-xl border-2 border-border bg-surface px-2.5 font-mono text-base sm:text-xs text-ink tabular-nums"
                />
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPhaseFilter('All');
                  const todayIdx = APNA_COLLEGE_DAILY_PLAN.findIndex(
                    (d) => scheduleByDay.get(d.day)?.date === todayIST
                  );
                  const targetDay = todayIdx >= 0 ? APNA_COLLEGE_DAILY_PLAN[todayIdx].day : currentDayItem.day;
                  setTimeout(() => {
                    document.getElementById(`dsa-day-${targetDay}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }, 50);
                }}
                className="min-h-[40px] rounded-xl border-2 border-[#0A0A0C] bg-[#2563EB] px-3 text-xs font-bold text-white shadow-comic-sm comic-press hover:bg-[#1D4ED8]"
              >
                Jump to today
              </button>
              <span className="hidden sm:inline font-mono text-xs text-ink-soft">
                ~1.5–2 hrs/day
              </span>
            </div>
          </div>

          <p className="rounded-xl border border-border bg-surface-muted/70 px-3.5 py-2 text-xs text-ink-soft">
            <span className="font-bold text-ink">Sustainable pace:</span> exam days + 2 days before auto-skipped
            (<span className="font-mono">Jan 4, 5, 6, 11, 13, 19, 21, 27</span>), and after exams{' '}
            <span className="font-semibold text-accent">Wed &amp; Sun are rest/buffer days</span>{' '}
            (finishes ~mid-March).
            {planStartDate !== '2027-01-01' ? (
              <button
                type="button"
                onClick={() => updatePlanStartDate('2027-01-01')}
                className="ml-2 font-bold text-accent underline"
              >
                Set start to Jan 1
              </button>
            ) : null}
          </p>

          <div className="space-y-3">
            {visibleDays.map((item) => {
              const { flags, complete } = getDayFlags(item.day);
              const isNext = item.day === currentDayItem.day && !complete;
              const slot = scheduleByDay.get(item.day);
              const scheduledDate = slot?.date || addDaysDateOnly(planStartDate, item.day - 1);
              const isTodayDate = scheduledDate === todayIST;
              const isCollapsed = complete && !expandedDoneDays[item.day];

              return (
                <article
                  id={`dsa-day-${item.day}`}
                  key={item.day}
                  className={`p-4 sm:p-5 space-y-4 ${
                    isTodayDate ? 'comic-card-gold' : isNext ? 'comic-card-gold' : complete ? 'comic-card-blue opacity-85' : 'comic-card'
                  }`}
                >
                  {slot?.gapRecapTitle && !isCollapsed ? (
                    <div className="rounded-xl border-2 border-[#EAB308] bg-surface-muted px-3 py-2 text-xs text-ink">
                      <span className="font-mono font-bold text-warn">
                        {slot.gapDays}-day exam break
                      </span>{' '}
                      — take 15 min to quickly revise your notes from{' '}
                      <span className="font-bold">{slot.gapRecapTitle}</span> before starting today.
                    </div>
                  ) : null}
                  {/* Day Header */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    {complete ? (
                      <button
                        type="button"
                        aria-expanded={!isCollapsed}
                        onClick={() => setExpandedDoneDays((prev) => ({ ...prev, [item.day]: !prev[item.day] }))}
                        className="text-left cursor-pointer"
                      >
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-bold text-accent">
                            {isTodayDate ? `TODAY · ${formatShortDate(scheduledDate)}` : formatShortDate(scheduledDate)}
                          </span>
                          <Tag tone="safe">{isCollapsed ? 'Done · expand' : 'Done · hide'}</Tag>
                        </div>
                        <h2 className="text-base font-bold text-ink-soft line-through">{item.title}</h2>
                      </button>
                    ) : (
                      <div className="text-left">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-bold text-accent">
                            {isTodayDate ? `TODAY · ${formatShortDate(scheduledDate)}` : formatShortDate(scheduledDate)}
                          </span>
                          <Tag tone={item.notesOnly ? 'blue' : isNext ? 'gold' : 'neutral'}>
                            {item.notesOnly ? 'Notes Revision' : isNext ? 'Up next' : item.phase}
                          </Tag>
                        </div>
                        <h2 className="text-base font-bold text-ink">{item.title}</h2>
                      </div>
                    )}

                    {/* Checkboxes: Notes-only days show Solve / Revise; lecture days show Watch / Solve / Revise */}
                    <div className="flex flex-wrap gap-1.5">
                      {(item.notesOnly
                        ? [
                            { key: 's', label: 'Solve' },
                            { key: 'r', label: 'Revise Notes' },
                          ]
                        : [
                            { key: 'w', label: 'Watch' },
                            { key: 's', label: 'Solve' },
                            { key: 'r', label: 'Revise' },
                          ]
                      ).map((chk) => {
                        const checked = flags[chk.key];
                        return (
                          <button
                            key={chk.key}
                            type="button"
                            onClick={() => toggleDayFlag(item.day, chk.key)}
                            aria-pressed={checked}
                            className={`inline-flex min-h-[40px] sm:min-h-[34px] items-center gap-1 rounded-lg border-2 px-2.5 text-xs font-bold comic-press ${
                              checked
                                ? 'border-[#0A0A0C] bg-[#22C55E] text-[#0A0A0C]'
                                : 'border-border bg-surface-muted text-ink-soft hover:text-ink'
                            }`}
                          >
                            {checked ? <Check className="h-3.5 w-3.5" /> : <Circle className="h-3 w-3" />}
                            {chk.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 2 or 3 Clean Columns: Watch (if lectures) | Solve | Revise */}
                  {!isCollapsed ? (
                  <div className={`grid gap-4 border-t border-border pt-3.5 ${item.notesOnly ? 'md:grid-cols-2' : 'xl:grid-cols-3'}`}>
                    {/* WATCH */}
                    {!item.notesOnly ? (
                      <div className="min-w-0 space-y-1.5">
                        <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-accent">
                          <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Videos to watch
                        </p>
                        <ul className="space-y-1 text-xs leading-relaxed text-ink">
                          {item.videos.map((v) => (
                            <li key={v} className="flex gap-1.5">
                              <span className="text-ink-soft">•</span>
                              <span>{v}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}

                    {/* SOLVE */}
                    <div className="min-w-0 space-y-1.5">
                      <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-warn">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Questions to solve
                      </p>
                      <ul className="space-y-1.5">
                        {item.questions.map((q) => {
                          const solved = latestLogByKey.has(q.key);
                          return (
                            <li key={q.key} className="flex items-center justify-between gap-2 text-xs">
                              <a
                                href={q.url}
                                target="_blank"
                                rel="noreferrer"
                                className={`inline-flex min-w-0 items-center gap-1 font-semibold hover:underline ${
                                  solved ? 'text-safe line-through' : 'text-ink'
                                }`}
                              >
                                <span className="truncate">{q.title}</span>
                                <ExternalLink className="h-3 w-3 shrink-0 text-ink-soft" aria-hidden="true" />
                              </a>
                              <button
                                type="button"
                                onClick={() => openLogModal(q, `day-${String(item.day).padStart(2, '0')}`)}
                                className="inline-flex min-h-[36px] shrink-0 items-center rounded-lg border border-border bg-surface-muted px-2.5 font-mono text-[11px] font-bold text-accent hover:bg-surface"
                              >
                                {solved ? 'Edit' : 'Log'}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {/* REVISE */}
                    <div className="min-w-0 space-y-1.5">
                      <p className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase text-safe">
                        <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        What to revise
                      </p>
                      <p className="text-xs leading-relaxed text-ink-soft">{item.revise}</p>
                    </div>
                  </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </div>
      ) : null}

      {section === 'practice' ? (
        <div className="space-y-5">
          <div className="comic-card p-4 grid gap-3 sm:grid-cols-[1fr_auto_auto] sm:items-end">
            <Select
              id="dsa-topic-pick"
              label="What did you learn today?"
              value={selectedModId}
              onChange={(e) => setSelectedModId(e.target.value)}
            >
              {APNA_COLLEGE_DSA_MODULES.map((m) => (
                <option key={m.id} value={m.id}>
                  #{String(m.order).padStart(2, '0')} · {m.title}
                </option>
              ))}
            </Select>
            <Select id="dsa-diff" label="Difficulty" value={diffFilter} onChange={(e) => setDiffFilter(e.target.value)}>
              <option value="All">All</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </Select>
            <Button variant="red" onClick={() => setCustomOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Log custom
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <h2 className="text-sm font-bold text-ink">{activeMod.title}</h2>
            <button
              type="button"
              onClick={() => setShowNoteBox((v) => !v)}
              className="text-xs font-bold text-accent hover:underline"
            >
              {showNoteBox ? 'Hide note' : modNoteDraft.trim() ? 'Edit note' : '+ Add note'}
            </button>
          </div>

          {showNoteBox ? (
            <div className="comic-card p-3 space-y-1.5">
              <textarea
                rows={2}
                value={modNoteDraft}
                onChange={(e) => {
                  setModNoteDraft(e.target.value);
                  setModNoteDirty(true);
                  setModNoteSaved('');
                }}
                onBlur={() => {
                  if (!modNoteDirty) return;
                  upsertRecord('dsaProgress', {
                    ...getModProgress(activeMod),
                    moduleId: activeMod.id,
                    insightNote: modNoteDraft,
                    updatedDate: todayIST,
                  });
                  setModNoteDirty(false);
                  setModNoteSaved('Saved');
                }}
                placeholder="2-line core intuition for this topic (saves when you click away)…"
                className="w-full rounded-xl border-2 border-border bg-surface-muted px-3 py-2 text-xs text-ink placeholder:text-ink-soft/65"
              />
              {modNoteSaved ? <p className="text-[11px] font-semibold text-safe">{modNoteSaved} ✓</p> : null}
            </div>
          ) : null}

          <div className="grid gap-3 md:grid-cols-2">
            {recommended.length === 0 ? (
              <p className="comic-card p-5 text-sm text-ink-soft col-span-full">
                No {diffFilter} problems for this module — switch filter to All.
              </p>
            ) : (
              recommended.map((prob) => {
                const log = latestLogByKey.get(prob.key);
                return (
                  <article key={prob.key} className={`p-4 flex flex-col justify-between gap-3 ${log?.retired ? 'comic-card-blue opacity-85' : 'comic-card'}`}>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Tag tone={diffTone(prob.difficulty)}>{prob.difficulty}</Tag>
                        {log?.retired ? (
                          <Tag tone="safe">
                            <CheckCircle2 className="h-3 w-3" /> Retired
                          </Tag>
                        ) : log ? (
                          <Tag tone="blue">Stage D{SR_INTERVALS_DAYS[log.reviewStage]}</Tag>
                        ) : null}
                      </div>
                      <h3 className="text-base font-bold text-ink">{prob.title}</h3>
                      <p className="font-mono text-xs text-ink-soft">{prob.pattern}</p>
                      {log?.insightNote ? (
                        <p className="rounded-lg bg-surface-muted px-2.5 py-1.5 text-xs text-ink-soft">
                          {log.insightNote}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                      <a href={prob.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline">
                        Open LeetCode
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                      <Button size="sm" onClick={() => openLogModal(prob, activeMod.id)}>
                        {log ? 'Update log' : 'Log solve'}
                      </Button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>
      ) : null}

      {section === 'reviews' ? (
        <div className="space-y-6">
          <section className="space-y-3">
            <h2 className="text-base font-bold text-ink flex items-center gap-2">
              <RotateCcw className="h-4 w-4 text-warn" aria-hidden="true" />
              Due today ({reviewBuckets.due.length})
            </h2>
            {reviewBuckets.due.length === 0 ? (
              <div className="comic-card p-5 text-sm text-ink-soft">Zero overdue DSA reviews today. Clean sweep!</div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {reviewBuckets.due.map((log) => (
                  <article key={log.clientId} className="comic-card-gold p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap gap-1.5 mb-1">
                          <Tag tone={diffTone(log.difficulty)}>{log.difficulty}</Tag>
                          <Tag tone="blue">Stage D{SR_INTERVALS_DAYS[log.reviewStage]}</Tag>
                          {log.mistakeTag ? <Tag tone="red">{log.mistakeTag}</Tag> : null}
                        </div>
                        <h3 className="text-sm font-bold text-ink">{log.title}</h3>
                        <p className="text-xs text-ink-soft">{log.insightNote || log.pattern}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteRecord('dsaProblemLogs', log.clientId)}
                        aria-label={`Delete ${log.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-soft hover:bg-risk/15 hover:text-risk"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <Button size="sm" variant="red" onClick={() => quickReview(log, 'solution')}>
                        Reset D1
                      </Button>
                      <Button size="sm" variant="gold" onClick={() => quickReview(log, 'hints')} className="px-2">
                        Hints
                      </Button>
                      <Button size="sm" onClick={() => quickReview(log, 'clean')}>
                        {log.reviewStage === 3 ? 'Retire!' : 'Clean ↑'}
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {reviewBuckets.upcoming.length > 0 ? (
            <section className="space-y-2">
              <h2 className="text-sm font-bold text-ink-soft uppercase">Upcoming ({reviewBuckets.upcoming.length})</h2>
              <div className="comic-card divide-y divide-border">
                {reviewBuckets.upcoming.map((log) => (
                  <div key={log.clientId} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{log.title}</p>
                      <p className="text-xs text-ink-soft">Stage D{SR_INTERVALS_DAYS[log.reviewStage]}</p>
                    </div>
                    <span className="font-mono text-xs font-semibold tabular-nums text-accent">
                      {formatShortDate(log.nextReviewDate)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {reviewBuckets.retired.length > 0 ? (
            <section className="space-y-2">
              <h2 className="text-sm font-bold text-safe uppercase">Retired / Mastered ({reviewBuckets.retired.length})</h2>
              <div className="comic-card divide-y divide-border">
                {reviewBuckets.retired.map((log) => (
                  <div key={log.clientId} className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm">
                    <span className="min-w-0 truncate font-semibold text-ink">{log.title}</span>
                    <Tag tone="safe" className="shrink-0">Retired</Tag>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {/* Log Solve Modal */}
      <Modal
        open={Boolean(logTarget)}
        onClose={() => setLogTarget(null)}
        title={logTarget ? `Log: ${logTarget.title}` : 'Log problem'}
      >
        <form onSubmit={handleSaveLog} className="space-y-4">
          {logTarget?.existing ? (
            <label className="flex items-center gap-2 rounded-xl border border-border bg-surface-muted px-3 py-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={updateStageOnEdit}
                onChange={(e) => setUpdateStageOnEdit(e.target.checked)}
                className="h-4 w-4 accent-[#2563EB]"
              />
              <span>Also update next review date (off by default when editing notes/time)</span>
            </label>
          ) : (
            <p className="text-xs text-ink-soft">
              First solve schedules your next review for tomorrow (Day 1 → 3 → 7 → 21).
            </p>
          )}
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'clean', label: 'Clean ↑', sub: 'Next stage' },
              { id: 'hints', label: 'Hints', sub: 'Repeat stage' },
              { id: 'solution', label: 'Saw Sol.', sub: 'Reset D1' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setOutcome(opt.id)}
                className={`rounded-xl border-2 p-2.5 text-center comic-press ${
                  outcome === opt.id ? 'border-[#0A0A0C] bg-[#2563EB] text-white shadow-comic-sm' : 'border-border bg-surface-muted text-ink'
                }`}
              >
                <p className="text-xs font-bold">{opt.label}</p>
                <p className="text-[10px] opacity-80">{opt.sub}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select id="dsa-mistake" label="Mistake tag (if struggled)" value={mistakeTag} onChange={(e) => setMistakeTag(e.target.value)}>
              <option value="">None</option>
              {MISTAKE_TAGS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
            <Input id="dsa-time" label="Time taken (min)" type="number" min="0" value={timeMinutes} onChange={(e) => setTimeMinutes(e.target.value)} className="font-mono tabular-nums" />
          </div>

          <label className="block space-y-1.5">
            <span className="block text-xs font-semibold text-ink-soft">2-line intuition note</span>
            <textarea
              rows={2}
              value={insightNote}
              onChange={(e) => setInsightNote(e.target.value)}
              placeholder="Key trick or edge case to remember…"
              className="w-full rounded-xl border-2 border-border bg-surface-muted px-3 py-2 text-sm text-ink placeholder:text-ink-soft/65"
            />
          </label>

          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setLogTarget(null)}>Cancel</Button>
            <Button type="submit">Save solve</Button>
          </div>
        </form>
      </Modal>

      {/* Custom Problem Modal */}
      <Modal open={customOpen} onClose={() => setCustomOpen(false)} title="Log custom problem">
        <form onSubmit={handleAddCustomProblem} className="space-y-4">
          <Input id="custom-title" label="Problem title" placeholder="Trapping Rain Water" value={cTitle} onChange={(e) => setCTitle(e.target.value)} required />
          <Input id="custom-url" label="URL (LeetCode / GFG / CodeChef)" placeholder="https://leetcode.com/problems/…" value={cUrl} onChange={(e) => setCUrl(e.target.value)} />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select id="custom-diff" label="Difficulty" value={cDiff} onChange={(e) => setCDiff(e.target.value)}>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </Select>
            <Input id="custom-pattern" label="Pattern" placeholder="Two Pointers" value={cPattern} onChange={(e) => setCPattern(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCustomOpen(false)}>Cancel</Button>
            <Button type="submit">Next: log solve</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
