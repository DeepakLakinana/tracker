import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTodayIST,
  getDaysLeftIncludingToday,
  addDaysDateOnly,
  isValidDateOnly,
} from '../src/utils/istDate.js';
import {
  computeBudgetStats,
  computeNextReview,
  computeAttendanceStats,
} from '../src/utils/math.js';

test('IST date rollover just after midnight (2027-01-01 00:05 IST = 2026-12-31 18:35 UTC)', () => {
  const utc = new Date('2026-12-31T18:35:00.000Z');
  assert.equal(getTodayIST(utc), '2027-01-01');
  assert.equal(getDaysLeftIncludingToday('2027-01-01'), 31);
  assert.equal(getDaysLeftIncludingToday('2026-12-31'), 1);
  assert.equal(isValidDateOnly('2027-01-01'), true);
  assert.equal(isValidDateOnly('2027-02-30'), false);
});

test('Safe-to-Spend/Day and Left Today in integer paise (including over today)', () => {
  const expenses = [
    { amountPaise: 100000, spentDate: '2027-01-01', deletedAt: null }, // ₹1000 before today
    { amountPaise: 25000, spentDate: '2027-01-02', deletedAt: null }, // ₹250 today
    { amountPaise: 99900, spentDate: '2027-01-02', deletedAt: '2027-01-02T05:00:00Z' }, // deleted ignored
    { amountPaise: 50000, spentDate: '2026-12-31', deletedAt: null }, // previous month ignored
  ];
  // Budget ₹4000, spent before today ₹1000 => ₹3000 / 30 days left incl Jan 2 = ₹100/day
  const stats = computeBudgetStats(expenses, 400000, '2027-01-02');
  assert.equal(stats.daysLeftIncludingToday, 30);
  assert.equal(stats.safeToSpendPerDayPaise, 10000);
  assert.equal(stats.leftTodayPaise, -15000); // ₹150 over today
  assert.equal(stats.remainingMonthPaise, 275000);
});

test('Spaced repetition stages Day 1 -> 3 -> 7 -> 21 and retire', () => {
  const r1 = computeNextReview({ currentStage: 0, outcome: 'clean', today: '2027-01-01', addDaysFn: addDaysDateOnly });
  assert.deepEqual(r1, { reviewStage: 1, nextReviewDate: '2027-01-04', retired: false });

  const rHints = computeNextReview({ currentStage: 2, outcome: 'hints', today: '2027-01-01', addDaysFn: addDaysDateOnly });
  assert.deepEqual(rHints, { reviewStage: 2, nextReviewDate: '2027-01-08', retired: false });

  const rSol = computeNextReview({ currentStage: 3, outcome: 'solution', today: '2027-01-01', addDaysFn: addDaysDateOnly });
  assert.deepEqual(rSol, { reviewStage: 0, nextReviewDate: '2027-01-02', retired: false });

  const rRetire = computeNextReview({ currentStage: 3, outcome: 'clean', today: '2027-01-01', addDaysFn: addDaysDateOnly });
  assert.deepEqual(rRetire, { reviewStage: 3, nextReviewDate: null, retired: true });
});

test('Attendance integer math: excludes cancelled, confirmed vs if-OD-approved, opening counts', () => {
  const stats = computeAttendanceStats({
    openingPresent: 17,
    openingTotal: 20, // 85% exactly
    logs: [
      { status: 'cancelled', deletedAt: null },
      { status: 'absent', deletedAt: null }, // total 21, confirmed 17 -> 80.95%
      { status: 'ieee_od', ieeeClaimStatus: 'pending_letter', deletedAt: null }, // total 22, confirmed 17, ifApproved 18
      { status: 'ieee_od', ieeeClaimStatus: 'claimed', deletedAt: null }, // total 23, confirmed 18, ifApproved 19
    ],
  });
  assert.equal(stats.total, 23);
  assert.equal(stats.confirmedPresent, 18);
  assert.equal(stats.ifOdApprovedPresent, 19);
  assert.equal(stats.cancelledCount, 1);
  assert.equal(stats.status, 'risk');
  // ceil((85 * 23 - 100 * 18) / 15) = ceil(155 / 15) = 11
  assert.equal(stats.classesNeeded, 11);

  const safeStats = computeAttendanceStats({
    openingPresent: 18,
    openingTotal: 20, // 90%
    logs: [],
  });
  assert.equal(safeStats.status, 'safe');
  // floor(1800 / 85) - 20 = 21 - 20 = 1
  assert.equal(safeStats.safeSkips, 1);
});
