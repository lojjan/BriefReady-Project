import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Info,
  Loader2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import {
  EXAMPLE_CLIENT_REQUEST,
  EXAMPLE_PROJECT_NAME,
  SAMPLE_REQUESTS,
  runLocalAnalysisWithStages,
} from '../lib/requestAnalyzer';
import type { AnalysisStageInfo, SampleRequestOption } from '../types/brief';

export const RequestInputPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    draftProjectName,
    draftRequestText,
    analysis,
    setDraftProjectName,
    setDraftRequestText,
    saveAnalysis,
  } = useApp();
  const { showToast } = useToast();

  const [error, setError] = useState<string | undefined>();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [stages, setStages] = useState<AnalysisStageInfo[]>([]);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const handleLoadExample = (sample?: SampleRequestOption) => {
    setDraftProjectName(sample ? sample.projectName : EXAMPLE_PROJECT_NAME);
    setDraftRequestText(sample ? sample.text : EXAMPLE_CLIENT_REQUEST);
    setError(undefined);
    setIsComplete(false);
    setStages([]);
    showToast(
      sample ? `Loaded "${sample.label}" (${sample.channel}) sample.` : 'Sample client request loaded.',
      'info'
    );
  };

  const handleClear = () => {
    setDraftProjectName('');
    setDraftRequestText('');
    setError(undefined);
    setIsComplete(false);
    setStages([]);
    showToast('Request input cleared.', 'info');
  };

  const handleAnalyse = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = draftRequestText.trim();
    if (!trimmed) {
      setError('Please paste a client project request or click Example Request.');
      return;
    }
    if (trimmed.length < 15) {
      setError('Please provide a slightly longer request so BriefReady can analyse it.');
      return;
    }

    setError(undefined);
    setIsComplete(false);
    setIsProcessing(true);

    window.setTimeout(() => {
      progressRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);

    try {
      const result = await runLocalAnalysisWithStages(
        trimmed,
        draftProjectName,
        (nextStages) => setStages(nextStages)
      );
      saveAnalysis(result);
      setIsComplete(true);
      showToast('Analysis complete. Ready to review findings.', 'success');
    } catch {
      showToast('Could not complete analysis. Please try again.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const wordCount = draftRequestText.trim()
    ? draftRequestText.trim().split(/\s+/).length
    : 0;
  const completedCount = stages.filter((s) => s.status === 'Completed').length;
  const totalCount = stages.length || 7;
  const progressPercent = stages.length > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <AppShell
      pageTitle="Request Input & Analysis"
      pageSubtitle="Page 2 · Paste the original client message to begin analysis"
    >
      <div className="space-y-6">
        {/* Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#DC2626]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
              Step 1 of 3
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-3xl">
              Create a New Project Brief.
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#525252] max-w-2xl">
              Paste a client request received through email, WhatsApp, or any chat
              thread. BriefReady preserves the original message and separates confirmed
              items from unclear or missing details.
            </p>
          </div>

          {analysis && !isProcessing && !isComplete && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/analysis')}
              className="self-start sm:self-auto"
            >
              View last analysis
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>

        {/* Input Form Card */}
        <Card className="p-5 sm:p-7">
          <form onSubmit={handleAnalyse} noValidate className="space-y-5">
            <Input
              id="project-name"
              label="Project name (optional)"
              type="text"
              placeholder="e.g. E-commerce Website Redesign"
              value={draftProjectName}
              onChange={(e) => setDraftProjectName(e.target.value)}
              hint="Helps you identify this brief on the Analysis Dashboard and final output."
              disabled={isProcessing}
            />

            <Textarea
              id="client-request"
              label="Client’s original project request"
              rows={7}
              placeholder="Paste the client's message here exactly as you received it…"
              value={draftRequestText}
              onChange={(e) => {
                setDraftRequestText(e.target.value);
                if (error) setError(undefined);
              }}
              error={error}
              hint={`${wordCount} ${wordCount === 1 ? 'word' : 'words'} · ${draftRequestText.trim().length} characters · No external email or messaging integration required.`}
              disabled={isProcessing}
            />

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <span className="text-xs font-medium text-[#737373]">Quick samples:</span>
              {SAMPLE_REQUESTS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleLoadExample(sample)}
                  className="rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-[#404040] transition-colors hover:border-[#D4D4D4] hover:bg-white hover:text-[#0A0A0A] disabled:opacity-50 cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => handleLoadExample()}
                  disabled={isProcessing}
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
                  Example Request
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClear}
                  disabled={isProcessing || (!draftProjectName && !draftRequestText && stages.length === 0)}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </Button>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Analysing Request…
                  </>
                ) : (
                  <>
                    Analyse Request
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>

        {/* Analysis Progress Section */}
        {stages.length > 0 && (
          <div ref={progressRef}>
            <Card className="p-5 sm:p-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold tracking-[-0.02em] text-[#0A0A0A]">
                    Analysis Progress
                  </h2>
                  <p className="mt-0.5 text-sm text-[#525252]">
                    {isComplete
                      ? 'All 7 stages completed. Review your structured analysis below.'
                      : 'Running each requirement check sequentially in your browser.'}
                  </p>
                </div>
                <Badge variant={isComplete ? 'confirmed' : 'accent'} dot>
                  <span className="tabular-nums">{progressPercent}%</span> complete
                </Badge>
              </div>

              {/* Linear progress bar */}
              <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#F0F0F0]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isComplete ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {/* Honest frontend-only note */}
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#ECECEC] bg-[#FAFAFA] px-3.5 py-2.5 text-xs leading-relaxed text-[#525252]">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#737373]" aria-hidden="true" />
                <span>
                  Frontend demo mode: each stage runs deterministic rule-based checks
                  locally in your browser. No external AI API is connected yet.
                </span>
              </div>

              {/* 7 Stages */}
              <ol className="mt-5 divide-y divide-[#F0F0F0] rounded-xl border border-[#ECECEC] bg-white overflow-hidden">
                {stages.map((stage) => {
                  const statusBadgeVariant =
                    stage.status === 'Completed'
                      ? 'confirmed'
                      : stage.status === 'In Progress'
                      ? 'unclear'
                      : 'neutral';

                  return (
                    <li
                      key={stage.id}
                      className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="mt-0.5 shrink-0">
                          {stage.status === 'Completed' ? (
                            <CheckCircle2
                              className="h-4 w-4 text-[#16A34A]"
                              aria-hidden="true"
                            />
                          ) : stage.status === 'In Progress' ? (
                            <Loader2
                              className="h-4 w-4 animate-spin text-[#D97706]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className="h-4 w-4 text-[#D4D4D4]"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#0A0A0A]">
                            <span className="tabular-nums text-[#737373] mr-1.5">
                              {stage.id}.
                            </span>
                            {stage.title}
                          </p>
                          <p className="text-xs text-[#525252]">
                            {stage.description}
                            {stage.detail && (
                              <span className="font-medium text-[#171717]">
                                {' '}
                                · {stage.detail}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                      <Badge variant={statusBadgeVariant} className="self-start sm:self-center shrink-0">
                        {stage.status}
                      </Badge>
                    </li>
                  );
                })}
              </ol>

              {isComplete && (
                <div className="mt-6 flex flex-col gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#15803D]">
                      Ready to review your findings
                    </p>
                    <p className="text-xs text-[#166534]/90">
                      Confirmed, unclear, and missing requirements are organised on the
                      Analysis Dashboard.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => navigate('/analysis')}
                  >
                    View Analysis
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
};
