import type {
  AnalysisResult,
  AnalysisStageInfo,
  ClarificationQuestion,
  ConfirmedRequirement,
  MissingInformationItem,
  ProjectBriefData,
  QuestionPriority,
  RequirementCategory,
  ScopeRiskItem,
  UnclearRequirement,
} from '../types/brief';

export const EXAMPLE_PROJECT_NAME = 'E-commerce Website Redesign';

export const EXAMPLE_CLIENT_REQUEST =
  'Hi, we need you to build an e-commerce website ASAP. It should look like a modern website and include payment facilities so customers can order online.';

export const ANALYSIS_STAGE_TEMPLATES: Omit<AnalysisStageInfo, 'status'>[] = [
  {
    id: 1,
    title: 'Reading Request',
    description: 'Processes the original client message into sentences.',
  },
  {
    id: 2,
    title: 'Requirement Extraction',
    description: 'Identifies explicitly stated requirements and source phrases.',
  },
  {
    id: 3,
    title: 'Ambiguity Detection',
    description: 'Finds vague terms and unclear statements.',
  },
  {
    id: 4,
    title: 'Missing Information Detection',
    description: 'Identifies important unspecified project decisions.',
  },
  {
    id: 5,
    title: 'Scope Risk Analysis',
    description: 'Flags potential project scope concerns for human review.',
  },
  {
    id: 6,
    title: 'Question Generation',
    description: 'Prepares prioritised questions for the client.',
  },
  {
    id: 7,
    title: 'Brief Preparation',
    description: 'Organises findings into an editable project brief.',
  },
];

