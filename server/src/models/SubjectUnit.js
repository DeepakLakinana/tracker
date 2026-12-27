import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const subjectUnitSchema = new mongoose.Schema(
  {
    ...syncFields(),
    subjectId: { type: String, required: true, index: true },
    number: { type: Number, required: true, min: 1, max: 20 },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    hours: { type: Number, default: 0, min: 0, max: 100 },
    topicsSummary: { type: String, default: '', maxlength: 2000 },
    status: {
      type: String,
      enum: ['not_started', 'reading', 'active_recall', 'revised'],
      default: 'not_started',
    },
    confidence: { type: Number, enum: [1, 2, 3], default: 1 },
    recallNotes: { type: String, default: '', maxlength: 4000 },
    lastReviewedDate: { type: String, default: null },
  },
  { timestamps: true }
);

attachSyncIndex(subjectUnitSchema);

export const SubjectUnit =
  mongoose.models.SubjectUnit || mongoose.model('SubjectUnit', subjectUnitSchema);
