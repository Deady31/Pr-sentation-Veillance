import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Maximize2,
  Minimize2,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { AnatomyScrollTrack } from './components/AnatomyScrollTrack';
import { ComparisonView } from './components/ComparisonView';
import { LiveDemoView } from './components/LiveDemoView';
import { PatientPhone } from './components/PatientPhone';
import { SoundWave, VoiceSection } from './components/VoiceSection';
import { StageGuideModal } from './components/StageGuideModal';
import { TopBar } from './components/TopBar';
import {
  ASSETS,
  CAREGIVER_ACTIONS,
  NAV_SECTIONS,
  PATIENT_MOODS,
  PATIENT_SITUATIONS,
  ROOM_SCENARIOS,
} from './data/content';
import type {
  CaregiverActionId,
  MoodId,
  RoomScenarioId,
  SituationId,
  ValidationEntry,
} from './types';

// Continuous scroll beats:
// 0 = Opening Brand Title ("Veillance" slowly emerging at screen center)
// 1 = Hero levitating device (perfect ping-pong MP4)
// 2 = Room context (dark-vignetted architectural view)
// 3 = Anatomy opening (1080p separation video -> living floating components)
// 4..10 = 7 individual floating hardware components zoomed one by one
// 11 = Interactive patient horizontal terminal (Bien / Moyen / Pas bien -> 6 situations)
// 12 = Minimalist caregiver synthesis & mandatory human validation
// 13 = Live demo gateway
const TOTAL_BEATS = 14;

function beatToSectionId(beat: number): string {
  if (beat <= 2) return 'objet';
  if (beat <= 10) return 'anatomie';
  if (beat === 11) return 'patient';
  if (beat === 12) return 'soignant';
  return 'demo';
}

