import { buildBmsceSem3Seed } from './bmsceSem3.js';

/**
 * Explicitly invoked ONLY when the user clicks "Try Demo Mode (local only)".
 * Never used as an automatic fallback in real mode.
 * Contains NO fake user data — only your real BMSCE 3rd Sem subjects/units.
 * (The 37-day Apna College DSA roadmap is static and always available.)
 */
export function buildDemoSeed() {
  const nowIso = new Date().toISOString();
  const { subjects, subjectUnits } = buildBmsceSem3Seed();

  return {
    settings: [
      {
        clientId: 'default-settings',
        mode: 'exam',
        monthlyBudgetPaise: 500000,
        attendanceEnabled: true,
        attendanceThreshold: 85,
        theme: 'dark',
        activeSemester: 3,
        ieeeWeeklyHourCap: 4,
        lastNightlyResetDate: null,
        clientUpdatedAt: nowIso,
        deletedAt: null,
      },
    ],
    subjects,
    subjectUnits,
    deadlines: [],
    deadlineSubtasks: [],
    tasks: [],
    expenses: [],
    owes: [],
    dsaProgress: [],
    dsaProblemLogs: [],
    attendanceLogs: [],
    nightlyResets: [],
  };
}
