import { Router } from 'express';
import { connectDB } from '../config/db.js';
import { getTodayIST } from '../utils/istDate.js';

const router = Router();

router.get('/', async (_req, res) => {
  const hasUri = Boolean(process.env.MONGODB_URI);
  let dbStatus = 'unconfigured';

  if (hasUri) {
    try {
      await connectDB();
      dbStatus = 'connected';
    } catch (err) {
      dbStatus = 'error';
      return res.status(503).json({
        ok: false,
        db: dbStatus,
        error: err.message,
        todayIST: getTodayIST(),
        region: process.env.VERCEL_REGION || 'local',
      });
    }
  }

  res.json({
    ok: true,
    service: 'bench-api',
    db: dbStatus,
    todayIST: getTodayIST(),
    region: process.env.VERCEL_REGION || 'local',
  });
});

export default router;
