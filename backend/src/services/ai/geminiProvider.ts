import type { ApiError as GeminiApiError } from '@google/genai' with { 'resolution-mode': 'import' };
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import type { AIAnalysisInput, AIProvider } from './aiProvider.js';

export interface GeminiProviderOptions {
  apiKey?: string;
  model?: string;
}

type GenAIModule = typeof import('@google/genai', { with: { 'resolution-mode': 'import' } });

// Cached dynamic import because @google/genai ships as ESM while backend compiles as CommonJS
let genAIModulePromise: Promise<GenAIModule> | null = null;

function loadGenAI(): Promise<GenAIModule> {
  if (!genAIModulePromise) {
    genAIModulePromise = import('@google/genai');
  }
  return genAIModulePromise;
}

function mapGeminiError(err: unknown, ApiErrorClass: typeof GeminiApiError): AppError {
  if (err instanceof AppError) return err;

  if (err instanceof Error && (err.name === 'AbortError' || err.name === 'TimeoutError')) {
    return new AppError('AI analysis request timed out. Please try again.', 504);
  }

  if (err instanceof ApiErrorClass) {
    if (err.status === 429) {
      return new AppError(
        'AI service rate limit or quota exceeded. Please try again later.',
        429
      );
    }

    if (err.status === 401 || err.status === 403) {
      return new AppError(
        'AI service authentication failed. Please verify server GEMINI_API_KEY / AI_API_KEY configuration.',
        502
      );
    }

    if (err.status === 408 || err.status === 504) {
      return new AppError('AI analysis request timed out. Please try again.', 504);
    }

    return new AppError('AI analysis service failed to process the request.', 502);
  }

  if (err instanceof Error && /timeout|timed out|abort/i.test(err.message)) {
    return new AppError('AI analysis request timed out. Please try again.', 504);
  }

  return new AppError('Unable to complete AI analysis right now. Please try again.', 502);
}

/**
 * Google Gemini adapter implementing the provider-independent AIProvider contract.
 * Uses the official @google/genai SDK with JSON Schema Structured Outputs.
 */
export class GeminiProvider implements AIProvider {
  public readonly name = 'gemini';
  private readonly explicitApiKey?: string;
  private readonly explicitModel?: string;

  constructor(options?: GeminiProviderOptions) {
    this.explicitApiKey = options?.apiKey;
    this.explicitModel = options?.model;
  }

  private getApiKey(): string {
    if (this.explicitApiKey !== undefined) {
      return this.explicitApiKey;
    }
    return env.GEMINI_API_KEY || env.AI_API_KEY;
  }

  private getModel(): string {
    return this.explicitModel ?? env.GEMINI_MODEL;
  }

  public isConfigured(): boolean {
    return Boolean(this.getApiKey().trim());
  }

  public async generateStructuredJson(input: AIAnalysisInput): Promise<string | null> {
    const apiKey = this.getApiKey().trim();
    if (!apiKey) {
      throw new AppError(
        'AI analysis is not configured on the server. Set GEMINI_API_KEY or AI_API_KEY in backend/.env to enable this endpoint.',
        503
      );
    }

    const { ApiError, GoogleGenAI } = await loadGenAI();
    const client = new GoogleGenAI({ apiKey });

    try {
      const response = await client.models.generateContent({
        model: this.getModel(),
        contents: input.userPrompt,
        config: {
          systemInstruction: input.systemPrompt,
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseJsonSchema: input.jsonSchema,
          httpOptions: {
            timeout: input.timeoutMs,
          },
        },
      });

      return response.text ?? null;
    } catch (err) {
      throw mapGeminiError(err, ApiError);
    }
  }
}
