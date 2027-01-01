import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';

const backendDir = path.resolve(process.cwd(), 'backend');
process.chdir(backendDir);
const require = createRequire(path.join(backendDir, 'package.json'));

const dotenv = require('dotenv');
dotenv.config({ path: path.join(backendDir, '.env'), quiet: true });

// Ensure AI_API_KEY is treated as empty inside the test process to verify 503 safely
process.env.AI_API_KEY = '';

const { app } = require(path.join(backendDir, 'dist/app.js'));
const { AppError } = require(path.join(backendDir, 'dist/utils/AppError.js'));
const { signAuthToken, AUTH_COOKIE_NAME } = require(path.join(backendDir, 'dist/utils/auth.js'));
const { analyzeClientRequest: runViaService, getDefaultAIProvider } = require(path.join(backendDir, 'dist/services/ai/analysisService.js'));
const { GeminiProvider } = require(path.join(backendDir, 'dist/services/ai/geminiProvider.js'));
const { analyzeClientRequest: runViaOpenAIWrapper } = require(path.join(backendDir, 'dist/services/openaiAnalysisService.js'));
const { verifyVerbatimPhrase } = require(path.join(backendDir, 'dist/services/analysisValidator.js'));

const sampleRequest =
  'Hi, we need you to build an e-commerce website ASAP. It should look like a modern website and include payment facilities so customers can order online.';

const mockAiPayload = {
  confirmed: [
    {
      requirement: 'E-commerce website',
      category: 'Deliverable',
      sourcePhrase: '“BUILD AN E-COMMERCE WEBSITE”',
    },
    {
      requirement: 'Payment functionality',
      category: 'Feature',
      sourcePhrase: 'include payment facilities',
    },
    {
      requirement: 'Fabricated multi-vendor marketplace',
      category: 'Feature',
      sourcePhrase: 'allow third-party vendors to sell',
    },
  ],
  unclear: [
    {
      item: 'Design style',
      originalPhrase: '“Modern Website”',
      reason: 'No concrete visual references given.',
    },
    {
      item: 'Deadline',
      originalPhrase: 'ASAP',
      reason: 'No actual launch date provided.',
    },
    {
      item: 'Fabricated unclear item',
      originalPhrase: 'phrase that does not exist anywhere',
      reason: 'Should be dropped.',
    },
  ],
  missing: [
    { item: 'Number of website pages', whyItMatters: 'Affects scope and estimate.' },
    { item: 'Payment gateway selection', whyItMatters: 'Affects fees and integration work.' },
  ],
  risks: [
    { title: 'Broad scope', reason: 'Page count is not defined.', severity: 'High' },
  ],
  questions: [
    { topic: 'Design', priority: 'Low', question: 'Do you have reference sites?', sourceRef: 'Unclear: modern website' },
    { topic: 'Scope', priority: 'High', question: 'How many pages should it contain?', sourceRef: 'Missing: Number of pages' },
  ],
  brief: {
    description: 'Build an e-commerce website with online payments.',
    objective: 'Deliver the storefront once open items are confirmed.',
    targetAudience: 'Fabricated luxury shoppers',
    targetAudienceSource: 'not actually in the message',
    constraints: 'Must use AWS Lambda',
    constraintSources: ['invented AWS constraint'],
    confirmedDeliverables: [
      { label: 'E-commerce website', sourcePhrase: 'build an e-commerce website' },
      { label: 'Payment functionality', sourcePhrase: 'include payment facilities' },
      { label: 'Fabricated mobile app', sourcePhrase: 'build a native iOS app' },
    ],
    unresolvedFields: ['Number of pages', 'Delivery date', 'Number of pages'],
    checklist: [
      { label: 'Develop the website', type: 'confirmed' },
      { label: 'Confirm number of pages', type: 'follow-up' },
    ],
  },
};

function createMockProvider(overrides = {}) {
  return {
    name: 'mock-provider',
    isConfigured: () => true,
    generateStructuredJson: async () => JSON.stringify(mockAiPayload),
    ...overrides,
  };
}

