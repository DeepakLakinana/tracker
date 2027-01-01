import React, { useMemo, useState } from 'react';
import { addDaysDateOnly, formatShortDate } from '../utils/istDate.js';

const istFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

function toISTDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return istFormatter.format(d);
}

/**
 * 12-week (84-day) IST task completion heatmap.
 * Colors each square by how many tasks scheduled for that day were completed (completed / total).
 */
export function ActivityHeatmap({ data, todayIST, title = '12-week grind map' }) {
  const [selectedDate, setSelectedDate] = useState(todayIST);
  const { cells, totalDone, totalScheduled, activeDays, streak } = useMemo(() => {
    const byDate = new Map();
    const ensure = (dateStr) => {
      if (!byDate.has(dateStr)) byDate.set(dateStr, { total: 0, done: 0 });
      return byDate.get(dateStr);
    };

    for (const t of data.tasks || []) {
      const completedDate = toISTDate(t.completedAt);
      // Use originalDueDate so rolling an overdue task to today keeps the missed day on the calendar.
      const assignedDate = t.originalDueDate || t.dueDate || t.topThreeDate || completedDate;
      if (assignedDate && /^\d{4}-\d{2}-\d{2}$/.test(assignedDate)) {
        const bucket = ensure(assignedDate);
        bucket.total += 1;
        if (t.completedAt && (!completedDate || completedDate === assignedDate)) {
          bucket.done += 1;
        }
      }
      // If a rolled/late task was completed on a different day, credit that day's completion too.
      if (t.completedAt && completedDate && completedDate !== assignedDate) {
        const doneBucket = ensure(completedDate);
        doneBucket.total += 1;
        doneBucket.done += 1;
      }
    }

    const list = [];
    let sumDone = 0;
    let sumTotal = 0;
    let active = 0;

    for (let i = 83; i >= 0; i--) {
      const date = addDaysDateOnly(todayIST, -i);
      const entry = byDate.get(date) || { total: 0, done: 0 };
      sumDone += entry.done;
      sumTotal += entry.total;
      if (entry.done > 0) active += 1;
      list.push({ date, total: entry.total, done: entry.done });
    }

    // Streak: consecutive days with at least 1 task completed (or today still in progress)
    let curStreak = 0;
    let cursor = (byDate.get(todayIST)?.done || 0) > 0 ? todayIST : addDaysDateOnly(todayIST, -1);
    while ((byDate.get(cursor)?.done || 0) > 0) {
      curStreak += 1;
      cursor = addDaysDateOnly(cursor, -1);
    }

    return {
      cells: list,
      totalDone: sumDone,
      totalScheduled: sumTotal,
      activeDays: active,
      streak: curStreak,
    };
  }, [data.tasks, todayIST]);

  const cellColor = (done, total) => {
    if (total === 0) return 'bg-surface-muted border-border/60';
    if (done === 0) return 'bg-[#E62429]/85 border-[#E62429]';
    const ratio = done / total;
    if (ratio >= 1) return 'bg-[#22C55E] border-[#0A0A0C]';
    if (ratio >= 0.5) return 'bg-[#FACC15] border-[#0A0A0C]';
    return 'bg-[#F97316]/85 border-[#0A0A0C]';
  };

  const tooltipFor = (cell) => {
    const label = formatShortDate(cell.date);
    if (cell.total === 0) return `${label}: no tasks scheduled`;
    const pct = Math.round((cell.done / cell.total) * 100);
    return `${label}: ${cell.done}/${cell.total} tasks completed (${pct}%)`;
  };

  return (
    <section aria-label={title} className="comic-card min-w-0 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink">{title}</h2>
        <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs tabular-nums">
          <span className="text-warn font-bold">🔥 {streak}d streak</span>
          <span className="text-ink-soft">{activeDays} active days</span>
          <span className="text-safe font-semibold">
            {totalDone}/{totalScheduled} done
          </span>
        </div>
      </div>

      <div className="p-0.5">
        <div
          className="grid w-full max-w-[420px] grid-flow-col grid-cols-12 grid-rows-7 gap-1 sm:gap-1.5"
          role="img"
          aria-label={`${totalDone} of ${totalScheduled} scheduled tasks completed over the past 12 weeks`}
        >
          {cells.map((cell) => (
            <button
              key={cell.date}
              type="button"
              onClick={() => setSelectedDate(cell.date)}
              onMouseEnter={() => setSelectedDate(cell.date)}
              title={tooltipFor(cell)}
              aria-label={tooltipFor(cell)}
              className={`aspect-square w-full rounded-[4px] border transition-transform hover:scale-110 ${cellColor(cell.done, cell.total)} ${
                selectedDate === cell.date ? 'ring-2 ring-ink ring-offset-1 ring-offset-surface' : ''
              }`}
            />
          ))}
        </div>
      </div>

      {/* Tap-friendly readout for mobile (replaces hover-only tooltip) */}
      <p className="font-mono text-xs text-ink-soft tabular-nums">
        {tooltipFor(cells.find((c) => c.date === selectedDate) || cells[cells.length - 1])}
      </p>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-ink-soft">
        <span>12 weeks ago</span>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-[3px] border border-border/60 bg-surface-muted" />
            None
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-[3px] border border-[#E62429] bg-[#E62429]/85" />
            0%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-[3px] border border-[#0A0A0C] bg-[#F97316]/85" />
            &lt;50%
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-[3px] border border-[#0A0A0C] bg-[#FACC15]" />
            50%+
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-3 w-3 rounded-[3px] border border-[#0A0A0C] bg-[#22C55E]" />
            100%
          </span>
        </div>
      </div>
    </section>
  );
}
