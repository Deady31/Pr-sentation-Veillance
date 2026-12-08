import {
  Activity,
  ArrowRight,
  Bell,
  Check,
  Monitor,
  Moon,
  Radio,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Volume2,
  WifiOff,
} from 'lucide-react';
import { AnimatePresence, motion, useScroll, useTransform } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { ASSETS } from '../data/content';

interface VigilanceRoom {
  room: string;
  risk: number | null; // null = offline
  status: 'appel' | 'attention' | 'surveiller' | 'calme' | 'offline';
  badgeLabel: string;
  duration: string;
  eventText: string;
  pagerCode: string;
  radarSummary: string;
  voiceOrTouchNote: string;
  suggestedAction: string;
  hourlyActivity: number[];
}

const INITIAL_VIGILANCE_ROOMS: VigilanceRoom[] = [
  {
    room: '214',
    risk: 92,
    status: 'appel',
    badgeLabel: 'Appel',
    duration: '59 s',
    eventText: 'Appel patient déclenché',
    pagerCode: 'APPEL 214',
    radarSummary:
      'Lever rapide détecté suivi d’un déclenchement d’appel tactile sur la tablette murale.',
    voiceOrTouchNote:
      'Voix IA : « J’ai la tête qui tourne en me levant. » · Tablette : Pas bien.',
    suggestedAction: 'Intervenir immédiatement en chambre 214',
    hourlyActivity: [16, 20, 24, 34, 58, 92, 84, 72],
  },
  {
    room: '205',
    risk: 64,
    status: 'attention',
    badgeLabel: 'Attention',
    duration: '2 min',
    eventText: 'Sortie de lit confirmée la nuit',
    pagerCode: 'SORTIE LIT',
    radarSummary:
      'Sortie de lit confirmée à 15:20 avec appui hésitant près du bord du lit.',
    voiceOrTouchNote:
      'Voix préventive IA engagée · Patient signale des jambes lourdes.',
    suggestedAction: 'Passer vérifier la stabilité du déplacement',
    hourlyActivity: [14, 18, 16, 26, 44, 68, 56, 38],
  },
  {
    room: '211',
    risk: 42,
    status: 'surveiller',
    badgeLabel: 'À surveiller',
    duration: '12 min',
    eventText: 'Immobilité prolongée (12 min)',
    pagerCode: 'SURVEILLER',
    radarSummary:
      'Position assise immobile prolongée au bord du lit depuis 12 minutes.',
    voiceOrTouchNote:
      'Tablette : « Moyen » · « Besoin d’appui pour marcher ».',
    suggestedAction: 'Proposer un accompagnement au lever lors du prochain passage',
    hourlyActivity: [12, 14, 22, 30, 48, 42, 36, 28],
  },
  {
    room: '209',
    risk: 14,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Activité nominale en chambre, aucun signal de risque.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [12, 10, 14, 12, 16, 14, 12, 10],
  },
  {
    room: '218',
    risk: 14,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Repos continu conforme aux habitudes des 7 derniers jours.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [10, 12, 14, 10, 12, 14, 10, 10],
  },
  {
    room: '217',
    risk: 13,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Déplacement court vers la salle d’eau, retour fluide.',
    voiceOrTouchNote: 'Voix IA : « Oui, je vais bien. »',
    suggestedAction: 'Aucune action urgente requise',
    hourlyActivity: [14, 12, 10, 18, 14, 12, 10, 10],
  },
  {
    room: '207',
    risk: 12,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Fauteuil roulant immobilisé · rappel freins acquitté.',
    voiceOrTouchNote: 'Rappel freins confirmé par le patient.',
    suggestedAction: 'Aucune action urgente requise',
    hourlyActivity: [12, 14, 12, 10, 12, 14, 12, 10],
  },
  {
    room: '216',
    risk: 12,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Veille nominale sans anomalie de posture.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [10, 10, 12, 14, 12, 10, 10, 8],
  },
  {
    room: '206',
    risk: 11,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Repos calme au lit, fréquence de levers habituelle.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [10, 12, 10, 10, 12, 10, 10, 8],
  },
  {
    room: '215',
    risk: 11,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Activité diurne stable et régulière.',
    voiceOrTouchNote: 'Tablette : « Bien ».',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [12, 10, 10, 12, 10, 10, 8, 8],
  },
  {
    room: '203',
    risk: 10,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Appareil 203 connecté · capteur radar 60 GHz nominal.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [10, 10, 10, 12, 10, 8, 8, 8],
  },
  {
    room: '204',
    risk: 9,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Lit verrouillé après passage soignant · veille active.',
    voiceOrTouchNote: 'Rappel freins lit validé.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [12, 10, 8, 8, 10, 8, 8, 8],
  },
  {
    room: '213',
    risk: 9,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Repos calme, aucune hésitation détectée.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [8, 10, 8, 8, 10, 8, 8, 8],
  },
  {
    room: '212',
    risk: 8,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Veille nominale en chambre.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [8, 8, 8, 10, 8, 8, 8, 6],
  },
  {
    room: '202',
    risk: 7,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Activité calme sans risque identifié.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [8, 8, 6, 8, 8, 8, 6, 6],
  },
  {
    room: '220',
    risk: 7,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Repos continu, aucune sortie de lit.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [8, 6, 8, 6, 8, 8, 6, 6],
  },
  {
    room: '201',
    risk: 6,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Veille nominale en chambre.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [6, 6, 8, 6, 6, 6, 6, 6],
  },
  {
    room: '210',
    risk: 6,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Repos calme en chambre.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [6, 8, 6, 6, 6, 6, 6, 6],
  },
  {
    room: '219',
    risk: 6,
    status: 'calme',
    badgeLabel: 'Calme',
    duration: '',
    eventText: 'Calme',
    pagerCode: 'OK',
    radarSummary: 'Veille silencieuse active.',
    voiceOrTouchNote: 'Aucun signalement patient.',
    suggestedAction: 'Poursuivre la veille silencieuse',
    hourlyActivity: [6, 6, 6, 6, 8, 6, 6, 6],
  },
  {
    room: '208',
    risk: null,
    status: 'offline',
    badgeLabel: 'Hors ligne',
    duration: '3 min',
    eventText: 'Chambre non surveillée',
    pagerCode: 'HORS LIGNE',
    radarSummary:
      'Boîtier en pause maintenance / chambre en préparation de sortie.',
    voiceOrTouchNote: 'Aucun capteur actif depuis 3 minutes.',
    suggestedAction: 'Vérifier la reconnexion du boîtier en chambre 208',
    hourlyActivity: [12, 10, 8, 6, 4, 2, 0, 0],
  },
];

