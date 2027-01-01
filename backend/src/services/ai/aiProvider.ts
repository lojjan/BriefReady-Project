export interface AIAnalysisInput {
  systemPrompt: string;
  userPrompt: string;
  jsonSchema: Record<string, unknown>;
  schemaName: string;
  timeoutMs: number;
}

/**
 * Provider-independent contract implemented by each AI vendor adapter
 * (e.g., OpenAI today, Google Gemini in a later milestone).
 */
export interface AIProvider {
  /** Short non-sensitive identifier for logs (e.g., 'openai', 'gemini'). */
  readonly name: string;

  /** Returns true when required server-side credentials are configured. */
  isConfigured(): boolean;

  /**
   * Sends a structured JSON analysis request to the AI provider and returns the
   * raw JSON text response. Adapters must map vendor SDK errors into safe AppError
   * instances without leaking secrets or client request text.
   */
  generateStructuredJson(input: AIAnalysisInput): Promise<string | null>;
}
