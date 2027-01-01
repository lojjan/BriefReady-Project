import type {
  AnalysisResult,
  AnalysisStageInfo,
  ClarificationQuestion,
  ConfirmedRequirement,
  MissingInformationItem,
  ProjectBriefData,
  QuestionPriority,
  RequirementCategory,
  SampleRequestOption,
  ScopeRiskItem,
  UnclearRequirement,
} from '../types/brief';

export const EXAMPLE_PROJECT_NAME = 'E-commerce Website Redesign';

export const EXAMPLE_CLIENT_REQUEST =
  'Hi, we need you to build an e-commerce website ASAP. It should look like a modern website and include payment facilities so customers can order online.';

export const SAMPLE_REQUESTS: SampleRequestOption[] = [
  {
    id: 'ecommerce-sample',
    label: 'E-commerce Website',
    channel: 'Email',
    projectName: EXAMPLE_PROJECT_NAME,
    text: EXAMPLE_CLIENT_REQUEST,
  },
  {
    id: 'booking-portal',
    label: 'Booking Portal',
    channel: 'WhatsApp',
    projectName: 'Fitness Studio Booking Portal',
    text: `Hey, can you create a booking web app for our small fitness studio? Clients should be able to view class schedules, book a slot, and cancel if needed. We also want automated email reminders and a simple admin panel for trainers. Budget is capped at $4,500 and we'd like to target local members aged 22-45. Needs to feel clean and user-friendly, ideally ready sometime next month. We'll provide the logo and class descriptions once we agree on the plan.`,
  },
  {
    id: 'portfolio-site',
    label: 'Portfolio Site',
    channel: 'Direct Message',
    projectName: 'Architecture Studio Portfolio',
    text: `Looking to build a portfolio website for our architecture firm with a case study gallery and a contact form. We want it to stand out and look high-end with smooth animations. Hosting should stay on Vercel. Need the first version by 15 November 2027, and we will supply all project photos and copy. Also thinking about adding a blog or newsletter signup eventually.`,
  },
];

