import type { Request, Response } from 'express';
import { z } from 'zod';
import { UserModel, toSafeUser } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import {
  AUTH_COOKIE_NAME,
  getAuthCookieOptions,
  getClearAuthCookieOptions,
  hashPassword,
  signAuthToken,
  verifyPassword,
} from '../utils/auth.js';

const signupSchema = z.object({
  name: z
    .string({ message: 'Name is required.' })
    .trim()
    .min(2, 'Name must be at least 2 characters long.')
    .max(100, 'Name must be at most 100 characters long.'),
  email: z
    .string({ message: 'Email address is required.' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address.')
    .max(254, 'Email address is too long.'),
  password: z
    .string({ message: 'Password is required.' })
    .min(8, 'Password must be at least 8 characters long.')
    .max(128, 'Password must be at most 128 characters long.'),
});

const loginSchema = z.object({
  email: z
    .string({ message: 'Email address is required.' })
    .trim()
    .toLowerCase()
    .email('Please provide a valid email address.'),
  password: z
    .string({ message: 'Password is required.' })
    .min(1, 'Password is required.')
    .max(128, 'Password is too long.'),
});

export async function signup(req: Request, res: Response): Promise<void> {
  const { name, email, password } = signupSchema.parse(req.body);

  const existing = await UserModel.findOne({ email }).select('_id').lean();
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await hashPassword(password);

  const user = await UserModel.create({
    name,
    email,
    passwordHash,
  });

  const token = signAuthToken(String(user._id));
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

  res.status(201).json({
    user: toSafeUser(user),
  });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = loginSchema.parse(req.body);

  // Explicitly select passwordHash since it is excluded by default
  const user = await UserModel.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await verifyPassword(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  const token = signAuthToken(String(user._id));
  res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

  res.status(200).json({
    user: toSafeUser(user),
  });
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, getClearAuthCookieOptions());
  res.status(200).json({
    message: 'Logged out successfully.',
  });
}

export async function getMe(req: Request, res: Response): Promise<void> {
  if (!req.userId) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  const user = await UserModel.findById(req.userId);
  if (!user) {
    res.clearCookie(AUTH_COOKIE_NAME, getClearAuthCookieOptions());
    throw new AppError('Authentication required. Please log in.', 401);
  }

  res.status(200).json({
    user: toSafeUser(user),
  });
}
