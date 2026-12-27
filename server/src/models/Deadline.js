import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const deadlineSchema = new mongoose.Schema(
  {
    ...syncFields(),
    subjectId: { type: String, default: null },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    type: {
      type: String,
      enum: ['Assignment', 'Lab Record', 'Quiz', 'AAT', 'CIE', 'SEE', 'Viva', 'IEEE'],
      default: 'Assignment',
    },
    dueDate: { type: String, required: true },
    status: { type: String, enum: ['pending', 'done'], default: 'pending' },
    completedAt: { type: Date, default: null },
    ieeeTag: { type: String, enum: [null, 'Quick', 'Event Crunch'], default: null },
  },
  { timestamps: true }
);

attachSyncIndex(deadlineSchema);

export const Deadline = mongoose.models.Deadline || mongoose.model('Deadline', deadlineSchema);
