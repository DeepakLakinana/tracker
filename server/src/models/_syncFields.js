import mongoose from 'mongoose';

export function syncFields() {
  return {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    clientId: { type: String, required: true },
    clientUpdatedAt: { type: Date, required: true, default: Date.now },
    deletedAt: { type: Date, default: null },
  };
}

export function attachSyncIndex(schema) {
  schema.index({ userId: 1, clientId: 1 }, { unique: true });
  schema.index({ userId: 1, deletedAt: 1, updatedAt: -1 });
}
