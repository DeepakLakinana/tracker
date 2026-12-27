const inrWhole = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

const inrDecimals = new Intl.NumberFormat('en-IN', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Parse a user-typed rupee string into positive integer paise (or null if invalid).
 */
export function parseRupeesToPaise(input) {
  const cleaned = String(input ?? '').replace(/[₹,\s]/g, '');
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return null;
  const paise = Math.round(num * 100);
  return paise > 0 ? paise : null;
}

export function parseNonNegativeRupeesToPaise(input) {
  const cleaned = String(input ?? '').replace(/[₹,\s]/g, '');
  if (cleaned === '') return null;
  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.round(num * 100);
}

/**
 * Format integer paise as Indian Rupee display string.
 */
export function formatPaise(paise, { showSign = false } = {}) {
  const intPaise = Math.trunc(Number(paise) || 0);
  const absPaise = Math.abs(intPaise);
  const rupees = absPaise / 100;
  const formatted = absPaise % 100 === 0 ? inrWhole.format(rupees) : inrDecimals.format(rupees);
  const sign = intPaise < 0 ? '-' : showSign && intPaise > 0 ? '+' : '';
  return `${sign}₹${formatted}`;
}

export function paiseToInputString(paise) {
  const intPaise = Math.trunc(Number(paise) || 0);
  const rupees = intPaise / 100;
  return intPaise % 100 === 0 ? String(rupees) : rupees.toFixed(2);
}

export function computeBudgetStats(expenses, monthlyBudgetPaise, today) {
  const currentMonth = today.slice(0, 7);
  const [y, m] = currentMonth.split('-').map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const day = Number(today.slice(8, 10));
  const daysLeftIncludingToday = Math.max(1, daysInMonth - day + 1);

  let spentBeforeTodayPaise = 0;
  let spentTodayPaise = 0;
  let spentFutureMonthPaise = 0;

  for (const exp of expenses) {
    if (exp.deletedAt) continue;
    if (typeof exp.spentDate !== 'string' || !exp.spentDate.startsWith(currentMonth)) continue;
    if (exp.spentDate < today) {
      spentBeforeTodayPaise += exp.amountPaise;
    } else if (exp.spentDate === today) {
      spentTodayPaise += exp.amountPaise;
    } else {
      spentFutureMonthPaise += exp.amountPaise;
    }
  }

  const remainingBeforeTodayPaise = monthlyBudgetPaise - spentBeforeTodayPaise - spentFutureMonthPaise;
  const safeToSpendPerDayPaise = Math.trunc(remainingBeforeTodayPaise / daysLeftIncludingToday);
  const leftTodayPaise = safeToSpendPerDayPaise - spentTodayPaise;
  const totalSpentMonthPaise = spentBeforeTodayPaise + spentTodayPaise + spentFutureMonthPaise;
  const remainingMonthPaise = monthlyBudgetPaise - totalSpentMonthPaise;

  return {
    today,
    currentMonth,
    daysInMonth,
    daysLeftIncludingToday,
    monthlyBudgetPaise,
    spentBeforeTodayPaise,
    spentTodayPaise,
    totalSpentMonthPaise,
    remainingMonthPaise,
    safeToSpendPerDayPaise,
    leftTodayPaise,
  };
}
