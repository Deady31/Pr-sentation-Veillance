import { ArrowUpRight, Check, Minus, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { ASSETS } from '../data/content';

interface EcosystemShopSectionProps {
  sectionRef: (el: HTMLElement | null) => void;
  onLaunchDemo: () => void;
  onOpenBusinessPlan: () => void;
  onOpenGuide: () => void;
}

const PACK_PRICE = 500;
const ECHO_UNIT_PRICE = 50;

export function EcosystemShopSection({
  sectionRef,
  onLaunchDemo,
  onOpenBusinessPlan,
  onOpenGuide,
}: EcosystemShopSectionProps) {
  const [echoCount, setEchoCount] = useState(1);
  const [contactEmail, setContactEmail] = useState('');
  const [contactOrg, setContactOrg] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [orderConfirmed, setOrderConfirmed] = useState(false);

  const totalPrice = PACK_PRICE + echoCount * ECHO_UNIT_PRICE;

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = contactEmail.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Veuillez renseigner une adresse e-mail valide.');
      return;
    }
    setFormError(null);
    setOrderConfirmed(true);
  };

  return (
    <section
      id="offre"
      ref={sectionRef}
      aria-label="Lancement et tarification Veillance"
      className="relative w-full pt-28 sm:pt-36 pb-14 px-6 lg:px-14 border-t border-[#0F172A]/10"
    >
      <div className="max-w-[1220px] mx-auto space-y-20">
        {/* Keynote Finale Reveal — ONLY place where pricing appears */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto space-y-5"
        >
          <p className="text-xs font-medium text-[#1D4ED8] tracking-wide">
            Disponible en pré-série pilote
          </p>
          <h2 className="text-[clamp(2.4rem,5vw,4.5rem)] font-semibold tracking-[-0.04em] leading-[1.03] text-[#0F172A] text-balance">
            Accessible. Transparent. Prêt à déployer.
          </h2>
          <p className="text-base sm:text-lg text-[#475569] leading-relaxed">
            Un seul pack mural complet à <strong className="text-[#0F172A] font-semibold">500 €</strong>, accompagné de bipeurs magnétiques <strong className="text-[#0F172A] font-semibold">Veillance Écho à 50 €</strong> l’unité selon la taille de votre équipe ou de votre foyer.
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={onOpenBusinessPlan}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors whitespace-nowrap"
            >
              Business Plan &amp; Google Slides
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Fluid Two-Column Startup Configurator */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start pt-6"
        >
          {/* Left 7 cols: Accurate studio photo with docked stylus + spec summary */}
          <div className="lg:col-span-7 space-y-7">
            <div className="overflow-hidden rounded-[24px] bg-[#06070A] aspect-[16/10] shadow-[0_32px_80px_-28px_rgba(15,23,42,0.3)]">
              <img
                src={ASSETS.studioWithEcho}
                alt="Boîtier Veillance et son bipeur magnétique Veillance Écho aimanté sur le côté droit"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="pt-4 border-t border-[#0F172A]/12 space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-base font-semibold text-[#0F172A]">
                    Pack Veillance
                  </h3>
                  <span className="font-mono text-base font-semibold text-[#0F172A] tabular-nums">
                    500 €
                  </span>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Boîtier mural radar 60 GHz sans caméra, coque PHA biodégradable, écran tactile inclusif et voix préventive IA.
                </p>
              </div>

              <div className="pt-4 border-t border-[#0F172A]/12 space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-base font-semibold text-[#0F172A]">
                    Veillance Écho
                  </h3>
                  <span className="font-mono text-base font-semibold text-[#0F172A] tabular-nums">
                    50 € / unité
                  </span>
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Bipeur OLED monochrome 0,96" aimanté sur la tranche droite, mode silencieux nuit et étanchéité IP65.
                </p>
              </div>
            </div>
          </div>

          {/* Right 5 cols: Minimalist Hairline Reservation Panel */}
          <div className="lg:col-span-5 space-y-7">
            <div className="space-y-5 pb-6 border-b border-[#0F172A]/12">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">
                    Pack Veillance (Boîtier mural)
                  </div>
                  <div className="text-xs text-[#64748B]">
                    Inclus par défaut · Pose encastrée sans fil apparent
                  </div>
                </div>
                <span className="font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                  500 €
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 pt-5 border-t border-[#0F172A]/10">
                <div>
                  <div className="text-sm font-semibold text-[#0F172A]">
                    Bipeur Veillance Écho
                  </div>
                  <div className="text-xs text-[#64748B]">
                    50 € / unité · Appairé d’usine
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEchoCount((c) => Math.max(0, c - 1));
                      setOrderConfirmed(false);
                    }}
                    aria-label="Retirer un bipeur Veillance Écho"
                    className="w-8 h-8 rounded-full border border-[#0F172A]/20 flex items-center justify-center text-[#0F172A] hover:bg-[#0F172A] hover:text-white transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono text-sm font-semibold text-[#0F172A] tabular-nums">
                    {echoCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEchoCount((c) => Math.min(12, c + 1));
                      setOrderConfirmed(false);
                    }}
                    aria-label="Ajouter un bipeur Veillance Écho"
                    className="w-8 h-8 rounded-full border border-[#0F172A]/20 flex items-center justify-center text-[#0F172A] hover:bg-[#0F172A] hover:text-white transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-xs text-[#64748B]">Estimation configuration</div>
                <div className="text-xs text-[#475569] mt-0.5">
                  1× Pack Veillance
                  {echoCount > 0 ? ` + ${echoCount}× Veillance Écho` : ''}
                </div>
              </div>
              <div className="text-3xl font-semibold tracking-tight font-mono tabular-nums text-[#0F172A]">
                {totalPrice} €
              </div>
            </div>

            {orderConfirmed ? (
              <div className="py-5 border-t border-[#0F172A]/12 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
                  <Check className="w-4 h-4" />
                  Demande pilote enregistrée
                </div>
                <p className="text-xs text-[#475569] leading-relaxed">
                  Récapitulatif préparé pour <strong>{contactEmail}</strong> : 1× Pack Veillance
                  {echoCount > 0 ? ` et ${echoCount}× Veillance Écho` : ''} ({totalPrice} €).
                </p>
                <button
                  type="button"
                  onClick={() => setOrderConfirmed(false)}
                  className="text-xs font-medium text-[#1D4ED8] hover:underline"
                >
                  Modifier ma demande
                </button>
              </div>
            ) : (
              <form onSubmit={handleOrderSubmit} className="space-y-3">
                <input
                  type="text"
                  value={contactOrg}
                  onChange={(e) => setContactOrg(e.target.value)}
                  placeholder="Établissement (CHU, EHPAD) ou particulier"
                  aria-label="Établissement ou particulier"
                  className="w-full px-4 py-3 rounded-xl bg-white/85 border border-[#0F172A]/14 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:outline-none"
                />
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    if (formError) setFormError(null);
                  }}
                  placeholder="Votre adresse e-mail"
                  aria-label="Adresse e-mail"
                  className="w-full px-4 py-3 rounded-xl bg-white/85 border border-[#0F172A]/14 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#1D4ED8] focus:outline-none"
                />
                {formError && <p className="text-xs text-red-600">{formError}</p>}
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-full bg-[#0F172A] text-white text-sm font-semibold hover:bg-[#1E293B] transition-colors whitespace-nowrap"
                >
                  Rejoindre la pré-série · {totalPrice} €
                </button>
              </form>
            )}
          </div>
        </motion.div>

        {/* Quiet Footer */}
        <footer className="pt-12 border-t border-[#0F172A]/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#64748B]">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[#0F172A]">Veillance</span>
            <span aria-hidden="true">·</span>
            <span>Prévention non intrusive des chutes · Sans caméra · Validation humaine</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onOpenGuide}
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap"
            >
              Raccourcis scène
            </button>
            <button
              type="button"
              onClick={onOpenBusinessPlan}
              className="hover:text-[#0F172A] transition-colors whitespace-nowrap"
            >
              Investisseurs &amp; Slides
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
