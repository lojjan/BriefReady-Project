import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Maximize2, MessageSquareQuote } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { copyTextToClipboard } from '../../lib/briefFormatters';
import { useToast } from '../../context/ToastContext';

interface OriginalRequestBannerProps {
  originalRequest: string;
  defaultOpen?: boolean;
}

export const OriginalRequestBanner: React.FC<OriginalRequestBannerProps> = ({
  originalRequest,
  defaultOpen = true,
}) => {
  const { showToast } = useToast();
  const [expanded, setExpanded] = useState(defaultOpen);
  const [modalOpen, setModalOpen] = useState(false);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(originalRequest);
    showToast(
      ok ? 'Original client request copied.' : 'Could not copy automatically.',
      ok ? 'success' : 'error'
    );
  };

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(10,10,10,0.04)]">
        <div className="flex items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="flex flex-1 items-center gap-2.5 min-w-0 overflow-hidden text-left cursor-pointer"
            aria-expanded={expanded}
          >
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#DC2626]">
              <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="flex-1 min-w-0 overflow-hidden">
              <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#737373]">
                Original Client Request (Preserved)
              </span>
              {!expanded && (
                <span className="block truncate text-xs text-[#525252] mt-0.5">
                  {originalRequest}
                </span>
              )}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#525252] shrink-0">
              {expanded ? 'Hide' : 'Show'}
              {expanded ? (
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4" aria-hidden="true" />
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-[#E5E5E5] bg-[#FAFAFA] px-2.5 py-1.5 text-xs font-medium text-[#404040] hover:bg-white hover:text-[#0A0A0A] shrink-0 cursor-pointer"
            aria-label="Open full original client request"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Full view
          </button>
        </div>

        {expanded && (
          <div className="border-t border-[#ECECEC] bg-[#FAFAFA] px-4 py-4 sm:px-5">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#262626] border-l-2 border-[#DC2626] pl-3.5">
              {originalRequest}
            </p>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        wide
        title="Original Client Request"
        description="Preserved exactly as submitted so every finding can be verified against source wording."
        onClose={() => setModalOpen(false)}
      >
        <pre className="whitespace-pre-wrap break-words rounded-xl border border-[#ECECEC] bg-[#FAFAFA] p-4 font-sans text-sm leading-relaxed text-[#171717]">
          {originalRequest}
        </pre>
        <div className="mt-4 flex items-center justify-end gap-2">
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy Message
          </Button>
          <Button variant="dark" size="sm" onClick={() => setModalOpen(false)}>
            Close
          </Button>
        </div>
      </Modal>
    </>
  );
};