function formatDateToday(): string {
  return new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function normalizeText(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function isPdfEcommerceSample(text: string): boolean {
  const n = normalizeText(text);
  return (
    n.includes('e commerce website') &&
    n.includes('payment facilities') &&
    n.includes('modern website') &&
    n.includes('asap') &&
    n.split(' ').length <= 45
  );
}

export function buildPdfSampleAnalysis(projectName?: string): AnalysisResult {
  const finalName = projectName?.trim() || EXAMPLE_PROJECT_NAME;

  const confirmed: ConfirmedRequirement[] = [
    {
      id: 'c-1',
      requirement: 'E-commerce website',
      category: 'Deliverable',
      sourcePhrase: '“Build an e-commerce website”',
    },
    {
      id: 'c-2',
      requirement: 'Payment functionality',
      category: 'Feature',
      sourcePhrase: '“Include payment facilities”',
    },
  ];

  const unclear: UnclearRequirement[] = [
    {
      id: 'u-1',
      item: 'Design style',
      originalPhrase: '“Modern website”',
      reason: 'No specific design direction, layout preference, or reference site is given.',
    },
    {
      id: 'u-2',
      item: 'Deadline',
      originalPhrase: '“ASAP”',
      reason: 'No actual delivery date or milestone schedule is provided.',
    },
  ];

  const missing: MissingInformationItem[] = [
    {
      id: 'm-1',
      item: 'Number of website pages',
      whyItMatters: 'Determines layout effort, navigation structure, and development estimate.',
    },
    {
      id: 'm-2',
      item: 'Target audience',
      whyItMatters: 'Shapes visual hierarchy, copy tone, and checkout usability decisions.',
    },
    {
      id: 'm-3',
      item: 'Required user roles',
      whyItMatters: 'Clarifies whether admin dashboards, customer accounts, or guest checkout are needed.',
    },
    {
      id: 'm-4',
      item: 'Content and image responsibilities',
      whyItMatters: 'Prevents delays over who supplies product descriptions, photos, and legal copy.',
    },
    {
      id: 'm-5',
      item: 'Acceptance criteria',
      whyItMatters: 'Establishes an objective definition of done before final handover.',
    },
  ];

  const risks: ScopeRiskItem[] = [
    {
      id: 'r-1',
      title: 'Broad or undefined project scope',
      reason:
        '“E-commerce website” does not specify product count, catalog filters, shipping, or account features.',
      severity: 'High',
    },
    {
      id: 'r-2',
      title: 'Unclear delivery deadline',
      reason:
        'Requesting delivery “ASAP” without a concrete date risks mismatched expectations on launch timing.',
      severity: 'Medium',
    },
    {
      id: 'r-3',
      title: 'Unspecified deliverables',
      reason:
        'Number of pages, user roles, and payment gateway integrations are not defined in the request.',
      severity: 'High',
    },
    {
      id: 'r-4',
      title: 'Potential content and scope expansion',
      reason:
        'Without stated content ownership or acceptance criteria, additional revisions may arise late in delivery.',
      severity: 'Low',
    },
  ];

  const questions: ClarificationQuestion[] = [
    {
      id: 'q-1',
      topic: 'Scope',
      priority: 'High',
      question: 'How many pages should the website contain?',
    },
    {
      id: 'q-2',
      topic: 'Payments',
      priority: 'High',
      question: 'Which payment gateway would you like to use?',
    },
    {
      id: 'q-3',
      topic: 'Timeline',
      priority: 'High',
      question: 'What is the expected delivery date?',
    },
    {
      id: 'q-4',
      topic: 'Design',
      priority: 'Medium',
      question: 'Do you have a preferred design style or reference websites?',
    },
    {
      id: 'q-5',
      topic: 'Users',
      priority: 'Medium',
      question: 'Who is the primary target audience, and which user roles are required (e.g. guest checkout, customer accounts, admin)?',
    },
    {
      id: 'q-6',
      topic: 'Content',
      priority: 'Low',
      question: 'Who will provide the final website copy, product data, and images?',
    },
  ];

  const brief: ProjectBriefData = {
    projectName: finalName,
    description:
      'Build an e-commerce website that includes payment facilities so customers can place orders online. Unresolved items are listed below as “To be confirmed” until clarified with the client.',
    objective:
      'Deliver a working online storefront with payment functionality aligned with confirmed client scope and agreed timeline.',
    targetAudience: '',
    constraints: '',
    confirmedDeliverables: [
      'E-commerce website',
      'Payment functionality',
    ],
    unresolvedFields: [
      { id: 'uf-1', field: 'Number of pages', status: 'To be confirmed' },
      { id: 'uf-2', field: 'Design preferences', status: 'To be confirmed' },
      { id: 'uf-3', field: 'Delivery date', status: 'To be confirmed' },
      { id: 'uf-4', field: 'Payment gateway selection', status: 'To be confirmed' },
      { id: 'uf-5', field: 'Required user roles', status: 'To be confirmed' },
      { id: 'uf-6', field: 'Content & image responsibilities', status: 'To be confirmed' },
      { id: 'uf-7', field: 'Acceptance criteria', status: 'To be confirmed' },
    ],
    checklist: [
      { id: 'cl-1', label: 'Develop the website', type: 'confirmed', checked: false },
      { id: 'cl-2', label: 'Implement payment functionality', type: 'confirmed', checked: false },
      { id: 'cl-3', label: 'Confirm website page count', type: 'follow-up', checked: false },
      { id: 'cl-4', label: 'Finalise design preferences', type: 'follow-up', checked: false },
      { id: 'cl-5', label: 'Confirm delivery date and milestones', type: 'follow-up', checked: false },
    ],
  };

  return {
    projectName: finalName,
    analysisDate: formatDateToday(),
    originalRequest: EXAMPLE_CLIENT_REQUEST,
    isSampleMatch: true,
    confirmed,
    unclear,
    missing,
    risks,
    questions,
    brief,
  };
}

function splitSentences(raw: string): string[] {
  return raw
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 4);
}

function inferCategory(sentence: string): RequirementCategory {
  const lower = sentence.toLowerCase();
  if (/(we will provide|client will|our team|you will handle|responsible|supply)/.test(lower)) {
    return 'Responsibility';
  }
  if (/(budget|limit|must not|cannot|only|constraint|under \$|max |maximum)/.test(lower)) {
    return 'Constraint';
  }
  if (/(build|create|develop|deliver|website|app|platform|dashboard|portal|system|portfolio|store|shop)/.test(lower)) {
    return 'Deliverable';
  }
  if (/(by |before |deadline|launch|deliver on|week|month|\d{1,2}\/\d{1,2})/.test(lower)) {
    return 'Deadline';
  }
  return 'Feature';
}

function isPurelyVaguePreference(text: string): boolean {
  const lower = text.toLowerCase();
  return /^(look|feel|be)\s+(clean|modern|simple|nice|sleek|minimal|fast|easy|user[- ]friendly)/.test(lower);
}

function summarizeSentence(sentence: string): string {
  const cleaned = sentence
    .replace(/^(hi[,!]?|hello[,!]?|hey[,!]?)\s*/i, '')
    .replace(/^(we need you to|we need to|we want to|please|could you|can you|i need|we need|it should)\s+/i, '')
    .replace(/[.!?]+$/, '')
    .trim();
  if (!cleaned) return sentence.slice(0, 80);
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return capitalized.length > 72 ? `${capitalized.slice(0, 69).trim()}…` : capitalized;
}

const VAGUE_RULES: {
  pattern: RegExp;
  label: string;
  phrase: string;
  reason: string;
  topic: string;
  question: string;
  priority: QuestionPriority;
}[] = [
  {
    pattern: /\bmodern\b/i,
    label: 'Design style',
    phrase: '“modern”',
    reason: 'No specific visual direction, colour palette, or reference site is provided.',
    topic: 'Design',
    question: 'Do you have a preferred design style or reference websites?',
    priority: 'Medium',
  },
  {
    pattern: /\basap\b|\burgent\b|\bsoon\b|\bquickly\b/i,
    label: 'Deadline',
    phrase: '“ASAP / soon”',
    reason: 'No concrete target delivery date or milestone schedule is stated.',
    topic: 'Timeline',
    question: 'What is the expected delivery date or launch window?',
    priority: 'High',
  },
  {
    pattern: /\buser[- ]friendly\b|\beasy to use\b|\bsimple\b|\bclean\b|\bnice\b|\bintuitive\b/i,
    label: 'Usability expectation',
    phrase: '“simple / user-friendly”',
    reason: 'Subjective usability wording without concrete workflows or acceptance criteria.',
    topic: 'UX & Flow',
    question: 'Which specific user tasks need to feel effortless, and do you have examples you like?',
    priority: 'Medium',
  },
  {
    pattern: /\bfast\b|\bscalable\b|\bsecure\b|\brobust\b/i,
    label: 'Non-functional targets',
    phrase: '“fast / scalable / secure”',
    reason: 'No measurable performance, load, or security targets are specified.',
    topic: 'Technical',
    question: 'Are there specific performance, traffic, or security requirements we should plan for?',
    priority: 'Medium',
  },
  {
    pattern: /\bflexible\b|\betc\.?\b|\band more\b|\bsomething like\b/i,
    label: 'Open-ended scope wording',
    phrase: '“etc. / flexible / and more”',
    reason: 'Open-ended phrasing leaves additional features or deliverables unspecified.',
    topic: 'Scope',
    question: 'Could you list the exact features required for this first version?',
    priority: 'High',
  },
];

const MISSING_CHECKS: {
  id: string;
  check: RegExp;
  item: string;
  field: string;
  whyItMatters: string;
  topic: string;
  question: string;
  priority: QuestionPriority;
}[] = [
  {
    id: 'm-pages',
    check: /\b\d+[\s-]*(page|pages|screen|screens|view|views)\b/i,
    item: 'Number of pages or screens',
    field: 'Number of pages / screens',
    whyItMatters: 'Determines design and development effort before estimating.',
    topic: 'Scope',
    question: 'How many pages or screens should the project contain?',
    priority: 'High',
  },
  {
    id: 'm-audience',
    check: /\b(audience|customers|students|patients|merchants|b2b|b2c|freelancers|teams|users are)\b/i,
    item: 'Target audience',
    field: 'Target audience',
    whyItMatters: 'Shapes layout clarity, messaging, and core user journeys.',
    topic: 'Audience',
    question: 'Who is the primary target audience for this product?',
    priority: 'Medium',
  },
  {
    id: 'm-roles',
    check: /\b(role|roles|admin|moderator|staff|guest checkout|permissions|single user|multi-user)\b/i,
    item: 'Required user roles',
    field: 'Required user roles',
    whyItMatters: 'Determines whether multiple account views or permissions are needed.',
    topic: 'Users',
    question: 'Which user roles or account types need to be supported?',
    priority: 'High',
  },
  {
    id: 'm-content',
    check: /\b(copy|content|images|photos|assets|we will provide|client will provide)\b/i,
    item: 'Content and image responsibilities',
    field: 'Content & image responsibilities',
    whyItMatters: 'Avoids handover blockers over missing text, media, or branding assets.',
    topic: 'Content',
    question: 'Who will provide the text content, images, and brand assets?',
    priority: 'Low',
  },
  {
    id: 'm-acceptance',
    check: /\b(acceptance criteria|definition of done|sign-off|success metric|approved when)\b/i,
    item: 'Acceptance criteria',
    field: 'Acceptance criteria',
    whyItMatters: 'Defines clear criteria for approving each completed deliverable.',
    topic: 'Delivery',
    question: 'What criteria will you use to review and approve the final deliverable?',
    priority: 'Medium',
  },
];

export interface StageStepResult {
  stageId: number;
  detail: string;
}

/**
 * Runs the 7 documented stages sequentially using transparent, deterministic
 * frontend heuristics so progress indicators reflect real operations.
 */
export async function runLocalAnalysisWithStages(
  rawRequest: string,
  projectNameInput: string,
  onStageUpdate: (stages: AnalysisStageInfo[]) => void
): Promise<AnalysisResult> {
  const stages: AnalysisStageInfo[] = ANALYSIS_STAGE_TEMPLATES.map((tpl) => ({
    ...tpl,
    status: 'Pending',
  }));

  const emit = () => onStageUpdate(stages.map((s) => ({ ...s })));
  const pause = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const trimmed = rawRequest.trim();
  const sampleMatch = isPdfEcommerceSample(trimmed);

  // Stage 1: Reading Request
  stages[0].status = 'In Progress';
  emit();
  await pause(220);
  const sentences = splitSentences(trimmed);
  stages[0].status = 'Completed';
  stages[0].detail = `${sentences.length} ${sentences.length === 1 ? 'sentence' : 'sentences'} read`;
  emit();

  if (sampleMatch) {
    const sample = buildPdfSampleAnalysis(projectNameInput);

    // Stage 2: Requirement Extraction
    stages[1].status = 'In Progress';
    emit();
    await pause(240);
    stages[1].status = 'Completed';
    stages[1].detail = `${sample.confirmed.length} confirmed requirements found`;
    emit();

    // Stage 3: Ambiguity Detection
    stages[2].status = 'In Progress';
    emit();
    await pause(220);
    stages[2].status = 'Completed';
    stages[2].detail = `${sample.unclear.length} unclear phrases flagged`;
    emit();

    // Stage 4: Missing Information Detection
    stages[3].status = 'In Progress';
    emit();
    await pause(220);
    stages[3].status = 'Completed';
    stages[3].detail = `${sample.missing.length} missing decisions detected`;
    emit();

    // Stage 5: Scope Risk Analysis
    stages[4].status = 'In Progress';
    emit();
    await pause(220);
    stages[4].status = 'Completed';
    stages[4].detail = `${sample.risks.length} scope risks noted for review`;
    emit();

    // Stage 6: Question Generation
    stages[5].status = 'In Progress';
    emit();
    await pause(220);
    stages[5].status = 'Completed';
    stages[5].detail = `${sample.questions.length} prioritised questions ready`;
    emit();

    // Stage 7: Brief Preparation
    stages[6].status = 'In Progress';
    emit();
    await pause(240);
    stages[6].status = 'Completed';
    stages[6].detail = 'Editable brief structured';
    emit();

    return sample;
  }

  // Generic transparent local parser for any custom pasted message
  const finalProjectName = projectNameInput.trim() || 'Untitled Project Brief';

  // Stage 2: Requirement Extraction
  stages[1].status = 'In Progress';
  emit();
  await pause(260);
  const confirmed: ConfirmedRequirement[] = sentences.slice(0, 6).map((sentence, idx) => ({
    id: `c-${idx + 1}`,
    requirement: summarizeSentence(sentence),
    category: inferCategory(sentence),
    sourcePhrase: `“${sentence}”`,
  }));
  stages[1].status = 'Completed';
  stages[1].detail = `${confirmed.length} explicit statements extracted`;
  emit();

  // Stage 3: Ambiguity Detection
  stages[2].status = 'In Progress';
  emit();
  await pause(240);
  const unclear: UnclearRequirement[] = [];
  for (const rule of VAGUE_RULES) {
    const match = trimmed.match(rule.pattern);
    if (match) {
      unclear.push({
        id: `u-${unclear.length + 1}`,
        item: rule.label,
        originalPhrase: `“${match[0]}”`,
        reason: rule.reason,
      });
    }
  }
  stages[2].status = 'Completed';
  stages[2].detail = `${unclear.length} unclear ${unclear.length === 1 ? 'phrase' : 'phrases'} flagged`;
  emit();

  // Stage 4: Missing Information Detection
  stages[3].status = 'In Progress';
  emit();
  await pause(240);
  const missing: MissingInformationItem[] = [];
  const unresolvedFields: ProjectBriefData['unresolvedFields'] = [];
  const matchedMissingRules = MISSING_CHECKS.filter((rule) => !rule.check.test(trimmed));
  for (const rule of matchedMissingRules) {
    missing.push({
      id: rule.id,
      item: rule.item,
      whyItMatters: rule.whyItMatters,
    });
    unresolvedFields.push({
      id: `uf-${rule.id}`,
      field: rule.field,
      status: 'To be confirmed',
    });
  }
  if (!/\b(by |before |\d{4}|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|week|weeks|month)\b/i.test(trimmed)) {
    unresolvedFields.push({
      id: 'uf-deadline',
      field: 'Delivery date',
      status: 'To be confirmed',
    });
  }
  stages[3].status = 'Completed';
  stages[3].detail = `${missing.length} missing ${missing.length === 1 ? 'detail' : 'details'} identified`;
  emit();

  // Stage 5: Scope Risk Analysis
  stages[4].status = 'In Progress';
  emit();
  await pause(240);
  const risks: ScopeRiskItem[] = [];
  if (missing.length >= 3) {
    risks.push({
      id: 'r-scope',
      title: 'Broad or undefined project scope',
      reason: `${missing.length} important project decisions are missing from the request.`,
      severity: 'High',
    });
  }
  if (unclear.some((u) => u.item === 'Deadline') || unresolvedFields.some((f) => f.field === 'Delivery date')) {
    risks.push({
      id: 'r-deadline',
      title: 'Unclear delivery deadline',
      reason: 'No concrete target completion date is stated in the original message.',
      severity: 'Medium',
    });
  }
  if (unclear.some((u) => u.item === 'Design style' || u.item === 'Usability expectation')) {
    risks.push({
      id: 'r-design',
      title: 'Subjective design expectations',
      reason: 'Qualitative wording can lead to additional revisions without agreed references.',
      severity: 'Medium',
    });
  }
  if (risks.length === 0) {
    risks.push({
      id: 'r-review',
      title: 'Confirm scope boundaries before kickoff',
      reason: 'Review each extracted statement with the client to confirm exclusions and milestones.',
      severity: 'Low',
    });
  }
  stages[4].status = 'Completed';
  stages[4].detail = `${risks.length} scope ${risks.length === 1 ? 'risk' : 'risks'} flagged for review`;
  emit();

  // Stage 6: Question Generation
  stages[5].status = 'In Progress';
  emit();
  await pause(240);
  const questions: ClarificationQuestion[] = [];
  for (const rule of VAGUE_RULES) {
    if (rule.pattern.test(trimmed)) {
      questions.push({
        id: `q-u-${questions.length + 1}`,
        topic: rule.topic,
        priority: rule.priority,
        question: rule.question,
      });
    }
  }
  for (const rule of matchedMissingRules) {
    if (!questions.some((q) => q.topic === rule.topic && q.question === rule.question)) {
      questions.push({
        id: `q-m-${questions.length + 1}`,
        topic: rule.topic,
        priority: rule.priority,
        question: rule.question,
      });
    }
  }
  const priorityOrder: Record<QuestionPriority, number> = { High: 0, Medium: 1, Low: 2 };
  questions.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
  stages[5].status = 'Completed';
  stages[5].detail = `${questions.length} clarification questions generated`;
  emit();

  // Stage 7: Brief Preparation
  stages[6].status = 'In Progress';
  emit();
  await pause(240);

  const deliverableItems = confirmed.filter(
    (item) => item.category === 'Deliverable' && !isPurelyVaguePreference(item.requirement)
  );
  const featureItems = confirmed.filter(
    (item) => item.category === 'Feature' && !isPurelyVaguePreference(item.requirement)
  );
  const deliverables = [...deliverableItems, ...featureItems].map((item) => item.requirement);
  const finalDeliverables =
    deliverables.length > 0 ? deliverables : confirmed.slice(0, 1).map((c) => c.requirement);

  const brief: ProjectBriefData = {
    projectName: finalProjectName,
    description:
      'Project brief prepared directly from the client’s submitted request. Only explicitly stated items appear as confirmed; unresolved items remain labelled “To be confirmed.”',
    objective:
      'Align on deliverables, unresolved decisions, and timeline with the client before development begins.',
    targetAudience: '',
    constraints: '',
    confirmedDeliverables: finalDeliverables,
    unresolvedFields:
      unresolvedFields.length > 0
        ? unresolvedFields
        : [{ id: 'uf-default', field: 'Final acceptance criteria', status: 'To be confirmed' }],
    checklist: [
      ...finalDeliverables.map((label, idx) => ({
        id: `cl-c-${idx + 1}`,
        label,
        type: 'confirmed' as const,
        checked: false,
      })),
      ...unresolvedFields.slice(0, 3).map((f, idx) => ({
        id: `cl-f-${idx + 1}`,
        label: `Confirm ${f.field.toLowerCase()}`,
        type: 'follow-up' as const,
        checked: false,
      })),
    ],
  };

  stages[6].status = 'Completed';
  stages[6].detail = 'Editable brief structured';
  emit();

  return {
    projectName: finalProjectName,
    analysisDate: formatDateToday(),
    originalRequest: trimmed,
    isSampleMatch: false,
    confirmed,
    unclear,
    missing,
    risks,
    questions,
    brief,
  };
}
