import { Settings } from './Settings.js';
import { Subject } from './Subject.js';
import { SubjectUnit } from './SubjectUnit.js';
import { Deadline } from './Deadline.js';
import { DeadlineSubtask } from './DeadlineSubtask.js';
import { Task } from './Task.js';
import { Expense } from './Expense.js';
import { OweRecord } from './OweRecord.js';
import { DsaProgress } from './DsaProgress.js';
import { DsaProblemLog } from './DsaProblemLog.js';
import { AttendanceLog } from './AttendanceLog.js';
import { NightlyReset } from './NightlyReset.js';

export const SYNC_MODELS = {
  settings: Settings,
  subjects: Subject,
  subjectUnits: SubjectUnit,
  deadlines: Deadline,
  deadlineSubtasks: DeadlineSubtask,
  tasks: Task,
  expenses: Expense,
  owes: OweRecord,
  dsaProgress: DsaProgress,
  dsaProblemLogs: DsaProblemLog,
  attendanceLogs: AttendanceLog,
  nightlyResets: NightlyReset,
};

export const ALL_SYNC_ENTITIES = [
  'settings',
  'subjects',
  'subjectUnits',
  'deadlines',
  'deadlineSubtasks',
  'tasks',
  'expenses',
  'owes',
  'dsaProgress',
  'dsaProblemLogs',
  'attendanceLogs',
  'nightlyResets',
];

export const V1_SYNC_ENTITIES = ALL_SYNC_ENTITIES;
