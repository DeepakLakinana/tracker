import { connectDB } from '../config/db.js';
import { RateLimit } from '../models/RateLimit.js';

/**
 * MongoDB-backed fixed-window rate limiter (TTL-indexed).
 * Zero in-memory state — safe across Vercel serverless function instances.
 */
export function createMongoRateLimiter({ prefix, max, windowMs }) {
  return async function rateLimitMiddleware(req, res, next) {
    try {
      await connectDB();

      const forwarded = req.headers['x-forwarded-for'];
      const rawIp = Array.isArray(forwarded)
        ? forwarded[0]
        : typeof forwarded === 'string'
          ? forwarded.split(',')[0].trim()
          : req.socket?.remoteAddress || 'unknown';

      const now = Date.now();
      const windowStartMs = Math.floor(now / windowMs) * windowMs;
      const key = `${prefix}:${rawIp}:${windowStartMs}`;
      const expiresAt = new Date(windowStartMs + windowMs + 60_000);

      const doc = await RateLimit.findOneAndUpdate(
        { key },
        {
          $inc: { count: 1 },
          $setOnInsert: {
            windowStart: new Date(windowStartMs),
            expiresAt,
          },
        },
        { upsert: true, new: true }
      ).lean();

      const remaining = Math.max(0, max - doc.count);
      res.setHeader('X-RateLimit-Limit', String(max));
      res.setHeader('X-RateLimit-Remaining', String(remaining));

      if (doc.count > max) {
        const retryAfterSec = Math.max(1, Math.ceil((windowStartMs + windowMs - now) / 1000));
        res.setHeader('Retry-After', String(retryAfterSec));
        return res.status(429).json({
          error: `Too many requests. Try again in ${retryAfterSec}s.`,
        });
      }

      next();
    } catch (err) {
      // Fail closed with a clear message on DB errors during auth/write limiting
      next(err);
    }
  };
}
