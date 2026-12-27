import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const deadlineSubtaskSchema = new mongoose.Schema(
  {
    ...syncFields(),
    deadlineId: { type: String, required: true, index: true },
    text: { type: String, required: true, trim: true, maxlength: 240 },
    done: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

attachSyncIndex(deadlineSubtaskSchema);

export const DeadlineSubtask =
  mongoose.models.DeadlineSubtask || mongoose.model('DeadlineSubtask', deadlineSubtaskSchema);
