import { addDaysDateOnly } from './istDate.js';

export const SR_INTERVALS_DAYS = [1, 3, 7, 21];

export function computeNextReview({ currentStage, outcome, today }) {
  const stage = Math.min(Math.max(Number(currentStage) || 0, 0), 3);

  if (outcome === 'clean') {
    if (stage >= 3) {
      return { reviewStage: 3, nextReviewDate: null, retired: true };
    }
    const nextStage = stage + 1;
    return {
      reviewStage: nextStage,
      nextReviewDate: addDaysDateOnly(today, SR_INTERVALS_DAYS[nextStage]),
      retired: false,
    };
  }

  if (outcome === 'hints') {
    return {
      reviewStage: stage,
      nextReviewDate: addDaysDateOnly(today, SR_INTERVALS_DAYS[stage]),
      retired: false,
    };
  }

  return {
    reviewStage: 0,
    nextReviewDate: addDaysDateOnly(today, SR_INTERVALS_DAYS[0]),
    retired: false,
  };
}

/**
 * Exact integer math for 85% attendance rule (no float rounding bugs).
 * Cancelled classes excluded completely.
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

  const openP = Math.max(0, Math.trunc(Number(openingPresent) || 0));
  const openT = Math.max(openP, Math.trunc(Number(openingTotal) || 0));

  const confirmedPresent = openP + presentCount + claimedOdCount;
  const ifOdApprovedPresent = confirmedPresent + pendingOdCount;
  const total = openT + presentCount + absentCount + claimedOdCount + pendingOdCount;

  const confirmedPct = total === 0 ? 100 : (confirmedPresent * 100) / total;
  const ifOdApprovedPct = total === 0 ? 100 : (ifOdApprovedPresent * 100) / total;

  let status = 'safe';
  if (total > 0 && 100 * confirmedPresent < 85 * total) {
    status = 'risk';
  } else if (total > 0 && 100 * confirmedPresent < 88 * total) {
    status = 'warn';
  }

  const safeSkips =
    total === 0
      ? 0
      : 100 * confirmedPresent >= 85 * total
        ? Math.floor((100 * confirmedPresent) / 85) - total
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
    claimedOdCount,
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
