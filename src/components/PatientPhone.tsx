import { ArrowLeft, Check } from 'lucide-react';
import { PATIENT_MOODS, PATIENT_SITUATIONS } from '../data/content';
import type { MoodId, SituationId } from '../types';

interface PatientPhoneProps {
  selectedMood: MoodId;
  selectedSituations: SituationId[];
  phoneStep: 'mood' | 'situations' | 'sent';
  onSelectMood: (mood: MoodId) => void;
  onToggleSituation: (id: SituationId) => void;
  onChangePhoneStep: (step: 'mood' | 'situations' | 'sent') => void;
  onSendFeedback?: () => void;
  onQuickAlert?: () => void;
  compact?: boolean;
}

function MoodFace({ moodId }: { moodId: MoodId }) {
  const strokeColor = '#111318';

  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 44 44"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="22" cy="22" r="17" stroke={strokeColor} strokeWidth="2.3" />
      {moodId === 'serein' ? (
        <>
          <path
            d="M14.5 19C15.5 17 17.5 17 18.5 19"
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M25.5 19C26.5 17 28.5 17 29.5 19"
            stroke={strokeColor}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M15 26C16.8 29 19.2 30.2 22 30.2C24.8 30.2 27.2 29 29 26"
            stroke={strokeColor}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </>
      ) : moodId === 'fragile' ? (
        <>
          <circle cx="16.5" cy="18.5" r="2" fill={strokeColor} />
          <circle cx="27.5" cy="18.5" r="2" fill={strokeColor} />
          <path
            d="M16 27.5H28"
            stroke={strokeColor}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="16.5" cy="18.5" r="2" fill={strokeColor} />
          <circle cx="27.5" cy="18.5" r="2" fill={strokeColor} />
          <path
            d="M15.5 29.5C17.4 26.8 19.5 25.8 22 25.8C24.5 25.8 26.6 26.8 28.5 29.5"
            stroke={strokeColor}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

function BezelDots({ orientation }: { orientation: 'vertical' | 'horizontal' }) {
  if (orientation === 'vertical') {
    return (
      <svg width="14" height="44" viewBox="0 0 14 44" aria-hidden="true" className="shrink-0">
        {Array.from({ length: 9 }).map((_, r) =>
          Array.from({ length: 3 }).map((__, c) => {
            if ((r === 0 || r === 8) && (c === 0 || c === 2)) return null;
            return (
              <circle
                key={`${r}-${c}`}
                cx={2.5 + c * 4.5}
                cy={3 + r * 4.7}
                r="1.05"
                fill="#7D838F"
                opacity="0.7"
              />
            );
          })
        )}
      </svg>
    );
  }
  return (
    <svg width="44" height="14" viewBox="0 0 44 14" aria-hidden="true" className="shrink-0">
      {Array.from({ length: 3 }).map((_, r) =>
        Array.from({ length: 9 }).map((__, c) => {
          if ((r === 0 || r === 2) && (c === 0 || c === 8)) return null;
          return (
            <circle
              key={`${r}-${c}`}
              cx={3 + c * 4.7}
              cy={2.5 + r * 4.5}
              r="1.05"
              fill="#7D838F"
              opacity="0.7"
            />
          );
        })
      )}
    </svg>
  );
}

export function PatientPhone({
  selectedMood,
  selectedSituations,
  phoneStep,
  onSelectMood,
  onToggleSituation,
  onChangePhoneStep,
  onSendFeedback,
  onQuickAlert,
  compact = false,
}: PatientPhoneProps) {
  const activeMood = PATIENT_MOODS.find((m) => m.id === selectedMood) ?? PATIENT_MOODS[1];

  const handleConfirm = () => {
    onChangePhoneStep('sent');
    onSendFeedback?.();
  };

  return (
    <div
      className={`mx-auto w-full ${
        compact ? 'max-w-[540px]' : 'max-w-[600px]'
      } rounded-[36px] bg-gradient-to-br from-[#FFFFFF] via-[#F4F5F8] to-[#E6E9EF] p-4 sm:p-5 border border-black/[0.09] shadow-[0_26px_65px_-22px_rgba(15,23,42,0.22)]`}
    >
      {/* Top bezel edge with signature non-camera depth/light aperture */}
      <div className="flex items-center justify-center pb-3">
        <div
          className="w-3.5 h-3.5 rounded-full bg-[#1C2026] border border-black/20 flex items-center justify-center"
          title="Capteur profondeur & témoin lumineux (sans caméra)"
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: phoneStep === 'sent' ? '#2E9E47' : '#60A5FA' }}
          />
        </div>
      </div>

      {/* Middle row: Left speaker grille + Landscape screen + Right speaker grille */}
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="hidden sm:flex items-center justify-center">
          <BezelDots orientation="vertical" />
        </div>

        {/* Recessed dark screen frame */}
        <div className="flex-1 rounded-[18px] bg-[#171A20] p-[7px] shadow-inner">
          <div className="rounded-[12px] bg-[#F8F9FB] overflow-hidden flex flex-col min-h-[310px] sm:min-h-[340px]">
            {/* Minimal top bar inside tablet/phone screen */}
            <div className="px-4 py-2.5 flex items-center justify-between border-b border-black/[0.06] bg-white text-xs text-[#525866]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChangePhoneStep('mood')}
                  className={`font-medium transition-colors whitespace-nowrap ${
                    phoneStep === 'mood' ? 'text-[#1D4ED8]' : 'hover:text-[#1D1D1F]'
                  }`}
                >
                  1. Ressenti
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => onChangePhoneStep('situations')}
                  className={`font-medium transition-colors whitespace-nowrap ${
                    phoneStep === 'situations' ? 'text-[#1D4ED8]' : 'hover:text-[#1D1D1F]'
                  }`}
                >
                  2. Situations ({selectedSituations.length})
                </button>
              </div>

              {phoneStep !== 'mood' ? (
                <button
                  type="button"
                  onClick={() =>
                    onChangePhoneStep(phoneStep === 'sent' ? 'situations' : 'mood')
                  }
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#525866] hover:text-[#1D1D1F] whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Retour
                </button>
              ) : (
                <span className="font-mono text-[11px] tabular-nums">Chambre 204</span>
              )}
            </div>

            {/* Screen body */}
            <div className="flex-1 p-4 sm:p-5 flex flex-col justify-between">
              {phoneStep === 'mood' && (
                <div className="flex-1 flex flex-col items-center justify-center gap-5">
                  <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-[#111318] text-center leading-tight">
                    Comment vous sentez-vous ?
                  </h3>

                  {/* Signature 3 horizontal tactile buttons matching user reference */}
                  <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full max-w-[440px]">
                    {PATIENT_MOODS.map((mood) => {
                      const isSelected = mood.id === selectedMood;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          onClick={() => {
                            onSelectMood(mood.id);
                            onChangePhoneStep('situations');
                          }}
                          className={`rounded-[18px] border-2 px-2 py-4 sm:py-5 flex flex-col items-center justify-center gap-2 transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] ${
                            mood.surfaceClass
                          } ${
                            isSelected
                              ? 'ring-2 ring-offset-2 ring-[#111318]'
                              : 'opacity-95 hover:opacity-100'
                          }`}
                        >
                          <MoodFace moodId={mood.id} />
                          <span className="text-sm sm:text-base font-bold tracking-tight whitespace-nowrap">
                            {mood.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col items-center gap-2.5">
                    <p className="text-xs text-[#525866] text-center">
                      Touchez un visage pour préciser votre ressenti en une seconde.
                    </p>
                    {onQuickAlert && (
                      <button
                        type="button"
                        onClick={onQuickAlert}
                        className="px-4 py-1.5 rounded-full bg-[#111318] text-white text-xs font-semibold hover:bg-[#272B36] transition-colors whitespace-nowrap"
                      >
                        Alerter un soignant maintenant
                      </button>
                    )}
                  </div>
                </div>
              )}

              {phoneStep === 'situations' && (
                <div className="flex-1 flex flex-col justify-between gap-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base sm:text-lg font-semibold tracking-tight text-[#1D1D1F]">
                      Qu’est-ce qui vous gêne le plus ?
                    </h3>
                    <span className="text-xs text-[#525866]">
                      Ressenti · <strong className="text-[#1D1D1F]">{activeMood.label}</strong>
                    </span>
                  </div>

                  {/* 6 concrete situations in crisp 3x2 horizontal grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PATIENT_SITUATIONS.map((sit) => {
                      const active = selectedSituations.includes(sit.id);
                      return (
                        <button
                          key={sit.id}
                          type="button"
                          onClick={() => onToggleSituation(sit.id)}
                          aria-pressed={active}
                          className={`text-left p-2.5 sm:p-3 rounded-xl border transition-all duration-150 flex flex-col justify-between min-h-[72px] ${
                            active
                              ? 'bg-[#1D4ED8] border-[#1D4ED8] text-white'
                              : 'bg-white border-black/[0.09] text-[#1D1D1F] hover:border-black/25'
                          }`}
                        >
                          <span className="text-xs font-semibold leading-snug">
                            {sit.label}
                          </span>
                          <span
                            className={`mt-1 text-[11px] ${
                              active ? 'text-white/80' : 'text-[#525866]'
                            }`}
                          >
                            {active ? 'Sélectionné' : 'Toucher'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-1 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={handleConfirm}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#1D1D1F] text-white text-sm font-medium hover:bg-[#323236] transition-colors whitespace-nowrap"
                    >
                      Partager avec l’équipe soignante
                    </button>
                  </div>
                </div>
              )}

              {phoneStep === 'sent' && (
                <div className="flex-1 flex flex-col justify-between gap-4 py-1">
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shrink-0">
                      <Check className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-[#1D1D1F] tracking-tight">
                        Message transmis à l’équipe
                      </h3>
                      <p className="mt-1 text-xs text-[#525866] leading-relaxed">
                        Le témoin lumineux du boîtier confirme la réception. Un soignant relit votre ressenti.
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white border border-black/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-[#525866] block">Ressenti choisi</span>
                      <span className="font-semibold text-[#1D1D1F] mt-0.5 block">
                        {activeMood.label} — {activeMood.toneText}
                      </span>
                    </div>
                    <div>
                      <span className="text-[#525866] block">Situations précisées</span>
                      <span className="font-medium text-[#1D1D1F] mt-0.5 block leading-snug">
                        {selectedSituations.length > 0
                          ? PATIENT_SITUATIONS.filter((s) => selectedSituations.includes(s.id))
                              .map((s) => s.label)
                              .join(' · ')
                          : 'Aucune situation complémentaire'}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onChangePhoneStep('mood')}
                      className="px-4 py-2 rounded-xl border border-black/15 text-[#1D1D1F] text-xs font-medium hover:bg-black/[0.03] transition-colors whitespace-nowrap"
                    >
                      Modifier mon ressenti
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="hidden sm:flex items-center justify-center">
          <BezelDots orientation="vertical" />
        </div>
      </div>

      {/* Bottom bezel edge with punctual microphone dot grille */}
      <div className="flex items-center justify-center pt-3">
        <BezelDots orientation="horizontal" />
      </div>
    </div>
  );
}
