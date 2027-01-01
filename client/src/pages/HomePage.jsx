import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckSquare,
  Circle,
  Flame,
  Plus,
  Trash2,
  Wallet,
  Zap,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext.jsx';
import { computeBudgetStats, formatPaise, parseRupeesToPaise } from '../utils/money.js';
import { formatMonthLabel, formatShortDate, getCountdownLabel } from '../utils/istDate.js';
import { Button, Input, Modal, Select, Tag } from '../components/ui.jsx';
import { ActivityHeatmap } from '../components/ActivityHeatmap.jsx';

const DEADLINE_TYPES = ['Assignment', 'Lab Record', 'AAT', 'CIE', 'SEE', 'IEEE', 'Other'];

const LEVEL_TITLES = [
  'Neighborhood Rookie',
  'Bug Squisher',
  'Web-Slinger',
  'Algo Avenger',
  'Iron Spider',
  'Multiverse Architect',
];

export default function HomePage({ onNavigate }) {
  const { data, settings, todayIST, upsertRecord, deleteRecord } = useAppData();
  const [dumpText, setDumpText] = useState('');
  const [dumpMsg, setDumpMsg] = useState('');
  const [topText, setTopText] = useState('');
  const [expAmt, setExpAmt] = useState('');
  const [expItem, setExpItem] = useState('');
  const [expCat, setExpCat] = useState('Food/Mess');
  const [expMsg, setExpMsg] = useState('');

  // Add deadline modal right on HQ
  const [dlOpen, setDlOpen] = useState(false);
  const [dlTitle, setDlTitle] = useState('');
  const [dlSubjectId, setDlSubjectId] = useState('');
  const [dlType, setDlType] = useState('Assignment');
  const [dlDate, setDlDate] = useState(todayIST);
  const [dlErr, setDlErr] = useState('');

  const budget = useMemo(
    () => computeBudgetStats(data.expenses, settings.monthlyBudgetPaise, todayIST),
    [data.expenses, settings.monthlyBudgetPaise, todayIST]
  );

  // RPG XP derived strictly from real tracked progress
  const rpg = useMemo(() => {
    const revised = (data.subjectUnits || []).filter((u) => u.status === 'revised').length;
    const recall = (data.subjectUnits || []).filter((u) => u.status === 'active_recall').length;
    const tasksDone = (data.tasks || []).filter((t) => Boolean(t.completedAt)).length;
    const dsaSolved = (data.dsaProblemLogs || []).length;
    const resets = (data.nightlyResets || []).filter((r) => r.completedAt).length;

    const xp = revised * 40 + recall * 20 + tasksDone * 15 + dsaSolved * 35 + resets * 15;
    const level = Math.floor(xp / 150) + 1;
    const xpInLevel = xp % 150;
    const title = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
    return { xp, level, xpInLevel, title, revised, dsaSolved, tasksDone };
  }, [data]);

  const topThree = useMemo(() => {
    const tasks = data.tasks || [];
    const pinned = tasks
      .filter((t) => t.isTopThree && t.topThreeDate === todayIST)
      .sort((a, b) => Boolean(a.completedAt) - Boolean(b.completedAt));
    const pinnedIds = new Set(pinned.map((t) => t.clientId));
    const autoHigh = tasks
      .filter(
        (t) =>
          !pinnedIds.has(t.clientId) &&
          t.priority === 'high' &&
          t.dueDate === todayIST
      )
      .sort((a, b) => Boolean(a.completedAt) - Boolean(b.completedAt));
    return [...pinned, ...autoHigh].slice(0, 3);
  }, [data.tasks, todayIST]);

  const tasksLeftToday = useMemo(
    () =>
      (data.tasks || []).filter(
        (t) =>
          !t.completedAt &&
          (t.list === 'today' ||
            (t.isTopThree && t.topThreeDate === todayIST) ||
            (t.priority === 'high' && t.dueDate === todayIST))
      ).length,
    [data.tasks, todayIST]
  );

  const urgentDeadlines = useMemo(
    () =>
      (data.deadlines || [])
        .filter((d) => d.status !== 'done')
        .map((d) => ({ ...d, countdown: getCountdownLabel(d.dueDate, todayIST) }))
        .sort((a, b) => (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99')),
    [data.deadlines, todayIST]
  );

  const activeSubjects = useMemo(
    () => (data.subjects || []).filter((s) => s.isActive !== false),
    [data.subjects]
  );

  const openAddDeadline = () => {
    setDlTitle('');
    setDlSubjectId('');
    setDlType('Assignment');
    setDlDate(todayIST);
    setDlErr('');
    setDlOpen(true);
  };

  const handleSaveDeadline = (e) => {
    e.preventDefault();
    if (!dlTitle.trim()) {
      setDlErr('Enter a deadline title.');
      return;
    }
    if (!dlDate) {
      setDlErr('Pick a due date.');
      return;
    }
    upsertRecord('deadlines', {
      subjectId: dlSubjectId || null,
      title: dlTitle.trim(),
      type: dlType,
      dueDate: dlDate,
      status: 'pending',
      completedAt: null,
      ieeeTag: null,
    });
    setDlOpen(false);
  };

  const toggleDeadlineDone = (dl) => {
    upsertRecord('deadlines', {
      ...dl,
      status: dl.status === 'done' ? 'pending' : 'done',
      completedAt: dl.status === 'done' ? null : new Date().toISOString(),
    });
  };

  const subjectById = useMemo(
    () => new Map((data.subjects || []).map((s) => [s.clientId, s])),
    [data.subjects]
  );

  const handleQuickExpense = (e) => {
    e.preventDefault();
    const amountPaise = parseRupeesToPaise(expAmt);
    if (!amountPaise) {
      setExpMsg('Enter ₹ amount');
      return;
    }
    if (!expItem.trim()) {
      setExpMsg('Enter item bought');
      return;
    }
    upsertRecord('expenses', {
      amountPaise,
      category: expCat,
      itemName: expItem.trim(),
      paymentMode: 'UPI',
      note: '',
      spentDate: todayIST,
    });
    setExpAmt('');
    setExpItem('');
    setExpMsg('Saved ✓');
    setTimeout(() => setExpMsg(''), 2000);
  };

  const handleBrainDump = (e) => {
    e.preventDefault();
    const title = dumpText.trim();
    if (!title) return;
    upsertRecord('tasks', {
      title,
      list: 'inbox',
      completedAt: null,
      isTopThree: false,
      topThreeDate: null,
      ifThenTrigger: '',
      energy: 'quick',
      priority: 'medium',
      dueDate: null,
      ieeeTag: null,
    });
    setDumpText('');
    setDumpMsg('Added to Inbox ✓');
    setTimeout(() => setDumpMsg(''), 2200);
  };

  const handleAddTopThree = (e) => {
    e.preventDefault();
    const title = topText.trim();
    if (!title || topThree.length >= 3) return;
    upsertRecord('tasks', {
      title,
      list: 'today',
      completedAt: null,
      isTopThree: true,
      topThreeDate: todayIST,
      ifThenTrigger: '',
      energy: 'deep',
      priority: 'high',
      dueDate: todayIST,
      ieeeTag: null,
    });
    setTopText('');
  };

  const toggleTaskDone = (task) => {
    upsertRecord('tasks', {
      ...task,
      completedAt: task.completedAt ? null : new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Hero Character / Command Card (Spider-Verse Glitch) */}
      <section className="relative overflow-hidden comic-card-red p-5 sm:p-6">
        <div className="space-y-2.5 max-w-xl">
          <div className="flex flex-wrap items-center gap-2">
            <Tag tone="red">
              <Zap className="h-3 w-3" aria-hidden="true" />
              LVL {rpg.level} · {rpg.title}
            </Tag>
          </div>
          <h1 className="spider-title-pop text-3xl font-bold leading-tight text-ink sm:text-4xl">
            Lock in for 3rd Sem.
          </h1>
          <p className="text-sm text-ink-soft">
            {formatShortDate(todayIST)} · {formatMonthLabel(budget.currentMonth)} · {budget.daysLeftIncludingToday}d left in budget cycle.
          </p>

          {/* XP Progress Bar */}
          <div className="max-w-sm space-y-1 pt-1">
            <div className="flex justify-between font-mono text-[11px] font-bold text-ink-soft tabular-nums">
              <span>{rpg.xp} TOTAL XP</span>
              <span>{rpg.xpInLevel}/150 TO LVL {rpg.level + 1}</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full border-2 border-[#0A0A0C] bg-surface-muted">
              <div
                className="h-full bg-[#FACC15] transition-[width]"
                style={{ width: `${Math.round((rpg.xpInLevel / 150) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2 Big Hero Daily Cards (same bold style as previous stat cards, full width!) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('expenses')}
          className="comic-card-blue min-w-0 p-4 sm:p-6 text-left comic-press flex flex-col justify-between gap-1.5"
        >
          <p className="flex items-center gap-1.5 font-mono text-[11px] sm:text-xs font-bold uppercase text-accent">
            <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Spent today</span>
          </p>
          <p className="font-mono text-2xl sm:text-4xl font-bold tabular-nums text-accent truncate">
            {formatPaise(budget.spentTodayPaise)}
          </p>
          <p className="text-xs font-medium text-ink-soft">Open expenses</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('tasks')}
          className="comic-card-gold min-w-0 p-4 sm:p-6 text-left comic-press flex flex-col justify-between gap-1.5"
        >
          <p className="flex items-center gap-1.5 font-mono text-[11px] sm:text-xs font-bold uppercase text-warn">
            <CheckSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Tasks left</span>
          </p>
          <p className={`font-mono text-2xl sm:text-4xl font-bold tabular-nums ${tasksLeftToday > 0 ? 'text-warn' : 'text-safe'}`}>
            {tasksLeftToday}
          </p>
          <p className="text-xs font-medium text-ink-soft">
            {tasksLeftToday > 0 ? 'Due today' : 'All clear ✓'}
          </p>
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <div className="min-w-0 space-y-5">
          {/* Today's Top 3 Boss Quests */}
          <section className="comic-card min-w-0 p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-ink flex items-center gap-2">
                <Flame className="h-4 w-4 text-spidey-red" aria-hidden="true" />
                Today’s Top 3 Quests
              </h2>
              <Tag tone="blue">{topThree.filter((t) => !t.completedAt).length}/3 Active</Tag>
            </div>

            {topThree.length === 0 ? (
              <p className="rounded-xl border-2 border-dashed border-border p-4 text-sm text-ink-soft">
                No quests pinned for {todayIST}. Pick up to three non-negotiables below.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {topThree.map((task) => {
                  const isDone = Boolean(task.completedAt);
                  return (
                  <li
                    key={task.clientId}
                    className={`flex items-start gap-3 rounded-xl border-2 border-border bg-surface-muted/70 p-3 ${isDone ? 'opacity-65' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task)}
                      aria-label={isDone ? `Undo "${task.title}"` : `Mark "${task.title}" done`}
                      className="-ml-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-surface hover:text-safe"
                    >
                      {isDone ? (
                        <Check className="h-5 w-5 text-safe" />
                      ) : (
                        <Circle className="h-5 w-5" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-bold ${isDone ? 'text-ink-soft line-through' : 'text-ink'}`}>{task.title}</p>
                      {task.ifThenTrigger ? (
                        <p className="mt-0.5 text-xs text-ink-soft">{task.ifThenTrigger}</p>
                      ) : null}
                    </div>
                    <Tag tone={isDone ? 'safe' : 'gold'}>{isDone ? 'Done ✓' : '+15 XP'}</Tag>
                  </li>
                  );
                })}
              </ul>
            )}

            {topThree.length < 3 ? (
              <form onSubmit={handleAddTopThree} className="flex gap-2">
                <input
                  type="text"
                  value={topText}
                  onChange={(e) => setTopText(e.target.value)}
                  placeholder="Pin a main quest for today…"
                  aria-label="Add a top 3 priority"
                  className="min-h-[42px] min-w-0 flex-1 rounded-xl border-2 border-border bg-surface-muted px-3 text-sm font-medium text-ink placeholder:text-ink-soft/65"
                />
                <Button type="submit">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Pin
                </Button>
              </form>
            ) : null}
          </section>

          {/* Activity Heatmap */}
          <ActivityHeatmap data={data} todayIST={todayIST} />
        </div>

        {/* Right Side: Deadlines + Brain Dump */}
        <div className="min-w-0 space-y-5">
          <section className="comic-card min-w-0 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ink">
                <AlertCircle className="h-4 w-4 text-spidey-red" aria-hidden="true" />
                Deadlines
              </h2>
              <button
                type="button"
                onClick={openAddDeadline}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border-2 border-[#0A0A0C] bg-[#2563EB] px-3 py-1.5 text-xs font-bold text-white shadow-comic-sm comic-press"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add
              </button>
            </div>
            {urgentDeadlines.length === 0 ? (
              <p className="text-sm text-ink-soft">Clear skies — no pending deadlines.</p>
            ) : (
              <ul className="space-y-2">
                {urgentDeadlines.map((dl) => {
                  const subj = dl.subjectId ? subjectById.get(dl.subjectId) : null;
                  return (
                    <li
                      key={dl.clientId}
                      className="flex flex-col gap-2 rounded-xl border-2 border-border bg-surface-muted/60 px-3 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-2 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => toggleDeadlineDone(dl)}
                          aria-label={`Mark "${dl.title}" done`}
                          className="-ml-1.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-ink-soft hover:bg-surface hover:text-safe"
                        >
                          <Circle className="h-4 w-4" />
                        </button>
                        <div className="min-w-0 flex-1">
                          <p className="break-words font-bold text-ink">{dl.title}</p>
                          <p className="font-mono text-[11px] text-ink-soft">
                            {subj ? subj.code : dl.type}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pl-9 sm:pl-0 shrink-0">
                        <Tag
                          tone={
                            dl.countdown.tone === 'risk'
                              ? 'red'
                              : dl.countdown.tone === 'warn'
                                ? 'gold'
                                : 'neutral'
                          }
                        >
                          {dl.countdown.text}
                        </Tag>
                        <button
                          type="button"
                          onClick={() => deleteRecord('deadlines', dl.clientId)}
                          aria-label={`Delete "${dl.title}"`}
                          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-ink-soft hover:bg-risk/15 hover:text-risk"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="comic-card-gold min-w-0 p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wide text-ink">
                Quick Log Expense
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('expenses')}
                className="text-xs font-bold text-accent hover:underline"
              >
                All
              </button>
            </div>
            <form onSubmit={handleQuickExpense} className="space-y-2.5">
              <div className="grid grid-cols-[96px_1fr] gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  value={expAmt}
                  onChange={(e) => {
                    setExpAmt(e.target.value);
                    setExpMsg('');
                  }}
                  placeholder="₹60"
                  aria-label="Expense amount in rupees"
                  className="min-h-[42px] w-full rounded-xl border-2 border-border bg-surface-muted px-3 font-mono text-sm font-bold text-ink tabular-nums placeholder:text-ink-soft/65"
                />
                <input
                  type="text"
                  value={expItem}
                  onChange={(e) => {
                    setExpItem(e.target.value);
                    setExpMsg('');
                  }}
                  placeholder="Dosa, coffee…"
                  aria-label="Item bought"
                  className="min-h-[42px] min-w-0 w-full rounded-xl border-2 border-border bg-surface-muted px-3 text-sm font-medium text-ink placeholder:text-ink-soft/65"
                />
              </div>
              <div className="flex gap-2">
                <select
                  value={expCat}
                  onChange={(e) => setExpCat(e.target.value)}
                  aria-label="Expense category"
                  className="min-h-[42px] min-w-0 flex-1 rounded-xl border-2 border-border bg-surface-muted px-2.5 text-base sm:text-xs font-bold text-ink"
                >
                  <option value="Food/Mess">Food/Mess</option>
                  <option value="Travel">Travel</option>
                  <option value="College/Xerox">College/Xerox</option>
                  <option value="Outings">Outings</option>
                  <option value="Misc">Misc</option>
                </select>
                <Button type="submit" variant="gold" size="md">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Save
                </Button>
              </div>
              {expMsg ? (
                <p role="status" aria-live="polite" className={`text-xs font-bold ${expMsg.includes('✓') ? 'text-safe' : 'text-risk'}`}>
                  {expMsg}
                </p>
              ) : null}
            </form>
          </section>

          <section className="comic-card-blue min-w-0 p-4 sm:p-5 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wide text-ink">
              Quick Brain Dump
            </h2>
            <p className="text-xs text-ink-soft">
              Catch thoughts before they vanish — drops straight into your Task Inbox.
            </p>
            <form onSubmit={handleBrainDump} className="space-y-2.5">
              <input
                type="text"
                value={dumpText}
                onChange={(e) => setDumpText(e.target.value)}
                placeholder="Ask Rohit for DBMS notes…"
                aria-label="Quick brain dump"
                className="min-h-[42px] w-full min-w-0 rounded-xl border-2 border-border bg-surface-muted px-3 text-base sm:text-sm font-medium text-ink placeholder:text-ink-soft/65"
              />
              <Button type="submit" variant="red" className="w-full">
                Drop in Inbox
              </Button>
              {dumpMsg ? (
                <p role="status" aria-live="polite" className="text-center text-xs font-bold text-safe">
                  {dumpMsg}
                </p>
              ) : null}
            </form>
          </section>
        </div>
      </div>

      <Modal open={dlOpen} onClose={() => setDlOpen(false)} title="Add deadline">
        <form onSubmit={handleSaveDeadline} className="space-y-4">
          <Input
            id="hq-dl-title"
            label="Title"
            placeholder="DBMS lab record, assignment, IEEE task…"
            value={dlTitle}
            onChange={(e) => setDlTitle(e.target.value)}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Select
              id="hq-dl-subj"
              label="Subject (optional)"
              value={dlSubjectId}
              onChange={(e) => setDlSubjectId(e.target.value)}
            >
              <option value="">General / IEEE</option>
              {activeSubjects.map((s) => (
                <option key={s.clientId} value={s.clientId}>
                  {s.code} — {s.name}
                </option>
              ))}
            </Select>
            <Select
              id="hq-dl-type"
              label="Type"
              value={dlType}
              onChange={(e) => setDlType(e.target.value)}
            >
              {DEADLINE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>
          <Input
            id="hq-dl-date"
            label="Due date"
            type="date"
            value={dlDate}
            onChange={(e) => setDlDate(e.target.value)}
            className="font-mono tabular-nums"
          />
          {dlErr ? <p className="text-xs font-bold text-risk">{dlErr}</p> : null}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDlOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save deadline</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
