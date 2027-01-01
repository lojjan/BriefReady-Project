import { Router } from 'express';
import { getDatabaseStatus } from '../config/database.js';
import { env } from '../config/env.js';

export const healthRouter = Router();

/**
 * GET /api/health
 * Reports API status, MongoDB connection status, and current environment.
 * Returns 503 Service Unavailable if the database is not connected.
 */
healthRouter.get('/health', (_req, res) => {
  const databaseStatus = getDatabaseStatus();
  const isHealthy = databaseStatus === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    status: isHealthy ? 'ok' : 'degraded',
    service: 'BriefReady Backend API',
    database: databaseStatus,
    environment: env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});
