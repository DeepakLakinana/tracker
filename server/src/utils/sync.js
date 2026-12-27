import { SYNC_MODELS } from '../models/index.js';
import { isValidDateOnly } from './istDate.js';

const DATE_ONLY_FIELDS = [
  'dueDate',
  'examDate',
  'topThreeDate',
  'date',
  'spentDate',
  'solvedDate',
  'lastReviewedDate',
  'lastNightlyResetDate',
  'updatedDate',
  'nextReviewDate',
];

function sanitizePayload(entity, raw) {
  const clean = {};
  for (const [k, v] of Object.entries(raw || {})) {
    if (k === '_id' || k === '__v' || k === 'userId' || k === 'createdAt' || k === 'updatedAt') {
      continue;
    }
    if (DATE_ONLY_FIELDS.includes(k) && v !== null && v !== undefined && v !== '') {
      if (!isValidDateOnly(v)) {
        const err = new Error(`Invalid YYYY-MM-DD date for ${entity}.${k}: ${v}`);
        err.statusCode = 400;
        throw err;
      }
    }
    clean[k] = v;
  }

  // Enforce integer paise on money entities
  if ((entity === 'expenses' || entity === 'owes') && clean.amountPaise !== undefined) {
    if (!Number.isInteger(clean.amountPaise) || clean.amountPaise <= 0) {
      const err = new Error(`${entity}.amountPaise must be a positive integer.`);
      err.statusCode = 400;
      throw err;
    }
  }
  if (entity === 'settings' && clean.monthlyBudgetPaise !== undefined) {
    if (!Number.isInteger(clean.monthlyBudgetPaise) || clean.monthlyBudgetPaise < 0) {
      const err = new Error('settings.monthlyBudgetPaise must be a non-negative integer.');
      err.statusCode = 400;
      throw err;
    }
  }

  // Never allow 'done' in Task.list
  if (entity === 'tasks' && clean.list === 'done') {
    const err = new Error('Task.list cannot be "done". Use completedAt instead.');
    err.statusCode = 400;
    throw err;
  }

  return clean;
}

export function serializeDoc(doc) {
  if (!doc) return null;
  const obj = { ...doc };
  delete obj._id;
  delete obj.__v;
  delete obj.userId;
  if (obj.clientUpdatedAt instanceof Date) {
    obj.clientUpdatedAt = obj.clientUpdatedAt.toISOString();
  }
  if (obj.deletedAt instanceof Date) {
    obj.deletedAt = obj.deletedAt.toISOString();
  }
  if (obj.completedAt instanceof Date) {
    obj.completedAt = obj.completedAt.toISOString();
  }
  if (obj.settledAt instanceof Date) {
    obj.settledAt = obj.settledAt.toISOString();
  }
  if (obj.createdAt instanceof Date) {
    obj.createdAt = obj.createdAt.toISOString();
  }
  if (obj.updatedAt instanceof Date) {
    obj.updatedAt = obj.updatedAt.toISOString();
  }
  return obj;
}

/**
 * Applies a single sync operation with clientId idempotency and LWW (latest clientUpdatedAt wins).
 * Deletes write a deletedAt tombstone so older offline edits cannot resurrect deleted records.
 */
export async function applySyncOp(userId, op) {
  const { entity, clientId, action, payload, clientUpdatedAt } = op;
  const Model = SYNC_MODELS[entity];
  if (!Model) {
    const err = new Error(`Unknown entity: ${entity}`);
    err.statusCode = 400;
    throw err;
  }
  if (typeof clientId !== 'string' || clientId.length < 8 || clientId.length > 128) {
    const err = new Error('Invalid clientId UUID.');
    err.statusCode = 400;
    throw err;
  }

  const incomingDate = new Date(clientUpdatedAt || Date.now());
  if (Number.isNaN(incomingDate.getTime())) {
    const err = new Error('Invalid clientUpdatedAt timestamp.');
    err.statusCode = 400;
    throw err;
  }

  const existing = await Model.findOne({ userId, clientId }).lean();

  if (existing) {
    const existingTime = new Date(existing.clientUpdatedAt || existing.updatedAt || 0).getTime();
    if (incomingDate.getTime() < existingTime) {
      // Stale op — return canonical server version without overwriting
      return { applied: false, reason: 'stale', record: serializeDoc(existing) };
    }
    if (incomingDate.getTime() === existingTime && action === 'upsert' && existing.deletedAt) {
      // Delete wins ties at identical timestamp
      return { applied: false, reason: 'tombstone', record: serializeDoc(existing) };
    }
  }

  if (action === 'delete') {
    const doc = await Model.findOneAndUpdate(
      { userId, clientId },
      {
        $set: {
          deletedAt: incomingDate,
          clientUpdatedAt: incomingDate,
        },
        $setOnInsert: {
          ...sanitizePayload(entity, payload || {}),
          userId,
          clientId,
        },
      },
      { upsert: true, new: true, runValidators: false }
    ).lean();
    return { applied: true, record: serializeDoc(doc) };
  }

  const clean = sanitizePayload(entity, payload);
  clean.clientId = clientId;
  clean.clientUpdatedAt = incomingDate;
  clean.deletedAt = null;

  const doc = await Model.findOneAndUpdate(
    { userId, clientId },
    {
      $set: clean,
      $setOnInsert: { userId },
    },
    { upsert: true, new: true, runValidators: true }
  ).lean();

  return { applied: true, record: serializeDoc(doc) };
}
