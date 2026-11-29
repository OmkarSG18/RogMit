import { RefreshCw, Trash2, X } from 'lucide-react';
import type { UIStrings } from '../config/languages';
import type { SavedSummary, TriageLevel } from '../types/triage';

interface SavedSummariesModalProps {
  isOpen: boolean;
  onClose: () => void;
  summaries: SavedSummary[];
  onStartReassessment: (summaryId: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  strings: UIStrings;
}

const LEVEL_STYLES: Record<TriageLevel, string> = {
  green: 'bg-[#E2F2EA] text-[#0B5D3B] border-[#A7D7BC]',
  yellow: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
  red: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
};

export function SavedSummariesModal({
  isOpen,
  onClose,
  summaries,
  onStartReassessment,
  onDelete,
  onClearAll,
  strings,
}: SavedSummariesModalProps) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-summaries-heading"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#073D27]/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#D7E6DD] px-5 py-4">
          <h2
            id="saved-summaries-heading"
            className="text-lg font-bold text-[#073D27]"
          >
            {strings.savedSummariesTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.closeLabel}
            className="rounded-xl p-2 text-[#425B4E] transition hover:bg-[#F4F8F5] hover:text-[#073D27]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {summaries.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-[#C2D9CC] bg-[#F4F8F5] p-6 text-center text-sm font-medium text-[#425B4E]">
              {strings.savedSummariesEmpty}
            </p>
          ) : (
            summaries.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#D7E6DD] bg-[#F4F8F5] p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase ${
                        LEVEL_STYLES[item.decision.level]
                      }`}
                    >
                      {item.decision.level}
                    </span>
                    <p className="mt-1.5 text-xs font-medium text-[#425B4E]">
                      {new Date(item.createdAt).toLocaleString()} •{' '}
                      {item.patientInfo.nameOrRelation ||
                        strings.summaryStage.notProvided}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDelete(item.id)}
                    aria-label={strings.deleteLabel}
                    className="rounded-lg p-1.5 text-[#425B4E] transition hover:bg-white hover:text-[#B42318]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-2 text-sm font-semibold text-[#0E2419]">
                  {item.symptomText}
                </p>
                <p className="mt-1 text-xs text-[#425B4E]">
                  {item.decision.recommendedAction}
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onStartReassessment(item.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B5D3B] bg-white px-3 py-1.5 text-xs font-bold text-[#0B5D3B] hover:bg-[#E2F2EA]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    {strings.reassessment.buttonLabel}
                    {(item.reassessments?.length ?? 0) > 0 && (
                      <span className="rounded-full bg-[#0B5D3B] px-1.5 text-[10px] text-white">
                        {item.reassessments?.length}
                      </span>
                    )}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#D7E6DD] px-5 py-3.5">
          {summaries.length > 0 ? (
            <button
              type="button"
              onClick={onClearAll}
              className="text-sm font-semibold text-[#B42318] hover:underline"
            >
              {strings.clearAllLabel}
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#0B5D3B] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#073D27]"
          >
            {strings.closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
