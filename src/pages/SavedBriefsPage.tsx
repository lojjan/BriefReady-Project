import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  FilePlus2,
  FileText,
  FolderOpen,
  History,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import { useToast } from '../context/ToastContext';
import type { SavedAnalysisSummary } from '../types/brief';

function formatUpdatedLabel(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const SavedBriefsPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    savedBriefs,
    briefsLoading,
    briefsError,
    activeBriefId,
    refreshSavedBriefs,
    deleteSavedBrief,
  } = useApp();
  const { showToast } = useToast();

  const [pendingDelete, setPendingDelete] = useState<SavedAnalysisSummary | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    void refreshSavedBriefs();
  }, [refreshSavedBriefs]);

  const handleConfirmDelete = async () => {
    if (!pendingDelete || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);

    const result = await deleteSavedBrief(pendingDelete.id);
    setIsDeleting(false);

    if (!result.ok) {
      setDeleteError(result.error || 'Could not delete saved project.');
      return;
    }

    const removedName = pendingDelete.projectName;
    setPendingDelete(null);
    showToast(`Deleted "${removedName}".`, 'info');
  };

  return (
    <AppShell
      pageTitle="Saved Projects"
      pageSubtitle="Your personal history of AI-analysed client requests and project briefs"
    >
      <div className="space-y-6">
        {/* Heading */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#DC2626]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#DC2626]" aria-hidden="true" />
              History
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-[#0A0A0A] sm:text-3xl">
              Saved Project Briefs.
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#525252] max-w-2xl">
              Reopen any previous analysis to continue clarifying requirements, edit its
              brief, or remove projects you no longer need. Only your own saved projects
              appear here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void refreshSavedBriefs()}
              disabled={briefsLoading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${briefsLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/new-brief')}
            >
              <FilePlus2 className="h-3.5 w-3.5" aria-hidden="true" />
              New Brief
            </Button>
          </div>
        </div>

        {/* Loading state */}
        {briefsLoading && savedBriefs.length === 0 && (
          <Card className="p-10 text-center">
            <Loader2
              className="mx-auto h-6 w-6 animate-spin text-[#DC2626]"
              aria-hidden="true"
            />
            <p className="mt-3 text-sm font-medium text-[#525252]">
              Loading your saved projects…
            </p>
          </Card>
        )}

        {/* Error state */}
        {!briefsLoading && briefsError && (
          <Card className="p-6 border-[#FECACA] bg-[#FEF2F2]">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-semibold text-[#991B1B]">
                    Could not load saved projects
                  </p>
                  <p className="mt-0.5 text-xs text-[#7F1D1D]">{briefsError}</p>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => void refreshSavedBriefs()}
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Retry
              </Button>
            </div>
          </Card>
        )}

        {/* Empty state */}
        {!briefsLoading && !briefsError && savedBriefs.length === 0 && (
          <Card className="mx-auto max-w-xl p-8 sm:p-10 text-center">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] text-[#525252]">
              <History className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-bold tracking-[-0.02em] text-[#0A0A0A]">
              No saved projects yet
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#525252]">
              Analyse a client request on the Request Input page and BriefReady will save
              the structured analysis and editable brief here automatically.
            </p>
            <div className="mt-6 flex justify-center">
              <Button variant="primary" onClick={() => navigate('/new-brief')}>
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                Create Your First Brief
              </Button>
            </div>
          </Card>
        )}

        {/* Saved projects list */}
        {savedBriefs.length > 0 && (
          <div className="space-y-3">
            {savedBriefs.map((item) => {
              const isActive = activeBriefId === item.id;
              return (
                <Card
                  key={item.id}
                  className={`p-5 transition-colors ${
                    isActive ? 'border-[#DC2626]/50 ring-1 ring-[#DC2626]/15' : ''
                  }`}
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-base font-bold text-[#0A0A0A]">
                          {item.projectName}
                        </h2>
                        {isActive && <Badge variant="accent">Active</Badge>}
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#525252]">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays
                            className="h-3.5 w-3.5 text-[#737373]"
                            aria-hidden="true"
                          />
                          Analysed {item.analysisDate}
                        </span>
                        <span>Updated {formatUpdatedLabel(item.updatedAt)}</span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Badge variant="confirmed">
                          <span className="tabular-nums">{item.counts.confirmed}</span> confirmed
                        </Badge>
                        <Badge variant="unclear">
                          <span className="tabular-nums">{item.counts.unclear}</span> unclear
                        </Badge>
                        <Badge variant="missing">
                          <span className="tabular-nums">{item.counts.missing}</span> missing
                        </Badge>
                        <Badge variant="neutral">
                          <span className="tabular-nums">{item.counts.risks}</span> risks
                        </Badge>
                        <Badge variant="neutral">
                          <span className="tabular-nums">{item.counts.questions}</span> questions
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => navigate(`/analysis/${item.id}`)}
                      >
                        <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        Open Analysis
                      </Button>
                      <Button
                        variant="dark"
                        size="sm"
                        onClick={() => navigate(`/brief/${item.id}`)}
                      >
                        <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                        Open Brief
                      </Button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeleteError(null);
                          setPendingDelete(item);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5E5] bg-white text-[#737373] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                        aria-label={`Delete ${item.projectName}`}
                        title="Delete saved project"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(pendingDelete)}
        title="Delete saved project?"
        description="This permanently removes the analysis and brief from your account. This action cannot be undone."
        onClose={() => {
          if (isDeleting) return;
          setPendingDelete(null);
          setDeleteError(null);
        }}
      >
        {pendingDelete && (
          <div className="space-y-4">
            <p className="text-sm text-[#525252]">
              Project:{' '}
              <strong className="text-[#0A0A0A]">{pendingDelete.projectName}</strong>
            </p>
            {deleteError && (
              <p className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-xs text-[#991B1B]">
                {deleteError}
              </p>
            )}
            <div className="flex items-center justify-end gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={isDeleting}
                onClick={() => {
                  setPendingDelete(null);
                  setDeleteError(null);
                }}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    Deleting…
                  </>
                ) : (
                  <>
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete Project
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
};
