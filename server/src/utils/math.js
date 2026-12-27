import { getDaysLeftIncludingToday, getMonthKey, getTodayIST } from './istDate.js';

/**
 * Budget math using integer paise only.
 */
export function computeBudgetStats(expenses, monthlyBudgetPaise, today = getTodayIST()) {
  const currentMonth = getMonthKey(today);
  const daysLeftIncludingToday = getDaysLeftIncludingToday(today);

  let spentBeforeTodayPaise = 0;
  let spentTodayPaise = 0;

  for (const exp of expenses) {
    if (exp.deletedAt) continue;
    if (typeof exp.spentDate !== 'string') continue;
    if (!exp.spentDate.startsWith(currentMonth)) continue;
    if (exp.spentDate < today) {
      spentBeforeTodayPaise += exp.amountPaise;
    } else if (exp.spentDate === today) {
      spentTodayPaise += exp.amountPaise;
    }
  }

  const remainingBeforeTodayPaise = monthlyBudgetPaise - spentBeforeTodayPaise;
  const safeToSpendPerDayPaise = Math.trunc(remainingBeforeTodayPaise / daysLeftIncludingToday);
  const leftTodayPaise = safeToSpendPerDayPaise - spentTodayPaise;
  const totalSpentMonthPaise = spentBeforeTodayPaise + spentTodayPaise;
  const remainingMonthPaise = monthlyBudgetPaise - totalSpentMonthPaise;

  return {
    today,
    currentMonth,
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

/**
 * Spaced repetition (V2 DSA module):
 * Stages 0..3 -> Day 1, 3, 7, 21.
 * clean: advances stage; clean at Day 21 (stage 3) retires the problem.
 * hints: repeats current stage.
 * solution: resets to Day 1 (stage 0).
 */
export const SR_INTERVALS_DAYS = [1, 3, 7, 21];

export function computeNextReview({ currentStage, outcome, today, addDaysFn }) {
  const stage = Math.min(Math.max(Number(currentStage) || 0, 0), 3);

  if (outcome === 'clean') {
    if (stage >= 3) {
      return { reviewStage: 3, nextReviewDate: null, retired: true };
    }
    const nextStage = stage + 1;
    return {
      reviewStage: nextStage,
      nextReviewDate: addDaysFn(today, SR_INTERVALS_DAYS[nextStage]),
      retired: false,
    };
  }

  if (outcome === 'hints') {
    return {
      reviewStage: stage,
      nextReviewDate: addDaysFn(today, SR_INTERVALS_DAYS[stage]),
      retired: false,
    };
  }

  // outcome === 'solution'
  return {
    reviewStage: 0,
    nextReviewDate: addDaysFn(today, SR_INTERVALS_DAYS[0]),
    retired: false,
  };
}

/**
 * Attendance math (V2) using exact integer arithmetic (zero float rounding errors).
 * Cancelled classes are excluded from total.
 * Confirmed treats only present + claimed IEEE OD as attended.
 * If OD Approved treats present + all IEEE OD as attended.
 */
export function computeAttendanceStats({ openingPresent = 0, openingTotal = 0, logs = [] }) {
  let presentCount = 0;
  let absentCount = 0;
  let claimedOdCount = 0;
  let pendingOdCount = 0;
  let cancelledCount = 0;

  for (const log of logs) {
    if (log.deletedAt) continue;
    const weight = Math.max(1, Math.min(6, Math.trunc(Number(log.hours) || 1)));
    if (log.status === 'cancelled') {
      cancelledCount += weight;
    } else if (log.status === 'present') {
      presentCount += weight;
    } else if (log.status === 'absent') {
      absentCount += weight;
    } else if (log.status === 'ieee_od') {
      if (log.ieeeClaimStatus === 'claimed') {
        claimedOdCount += weight;
      } else {
        pendingOdCount += weight;
      }
    }
  }

  const confirmedPresent = openingPresent + presentCount + claimedOdCount;
  const ifOdApprovedPresent = confirmedPresent + pendingOdCount;
  const total = openingTotal + presentCount + absentCount + claimedOdCount + pendingOdCount;

  const confirmedPct = total === 0 ? 100 : (confirmedPresent * 100) / total;
  const ifOdApprovedPct = total === 0 ? 100 : (ifOdApprovedPresent * 100) / total;

  let status = 'safe';
  if (total > 0 && 100 * confirmedPresent < 85 * total) {
    status = 'risk';
  } else if (total > 0 && 100 * confirmedPresent < 88 * total) {
    status = 'warn';
  }

  const safeSkips =
    total === 0 || 100 * confirmedPresent >= 85 * total
      ? total === 0
        ? 0
        : Math.floor((100 * confirmedPresent) / 85) - total
      : 0;

  const classesNeeded =
    100 * confirmedPresent < 85 * total
      ? Math.ceil((85 * total - 100 * confirmedPresent) / 15)
      : 0;

  const ifApprovedSkips =
    total > 0 && 100 * ifOdApprovedPresent >= 85 * total
      ? Math.floor((100 * ifOdApprovedPresent) / 85) - total
      : 0;

  const ifApprovedNeeded =
    100 * ifOdApprovedPresent < 85 * total
      ? Math.ceil((85 * total - 100 * ifOdApprovedPresent) / 15)
      : 0;

  return {
    total,
    confirmedPresent,
    ifOdApprovedPresent,
    pendingOdCount,
    cancelledCount,
    confirmedPct,
    ifOdApprovedPct,
    status,
    safeSkips,
    classesNeeded,
    ifApprovedSkips,
    ifApprovedNeeded,
  };
}
