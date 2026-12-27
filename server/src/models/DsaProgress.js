import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const dsaProgressSchema = new mongoose.Schema(
  {
    ...syncFields(),
    moduleId: { type: String, required: true },
    status: {
      type: String,
      enum: ['not_started', 'watching', 'practicing', 'mastered'],
      default: 'not_started',
    },
    confidence: { type: Number, enum: [1, 2, 3], default: 1 },
    insightNote: { type: String, default: '', maxlength: 2000 },
    updatedDate: { type: String, default: null },
  },
  { timestamps: true }
);

attachSyncIndex(dsaProgressSchema);

export const DsaProgress =
  mongoose.models.DsaProgress || mongoose.model('DsaProgress', dsaProgressSchema);
