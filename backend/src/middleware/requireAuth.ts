/// <reference path="../types/express.d.ts" />

import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError.js';
import {
  AUTH_COOKIE_NAME,
  getClearAuthCookieOptions,
  verifyAuthToken,
} from '../utils/auth.js';

/**
 * Protects routes by verifying the HTTP-only JWT authentication cookie.
 * Attaches the authenticated user's ID to req.userId.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = req.cookies?.[AUTH_COOKIE_NAME];

  if (typeof token !== 'string' || !token) {
    next(new AppError('Authentication required. Please log in.', 401));
    return;
  }

  try {
    const payload = verifyAuthToken(token);
    req.userId = payload.sub;
    next();
  } catch {
    res.clearCookie(AUTH_COOKIE_NAME, getClearAuthCookieOptions());
    next(new AppError('Invalid or expired session. Please log in again.', 401));
  }
}
