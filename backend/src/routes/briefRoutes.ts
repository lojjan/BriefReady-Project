import { Router } from 'express';
import {
  deleteBrief,
  getBriefById,
  listBriefs,
  saveBrief,
  updateBrief,
} from '../controllers/briefController.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const briefRouter = Router();

// Every brief endpoint requires a valid authenticated session cookie
briefRouter.use(requireAuth);

briefRouter.post('/', saveBrief);
briefRouter.get('/', listBriefs);
briefRouter.get('/:id', getBriefById);
briefRouter.patch('/:id', updateBrief);
briefRouter.delete('/:id', deleteBrief);
