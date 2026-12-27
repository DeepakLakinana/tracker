import express from 'express';
import helmet from 'helmet';
import healthRoutes from './routes/health.js';
import authRoutes from './routes/auth.js';
import syncRoutes from './routes/sync.js';
import { errorHandler } from './middleware/error.js';

const app = express();

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: '2mb' }));

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/sync', syncRoutes);

app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use(errorHandler);

export default app;