export default function App() {
  const [activeBeat, setActiveBeat] = useState(0);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [isCompareMode, setIsCompareMode] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Shared live patient + caregiver state across story and live demo
  const [selectedMood, setSelectedMood] = useState<MoodId>('fragile');
  const [selectedSituations, setSelectedSituations] = useState<SituationId[]>([
    'etourdissement',
    'eclairage-nuit',
  ]);
  const [phoneStep, setPhoneStep] = useState<'mood' | 'situations' | 'sent'>('mood');
  const [scenarioId, setScenarioId] = useState<RoomScenarioId>('lever-nocturne');
  const [selectedAction, setSelectedAction] =
    useState<CaregiverActionId>('passer-chambre');
  const [storyValidated, setStoryValidated] = useState(false);

  const [validationLog, setValidationLog] = useState<ValidationEntry[]>([
    {
      id: 'initial-1',
      timestamp: '08:15',
      caregiverName: 'C. Moreau (IDE)',
      actionLabel: 'Adapter le signal lumineux',
      note: 'Halo nocturne réglé en intensité douce.',
      moodLabel: 'Moyen',
      situationsCount: 1,
    },
  ]);

  const beatRefs = useRef<(HTMLElement | null)[]>(Array(TOTAL_BEATS).fill(null));
  const registerBeatRef = useCallback((idx: number, el: HTMLElement | null) => {
    beatRefs.current[idx] = el;
  }, []);

  const jumpToBeat = useCallback((target: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_BEATS - 1, target));
    const el = beatRefs.current[clamped];
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  // Track active beat smoothly as the user scrolls naturally at 60fps
  useEffect(() => {
    if (isDemoMode || isCompareMode) return;

    let rafId = 0;
    const updateActiveBeat = () => {
      const probeY = window.scrollY + window.innerHeight * 0.42;
      let matched = 0;
      for (let i = 0; i < TOTAL_BEATS; i++) {
        const el = beatRefs.current[i];
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (probeY >= top) {
          matched = i;
        }
      }
      setActiveBeat((prev) => (prev !== matched ? matched : prev));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateActiveBeat);
    };

    updateActiveBeat();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [isDemoMode, isCompareMode]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Stage keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;

      if (e.key === 'Escape') {
        if (isGuideOpen) {
          setIsGuideOpen(false);
          return;
        }
        if (isDemoMode) {
          setIsDemoMode(false);
          return;
        }
        if (isCompareMode) {
          setIsCompareMode(false);
          return;
        }
      }

      if (isTyping) return;

      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
        return;
      }

      if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setIsGuideOpen(false);
        setIsCompareMode(false);
        setIsDemoMode((prev) => !prev);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setIsGuideOpen(false);
        setIsDemoMode(false);
        setIsCompareMode((prev) => !prev);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      if (isDemoMode || isCompareMode || isGuideOpen) return;

      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowRight' ||
        e.key === 'PageDown' ||
        e.key === ' '
      ) {
        e.preventDefault();
        jumpToBeat(activeBeat + 1);
      } else if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowLeft' ||
        e.key === 'PageUp'
      ) {
        e.preventDefault();
        jumpToBeat(activeBeat - 1);
      } else if (e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        const section = NAV_SECTIONS[Number(e.key) - 1];
        if (section) jumpToBeat(section.beatIndex);
      } else if (e.key === 'Enter' && activeBeat === TOTAL_BEATS - 1) {
        e.preventDefault();
        setIsDemoMode(true);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeBeat, isDemoMode, isCompareMode, isGuideOpen, jumpToBeat, toggleFullscreen]);

  const handleToggleSituation = (id: SituationId) => {
    setSelectedSituations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setStoryValidated(false);
  };

  const handleAddValidation = (note: string) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const actionObj =
      CAREGIVER_ACTIONS.find((a) => a.id === selectedAction) ?? CAREGIVER_ACTIONS[0];
    const moodObj =
      PATIENT_MOODS.find((m) => m.id === selectedMood) ?? PATIENT_MOODS[1];

    setValidationLog((prev) => [
      {
        id: `${Date.now()}`,
        timestamp: `${hh}:${mm}`,
        caregiverName: 'C. Moreau (IDE)',
        actionLabel: actionObj.label,
        note,
        moodLabel: moodObj.label,
        situationsCount: selectedSituations.length,
      },
      ...prev,
    ]);
    setStoryValidated(true);
  };

  const activeMood =
    PATIENT_MOODS.find((m) => m.id === selectedMood) ?? PATIENT_MOODS[1];
  const activeScenario =
    ROOM_SCENARIOS.find((s) => s.id === scenarioId) ?? ROOM_SCENARIOS[0];
  const activeSituations = PATIENT_SITUATIONS.filter((s) =>
    selectedSituations.includes(s.id)
  );
  const activeSectionId = beatToSectionId(activeBeat);

  return (
    <div className="relative min-h-screen text-[#0B1220]">
      {/* Shared atmospheric dark obsidian backdrop across every single beat */}
      <AmbientBackdrop />

      <TopBar
        activeSectionId={activeSectionId}
        isDemoMode={isDemoMode}
        isCompareMode={isCompareMode}
        onJumpToBeat={jumpToBeat}
        onToggleDemo={() => {
          setIsCompareMode(false);
          setIsDemoMode((prev) => !prev);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }}
        onToggleCompare={() => {
          setIsDemoMode(false);
          setIsCompareMode((prev) => !prev);
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }}
        onLeaveViews={() => {
          setIsDemoMode(false);
          setIsCompareMode(false);
        }}
      />

      {isCompareMode ? (
        <div className="relative z-10">
          <ComparisonView />
        </div>
      ) : isDemoMode ? (
        <div className="relative z-10">
          <LiveDemoView
            selectedMood={selectedMood}
            selectedSituations={selectedSituations}
            phoneStep={phoneStep}
            scenarioId={scenarioId}
            selectedAction={selectedAction}
            validationLog={validationLog}
            onSelectMood={(m) => {
              setSelectedMood(m);
              setStoryValidated(false);
            }}
            onToggleSituation={handleToggleSituation}
            onChangePhoneStep={setPhoneStep}
            onSelectScenario={(sc) => {
              setScenarioId(sc);
              setStoryValidated(false);
            }}
            onSelectAction={setSelectedAction}
            onAddValidation={handleAddValidation}
          />
        </div>
      ) : (
        <main className="relative z-10">
          {/* ============================================================
              BEAT 0 — OPENING BRAND REVEAL: "VEILLANCE" CENTER STAGE
             ============================================================ */}
          <section
            ref={(el) => registerBeatRef(0, el)}
            aria-label="Ouverture Veillance"
            className="relative h-screen w-full flex flex-col items-center justify-center px-6 text-center overflow-hidden"
          >
            {/* Subtle centered ambient luminance behind wordmark */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute w-[520px] h-[260px] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse, rgba(255,255,255,0.07) 0%, rgba(59,130,246,0.05) 45%, transparent 72%)',
              }}
            />

            <div className="relative z-10 flex flex-col items-center space-y-6">
              <motion.h1
                initial={{ opacity: 0, scale: 0.96, filter: 'blur(12px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 1.55, ease: [0.16, 1, 0.3, 1] }}
                className="text-[clamp(3.25rem,9vw,7.5rem)] font-semibold tracking-[-0.045em] leading-none text-[#0B1220] select-none"
              >
                Veillance
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="text-sm sm:text-base text-[#0B1220]/65 tracking-[0.02em] max-w-md"
              >
                La voix qui rassure avant l’arrivée du soignant. Sans jamais filmer.
              </motion.p>
            </div>

            <motion.button
              type="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1.35 }}
              onClick={() => jumpToBeat(1)}
              aria-label="Découvrir l’objet"
              className="absolute bottom-10 inline-flex items-center gap-2 text-xs text-[#0B1220]/60 hover:text-[#0B1220] transition-colors whitespace-nowrap"
            >
              <span>Découvrir</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </motion.button>
          </section>

          {/* ============================================================
              BEAT 1 — HERO: OBJECT + VOICE (light page, dark product card)
             ============================================================ */}
          <div
            id="objet"
            ref={(el) => registerBeatRef(1, el)}
            className="relative min-h-screen w-full px-6 lg:px-12 pt-24 pb-12 flex items-center"
          >
            <div className="w-full max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.4 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 space-y-6"
              >
                <p className="font-mono text-[11px] text-[#0B1220]/60">L’OBJET</p>
                <h2 className="text-[clamp(2.4rem,5vw,4.25rem)] font-semibold tracking-[-0.04em] leading-[1.02] text-[#0B1220] text-balance">
                  Un objet calme qui sait parler.
                </h2>
                <p className="text-base text-[#0B1220]/70 leading-relaxed max-w-md">
                  Une voix claire au chevet, un micro coupé par défaut, zéro caméra. Un soignant
                  valide toujours la suite.
                </p>
                <SoundWave className="w-full max-w-sm" />
                <button
                  type="button"
                  onClick={() => jumpToBeat(2)}
                  aria-label="Défiler vers la chambre"
                  className="inline-flex items-center gap-2 text-xs text-[#0B1220]/65 hover:text-[#0B1220] transition-colors whitespace-nowrap"
                >
                  <span>Suite</span>
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </motion.div>

              <div className="lg:col-span-7">
                <div className="relative w-full aspect-[16/10] max-h-[72vh] rounded-[32px] overflow-hidden bg-[#07080A] shadow-[0_30px_80px_-30px_rgba(11,18,32,0.45)]">
                  <video
                    src={ASSETS.videoLevitating}
                    poster={ASSETS.studioAssembled}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ============================================================
              BEAT 2 — IN-ROOM CONTEXT (DARK VIGNETTED ARCHITECTURAL SHOT)
             ============================================================ */}
          <div
            ref={(el) => registerBeatRef(2, el)}
            className="relative h-screen w-full flex items-center justify-center px-6 lg:px-12 overflow-hidden"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-[1180px] aspect-[16/9] max-h-[76vh] rounded-[28px] overflow-hidden border border-white/[0.06]"
            >
              <img
                src={ASSETS.wallRoom}
                alt="Boîtier mural Veillance installé dans une chambre hospitalière, écran neutre en veille"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center brightness-[0.88]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#07080A] via-[#07080A]/20 to-[#07080A]/30"
              />

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.55 }}
                transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="absolute bottom-8 left-8 right-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-lg">
                  <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.025em] text-white text-balance">
                    Discret au mur. Présent au bon moment.
                  </h2>
                  <p className="text-sm text-white/65">
                    Ni dispositif médical, ni diagnostic — un lien simple entre le patient et les soignants.
                  </p>
                </div>
                <span className="font-mono text-[11px] text-white/45 whitespace-nowrap">
                  CHAMBRE · VEILLANCE PASSIVE
                </span>
              </motion.div>
            </motion.div>
          </div>

          <VoiceSection />

          {/* ============================================================
              BEATS 3..10 — PINNED ANATOMY SCROLLYTELLING (OPENING + 7 FLOATING PIECES)
             ============================================================ */}
          <AnatomyScrollTrack
            activeGlobalBeat={activeBeat}
            onJumpToBeat={jumpToBeat}
            registerBeatRef={registerBeatRef}
          />

          {/* ============================================================
              BEAT 11 — INTERACTIVE PATIENT TERMINAL ON OBSIDIAN CANVAS
             ============================================================ */}
          <section
            id="patient"
            ref={(el) => registerBeatRef(11, el)}
            className="relative min-h-screen w-full flex flex-col items-center justify-center px-6 lg:px-12 py-24"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.35 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[960px] flex flex-col items-center gap-10"
            >
              <div className="text-center space-y-2 max-w-xl">
                <p className="font-mono text-[11px] text-[#0B1220]/60">
                  INTERACTION PATIENT
                </p>
                <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#0B1220] text-balance">
                  Deux gestes. Zéro jargon.
                </h2>
                <p className="text-sm text-[#0B1220]/65">
                  Trois visages évidents, puis six situations du quotidien — testez l’écran directement.
                </p>
              </div>

              <div className="w-full">
                <PatientPhone
                  selectedMood={selectedMood}
                  selectedSituations={selectedSituations}
                  phoneStep={phoneStep}
                  onSelectMood={(m) => {
                    setSelectedMood(m);
                    setStoryValidated(false);
                  }}
                  onToggleSituation={handleToggleSituation}
                  onChangePhoneStep={setPhoneStep}
                />
              </div>
            </motion.div>
          </section>

          {/* ============================================================
              BEAT 12 — MINIMALIST CAREGIVER SYNTHESIS & HUMAN VALIDATION
             ============================================================ */}
          <section
            id="soignant"
            ref={(el) => registerBeatRef(12, el)}
            className="relative min-h-screen w-full flex flex-col items-center justify-center px-6 lg:px-12 py-24"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.35 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[1040px] space-y-10"
            >
              <div className="text-center space-y-2 max-w-xl mx-auto">
                <p className="font-mono text-[11px] text-[#0B1220]/60">
                  POSTE SOIGNANT &amp; GARDE-FOUS
                </p>
                <h2 className="text-3xl sm:text-5xl font-semibold tracking-[-0.03em] text-[#0B1220] text-balance">
                  Comprendre ensemble. Décider humainement.
                </h2>
              </div>

              <div className="rounded-[28px] bg-[#0B1220]/[0.035] backdrop-blur-sm border border-[#0B1220]/[0.09] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                {/* Left: Live synced factors (7 cols) */}
                <div className="lg:col-span-7 space-y-7">
                  <div className="grid grid-cols-3 gap-4 pb-6 border-b border-[#0B1220]/[0.08]">
                    <div>
                      <div className="text-[11px] text-[#0B1220]/60">Levers</div>
                      <div className="mt-1 text-xl font-semibold font-mono tabular-nums text-[#0B1220]">
                        {activeScenario.transfersValue}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#0B1220]/60">Hésitation</div>
                      <div className="mt-1 text-xl font-semibold font-mono tabular-nums text-[#0B1220]">
                        {activeScenario.dwellValue}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#0B1220]/60">Allure</div>
                      <div className="mt-1 text-xl font-semibold font-mono tabular-nums text-[#0B1220]">
                        {activeScenario.cadenceValue}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 text-sm text-[#0B1220]/80 leading-relaxed">
                    <p>
                      <span className="text-[#0B1220]/60">Radar · </span>
                      {activeScenario.movementFactor}.
                    </p>
                    <p>
                      <span className="text-[#0B1220]/60">Patient · </span>
                      <strong className="text-[#0B1220] font-medium">{activeMood.label}</strong>
                      {activeSituations.length > 0
                        ? ` — ${activeSituations.map((s) => s.label).join(', ')}.`
                        : '.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-[#0B1220]/65 pt-2">
                    <ShieldCheck className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                    <span>
                      Aucun diagnostic médical ni prédiction certaine · Validation soignante obligatoire.
                    </span>
                  </div>
                </div>

                {/* Right: Mandatory human sign-off (5 cols) */}
                <div className="lg:col-span-5 space-y-4 lg:border-l lg:border-[#0B1220]/[0.08] lg:pl-8">
                  <div className="text-xs font-medium text-[#1D4ED8]">
                    Validation humaine obligatoire
                  </div>

                  <div className="space-y-2">
                    {CAREGIVER_ACTIONS.map((action) => {
                      const active = selectedAction === action.id;
                      return (
                        <button
                          key={action.id}
                          type="button"
                          onClick={() => {
                            setSelectedAction(action.id);
                            setStoryValidated(false);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs transition-colors ${
                            active
                              ? 'bg-[#0B1220] text-[#FFFFFF] border-[#0B1220] font-semibold'
                              : 'bg-[#0B1220]/[0.02] border-[#0B1220]/10 text-[#0B1220]/80 hover:border-[#0B1220]/30'
                          }`}
                        >
                          {action.label}
                        </button>
                      );
                    })}
                  </div>

                  {storyValidated ? (
                    <div className="pt-1 flex items-center justify-between text-xs text-emerald-700">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <Check className="w-4 h-4" />
                        Validé par C. Moreau (IDE)
                      </span>
                      <button
                        type="button"
                        onClick={() => setStoryValidated(false)}
                        className="text-[#0B1220]/62 hover:text-[#0B1220] underline underline-offset-2"
                      >
                        Modifier
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleAddValidation('Validé pendant la présentation.')}
                      className="w-full py-2.5 px-4 rounded-full bg-[#0B1220] text-[#FFFFFF] text-xs font-semibold hover:bg-[#0B1220]/90 transition-colors whitespace-nowrap"
                    >
                      Valider cette conduite
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </section>

          {/* ============================================================
              BEAT 13 — LIVE DEMO GATEWAY
             ============================================================ */}
          <section
            id="demo"
            ref={(el) => registerBeatRef(13, el)}
            className="relative h-screen w-full flex flex-col items-center justify-center px-6 lg:px-12"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.45 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="text-center space-y-8 max-w-xl"
            >
              <h2 className="text-[clamp(2.5rem,5vw,4.5rem)] font-semibold tracking-[-0.035em] leading-[1.04] text-[#0B1220] text-balance">
                Essayer Veillance en direct.
              </h2>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsDemoMode(true);
                    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
                  }}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0B1220] text-[#FFFFFF] text-sm font-semibold hover:bg-[#0B1220]/90 transition-colors whitespace-nowrap"
                >
                  Lancer la démo interactive
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsGuideOpen(true)}
                  className="px-5 py-3.5 rounded-full text-xs text-[#0B1220]/65 hover:text-[#0B1220] transition-colors whitespace-nowrap"
                >
                  Checklist scène (16:9)
                </button>
              </div>
            </motion.div>

            {/* Discreet fullscreen toggle */}
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
              title="Plein écran (F)"
              className="fixed bottom-5 right-6 z-30 p-2 rounded-full bg-[#0B1220]/[0.06] hover:bg-[#0B1220]/[0.14] text-[#0B1220]/65 hover:text-[#0B1220] transition-colors"
            >
              {isFullscreen ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
            </button>
          </section>
        </main>
      )}

      <StageGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </div>
  );
}
