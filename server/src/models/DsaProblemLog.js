import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const dsaProblemLogSchema = new mongoose.Schema(
  {
    ...syncFields(),
    problemKey: { type: String, required: true },
    moduleId: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    url: { type: String, default: '', maxlength: 500 },
    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Easy' },
    pattern: { type: String, default: '', maxlength: 100 },
    outcome: { type: String, enum: ['clean', 'hints', 'solution'], default: 'clean' },
    mistakeTag: {
      type: String,
      enum: [null, 'Wrong Pattern', 'Edge Case', 'TLE', 'Bug'],
      default: null,
    },
    insightNote: { type: String, default: '', maxlength: 2000 },
    timeMinutes: { type: Number, default: 0, min: 0 },
    solvedDate: { type: String, required: true },
    reviewStage: { type: Number, default: 0, min: 0, max: 3 },
    nextReviewDate: { type: String, default: null },
    retired: { type: Boolean, default: false },
  },
  { timestamps: true }
);

attachSyncIndex(dsaProblemLogSchema);

export const DsaProblemLog =
  mongoose.models.DsaProblemLog || mongoose.model('DsaProblemLog', dsaProblemLogSchema);
