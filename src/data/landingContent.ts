export interface NavItem {
  label: string;
  sectionId: string;
}

export interface WorkflowStep {
  number: string;
  title: string;
  description: string;
  stageLabel: string;
  icon: 'paste' | 'analyze' | 'clarify' | 'brief';
}

export interface FeatureItem {
  id: string;
  title: string;
  description: string;
  badge: string;
  icon: 'extraction' | 'ambiguity' | 'risk' | 'clarification' | 'brief';
  span?: 'wide' | 'normal';
}

export interface ConfirmedRequirementSample {
  id: string;
  requirement: string;
  category: 'Feature' | 'Deliverable' | 'Deadline' | 'Responsibility' | 'Constraint';
  sourcePhrase: string;
}

export interface UnclearRequirementSample {
  id: string;
  item: string;
  originalPhrase: string;
  reason: string;
}

export interface MissingInfoSample {
  id: string;
  item: string;
}

export interface ScopeRiskSample {
  id: string;
  title: string;
  reason: string;
  severity: 'Low' | 'Medium' | 'High';
}

export interface ClarificationQuestionSample {
  id: string;
  topic: string;
  priority: 'High' | 'Medium';
  question: string;
}

export interface UnresolvedFieldSample {
  field: string;
  status: 'To be confirmed';
}

export interface ChecklistItemSample {
  label: string;
  type: 'confirmed' | 'follow-up';
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', sectionId: 'home' },
  { label: 'About', sectionId: 'about' },
  { label: 'Features', sectionId: 'features' },
  { label: 'Contact', sectionId: 'contact' },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    number: '01',
    title: 'Paste the client’s project request',
    description:
      'Copy the original message from email, WhatsApp, or any chat thread straight into BriefReady—no external integrations needed.',
    stageLabel: 'INPUT',
    icon: 'paste',
  },
  {
    number: '02',
    title: 'Let AI analyse requirements',
    description:
      'Separate explicitly stated features, deliverables, deadlines, and constraints while keeping every finding tied to its exact source phrase.',
    stageLabel: 'ANALYSE',
    icon: 'analyze',
  },
  {
    number: '03',
    title: 'Identify unclear and missing information',
    description:
      'Flag vague requests, unspecified decisions, and potential scope risks, then prepare prioritised questions to send to your client.',
    stageLabel: 'CLARIFY',
    icon: 'clarify',
  },
  {
    number: '04',
    title: 'Generate a structured project brief',
    description:
      'Produce an editable brief and deliverables checklist with confirmed items separated from unresolved details marked “To be confirmed.”',
    stageLabel: 'GENERATE BRIEF',
    icon: 'brief',
  },
];

export const FEATURES: FeatureItem[] = [
  {
    id: 'requirement-extraction',
    title: 'AI Requirement Extraction',
    description:
      'Extracts details explicitly stated by the client across features, deliverables, deadlines, responsibilities, and constraints—each linked back to the exact source phrase.',
    badge: 'Evidence-based',
    icon: 'extraction',
    span: 'wide',
  },
  {
    id: 'ambiguity-detection',
    title: 'Ambiguity Detection',
    description:
      'Spots vague terms like “modern website” or “ASAP” and separates missing project decisions from confirmed requirements so assumptions never slip in.',
    badge: 'Gap check',
    icon: 'ambiguity',
    span: 'normal',
  },
  {
    id: 'scope-risk-analysis',
    title: 'Scope Risk Analysis',
    description:
      'Flags broad scope, unspecified deliverables, unclear timelines, and expansion risks with Low, Medium, or High severity indicators for your review.',
    badge: 'Risk review',
    icon: 'risk',
    span: 'normal',
  },
  {
    id: 'client-clarification-assistant',
    title: 'Client Clarification Assistant',
    description:
      'Creates prioritised, topic-grouped clarification questions you can edit and copy individually or as a complete client message.',
    badge: 'Client-ready',
    icon: 'clarification',
    span: 'normal',
  },
  {
    id: 'smart-project-brief-generation',
    title: 'Smart Project Brief Generation',
    description:
      'Turns analysis results into an editable project brief with overview, confirmed deliverables, unresolved fields marked “To be confirmed,” and a deliverables checklist.',
    badge: 'Editable output',
    icon: 'brief',
    span: 'wide',
  },
];