const HOURS_LABELS = ['08h', '09h', '10h', '11h', '12h', '13h', '14h', '15h'];

const DPI_HOST_TABS = [
  { id: 'patients', label: 'Dossiers patients', active: false },
  { id: 'constantes', label: 'Constantes & soins', active: false },
  { id: 'transmissions', label: 'Transmissions', active: false },
  {
    id: 'veillance',
    label: 'Module Veillance — Vigilance Chutes',
    active: true,
  },
] as const;

interface NurseDashboardShowcaseProps {
  sectionRef: (el: HTMLElement | null) => void;
}

export function NurseDashboardShowcase({
  sectionRef,
}: NurseDashboardShowcaseProps) {
  const [displayMode, setDisplayMode] = useState<'station' | 'interactive'>(
    'station'
  );
  const [sortBy, setSortBy] = useState<'risk' | 'room'>('risk');
  const [dayMode, setDayMode] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('214');
  const [validatedRooms, setValidatedRooms] = useState<Record<string, string>>(
    {}
  );

  const frameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: frameRef,
    offset: ['start end', 'center center'],
  });

  const frameY = useTransform(scrollYProgress, [0, 1], [44, 0]);
  const frameScale = useTransform(scrollYProgress, [0, 1], [0.97, 1]);
  const frameOpacity = useTransform(scrollYProgress, [0, 0.55], [0.3, 1]);
  const photoScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.0]);

  const effectiveRooms = useMemo(() => {
    const mapped = INITIAL_VIGILANCE_ROOMS.map((r) => {
      if (validatedRooms[r.room]) {
        return {
          ...r,
          risk: 8,
          status: 'calme' as const,
          badgeLabel: 'Validé',
          duration: validatedRooms[r.room],
          eventText: 'Calme · Prise en charge validée',
          pagerCode: 'OK',
        };
      }
      return r;
    });

    return [...mapped].sort((a, b) => {
      if (sortBy === 'room') {
        return Number(a.room) - Number(b.room);
      }
      const riskA = a.risk ?? -1;
      const riskB = b.risk ?? -1;
      if (riskB !== riskA) return riskB - riskA;
      return Number(a.room) - Number(b.room);
    });
  }, [sortBy, validatedRooms]);

  const activeRoom =
    effectiveRooms.find((r) => r.room === selectedRoomId) ?? effectiveRooms[0];
  const isValidated = Boolean(validatedRooms[activeRoom.room]);

  const alertLevel23Count = effectiveRooms.filter(
    (r) => r.status === 'attention' || r.status === 'surveiller'
  ).length;
  const offlineCount = effectiveRooms.filter(
    (r) => r.status === 'offline'
  ).length;
  const callCount = effectiveRooms.filter((r) => r.status === 'appel').length;

  const handleValidateRoom = (room: string) => {
    const now = new Date();
    const ts = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;
    setValidatedRooms((prev) => ({ ...prev, [room]: ts }));
  };

  return (
    <section
      id="dashboard"
      ref={sectionRef}
      aria-label="Aperçu du module tableau de bord infirmier"
      className="relative w-full py-28 sm:py-36 px-6 lg:px-14"
    >
      <div className="max-w-[1260px] mx-auto space-y-12">
        {/* Scroll-revealed editorial header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
        >
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-medium text-[#1D4ED8] tracking-wide">
              Poste de soins · Module additionnel intégré au DPI existant
            </p>
            <h2 className="text-[clamp(2.1rem,4.2vw,3.75rem)] font-semibold tracking-[-0.035em] leading-[1.05] text-[#0F172A] text-balance">
              Vigilance Chutes, directement dans leur logiciel habituel.
            </h2>
          </div>
          <p className="lg:col-span-5 text-base text-[#334155] leading-relaxed">
            Veillance s’ouvre comme un onglet natif dans le Dossier Patient Informatisé déjà installé sur les ordinateurs du service — zéro écran supplémentaire, tri instantané par niveau de risque et synchronisation en direct avec le Veillance Dock.
          </p>
        </motion.div>

        {/* Clean View Switcher: Hospital Station Photo vs Interactive Vigilance Chutes Module */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Mode d’aperçu du poste de soins"
            className="inline-flex items-center p-1 rounded-full bg-[#0F172A]/[0.06] border border-[#0F172A]/10"
          >
            <button
              type="button"
              role="tab"
              aria-selected={displayMode === 'station'}
              onClick={() => setDisplayMode('station')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                displayMode === 'station'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              En salle de soins (Module DPI)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={displayMode === 'interactive'}
              onClick={() => setDisplayMode('interactive')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                displayMode === 'interactive'
                  ? 'bg-[#0F172A] text-white shadow-sm'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Explorer Vigilance Chutes en direct
            </button>
          </div>

          <span className="font-mono text-xs text-[#64748B] tabular-nums">
            Connecteur HL7 / FHIR · 20 chambres · {callCount} appel ·{' '}
            {alertLevel23Count} niv. 2-3
          </span>
        </div>

        {/* Parallax Stage Container */}
        <motion.div
          ref={frameRef}
          style={{ y: frameY, scale: frameScale, opacity: frameOpacity }}
          className="rounded-[24px] bg-[#0B0E14] border border-[#0F172A]/14 shadow-[0_36px_100px_-30px_rgba(15,23,42,0.24)] overflow-hidden"
        >
          <AnimatePresence mode="wait">
            {displayMode === 'station' ? (
              <motion.div
                key="station-photo"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative aspect-[16/9] w-full bg-[#0A0D14] overflow-hidden"
              >
                <motion.img
                  style={{ scale: photoScale }}
                  src={ASSETS.nurseStationDashboardPhoto}
                  alt="Poste informatique en salle de soins affichant le module Vigilance Chutes intégré dans le Dossier Patient Informatisé, juste derrière le Veillance Dock de recharge à plat"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center will-change-transform"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#06080E]/86 via-[#06080E]/16 to-transparent"
                />
                <div className="absolute bottom-6 sm:bottom-8 inset-x-6 sm:inset-x-10 flex flex-col md:flex-row md:items-end justify-between gap-5 text-white">
                  <div className="space-y-1.5 max-w-2xl">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#93C5FD]">
                      Module additionnel DPI · Vue poste infirmier
                    </p>
                    <p className="text-sm sm:text-base font-medium text-white/95 leading-snug">
                      Le tableau de bord Vigilance Chutes s’intègre en onglet natif sur l’écran du poste de soins, juste au-dessus du Veillance Dock où reposent les bipeurs à plat.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setDisplayMode('interactive')}
                    className="inline-flex items-center gap-2 self-start md:self-auto px-5 py-2.5 rounded-full bg-white text-[#0F172A] text-xs font-semibold hover:bg-[#EFF6FF] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Explorer le tableau de bord</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="interactive-dpi"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className={dayMode ? 'bg-[#F8FAFC] text-[#0F172A]' : 'bg-[#0B0E14] text-white'}
              >
                {/* Existing Hospital DPI Host Chrome showing Veillance as an add-on tab */}
                <div className="px-5 sm:px-7 pt-3.5 bg-[#F1F5F9] text-[#0F172A] border-b border-[#0F172A]/12 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className="flex items-center gap-1.5 shrink-0"
                        aria-hidden="true"
                      >
                        <span className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1]" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#CBD5E1]" />
                      </div>
                      <div className="text-xs text-[#64748B] truncate">
                        <span className="font-bold text-[#0F172A] tracking-tight">
                          DPI
                        </span>
                        <span className="ml-1.5 font-medium text-[#334155]">
                          Dossier Patient Informatisé
                        </span>
                        <span className="mx-2 text-[#94A3B8]">/</span>
                        <span>Aile Gériatrie B</span>
                      </div>
                    </div>

                    <span className="text-xs text-[#64748B] font-mono tabular-nums">
                      C. Moreau (IDE) · Poste de soins 2e étage
                    </span>
                  </div>

                  {/* Host Suite Tabs with Vigilance Chutes Active */}
                  <div className="flex items-center gap-1 overflow-x-auto -mb-px">
                    {DPI_HOST_TABS.map((tab) => (
                      <div
                        key={tab.id}
                        className={`px-3.5 py-2 text-xs font-medium border-b-2 whitespace-nowrap ${
                          tab.active
                            ? dayMode
                              ? 'border-[#1D4ED8] text-[#0F172A] bg-[#F8FAFC] rounded-t-lg font-semibold'
                              : 'border-[#EF4444] text-white bg-[#0B0E14] rounded-t-lg font-semibold'
                            : 'border-transparent text-[#64748B]'
                        }`}
                      >
                        {tab.label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Vigilance Chutes Native App Header Bar */}
                <div
                  className={`px-5 sm:px-7 py-4 border-b space-y-3 ${
                    dayMode
                      ? 'border-[#0F172A]/10 bg-white'
                      : 'border-white/[0.08] bg-[#0F131B]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                          dayMode
                            ? 'bg-[#0F172A] text-white'
                            : 'bg-white text-[#0B0E14]'
                        }`}
                      >
                        <Activity className="w-4 h-4" />
                      </div>
                      <span className="font-semibold text-sm sm:text-base tracking-tight">
                        Vigilance Chutes
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md font-mono text-xs tabular-nums ${
                          dayMode
                            ? 'bg-[#F1F5F9] text-[#334155]'
                            : 'bg-white/[0.08] text-white/80'
                        }`}
                      >
                        15:22
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                      <span className="text-[#EF4444] font-semibold">
                        {alertLevel23Count}{' '}
                        <span
                          className={
                            dayMode
                              ? 'text-[#64748B] font-normal'
                              : 'text-white/55 font-normal'
                          }
                        >
                          niv. 2-3
                        </span>
                      </span>
                      <span
                        className={`px-2.5 py-1 rounded-full border ${
                          dayMode
                            ? 'border-[#0F172A]/12 text-[#334155]'
                            : 'border-white/15 text-white/85'
                        }`}
                      >
                        {offlineCount} hors ligne
                      </span>
                      <span className="font-semibold">
                        {callCount}{' '}
                        <span
                          className={
                            dayMode
                              ? 'text-[#64748B] font-normal'
                              : 'text-white/55 font-normal'
                          }
                        >
                          appel
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Toolbar matching the real Hackathon dashboard */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <div
                      className={`inline-flex items-center p-0.5 rounded-lg border ${
                        dayMode
                          ? 'bg-[#F1F5F9] border-[#0F172A]/10'
                          : 'bg-[#141923] border-white/10'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSortBy('risk')}
                        className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                          sortBy === 'risk'
                            ? dayMode
                              ? 'bg-white text-[#0F172A] shadow-xs'
                              : 'bg-white/12 text-white'
                            : dayMode
                              ? 'text-[#64748B]'
                              : 'text-white/55 hover:text-white'
                        }`}
                      >
                        Par %
                      </button>
                      <button
                        type="button"
                        onClick={() => setSortBy('room')}
                        className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                          sortBy === 'room'
                            ? dayMode
                              ? 'bg-white text-[#0F172A] shadow-xs'
                              : 'bg-white/12 text-white'
                            : dayMode
                              ? 'text-[#64748B]'
                              : 'text-white/55 hover:text-white'
                        }`}
                      >
                        Numéro
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedRoomId('203')}
                      className={`px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                        dayMode
                          ? 'border-[#0F172A]/12 text-[#334155] hover:bg-[#F1F5F9]'
                          : 'border-white/12 text-white/80 hover:bg-white/[0.06]'
                      }`}
                    >
                      Appareil 203
                    </button>

                    <button
                      type="button"
                      onClick={() => setDayMode((prev) => !prev)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-medium transition-colors ${
                        dayMode
                          ? 'border-[#0F172A]/12 text-[#334155] hover:bg-[#F1F5F9]'
                          : 'border-white/12 text-white/80 hover:bg-white/[0.06]'
                      }`}
                    >
                      {dayMode ? (
                        <>
                          <Moon className="w-3.5 h-3.5" />
                          Mode nuit
                        </>
                      ) : (
                        <>
                          <Sun className="w-3.5 h-3.5" />
                          Mode jour
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Main Split: 20-Room Vigilance Chutes Grid + Live Clinical Room Inspector */}
                <div className="grid grid-cols-1 xl:grid-cols-12">
                  {/* 5-Column Room Grid (8 cols) */}
                  <div className="xl:col-span-8 p-4 sm:p-6">
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                      {effectiveRooms.map((item) => {
                        const isSelected = item.room === activeRoom.room;
                        const riskBarWidth =
                          item.risk !== null ? Math.max(8, item.risk) : 0;

                        let tileStyle = dayMode
                          ? 'bg-white border-[#0F172A]/10 hover:border-[#0F172A]/25'
                          : 'bg-[#121620] border-white/[0.08] hover:border-white/25';
                        let riskColor = 'text-[#22C55E]';
                        let barColor = 'bg-[#22C55E]';

                        if (item.status === 'appel') {
                          tileStyle = dayMode
                            ? 'bg-[#FEF2F2] border-[#EF4444]/60'
                            : 'bg-[#2C1116] border-[#EF4444]/65';
                          riskColor = 'text-[#EF4444]';
                          barColor = 'bg-[#EF4444]';
                        } else if (item.status === 'attention') {
                          tileStyle = dayMode
                            ? 'bg-[#FFF7ED] border-[#F97316]/60'
                            : 'bg-[#291B0E] border-[#F97316]/60';
                          riskColor = 'text-[#F97316]';
                          barColor = 'bg-[#F97316]';
                        } else if (item.status === 'surveiller') {
                          tileStyle = dayMode
                            ? 'bg-[#FEFCE8] border-[#EAB308]/60'
                            : 'bg-[#25210E] border-[#EAB308]/55';
                          riskColor = 'text-[#EAB308]';
                          barColor = 'bg-[#EAB308]';
                        } else if (item.status === 'offline') {
                          tileStyle = dayMode
                            ? 'bg-[#F1F5F9] border-dashed border-[#94A3B8]/60'
                            : 'bg-[#0F131B] border-dashed border-white/20';
                          riskColor = dayMode
                            ? 'text-[#64748B]'
                            : 'text-white/45';
                          barColor = 'bg-transparent';
                        }

                        return (
                          <button
                            key={item.room}
                            type="button"
                            onClick={() => setSelectedRoomId(item.room)}
                            className={`text-left p-3 rounded-xl border transition-all flex flex-col justify-between min-h-[112px] ${tileStyle} ${
                              isSelected
                                ? dayMode
                                  ? 'ring-2 ring-[#1D4ED8] ring-offset-1'
                                  : 'ring-2 ring-white/80'
                                : ''
                            }`}
                          >
                            <div>
                              <div className="flex items-baseline justify-between gap-1">
                                <span
                                  className={`text-lg font-bold font-mono tabular-nums ${riskColor}`}
                                >
                                  {item.risk !== null ? (
                                    <>
                                      {item.risk}
                                      <span className="text-xs font-semibold">
                                        %
                                      </span>
                                    </>
                                  ) : (
                                    '—'
                                  )}
                                </span>
                                <span
                                  className={`text-sm font-bold font-mono tabular-nums ${
                                    dayMode ? 'text-[#0F172A]' : 'text-white'
                                  }`}
                                >
                                  {item.room}
                                </span>
                              </div>

                              <div
                                className={`mt-2 h-1 w-full rounded-full overflow-hidden ${
                                  dayMode ? 'bg-[#0F172A]/10' : 'bg-white/10'
                                }`}
                              >
                                <div
                                  className={`h-full rounded-full ${barColor}`}
                                  style={{ width: `${riskBarWidth}%` }}
                                />
                              </div>
                            </div>

                            <div className="mt-2.5 space-y-1">
                              {item.status === 'appel' ? (
                                <div className="flex items-center justify-between gap-1">
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EF4444] text-white text-[10px] font-semibold">
                                    <Bell className="w-2.5 h-2.5" />
                                    Appel
                                  </span>
                                  <span
                                    className={`text-[10px] font-mono tabular-nums ${
                                      dayMode
                                        ? 'text-[#64748B]'
                                        : 'text-white/60'
                                    }`}
                                  >
                                    {item.duration}
                                  </span>
                                </div>
                              ) : item.status === 'offline' ? (
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className={`inline-flex items-center gap-1 text-[10px] font-medium ${
                                      dayMode
                                        ? 'text-[#64748B]'
                                        : 'text-white/60'
                                    }`}
                                  >
                                    <WifiOff className="w-2.5 h-2.5" />
                                    Hors ligne
                                  </span>
                                  <span
                                    className={`text-[10px] font-mono tabular-nums ${
                                      dayMode
                                        ? 'text-[#64748B]'
                                        : 'text-white/50'
                                    }`}
                                  >
                                    {item.duration}
                                  </span>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between gap-1">
                                  <span
                                    className={`text-[10px] font-semibold ${riskColor}`}
                                  >
                                    • {item.badgeLabel}
                                  </span>
                                  {item.duration && (
                                    <span
                                      className={`text-[10px] font-mono tabular-nums ${
                                        dayMode
                                          ? 'text-[#64748B]'
                                          : 'text-white/55'
                                      }`}
                                    >
                                      {item.duration}
                                    </span>
                                  )}
                                </div>
                              )}

                              {item.status !== 'calme' && (
                                <p
                                  className={`text-[10px] leading-snug line-clamp-2 ${
                                    dayMode
                                      ? 'text-[#334155]'
                                      : 'text-white/85'
                                  }`}
                                >
                                  {item.eventText}
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Right Clinical Detail Drawer (4 cols) */}
                  <div
                    className={`xl:col-span-4 p-5 sm:p-6 border-t xl:border-t-0 xl:border-l flex flex-col justify-between gap-6 ${
                      dayMode
                        ? 'border-[#0F172A]/10 bg-white'
                        : 'border-white/[0.08] bg-[#0F131B]'
                    }`}
                  >
                    <div className="space-y-5">
                      <div className="flex items-start justify-between gap-3 pb-4 border-b border-current/10">
                        <div>
                          <div
                            className={`text-xs font-mono tabular-nums ${
                              dayMode ? 'text-[#64748B]' : 'text-white/55'
                            }`}
                          >
                            Chambre {activeRoom.room} · Indice{' '}
                            {activeRoom.risk !== null
                              ? `${activeRoom.risk} %`
                              : 'Hors ligne'}
                          </div>
                          <h3 className="mt-1 text-base font-semibold leading-snug">
                            {isValidated
                              ? 'Prise en charge validée'
                              : activeRoom.suggestedAction}
                          </h3>
                        </div>

                        {/* Synced Veillance Écho Readout */}
                        <div className="px-3 py-1.5 rounded-lg bg-[#070910] border border-white/12 text-white shrink-0">
                          <div className="text-[9px] font-mono text-white/50">
                            VEILLANCE ÉCHO
                          </div>
                          <div className="font-mono text-[11px] font-semibold tracking-wider tabular-nums">
                            {activeRoom.room} · {activeRoom.pagerCode}
                          </div>
                        </div>
                      </div>

                      {/* Abstract 60 GHz Activity Bars */}
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <Radio className="w-3.5 h-3.5 text-[#3B82F6]" />
                            Signal radar 60 GHz (zéro image)
                          </span>
                          <span
                            className={`font-mono ${
                              dayMode ? 'text-[#64748B]' : 'text-white/45'
                            }`}
                          >
                            08h — 15h
                          </span>
                        </div>

                        <div className="h-[72px] flex items-end gap-2 pt-1">
                          {activeRoom.hourlyActivity.map((val, i) => {
                            const barClass =
                              activeRoom.status === 'appel' && val >= 55
                                ? 'bg-[#EF4444]'
                                : activeRoom.status === 'attention' && val >= 44
                                  ? 'bg-[#F97316]'
                                  : activeRoom.status === 'surveiller' &&
                                      val >= 36
                                    ? 'bg-[#EAB308]'
                                    : dayMode
                                      ? 'bg-[#CBD5E1]'
                                      : 'bg-white/20';
                            return (
                              <div
                                key={HOURS_LABELS[i]}
                                className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                              >
                                <div
                                  className={`w-full rounded-t transition-all duration-300 ${barClass}`}
                                  style={{ height: `${Math.max(8, val)}%` }}
                                />
                                <span
                                  className={`font-mono text-[9px] tabular-nums ${
                                    dayMode ? 'text-[#94A3B8]' : 'text-white/40'
                                  }`}
                                >
                                  {HOURS_LABELS[i]}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Context Notes */}
                      <div
                        className={`pt-4 border-t space-y-2 text-xs leading-relaxed ${
                          dayMode
                            ? 'border-[#0F172A]/10 text-[#334155]'
                            : 'border-white/[0.08] text-white/80'
                        }`}
                      >
                        <p className="flex items-start gap-2">
                          <Volume2 className="w-3.5 h-3.5 text-[#3B82F6] shrink-0 mt-0.5" />
                          <span>{activeRoom.voiceOrTouchNote}</span>
                        </p>
                        <p
                          className={`pl-5 ${
                            dayMode ? 'text-[#64748B]' : 'text-white/55'
                          }`}
                        >
                          {activeRoom.radarSummary}
                        </p>
                      </div>
                    </div>

                    {/* Mandatory Human Validation */}
                    <div
                      className={`pt-4 border-t space-y-3 ${
                        dayMode ? 'border-[#0F172A]/10' : 'border-white/[0.08]'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-2 text-[11px] ${
                          dayMode ? 'text-[#64748B]' : 'text-white/55'
                        }`}
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#3B82F6] shrink-0" />
                        <span>Aucun diagnostic · Décision humaine consignée</span>
                      </div>

                      {isValidated ? (
                        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22C55E]">
                          <Check className="w-4 h-4" />
                          Validé à {validatedRooms[activeRoom.room]} · C. Moreau
                        </div>
                      ) : activeRoom.status === 'appel' ||
                        activeRoom.status === 'attention' ||
                        activeRoom.status === 'surveiller' ? (
                        <button
                          type="button"
                          onClick={() => handleValidateRoom(activeRoom.room)}
                          className={`w-full py-2.5 px-4 rounded-lg text-xs font-semibold transition-colors ${
                            dayMode
                              ? 'bg-[#0F172A] text-white hover:bg-[#1E293B]'
                              : 'bg-white text-[#0B0E14] hover:bg-white/90'
                          }`}
                        >
                          Valider le passage · Ch. {activeRoom.room}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* 3 Restrained DPI Integration Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12 pt-2">
          {[
            {
              index: '01 · Zéro double saisie',
              title: 'Natif dans le DPI existant',
              body: 'S’ouvre en onglet web sécurisé directement dans les suites hospitalières déjà déployées (HL7 / FHIR), sans écran supplémentaire.',
            },
            {
              index: '02 · Tri par niveau de risque',
              title: 'Priorisation immédiate',
              body: 'Les chambres sont classées automatiquement par pourcentage de risque (Appel, Attention, À surveiller, Calme) avec mode jour et mode nuit.',
            },
            {
              index: '03 · Continuité poche & bureau',
              title: 'Synchro Veillance Dock & Écho',
              body: 'Chaque acquittement au poste infirmier ou depuis le bipeur de poche se reflète instantanément sur le mur de surveillance.',
            },
          ].map((pillar) => (
            <div
              key={pillar.index}
              className="pt-5 border-t border-[#0F172A]/12 space-y-2"
            >
              <p className="font-mono text-xs text-[#1D4ED8]">{pillar.index}</p>
              <h3 className="text-base font-semibold text-[#0F172A]">
                {pillar.title}
              </h3>
              <p className="text-sm text-[#475569] leading-relaxed">
                {pillar.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
