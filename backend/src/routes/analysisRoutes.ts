import { Router } from 'express';
import { analyzeRequest } from '../controllers/analysisController.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const analysisRouter = Router();

// Protect AI analysis endpoint so only authenticated users can invoke the AI service
analysisRouter.post('/', requireAuth, analyzeRequest);