export const SAMPLE_PREVIEW = {
  projectName: 'Online Store Rebuild',
  analysisDate: 'Sample Analysis Preview',
  originalRequest:
    '“Hi, we need you to build an e-commerce website ASAP. It should look like a modern website and include payment facilities so customers can order online.”',
  confirmed: [
    {
      id: 'c1',
      requirement: 'E-commerce website',
      category: 'Deliverable',
      sourcePhrase: '“Build an e-commerce website”',
    },
    {
      id: 'c2',
      requirement: 'Payment functionality',
      category: 'Feature',
      sourcePhrase: '“Include payment facilities”',
    },
  ] satisfies ConfirmedRequirementSample[],
  unclear: [
    {
      id: 'u1',
      item: 'Design style',
      originalPhrase: '“Modern website”',
      reason: 'No specific design direction or reference is given.',
    },
    {
      id: 'u2',
      item: 'Deadline',
      originalPhrase: '“ASAP”',
      reason: 'No actual delivery date is provided.',
    },
  ] satisfies UnclearRequirementSample[],
  missing: [
    { id: 'm1', item: 'Number of website pages' },
    { id: 'm2', item: 'Target audience' },
    { id: 'm3', item: 'Required user roles' },
    { id: 'm4', item: 'Content and image responsibilities' },
    { id: 'm5', item: 'Acceptance criteria' },
  ] satisfies MissingInfoSample[],
  risks: [
    {
      id: 'r1',
      title: 'Broad or undefined project scope',
      reason: 'Page count, user roles, and product catalog requirements are unspecified.',
      severity: 'High',
    },
    {
      id: 'r2',
      title: 'Unclear delivery deadline',
      reason: '“ASAP” creates misaligned timeline expectations without a concrete target date.',
      severity: 'Medium',
    },
    {
      id: 'r3',
      title: 'Unspecified content responsibilities',
      reason: 'Ownership of product copy, imagery, and checkout details is not stated.',
      severity: 'Low',
    },
  ] satisfies ScopeRiskSample[],
  questions: [
    {
      id: 'q1',
      topic: 'Scope',
      priority: 'High',
      question: 'How many pages should the website contain?',
    },
    {
      id: 'q2',
      topic: 'Payments',
      priority: 'High',
      question: 'Which payment gateway would you like to use?',
    },
    {
      id: 'q3',
      topic: 'Timeline',
      priority: 'High',
      question: 'What is the expected delivery date?',
    },
    {
      id: 'q4',
      topic: 'Design',
      priority: 'Medium',
      question: 'Do you have a preferred design style?',
    },
  ] satisfies ClarificationQuestionSample[],
  unresolvedFields: [
    { field: 'Number of pages', status: 'To be confirmed' },
    { field: 'Design preferences', status: 'To be confirmed' },
    { field: 'Delivery date', status: 'To be confirmed' },
  ] satisfies UnresolvedFieldSample[],
  checklist: [
    { label: 'Develop the website', type: 'confirmed' },
    { label: 'Implement payment functionality', type: 'confirmed' },
    { label: 'Confirm website page count', type: 'follow-up' },
    { label: 'Finalise design preferences', type: 'follow-up' },
  ] satisfies ChecklistItemSample[],
};

export const ABOUT_PAIN_POINTS = [
  'Vague phrases like “modern website” or “ASAP” leave critical details open to guesswork.',
  'Missing decisions—page counts, user roles, and content ownership—surface too late.',
  'Assumptions accidentally get treated as confirmed deliverables, triggering scope confusion.',
  'Back-and-forth clarification stalls kickoff and wastes billable development time.',
];

export const ABOUT_OUTCOMES = [
  'Every confirmed requirement stays anchored to its exact source phrase.',
  'Unclear terms and missing decisions are separated clearly before coding starts.',
  'Unresolved items remain visibly marked “To be confirmed” inside the brief.',
  'Single, uncluttered workspace built strictly for freelancers and developers.',
];

export const CORE_PRINCIPLES = [
  {
    title: 'Original request preserved',
    description: 'The client’s original message stays accessible at every step of the workflow.',
  },
  {
    title: 'No invented requirements',
    description: 'AI-identified gaps and assumptions never appear disguised as confirmed facts.',
  },
  {
    title: 'Single-user simplicity',
    description: 'One focused interface for freelancers and small teams—no client accounts needed.',
  },
  {
    title: 'Fully editable briefs',
    description: 'Review, refine, and edit every brief detail and checklist item before sending.',
  },
];

export const CONTACT_INFO = [
  {
    label: 'Email',
    value: 'hello@briefready.example',
    note: 'Placeholder contact address',
  },
  {
    label: 'General inquiries',
    value: 'support@briefready.example',
    note: 'Placeholder support inbox',
  },
  {
    label: 'Availability',
    value: 'Mon – Fri, 9:00 – 18:00',
    note: 'Placeholder response window',
  },
];
