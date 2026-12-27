import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    const err = new Error('JWT_SECRET environment variable must be configured.');
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign({ sub: String(userId) }, secret, { expiresIn: '30d' });
}

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;
    if (!token) {
      return res.status(401).json({ error: 'Authentication required.' });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: 'Server auth is misconfigured.' });
    }

    let payload;
    try {
      payload = jwt.verify(token, secret);
    } catch {
      return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    }

    const user = await User.findById(payload.sub).select('_id name email').lean();
    if (!user) {
      return res.status(401).json({ error: 'Account not found. Please sign in again.' });
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
