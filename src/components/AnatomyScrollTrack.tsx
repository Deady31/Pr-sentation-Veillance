import { Expand, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ASSETS, HARDWARE_LAYERS } from '../data/content';
import { PIECE_FOCUS } from '../data/pieceFocus';
import { PIECE_CUTOUTS } from '../data/pieces.generated';

interface AnatomyScrollTrackProps {
  /** Global beat index from App (2 = opening, 3..9 = parts 1..7) */
  activeGlobalBeat: number;
  onJumpToBeat: (beatIndex: number) => void;
  registerBeatRef: (beatIndex: number, el: HTMLElement | null) => void;
}

export function AnatomyScrollTrack({
  activeGlobalBeat,
  onJumpToBeat,
  registerBeatRef,
}: AnatomyScrollTrackProps) {
  const [hasOpened, setHasOpened] = useState(false);
  const [isOpeningPlaying, setIsOpeningPlaying] = useState(false);
  const [overviewZoomOut, setOverviewZoomOut] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const openingVideoRef = useRef<HTMLVideoElement>(null);
  const floatingVideoRef = useRef<HTMLVideoElement>(null);
  const wasAboveTrackRef = useRef(true);

  const subStep = Math.max(0, Math.min(HARDWARE_LAYERS.length, activeGlobalBeat - 3));
  const isInsideAnatomy = activeGlobalBeat >= 3 && activeGlobalBeat <= 10;

  useEffect(() => {
    const vid = openingVideoRef.current;

    if (activeGlobalBeat < 3) {
      wasAboveTrackRef.current = true;
      setHasOpened(false);
      setIsOpeningPlaying(false);
      if (vid) {
        vid.pause();
        try {
          vid.currentTime = 0;
        } catch {
          // Ignore before metadata loads
        }
      }
      return;
    }

    if (activeGlobalBeat === 3 && wasAboveTrackRef.current) {
      wasAboveTrackRef.current = false;
      setOverviewZoomOut(false);
      if (vid) {
        setIsOpeningPlaying(true);
        setHasOpened(false);
        try {
          vid.currentTime = 0;
        } catch {
          // Ignore
        }
        vid.play().catch(() => {
          setIsOpeningPlaying(false);
          setHasOpened(true);
        });
      }
    } else if (activeGlobalBeat >= 4) {
      wasAboveTrackRef.current = false;
      if (isOpeningPlaying) setIsOpeningPlaying(false);
      if (!hasOpened) setHasOpened(true);
      if (vid) vid.pause();
    }
  }, [activeGlobalBeat, hasOpened, isOpeningPlaying]);

  const showFloatingVideo = hasOpened && !isOpeningPlaying;

  useEffect(() => {
    const floatVid = floatingVideoRef.current;
    if (!floatVid) return;
    if (showFloatingVideo) {
      floatVid.play().catch(() => {});
    } else {
      floatVid.pause();
    }
  }, [showFloatingVideo]);

  useEffect(() => {
    if (openingVideoRef.current) openingVideoRef.current.muted = isMuted;
    if (floatingVideoRef.current) floatingVideoRef.current.muted = isMuted;
  }, [isMuted]);

  const handleReplayOpening = () => {
    const vid = openingVideoRef.current;
    if (!vid) return;
    setOverviewZoomOut(false);
    setHasOpened(false);
    setIsOpeningPlaying(true);
    try {
      vid.currentTime = 0;
    } catch {
      // Ignore
    }
    vid.play().catch(() => {
      setIsOpeningPlaying(false);
      setHasOpened(true);
    });
  };

  const reduceMotion = useReducedMotion();
  const activeLayer = subStep >= 1 ? HARDWARE_LAYERS[subStep - 1] : null;
  // Mode pièce : image éclatée figée + la pièce sélectionnée se détache et flotte.
  const inPieceMode = showFloatingVideo && activeLayer !== null;
  const focus = activeLayer ? PIECE_FOCUS[activeLayer.id] : null;
  const zoomFactor = inPieceMode && focus && !overviewZoomOut ? focus.zoom : 1;
  const clampPan = (pan: number) => {
    const max = (zoomFactor - 1) * 50;
    return Math.max(-max, Math.min(max, pan));
  };
  const panXPercent = focus && zoomFactor > 1 ? clampPan((50 - focus.x) * zoomFactor) : 0;
  const panYPercent = focus && zoomFactor > 1 ? clampPan((50 - focus.y) * zoomFactor) : 0;
  const cutouts = activeLayer ? PIECE_CUTOUTS[activeLayer.id] ?? [] : [];

  return (
    <section
      id="anatomie"
      aria-label="Décomposition pièce par pièce"
      className="relative w-full"
    >
      {/* Sticky full-viewport 100vw x 100vh cinema stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        <div
          className="relative w-full max-w-[1480px] aspect-[16/9] max-h-[88vh] mix-blend-lighten"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 92% 90% at 50% 50%, black 70%, transparent 100%)',
            maskImage:
              'radial-gradient(ellipse 92% 90% at 50% 50%, black 70%, transparent 100%)',
          }}
        >
          {/* LAYER A: 1080p Veo Mechanical Opening Animation */}
          <motion.div
            initial={false}
            animate={{ opacity: showFloatingVideo ? 0 : 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 pointer-events-none"
          >
            <video
              ref={openingVideoRef}
              src={ASSETS.videoExploding}
              poster={ASSETS.studioExploded}
              muted={isMuted}
              playsInline
              preload="auto"
              onEnded={() => {
                setIsOpeningPlaying(false);
                setHasOpened(true);
              }}
              className="w-full h-full object-cover"
            />
          </motion.div>

          {/* LAYER B: Live 1080p Floating Components Video + Dynamic Camera Zoom */}
          <motion.div
            initial={false}
            animate={{
              opacity: showFloatingVideo ? 1 : 0,
              scale: zoomFactor,
              x: `${panXPercent}%`,
              y: `${panYPercent}%`,
            }}
            transition={{ duration: 0.88, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 will-change-transform"
            style={{ transformOrigin: '50% 50%' }}
          >
            {/* Vue d'ensemble : vidéo des composants en apesanteur */}
            <motion.video
              ref={floatingVideoRef}
              src={ASSETS.videoComponentsFloating}
              poster={ASSETS.studioExploded}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              preload="auto"
              initial={false}
              animate={{ opacity: inPieceMode ? 0 : 1 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Mode pièce : image éclatée figée, le reste s'efface, la pièce choisie flotte */}
            <motion.div
              initial={false}
              animate={{ opacity: inPieceMode ? 1 : 0 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 pointer-events-none"
            >
              <motion.img
                src={ASSETS.explodedStill}
                alt=""
                initial={false}
                animate={{
                  filter: inPieceMode
                    ? 'brightness(0.3) saturate(0.7)'
                    : 'brightness(1) saturate(1)',
                }}
                transition={{ duration: 0.6 }}
                className="absolute inset-0 w-full h-full object-cover"
              />

              <AnimatePresence>
                {inPieceMode && activeLayer?.id === 'halo' && (
                  <motion.div
                    key="halo-glow"
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={
                      reduceMotion
                        ? { opacity: 0.9, scale: 1 }
                        : { opacity: [0.55, 1, 0.55], scale: [0.9, 1.15, 0.9] }
                    }
                    exit={{ opacity: 0 }}
                    transition={
                      reduceMotion
                        ? { duration: 0.3 }
                        : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="absolute rounded-full"
                    style={{
                      left: '21.6%',
                      top: '43.5%',
                      width: '9%',
                      aspectRatio: '1',
                      x: '-50%',
                      y: '-50%',
                      background:
                        'radial-gradient(circle, rgba(255,214,150,0.85) 0%, rgba(255,190,110,0.35) 35%, transparent 70%)',
                    }}
                  />
                )}
              </AnimatePresence>

              <AnimatePresence>
                {inPieceMode && cutouts.length > 0 && (
                  <motion.div
                    key={activeLayer?.id}
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.25 } }}
                    animate={reduceMotion ? { y: 0 } : { y: [0, -6, 0] }}
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="absolute inset-0"
                  >
                    {cutouts.map((c) => (
                      <motion.img
                        key={c.src}
                        src={c.src}
                        alt=""
                        initial={{ y: 0, scale: 1 }}
                        animate={activeLayer?.id === 'halo' ? { y: 0, scale: 1 } : { y: -16, scale: 1.025 }}
                        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute"
                        style={{
                          left: `${c.left}%`,
                          top: `${c.top}%`,
                          width: `${c.width}%`,
                          height: `${c.height}%`,
                          filter:
                            'drop-shadow(0 28px 26px rgba(0,0,0,0.75)) drop-shadow(0 0 18px rgba(255,255,255,0.12))',
                        }}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>

            {/* Minimalist markers locked onto each part */}
            {showFloatingVideo &&
              HARDWARE_LAYERS.map((layer, idx) => {
                const beatIdx = 4 + idx;
                const isCurrent = activeLayer?.id === layer.id;
                const mx = inPieceMode ? PIECE_FOCUS[layer.id].x : layer.markerX;
                const my = inPieceMode ? PIECE_FOCUS[layer.id].y : layer.markerY;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => {
                      setOverviewZoomOut(false);
                      onJumpToBeat(beatIdx);
                    }}
                    aria-label={`${layer.index} · ${layer.title}`}
                    style={{
                      left: `${mx}%`,
                      top: `${my}%`,
                      transform: `translate(-50%, -50%) scale(${1 / zoomFactor})`,
                    }}
                    className={`absolute rounded-full font-mono text-[10px] flex items-center justify-center transition-all duration-300 border ${
                      isCurrent
                        ? 'w-9 h-9 bg-white text-[#07080A] border-white shadow-[0_0_32px_rgba(255,255,255,0.65)] z-20'
                        : 'w-5 h-5 bg-[#07080A]/65 text-white/75 border-white/35 hover:border-white hover:scale-110 z-10'
                    }`}
                  >
                    {layer.index}
                  </button>
                );
              })}
          </motion.div>
        </div>

        {/* Measured bottom vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#07080A] via-[#07080A]/65 to-transparent"
        />

        {/* Whisper-quiet floating typography */}
        <div className="pointer-events-none absolute bottom-10 inset-x-6 lg:inset-x-12 max-w-[1320px] mx-auto flex items-end justify-between gap-8">
          <div className="max-w-md pointer-events-auto">
            <AnimatePresence mode="wait">
              {activeLayer === null ? (
                <motion.div
                  key="opening-caption"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-2"
                >
                  <p className="font-mono text-[11px] text-white/45 tracking-wider">
                    ANATOMIE · 07 PIÈCES
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white text-balance">
                    Sept pièces dédiées. Aucune caméra.
                  </h2>
                  <p className="text-sm text-white/60 leading-relaxed">
                    Continuez à défiler pour inspecter chaque composant un par un.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={activeLayer.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-2"
                >
                  <p className="font-mono text-[11px] text-white/50 tabular-nums">
                    {activeLayer.index} / 0{HARDWARE_LAYERS.length} · {activeLayer.subtitle}
                  </p>
                  <h2 className="text-2xl sm:text-[32px] font-semibold tracking-tight leading-[1.12] text-white text-balance">
                    {activeLayer.title}
                  </h2>
                  <p className="text-sm text-white/70 leading-relaxed tracking-[0.01em]">
                    {activeLayer.description}
                  </p>
                  <p className="text-xs text-[#93C5FD] pt-0.5">
                    {activeLayer.safeguard}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="pointer-events-auto hidden sm:flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={handleReplayOpening}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/75 hover:text-white transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Rejouer
            </button>
            {activeLayer !== null && (
              <button
                type="button"
                onClick={() => setOverviewZoomOut((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/75 hover:text-white transition-colors whitespace-nowrap"
              >
                <Expand className="w-3.5 h-3.5" />
                {overviewZoomOut ? 'Zoom' : 'Vue globale'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
              className="p-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white/75 hover:text-white transition-colors"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Minimalist right-edge vertical part index */}
        <aside
          aria-label="Index des pièces"
          className={`hidden lg:flex flex-col items-end gap-2.5 fixed right-7 top-1/2 -translate-y-1/2 z-30 transition-opacity duration-300 ${
            isInsideAnatomy ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          {HARDWARE_LAYERS.map((layer, idx) => {
            const beatIdx = 4 + idx;
            const active = activeLayer?.id === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => {
                  setOverviewZoomOut(false);
                  onJumpToBeat(beatIdx);
                }}
                className="group flex items-center gap-3 py-0.5 text-right"
              >
                <span
                  className={`text-[11px] transition-opacity duration-200 whitespace-nowrap ${
                    active
                      ? 'text-white opacity-100 font-medium'
                      : 'text-white/50 opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {layer.shortName}
                </span>
                <span
                  className={`h-[2px] rounded-full transition-all duration-300 ${
                    active ? 'w-7 bg-white' : 'w-3 bg-white/25 group-hover:bg-white/60'
                  }`}
                />
              </button>
            );
          })}
        </aside>
      </div>

      {/* Scroll-height beat markers behind the sticky stage */}
      <div className="relative -mt-[100vh] pointer-events-none" aria-hidden="true">
        {Array.from({ length: 1 + HARDWARE_LAYERS.length }).map((_, idx) => (
          <div
            key={idx}
            ref={(el) => registerBeatRef(3 + idx, el)}
            className="h-screen w-full"
          />
        ))}
      </div>
    </section>
  );
}
