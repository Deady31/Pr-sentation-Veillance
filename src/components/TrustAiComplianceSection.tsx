import {
  BrainCircuit,
  Check,
  Cpu,
  FileCheck2,
  Lock,
  Radio,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';

interface TrustAiComplianceSectionProps {
  sectionRef: (el: HTMLElement | null) => void;
}

type ComplianceTabId = 'ia' | 'rgpd' | 'ai-act';

interface CompliancePillar {
  id: ComplianceTabId;
  navLabel: string;
  eyebrow: string;
  title: string;
  lead: string;
  points: {
    index: string;
    heading: string;
    detail: string;
  }[];
  guarantee: string;
}

const PILLARS: CompliancePillar[] = [
  {
    id: 'ia',
    navLabel: 'Apport de l’IA',
    eyebrow: 'Intelligence embarquée · Utile et explicable',
    title: 'L’IA qui comprend le contexte — et supprime les fausses alertes.',
    lead: 'Dans Veillance, l’intelligence artificielle n’est ni un gadget ni une boîte noire : elle transforme des signaux radar abstraits et une conversation courte en une information calme, immédiatement exploitable par le soignant.',
    points: [
      {
        index: '01',
        heading: 'Analyse radar 60 GHz en temps réel',
        detail:
          'Distingue localement un lever nocturne, une hésitation prolongée au bord du lit, l’entrée d’un fauteuil roulant ou le déplacement d’un lit — à partir de simples vecteurs de distance, sans aucune image.',
      },
      {
        index: '02',
        heading: 'Dialogue vocal préventif & qualification',
        detail:
          'Pose une question bienveillante (« Allez-vous bien ? »), relance si le patient exprime une gêne et attribue un niveau d’attention clair (Aucun, Vigilance, Prioritaire) ainsi qu’un motif court sur Veillance Écho.',
      },
      {
        index: '03',
        heading: 'Réduction de la fatigue aux alarmes',
        detail:
          'Croise les habitudes de mouvement et le ressenti exprimé pour éviter d’alerter l’équipe sur un lever calme et fluide, tout en priorisant les vraies situations de fragilité.',
      },
    ],
    guarantee:
      'Ce que notre IA ne fait jamais : aucun diagnostic médical, aucune prédiction clinique certaine, aucune décision automatique sans soignant.',
  },
  {
    id: 'rgpd',
    navLabel: 'RGPD & Intimité',
    eyebrow: 'Privacy by Design · Conformité RGPD',
    title: 'La protection des données commence dans le matériel.',
    lead: 'Plutôt que de promettre de flouter des vidéos dans le cloud, nous avons éliminé la caméra dès la conception. Aucune donnée intime superflue n’est jamais collectée.',
    points: [
      {
        index: '01',
        heading: 'Minimisation radicale (Art. 5 RGPD)',
        detail:
          'Zéro capteur optique, zéro image, zéro silhouette identifiable. Le microphone MEMS est physiquement séparé et coupé par défaut en dehors des échanges vocaux consentis.',
      },
      {
        index: '02',
        heading: 'Calcul 100 % local en chambre (Edge)',
        detail:
          'Les signaux radar bruts restent traités localement sur le boîtier mural et ne sont jamais conservés. Aucune donnée patient ne sert à entraîner des modèles externes.',
      },
      {
        index: '03',
        heading: 'Souveraineté, traçabilité & hébergement HDS',
        detail:
          'Pour le déploiement en établissement, les journaux de transmissions sont chiffrés, hébergés en Europe dans le respect des exigences HDS, avec durées de conservation limitées et droit d’information clair.',
      },
    ],
    guarantee:
      'Information transparente affichée en chambre, consentement respecté et contrôle complet par le DPO de l’établissement.',
  },
  {
    id: 'ai-act',
    navLabel: 'EU AI Act',
    eyebrow: 'Règlement européen sur l’IA · Confiance clinique',
    title: 'Aligné dès aujourd’hui sur les exigences de l’AI Act.',
    lead: 'La santé exige une rigueur irréprochable. Veillance intègre nativement transparence, explicabilité et supervision humaine obligatoire — les trois piliers du règlement européen.',
    points: [
      {
        index: '01',
        heading: 'Supervision humaine obligatoire (Art. 14)',
        detail:
          'Architecture strictement Human-in-the-Loop : chaque signal au poste infirmier nécessite la relecture, l’appréciation clinique et la validation explicite d’un professionnel de santé.',
      },
      {
        index: '02',
        heading: 'Transparence & explicabilité (Art. 50)',
        detail:
          'Le patient sait toujours qu’il échange avec l’assistant vocal Veillance. Le soignant consulte systématiquement les faits observables (levers, durée d’hésitation, mots du patient) sans score opaque.',
      },
      {
        index: '03',
        heading: 'Gouvernance, journalisation & hors-DM clair',
        detail:
          'Documentation technique, journalisation complète des validations soignantes, évaluation continue de la robustesse et positionnement réglementaire limpide d’aide à la prévention non intrusive.',
      },
    ],
    guarantee:
      'Trajectoire réglementaire documentée dès la pré-série pour faciliter l’audit des CHU, EHPAD et comités d’éthique.',
  },
];

const ARCHITECTURE_STEPS = [
  {
    icon: Radio,
    step: '01 · En chambre',
    title: 'Radar 60 GHz & voix locale',
    caption: 'Zéro caméra · Micro coupé hors échange',
  },
  {
    icon: Cpu,
    step: '02 · Traitement local',
    title: 'Edge AI embarquée',
    caption: 'Signaux bruts détruits instantanément',
  },
  {
    icon: Lock,
    step: '03 · Flux minimisé',
    title: 'Motif utile uniquement',
    caption: 'Chiffré · Zéro image · Zéro entraînement tiers',
  },
  {
    icon: UserCheck,
    step: '04 · Poste soins',
    title: 'Validation humaine',
    caption: 'Décision 100 % soignante tracée',
  },
] as const;

export function TrustAiComplianceSection({
  sectionRef,
}: TrustAiComplianceSectionProps) {
  const [activeTab, setActiveTab] = useState<ComplianceTabId>('ia');
  const current = PILLARS.find((p) => p.id === activeTab) ?? PILLARS[0];

  return (
    <section
      id="confiance"
      ref={sectionRef}
      aria-label="Intelligence artificielle responsable, RGPD et EU AI Act"
      className="relative w-full bg-[#06070A] text-white py-28 sm:py-36 px-6 lg:px-14 overflow-hidden"
    >
      {/* Subtle architectural cobalt spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-1/4 w-[760px] h-[460px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 20%, rgba(37,99,235,0.16) 0%, rgba(148,163,184,0.04) 48%, transparent 74%)',
        }}
      />

      <div className="relative z-10 max-w-[1260px] mx-auto space-y-20">
        {/* Editorial Intro */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end"
        >
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-xs text-[#93C5FD] tracking-wide">
              IA responsable · RGPD · EU AI Act
            </p>
            <h2 className="text-[clamp(2.2rem,4.4vw,4rem)] font-semibold tracking-[-0.035em] leading-[1.04] text-white text-balance">
              Une IA au service du soin. Conçue pour la confiance juridique et humaine.
            </h2>
          </div>
          <p className="lg:col-span-5 text-base text-white/68 leading-relaxed">
            En milieu hospitalier comme à domicile, la technologie n’est adoptée que si elle respecte l’intimité absolue du patient et le cadre réglementaire européen.
          </p>
        </motion.div>

        {/* Interactive 3-Pillar Selector (Apport IA / RGPD / AI Act) */}
        <div className="space-y-12">
          <div
            role="tablist"
            aria-label="Piliers IA et conformité"
            className="flex flex-wrap items-center gap-2 border-b border-white/[0.12] pb-5"
          >
            {PILLARS.map((pillar) => {
              const active = pillar.id === activeTab;
              const Icon =
                pillar.id === 'ia'
                  ? BrainCircuit
                  : pillar.id === 'rgpd'
                    ? ShieldCheck
                    : Scale;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(pillar.id)}
                  className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#06070A]'
                      : 'bg-white/[0.06] text-white/75 hover:bg-white/[0.12] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {pillar.navLabel}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-12"
            >
              <div className="max-w-3xl space-y-3">
                <p className="font-mono text-xs text-[#93C5FD]">{current.eyebrow}</p>
                <h3 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-white text-balance">
                  {current.title}
                </h3>
                <p className="text-sm sm:text-base text-white/68 leading-relaxed">
                  {current.lead}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
                {current.points.map((pt) => (
                  <div
                    key={pt.index}
                    className="pt-5 border-t border-white/[0.14] space-y-2.5"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs text-[#93C5FD] tabular-nums">
                        {pt.index}
                      </span>
                      <h4 className="text-base font-semibold text-white">
                        {pt.heading}
                      </h4>
                    </div>
                    <p className="text-sm text-white/65 leading-relaxed">
                      {pt.detail}
                    </p>
                  </div>
                ))}
              </div>

              {/* Clean bottom safeguard line */}
              <div className="pt-6 border-t border-white/[0.1] flex items-start gap-3 text-sm text-white/85">
                <FileCheck2 className="w-4 h-4 text-[#93C5FD] shrink-0 mt-0.5" />
                <span>{current.guarantee}</span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Privacy-by-Design Architectural Pipeline */}
        <div className="pt-12 border-t border-white/[0.12] space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h3 className="text-lg sm:text-xl font-semibold text-white">
              Parcours de la donnée : de la chambre au soignant, sans jamais filmer.
            </h3>
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-medium whitespace-nowrap">
              <Check className="w-3.5 h-3.5" />
              Conformité native RGPD &amp; AI Act
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {ARCHITECTURE_STEPS.map((item, idx) => {
              const StepIcon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.3 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="p-5 rounded-2xl bg-white/[0.04] border border-white/[0.09] space-y-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#93C5FD]">{item.step}</span>
                    <StepIcon className="w-4 h-4 text-white/70" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-sm font-semibold text-white">
                      {item.title}
                    </h4>
                    <p className="text-xs text-white/60 leading-relaxed">
                      {item.caption}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
