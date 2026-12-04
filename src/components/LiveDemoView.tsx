import { Check, Mic, MicOff, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import {
  CAREGIVER_ACTIONS,
  PATIENT_MOODS,
  PATIENT_SITUATIONS,
  ROOM_SCENARIOS,
} from '../data/content';
import type {
  CaregiverActionId,
  MoodId,
  RoomScenarioId,
  SituationId,
  ValidationEntry,
} from '../types';
import { PatientPhone } from './PatientPhone';

interface LiveDemoViewProps {
  selectedMood: MoodId;
  selectedSituations: SituationId[];
  phoneStep: 'mood' | 'situations' | 'sent';
  scenarioId: RoomScenarioId;
  selectedAction: CaregiverActionId;
  validationLog: ValidationEntry[];
  onSelectMood: (mood: MoodId) => void;
  onToggleSituation: (id: SituationId) => void;
  onChangePhoneStep: (step: 'mood' | 'situations' | 'sent') => void;
  onSelectScenario: (id: RoomScenarioId) => void;
  onSelectAction: (id: CaregiverActionId) => void;
  onAddValidation: (note: string) => void;
}

function AbstractRadarVisual({
  scenarioId,
  haloColor,
}: {
  scenarioId: RoomScenarioId;
  haloColor: string;
}) {
  const amplitude =
    scenarioId === 'hesitation-lit'
      ? 24
      : scenarioId === 'lever-nocturne'
        ? 18
        : scenarioId === 'marche-lente'
          ? 12
          : 6;

  return (
    <div className="relative rounded-2xl bg-[#0B0D12] border border-white/[0.08] p-4 text-white overflow-hidden">
      <div className="flex items-center justify-between text-xs text-white/55 mb-2">
        <span>Signal radar agrégé (sans image)</span>
        <span className="font-mono tabular-nums text-white/80">60 GHz</span>
      </div>

      <svg
        viewBox="0 0 360 96"
        className="w-full h-[84px]"
        role="img"
        aria-label="Onde abstraite de distance sans caméra ni silhouette"
      >
        <line x1="0" y1="48" x2="360" y2="48" stroke="rgba(255,255,255,0.1)" strokeDasharray="3 4" />
        <path
          d={`M 0 48 Q 45 ${48 - amplitude}, 90 48 T 180 48 T 270 ${48 - amplitude * 0.7} T 360 48`}
          fill="none"
          stroke={haloColor}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d={`M 0 48 Q 45 ${48 + amplitude * 0.5}, 90 48 T 180 48 T 270 ${48 + amplitude * 0.4} T 360 48`}
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

export function LiveDemoView({
  selectedMood,
  selectedSituations,
  phoneStep,
  scenarioId,
  selectedAction,
  validationLog,
  onSelectMood,
  onToggleSituation,
  onChangePhoneStep,
  onSelectScenario,
  onSelectAction,
  onAddValidation,
}: LiveDemoViewProps) {
  const [intercomOpen, setIntercomOpen] = useState(false);
  const [caregiverNote, setCaregiverNote] = useState('');
  const [justValidated, setJustValidated] = useState(false);

  const activeScenario =
    ROOM_SCENARIOS.find((s) => s.id === scenarioId) ?? ROOM_SCENARIOS[0];
  const activeMood =
    PATIENT_MOODS.find((m) => m.id === selectedMood) ?? PATIENT_MOODS[1];
  const activeSituations = PATIENT_SITUATIONS.filter((s) =>
    selectedSituations.includes(s.id)
  );

  const handleValidateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddValidation(caregiverNote.trim());
    setCaregiverNote('');
    setJustValidated(true);
    window.setTimeout(() => setJustValidated(false), 3000);
  };

  return (
    <div className="relative min-h-screen text-[#0B1220] pt-24 pb-20 px-6 lg:px-12">
      <div className="max-w-[1320px] mx-auto space-y-8">
        {/* Minimalist dark studio header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#0B1220]/[0.08]">
          <div>
            <p className="font-mono text-[11px] text-[#0B1220]/60">
              VEILLANCE · DÉMO LIVE · CHAMBRE 204 ↔ POSTE SOIGNANT
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-[#0B1220]">
              Simulation temps réel.
            </h1>
          </div>
          <p className="text-xs text-[#0B1220]/65 max-w-sm md:text-right leading-relaxed">
            Testez un scénario de chambre ou le ressenti patient à gauche : la synthèse soignante attend votre validation à droite.
          </p>
        </div>

        {/* Split Live Workspace */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* LEFT: Room Sensor + Patient Terminal (6 cols) */}
          <div className="xl:col-span-6 space-y-6">
            <div className="rounded-[24px] bg-[#0B1220]/[0.03] border border-[#0B1220]/[0.08] backdrop-blur-md p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-[#0B1220]">
                  01 · Boîtier Veillance (radar sans caméra)
                </h2>

                <button
                  type="button"
                  onClick={() => setIntercomOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                    intercomOpen
                      ? 'bg-[#0B1220] text-[#FFFFFF] border-[#0B1220]'
                      : 'bg-[#0B1220]/[0.05] border-[#0B1220]/15 text-[#0B1220]/80 hover:bg-[#0B1220]/[0.1]'
                  }`}
                >
                  {intercomOpen ? (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      Micro ouvert
                    </>
                  ) : (
                    <>
                      <MicOff className="w-3.5 h-3.5" />
                      Micro coupé
                    </>
                  )}
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#0B1220]/[0.04]">
                {ROOM_SCENARIOS.map((sc) => {
                  const active = sc.id === scenarioId;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => onSelectScenario(sc.id)}
                      className={`px-2.5 py-2 rounded-lg text-xs font-medium transition-colors text-center ${
                        active
                          ? 'bg-[#0B1220] text-[#FFFFFF]'
                          : 'text-[#0B1220]/70 hover:text-[#0B1220]'
                      }`}
                    >
                      {sc.label}
                    </button>
                  );
                })}
              </div>

              <AbstractRadarVisual
                scenarioId={scenarioId}
                haloColor={activeScenario.haloColor}
              />

              <div className="flex items-center justify-between text-xs text-[#0B1220]/72">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    style={{
                      backgroundColor: activeScenario.haloColor,
                      boxShadow: `0 0 12px ${activeScenario.haloColor}`,
                    }}
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                  />
                  <span>{activeScenario.haloLabel}</span>
                </div>
                <span className="font-mono tabular-nums text-[#0B1220]/60">
                  {activeScenario.timeLabel}
                </span>
              </div>
            </div>

            {/* Patient Terminal */}
            <div className="rounded-[24px] bg-[#0B1220]/[0.03] border border-[#0B1220]/[0.08] p-6 space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-[#0B1220]">
                  02 · Écran patient
                </h2>
                <span className="text-xs text-[#0B1220]/65 font-mono tabular-nums">
                  {activeMood.shortLabel} · {selectedSituations.length}/6
                </span>
              </div>

              <PatientPhone
                selectedMood={selectedMood}
                selectedSituations={selectedSituations}
                phoneStep={phoneStep}
                onSelectMood={onSelectMood}
                onToggleSituation={onToggleSituation}
                onChangePhoneStep={onChangePhoneStep}
                compact
              />
            </div>
          </div>

          {/* RIGHT: Caregiver Synthesis & Mandatory Human Validation (6 cols) */}
          <div className="xl:col-span-6 space-y-6">
            <div className="rounded-[24px] bg-[#0B1220]/[0.03] border border-[#0B1220]/[0.08] p-6 lg:p-7 space-y-6">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#0B1220]/[0.08]">
                <div>
                  <p className="font-mono text-[11px] text-[#0B1220]/60">
                    03 · POSTE SOIGNANT · CHAMBRE 204
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-[#0B1220]">
                    Synthèse ({activeScenario.attentionLevel})
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#0B1220]/62 tabular-nums shrink-0">
                  {activeScenario.timeLabel}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3.5 rounded-xl bg-[#0B1220]/[0.04]">
                  <div className="text-[11px] text-[#0B1220]/62">Levers</div>
                  <div className="mt-1 text-base font-semibold font-mono tabular-nums text-[#0B1220]">
                    {activeScenario.transfersValue}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0B1220]/[0.04]">
                  <div className="text-[11px] text-[#0B1220]/62">Hésitation</div>
                  <div className="mt-1 text-base font-semibold font-mono tabular-nums text-[#0B1220]">
                    {activeScenario.dwellValue}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-[#0B1220]/[0.04]">
                  <div className="text-[11px] text-[#0B1220]/62">Allure</div>
                  <div className="mt-1 text-base font-semibold font-mono tabular-nums text-[#0B1220]">
                    {activeScenario.cadenceValue}
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-sm text-[#0B1220]/80 leading-relaxed">
                <p>
                  <span className="text-[#0B1220]/62">Mouvement : </span>
                  {activeScenario.radarSummary}
                </p>
                <p>
                  <span className="text-[#0B1220]/62">Ressenti patient : </span>
                  <strong className="text-[#0B1220] font-semibold">{activeMood.label}</strong>
                  {activeSituations.length > 0
                    ? ` — ${activeSituations.map((s) => s.label).join(', ')}.`
                    : '.'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#0B1220]/[0.04] border border-[#0B1220]/[0.08] flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <p className="text-xs text-[#0B1220]/72 leading-relaxed">
                  Aucun diagnostic médical ni prédiction certaine. Décision exclusivement humaine.
                </p>
              </div>

              <form onSubmit={handleValidateSubmit} className="space-y-4 pt-3 border-t border-[#0B1220]/[0.08]">
                <div className="text-xs font-semibold text-[#1D4ED8]">
                  Validation humaine obligatoire
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CAREGIVER_ACTIONS.map((action) => {
                    const active = selectedAction === action.id;
                    return (
                      <button
                        key={action.id}
                        type="button"
                        onClick={() => onSelectAction(action.id)}
                        className={`text-left p-3 rounded-xl border transition-colors ${
                          active
                            ? 'bg-[#0B1220] text-[#FFFFFF] border-[#0B1220]'
                            : 'bg-[#0B1220]/[0.02] border-[#0B1220]/10 text-[#0B1220]/80 hover:border-[#0B1220]/30'
                        }`}
                      >
                        <div className="text-xs font-semibold">{action.label}</div>
                        <div
                          className={`text-[11px] mt-0.5 leading-snug ${
                            active ? 'text-[#FFFFFF]/70' : 'text-[#0B1220]/62'
                          }`}
                        >
                          {action.detail}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={caregiverNote}
                  onChange={(e) => setCaregiverNote(e.target.value)}
                  placeholder="Note de transmission (optionnel)"
                  aria-label="Note de transmission"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1220]/[0.04] border border-[#0B1220]/12 text-sm text-[#0B1220] placeholder:text-[#0B1220]/35 focus:border-[#0B1220]/50 focus:outline-none"
                />

                <div className="flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#0B1220] text-[#FFFFFF] text-sm font-medium hover:bg-[#0B1220]/90 transition-colors whitespace-nowrap shrink-0"
                  >
                    Valider humainement
                  </button>

                  {justValidated && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                      <Check className="w-4 h-4" />
                      Consigné
                    </span>
                  )}
                </div>
              </form>
            </div>

            {/* Validation Log */}
            <div className="rounded-[24px] bg-[#0B1220]/[0.03] border border-[#0B1220]/[0.08] p-6 space-y-3">
              <div className="flex items-center justify-between text-xs text-[#0B1220]/62">
                <span className="font-medium text-[#0B1220]">Journal des validations</span>
                <span className="font-mono tabular-nums">{validationLog.length}</span>
              </div>

              <div className="divide-y divide-[#0B1220]/[0.07]">
                {validationLog.map((entry) => (
                  <div key={entry.id} className="py-3 first:pt-0 last:pb-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-medium text-[#0B1220]">{entry.actionLabel}</span>
                      <span className="font-mono tabular-nums text-[#0B1220]/60">
                        {entry.timestamp} · {entry.caregiverName}
                      </span>
                    </div>
                    <div className="text-xs text-[#0B1220]/65">
                      {entry.moodLabel} · {entry.situationsCount} situation
                      {entry.situationsCount > 1 ? 's' : ''}
                      {entry.note ? ` · « ${entry.note} »` : ''}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
