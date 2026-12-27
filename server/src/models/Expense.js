import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const expenseSchema = new mongoose.Schema(
  {
    ...syncFields(),
    amountPaise: { type: Number, required: true, min: 1 },
    category: {
      type: String,
      enum: ['Food/Mess', 'Travel', 'College/Xerox', 'Outings', 'Misc'],
      default: 'Food/Mess',
    },
    itemName: { type: String, required: true, trim: true, maxlength: 140 },
    paymentMode: { type: String, enum: ['UPI', 'Cash', 'Card'], default: 'UPI' },
    note: { type: String, default: '', maxlength: 400 },
    spentDate: { type: String, required: true },
  },
  { timestamps: true }
);

attachSyncIndex(expenseSchema);

export const Expense = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);
