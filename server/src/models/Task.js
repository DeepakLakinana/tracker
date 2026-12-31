import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const taskSchema = new mongoose.Schema(
  {
    ...syncFields(),
    title: { type: String, required: true, trim: true, maxlength: 240 },
    // 'done' intentionally excluded — completion lives strictly in completedAt
    list: { type: String, enum: ['inbox', 'today', 'backlog'], default: 'inbox' },
    completedAt: { type: Date, default: null },
    isTopThree: { type: Boolean, default: false },
    topThreeDate: { type: String, default: null },
    ifThenTrigger: { type: String, default: '', maxlength: 300 },
    energy: { type: String, enum: ['quick', 'deep'], default: 'quick' },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
    dueDate: { type: String, default: null },
    originalDueDate: { type: String, default: null },
    ieeeTag: { type: String, enum: [null, 'Quick', 'Event Crunch'], default: null },
  },
  { timestamps: true }
);

attachSyncIndex(taskSchema);

export const Task = mongoose.models.Task || mongoose.model('Task', taskSchema);
