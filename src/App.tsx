import {
  ArrowDown,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { AnatomyScrollTrack } from './components/AnatomyScrollTrack';
import { BusinessPlanView } from './components/BusinessPlanView';
import { EchoShowcaseSection } from './components/EchoShowcaseSection';
import { EcosystemShopSection } from './components/EcosystemShopSection';
import { LaunchIntroSequence } from './components/LaunchIntroSequence';
import { LiveDemoView } from './components/LiveDemoView';
import { NurseDashboardShowcase } from './components/NurseDashboardShowcase';
import { PatientPhone } from './components/PatientPhone';
import { StageGuideModal } from './components/StageGuideModal';
import { TopBar, type AppViewMode } from './components/TopBar';
import { TrustAiComplianceSection } from './components/TrustAiComplianceSection';
import {
  ASSETS,
  CAREGIVER_ACTIONS,
  NAV_SECTIONS,
  PATIENT_MOODS,
} from './data/content';
import type {
  CaregiverActionId,
  MoodId,
  RoomScenarioId,
  SituationId,
  ValidationEntry,
} from './types';

// Continuous full-parallax startup keynote beats (ZERO prices until Beat 17!):
// 0 = Kinetic Opening Reveal ("Veillance" letter-by-letter + parallax hardware rise)
// 1 = Full-Bleed Obsidian Levitating Hardware Cinema
// 2 = Accurate Hospital Room Wall Presence & Preventive Voice Pillars (Parallax)
// 3..12 = Full-Bleed Anatomy Scrollytelling (Opening + 9 Mapped Components)
// 13 = Veillance Écho (Uploaded 1080p Exploding Stylus Video + OLED Modes)
// 14 = Nurse Station Dashboard Showcase (Interactive Multi-Room Triage Preview)
// 15 = Inclusive Tactile Patient Interface (Smileys + Pictograms)
// 16 = Dedicated AI Value, RGPD & EU AI Act Compliance Section
// 17 = Finale Launch Offer & Configurator (ONLY place with 500 € / 50 €)
const TOTAL_BEATS = 18;
const BRAND_LETTERS = 'Veillance'.split('');

function beatToSectionId(beat: number): string {
  if (beat <= 2) return 'objet';
  if (beat <= 12) return 'anatomie';
  if (beat <= 15) return 'echo';
  return 'confiance';
}

export default function App() {
  const [activeBeat, setActiveBeat] = useState(0);
  const [viewMode, setViewMode] = useState<AppViewMode>('story');
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [heroRevealCycle, setHeroRevealCycle] = useState(0);

  const handleCompleteIntro = useCallback(() => {
    setShowIntro(false);
    setHeroRevealCycle((c) => c + 1);
  }, []);

  const switchViewMode = useCallback((mode: AppViewMode) => {
    setViewMode(mode);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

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

  // Parallax refs for Hero Opening + Room Wall Stage
  const heroStageRef = useRef<HTMLElement | null>(null);
  const roomStageRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroStageRef,
    offset: ['start start', 'end start'],
  });
  const heroTitleY = useTransform(heroProgress, [0, 1], [0, -90]);
  const heroTitleOpacity = useTransform(heroProgress, [0, 0.72], [1, 0]);
  const heroCardY = useTransform(heroProgress, [0, 1], [0, -56]);
  const heroCardScale = useTransform(heroProgress, [0, 1], [1, 1.06]);

  const { scrollYProgress: roomProgress } = useScroll({
    target: roomStageRef,
    offset: ['start end', 'end start'],
  });
  const roomImgY = useTransform(roomProgress, [0, 1], ['-6%', '6%']);
  const roomImgScale = useTransform(roomProgress, [0, 0.5, 1], [1.08, 1.0, 1.04]);

  const beatRefs = useRef<(HTMLElement | null)[]>(Array(TOTAL_BEATS).fill(null));
  const targetBeatRef = useRef<number>(0);
  const lockUntilRef = useRef<number>(0);

  const registerBeatRef = useCallback((idx: number, el: HTMLElement | null) => {
    beatRefs.current[idx] = el;
  }, []);

  const jumpToBeat = useCallback((target: number) => {
    const clamped = Math.max(0, Math.min(TOTAL_BEATS - 1, target));
    targetBeatRef.current = clamped;
    lockUntilRef.current = performance.now() + 720;
    setActiveBeat(clamped);

    const el = beatRefs.current[clamped];
    if (el) {
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY);
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    if (viewMode !== 'story') return;

    let rafId = 0;
    const updateActiveBeat = () => {
      if (performance.now() < lockUntilRef.current) return;
      const probeY = window.scrollY + window.innerHeight * 0.38;
      let matched = 0;
      for (let i = 0; i < TOTAL_BEATS; i++) {
        const el = beatRefs.current[i];
        if (!el) continue;
        const top = el.getBoundingClientRect().top + window.scrollY;
        if (probeY >= top) {
          matched = i;
        }
      }
      targetBeatRef.current = matched;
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
  }, [viewMode]);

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
        if (viewMode !== 'story') {
          switchViewMode('story');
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
        switchViewMode(viewMode === 'demo' ? 'story' : 'demo');
        return;
      }

      if (showIntro) return;

      if (e.key === 'i' || e.key === 'I') {
        e.preventDefault();
        switchViewMode('story');
        jumpToBeat(0);
        setShowIntro(true);
        return;
      }

      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        setIsGuideOpen(false);
        switchViewMode(viewMode === 'business' ? 'story' : 'business');
        return;
      }

      if (viewMode !== 'story' || isGuideOpen) return;

      if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowRight' ||
        e.key === 'PageDown' ||
        e.key === ' '
      ) {
        e.preventDefault();
        jumpToBeat(targetBeatRef.current + 1);
      } else if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowLeft' ||
        e.key === 'PageUp'
      ) {
        e.preventDefault();
        jumpToBeat(targetBeatRef.current - 1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        jumpToBeat(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        jumpToBeat(TOTAL_BEATS - 1);
      } else if (e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        const section = NAV_SECTIONS[Number(e.key) - 1];
        if (section) {
          if (section.id === 'business') {
            switchViewMode('business');
          } else {
            jumpToBeat(section.beatIndex);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeBeat, viewMode, isGuideOpen, showIntro, jumpToBeat, switchViewMode, toggleFullscreen]);

  const handleToggleSituation = (id: SituationId) => {
    setSelectedSituations((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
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
  };

  const activeSectionId = beatToSectionId(activeBeat);

  return (
    <div className="relative min-h-screen text-[#0F172A]">
      {/* Cinema-grade Apple Keynote opening launch reveal */}
      <LaunchIntroSequence visible={showIntro} onComplete={handleCompleteIntro} />

      {/* Silky full-DPR WebGL fluid gradient shader — zero pixelation */}
      <AmbientBackdrop />

      <TopBar
        activeSectionId={activeSectionId}
        viewMode={viewMode}
        onJumpToBeat={jumpToBeat}
        onChangeViewMode={switchViewMode}
      />

      {viewMode === 'demo' ? (
        <div className="relative z-10">
          <LiveDemoView
            selectedMood={selectedMood}
            selectedSituations={selectedSituations}
            phoneStep={phoneStep}
            scenarioId={scenarioId}
            selectedAction={selectedAction}
            validationLog={validationLog}
            onSelectMood={setSelectedMood}
            onToggleSituation={handleToggleSituation}
            onChangePhoneStep={setPhoneStep}
            onSelectScenario={setScenarioId}
            onSelectAction={setSelectedAction}
            onAddValidation={handleAddValidation}
          />
        </div>
      ) : viewMode === 'business' ? (
        <div className="relative z-10">
          <BusinessPlanView />
        </div>
      ) : (
        <main className="relative z-10">
          {/* ============================================================
              BEAT 0 — KINETIC STARTUP KEYNOTE LANDING (ZERO PRICES)
             ============================================================ */}
          <section
            ref={(el) => {
              registerBeatRef(0, el);
              heroStageRef.current = el;
            }}
            aria-label="Ouverture Veillance"
            className="relative min-h-[118vh] w-full flex flex-col items-center pt-28 sm:pt-36 pb-20 px-6 lg:px-14 overflow-hidden"
          >
            {/* Opening expanding luminous aura */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.65 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[min(92vw,900px)] h-[420px] rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse, rgba(255,255,255,0.88) 0%, rgba(219,234,254,0.38) 46%, transparent 74%)',
              }}
            />

            {/* Scroll-parallax kinetic headline lockup */}
            <motion.div
              key={`hero-lockup-${heroRevealCycle}`}
              style={{ y: heroTitleY, opacity: heroTitleOpacity }}
              className="relative z-10 flex flex-col items-center text-center max-w-4xl mx-auto"
            >
              {/* Hairline light beam reveal */}
              <motion.div
                aria-hidden="true"
                initial={{ scaleX: 0, opacity: 0 }}
                animate={{ scaleX: 1, opacity: 1 }}
                transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                className="w-16 h-[1.5px] bg-[#1D4ED8]/60 mb-7 origin-center"
              />

              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="text-xs sm:text-sm font-medium text-[#1D4ED8] tracking-[0.04em] mb-4"
              >
                Nouvelle génération de prévention des chutes
              </motion.p>

              {/* Letter-by-letter masked keynote reveal of "Veillance" */}
              <h1
                aria-label="Veillance"
                className="flex items-baseline justify-center overflow-hidden pb-2 text-[clamp(3.75rem,10.5vw,8.5rem)] font-semibold tracking-[-0.045em] leading-[0.95] text-[#0F172A] select-none"
              >
                {BRAND_LETTERS.map((char, idx) => (
                  <motion.span
                    key={`${char}-${idx}`}
                    initial={{ y: '115%', opacity: 0, filter: 'blur(8px)' }}
                    animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
                    transition={{
                      duration: 0.95,
                      delay: 0.18 + idx * 0.042,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="inline-block"
                  >
                    {char}
                  </motion.span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 text-lg sm:text-2xl text-[#334155] font-normal max-w-2xl leading-snug text-balance"
              >
                Comprendre le risque avant la chute. Parler avec douceur. Sans jamais filmer.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.82, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 flex items-center justify-center"
              >
                <button
                  type="button"
                  onClick={() => jumpToBeat(1)}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors whitespace-nowrap"
                >
                  <span>Découvrir Veillance</span>
                  <ArrowDown className="w-4 h-4" />
                </button>
              </motion.div>
            </motion.div>

            {/* Dramatic Parallax Product Emergence with subtle weightless levitation */}
            <motion.div
              key={`hero-card-${heroRevealCycle}`}
              initial={{ opacity: 0, y: 64, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.25, delay: 0.68, ease: [0.16, 1, 0.3, 1] }}
              style={{ y: heroCardY, scale: heroCardScale }}
              className="relative z-10 mt-14 sm:mt-16 w-full max-w-[1140px] aspect-[16/9] rounded-[28px] overflow-hidden bg-[#06070A] shadow-[0_44px_120px_-34px_rgba(15,23,42,0.42)]"
            >
              <motion.img
                src={ASSETS.studioWithEcho}
                alt="Boîtier Veillance et son stylet magnétique Veillance Écho aimanté sur la tranche droite"
                referrerPolicy="no-referrer"
                animate={{ y: [0, -6, 0], scale: [1.01, 1.028, 1.01] }}
                transition={{
                  duration: 7.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="w-full h-full object-cover will-change-transform"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#06070A]/85 via-[#06070A]/25 to-transparent"
              />
              <div className="absolute bottom-6 inset-x-7 flex flex-wrap items-center justify-between gap-4 text-xs text-white/75">
                <span className="font-medium text-white">
                  Boîtier mural 60 GHz + stylet magnétique Veillance Écho
                </span>
                <span className="font-mono text-white/55">
                  Zéro caméra · Coque PHA biodégradable · Traitement local
                </span>
              </div>
            </motion.div>
          </section>

          {/* ============================================================
              BEAT 1 — FULL-BLEED OBSIDIAN LEVITATING HARDWARE CINEMA
             ============================================================ */}
          <section
            id="objet"
            ref={(el) => registerBeatRef(1, el)}
            aria-label="Lévitation studio Veillance"
            className="relative h-screen w-full overflow-hidden bg-[#06070A]"
          >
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

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-[#06070A] via-[#06070A]/65 to-transparent"
            />

            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.35 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className="absolute bottom-12 inset-x-6 sm:inset-x-14 max-w-[1320px] mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-6"
            >
              <div className="space-y-3 max-w-2xl">
                <p className="font-mono text-xs text-[#93C5FD]">
                  Design industriel · Coque biodégradable PHA
                </p>
                <h2 className="text-[clamp(2.1rem,4.2vw,3.75rem)] font-semibold tracking-[-0.035em] leading-[1.05] text-white text-balance">
                  La précision d’un radar. La chaleur d’une présence humaine.
                </h2>
                <p className="text-sm sm:text-base text-white/68">
                  Aucun objectif optique · Aucun nuage obligatoire · Validation humaine intégrale
                </p>
              </div>

              <button
                type="button"
                onClick={() => jumpToBeat(2)}
                className="inline-flex items-center gap-2 text-xs font-medium text-white/70 hover:text-white transition-colors pb-1 whitespace-nowrap"
              >
                <span>Dans la chambre</span>
                <ArrowDown className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          </section>

          {/* ============================================================
              BEAT 2 — ACCURATE HOSPITAL WALL PRESENCE (FULL PARALLAX)
             ============================================================ */}
          <section
            ref={(el) => registerBeatRef(2, el)}
            aria-label="Présence en chambre hospitalière et prévention vocale"
            className="relative w-full py-28 sm:py-36 px-6 lg:px-14"
          >
            <div className="max-w-[1260px] mx-auto space-y-20">
              <motion.div
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.35 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-end"
              >
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-xs font-medium text-[#1D4ED8] tracking-wide">
                    En chambre · Prévention avant la chute
                  </p>
                  <h2 className="text-[clamp(2.1rem,4.4vw,3.9rem)] font-semibold tracking-[-0.035em] leading-[1.04] text-[#0F172A] text-balance">
                    Intégré au mur. Prêt à parler au moment décisif.
                  </h2>
                </div>
                <p className="lg:col-span-5 text-base text-[#334155] leading-relaxed">
                  En France, plus de 400 000 chutes graves entraînent une hospitalisation chaque année. Fixé sans câble apparent, Veillance agit en amont par la voix, le toucher et son stylet OLED magnétique.
                </p>
              </motion.div>

              {/* True scroll-parallax architectural hospital room photograph */}
              <div
                ref={roomStageRef}
                className="relative w-full aspect-[16/9] max-h-[76vh] rounded-[26px] overflow-hidden shadow-[0_36px_100px_-30px_rgba(15,23,42,0.28)]"
              >
                <motion.img
                  style={{ y: roomImgY, scale: roomImgScale }}
                  src={ASSETS.veillanceWithPager}
                  alt="Boîtier mural Veillance fixé dans une chambre d’hôpital moderne avec son stylet Veillance Écho à écran OLED 204 aimanté sur la tranche droite"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center will-change-transform"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#06070A]/78 via-transparent to-transparent"
                />
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.45 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute bottom-7 inset-x-7 sm:inset-x-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white"
                >
                  <p className="text-sm sm:text-base font-medium max-w-xl text-white/94">
                    Alimenté en encastré 24 h/24, le boîtier maintient le stylet Veillance Écho chargé en permanence par contact magnétique sur sa tranche droite.
                  </p>
                  <span className="font-mono text-xs text-white/65 whitespace-nowrap">
                    Chambre 204 · Pose encastrée sans fil
                  </span>
                </motion.div>
              </div>

              {/* 3 Progressive Scroll-Revealed Pillars */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-14 pt-2">
                {[
                  {
                    index: '01 · Voix préventive',
                    title: '« Allez-vous bien ? »',
                    body: 'Dès qu’un lever nocturne ou une hésitation au bord du lit est perçue, une voix calme engage un court échange, qualifie le ressenti et rassure le patient.',
                  },
                  {
                    index: '02 · Fauteuil & lit',
                    title: 'Rappel freins contextuel',
                    body: 'Reconnaît l’entrée d’un fauteuil roulant pour rappeler de bloquer les freins avant de se lever, et rappelle à l’équipe de verrouiller un lit déplacé.',
                  },
                  {
                    index: '03 · Ultra-inclusif',
                    title: 'Voix ou toucher direct',
                    body: 'Trois grands visages puis six pictogrammes lisibles permettent aux patients fatigués ou malentendants de s’exprimer au doigt en une seconde.',
                  },
                ].map((pillar, idx) => (
                  <motion.div
                    key={pillar.index}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.35 }}
                    transition={{
                      duration: 0.65,
                      delay: idx * 0.08,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="pt-5 border-t border-[#0F172A]/12 space-y-2.5"
                  >
                    <p className="font-mono text-xs text-[#1D4ED8]">{pillar.index}</p>
                    <h3 className="text-lg font-semibold text-[#0F172A]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#475569] leading-relaxed">
                      {pillar.body}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* ============================================================
              BEATS 3..12 — FULL-BLEED ANATOMY SCROLLYTELLING (9 MAPPED PARTS)
             ============================================================ */}
          <AnatomyScrollTrack
            activeGlobalBeat={activeBeat}
            onJumpToBeat={jumpToBeat}
            registerBeatRef={registerBeatRef}
          />

          {/* ============================================================
              BEAT 13 — VEILLANCE ÉCHO (1080P EXPLODING STYLUS VIDEO)
             ============================================================ */}
          <EchoShowcaseSection
            sectionRef={(el) => registerBeatRef(13, el)}
            onLaunchDemo={() => switchViewMode('demo')}
          />

          {/* ============================================================
              BEAT 14 — INTERACTIVE NURSE STATION DASHBOARD PREVIEW
             ============================================================ */}
          <NurseDashboardShowcase
            sectionRef={(el) => registerBeatRef(14, el)}
          />

          {/* ============================================================
              BEAT 15 — INCLUSIVE PATIENT TOUCH EXPERIENCE (SCROLL REVEAL)
             ============================================================ */}
          <section
            id="patient"
            ref={(el) => registerBeatRef(15, el)}
            aria-label="Interface tactile patient inclusive"
            className="relative w-full py-24 sm:py-32 px-6 lg:px-14 border-t border-[#0F172A]/10"
          >
            <div className="max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.35 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-5 space-y-5"
              >
                <p className="text-xs font-medium text-[#1D4ED8] tracking-wide">
                  Expérience patient · Inclusivité totale
                </p>
                <h2 className="text-[clamp(2rem,4vw,3.4rem)] font-semibold tracking-[-0.035em] leading-[1.06] text-[#0F172A] text-balance">
                  Deux gestes au doigt. Zéro jargon médical.
                </h2>
                <p className="text-base text-[#334155] leading-relaxed">
                  Parce qu’un patient n’a pas toujours la force de parler, l’écran tactile propose trois visages immédiats, suivis de six situations concrètes du quotidien. Essayez directement la tablette ci-contre.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 32, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-7"
              >
                <PatientPhone
                  selectedMood={selectedMood}
                  selectedSituations={selectedSituations}
                  phoneStep={phoneStep}
                  onSelectMood={setSelectedMood}
                  onToggleSituation={handleToggleSituation}
                  onChangePhoneStep={setPhoneStep}
                />
              </motion.div>
            </div>
          </section>

          {/* ============================================================
              BEAT 16 — RESPONSIBLE AI, RGPD & EU AI ACT
             ============================================================ */}
          <TrustAiComplianceSection
            sectionRef={(el) => registerBeatRef(16, el)}
          />

          {/* ============================================================
              BEAT 17 — FINALE LAUNCH OFFER (ONLY PLACE WITH PRICING)
             ============================================================ */}
          <EcosystemShopSection
            sectionRef={(el) => registerBeatRef(17, el)}
            onLaunchDemo={() => switchViewMode('demo')}
            onOpenBusinessPlan={() => switchViewMode('business')}
            onOpenGuide={() => setIsGuideOpen(true)}
          />

          {/* Discreet keynote step indicator + prev/next controls (bottom-left) */}
          <div
            aria-label="Navigation étape par étape"
            className="fixed bottom-5 left-6 z-30 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-[#0F172A]/12 text-[#0F172A] shadow-sm"
          >
            <button
              type="button"
              onClick={() => jumpToBeat(targetBeatRef.current - 1)}
              disabled={activeBeat <= 0}
              aria-label="Étape précédente (Flèche haut)"
              title="Étape précédente (↑)"
              className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#0F172A]/10 disabled:opacity-30 transition-colors"
            >
              <ArrowDown className="w-3.5 h-3.5 rotate-180" />
            </button>
            <span className="px-1.5 font-mono text-[11px] font-medium tabular-nums text-[#0F172A]/75 select-none">
              {String(activeBeat + 1).padStart(2, '0')} / {String(TOTAL_BEATS).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => jumpToBeat(targetBeatRef.current + 1)}
              disabled={activeBeat >= TOTAL_BEATS - 1}
              aria-label="Étape suivante (Flèche bas)"
              title="Étape suivante (↓)"
              className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#0F172A]/10 disabled:opacity-30 transition-colors"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Discreet fullscreen toggle */}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
            title="Plein écran (F)"
            className="fixed bottom-5 right-6 z-30 p-2.5 rounded-full bg-white/80 backdrop-blur-md border border-[#0F172A]/12 hover:bg-white text-[#0F172A]/70 hover:text-[#0F172A] transition-colors shadow-sm"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" />
            )}
          </button>
        </main>
      )}

      <StageGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </div>
  );
}
