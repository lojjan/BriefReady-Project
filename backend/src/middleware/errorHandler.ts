import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

interface JsonSyntaxError extends SyntaxError {
  status?: number;
  body?: unknown;
}

interface MongoDuplicateKeyError extends Error {
  code?: number;
  keyPattern?: Record<string, unknown>;
}

/**
 * Centralized Express error handler.
 * Returns consistent JSON responses and hides stack traces/details in production.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // Zod request validation errors
  if (err instanceof ZodError) {
    res.status(400).json({
      status: 'error',
      message: err.issues[0]?.message || 'Validation failed',
      errors: err.flatten().fieldErrors,
    });
    return;
  }

  // Malformed JSON request bodies
  const syntaxErr = err as JsonSyntaxError;
  if (syntaxErr instanceof SyntaxError && syntaxErr.status === 400 && 'body' in syntaxErr) {
    res.status(400).json({
      status: 'error',
      message: 'Invalid JSON payload in request body',
    });
    return;
  }

  // Mongoose duplicate key error (e.g., concurrent duplicate email signup)
  const mongoErr = err as MongoDuplicateKeyError;
  if (mongoErr?.code === 11000) {
    const isEmail = Boolean(mongoErr.keyPattern?.email);
    res.status(409).json({
      status: 'error',
      message: isEmail
        ? 'An account with this email already exists.'
        : 'A record with that unique value already exists.',
    });
    return;
  }

  // Mongoose validation and invalid ID errors
  if (err instanceof mongoose.Error.ValidationError) {
    const firstMsg = Object.values(err.errors)[0]?.message || 'Validation failed';
    res.status(400).json({
      status: 'error',
      message: firstMsg,
    });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      status: 'error',
      message: 'Invalid identifier provided',
    });
    return;
  }

  // Known operational HTTP errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      message: err.message,
    });
    return;
  }

  // Unexpected errors: log safely, never leak stack traces or secrets in production
  const safeMessage = err instanceof Error ? err.message : 'Unknown error';
  console.error('Unhandled error:', safeMessage);

  res.status(500).json({
    status: 'error',
    message: 'Internal server error',
    ...(env.NODE_ENV === 'development' ? { detail: safeMessage } : {}),
  });
};
