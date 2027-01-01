import dotenv from 'dotenv';
import { z } from 'zod';

// Load variables from backend/.env into process.env
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CLIENT_ORIGIN: z
    .string()
    .trim()
    .min(1, 'CLIENT_ORIGIN is required')
    .refine(
      (value) => value !== '*' && !value.split(',').some((item) => item.trim() === '*'),
      'CLIENT_ORIGIN must be an explicit origin URL, never a wildcard "*"'
    )
    .default('http://localhost:5173'),
  MONGODB_URI: z.string().trim().min(1, 'MONGODB_URI is required'),
  JWT_SECRET: z
    .string()
    .trim()
    .min(32, 'JWT_SECRET is required and must be at least 32 characters long'),
  // Provider selection & optional credentials (so health/auth start cleanly without AI keys)
  AI_PROVIDER: z.enum(['openai', 'gemini']).default('openai'),
  AI_API_KEY: z.string().trim().optional().default(''),
  OPENAI_MODEL: z.string().trim().min(1).default('gpt-4o-mini'),
  GEMINI_API_KEY: z.string().trim().optional().default(''),
  GEMINI_MODEL: z.string().trim().min(1).default('gemini-3.5-flash-lite'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
