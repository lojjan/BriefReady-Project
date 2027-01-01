import { z } from 'zod';
import type {
  AnalysisResult,
  ChecklistItem,
  ClarificationQuestion,
  ConfirmedRequirement,
  MissingInformationItem,
  QuestionPriority,
  ScopeRiskItem,
  UnclearRequirement,
  UnresolvedField,
} from '../types/analysis.js';

export const EXAMPLE_CLIENT_REQUEST =
  'Hi, we need you to build an e-commerce website ASAP. It should look like a modern website and include payment facilities so customers can order online.';

const requirementCategorySchema = z.enum([
  'Feature',
  'Deliverable',
  'Deadline',
  'Responsibility',
  'Constraint',
]);

const riskSeveritySchema = z.enum(['Low', 'Medium', 'High']);
const questionPrioritySchema = z.enum(['High', 'Medium', 'Low']);
const checklistTypeSchema = z.enum(['confirmed', 'follow-up']);

/**
 * Schema matching the structured JSON returned by OpenAI.
 * Note: deliverableSources is returned as an array of { label, sourcePhrase } objects
 * because OpenAI strict JSON schemas do not allow arbitrary dynamic object keys.
 */
export const aiAnalysisPayloadSchema = z.object({
  confirmed: z.array(
    z.object({
      requirement: z.string().trim().min(1).max(200),
      category: requirementCategorySchema,
      sourcePhrase: z.string().trim().min(1).max(300),
    })
  ),
  unclear: z.array(
    z.object({
      item: z.string().trim().min(1).max(150),
      originalPhrase: z.string().trim().min(1).max(300),
      reason: z.string().trim().min(1).max(400),
    })
  ),
  missing: z.array(
    z.object({
      item: z.string().trim().min(1).max(150),
      whyItMatters: z.string().trim().min(1).max(400),
    })
  ),
  risks: z.array(
    z.object({
      title: z.string().trim().min(1).max(150),
      reason: z.string().trim().min(1).max(400),
      severity: riskSeveritySchema,
    })
  ),
  questions: z.array(
    z.object({
      topic: z.string().trim().min(1).max(60),
      priority: questionPrioritySchema,
      question: z.string().trim().min(1).max(400),
      sourceRef: z.string().trim().max(200),
    })
  ),
  brief: z.object({
    description: z.string().trim().min(1).max(1000),
    objective: z.string().trim().min(1).max(600),
    targetAudience: z.string().trim().max(300),
    targetAudienceSource: z.string().trim().max(300),
    constraints: z.string().trim().max(600),
    constraintSources: z.array(z.string().trim().min(1).max(300)),
    confirmedDeliverables: z.array(
      z.object({
        label: z.string().trim().min(1).max(200),
        sourcePhrase: z.string().trim().min(1).max(300),
      })
    ),
    unresolvedFields: z.array(z.string().trim().min(1).max(150)),
    checklist: z.array(
      z.object({
        label: z.string().trim().min(1).max(220),
        type: checklistTypeSchema,
      })
    ),
  }),
});

export type AiAnalysisPayload = z.infer<typeof aiAnalysisPayloadSchema>;

/** Strips surrounding straight or curly quotes added by an LLM. */
function stripQuotes(phrase: string): string {
  return phrase.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
}

/**
 * Verifies that a quoted phrase exists verbatim inside originalRequest (case-insensitive)
 * and returns the exact slice with the client's original casing, or null if not found.
 */
export function verifyVerbatimPhrase(originalRequest: string, candidatePhrase: string): string | null {
  const cleaned = stripQuotes(candidatePhrase);
  if (!cleaned || cleaned.length < 2) return null;

  const haystack = originalRequest.toLowerCase();
  const needle = cleaned.toLowerCase();
  const index = haystack.indexOf(needle);

  if (index === -1) return null;
  return originalRequest.slice(index, index + cleaned.length);
}

