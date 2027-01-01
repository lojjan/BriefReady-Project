import type { AnalysisResult } from '../types/analysis.js';
import type { AIProvider } from './ai/aiProvider.js';
import { analyzeClientRequest as runProviderIndependentAnalysis } from './ai/analysisService.js';
import { OpenAIProvider } from './ai/openaiProvider.js';

export type RawCompletionRunner = (
  projectName: string | undefined,
  originalRequest: string
) => Promise<string | null>;

/**
 * Backward-compatible wrapper preserving the original OpenAI analysis service API
 * while delegating all prompting, validation, and orchestration to ai/analysisService.ts.
 */
export async function analyzeClientRequest(
  originalRequest: string,
  projectName?: string,
  options?: {
    apiKey?: string;
    model?: string;
    runner?: RawCompletionRunner;
  }
): Promise<AnalysisResult> {
  const provider: AIProvider = options?.runner
    ? {
        name: 'openai-mock',
        isConfigured: () => true,
        generateStructuredJson: () => options.runner!(projectName, originalRequest),
      }
    : new OpenAIProvider({ apiKey: options?.apiKey, model: options?.model });

  return runProviderIndependentAnalysis(originalRequest, projectName, { provider });
}
