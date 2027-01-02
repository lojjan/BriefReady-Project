import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { connectDatabase, getDatabaseStatus } from './config/database.js';
import { env } from './config/env.js';
import { healthRouter } from './routes/healthRoutes.js';
import { authRouter } from './routes/authRoutes.js';
import { analysisRouter } from './routes/analysisRoutes.js';
import { briefRouter } from './routes/briefRoutes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

export const app = express();

// Trust the first proxy in production so Secure cookies work behind HTTPS proxies
if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Apply standard security HTTP headers while allowing cross-origin API reads
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Allow exact configured frontend origin(s) with credentials for HTTP-only cookies
const allowedOrigins = env.CLIENT_ORIGIN.split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);

// Parse incoming cookies and JSON bodies with a safe size limit
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

// Ensure MongoDB is connected in serverless environments (no-op when already connected)
app.use(async (req, _res, next) => {
  if (req.method === 'OPTIONS') {
    next();
    return;
  }

  try {
    await connectDatabase();
    next();
  } catch (err) {
    if (req.path === '/' || req.path === '/api/health') {
      // Allow root and /api/health to report actual degraded DB status instead of a generic 500
      next();
      return;
    }
    next(err);
  }
});

// Root API status endpoint
app.get('/', async (_req, res) => {
  if (getDatabaseStatus() !== 'connected') {
    try {
      await connectDatabase();
    } catch (err) {
      console.error(
        'Root status MongoDB connection error:',
        err instanceof Error ? err.message : 'Unknown database error'
      );
    }
  }

  const databaseStatus = getDatabaseStatus();
  const isHealthy = databaseStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    service: 'BriefReady Backend API',
    message: isHealthy
      ? 'Backend is running successfully'
      : 'Backend is running, but database is currently unavailable',
    database: databaseStatus,
  });
});

// API routes
app.use('/api', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/analysis', analysisRouter);
app.use('/api/briefs', briefRouter);

// Consistent 404 and centralized error handling
app.use(notFound);
app.use(errorHandler);

export default app;
