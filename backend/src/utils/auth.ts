import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { CookieOptions } from 'express';
import { env } from '../config/env.js';

const BCRYPT_SALT_ROUNDS = 12;
const TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

export const AUTH_COOKIE_NAME = 'briefready_token';

interface AuthTokenPayload {
  sub: string;
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(
  plainPassword: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, passwordHash);
}

export function signAuthToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: TOKEN_MAX_AGE_SECONDS,
  });
}

export function verifyAuthToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (typeof decoded === 'string' || typeof decoded.sub !== 'string' || !decoded.sub) {
    throw new Error('Invalid token payload');
  }
  return { sub: decoded.sub };
}

export function getAuthCookieOptions(): CookieOptions {
  const isProduction = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    // Lax works across http://localhost:5173 and http://localhost:5000 in local dev;
    // None + Secure supports cross-origin HTTPS deployments in production.
    sameSite: isProduction ? 'none' : 'lax',
    maxAge: TOKEN_MAX_AGE_SECONDS * 1000,
    path: '/',
  };
}

export function getClearAuthCookieOptions(): CookieOptions {
  const { maxAge: _ignored, ...options } = getAuthCookieOptions();
  return options;
}
