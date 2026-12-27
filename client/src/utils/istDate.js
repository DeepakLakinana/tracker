export const IST_TIME_ZONE = 'Asia/Kolkata';

const istFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: IST_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const displayFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

const monthLabelFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_TIME_ZONE,
  month: 'long',
  year: 'numeric',
});

/**
 * Current local calendar date in Asia/Kolkata as YYYY-MM-DD.
 * Never derives date-only strings from toISOString().
 */
export function getTodayIST(referenceDate = new Date()) {
  const parts = istFormatter.formatToParts(referenceDate);
  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return `${year}-${month}-${day}`;
}

export function getMonthKey(dateOnly) {
  return dateOnly.slice(0, 7);
}

export function getDaysInMonth(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function getDayOfMonth(dateOnly) {
  return Number(dateOnly.slice(8, 10));
}

export function getDaysLeftIncludingToday(todayDateOnly = getTodayIST()) {
  const daysInMonth = getDaysInMonth(getMonthKey(todayDateOnly));
  const day = getDayOfMonth(todayDateOnly);
  return Math.max(1, daysInMonth - day + 1);
}

export function addDaysDateOnly(dateOnly, daysToAdd) {
  const [y, m, d] = dateOnly.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + daysToAdd));
  const yy = String(dt.getUTCFullYear());
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function diffDaysDateOnly(fromDateOnly, toDateOnly) {
  const [fy, fm, fd] = fromDateOnly.split('-').map(Number);
  const [ty, tm, td] = toDateOnly.split('-').map(Number);
  const fromMs = Date.UTC(fy, fm - 1, fd);
  const toMs = Date.UTC(ty, tm - 1, td);
  return Math.round((toMs - fromMs) / 86_400_000);
}

export function formatShortDate(dateOnly) {
  if (!dateOnly || !/^\d{4}-\d{2}-\d{2}$/.test(dateOnly)) return 'No date';
  const [y, m, d] = dateOnly.split('-').map(Number);
  return displayFormatter.format(new Date(Date.UTC(y, m - 1, d, 6, 0, 0)));
}

export function formatMonthLabel(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  return monthLabelFormatter.format(new Date(Date.UTC(y, m - 1, 15, 6, 0, 0)));
}

export function getCountdownLabel(dueDate, today = getTodayIST()) {
  if (!dueDate) return { text: 'No date', tone: 'neutral', days: null };
  const days = diffDaysDateOnly(today, dueDate);
  if (days < 0) {
    return { text: `${Math.abs(days)}d overdue`, tone: 'risk', days };
  }
  if (days === 0) return { text: 'Due today', tone: 'risk', days };
  if (days === 1) return { text: 'Due tomorrow', tone: 'warn', days };
  if (days <= 7) return { text: `In ${days}d`, tone: 'warn', days };
  return { text: `In ${days}d`, tone: 'neutral', days };
}

export function getExamCountdownLabel(examDate, today = getTodayIST()) {
  if (!examDate) return null;
  const days = diffDaysDateOnly(today, examDate);
  if (days < 0) return { text: `${Math.abs(days)}d ago`, tone: 'neutral', days };
  if (days === 0) return { text: 'Today', tone: 'risk', days };
  if (days === 1) return { text: 'Tomorrow', tone: 'risk', days };
  if (days <= 7) return { text: `in ${days}d`, tone: 'warn', days };
  return { text: `in ${days}d`, tone: 'neutral', days };
}
