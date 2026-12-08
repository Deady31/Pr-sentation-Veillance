import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import { ASSETS } from '../data/content';

const INTRO_LETTERS = 'Veillance'.split('');
const INTRO_DURATION_MS = 4350;

interface LaunchIntroSequenceProps {
  visible: boolean;
  onComplete: () => void;
}

export function LaunchIntroSequence({
  visible,
  onComplete,
}: LaunchIntroSequenceProps) {
  useEffect(() => {
    if (!visible) return;

    const timer = window.setTimeout(() => {
      onComplete();
    }, INTRO_DURATION_MS);

    const handleSkipKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onComplete();
      }
    };

    window.addEventListener('keydown', handleSkipKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleSkipKey);
    };
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="veillance-keynote-intro"
          initial={{ y: '0%', opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.92, ease: [0.76, 0, 0.24, 1] },
          }}
          aria-label="Séquence d’ouverture Veillance"
          className="fixed inset-0 z-[100] bg-[#04060A] text-white overflow-hidden flex flex-col items-center justify-center px-6 select-none"
        >
          {/* Deep volumetric ambient radial glow */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.45 }}
            animate={{ opacity: [0, 0.85, 0.65], scale: [0.45, 1.15, 1.05] }}
            transition={{ duration: 3.4, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,960px)] h-[540px] rounded-full"
            style={{
              background:
                'radial-gradient(ellipse, rgba(245,158,11,0.16) 0%, rgba(59,130,246,0.14) 36%, rgba(4,6,10,0) 72%)',
            }}
          />

          {/* Subtle 60 GHz Radar Ripples emanating from center */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            {[0, 1, 2].map((ring) => (
              <motion.div
                key={ring}
                initial={{ scale: 0.22, opacity: 0 }}
                animate={{
                  scale: [0.22, 2.3 + ring * 0.45],
                  opacity: [0, 0.36, 0],
                }}
                transition={{
                  duration: 2.3,
                  delay: 0.22 + ring * 0.32,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute w-44 h-44 rounded-full border border-[#93C5FD]/35"
              />
            ))}
          </div>

          {/* Center Monumental Stack */}
          <div className="relative z-10 flex flex-col items-center text-center max-w-4xl w-full">
            {/* Phase 1: Warm 2700K Amber LED Halo Drawing Itself */}
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: [0.6, 1.08, 1], opacity: 1 }}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-14 h-14 flex items-center justify-center mb-7"
            >
              <motion.div
                aria-hidden="true"
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: [0, 0.9, 0.55], scale: [0.5, 1.45, 1.15] }}
                transition={{ duration: 1.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(253,230,138,0.65) 0%, rgba(245,158,11,0.22) 48%, transparent 72%)',
                }}
              />
              <svg
                viewBox="0 0 48 48"
                className="w-10 h-10 -rotate-90"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="haloGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FEF3C7" />
                    <stop offset="100%" stopColor="#F59E0B" />
                  </linearGradient>
                </defs>
                <motion.circle
                  cx="24"
                  cy="24"
                  r="17"
                  fill="none"
                  stroke="url(#haloGrad)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.2 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </motion.div>

            {/* Phase 2: Horizon Light Beam */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: [0, 1, 0.22], opacity: [0, 0.95, 0.45] }}
              transition={{
                duration: 1.65,
                delay: 0.45,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="w-64 h-[1px] bg-gradient-to-r from-transparent via-[#93C5FD] to-transparent mb-6 origin-center"
            />

            {/* Phase 2: Masked Monumental "Veillance" Letter-by-Letter Reveal */}
            <motion.div
              initial={{ letterSpacing: '0.18em' }}
              animate={{ letterSpacing: '-0.045em' }}
              transition={{ duration: 1.65, delay: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-baseline justify-center overflow-hidden pb-2 text-[clamp(3.4rem,10vw,7.8rem)] font-semibold leading-[0.95] text-white"
              style={{ perspective: 900 }}
            >
              {INTRO_LETTERS.map((char, idx) => (
                <motion.span
                  key={`${char}-${idx}`}
                  initial={{
                    y: '120%',
                    opacity: 0,
                    rotateX: 40,
                    filter: 'blur(12px)',
                  }}
                  animate={{
                    y: '0%',
                    opacity: 1,
                    rotateX: 0,
                    filter: 'blur(0px)',
                  }}
                  transition={{
                    duration: 1.05,
                    delay: 0.68 + idx * 0.052,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-block will-change-transform"
                >
                  {char}
                </motion.span>
              ))}
            </motion.div>

            {/* Editorial Whisper Subtitle */}
            <motion.p
              initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 0.78, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.95, delay: 1.38, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 text-xs sm:text-sm font-mono uppercase tracking-[0.22em] text-white/75"
            >
              Prévention des chutes · Radar 60 GHz · Zéro caméra
            </motion.p>

            {/* Phase 3: Studio Hardware Silhouette Emergence with Specular Sweep */}
            <motion.div
              initial={{ opacity: 0, y: 36, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1.02 }}
              transition={{ duration: 1.45, delay: 1.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative mt-9 w-full max-w-[560px] aspect-[16/9] rounded-[22px] overflow-hidden border border-white/10 shadow-[0_32px_90px_-20px_rgba(0,0,0,0.9)]"
            >
              <img
                src={ASSETS.studioWithEcho}
                alt="Boîtier Veillance et stylet Veillance Écho"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              {/* Specular light sweep across product */}
              <motion.div
                aria-hidden="true"
                initial={{ x: '-130%' }}
                animate={{ x: '230%' }}
                transition={{ duration: 1.5, delay: 2.1, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/22 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04060A]/70 via-transparent to-[#04060A]/25"
              />
            </motion.div>
          </div>

          {/* Discreet Stage Skip Control */}
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            onClick={onComplete}
            className="absolute bottom-7 right-7 px-3.5 py-1.5 rounded-full border border-white/15 bg-white/[0.05] text-[11px] font-mono text-white/65 hover:text-white hover:border-white/35 transition-colors"
          >
            Passer · Esc
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
