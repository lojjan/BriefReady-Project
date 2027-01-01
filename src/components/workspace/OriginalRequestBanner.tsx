import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MessageSquareQuote } from 'lucide-react';

interface OriginalRequestBannerProps {
  originalRequest: string;
  defaultOpen?: boolean;
}

export const OriginalRequestBanner: React.FC<OriginalRequestBannerProps> = ({
  originalRequest,
  defaultOpen = true,
}) => {
  const [expanded, setExpanded] = useState(defaultOpen);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white shadow-[0_1px_2px_rgba(10,10,10,0.04)]">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 sm:px-5 text-left hover:bg-[#FAFAFA] transition-colors cursor-pointer"
        aria-expanded={expanded}
      >
        <span className="flex flex-1 items-center gap-2.5 min-w-0 overflow-hidden">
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

      {expanded && (
        <div className="border-t border-[#ECECEC] bg-[#FAFAFA] px-4 py-4 sm:px-5">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#262626] border-l-2 border-[#DC2626] pl-3.5">
            {originalRequest}
          </p>
        </div>
      )}
    </div>
  );
};
