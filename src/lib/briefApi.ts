import { apiRequest, type ApiResult } from './api';
import type {
  AnalysisResult,
  SavedAnalysis,
  SavedAnalysisSummary,
  UpdateBriefPayload,
} from '../types/brief';

interface AnalyzeResponse {
  analysis: AnalysisResult;
}

interface SavedAnalysisResponse {
  item: SavedAnalysis;
}

interface SavedAnalysisListResponse {
  items: SavedAnalysisSummary[];
}

interface DeleteBriefResponse {
  message: string;
  id: string;
}

/**
 * Calls POST /api/analysis to analyse a client request using the backend AI provider.
 */
export function analyzeRequestApi(
  originalRequest: string,
  projectName?: string
): Promise<ApiResult<AnalyzeResponse>> {
  const trimmedName = projectName?.trim();
  return apiRequest<AnalyzeResponse>('/analysis', {
    method: 'POST',
    body: JSON.stringify({
      originalRequest: originalRequest.trim(),
      ...(trimmedName ? { projectName: trimmedName } : {}),
    }),
  });
}

/**
 * Calls POST /api/briefs to save a generated analysis for the authenticated user.
 */
export function saveBriefApi(
  analysis: AnalysisResult
): Promise<ApiResult<SavedAnalysisResponse>> {
  return apiRequest<SavedAnalysisResponse>('/briefs', {
    method: 'POST',
    body: JSON.stringify({ analysis }),
  });
}

/**
 * Calls GET /api/briefs to list the authenticated user's saved analyses (newest first).
 */
export function listBriefsApi(): Promise<ApiResult<SavedAnalysisListResponse>> {
  return apiRequest<SavedAnalysisListResponse>('/briefs', {
    method: 'GET',
  });
}

/**
 * Calls GET /api/briefs/:id to load a single saved analysis owned by the authenticated user.
 */
export function getBriefByIdApi(id: string): Promise<ApiResult<SavedAnalysisResponse>> {
  return apiRequest<SavedAnalysisResponse>(`/briefs/${encodeURIComponent(id)}`, {
    method: 'GET',
  });
}

/**
 * Calls PATCH /api/briefs/:id to update editable brief fields, projectName, and/or questions.
 * Never includes immutable fields such as originalRequest or userId.
 */
export function updateBriefApi(
  id: string,
  payload: UpdateBriefPayload
): Promise<ApiResult<SavedAnalysisResponse>> {
  return apiRequest<SavedAnalysisResponse>(`/briefs/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

/**
 * Calls DELETE /api/briefs/:id to permanently delete a saved analysis owned by the user.
 */
export function deleteBriefApi(id: string): Promise<ApiResult<DeleteBriefResponse>> {
  return apiRequest<DeleteBriefResponse>(`/briefs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
