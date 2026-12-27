import { Router } from 'express';
import { z } from 'zod';
import { connectDB } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { createMongoRateLimiter } from '../middleware/rateLimit.js';
import { SYNC_MODELS, V1_SYNC_ENTITIES } from '../models/index.js';
import { applySyncOp, serializeDoc } from '../utils/sync.js';
import { getTodayIST } from '../utils/istDate.js';

const router = Router();

const syncLimiter = createMongoRateLimiter({
  prefix: 'sync',
  max: 180,
  windowMs: 60 * 1000,
});

const opSchema = z.object({
  opId: z.string().min(1).max(128),
  entity: z.string().min(1).max(40),
  clientId: z.string().min(8).max(128),
  action: z.enum(['upsert', 'delete']),
  clientUpdatedAt: z.string().min(10).max(60),
  payload: z.record(z.any()).optional(),
});

const pushSchema = z.object({
  ops: z.array(opSchema).max(200),
});

router.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

router.use(requireAuth, syncLimiter);

/**
 * Push a batch of queued client mutations (idempotent by clientId + LWW by clientUpdatedAt).
 */
router.post('/push', async (req, res, next) => {
  try {
    const parsed = pushSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid sync payload.' });
    }

    const results = [];
    for (const op of parsed.data.ops) {
      const outcome = await applySyncOp(req.user._id, op);
      results.push({
        opId: op.opId,
        entity: op.entity,
        clientId: op.clientId,
        ...outcome,
      });
    }

    res.json({
      ok: true,
      serverTime: new Date().toISOString(),
      todayIST: getTodayIST(),
      results,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Pull full snapshot (including tombstones if ?includeDeleted=true).
 */
router.get('/pull', async (req, res, next) => {
  try {
    const includeDeleted = req.query.includeDeleted === 'true';
    const filter = includeDeleted
      ? { userId: req.user._id }
      : { userId: req.user._id, deletedAt: null };

    const data = {};
    await Promise.all(
      V1_SYNC_ENTITIES.map(async (entity) => {
        const docs = await SYNC_MODELS[entity].find(filter).lean();
        data[entity] = docs.map(serializeDoc);
      })
    );

    res.json({
      ok: true,
      serverTime: new Date().toISOString(),
      todayIST: getTodayIST(),
      data,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Export full JSON backup (versioned).
 */
router.get('/export', async (req, res, next) => {
  try {
    const data = {};
    await Promise.all(
      Object.entries(SYNC_MODELS).map(async ([entity, Model]) => {
        const docs = await Model.find({ userId: req.user._id, deletedAt: null }).lean();
        data[entity] = docs.map(serializeDoc);
      })
    );

    res.json({
      app: 'bench',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      exportedDateIST: getTodayIST(),
      data,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Import/restore JSON backup. mode: 'merge' (LWW) or 'replace' (soft-delete existing then restore).
 */
router.post('/import', async (req, res, next) => {
  try {
    const body = req.body;
    if (!body || body.schemaVersion !== 1 || typeof body.data !== 'object') {
      return res.status(400).json({ error: 'Invalid backup file. Expected Bench schemaVersion 1.' });
    }

    const mode = body.mode === 'replace' ? 'replace' : 'merge';
    const nowIso = new Date().toISOString();
    let importedCount = 0;

    if (mode === 'replace') {
      const nowDate = new Date(nowIso);
      await Promise.all(
        V1_SYNC_ENTITIES.map((entity) =>
          SYNC_MODELS[entity].updateMany(
            { userId: req.user._id, deletedAt: null },
            { $set: { deletedAt: nowDate, clientUpdatedAt: nowDate } }
          )
        )
      );
    }

    for (const entity of V1_SYNC_ENTITIES) {
      const rows = body.data[entity];
      if (!Array.isArray(rows)) continue;
      for (const row of rows) {
        if (!row?.clientId) continue;
        await applySyncOp(req.user._id, {
          entity,
          clientId: row.clientId,
          action: 'upsert',
          clientUpdatedAt: mode === 'replace' ? nowIso : row.clientUpdatedAt || nowIso,
          payload: row,
        });
        importedCount += 1;
      }
    }

    res.json({
      ok: true,
      mode,
      importedCount,
      serverTime: nowIso,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
