import React, { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Circle,
  Loader2,
  RotateCcw,
  Save,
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
} from '../lib/requestAnalyzer';
import type { SampleRequestOption } from '../types/brief';

type RequestStepStatus = 'pending' | 'active' | 'done' | 'error';

interface RequestStep {
  id: number;
  title: string;
  description: string;
  status: RequestStepStatus;
}

const MAX_REQUEST_LENGTH = 12_000;
const MIN_REQUEST_LENGTH = 15;

export const RequestInputPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    draftProjectName,
    draftRequestText,
    analysis,
    activeBriefId,
    isAnalysisSaving,
    setDraftProjectName,
    setDraftRequestText,
    analyzeAndSaveRequest,
    saveCurrentAnalysis,
  } = useApp();
  const { showToast } = useToast();

  const [error, setError] = useState<string | undefined>();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saveWarning, setSaveWarning] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [completedSavedId, setCompletedSavedId] = useState<string | null>(null);
  const [steps, setSteps] = useState<RequestStep[]>([]);

  const submitLockRef = useRef(false);
  const progressRef = useRef<HTMLDivElement | null>(null);

  const handleLoadExample = (sample?: SampleRequestOption) => {
    setDraftProjectName(sample ? sample.projectName : EXAMPLE_PROJECT_NAME);
    setDraftRequestText(sample ? sample.text : EXAMPLE_CLIENT_REQUEST);
    setError(undefined);
    setSubmitError(null);
    setSaveWarning(null);
    setIsComplete(false);
    setCompletedSavedId(null);
    setSteps([]);
    showToast(
      sample
        ? `Loaded "${sample.label}" (${sample.channel}) sample.`
        : 'Sample client request loaded.',
      'info'
    );
  };

  const handleClear = () => {
    setDraftProjectName('');
    setDraftRequestText('');
    setError(undefined);
    setSubmitError(null);
    setSaveWarning(null);
    setIsComplete(false);
    setCompletedSavedId(null);
    setSteps([]);
    showToast('Request input cleared.', 'info');
  };

  const handleAnalyse = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitLockRef.current || isProcessing) return;

    const trimmed = draftRequestText.trim();
    if (!trimmed) {
      setError('Please paste a client project request or click Example Request.');
      return;
    }
    if (trimmed.length < MIN_REQUEST_LENGTH) {
      setError(
        `Please provide at least ${MIN_REQUEST_LENGTH} characters so BriefReady can analyse it.`
      );
      return;
    }
    if (trimmed.length > MAX_REQUEST_LENGTH) {
      setError(`Client request must be at most ${MAX_REQUEST_LENGTH.toLocaleString()} characters.`);
      return;
    }

    submitLockRef.current = true;
    setError(undefined);
    setSubmitError(null);
    setSaveWarning(null);
    setIsComplete(false);
    setCompletedSavedId(null);
    setIsProcessing(true);

    setSteps([
      {
        id: 1,
        title: 'Validate request',
        description: 'Checked input length and preserved the original client message.',
        status: 'done',
      },
      {
        id: 2,
        title: 'Analyse with AI',
        description:
          'Extracting confirmed, unclear, and missing requirements, risks, and questions.',
        status: 'active',
      },
      {
        id: 3,
        title: 'Save to your workspace',
        description: 'Storing the validated analysis in your private project history.',
        status: 'pending',
      },
    ]);

    window.setTimeout(() => {
      progressRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);

    try {
      const result = await analyzeAndSaveRequest(trimmed, draftProjectName);

      if (!result.ok) {
        setSubmitError(result.error || 'Could not complete analysis. Please try again.');
        setSteps((prev) =>
          prev.map((step) =>
            step.id === 2
              ? { ...step, status: 'error', description: result.error || 'AI analysis failed.' }
              : step
          )
        );
        showToast(result.error || 'Could not complete analysis.', 'error');
        return;
      }

      if (result.saved && result.savedId) {
        setCompletedSavedId(result.savedId);
        setIsComplete(true);
        setSteps((prev) =>
          prev.map((step) => ({
            ...step,
            status: 'done',
            description:
              step.id === 2
                ? 'Structured findings validated against your original request.'
                : step.id === 3
                ? 'Saved to your account history.'
                : step.description,
          }))
        );
        showToast('Analysis complete and saved to your workspace.', 'success');
      } else {
        setIsComplete(true);
        setSaveWarning(
          result.saveError ||
            'Analysis completed, but saving to your account failed. You can retry saving or view your analysis now.'
        );
        setSteps((prev) =>
          prev.map((step) => {
            if (step.id === 2) {
              return {
                ...step,
                status: 'done',
                description: 'Structured findings validated against your original request.',
              };
            }
            if (step.id === 3) {
              return {
                ...step,
                status: 'error',
                description: result.saveError || 'Saving to your workspace failed.',
              };
            }
            return step;
          })
        );
        showToast('Analysis completed, but saving failed. Please retry saving.', 'error');
      }
    } finally {
      submitLockRef.current = false;
      setIsProcessing(false);
    }
  };

  const handleRetrySave = async () => {
    const result = await saveCurrentAnalysis();
    if (result.ok && result.id) {
      setCompletedSavedId(result.id);
      setSaveWarning(null);
      setSteps((prev) =>
        prev.map((step) =>
          step.id === 3
            ? { ...step, status: 'done', description: 'Saved to your account history.' }
            : step
        )
      );
      showToast('Analysis saved to your workspace.', 'success');
    } else {
      setSaveWarning(result.error || 'Could not save analysis right now.');
      showToast(result.error || 'Could not save analysis right now.', 'error');
    }
  };

  const wordCount = draftRequestText.trim()
    ? draftRequestText.trim().split(/\s+/).length
    : 0;

  const lastAnalysisPath = activeBriefId ? `/analysis/${activeBriefId}` : '/analysis';
  const targetAnalysisPath = completedSavedId
    ? `/analysis/${completedSavedId}`
    : lastAnalysisPath;

  return (
    <AppShell
      pageTitle="Request Input & Analysis"
      pageSubtitle="Page 2 · Paste the original client message to begin AI analysis"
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
              thread. BriefReady preserves the original message, analyses it with AI, and
              saves the structured findings to your account.
            </p>
          </div>

          {analysis && !isProcessing && !isComplete && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate(lastAnalysisPath)}
              className="self-start sm:self-auto"
            >
              View active analysis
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
              hint="Helps you identify this brief in Saved Projects, the Analysis Dashboard, and the final output."
              disabled={isProcessing}
              maxLength={120}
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
                if (submitError) setSubmitError(null);
              }}
              error={error}
              hint={`${wordCount} ${wordCount === 1 ? 'word' : 'words'} · ${draftRequestText.trim().length} / ${MAX_REQUEST_LENGTH.toLocaleString()} characters`}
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

            {submitError && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-xs leading-relaxed text-[#991B1B]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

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
                  disabled={
                    isProcessing ||
                    (!draftProjectName && !draftRequestText && steps.length === 0)
                  }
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

        {/* Honest Backend Progress Card */}
        {steps.length > 0 && (
          <div ref={progressRef}>
            <Card className="p-5 sm:p-7">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-bold tracking-[-0.02em] text-[#0A0A0A]">
                    Analysis Status
                  </h2>
                  <p className="mt-0.5 text-sm text-[#525252]">
                    {isProcessing
                      ? 'Submitting your request to the BriefReady backend. Please keep this page open.'
                      : submitError
                      ? 'The request could not be completed. Adjust and try again.'
                      : saveWarning
                      ? 'Analysis succeeded, but saving to your project history needs a retry.'
                      : 'Your AI analysis is complete and saved to your project history.'}
                  </p>
                </div>
                <Badge
                  variant={
                    submitError || saveWarning
                      ? 'missing'
                      : isComplete
                      ? 'confirmed'
                      : 'accent'
                  }
                  dot
                >
                  {isProcessing
                    ? 'Processing'
                    : submitError
                    ? 'Failed'
                    : saveWarning
                    ? 'Save pending'
                    : 'Saved'}
                </Badge>
              </div>

              <ol className="mt-5 divide-y divide-[#F0F0F0] rounded-xl border border-[#ECECEC] bg-white overflow-hidden">
                {steps.map((step) => (
                  <li
                    key={step.id}
                    className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="mt-0.5 shrink-0">
                        {step.status === 'done' ? (
                          <CheckCircle2
                            className="h-4 w-4 text-[#16A34A]"
                            aria-hidden="true"
                          />
                        ) : step.status === 'active' ? (
                          <Loader2
                            className="h-4 w-4 animate-spin text-[#D97706]"
                            aria-hidden="true"
                          />
                        ) : step.status === 'error' ? (
                          <AlertCircle
                            className="h-4 w-4 text-[#DC2626]"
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
                            {step.id}.
                          </span>
                          {step.title}
                        </p>
                        <p className="text-xs text-[#525252]">{step.description}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>

              {isComplete && !saveWarning && (
                <div className="mt-6 flex flex-col gap-3 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#15803D]">
                      Ready to review your findings
                    </p>
                    <p className="text-xs text-[#166534]/90">
                      Confirmed, unclear, and missing requirements are saved in your
                      workspace and ready on the Analysis Dashboard.
                    </p>
                  </div>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => navigate(targetAnalysisPath)}
                  >
                    View Analysis
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              )}

              {isComplete && saveWarning && (
                <div className="mt-6 flex flex-col gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#991B1B]">
                      Analysis generated, not yet saved
                    </p>
                    <p className="text-xs text-[#7F1D1D]">{saveWarning}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isAnalysisSaving}
                      onClick={() => void handleRetrySave()}
                    >
                      {isAnalysisSaving ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          Saving…
                        </>
                      ) : (
                        <>
                          <Save className="h-3.5 w-3.5" aria-hidden="true" />
                          Retry Save
                        </>
                      )}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(targetAnalysisPath)}
                    >
                      View Analysis
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </AppShell>
  );
};
