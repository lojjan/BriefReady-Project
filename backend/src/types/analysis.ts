export type RequirementCategory =
  | 'Feature'
  | 'Deliverable'
  | 'Deadline'
  | 'Responsibility'
  | 'Constraint';

export type RiskSeverity = 'Low' | 'Medium' | 'High';

export type QuestionPriority = 'High' | 'Medium' | 'Low';

export interface ConfirmedRequirement {
  id: string;
  requirement: string;
  category: RequirementCategory;
  sourcePhrase: string;
}

export interface UnclearRequirement {
  id: string;
  item: string;
  originalPhrase: string;
  reason: string;
}

export interface MissingInformationItem {
  id: string;
  item: string;
  whyItMatters: string;
}

export interface ScopeRiskItem {
  id: string;
  title: string;
  reason: string;
  severity: RiskSeverity;
}

export interface ClarificationQuestion {
  id: string;
  topic: string;
  priority: QuestionPriority;
  question: string;
  sourceRef?: string;
}

export interface UnresolvedField {
  id: string;
  field: string;
  status: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  type: 'confirmed' | 'follow-up';
  checked: boolean;
}

export interface ProjectBriefData {
  projectName: string;
  description: string;
  objective: string;
  targetAudience: string;
  constraints: string;
  confirmedDeliverables: string[];
  deliverableSources?: Record<string, string>;
  unresolvedFields: UnresolvedField[];
  checklist: ChecklistItem[];
  updatedAt?: string;
}

export interface AnalysisResult {
  projectName: string;
  analysisDate: string;
  originalRequest: string;
  isSampleMatch: boolean;
  confirmed: ConfirmedRequirement[];
  unclear: UnclearRequirement[];
  missing: MissingInformationItem[];
  risks: ScopeRiskItem[];
  questions: ClarificationQuestion[];
  brief: ProjectBriefData;
}
