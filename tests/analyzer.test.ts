import assert from 'node:assert/strict';
import {
  analyzeRequestSync,
  runLocalAnalysisWithStages,
  SAMPLE_REQUESTS,
} from '../src/lib/requestAnalyzer.ts';
import {
  formatChecklistText,
  formatClarificationMessage,
  formatFullBriefText,
} from '../src/lib/briefFormatters.ts';

async function main() {
  // 1. Default e-commerce sample (matches PDF pages 5–6)
  const ecom = analyzeRequestSync(SAMPLE_REQUESTS[0].text, SAMPLE_REQUESTS[0].projectName);
  assert.ok(ecom.confirmed.length >= 2, 'Should extract e-commerce & payment requirements');
  for (const r of ecom.confirmed) {
    assert.ok(
      ecom.originalRequest.toLowerCase().includes(r.sourcePhrase.toLowerCase()),
      `sourcePhrase must be verbatim substring: "${r.sourcePhrase}"`
    );
  }
  for (const u of ecom.unclear) {
    assert.ok(
      ecom.originalRequest.toLowerCase().includes(u.originalPhrase.toLowerCase()),
      `originalPhrase must be verbatim substring: "${u.originalPhrase}"`
    );
  }
  assert.ok(ecom.unclear.some((u) => /modern website/i.test(u.originalPhrase)));
  assert.ok(ecom.unclear.some((u) => /asap/i.test(u.originalPhrase)));
  assert.equal(ecom.brief.targetAudience, '', 'Must NOT invent targetAudience when unspecified');
  assert.ok(ecom.brief.unresolvedFields.every((f) => f.status === 'To be confirmed'));

  const copiedBrief = formatFullBriefText(ecom.brief);
  assert.ok(!copiedBrief.includes('Target Audience:'), 'Copied brief omits unspecified target audience');
  assert.ok(copiedBrief.includes('To be confirmed'));
  const copiedChecklist = formatChecklistText(ecom.brief.checklist);
  assert.ok(copiedChecklist.includes('Confirmed Deliverables:'));
  assert.ok(copiedChecklist.includes('Unresolved Follow-up Items:'));
  const msg = formatClarificationMessage(ecom.projectName, ecom.questions, 'Jordan Patel');
  assert.ok(msg.includes('Jordan Patel'));

  // 2. Booking portal sample (explicit budget & target audience)
  const booking = analyzeRequestSync(SAMPLE_REQUESTS[1].text, SAMPLE_REQUESTS[1].projectName);
  assert.ok(booking.confirmed.some((r) => r.category === 'Constraint' && /\$4,500/.test(r.sourcePhrase)));
  assert.ok(booking.brief.confirmedDeliverables.length >= 3);

  // 3. Portfolio sample (explicit deadline, hosting, responsibility, NO false auth on newsletter signup)
  const portfolio = analyzeRequestSync(SAMPLE_REQUESTS[2].text, SAMPLE_REQUESTS[2].projectName);
  assert.ok(portfolio.confirmed.some((r) => r.category === 'Deadline'));
  assert.ok(portfolio.confirmed.some((r) => r.category === 'Responsibility'));
  assert.ok(!portfolio.missing.some((m) => m.item === 'Expected delivery date'));
  assert.ok(
    !portfolio.brief.unresolvedFields.some((f) => f.field === 'Delivery date'),
    'Must NOT add Delivery date as unresolved when explicit deadline exists'
  );
  assert.ok(
    !portfolio.confirmed.some((r) => /authentication/i.test(r.requirement)),
    'Must NOT misclassify newsletter signup as confirmed auth'
  );

  // 4. Vague-only message must NOT invent confirmed requirements from greetings/opinions
  const vague = analyzeRequestSync('Hi! We need something super modern and clean launched ASAP. Let us talk soon.', 'Vague Inquiry');
  assert.equal(vague.confirmed.length, 0, 'Vague message with no concrete deliverables must have 0 confirmed requirements');
  assert.ok(vague.unclear.length >= 1, 'Should still flag vague phrases');
  assert.ok(vague.missing.length >= 4, 'Should still detect missing decisions');

  // 5. Verify sequential 7-stage execution updates
  const stageLog: string[] = [];
  await runLocalAnalysisWithStages(
    SAMPLE_REQUESTS[0].text,
    SAMPLE_REQUESTS[0].projectName,
    (stages) => {
      const active = stages.find((s) => s.status === 'In Progress');
      if (active) stageLog.push(`start:${active.id}`);
    },
    { stageDelayMs: 1 }
  );
  assert.deepEqual(stageLog, ['start:1', 'start:2', 'start:3', 'start:4', 'start:5', 'start:6', 'start:7']);

  console.log('ALL ANALYZER & BRIEF FORMATTER TESTS PASSED (5/5 scenarios).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
