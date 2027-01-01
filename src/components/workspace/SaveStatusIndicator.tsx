import React from 'react';
import { AlertCircle, CheckCircle2, Clock3, Loader2, Save } from 'lucide-react';
import { Button } from '../ui/Button';
import type { BriefSaveStatus } from '../../types/brief';

interface SaveStatusIndicatorProps {
  activeBriefId: string | null;
  isSamplePreview?: boolean;
  saveStatus: BriefSaveStatus;
  saveError: string | null;
  hasUnsavedChanges: boolean;
  updatedAt?: string | null;
  onSaveNow: () => void;
  onRetryInitialSave?: () => void;
}

export const SaveStatusIndicator: React.FC<SaveStatusIndicatorProps> = ({
  activeBriefId,
  isSamplePreview = false,
  saveStatus,
  saveError,
  hasUnsavedChanges,
  updatedAt,
  onSaveNow,
  onRetryInitialSave,
}) => {
  // Unsaved local sample preview
  if (!activeBriefId && isSamplePreview && saveStatus !== 'error' && saveStatus !== 'saving') {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E5E5E5] bg-[#FAFAFA] px-3.5 py-2.5 text-xs text-[#525252]">
        <Clock3 className="h-3.5 w-3.5 shrink-0 text-[#737373]" aria-hidden="true" />
        <span>Sample preview — edits stay local and are not saved to your account.</span>
      </div>
    );
  }

  // Initial save failed after AI analysis succeeded
  if (!activeBriefId && saveStatus === 'error') {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2 min-w-0">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
          <div>
            <p className="font-semibold">Not saved to your workspace yet</p>
            <p className="mt-0.5 text-[#7F1D1D]">
              {saveError || 'Your AI analysis is still visible below. Retry saving so it appears in Saved Projects.'}
            </p>
          </div>
        </div>
        {onRetryInitialSave && (
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={onRetryInitialSave}
            className="shrink-0 self-start sm:self-center"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Retry Save
          </Button>
        )}
      </div>
    );
  }

  if (!activeBriefId && saveStatus === 'saving') {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2.5 text-xs text-[#525252]">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-[#DC2626]" aria-hidden="true" />
        <span>Saving analysis to your workspace…</span>
      </div>
    );
  }

  if (!activeBriefId) {
    return null;
  }

  if (saveStatus === 'error') {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-xs text-[#991B1B] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2 min-w-0">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
          <div>
            <p className="font-semibold">Changes not saved</p>
            <p className="mt-0.5 text-[#7F1D1D]">
              {saveError || 'Your edits are preserved locally. Please retry saving.'}
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={onSaveNow}
          className="shrink-0 self-start sm:self-center"
        >
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          Retry Save
        </Button>
      </div>
    );
  }

  const formattedTime = updatedAt
    ? new Date(updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#E5E5E5] bg-white px-3.5 py-2 text-xs text-[#525252]">
      <div className="flex items-center gap-2 min-w-0">
        {saveStatus === 'saving' ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D97706] shrink-0" aria-hidden="true" />
            <span className="font-medium text-[#B45309]">Saving changes…</span>
          </>
        ) : hasUnsavedChanges || saveStatus === 'unsaved' ? (
          <>
            <Clock3 className="h-3.5 w-3.5 text-[#D97706] shrink-0" aria-hidden="true" />
            <span className="font-medium text-[#B45309]">Unsaved changes (auto-saving…)</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="h-3.5 w-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
            <span className="font-medium text-[#15803D]">
              All changes saved{formattedTime ? ` · ${formattedTime}` : ''}
            </span>
          </>
        )}
      </div>

      <Button
        type="button"
        variant={hasUnsavedChanges ? 'dark' : 'secondary'}
        size="sm"
        onClick={onSaveNow}
        disabled={saveStatus === 'saving' || (!hasUnsavedChanges && saveStatus === 'saved')}
      >
        {saveStatus === 'saving' ? (
          <>
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Saving…
          </>
        ) : (
          <>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save Changes
          </>
        )}
      </Button>
    </div>
  );
};
