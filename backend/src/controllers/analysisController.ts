import type { Request, Response } from 'express';
import { z } from 'zod';
import { analyzeClientRequest } from '../services/ai/analysisService.js';

const analyzeRequestSchema = z.object({
  projectName: z
    .string()
    .trim()
    .max(120, 'Project name must be at most 120 characters long.')
    .optional(),
  originalRequest: z
    .string({ message: 'Client request text is required.' })
    .trim()
    .min(15, 'Please provide a client request of at least 15 characters.')
    .max(12_000, 'Client request must be at most 12,000 characters long.'),
});

/**
 * POST /api/analysis
 * Protected endpoint that analyses a raw client request using the configured AI
 * provider and returns a strictly validated AnalysisResult matching the frontend contract.
 */
export async function analyzeRequest(req: Request, res: Response): Promise<void> {
  const { projectName, originalRequest } = analyzeRequestSchema.parse(req.body);

  const analysis = await analyzeClientRequest(originalRequest, projectName);

  res.status(200).json({ analysis });
}