async function main() {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}/api`;
  const authCookie = `${AUTH_COOKIE_NAME}=${signAuthToken('507f1f77bcf86cd799439011')}`;

  try {
    // 1. Auth protection & input validation unchanged on POST /api/analysis
    const unauth = await fetch(`${base}/analysis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ originalRequest: sampleRequest }),
    });
    assert.equal(unauth.status, 401);

    const badToken = await fetch(`${base}/analysis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: `${AUTH_COOKIE_NAME}=bad.token` },
      body: JSON.stringify({ originalRequest: sampleRequest }),
    });
    assert.equal(badToken.status, 401);

    const shortBody = await fetch(`${base}/analysis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: authCookie },
      body: JSON.stringify({ originalRequest: 'Too short' }),
    });
    assert.equal(shortBody.status, 400);

    const longBody = await fetch(`${base}/analysis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: authCookie },
      body: JSON.stringify({ originalRequest: 'A'.repeat(12_001) }),
    });
    assert.equal(longBody.status, 400);
    console.log('[PASS] POST /api/analysis auth (401) and Zod validation (400) preserved');

    // 2. Missing AI_API_KEY still returns 503 on default OpenAI provider
    const noKeyRes = await fetch(`${base}/analysis`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: authCookie },
      body: JSON.stringify({ projectName: 'Test Store', originalRequest: sampleRequest }),
    });
    assert.equal(noKeyRes.status, 503);
    console.log('[PASS] POST /api/analysis without AI_API_KEY -> 503');

    // 3. Provider-independent orchestrator with unconfigured mock provider -> 503
    await assert.rejects(
      () =>
        runViaService(sampleRequest, 'Store', {
          provider: createMockProvider({ isConfigured: () => false }),
        }),
      (err) => err.statusCode === 503
    );

    // 4. Provider timeout / rate-limit errors preserved cleanly
    await assert.rejects(
      () =>
        runViaService(sampleRequest, 'Store', {
          provider: createMockProvider({
            generateStructuredJson: async () => {
              throw new AppError('AI analysis request timed out. Please try again.', 504);
            },
          }),
        }),
      (err) => err.statusCode === 504
    );

    await assert.rejects(
      () =>
        runViaService(sampleRequest, 'Store', {
          provider: createMockProvider({
            generateStructuredJson: async () => {
              throw new AppError('AI service rate limit or quota exceeded. Please try again later.', 429);
            },
          }),
        }),
      (err) => err.statusCode === 429
    );

    // 5. Empty, malformed JSON, and schema-invalid responses -> 502
    await assert.rejects(
      () => runViaService(sampleRequest, 'Store', { provider: createMockProvider({ generateStructuredJson: async () => '' }) }),
      (err) => err.statusCode === 502 && /empty response/i.test(err.message)
    );
    await assert.rejects(
      () => runViaService(sampleRequest, 'Store', { provider: createMockProvider({ generateStructuredJson: async () => '{{{bad' }) }),
      (err) => err.statusCode === 502 && /malformed JSON/i.test(err.message)
    );
    await assert.rejects(
      () => runViaService(sampleRequest, 'Store', { provider: createMockProvider({ generateStructuredJson: async () => JSON.stringify({ confirmed: 'invalid' }) }) }),
      (err) => err.statusCode === 502 && /invalid structured response/i.test(err.message)
    );
    console.log('[PASS] Mock provider error cases (503, 504, 429, 502 empty/malformed/invalid) passed');

    // 6. Verify AIAnalysisInput passed to provider & full anti-hallucination verification
    let capturedInput = null;
    const mockResult = await runViaService(sampleRequest, 'Online Store Rebuild', {
      provider: createMockProvider({
        generateStructuredJson: async (input) => {
          capturedInput = input;
          return JSON.stringify(mockAiPayload);
        },
      }),
    });
    assert.ok(capturedInput.systemPrompt.includes('EXACT verbatim substring'));
    assert.ok(capturedInput.userPrompt.includes(sampleRequest));
    assert.equal(capturedInput.schemaName, 'briefready_analysis');
    assert.equal(capturedInput.jsonSchema.type, 'object');
    assert.equal(capturedInput.timeoutMs, 30_000);

    assert.equal(mockResult.confirmed.length, 2);
    assert.equal(mockResult.confirmed[0].sourcePhrase, 'build an e-commerce website');
    assert.equal(mockResult.unclear.length, 2);
    assert.equal(mockResult.unclear[0].originalPhrase, 'modern website');
    assert.equal(mockResult.questions[0].priority, 'High');
    assert.equal(mockResult.brief.targetAudience, '');
    assert.equal(mockResult.brief.constraints, '');
    assert.deepEqual(mockResult.brief.confirmedDeliverables, ['E-commerce website', 'Payment functionality']);
    assert.equal(mockResult.brief.unresolvedFields.length, 2);
    assert.ok(mockResult.brief.unresolvedFields.every((f) => f.status === 'To be confirmed'));
    console.log('[PASS] Provider-independent service + anti-hallucination verification passed');

    // 7. Backward-compatible OpenAI wrapper still works
    const wrappedResult = await runViaOpenAIWrapper(sampleRequest, 'Wrapper Check', {
      runner: async () => JSON.stringify(mockAiPayload),
    });
    assert.equal(wrappedResult.projectName, 'Wrapper Check');
    assert.equal(wrappedResult.confirmed.length, 2);
    assert.equal(verifyVerbatimPhrase(sampleRequest, '“BUILD AN E-COMMERCE WEBSITE”'), 'build an e-commerce website');
    console.log('[PASS] Backward-compatible openaiAnalysisService wrapper passed');

    // 8. GeminiProvider selection & unconfigured 503 guard
    assert.equal(getDefaultAIProvider('openai').name, 'openai');
    assert.equal(getDefaultAIProvider('gemini').name, 'gemini');
    const unconfiguredGemini = new GeminiProvider({ apiKey: '' });
    assert.equal(unconfiguredGemini.isConfigured(), false);
    await assert.rejects(
      () => runViaService(sampleRequest, 'Gemini Test', { provider: unconfiguredGemini }),
      (err) => err.statusCode === 503 && /GEMINI_API_KEY/i.test(err.message)
    );
    const configuredGemini = new GeminiProvider({ apiKey: 'dummy-test-key' });
    assert.equal(configuredGemini.isConfigured(), true);
    console.log('[PASS] GeminiProvider factory selection & missing-key guard passed');

    console.log('\nALL PROVIDER-INDEPENDENT AI TESTS PASSED (0 paid API calls made).');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((err) => {
  console.error('[FAIL]', err instanceof Error ? err.message : err);
  process.exit(1);
});
