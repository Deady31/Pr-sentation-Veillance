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
      className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/75 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-guide-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-[24px] bg-[#101217] border border-white/12 p-6 sm:p-8 text-[#F5F5F7] shadow-2xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <p className="font-mono text-[11px] text-white/45">PROJECTION 16:9</p>
            <h2
              id="stage-guide-title"
              className="mt-1 text-lg font-semibold tracking-tight text-white"
            >
              Checklist scène
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="p-2 rounded-full text-white/55 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-white/[0.08]">
          {STAGE_CHECKLIST.map((section) => (
            <div key={section.step} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-xs text-[#93C5FD] tabular-nums">
                  {section.step}
                </span>
                <h3 className="text-sm font-semibold text-white">{section.title}</h3>
              </div>
              <p className="pl-7 text-xs text-white/60 leading-relaxed">
                {section.items[0]}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full bg-white text-[#07080A] text-xs font-semibold hover:bg-white/90 transition-colors whitespace-nowrap"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
