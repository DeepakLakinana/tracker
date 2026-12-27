import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const nightlyResetSchema = new mongoose.Schema(
  {
    ...syncFields(),
    date: { type: String, required: true },
    spentLogged: { type: Boolean, default: false },
    topThreeSet: { type: Boolean, default: false },
    brainDumpNote: { type: String, default: '', maxlength: 2000 },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

attachSyncIndex(nightlyResetSchema);
nightlyResetSchema.index({ userId: 1, date: 1 }, { unique: true });

export const NightlyReset =
  mongoose.models.NightlyReset || mongoose.model('NightlyReset', nightlyResetSchema);
