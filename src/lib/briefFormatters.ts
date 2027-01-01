import type {
  ChecklistItem,
  ClarificationQuestion,
  ProjectBriefData,
} from '../types/brief';

export function formatClarificationMessage(
  projectName: string,
  questions: ClarificationQuestion[],
  senderName?: string
): string {
  const header = projectName.trim()
    ? `Hi, thanks for sharing your request for "${projectName.trim()}". Before I finalise the project brief, could you clarify a few details?`
    : 'Hi, thanks for sharing your project request. Before I finalise the project brief, could you clarify a few details?';

  const lines = questions.map((q, index) => `${index + 1}. [${q.topic}] ${q.question}`);

  const closing = [
    '',
    'Once these are confirmed, I will update the project brief and deliverables checklist accordingly.',
  ];

  if (senderName?.trim()) {
    closing.push('', 'Best regards,', senderName.trim());
  }

  return [header, '', ...lines, ...closing].join('\n');
}

export function formatChecklistText(items: ChecklistItem[]): string {
  const confirmed = items.filter((i) => i.type === 'confirmed');
  const followUp = items.filter((i) => i.type === 'follow-up');
  const lines: string[] = [];

  if (confirmed.length > 0) {
    lines.push('Confirmed Deliverables:');
    confirmed.forEach((item) => {
      lines.push(`- [${item.checked ? 'x' : ' '}] ${item.label}`);
    });
  }

  if (followUp.length > 0) {
    if (lines.length > 0) lines.push('');
    lines.push('Unresolved Follow-up Items:');
    followUp.forEach((item) => {
      lines.push(`- [${item.checked ? 'x' : ' '}] ${item.label} (To be confirmed)`);
    });
  }

  return lines.join('\n');
}

export function formatFullBriefText(brief: ProjectBriefData): string {
  const sections: string[] = [
    `# ${brief.projectName || 'Project Brief'}`,
    '',
    '## Project Overview',
    `Description: ${brief.description}`,
    `Objective: ${brief.objective}`,
  ];

  if (brief.targetAudience.trim()) {
    sections.push(`Target Audience: ${brief.targetAudience.trim()}`);
  }
  if (brief.constraints.trim()) {
    sections.push(`Constraints: ${brief.constraints.trim().replace(/\n/g, '; ')}`);
  }

  sections.push('', '## Confirmed Deliverables');
  if (brief.confirmedDeliverables.length > 0) {
    brief.confirmedDeliverables.forEach((item) => {
      const source = brief.deliverableSources?.[item];
      sections.push(source ? `- ${item} (Source: "${source}")` : `- ${item}`);
    });
  } else {
    sections.push('- None listed yet');
  }

  sections.push('', '## Unresolved Requirements');
  if (brief.unresolvedFields.length > 0) {
    brief.unresolvedFields.forEach((row) =>
      sections.push(`- ${row.field}: ${row.status}`)
    );
  } else {
    sections.push('- All listed requirements resolved');
  }

  sections.push('', '## Deliverables Checklist');
  if (brief.checklist.length > 0) {
    sections.push(formatChecklistText(brief.checklist));
  } else {
    sections.push('- [ ] Add deliverables checklist items');
  }

  return sections.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to hidden textarea below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