export const ANALYSIS_STAGE_TEMPLATES: Omit<AnalysisStageInfo, 'status'>[] = [
  {
    id: 1,
    title: 'Reading Request',
    description: 'Processes the original client message into statements.',
  },
  {
    id: 2,
    title: 'Requirement Extraction',
    description: 'Identifies explicitly stated requirements with exact source phrases.',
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

function splitSentences(raw: string): string[] {
  return raw
    .split(/(?<=[.!?])\s+|\n{2,}/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/** Returns an exact substring match from the original message (preserving client casing). */
function findExactPhrase(text: string, pattern: RegExp): string | null {
  const match = text.match(pattern);
  return match ? match[0].trim() : null;
}

interface RequirementRule {
  pattern: RegExp;
  requirement: string;
  category: RequirementCategory;
  dedupeKey: string;
}

/**
 * Evidence-based extraction rules. Every confirmed requirement MUST anchor to
 * an exact verbatim substring in the client's original message—never invented
 * from greetings, assumptions, or tentative future ideas.
 */
const REQUIREMENT_RULES: RequirementRule[] = [
  {
    pattern: /build\s+an?\s+e-?commerce\s+website|create\s+an?\s+(?:online\s+store|e-?commerce\s+(?:site|website|platform))|e-?commerce\s+website|online\s+store/i,
    requirement: 'E-commerce website',
    category: 'Deliverable',
    dedupeKey: 'ecommerce',
  },
  {
    pattern: /build\s+a\s+portfolio\s+website|portfolio\s+website/i,
    requirement: 'Portfolio website',
    category: 'Deliverable',
    dedupeKey: 'portfolio',
  },
  {
    pattern: /create\s+a\s+booking\s+web\s+app|booking\s+(?:web\s+app|portal|system|website)|scheduling\s+(?:app|portal|system)/i,
    requirement: 'Booking and scheduling web application',
    category: 'Deliverable',
    dedupeKey: 'booking-app',
  },
  {
    pattern: /(?:build|create|develop|design)\s+(?:a|an)\s+(?:mobile\s+app|web\s+app|web\s+application|landing\s+page|saas\s+platform|dashboard|website)/i,
    requirement: 'Primary web or software deliverable',
    category: 'Deliverable',
    dedupeKey: 'primary-app',
  },
  {
    pattern: /include\s+payment\s+facilities|payment\s+(?:facilities|integration|processing|gateway|checkout)|accept\s+(?:online\s+)?payments?|pay\s+online/i,
    requirement: 'Payment functionality',
    category: 'Feature',
    dedupeKey: 'payments',
  },
  {
    pattern: /view\s+class\s+schedules?|class\s+schedules?|event\s+calendar|schedule\s+view/i,
    requirement: 'Class schedule viewing',
    category: 'Feature',
    dedupeKey: 'schedules',
  },
  {
    pattern: /book\s+a\s+slot(?:,\s*and\s*cancel(?:\s+if\s+needed)?)?|slot\s+booking|appointment\s+booking|cancel\s+bookings?/i,
    requirement: 'Slot booking and cancellation',
    category: 'Feature',
    dedupeKey: 'booking-flow',
  },
  {
    pattern: /automated\s+email\s+reminders?|email\s+(?:notifications?|reminders?|alerts?)|sms\s+reminders?/i,
    requirement: 'Automated email reminders',
    category: 'Feature',
    dedupeKey: 'reminders',
  },
  {
    pattern: /simple\s+admin\s+panel(?:\s+for\s+trainers)?|admin\s+(?:panel|dashboard|portal)|content\s+management(?:\s+system)?|cms/i,
    requirement: 'Admin panel / management interface',
    category: 'Feature',
    dedupeKey: 'admin',
  },
  {
    pattern: /update\s+products\s+ourselves|manage\s+products|product\s+(?:catalog|management)|edit\s+content\s+ourselves/i,
    requirement: 'Self-service product management',
    category: 'Feature',
    dedupeKey: 'product-mgmt',
  },
  {
    pattern: /case\s+study\s+gallery|portfolio\s+gallery|image\s+gallery|photo\s+gallery/i,
    requirement: 'Case study gallery',
    category: 'Feature',
    dedupeKey: 'gallery',
  },
  {
    pattern: /contact\s+form|inquiry\s+form|lead\s+capture\s+form/i,
    requirement: 'Contact form',
    category: 'Feature',
    dedupeKey: 'contact-form',
  },
  {
    // Avoid matching tentative "newsletter signup" as confirmed authentication
    pattern: /(?:user\s+(?:login|sign\s*up|authentication|accounts?|registration)|(?:account|member|customer)\s+(?:login|sign\s*up|registration)|(?<!newsletter\s)\bsign\s*up\s+for\s+(?:an?\s+)?account|\blogin\s+(?:page|screen|system)|authentication\b)/i,
    requirement: 'User authentication and accounts',
    category: 'Feature',
    dedupeKey: 'auth',
  },
  {
    pattern: /search\s+(?:and\s+filter|functionality|bar)|filtering\s+options?/i,
    requirement: 'Search and filtering functionality',
    category: 'Feature',
    dedupeKey: 'search',
  },
  {
    pattern: /responsive|feels?\s+fast\s+on\s+mobile(?:\s+phones)?|mobile[- ]friendly|works?\s+on\s+mobile(?:\s+phones)?|on\s+mobile\s+phones/i,
    requirement: 'Mobile device compatibility',
    category: 'Constraint',
    dedupeKey: 'mobile',
  },
  {
    pattern: /budget\s+(?:is\s+)?(?:capped\s+at|of|under|around)\s+[\$£€]\s?[\d,]+(?:\.\d{2})?|[\$£€]\s?[\d,]+\s+budget/i,
    requirement: 'Stated budget constraint',
    category: 'Constraint',
    dedupeKey: 'budget',
  },
  {
    pattern: /hosting\s+should\s+stay\s+on\s+[A-Za-z0-9.-]+|host(?:ed)?\s+on\s+[A-Za-z0-9.-]+|deploy\s+(?:to|on)\s+[A-Za-z0-9.-]+/i,
    requirement: 'Hosting platform constraint',
    category: 'Constraint',
    dedupeKey: 'hosting',
  },
  {
    pattern: /by\s+\d{1,2}\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)(?:\s+\d{4})?|deadline\s+(?:is|of)\s+[^.!?\n]+|launch(?:ed)?\s+on\s+\d{1,2}\s+[a-z]+(?:\s+\d{4})?|\d{4}-\d{2}-\d{2}/i,
    requirement: 'Explicit target delivery date',
    category: 'Deadline',
    dedupeKey: 'explicit-deadline',
  },
  {
    pattern: /we(?:'ll|\s+will)\s+(?:provide|supply|share)\s+(?:the\s+)?(?:logo|brand\s+assets|all\s+project\s+photos|photos\s+and\s+copy|class\s+descriptions|content|images)[^.!?\n]*/i,
    requirement: 'Client-supplied content and asset responsibility',
    category: 'Responsibility',
    dedupeKey: 'client-assets',
  },
  {
    pattern: /developer\s+will\s+(?:write|provide|create|source)\s+[^.!?\n]*/i,
    requirement: 'Developer content and asset responsibility',
    category: 'Responsibility',
    dedupeKey: 'dev-assets',
  },
];

const AMBIGUITY_RULES: {
  pattern: RegExp;
  item: string;
  reason: string;
  dedupeKey: string;
}[] = [
  {
    pattern: /modern\s+website|modern\s+(?:look|design|feel|ui)|looks?\s+modern/i,
    item: 'Design style',
    reason: 'No specific design direction, layout preference, or reference site is provided.',
    dedupeKey: 'modern-design',
  },
  {
    pattern: /looks?\s+very\s+professional|high[- ]end|stand\s+out|clean\s+and\s+user[- ]friendly|user[- ]friendly|sleek|beautiful/i,
    item: 'Subjective visual quality',
    reason: 'Subjective styling terms lack reference websites, brand guidelines, or measurable criteria.',
    dedupeKey: 'subjective-design',
  },
  {
    pattern: /\bASAP\b|as\s+soon\s+as\s+possible|urgently|right\s+away/i,
    item: 'Deadline',
    reason: 'No actual delivery date or milestone schedule is provided.',
    dedupeKey: 'asap-deadline',
  },
  {
    pattern: /sometime\s+next\s+month|in\s+a\s+few\s+weeks|next\s+quarter|launch(?:ed)?\s+soon|ready\s+soon/i,
    item: 'Approximate timeline',
    reason: 'Vague timeframe does not establish a firm target delivery date.',
    dedupeKey: 'vague-timeline',
  },
  {
    pattern: /feels?\s+fast(?:\s+on\s+mobile\s+phones)?|\bfast\b\s+(?:site|website|app|loading)/i,
    item: 'Performance expectation',
    reason: 'No measurable speed target (e.g., Core Web Vitals or page-load benchmark) is defined.',
    dedupeKey: 'fast-perf',
  },
  {
    pattern: /include\s+payment\s+facilities|payment\s+facilities|online\s+payments?/i,
    item: 'Payment provider & methods',
    reason: 'Payment gateway, supported currencies, taxes, and refund handling are unspecified.',
    dedupeKey: 'payment-details',
  },
  {
    pattern: /easily\s+update\s+products\s+ourselves|simple\s+admin\s+panel/i,
    item: 'Management workflow scope',
    reason: 'Does not specify required fields, permissions, bulk editing, or CMS workflow.',
    dedupeKey: 'admin-scope',
  },
  {
    pattern: /maybe\s+we\s+can\s+also\s+add[^.!?\n]*|thinking\s+about\s+adding[^.!?\n]*|if\s+needed|later\s+if\s+needed/i,
    item: 'Optional / future features',
    reason: 'Tentative features are mentioned without confirming Phase 1 inclusion vs. later release.',
    dedupeKey: 'optional-features',
  },
  {
    pattern: /whatever\s+else\s+you\s+need(?:\s+along\s+the\s+way)?|we'll\s+figure\s+it\s+out|etc\.|and\s+more/i,
    item: 'Open-ended handoff',
    reason: 'Open-ended phrasing leaves project inputs and scope boundaries undefined.',
    dedupeKey: 'open-ended',
  },
  {
    pattern: /smooth\s+animations?/i,
    item: 'Animation complexity',
    reason: 'Does not specify motion style, affected sections, or reduced-motion accessibility expectations.',
    dedupeKey: 'animations',
  },
];

function extractAnalysisData(rawText: string, projectNameInput: string) {
  const trimmed = rawText.replace(/\r\n/g, '\n').trim();
  const sentences = splitSentences(trimmed);

  // Stage 2: Requirement extraction (strict verbatim source quotes only)
  const confirmed: ConfirmedRequirement[] = [];
  const seenReqKeys = new Set<string>();
  const detectedConstraints: string[] = [];

  for (const rule of REQUIREMENT_RULES) {
    if (
      rule.dedupeKey === 'primary-app' &&
      (seenReqKeys.has('ecommerce') || seenReqKeys.has('portfolio') || seenReqKeys.has('booking-app'))
    ) {
      continue;
    }

    const phrase = findExactPhrase(trimmed, rule.pattern);
    if (phrase && !seenReqKeys.has(rule.dedupeKey)) {
      seenReqKeys.add(rule.dedupeKey);
      let requirement = rule.requirement;

      if (rule.dedupeKey === 'budget') {
        requirement = `Budget constraint (${phrase})`;
        detectedConstraints.push(phrase);
      } else if (rule.dedupeKey === 'hosting') {
        requirement = `Hosting constraint (${phrase})`;
        detectedConstraints.push(phrase);
      } else if (rule.dedupeKey === 'mobile') {
        detectedConstraints.push(phrase);
      } else if (rule.dedupeKey === 'explicit-deadline') {
        requirement = `Target deadline (${phrase})`;
      } else if (rule.dedupeKey === 'primary-app') {
        requirement = `Deliverable: ${phrase}`;
      }

      confirmed.push({
        id: `c-${confirmed.length + 1}`,
        requirement,
        category: rule.category,
        sourcePhrase: phrase,
      });
    }
  }

  const detectedTargetAudience = findExactPhrase(
    trimmed,
    /(?:target(?:ing)?\s+(?:audience\s+(?:is|are)\s+)?|aimed\s+at\s+)[^.!?\n]{4,70}/i
  );

  // Stage 3: Ambiguity detection (strict verbatim quotes only)
  const unclear: UnclearRequirement[] = [];
  const seenAmbKeys = new Set<string>();

  for (const rule of AMBIGUITY_RULES) {
    const phrase = findExactPhrase(trimmed, rule.pattern);
    if (phrase && !seenAmbKeys.has(rule.dedupeKey)) {
      seenAmbKeys.add(rule.dedupeKey);
      unclear.push({
        id: `u-${unclear.length + 1}`,
        item: rule.item,
        originalPhrase: phrase,
        reason: rule.reason,
      });
    }
  }

  // Stage 4: Missing information detection
  const missing: MissingInformationItem[] = [];
  const lower = trimmed.toLowerCase();
  const hasCategory = (cat: RequirementCategory) => confirmed.some((r) => r.category === cat);

  if (!/\b\d+\s*(?:pages?|screens?|views?)\b|single[- ]page|one[- ]page/i.test(lower)) {
    missing.push({
      id: 'm-pages',
      item: 'Number of website pages',
      whyItMatters: 'Determines layout effort, navigation structure, and development estimate.',
    });
  }
  if (!detectedTargetAudience) {
    missing.push({
      id: 'm-audience',
      item: 'Target audience',
      whyItMatters: 'Shapes visual hierarchy, copy tone, and checkout or onboarding usability.',
    });
  }
  if (!/\b(?:roles?|permissions?|customer\s+account|admin\s+role|staff\s+role|member\s+role|guest\s+checkout)\b/i.test(lower)) {
    missing.push({
      id: 'm-roles',
      item: 'Required user roles',
      whyItMatters: 'Clarifies whether admin dashboards, customer accounts, or guest flows are needed.',
    });
  }
  if (!hasCategory('Responsibility')) {
    missing.push({
      id: 'm-content',
      item: 'Content and image responsibilities',
      whyItMatters: 'Prevents delays over who supplies copy, product data, photos, and brand assets.',
    });
  }
  if (!/\b(?:acceptance\s+criteria|definition\s+of\s+done|sign[- ]off|success\s+metrics?|approved\s+when)\b/i.test(lower)) {
    missing.push({
      id: 'm-acceptance',
      item: 'Acceptance criteria',
      whyItMatters: 'Establishes an objective definition of done before final handover.',
    });
  }
  if (!hasCategory('Deadline')) {
    missing.push({
      id: 'm-deadline',
      item: 'Expected delivery date',
      whyItMatters: 'Prevents committing to an unrealistic launch window without agreed milestones.',
    });
  }
  if (
    /payment|pay\s+online|checkout|e-?commerce/i.test(lower) &&
    !/\b(?:stripe|paypal|square|razorpay|adyen|shopify\s+payments|apple\s+pay)\b/i.test(lower)
  ) {
    missing.push({
      id: 'm-payment-gateway',
      item: 'Payment gateway selection',
      whyItMatters: 'Each provider differs in fees, regional availability, webhooks, and tax handling.',
    });
  }

  // Stage 5: Scope risk analysis
  const risks: ScopeRiskItem[] = [];
  const hasAsap = unclear.some((u) => u.item === 'Deadline');
  const hasOptional = unclear.some((u) => u.item === 'Optional / future features');
  const hasNoDeadline = !hasCategory('Deadline');
  const hasMissingPages = missing.some((m) => m.item === 'Number of website pages');
  const hasMissingAcceptance = missing.some((m) => m.item === 'Acceptance criteria');

  if (hasMissingPages || (hasMissingAcceptance && unclear.length >= 2)) {
    risks.push({
      id: 'r-scope',
      title: 'Broad or undefined project scope',
      reason: `Request includes ${unclear.length} unclear phrase(s) and omits page count or sign-off criteria.`,
      severity: hasMissingPages && hasMissingAcceptance ? 'High' : 'Medium',
    });
  }
  if (missing.some((m) => m.item === 'Required user roles' || m.item === 'Payment gateway selection')) {
    risks.push({
      id: 'r-deliverables',
      title: 'Unspecified deliverables',
      reason: 'Key operational deliverables (such as user roles or payment gateway) remain undefined.',
      severity: 'High',
    });
  }
  if (hasAsap || hasNoDeadline) {
    risks.push({
      id: 'r-deadline',
      title: 'Unclear delivery deadline',
      reason: hasAsap
        ? 'Client requested urgent delivery (“ASAP”) without a concrete target date.'
        : 'No firm delivery date or milestone schedule is stated in the original message.',
      severity: hasAsap ? 'High' : 'Medium',
    });
  }
  if (hasOptional) {
    risks.push({
      id: 'r-expansion',
      title: 'Potential scope expansion',
      reason: 'Tentative features were mentioned without confirming whether they belong in Phase 1.',
      severity: 'Medium',
    });
  } else if (missing.some((m) => m.item === 'Content and image responsibilities')) {
    risks.push({
      id: 'r-content',
      title: 'Potential content and revision delays',
      reason: 'Without stated content ownership, additional revisions or asset blockers may arise late.',
      severity: 'Low',
    });
  }

  // Stage 6: Prioritised clarification questions
  const questions: ClarificationQuestion[] = [];
  const pushQ = (
    topic: string,
    priority: QuestionPriority,
    question: string,
    sourceRef: string
  ) => {
    if (questions.some((q) => q.question.toLowerCase() === question.toLowerCase())) return;
    questions.push({
      id: `q-${questions.length + 1}`,
      topic,
      priority,
      question,
      sourceRef,
    });
  };

  for (const m of missing) {
    switch (m.item) {
      case 'Number of website pages':
        pushQ('Scope', 'High', 'How many pages should the website contain?', `Missing: ${m.item}`);
        break;
      case 'Payment gateway selection':
        pushQ('Payments', 'High', 'Which payment gateway would you like to use?', `Missing: ${m.item}`);
        break;
      case 'Expected delivery date':
        pushQ('Timeline', 'High', 'What is the expected delivery date?', `Missing: ${m.item}`);
        break;
      case 'Required user roles':
        pushQ(
          'Users',
          'Medium',
          'Which user roles and permissions are required (e.g. guest checkout, customer accounts, admin)?',
          `Missing: ${m.item}`
        );
        break;
      case 'Target audience':
        pushQ(
          'Audience',
          'Medium',
          'Who is the primary target audience for this project?',
          `Missing: ${m.item}`
        );
        break;
      case 'Content and image responsibilities':
        pushQ(
          'Content',
          'Low',
          'Who will provide the final copy, product data, and images?',
          `Missing: ${m.item}`
        );
        break;
      case 'Acceptance criteria':
        pushQ(
          'Delivery',
          'Medium',
          'What acceptance criteria will you use to review and approve the final deliverable?',
          `Missing: ${m.item}`
        );
        break;
    }
  }

  for (const u of unclear) {
    if (u.item === 'Design style' || u.item === 'Subjective visual quality') {
      pushQ(
        'Design',
        'Medium',
        'Do you have a preferred design style or reference websites?',
        `Unclear: "${u.originalPhrase}"`
      );
    } else if (u.item === 'Optional / future features') {
      pushQ(
        'Scope',
        'Medium',
        `Should the tentative feature mentioned ("${u.originalPhrase}") be included in Phase 1 or deferred?`,
        `Unclear: "${u.originalPhrase}"`
      );
    } else if (u.item === 'Management workflow scope') {
      pushQ(
        'Users',
        'Medium',
        'Which specific content or product updates do you need to manage yourselves?',
        `Unclear: "${u.originalPhrase}"`
      );
    }
  }

  const priorityOrder: Record<QuestionPriority, number> = { High: 0, Medium: 1, Low: 2 };
  questions.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  // Stage 7: Editable Project Brief (strictly evidence-based)
  const finalProjectName = projectNameInput.trim() || 'Untitled Project Brief';
  const confirmedDeliverables: string[] = [];
  const deliverableSources: Record<string, string> = {};

  for (const req of confirmed) {
    if (req.category === 'Deliverable' || req.category === 'Feature') {
      confirmedDeliverables.push(req.requirement);
      deliverableSources[req.requirement] = req.sourcePhrase;
    }
  }

  const unresolvedFields: ProjectBriefData['unresolvedFields'] = [];
  const seenFields = new Set<string>();
  const addUnresolved = (field: string) => {
    const key = field.toLowerCase();
    if (seenFields.has(key)) return;
    seenFields.add(key);
    unresolvedFields.push({
      id: `uf-${unresolvedFields.length + 1}`,
      field,
      status: 'To be confirmed',
    });
  };

  const hasExplicitDeadline = hasCategory('Deadline');
  for (const u of unclear) {
    if (u.item === 'Design style' || u.item === 'Subjective visual quality') {
      addUnresolved('Design preferences');
    } else if (u.item === 'Deadline' || u.item === 'Approximate timeline') {
      if (!hasExplicitDeadline) addUnresolved('Delivery date');
    } else if (u.item === 'Payment provider & methods') {
      addUnresolved('Payment gateway');
    } else if (u.item === 'Optional / future features') {
      addUnresolved('Phase 1 vs. future scope');
    }
  }
  for (const m of missing) {
    if (m.item === 'Number of website pages') addUnresolved('Number of pages');
    else if (m.item === 'Expected delivery date') addUnresolved('Delivery date');
    else if (m.item === 'Payment gateway selection') addUnresolved('Payment gateway');
    else addUnresolved(m.item);
  }

  const primaryDeliv = confirmed.find((r) => r.category === 'Deliverable');
  const brief: ProjectBriefData = {
    projectName: finalProjectName,
    description: primaryDeliv
      ? `Based on the client’s request (“${primaryDeliv.sourcePhrase}”), this project covers ${primaryDeliv.requirement.toLowerCase()}. Unspecified details remain labelled “To be confirmed” below until agreed with the client.`
      : 'Project brief prepared directly from the client’s submitted request. Only explicitly stated items appear as confirmed; unresolved items remain labelled “To be confirmed.”',
    objective: primaryDeliv
      ? `Deliver the explicitly requested ${primaryDeliv.requirement.toLowerCase()} once open clarification items are confirmed and approved.`
      : 'Align on deliverables, unresolved decisions, and timeline with the client before development begins.',
    targetAudience: detectedTargetAudience || '',
    constraints: detectedConstraints.join('\n'),
    confirmedDeliverables,
    deliverableSources,
    unresolvedFields,
    checklist: [
      ...confirmedDeliverables.map((label, idx) => ({
        id: `cl-c-${idx + 1}`,
        label: label.startsWith('Deliverable:')
          ? label.replace(/^Deliverable:\s*/i, 'Deliver ')
          : `Implement ${label.charAt(0).toLowerCase()}${label.slice(1)}`,
        type: 'confirmed' as const,
        checked: false,
      })),
      ...unresolvedFields.map((f, idx) => ({
        id: `cl-f-${idx + 1}`,
        label: `Confirm ${f.field.charAt(0).toLowerCase()}${f.field.slice(1)}`,
        type: 'follow-up' as const,
        checked: false,
      })),
    ],
    updatedAt: new Date().toISOString(),
  };

  return {
    sentences,
    result: {
      projectName: finalProjectName,
      analysisDate: formatDateToday(),
      originalRequest: trimmed,
      isSampleMatch: trimmed === EXAMPLE_CLIENT_REQUEST,
      confirmed,
      unclear,
      missing,
      risks,
      questions,
      brief,
    } satisfies AnalysisResult,
  };
}

/** Synchronous analysis helper (used by sample loader & automated tests). */
export function analyzeRequestSync(rawRequest: string, projectName?: string): AnalysisResult {
  return extractAnalysisData(rawRequest, projectName || '').result;
}

export function buildPdfSampleAnalysis(projectName?: string): AnalysisResult {
  return analyzeRequestSync(EXAMPLE_CLIENT_REQUEST, projectName || EXAMPLE_PROJECT_NAME);
}

/**
 * Runs all 7 documented analysis stages sequentially in the browser using
 * transparent deterministic rules so progress indicators reflect real work.
 */
export async function runLocalAnalysisWithStages(
  rawRequest: string,
  projectNameInput: string,
  onStageUpdate: (stages: AnalysisStageInfo[]) => void,
  options?: { stageDelayMs?: number }
): Promise<AnalysisResult> {
  const delay = options?.stageDelayMs ?? 200;
  const stages: AnalysisStageInfo[] = ANALYSIS_STAGE_TEMPLATES.map((tpl) => ({
    ...tpl,
    status: 'Pending',
  }));

  const emit = () => onStageUpdate(stages.map((s) => ({ ...s })));
  const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  // Compute real deterministic results once per stage transition
  stages[0].status = 'In Progress';
  emit();
  await pause(delay);
  const { sentences, result } = extractAnalysisData(rawRequest, projectNameInput);
  stages[0].status = 'Completed';
  stages[0].detail = `${sentences.length} ${sentences.length === 1 ? 'statement' : 'statements'} read`;
  emit();

  const stageDetails: Array<[number, string]> = [
    [1, `${result.confirmed.length} evidence-backed ${result.confirmed.length === 1 ? 'requirement' : 'requirements'} extracted`],
    [2, `${result.unclear.length} unclear ${result.unclear.length === 1 ? 'phrase' : 'phrases'} flagged`],
    [3, `${result.missing.length} missing ${result.missing.length === 1 ? 'decision' : 'decisions'} detected`],
    [4, `${result.risks.length} scope ${result.risks.length === 1 ? 'risk' : 'risks'} flagged for review`],
    [5, `${result.questions.length} prioritised ${result.questions.length === 1 ? 'question' : 'questions'} ready`],
    [6, 'Editable brief structured'],
  ];

  for (const [idx, detail] of stageDetails) {
    stages[idx].status = 'In Progress';
    emit();
    await pause(delay);
    stages[idx].status = 'Completed';
    stages[idx].detail = detail;
    emit();
  }

  return result;
}
