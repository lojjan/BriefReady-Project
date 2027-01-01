import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  ProjectAnalysisModel,
  toSavedAnalysisDto,
  toSavedAnalysisSummaryDto,
} from '../models/ProjectAnalysis.js';
import { AppError } from '../utils/AppError.js';
import {
  objectIdParamSchema,
  saveBriefSchema,
  updateBriefSchema,
} from '../validators/briefSchemas.js';

function getAuthenticatedUserId(req: Request): mongoose.Types.ObjectId {
  if (!req.userId || !mongoose.Types.ObjectId.isValid(req.userId)) {
    throw new AppError('Authentication required. Please log in.', 401);
  }
  return new mongoose.Types.ObjectId(req.userId);
}

/**
 * POST /api/briefs
 * Saves a generated project analysis owned strictly by the authenticated user.
 */
export async function saveBrief(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const { analysis } = saveBriefSchema.parse(req.body);

  const originalRequest = analysis.originalRequest.trim();
  const syncedProjectName =
    analysis.projectName.trim() || analysis.brief.projectName.trim() || 'Untitled Project Brief';
  const nowIso = new Date().toISOString();

  const normalizedAnalysis = {
    ...analysis,
    projectName: syncedProjectName,
    originalRequest,
    brief: {
      ...analysis.brief,
      projectName: syncedProjectName,
      updatedAt: nowIso,
    },
  };

  const doc = await ProjectAnalysisModel.create({
    userId,
    projectName: syncedProjectName,
    originalRequest,
    analysis: normalizedAnalysis,
  });

  res.status(201).json({
    item: toSavedAnalysisDto(doc),
  });
}

/**
 * GET /api/briefs
 * Lists lightweight summaries of the authenticated user's saved analyses, newest first.
 */
export async function listBriefs(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);

  const docs = await ProjectAnalysisModel.find({ userId }).sort({ updatedAt: -1 });

  res.status(200).json({
    items: docs.map(toSavedAnalysisSummaryDto),
  });
}

/**
 * GET /api/briefs/:id
 * Returns one full saved analysis if and only if it belongs to the authenticated user.
 */
export async function getBriefById(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const { id } = objectIdParamSchema.parse(req.params);

  const doc = await ProjectAnalysisModel.findOne({ _id: id, userId });
  if (!doc) {
    throw new AppError('Saved analysis not found.', 404);
  }

  res.status(200).json({
    item: toSavedAnalysisDto(doc),
  });
}

/**
 * PATCH /api/briefs/:id
 * Updates editable brief fields, projectName, and/or clarification questions.
 * Keeps originalRequest strictly immutable and synchronizes projectName across fields.
 */
export async function updateBrief(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const { id } = objectIdParamSchema.parse(req.params);
  const payload = updateBriefSchema.parse(req.body);

  const updateFields: Record<string, unknown> = {
    'analysis.brief.updatedAt': new Date().toISOString(),
  };

  const nextProjectName = (payload.projectName ?? payload.brief?.projectName)?.trim();
  if (nextProjectName) {
    updateFields.projectName = nextProjectName;
    updateFields['analysis.projectName'] = nextProjectName;
    updateFields['analysis.brief.projectName'] = nextProjectName;
  }

  if (payload.brief) {
    const {
      description,
      objective,
      targetAudience,
      constraints,
      confirmedDeliverables,
      deliverableSources,
      unresolvedFields,
      checklist,
    } = payload.brief;

    if (description !== undefined) {
      updateFields['analysis.brief.description'] = description;
    }
    if (objective !== undefined) {
      updateFields['analysis.brief.objective'] = objective;
    }
    if (targetAudience !== undefined) {
      updateFields['analysis.brief.targetAudience'] = targetAudience;
    }
    if (constraints !== undefined) {
      updateFields['analysis.brief.constraints'] = constraints;
    }
    if (confirmedDeliverables !== undefined) {
      updateFields['analysis.brief.confirmedDeliverables'] = confirmedDeliverables;
    }
    if (deliverableSources !== undefined) {
      updateFields['analysis.brief.deliverableSources'] = deliverableSources;
    }
    if (unresolvedFields !== undefined) {
      updateFields['analysis.brief.unresolvedFields'] = unresolvedFields;
    }
    if (checklist !== undefined) {
      updateFields['analysis.brief.checklist'] = checklist;
    }
  }

  if (payload.questions !== undefined) {
    updateFields['analysis.questions'] = payload.questions;
  }

  const updated = await ProjectAnalysisModel.findOneAndUpdate(
    { _id: id, userId },
    { $set: updateFields },
    { returnDocument: 'after', runValidators: true }
  );

  if (!updated) {
    throw new AppError('Saved analysis not found.', 404);
  }

  res.status(200).json({
    item: toSavedAnalysisDto(updated),
  });
}

/**
 * DELETE /api/briefs/:id
 * Deletes a saved analysis owned by the authenticated user.
 */
export async function deleteBrief(req: Request, res: Response): Promise<void> {
  const userId = getAuthenticatedUserId(req);
  const { id } = objectIdParamSchema.parse(req.params);

  const deleted = await ProjectAnalysisModel.findOneAndDelete({ _id: id, userId });
  if (!deleted) {
    throw new AppError('Saved analysis not found.', 404);
  }

  res.status(200).json({
    message: 'Saved analysis deleted.',
    id: String(deleted._id),
  });
}