function formatAnalysisDate(): string {
  return new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

const PRIORITY_ORDER: Record<QuestionPriority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

/**
 * Validates the raw parsed AI payload with Zod, enforces verbatim quote checks against
 * originalRequest, strips any unverified/fabricated facts, and builds the exact
 * AnalysisResult shape expected by the BriefReady frontend.
 */
export function buildVerifiedAnalysisResult(
  rawAiPayload: unknown,
  originalRequest: string,
  projectNameInput?: string
): AnalysisResult {
  const parsed = aiAnalysisPayloadSchema.parse(rawAiPayload);
  const normalizedRequest = originalRequest.replace(/\r\n/g, '\n').trim();
  const finalProjectName = projectNameInput?.trim() || 'Untitled Project Brief';

  // 1. Confirmed requirements: drop any item whose sourcePhrase is not verbatim in originalRequest
  const confirmed: ConfirmedRequirement[] = [];
  const seenConfirmed = new Set<string>();
  for (const item of parsed.confirmed) {
    const exact = verifyVerbatimPhrase(normalizedRequest, item.sourcePhrase);
    if (!exact) continue;
    const key = `${item.category}:${item.requirement.toLowerCase()}`;
    if (seenConfirmed.has(key)) continue;
    seenConfirmed.add(key);
    confirmed.push({
      id: `c-${confirmed.length + 1}`,
      requirement: item.requirement,
      category: item.category,
      sourcePhrase: exact,
    });
  }

  // 2. Unclear requirements: drop any item whose originalPhrase is not verbatim in originalRequest
  const unclear: UnclearRequirement[] = [];
  const seenUnclear = new Set<string>();
  for (const item of parsed.unclear) {
    const exact = verifyVerbatimPhrase(normalizedRequest, item.originalPhrase);
    if (!exact) continue;
    const key = `${item.item.toLowerCase()}:${exact.toLowerCase()}`;
    if (seenUnclear.has(key)) continue;
    seenUnclear.add(key);
    unclear.push({
      id: `u-${unclear.length + 1}`,
      item: item.item,
      originalPhrase: exact,
      reason: item.reason,
    });
  }

  // 3. Missing information gaps (deduplicated)
  const missing: MissingInformationItem[] = [];
  const seenMissing = new Set<string>();
  for (const item of parsed.missing) {
    const key = item.item.toLowerCase();
    if (seenMissing.has(key)) continue;
    seenMissing.add(key);
    missing.push({
      id: `m-${missing.length + 1}`,
      item: item.item,
      whyItMatters: item.whyItMatters,
    });
  }

  // 4. Scope risks (deduplicated)
  const risks: ScopeRiskItem[] = [];
  const seenRisks = new Set<string>();
  for (const item of parsed.risks) {
    const key = item.title.toLowerCase();
    if (seenRisks.has(key)) continue;
    seenRisks.add(key);
    risks.push({
      id: `r-${risks.length + 1}`,
      title: item.title,
      reason: item.reason,
      severity: item.severity,
    });
  }

  // 5. Prioritised clarification questions (sorted High -> Medium -> Low)
  const questionsRaw: ClarificationQuestion[] = [];
  const seenQuestions = new Set<string>();
  for (const q of parsed.questions) {
    const key = q.question.toLowerCase();
    if (seenQuestions.has(key)) continue;
    seenQuestions.add(key);
    questionsRaw.push({
      id: 'tmp',
      topic: q.topic,
      priority: q.priority,
      question: q.question,
      ...(q.sourceRef ? { sourceRef: q.sourceRef } : {}),
    });
  }
  questionsRaw.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  const questions: ClarificationQuestion[] = questionsRaw.map((q, index) => ({
    ...q,
    id: `q-${index + 1}`,
  }));

  // 6. Target audience & constraints: keep ONLY if backed by an exact quote in originalRequest
  const verifiedAudienceSource = parsed.brief.targetAudienceSource
    ? verifyVerbatimPhrase(normalizedRequest, parsed.brief.targetAudienceSource)
    : null;
  const targetAudience =
    parsed.brief.targetAudience && verifiedAudienceSource ? verifiedAudienceSource : '';

  const verifiedConstraintQuotes = parsed.brief.constraintSources
    .map((phrase) => verifyVerbatimPhrase(normalizedRequest, phrase))
    .filter((phrase): phrase is string => Boolean(phrase));
  const uniqueConstraints = Array.from(new Set(verifiedConstraintQuotes));
  const constraints = uniqueConstraints.join('\n');

  // 7. Confirmed deliverables: drop any deliverable whose sourcePhrase is not verbatim in originalRequest
  const confirmedDeliverables: string[] = [];
  const deliverableSources: Record<string, string> = {};
  const seenDeliverables = new Set<string>();
  for (const deliv of parsed.brief.confirmedDeliverables) {
    const exact = verifyVerbatimPhrase(normalizedRequest, deliv.sourcePhrase);
    if (!exact) continue;
    const key = deliv.label.toLowerCase();
    if (seenDeliverables.has(key)) continue;
    seenDeliverables.add(key);
    confirmedDeliverables.push(deliv.label);
    deliverableSources[deliv.label] = exact;
  }

  // Fallback: if AI omitted deliverables array entries but verified Deliverable/Feature confirmed items exist
  if (confirmedDeliverables.length === 0) {
    for (const req of confirmed) {
      if (req.category === 'Deliverable' || req.category === 'Feature') {
        confirmedDeliverables.push(req.requirement);
        deliverableSources[req.requirement] = req.sourcePhrase;
      }
    }
  }

  // 8. Unresolved fields: force exact status "To be confirmed" and deduplicate
  const unresolvedFields: UnresolvedField[] = [];
  const seenUnresolved = new Set<string>();
  for (const field of parsed.brief.unresolvedFields) {
    const key = field.toLowerCase();
    if (seenUnresolved.has(key)) continue;
    seenUnresolved.add(key);
    unresolvedFields.push({
      id: `uf-${unresolvedFields.length + 1}`,
      field,
      status: 'To be confirmed',
    });
  }

  // 9. Deliverables checklist: enforce 'confirmed' vs 'follow-up' and don't allow confirmed items when none verified
  const checklist: ChecklistItem[] = [];
  const seenChecklist = new Set<string>();
  const hasVerifiedConfirmed = confirmed.length > 0 || confirmedDeliverables.length > 0;
  for (const item of parsed.brief.checklist) {
    const key = item.label.toLowerCase();
    if (seenChecklist.has(key)) continue;
    seenChecklist.add(key);
    checklist.push({
      id: `cl-${checklist.length + 1}`,
      label: item.label,
      type: item.type === 'confirmed' && hasVerifiedConfirmed ? 'confirmed' : 'follow-up',
      checked: false,
    });
  }

  return {
    projectName: finalProjectName,
    analysisDate: formatAnalysisDate(),
    originalRequest: normalizedRequest,
    isSampleMatch: normalizedRequest === EXAMPLE_CLIENT_REQUEST,
    confirmed,
    unclear,
    missing,
    risks,
    questions,
    brief: {
      projectName: finalProjectName,
      description: parsed.brief.description,
      objective: parsed.brief.objective,
      targetAudience,
      constraints,
      confirmedDeliverables,
      deliverableSources,
      unresolvedFields,
      checklist,
      updatedAt: new Date().toISOString(),
    },
  };
}
