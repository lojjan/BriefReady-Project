import OpenAI from 'openai';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/AppError.js';
import type { AIAnalysisInput, AIProvider } from './aiProvider.js';

export interface OpenAIProviderOptions {
  apiKey?: string;
  model?: string;
}

function mapOpenAIError(err: unknown): AppError {
  if (err instanceof AppError) return err;

  if (err instanceof OpenAI.APIConnectionTimeoutError) {
    return new AppError('AI analysis request timed out. Please try again.', 504);
  }

  if (err instanceof OpenAI.AuthenticationError) {
    return new AppError(
      'AI service authentication failed. Please verify server AI_API_KEY configuration.',
      502
    );
  }

  if (err instanceof OpenAI.RateLimitError) {
    return new AppError(
      'AI service rate limit or quota exceeded. Please try again later.',
      429
    );
  }

  if (err instanceof OpenAI.APIError) {
    return new AppError('AI analysis service failed to process the request.', 502);
  }

  return new AppError('Unable to complete AI analysis right now. Please try again.', 502);
}

/**
 * OpenAI adapter implementing the provider-independent AIProvider contract.
 * Preserved intact during preparation for future provider migration.
 */
export class OpenAIProvider implements AIProvider {
  public readonly name = 'openai';
  private readonly explicitApiKey?: string;
  private readonly explicitModel?: string;

  constructor(options?: OpenAIProviderOptions) {
    this.explicitApiKey = options?.apiKey;
    this.explicitModel = options?.model;
  }

  private getApiKey(): string {
    return this.explicitApiKey ?? env.AI_API_KEY;
  }

  private getModel(): string {
    return this.explicitModel ?? env.OPENAI_MODEL;
  }

  public isConfigured(): boolean {
    return Boolean(this.getApiKey().trim());
  }

  public async generateStructuredJson(input: AIAnalysisInput): Promise<string | null> {
    const apiKey = this.getApiKey();
    if (!apiKey.trim()) {
      throw new AppError(
        'AI analysis is not configured on the server. Set AI_API_KEY in backend/.env to enable this endpoint.',
        503
      );
    }

    const client = new OpenAI({
      apiKey,
      timeout: input.timeoutMs,
      maxRetries: 1,
    });

    try {
      const response = await client.chat.completions.create({
        model: this.getModel(),
        temperature: 0.1,
        messages: [
          { role: 'system', content: input.systemPrompt },
          { role: 'user', content: input.userPrompt },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: input.schemaName,
            strict: true,
            schema: input.jsonSchema,
          },
        },
      });

      return response.choices[0]?.message?.content ?? null;
    } catch (err) {
      throw mapOpenAIError(err);
    }
  }
}
