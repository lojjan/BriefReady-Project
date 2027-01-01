export type RequirementCategory =
  | 'Feature'
  | 'Deliverable'
  | 'Deadline'
  | 'Responsibility'
  | 'Constraint';

export type RiskSeverity = 'Low' | 'Medium' | 'High';

export type QuestionPriority = 'High' | 'Medium' | 'Low';

export type StageStatus = 'Pending' | 'In Progress' | 'Completed';

export interface ConfirmedRequirement {
  id: string;
  requirement: string;
  category: RequirementCategory;
  /** Exact verbatim substring extracted from the client's original request. */
  sourcePhrase: string;
}

export interface UnclearRequirement {
  id: string;
  item: string;
  /** Exact verbatim substring extracted from the client's original request. */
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
  status: string; // Default: "To be confirmed"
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
  targetAudience: string; // Only rendered when non-empty
  constraints: string; // Only rendered when non-empty
  confirmedDeliverables: string[];
  /** Optional map linking deliverable label -> exact verbatim sourcePhrase quote. */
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

export interface AnalysisStageInfo {
  id: number;
  title: string;
  description: string;
  status: StageStatus;
  detail?: string;
}

export interface BackendUser {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSession {
  id: string;
  name: string;
  email: string;
  roleLabel: string;
  signedInAt: string;
}

export interface SampleRequestOption {
  id: string;
  label: string;
  channel: string;
  projectName: string;
  text: string;
}

export interface SavedAnalysisCounts {
  confirmed: number;
  unclear: number;
  missing: number;
  risks: number;
  questions: number;
}

export interface SavedAnalysisSummary {
  id: string;
  projectName: string;
  analysisDate: string;
  counts: SavedAnalysisCounts;
  createdAt: string;
  updatedAt: string;
}

export interface SavedAnalysis {
  id: string;
  projectName: string;
  originalRequest: string;
  analysis: AnalysisResult;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateBriefPayload {
  projectName?: string;
  brief?: Omit<ProjectBriefData, 'updatedAt'>;
  questions?: ClarificationQuestion[];
}

export type BriefSaveStatus = 'idle' | 'unsaved' | 'saving' | 'saved' | 'error';
