import { X } from 'lucide-react';
import { STAGE_CHECKLIST } from '../data/content';

interface StageGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function StageGuideModal({ isOpen, onClose }: StageGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#12142E]/40 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-[24px] bg-[#FAF9F6]/95 backdrop-blur-xl border border-[#12142E]/12 p-6 sm:p-8 text-[#12142E] shadow-[0_32px_90px_-24px_rgba(18,20,46,0.32)] space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#12142E]/10">
          <div>
            <p className="font-mono text-[11px] text-[#12142E]/55">PROJECTION 16:9</p>
            <h2
              id="stage-guide-title"
              className="mt-1 text-lg font-semibold tracking-tight text-[#12142E]"
            >
              Checklist scène
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-2 rounded-full text-[#12142E]/55 hover:text-[#12142E] hover:bg-[#12142E]/[0.06] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-[#12142E]/[0.08]">
          {STAGE_CHECKLIST.map((section) => (
            <div key={section.step} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#1D4ED8] font-medium tabular-nums">
                  {section.step}
                </span>
                <h3 className="text-sm font-semibold text-[#12142E]">{section.title}</h3>
              </div>
              <p className="pl-7 text-xs text-[#12142E]/68 leading-relaxed">
                {section.items[0]}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-[#12142E] text-white text-xs font-semibold hover:bg-[#1E224A] transition-colors whitespace-nowrap"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
