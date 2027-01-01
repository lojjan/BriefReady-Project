import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  CircleDashed,
  History,
  Info,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { OriginalRequestBanner } from '../components/workspace/OriginalRequestBanner';
import { EmptyWorkspaceState } from '../components/workspace/EmptyWorkspaceState';
import { ClarificationAssistant } from '../components/workspace/ClarificationAssistant';
import { SaveStatusIndicator } from '../components/workspace/SaveStatusIndicator';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import type { RiskSeverity } from '../types/brief';

const severityBadgeVariant = (severity: RiskSeverity) => {
  if (severity === 'High') return 'missing';
  if (severity === 'Medium') return 'unclear';
  return 'neutral';
};

export const AnalysisDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const {
    analysis,
    activeBriefId,
    activeBriefUpdatedAt,
    saveStatus,
    saveError,
    hasUnsavedChanges,
    openSavedBrief,
    flushBriefSave,
    saveCurrentAnalysis,
    updateQuestions,
  } = useApp();
  const { showToast } = useToast();

  const [loadingBrief, setLoadingBrief] = useState(Boolean(id && id !== activeBriefId));
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoadingBrief(false);
      setLoadError(null);
      return;
    }

    if (activeBriefId === id && analysis) {
      setLoadingBrief(false);
      setLoadError(null);
      return;
    }

    let cancelled = false;
    setLoadingBrief(true);
    setLoadError(null);

    openSavedBrief(id).then((res) => {
      if (cancelled) return;
      if (!res.ok) {
        if (res.error !== 'Superseded by newer request.') {
          setLoadError(res.error || 'Could not load this saved analysis.');
        }
      }
      setLoadingBrief(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id, activeBriefId, analysis, openSavedBrief]);

  const handleSaveNow = async () => {
    const res = await flushBriefSave();
    if (res.ok) {
      showToast('Changes saved to your workspace.', 'success');
    } else if (res.error) {
      showToast(res.error, 'error');
    }
  };

  const handleRetryInitialSave = async () => {
    const res = await saveCurrentAnalysis();
    if (res.ok && res.id) {
      showToast('Analysis saved to your workspace.', 'success');
      navigate(`/analysis/${res.id}`, { replace: true });
    } else if (res.error) {
      showToast(res.error, 'error');
    }
  };

  if (loadingBrief) {
    return (
      <AppShell
        pageTitle="Analysis Dashboard"
        pageSubtitle="Loading saved analysis from your workspace"
      >
        <Card className="mx-auto max-w-xl p-10 text-center">
          <Loader2
            className="mx-auto h-6 w-6 animate-spin text-[#DC2626]"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-medium text-[#525252]">
            Loading saved analysis…
          </p>
        </Card>
      </AppShell>
    );
  }

  if (loadError) {
    return (
      <AppShell
        pageTitle="Analysis Dashboard"
        pageSubtitle="Could not open saved analysis"
      >
        <Card className="mx-auto max-w-xl p-8 text-center border-[#FECACA]">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]">
            <AlertCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-[#0A0A0A]">
            Saved analysis unavailable
          </h2>
          <p className="mt-2 text-sm text-[#525252]">{loadError}</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button variant="primary" onClick={() => navigate('/history')}>
              <History className="h-4 w-4" aria-hidden="true" />
              Back to Saved Projects
            </Button>
            <Button variant="secondary" onClick={() => navigate('/new-brief')}>
              New Brief
            </Button>
          </div>
        </Card>
      </AppShell>
    );
  }

  if (!analysis) {
    return (
      <AppShell
        pageTitle="Analysis Dashboard"
        pageSubtitle="Page 3 · Review requirements, risks, and clarification questions"
      >
        <EmptyWorkspaceState
          title="No project request analysed yet"
          description="Paste a client request on the Request Input page to generate an AI analysis, open a project from Saved Projects, or explore a local sample preview."
        />
      </AppShell>
    );
  }

  const briefTargetPath = activeBriefId ? `/brief/${activeBriefId}` : '/brief';

  return (
    <AppShell
      pageTitle="Analysis Dashboard"
      pageSubtitle="Page 3 · Confirmed, unclear, missing requirements, risks & questions"
    >
      <div className="space-y-6">
        {/* A. Dashboard Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#DC2626]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
              Step 2 of 3
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-3xl">
              {analysis.projectName}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[#525252]">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-[#737373]" aria-hidden="true" />
                Analysed on {analysis.analysisDate}
              </span>
              {analysis.isSampleMatch && (
                <Badge variant="neutral">Sample e-commerce case</Badge>
              )}
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => navigate('/new-brief')}
            className="self-start"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to Request Input
          </Button>
        </div>

        {/* Save Status / Retry Banner */}
        <SaveStatusIndicator
          activeBriefId={activeBriefId}
          isSamplePreview={analysis.isSampleMatch}
          saveStatus={saveStatus}
          saveError={saveError}
          hasUnsavedChanges={hasUnsavedChanges}
          updatedAt={activeBriefUpdatedAt}
          onSaveNow={() => void handleSaveNow()}
          onRetryInitialSave={() => void handleRetryInitialSave()}
        />

        {/* Summary Metric Strip */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {[
            {
              label: 'Confirmed',
              count: analysis.confirmed.length,
              tone: 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]',
            },
            {
              label: 'Unclear',
              count: analysis.unclear.length,
              tone: 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]',
            },
            {
              label: 'Missing',
              count: analysis.missing.length,
              tone: 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]',
            },
            {
              label: 'Scope Risks',
              count: analysis.risks.length,
              tone: 'text-[#0A0A0A] bg-white border-[#E5E5E5]',
            },
            {
              label: 'Questions',
              count: analysis.questions.length,
              tone: 'text-[#DC2626] bg-white border-[#E5E5E5]',
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-xl border px-4 py-3 ${stat.tone}`}
            >
              <p className="text-2xl font-bold tabular-nums leading-none">
                {stat.count}
              </p>
              <p className="mt-1.5 text-xs font-medium opacity-85">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Preserved Original Request */}
        <OriginalRequestBanner originalRequest={analysis.originalRequest} defaultOpen />

        {/* B. Confirmed Requirements */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECEC] px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-[#16A34A]" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-[#0A0A0A]">
                  Confirmed Requirements
                </h2>
                <p className="text-xs text-[#525252]">
                  Explicitly stated by the client, anchored to exact source phrases.
                </p>
              </div>
            </div>
            <Badge variant="confirmed" dot>
              <span>
                <span className="tabular-nums">{analysis.confirmed.length}</span> confirmed
              </span>
            </Badge>
          </div>

          {analysis.confirmed.length === 0 ? (
            <p className="px-6 py-5 text-sm text-[#525252]">
              No explicit deliverables or features matched our evidence-based rules. Review
              the preserved original request above and use the Clarification Assistant below.
            </p>
          ) : (
            <div className="br-table-wrap">
              <table className="br-data-table text-left text-sm">
                <thead className="bg-[#FAFAFA] border-b border-[#ECECEC] text-xs uppercase tracking-[0.06em] text-[#525252]">
                  <tr>
                    <th className="px-5 py-3 font-semibold sm:px-6">Requirement</th>
                    <th className="px-4 py-3 font-semibold">Category</th>
                    <th className="px-5 py-3 font-semibold sm:px-6">Source Phrase</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F0] bg-white">
                  {analysis.confirmed.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Requirement" className="px-5 py-3.5 font-semibold text-[#0A0A0A] sm:px-6">
                        {item.requirement}
                      </td>
                      <td data-label="Category" className="px-4 py-3.5">
                        <Badge variant="neutral">{item.category}</Badge>
                      </td>
                      <td data-label="Source Phrase" className="px-5 py-3.5 text-xs sm:text-[13px] text-[#15803D] sm:px-6">
                        <q className="rounded bg-[#F0FDF4] px-2 py-0.5 border border-[#BBF7D0]/80">
                          {item.sourcePhrase}
                        </q>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* C. Unclear Requirements */}
        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECEC] px-5 py-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-[#D97706]" aria-hidden="true" />
              <div>
                <h2 className="text-base font-bold text-[#0A0A0A]">
                  Unclear Requirements
                </h2>
                <p className="text-xs text-[#525252]">
                  Mentioned in the request but missing the specificity needed to build
                  confidently.
                </p>
              </div>
            </div>
            <Badge variant="unclear" dot>
              <span>
                <span className="tabular-nums">{analysis.unclear.length}</span> unclear
              </span>
            </Badge>
          </div>

          {analysis.unclear.length === 0 ? (
            <p className="px-6 py-5 text-sm text-[#525252]">
              No obvious vague phrases were flagged automatically—still review the wording
              above before committing to scope.
            </p>
          ) : (
            <div className="br-table-wrap">
              <table className="br-data-table text-left text-sm">
                <thead className="bg-[#FAFAFA] border-b border-[#ECECEC] text-xs uppercase tracking-[0.06em] text-[#525252]">
                  <tr>
                    <th className="px-5 py-3 font-semibold sm:px-6">Unclear Item</th>
                    <th className="px-4 py-3 font-semibold">Original Phrase</th>
                    <th className="px-5 py-3 font-semibold sm:px-6">Why Unclear</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F0F0] bg-white">
                  {analysis.unclear.map((item) => (
                    <tr key={item.id}>
                      <td data-label="Unclear Item" className="px-5 py-3.5 font-semibold text-[#0A0A0A] sm:px-6">
                        {item.item}
                      </td>
                      <td data-label="Original Phrase" className="px-4 py-3.5">
                        <Badge variant="unclear">
                          <q>{item.originalPhrase}</q>
                        </Badge>
                      </td>
                      <td data-label="Why Unclear" className="px-5 py-3.5 text-xs sm:text-[13px] text-[#525252] sm:px-6">
                        {item.reason}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* D & E: Missing Information + Scope Risk Analysis */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* D. Missing Information */}
          <Card className="p-5 sm:p-6 lg:col-span-5 flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <CircleDashed
                  className="mt-0.5 h-5 w-5 text-[#DC2626] shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-base font-bold text-[#0A0A0A]">
                    Missing Information
                  </h2>
                  <p className="mt-0.5 text-xs text-[#525252]">
                    Important decisions not specified—these are gaps, not confirmed
                    requirements.
                  </p>
                </div>
              </div>
              <Badge variant="missing">
                <span className="tabular-nums">{analysis.missing.length}</span>
              </Badge>
            </div>

            {analysis.missing.length === 0 ? (
              <p className="mt-4 text-sm text-[#525252]">
                No common gaps were detected by the local checklist.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {analysis.missing.map((gap) => (
                  <li
                    key={gap.id}
                    className="rounded-xl border border-[#FECACA]/70 bg-[#FEF2F2]/40 p-3.5"
                  >
                    <p className="flex items-center gap-2 text-sm font-semibold text-[#0A0A0A]">
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#DC2626] shrink-0"
                        aria-hidden="true"
                      />
                      {gap.item}
                    </p>
                    <p className="mt-1 pl-3.5 text-xs leading-relaxed text-[#525252]">
                      {gap.whyItMatters}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {/* E. Scope Risk Analysis */}
          <Card className="p-5 sm:p-6 lg:col-span-7 flex flex-col">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <ShieldAlert
                  className="mt-0.5 h-5 w-5 text-[#0A0A0A] shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="text-base font-bold text-[#0A0A0A]">
                    Scope Risk Analysis
                  </h2>
                  <p className="mt-0.5 text-xs text-[#525252]">
                    Potential scope concerns surfaced with Low, Medium, or High severity
                    indicators.
                  </p>
                </div>
              </div>
              <Badge variant="neutral">
                <span className="tabular-nums">{analysis.risks.length}</span> flagged
              </Badge>
            </div>

            <div className="mt-4 space-y-2.5">
              {analysis.risks.map((risk) => (
                <div
                  key={risk.id}
                  className="rounded-xl border border-[#E5E5E5] bg-[#FCFCFC] p-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-[#0A0A0A]">{risk.title}</p>
                    <Badge variant={severityBadgeVariant(risk.severity)} dot>
                      {risk.severity}
                    </Badge>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#525252]">
                    {risk.reason}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] px-3.5 py-2.5 text-xs leading-relaxed text-[#525252]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#737373]" aria-hidden="true" />
              <span>
                Risk indicators are presented for human review, not as definitive
                conclusions when the request does not provide enough context.
              </span>
            </div>
          </Card>
        </div>

        {/* F. Client Clarification Assistant */}
        <ClarificationAssistant
          projectName={analysis.projectName}
          questions={analysis.questions}
          onChange={updateQuestions}
        />

        {/* G. Generate Final Project Brief */}
        <div className="flex flex-col gap-4 rounded-2xl border border-[#0A0A0A] bg-[#0A0A0A] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#FCA5A5]">
              Next step
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-[-0.02em]">
              Ready to assemble the editable project brief?
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#A3A3A3]">
              Confirmed deliverables stay separated from unresolved fields labelled “To be
              confirmed.”
            </p>
          </div>
          <Button
            variant="primary"
            size="lg"
            onClick={() => navigate(briefTargetPath)}
            className="shrink-0"
          >
            Generate Final Project Brief
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </AppShell>
  );
};
