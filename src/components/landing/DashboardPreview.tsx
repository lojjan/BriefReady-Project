import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CircleDashed,
  Copy,
  FileText,
  HelpCircle,
  MessageSquareQuote,
  ShieldAlert,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { SAMPLE_PREVIEW } from '../../data/landingContent';

type PreviewTab = 'analysis' | 'questions' | 'brief';

const severityStyles: Record<'Low' | 'Medium' | 'High', string> = {
  High: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Medium: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Low: 'bg-[#F5F5F5] text-[#404040] border-[#E5E5E5]',
};

export const DashboardPreview: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PreviewTab>('analysis');
  const [copied, setCopied] = useState(false);

  const handleCopyMessage = async () => {
    const message = [
      'Hi, thanks for sharing your project request. Before we finalise the brief, could you confirm a few details?',
      '',
      ...SAMPLE_PREVIEW.questions.map((q, index) => `${index + 1}. ${q.question}`),
      '',
      'Once confirmed, I will update the project brief and timeline accordingly.',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(message);
    } catch {
      // Fallback for non-HTTPS or restricted clipboard contexts
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="relative mx-auto w-full max-w-5xl text-left">
      <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_24px_70px_-22px_rgba(10,10,10,0.16),0_6px_20px_-8px_rgba(10,10,10,0.06)]">
        {/* Window chrome */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECEC] bg-[#FAFAFA] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#E5E5E5]" />
            </div>
            <div className="h-4 w-px bg-[#E5E5E5] hidden sm:block" aria-hidden="true" />
            <div className="flex items-center gap-2 text-xs text-[#525252] truncate">
              <span className="font-semibold text-[#0A0A0A]">BriefReady</span>
              <span className="text-[#A3A3A3]">/</span>
              <span className="truncate font-medium text-[#404040]">
                {SAMPLE_PREVIEW.projectName}
              </span>
            </div>
          </div>
          <Badge variant="neutral" className="shrink-0">
            {SAMPLE_PREVIEW.analysisDate}
          </Badge>
        </div>

        {/* Preserved original request bar */}
        <div className="border-b border-[#ECECEC] bg-white px-4 py-3.5 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-2.5 min-w-0">
              <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F5F5F5] text-[#404040]">
                <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
                  Original Client Request
                </p>
                <p className="mt-0.5 text-xs sm:text-[13px] leading-relaxed text-[#262626]">
                  {SAMPLE_PREVIEW.originalRequest}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Preview toolbar & tabs */}
        <div className="flex flex-col gap-3 border-b border-[#ECECEC] bg-[#FCFCFC] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div
            className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto rounded-xl border border-[#E5E5E5] bg-[#F5F5F5] p-1"
            role="tablist"
            aria-label="Product preview views"
          >
            {(
              [
                { id: 'analysis', label: 'Analysis Dashboard', shortLabel: 'Analysis' },
                { id: 'questions', label: 'Clarification Assistant', shortLabel: 'Questions' },
                { id: 'brief', label: 'Project Brief', shortLabel: 'Brief' },
              ] as const
            ).map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`rounded-lg px-2 py-1.5 sm:px-3 text-xs font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap text-center ${
                    isSelected
                      ? 'bg-white text-[#0A0A0A] shadow-[0_1px_2px_rgba(10,10,10,0.08)]'
                      : 'text-[#525252] hover:text-[#0A0A0A]'
                  }`}
                >
                  <span className="sm:hidden">{tab.shortLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="confirmed" dot>
              <span>
                <span className="tabular-nums">{SAMPLE_PREVIEW.confirmed.length}</span> Confirmed
              </span>
            </Badge>
            <Badge variant="unclear" dot>
              <span>
                <span className="tabular-nums">{SAMPLE_PREVIEW.unclear.length}</span> Unclear
              </span>
            </Badge>
            <Badge variant="missing" dot>
              <span>
                <span className="tabular-nums">{SAMPLE_PREVIEW.missing.length}</span> Missing
              </span>
            </Badge>
          </div>
        </div>

        {/* Dynamic Preview Body */}
        <div className="p-4 sm:p-6 bg-white min-h-[340px]">
          {activeTab === 'analysis' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Left column: Confirmed + Unclear */}
              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-xl border border-[#ECECEC] bg-[#FCFCFC] p-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <CheckCircle2
                        className="h-4 w-4 text-[#16A34A]"
                        aria-hidden="true"
                      />
                      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#171717]">
                        Confirmed Requirements
                      </h3>
                    </div>
                    <Badge variant="confirmed">Source-backed</Badge>
                  </div>
                  <div className="space-y-2.5">
                    {SAMPLE_PREVIEW.confirmed.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#0A0A0A]">
                            {item.requirement}
                          </p>
                          <p className="text-xs text-[#737373]">
                            Source: {item.sourcePhrase}
                          </p>
                        </div>
                        <span className="self-start sm:self-center rounded-md border border-[#E5E5E5] bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-medium text-[#404040]">
                          {item.category}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-[#ECECEC] bg-[#FCFCFC] p-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <AlertTriangle
                        className="h-4 w-4 text-[#D97706]"
                        aria-hidden="true"
                      />
                      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#171717]">
                        Unclear Requirements
                      </h3>
                    </div>
                    <Badge variant="unclear">Needs clarification</Badge>
                  </div>
                  <div className="space-y-2.5">
                    {SAMPLE_PREVIEW.unclear.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-lg border border-[#FDE68A]/80 bg-[#FFFDF7] px-3.5 py-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-[#0A0A0A]">
                            {item.item}
                          </p>
                          <span className="text-xs font-medium text-[#B45309]">
                            {item.originalPhrase}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#525252]">{item.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right column: Missing + Scope Risks */}
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded-xl border border-[#ECECEC] bg-[#FCFCFC] p-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <CircleDashed
                        className="h-4 w-4 text-[#DC2626]"
                        aria-hidden="true"
                      />
                      <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#171717]">
                        Missing Information
                      </h3>
                    </div>
                    <Badge variant="missing">Gaps</Badge>
                  </div>
                  <ul className="space-y-1.5">
                    {SAMPLE_PREVIEW.missing.map((gap) => (
                      <li
                        key={gap.id}
                        className="flex items-center gap-2.5 rounded-lg border border-[#ECECEC] bg-white px-3 py-2 text-xs font-medium text-[#262626]"
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-[#DC2626] shrink-0"
                          aria-hidden="true"
                        />
                        {gap.item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#ECECEC] bg-[#FCFCFC] p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <ShieldAlert
                      className="h-4 w-4 text-[#0A0A0A]"
                      aria-hidden="true"
                    />
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#171717]">
                      Scope Risk Analysis
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {SAMPLE_PREVIEW.risks.slice(0, 2).map((risk) => (
                      <div
                        key={risk.id}
                        className="rounded-lg border border-[#ECECEC] bg-white px-3 py-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#0A0A0A]">
                            {risk.title}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${severityStyles[risk.severity]}`}
                          >
                            {risk.severity}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'questions' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                  <HelpCircle className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                  <div>
                    <h3 className="text-sm font-semibold text-[#0A0A0A]">
                      Prioritised Client Questions
                    </h3>
                    <p className="text-xs text-[#737373]">
                      Generated from unclear and missing requirements, ready to review and edit.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0A0A0A] hover:border-[#D4D4D4] hover:bg-[#FAFAFA] transition-colors cursor-pointer shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                      Copied message
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy client message
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SAMPLE_PREVIEW.questions.map((item, idx) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#E5E5E5] bg-[#FCFCFC] p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#525252]">
                        0{idx + 1} · {item.topic}
                      </span>
                      <Badge
                        variant={item.priority === 'High' ? 'accent' : 'unclear'}
                      >
                        {item.priority} priority
                      </Badge>
                    </div>
                    <p className="mt-2.5 text-sm font-medium leading-snug text-[#0A0A0A]">
                      {item.question}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'brief' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <div className="rounded-xl border border-[#ECECEC] bg-[#FCFCFC] p-4">
                  <div className="flex items-center gap-2 mb-2.5">
                    <FileText className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#171717]">
                      Project Brief — Overview
                    </h3>
                  </div>
                  <p className="text-sm font-semibold text-[#0A0A0A]">
                    {SAMPLE_PREVIEW.projectName}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#525252]">
                    Develop an e-commerce website with payment functionality. Details not yet
                    stated by the client remain clearly marked as unresolved below.
                  </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-[#ECECEC]">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAFAFA] border-b border-[#ECECEC]">
                      <tr>
                        <th className="px-3.5 py-2.5 font-semibold text-[#404040]">
                          Unresolved Field
                        </th>
                        <th className="px-3.5 py-2.5 font-semibold text-[#404040] text-right">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F0F0F0] bg-white">
                      {SAMPLE_PREVIEW.unresolvedFields.map((row) => (
                        <tr key={row.field}>
                          <td className="px-3.5 py-2.5 font-medium text-[#171717]">
                            {row.field}
                          </td>
                          <td className="px-3.5 py-2.5 text-right">
                            <Badge variant="unclear">{row.status}</Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="h-full rounded-xl border border-[#ECECEC] bg-[#FCFCFC] p-4">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-[#171717]">
                      Deliverables Checklist
                    </h3>
                    <span className="text-[11px] font-medium text-[#737373]">
                      Editable
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {SAMPLE_PREVIEW.checklist.map((item) => (
                      <li
                        key={item.label}
                        className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E5E5] bg-white px-3 py-2.5"
                      >
                        <span className="flex items-center gap-2.5 text-xs font-medium text-[#171717]">
                          <span
                            className={`h-4 w-4 rounded border flex items-center justify-center shrink-0 ${
                              item.type === 'confirmed'
                                ? 'border-[#16A34A]/50 bg-[#F0FDF4]'
                                : 'border-[#D97706]/50 bg-[#FFFBEB]'
                            }`}
                            aria-hidden="true"
                          />
                          {item.label}
                        </span>
                        <span
                          className={`text-[10px] font-semibold shrink-0 ${
                            item.type === 'confirmed'
                              ? 'text-[#15803D]'
                              : 'text-[#B45309]'
                          }`}
                        >
                          {item.type === 'confirmed' ? 'Confirmed' : 'Follow-up'}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
