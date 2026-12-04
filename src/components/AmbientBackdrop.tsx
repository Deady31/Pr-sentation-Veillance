import { motion } from 'motion/react';

/**
 * Unified atmospheric obsidian backdrop shared across the entire site:
 * - Slow-drifting architectural midnight-sapphire & pearl ambient light wells
 * - Subtle concentric non-camera radar arc motif
 * - Ultra-fine organic film grain texture to prevent dark-surface banding on projectors
 */
export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#07080A]"
    >
      {/* Slow drifting upper-left midnight sapphire ambient light well */}
      <motion.div
        animate={{
          x: ['-4%', '5%', '-4%'],
          y: ['-3%', '4%', '-3%'],
          scale: [1, 1.08, 1],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -top-[22%] -left-[14%] w-[68vw] h-[68vw] max-w-[960px] max-h-[960px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.11) 0%, rgba(30, 58, 138, 0.045) 42%, transparent 72%)',
        }}
      />

      {/* Slow drifting lower-right warm silver-pearl counter-light */}
      <motion.div
        animate={{
          x: ['4%', '-5%', '4%'],
          y: ['3%', '-4%', '3%'],
          scale: [1.04, 0.96, 1.04],
        }}
        transition={{
          duration: 26,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute -bottom-[26%] -right-[14%] w-[64vw] h-[64vw] max-w-[900px] max-h-[900px] rounded-full will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(226, 232, 240, 0.065) 0%, rgba(148, 163, 184, 0.025) 44%, transparent 72%)',
        }}
      />

      {/* Subtle architectural concentric wave arcs echoing non-camera radar depth */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.045]"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <circle cx="720" cy="450" r="240" stroke="white" strokeWidth="0.75" />
        <circle cx="720" cy="450" r="420" stroke="white" strokeWidth="0.6" strokeDasharray="3 8" />
        <circle cx="720" cy="450" r="620" stroke="white" strokeWidth="0.5" />
      </svg>

      {/* Ultra-fine film grain overlay for velvety projector rendering */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.032] mix-blend-overlay">
        <filter id="veillance-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.78"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#veillance-grain)" />
      </svg>
    </div>
  );
}
