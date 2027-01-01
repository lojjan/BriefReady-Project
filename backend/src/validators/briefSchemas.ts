import mongoose from 'mongoose';
import { z } from 'zod';

const OBJECT_ID_HEX_REGEX = /^[a-fA-F0-9]{24}$/;
const FORBIDDEN_RECORD_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export const objectIdParamSchema = z.object({
  id: z
    .string()
    .trim()
    .refine(
      (value) => OBJECT_ID_HEX_REGEX.test(value) && mongoose.Types.ObjectId.isValid(value),
      'Invalid brief identifier.'
    ),
});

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

const confirmedRequirementSchema = z.object({
  id: z.string().trim().min(1).max(100),
  requirement: z.string().trim().min(1).max(1000),
  category: requirementCategorySchema,
  sourcePhrase: z.string().trim().min(1).max(2000),
});

const unclearRequirementSchema = z.object({
  id: z.string().trim().min(1).max(100),
  item: z.string().trim().min(1).max(1000),
  originalPhrase: z.string().trim().min(1).max(2000),
  reason: z.string().trim().min(1).max(1500),
});

const missingInformationSchema = z.object({
  id: z.string().trim().min(1).max(100),
  item: z.string().trim().min(1).max(1000),
  whyItMatters: z.string().trim().min(1).max(1500),
});

const scopeRiskSchema = z.object({
  id: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(300),
  reason: z.string().trim().min(1).max(1500),
  severity: riskSeveritySchema,
});

export const clarificationQuestionSchema = z.object({
  id: z.string().trim().min(1).max(100),
  topic: z.string().trim().min(1).max(200),
  priority: questionPrioritySchema,
  question: z.string().trim().min(1).max(1500),
  sourceRef: z.string().trim().max(2000).optional(),
});

const unresolvedFieldSchema = z.object({
  id: z.string().trim().min(1).max(100),
  field: z.string().trim().min(1).max(300),
  status: z.string().trim().min(1).max(300),
});

const checklistItemSchema = z.object({
  id: z.string().trim().min(1).max(100),
  label: z.string().trim().min(1).max(500),
  type: checklistTypeSchema,
  checked: z.boolean(),
});

const deliverableSourcesSchema = z
  .unknown()
  .superRefine((value, ctx) => {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
      ctx.addIssue({
        code: 'custom',
        message: 'deliverableSources must be an object mapping deliverables to source quotes.',
      });
      return;
    }

    const keys = Object.keys(value as Record<string, unknown>);
    if (keys.length > 100) {
      ctx.addIssue({
        code: 'custom',
        message: 'Too many deliverable source entries (maximum 100).',
      });
    }
    for (const key of keys) {
      if (FORBIDDEN_RECORD_KEYS.has(key)) {
        ctx.addIssue({
          code: 'custom',
          message: `Disallowed key "${key}" in deliverableSources.`,
        });
      }
    }
  })
  .pipe(z.record(z.string().min(1).max(200), z.string().max(2000)));

export const projectBriefDataSchema = z.object({
  projectName: z.string().trim().min(1).max(120),
  description: z.string().max(5000),
  objective: z.string().max(3000),
  targetAudience: z.string().max(1500),
  constraints: z.string().max(3000),
  confirmedDeliverables: z.array(z.string().trim().min(1).max(300)).max(100),
  deliverableSources: deliverableSourcesSchema.optional(),
  unresolvedFields: z.array(unresolvedFieldSchema).max(100),
  checklist: z.array(checklistItemSchema).max(200),
  updatedAt: z.string().max(100).optional(),
});

export const analysisResultSchema = z.object({
  projectName: z.string().trim().min(1).max(120),
  analysisDate: z.string().trim().min(1).max(100),
  originalRequest: z
    .string()
    .trim()
    .min(15, 'Original client request must be at least 15 characters long.')
    .max(12000, 'Original client request must be at most 12000 characters long.'),
  isSampleMatch: z.boolean().default(false),
  confirmed: z.array(confirmedRequirementSchema).max(100),
  unclear: z.array(unclearRequirementSchema).max(100),
  missing: z.array(missingInformationSchema).max(100),
  risks: z.array(scopeRiskSchema).max(100),
  questions: z.array(clarificationQuestionSchema).max(100),
  brief: projectBriefDataSchema,
});

// Intentionally omits userId: owner is always derived from the authenticated session cookie.
export const saveBriefSchema = z.object({
  analysis: analysisResultSchema,
});

export const editableBriefPatchSchema = z
  .object({
    projectName: z.string().trim().min(1).max(120).optional(),
    description: z.string().max(5000).optional(),
    objective: z.string().max(3000).optional(),
    targetAudience: z.string().max(1500).optional(),
    constraints: z.string().max(3000).optional(),
    confirmedDeliverables: z.array(z.string().trim().min(1).max(300)).max(100).optional(),
    deliverableSources: deliverableSourcesSchema.optional(),
    unresolvedFields: z.array(unresolvedFieldSchema).max(100).optional(),
    checklist: z.array(checklistItemSchema).max(200).optional(),
  })
  .strict();

// Strict schema rejects any attempt to modify immutable/protected fields (e.g. originalRequest, userId).
export const updateBriefSchema = z
  .object({
    projectName: z.string().trim().min(1).max(120).optional(),
    brief: editableBriefPatchSchema.optional(),
    questions: z.array(clarificationQuestionSchema).max(100).optional(),
  })
  .strict()
  .refine(
    (payload) =>
      payload.projectName !== undefined ||
      payload.questions !== undefined ||
      (payload.brief !== undefined && Object.keys(payload.brief).length > 0),
    { message: 'Provide at least one updatable field (projectName, brief, or questions).' }
  );

export type SaveBriefInput = z.infer<typeof saveBriefSchema>;
export type UpdateBriefInput = z.infer<typeof updateBriefSchema>;
