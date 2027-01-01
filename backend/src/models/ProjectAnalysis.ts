import mongoose, { Schema, type Document, type Types } from 'mongoose';
import type {
  AnalysisResult,
  ChecklistItem,
  ClarificationQuestion,
  ConfirmedRequirement,
  MissingInformationItem,
  ProjectBriefData,
  ScopeRiskItem,
  UnclearRequirement,
  UnresolvedField,
} from '../types/analysis.js';

export interface IProjectAnalysis {
  userId: Types.ObjectId;
  projectName: string;
  originalRequest: string;
  analysis: AnalysisResult;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectAnalysisDocument extends Document, IProjectAnalysis {}

export interface SavedAnalysisSummaryDto {
  id: string;
  projectName: string;
  analysisDate: string;
  counts: {
    confirmed: number;
    unclear: number;
    missing: number;
    risks: number;
    questions: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface SavedAnalysisDto {
  id: string;
  projectName: string;
  originalRequest: string;
  analysis: AnalysisResult;
  createdAt: string;
  updatedAt: string;
}

const confirmedSchema = new Schema<ConfirmedRequirement>(
  {
    id: { type: String, required: true },
    requirement: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ['Feature', 'Deliverable', 'Deadline', 'Responsibility', 'Constraint'],
    },
    sourcePhrase: { type: String, required: true },
  },
  { _id: false }
);

const unclearSchema = new Schema<UnclearRequirement>(
  {
    id: { type: String, required: true },
    item: { type: String, required: true },
    originalPhrase: { type: String, required: true },
    reason: { type: String, required: true },
  },
  { _id: false }
);

const missingSchema = new Schema<MissingInformationItem>(
  {
    id: { type: String, required: true },
    item: { type: String, required: true },
    whyItMatters: { type: String, required: true },
  },
  { _id: false }
);

const riskSchema = new Schema<ScopeRiskItem>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    reason: { type: String, required: true },
    severity: {
      type: String,
      required: true,
      enum: ['Low', 'Medium', 'High'],
    },
  },
  { _id: false }
);

const questionSchema = new Schema<ClarificationQuestion>(
  {
    id: { type: String, required: true },
    topic: { type: String, required: true },
    priority: {
      type: String,
      required: true,
      enum: ['High', 'Medium', 'Low'],
    },
    question: { type: String, required: true },
    sourceRef: { type: String, required: false },
  },
  { _id: false }
);

const unresolvedFieldSchema = new Schema<UnresolvedField>(
  {
    id: { type: String, required: true },
    field: { type: String, required: true },
    status: { type: String, required: true },
  },
  { _id: false }
);

const checklistItemSchema = new Schema<ChecklistItem>(
  {
    id: { type: String, required: true },
    label: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: ['confirmed', 'follow-up'],
    },
    checked: { type: Boolean, required: true },
  },
  { _id: false }
);

const briefSchema = new Schema<ProjectBriefData>(
  {
    projectName: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '' },
    objective: { type: String, default: '' },
    targetAudience: { type: String, default: '' },
    constraints: { type: String, default: '' },
    confirmedDeliverables: { type: [String], default: [] },
    // Mixed avoids Mongoose Map key-casting issues when deliverable labels contain '.' or '$'
    deliverableSources: { type: Schema.Types.Mixed, default: {} },
    unresolvedFields: { type: [unresolvedFieldSchema], default: [] },
    checklist: { type: [checklistItemSchema], default: [] },
    updatedAt: { type: String, required: false },
  },
  { _id: false }
);

const analysisSchema = new Schema<AnalysisResult>(
  {
    projectName: { type: String, required: true, trim: true, maxlength: 120 },
    analysisDate: { type: String, required: true },
    originalRequest: {
      type: String,
      required: true,
      trim: true,
      maxlength: 12000,
      immutable: true,
    },
    isSampleMatch: { type: Boolean, required: true, default: false },
    confirmed: { type: [confirmedSchema], default: [] },
    unclear: { type: [unclearSchema], default: [] },
    missing: { type: [missingSchema], default: [] },
    risks: { type: [riskSchema], default: [] },
    questions: { type: [questionSchema], default: [] },
    brief: { type: briefSchema, required: true },
  },
  { _id: false }
);

