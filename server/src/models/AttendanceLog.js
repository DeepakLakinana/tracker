import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const attendanceLogSchema = new mongoose.Schema(
  {
    ...syncFields(),
    date: { type: String, required: true },
    subjectId: { type: String, required: true },
    period: { type: Number, default: 1, min: 1, max: 12 },
    sessionType: {
      type: String,
      enum: ['class', 'lab'],
      default: 'class',
    },
    hours: { type: Number, default: 1, min: 1, max: 6 },
    status: {
      type: String,
      enum: ['present', 'absent', 'ieee_od', 'cancelled'],
      default: 'present',
    },
    ieeeClaimStatus: {
      type: String,
      enum: ['pending_letter', 'submitted', 'claimed'],
      default: 'pending_letter',
    },
    note: { type: String, default: '', maxlength: 300 },
  },
  { timestamps: true }
);

attachSyncIndex(attendanceLogSchema);

export const AttendanceLog =
  mongoose.models.AttendanceLog || mongoose.model('AttendanceLog', attendanceLogSchema);
