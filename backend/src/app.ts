import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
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

// Apply standard security HTTP headers
app.use(helmet());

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

// API routes
app.use('/api', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/analysis', analysisRouter);
app.use('/api/briefs', briefRouter);

// Consistent 404 and centralized error handling
app.use(notFound);
app.use(errorHandler);
