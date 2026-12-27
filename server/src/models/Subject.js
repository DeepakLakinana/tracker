import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const subjectSchema = new mongoose.Schema(
  {
    ...syncFields(),
    semester: { type: Number, required: true, default: 3, min: 1, max: 8 },
    code: { type: String, required: true, trim: true, maxlength: 32 },
    name: { type: String, required: true, trim: true, maxlength: 140 },
    credits: { type: Number, default: 3, min: 0, max: 12 },
    kind: { type: String, enum: ['theory', 'ipcc', 'lab', 'aec', 'ncmc'], default: 'theory' },
    examDate: { type: String, default: null },
    examNote: { type: String, default: '', maxlength: 500 },
    openingPresent: { type: Number, default: 0, min: 0 },
    openingTotal: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

attachSyncIndex(subjectSchema);

export const Subject = mongoose.models.Subject || mongoose.model('Subject', subjectSchema);
