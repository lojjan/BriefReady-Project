import { Router } from 'express';
import { connectDatabase, getDatabaseStatus } from '../config/database.js';
import { env } from '../config/env.js';

export const healthRouter = Router();

/**
 * GET /api/health
 * Reports API status, MongoDB connection status, and current environment.
 * Ensures a live connection on cold/idle serverless wake-ups and returns
 * 503 Service Unavailable if the database cannot be reached.
 */
healthRouter.get('/health', async (_req, res) => {
  if (getDatabaseStatus() !== 'connected') {
    try {
      await connectDatabase();
    } catch (err) {
      console.error(
        'Health check MongoDB connection error:',
        err instanceof Error ? err.message : 'Unknown database error'
      );
    }
  }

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
