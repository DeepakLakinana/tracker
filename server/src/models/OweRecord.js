import mongoose from 'mongoose';
import { attachSyncIndex, syncFields } from './_syncFields.js';

const oweRecordSchema = new mongoose.Schema(
  {
    ...syncFields(),
    personName: { type: String, required: true, trim: true, maxlength: 100 },
    group: {
      type: String,
      enum: ['IEEE Reimbursement', 'Roommate / Friend', 'Other'],
      default: 'Roommate / Friend',
    },
    direction: { type: String, enum: ['owed_to_me', 'i_owe'], default: 'owed_to_me' },
    amountPaise: { type: Number, required: true, min: 1 },
    itemName: { type: String, required: true, trim: true, maxlength: 180 },
    date: { type: String, required: true },
    status: { type: String, enum: ['pending', 'reminded', 'settled'], default: 'pending' },
    settledAt: { type: Date, default: null },
  },
  { timestamps: true }
);

attachSyncIndex(oweRecordSchema);

export const OweRecord = mongoose.models.OweRecord || mongoose.model('OweRecord', oweRecordSchema);
