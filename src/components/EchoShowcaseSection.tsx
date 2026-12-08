import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import { ASSETS, ECHO_HARDWARE_STACK } from '../data/content';

interface EchoShowcaseSectionProps {
  sectionRef: (el: HTMLElement | null) => void;
  onLaunchDemo: () => void;
}

export function EchoShowcaseSection({
  sectionRef,
  onLaunchDemo,
}: EchoShowcaseSectionProps) {
  const [echoMode, setEchoMode] = useState<'hopital' | 'domicile'>('hopital');
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });

  const videoScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.03, 0.96]);
  const textY = useTransform(scrollYProgress, [0, 0.5, 1], [36, 0, -24]);

  const handleReplay = () => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
    v.play().catch(() => {});
  };

  return (
    <section
      id="echo"
      ref={sectionRef}
      aria-label="Veillance Écho — Bipeur magnétique détachable"
      className="relative w-full bg-[#06070A] text-white overflow-hidden"
    >
      {/* Subtle overhead ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-[960px] h-[540px]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 20%, rgba(59,130,246,0.16) 0%, rgba(148,163,184,0.05) 44%, transparent 74%)',
        }}
      />

      <div
        ref={stageRef}
        className="relative z-10 max-w-[1280px] mx-auto py-28 sm:py-36 px-6 lg:px-14 space-y-20"
      >
        {/* Scroll-parallax Keynote Intro (ZERO prices here!) */}
        <motion.div style={{ y: textY }} className="max-w-3xl space-y-5">
          <p className="font-mono text-xs text-[#93C5FD] tracking-wide">
            Accessoire magnétique synchronisé
          </p>
          <h2 className="text-[clamp(2.4rem,5vw,4.75rem)] font-semibold tracking-[-0.04em] leading-[1.02] text-white text-balance">
            Veillance Écho.
            <br />
            <span className="text-white/50">
              Aimanté au mur. Prêt dans la poche.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-white/68 max-w-2xl leading-relaxed">
            Rechargé en continu sur la tranche droite du boîtier mural, il se décroche d’un geste naturel pour prévenir discrètement l’infirmier en tournée ou le proche aidant — sans smartphone à sortir.
          </p>
        </motion.div>

        {/* Full-Width Exploding Veillance Écho 1080p Studio Video */}
        <motion.div
          style={{ scale: videoScale }}
          className="relative w-full aspect-[16/9] max-h-[76vh] rounded-[24px] overflow-hidden bg-[#040508] border border-white/[0.08] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.85)]"
        >
          <video
            ref={videoRef}
            src={ASSETS.videoEchoExploding}
            poster={ASSETS.bipeurOled}
            autoPlay
            loop
            muted={isMuted}
            playsInline
            preload="auto"
            className="w-full h-full object-cover"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#040508] via-[#040508]/45 to-transparent"
          />

          <div className="absolute bottom-5 inset-x-6 flex items-end justify-between gap-4">
            <div className="space-y-1">
              <p className="font-mono text-[11px] text-[#93C5FD]">
                Décomposition matérielle · 06 couches dédiées
              </p>
              <p className="text-sm sm:text-base font-medium text-white/90">
                Coque PHA, OLED monochrome 0,96", radio Sub-GHz, vibreur haptique, LiPo 400 mAh et rail magnétique.
              </p>
            </div>

            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white/85 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Rejouer
              </button>
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/85 transition-colors"
              >
                {isMuted ? (
                  <VolumeX className="w-3.5 h-3.5" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Hospital vs Home Adaptive OLED Preview + Key Specs (No Price) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center pt-4">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white/[0.07] border border-white/[0.1]">
              <button
                type="button"
                onClick={() => setEchoMode('hopital')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  echoMode === 'hopital'
                    ? 'bg-white text-[#06070A]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                En hôpital / EHPAD
              </button>
              <button
                type="button"
                onClick={() => setEchoMode('domicile')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                  echoMode === 'domicile'
                    ? 'bg-white text-[#06070A]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                À domicile
              </button>
            </div>

            <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white text-balance">
              {echoMode === 'hopital'
                ? 'Un seul bipeur universel par soignant pour toute une aile.'
                : 'Un lien calme dans la poche du proche aidant.'}
            </h3>
            <p className="text-sm sm:text-base text-white/65 leading-relaxed">
              {echoMode === 'hopital'
                ? 'Plutôt que d’accumuler un bip par chambre, Veillance Écho affiche instantanément le numéro de chambre et la nature du besoin sur son écran OLED haute lisibilité nocturne.'
                : 'Dès qu’un lever hésitant ou un appel est détecté, le proche reçoit une vibration discrète et lit immédiatement la pièce et le motif sans dépendre d’une application mobile.'}
            </p>
          </div>

          <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-between gap-6 p-6 sm:p-8 rounded-[22px] bg-white/[0.04] border border-white/[0.09]">
            <div className="space-y-4">
              <p className="font-mono text-[11px] text-white/50">
                APERÇU ÉCRAN OLED 0,96"
              </p>
              <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                <div>
                  <div className="font-mono text-lg font-semibold text-white tabular-nums">
                    72 h
                  </div>
                  <div className="text-xs text-white/55">Autonomie active</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold text-white tabular-nums">
                    IP65
                  </div>
                  <div className="text-xs text-white/55">Étanche &amp; lavable</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold text-white tabular-nums">
                    Sub-GHz
                  </div>
                  <div className="text-xs text-white/55">Liaison directe</div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold text-white tabular-nums">
                    Aimanté
                  </div>
                  <div className="text-xs text-white/55">Charge Pogo-Pin</div>
                </div>
              </div>
            </div>

            <div className="shrink-0 w-[132px] h-[72px] rounded-2xl bg-black border border-white/25 flex flex-col items-center justify-center px-3 shadow-[0_0_32px_rgba(147,197,253,0.2)]">
              <span className="font-mono text-lg font-bold tracking-wider text-white tabular-nums leading-none">
                {echoMode === 'hopital' ? 'CH. 204' : 'CHAMBRE'}
              </span>
              <span className="mt-1.5 font-mono text-[10px] tracking-[0.16em] text-[#93C5FD] leading-none">
                {echoMode === 'hopital' ? 'VERTIGES' : 'APPEL AIDE'}
              </span>
            </div>
          </div>
        </div>

        {/* Collective Flat Charging Dock in the Nurse Station */}
        <div className="pt-12 border-t border-white/[0.1] space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
          >
            <div className="lg:col-span-7 space-y-3">
              <p className="font-mono text-xs text-[#93C5FD]">
                Veillance Dock · En salle d’infirmières
              </p>
              <h3 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.08] text-white text-balance">
                Posés à plat au poste de soins. Toujours prêts pour la relève.
              </h3>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-white/65 leading-relaxed">
              Reprenant le même rail magnétique latéral que le boîtier mural, la station collective recharge jusqu’à 6 bipeurs Veillance Écho à plat en salle de soins, écrans OLED lisibles d’un coup d’œil.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full aspect-[16/9] max-h-[70vh] rounded-[24px] overflow-hidden border border-white/[0.1] shadow-[0_36px_100px_-30px_rgba(0,0,0,0.8)]"
          >
            <img
              src={ASSETS.echoDockNurseStation}
              alt="Station de recharge collective à plat Veillance Dock posée au poste d’infirmières avec cinq bipeurs Veillance Écho en charge et un emplacement magnétique libre"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#06070A]/80 via-[#06070A]/25 to-transparent"
            />
            <div className="absolute bottom-5 inset-x-6 flex flex-wrap items-center justify-between gap-3 text-xs text-white/85">
              <span className="font-medium">
                6 baies magnétiques Pogo-Pin · Charge rapide à plat en salle de soins
              </span>
              <span className="font-mono text-white/60">
                100 % · PRÊT · CH. 204
              </span>
            </div>
          </motion.div>
        </div>

        {/* 6-Layer Engineering Specs — Progressive Scroll Reveal */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-8 pt-8 border-t border-white/[0.1]">
          {ECHO_HARDWARE_STACK.map((item, idx) => (
            <motion.div
              key={item.index}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: false, amount: 0.3 }}
              transition={{
                duration: 0.55,
                delay: idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="pt-4 border-t border-white/[0.1] space-y-2"
            >
              <div className="flex items-baseline gap-2.5">
                <span className="font-mono text-xs text-[#93C5FD] tabular-nums">
                  {item.index}
                </span>
                <h4 className="text-sm font-semibold text-white">{item.name}</h4>
              </div>
              <p className="text-xs text-white/62 leading-relaxed">{item.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
