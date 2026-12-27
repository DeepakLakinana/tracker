import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const settingsSchema = new mongoose.Schema(
  {
    ...syncFields(),
    mode: { type: String, enum: ['exam', 'semester'], default: 'exam' },
    monthlyBudgetPaise: { type: Number, default: 500000, min: 0 },
    attendanceEnabled: { type: Boolean, default: false },
    attendanceThreshold: { type: Number, default: 85, min: 1, max: 100 },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    activeSemester: { type: Number, default: 3, min: 1, max: 8 },
    ieeeWeeklyHourCap: { type: Number, default: 4, min: 0, max: 40 },
    lastNightlyResetDate: { type: String, default: null },
  },
  { timestamps: true }
);

attachSyncIndex(settingsSchema);

export const Settings = mongoose.models.Settings || mongoose.model('Settings', settingsSchema);
