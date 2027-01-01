import { ZodError } from 'zod';
import { env } from '../../config/env.js';
import type { AnalysisResult } from '../../types/analysis.js';
import { AppError } from '../../utils/AppError.js';
import { buildVerifiedAnalysisResult } from '../analysisValidator.js';
import type { AIProvider } from './aiProvider.js';
import {
  ANALYSIS_JSON_SCHEMA,
  ANALYSIS_REQUEST_TIMEOUT_MS,
  ANALYSIS_SCHEMA_NAME,
  SYSTEM_PROMPT,
  buildAnalysisUserPrompt,
} from './analysisPrompt.js';
import { GeminiProvider } from './geminiProvider.js';
import { OpenAIProvider } from './openaiProvider.js';

export interface AnalyzeClientRequestOptions {
  /** Optional provider override (used for tests or custom selection). */
  provider?: AIProvider;
  /** Optional timeout override in milliseconds. */
  timeoutMs?: number;
}

/**
 * Resolves the active AI provider from AI_PROVIDER env configuration.
 * Supports 'openai' (default) and 'gemini' without changing controllers or validators.
 */
export function getDefaultAIProvider(providerName: 'openai' | 'gemini' = env.AI_PROVIDER): AIProvider {
  if (providerName === 'gemini') {
    return new GeminiProvider();
  }
  return new OpenAIProvider();
}

function getMissingKeyMessage(providerName: string): string {
  if (providerName === 'gemini') {
    return 'AI analysis is not configured on the server. Set GEMINI_API_KEY or AI_API_KEY in backend/.env to enable this endpoint.';
  }
  return 'AI analysis is not configured on the server. Set AI_API_KEY in backend/.env to enable this endpoint.';
}

function normalizeServiceError(err: unknown): AppError {
  if (err instanceof AppError) return err;

  if (err instanceof ZodError || err instanceof SyntaxError) {
    return new AppError(
      'AI returned an invalid structured response. Please try again.',
      502
    );
  }

  return new AppError('Unable to complete AI analysis right now. Please try again.', 502);
}

/**
 * Provider-independent orchestrator for client requirement analysis.
 * Keeps prompting, structured JSON validation, verbatim quote verification, and
 * error conventions decoupled from any specific AI SDK.
 */
export async function analyzeClientRequest(
  originalRequest: string,
  projectName?: string,
  options?: AnalyzeClientRequestOptions
): Promise<AnalysisResult> {
  const provider = options?.provider ?? getDefaultAIProvider();
  const timeoutMs = options?.timeoutMs ?? ANALYSIS_REQUEST_TIMEOUT_MS;

  if (!provider.isConfigured()) {
    throw new AppError(getMissingKeyMessage(provider.name), 503);
  }

  const userPrompt = buildAnalysisUserPrompt(originalRequest, projectName);

  try {
    const rawContent = await provider.generateStructuredJson({
      systemPrompt: SYSTEM_PROMPT,
      userPrompt,
      jsonSchema: ANALYSIS_JSON_SCHEMA,
      schemaName: ANALYSIS_SCHEMA_NAME,
      timeoutMs,
    });

    if (!rawContent || !rawContent.trim()) {
      throw new AppError('AI returned an empty response. Please try again.', 502);
    }

    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(rawContent);
    } catch {
      throw new AppError(
        'AI returned malformed JSON output. Please try again.',
        502
      );
    }

    return buildVerifiedAnalysisResult(parsedJson, originalRequest, projectName);
  } catch (err) {
    const mapped = normalizeServiceError(err);
    // Log only non-sensitive provider name, status code, and safe message
    console.error(`[${provider.name}] AI analysis error [${mapped.statusCode}]: ${mapped.message}`);
    throw mapped;
  }
}
