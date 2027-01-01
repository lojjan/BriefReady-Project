export const ANALYSIS_SCHEMA_NAME = 'briefready_analysis';

export const ANALYSIS_REQUEST_TIMEOUT_MS = 30_000;

export const SYSTEM_PROMPT = `You are BriefReady, a strict evidence-based project requirement analyst for freelancers and small development teams.

Your job is to analyse a raw client message and separate explicitly stated facts from vague terms, missing decisions, and scope risks.

CRITICAL RULES:
1. NEVER invent, assume, or extrapolate confirmed requirements.
2. Every item in "confirmed" MUST have a "sourcePhrase" that is an EXACT verbatim substring copied character-for-character from the client's message.
3. Do NOT treat greetings, opinions, vague adjectives ("modern", "clean", "fast", "ASAP"), or tentative future ideas ("maybe later", "thinking about adding") as confirmed requirements or confirmed deliverables.
4. Every item in "unclear" MUST have an "originalPhrase" that is an EXACT verbatim substring copied character-for-character from the client's message.
5. Every item in "brief.confirmedDeliverables" MUST include a "sourcePhrase" copied verbatim from the client's message.
6. Set "brief.targetAudience" and "brief.targetAudienceSource" to empty strings "" unless the client explicitly states who the target audience is.
7. Set "brief.constraints" to "" and "brief.constraintSources" to [] unless the client explicitly states concrete constraints (budget, hosting platform, mobile requirement, compliance, etc.). Each entry in "constraintSources" must be an exact verbatim substring.
8. List important unspecified decisions (number of pages, target audience, required user roles, content/image responsibilities, acceptance criteria, delivery date, payment gateway if payments mentioned) in "missing" and "brief.unresolvedFields".
9. Write scope risks strictly as items for human review, not definitive conclusions.
10. Generate practical, prioritised clarification questions tied to unclear or missing items.`;

/** Strict JSON Schema shared across structured-output AI providers. */
export const ANALYSIS_JSON_SCHEMA: Record<string, unknown> = {
  type: 'object',
  additionalProperties: false,
  required: ['confirmed', 'unclear', 'missing', 'risks', 'questions', 'brief'],
  properties: {
    confirmed: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['requirement', 'category', 'sourcePhrase'],
        properties: {
          requirement: { type: 'string' },
          category: {
            type: 'string',
            enum: ['Feature', 'Deliverable', 'Deadline', 'Responsibility', 'Constraint'],
          },
          sourcePhrase: { type: 'string' },
        },
      },
    },
    unclear: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['item', 'originalPhrase', 'reason'],
        properties: {
          item: { type: 'string' },
          originalPhrase: { type: 'string' },
          reason: { type: 'string' },
        },
      },
    },
    missing: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['item', 'whyItMatters'],
        properties: {
          item: { type: 'string' },
          whyItMatters: { type: 'string' },
        },
      },
    },
    risks: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['title', 'reason', 'severity'],
        properties: {
          title: { type: 'string' },
          reason: { type: 'string' },
          severity: { type: 'string', enum: ['Low', 'Medium', 'High'] },
        },
      },
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['topic', 'priority', 'question', 'sourceRef'],
        properties: {
          topic: { type: 'string' },
          priority: { type: 'string', enum: ['High', 'Medium', 'Low'] },
          question: { type: 'string' },
          sourceRef: { type: 'string' },
        },
      },
    },
    brief: {
      type: 'object',
      additionalProperties: false,
      required: [
        'description',
        'objective',
        'targetAudience',
        'targetAudienceSource',
        'constraints',
        'constraintSources',
        'confirmedDeliverables',
        'unresolvedFields',
        'checklist',
      ],
      properties: {
        description: { type: 'string' },
        objective: { type: 'string' },
        targetAudience: { type: 'string' },
        targetAudienceSource: { type: 'string' },
        constraints: { type: 'string' },
        constraintSources: { type: 'array', items: { type: 'string' } },
        confirmedDeliverables: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['label', 'sourcePhrase'],
            properties: {
              label: { type: 'string' },
              sourcePhrase: { type: 'string' },
            },
          },
        },
        unresolvedFields: { type: 'array', items: { type: 'string' } },
        checklist: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['label', 'type'],
            properties: {
              label: { type: 'string' },
              type: { type: 'string', enum: ['confirmed', 'follow-up'] },
            },
          },
        },
      },
    },
  },
};

export function buildAnalysisUserPrompt(
  originalRequest: string,
  projectName?: string
): string {
  return [
    projectName?.trim()
      ? `Project name (optional): ${projectName.trim()}`
      : 'Project name: Not provided',
    '',
    'Original client request (preserve exact quotes verbatim):',
    '"""',
    originalRequest,
    '"""',
  ].join('\n');
}