const projectAnalysisSchema = new Schema<ProjectAnalysisDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner user ID is required'],
      index: true,
      immutable: true,
    },
    projectName: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [120, 'Project name must be at most 120 characters long'],
    },
    originalRequest: {
      type: String,
      required: [true, 'Original client request is required'],
      trim: true,
      maxlength: [12000, 'Original client request must be at most 12000 characters long'],
      immutable: true,
    },
    analysis: {
      type: analysisSchema,
      required: [true, 'Analysis result is required'],
    },
  },
  {
    timestamps: true,
    collection: 'project_analyses',
  }
);

projectAnalysisSchema.index({ userId: 1, updatedAt: -1 });

function sanitizeDeliverableSources(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }

  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      continue;
    }
    if (typeof value === 'string') {
      clean[key] = value;
    }
  }
  return clean;
}

export function toSavedAnalysisSummaryDto(
  doc: ProjectAnalysisDocument
): SavedAnalysisSummaryDto {
  return {
    id: String(doc._id),
    projectName: doc.projectName,
    analysisDate: doc.analysis.analysisDate,
    counts: {
      confirmed: doc.analysis.confirmed.length,
      unclear: doc.analysis.unclear.length,
      missing: doc.analysis.missing.length,
      risks: doc.analysis.risks.length,
      questions: doc.analysis.questions.length,
    },
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toSavedAnalysisDto(doc: ProjectAnalysisDocument): SavedAnalysisDto {
  const analysis = doc.analysis;
  const brief = analysis.brief;

  const cleanAnalysis: AnalysisResult = {
    projectName: doc.projectName,
    analysisDate: analysis.analysisDate,
    originalRequest: doc.originalRequest,
    isSampleMatch: Boolean(analysis.isSampleMatch),
    confirmed: analysis.confirmed.map((item) => ({
      id: item.id,
      requirement: item.requirement,
      category: item.category,
      sourcePhrase: item.sourcePhrase,
    })),
    unclear: analysis.unclear.map((item) => ({
      id: item.id,
      item: item.item,
      originalPhrase: item.originalPhrase,
      reason: item.reason,
    })),
    missing: analysis.missing.map((item) => ({
      id: item.id,
      item: item.item,
      whyItMatters: item.whyItMatters,
    })),
    risks: analysis.risks.map((item) => ({
      id: item.id,
      title: item.title,
      reason: item.reason,
      severity: item.severity,
    })),
    questions: analysis.questions.map((item) => ({
      id: item.id,
      topic: item.topic,
      priority: item.priority,
      question: item.question,
      ...(item.sourceRef !== undefined ? { sourceRef: item.sourceRef } : {}),
    })),
    brief: {
      projectName: doc.projectName,
      description: brief.description,
      objective: brief.objective,
      targetAudience: brief.targetAudience,
      constraints: brief.constraints,
      confirmedDeliverables: [...brief.confirmedDeliverables],
      ...(brief.deliverableSources !== undefined
        ? { deliverableSources: sanitizeDeliverableSources(brief.deliverableSources) }
        : {}),
      unresolvedFields: brief.unresolvedFields.map((item) => ({
        id: item.id,
        field: item.field,
        status: item.status,
      })),
      checklist: brief.checklist.map((item) => ({
        id: item.id,
        label: item.label,
        type: item.type,
        checked: Boolean(item.checked),
      })),
      ...(brief.updatedAt !== undefined ? { updatedAt: brief.updatedAt } : {}),
    },
  };

  return {
    id: String(doc._id),
    projectName: doc.projectName,
    originalRequest: doc.originalRequest,
    analysis: cleanAnalysis,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export const ProjectAnalysisModel = mongoose.model<ProjectAnalysisDocument>(
  'ProjectAnalysis',
  projectAnalysisSchema
);
