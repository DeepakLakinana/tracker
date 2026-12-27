import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Settings } from '../models/Settings.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { createMongoRateLimiter } from '../middleware/rateLimit.js';

const router = Router();

const authLimiter = createMongoRateLimiter({
  prefix: 'auth',
  max: 25,
  windowMs: 15 * 60 * 1000,
});

const registerSchema = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(160),
  password: z.string().min(1).max(128),
});

router.get('/config', (_req, res) => {
  res.json({
    allowSignup: process.env.ALLOW_SIGNUP !== 'false',
  });
});

router.post('/register', authLimiter, async (req, res, next) => {
  try {
    if (process.env.ALLOW_SIGNUP === 'false') {
      return res.status(403).json({ error: 'New signups are disabled on this server.' });
    }

    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Enter a valid name, email, and 8+ character password.' });
    }

    await connectDB();

    const exists = await User.findOne({ email: parsed.data.email }).lean();
    if (exists) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const user = await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
    });

    await Settings.create({
      userId: user._id,
      clientId: 'default-settings',
      clientUpdatedAt: new Date(),
      mode: 'exam',
      monthlyBudgetPaise: 500000,
      attendanceEnabled: false,
      attendanceThreshold: 85,
      theme: 'dark',
      activeSemester: 3,
      ieeeWeeklyHourCap: 4,
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: { id: String(user._id), name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', authLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Enter a valid email and password.' });
    }

    await connectDB();

    const user = await User.findOne({ email: parsed.data.email });
    if (!user) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: { id: String(user._id), name: user.name, email: user.email },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({
    user: {
      id: String(req.user._id),
      name: req.user.name,
      email: req.user.email,
    },
  });
});

export default router;
