import { Expand, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ASSETS, HARDWARE_LAYERS } from '../data/content';

interface AnatomyScrollTrackProps {
  /** Global beat index from App (3 = opening explosion, 4..12 = 9 mapped components) */
  activeGlobalBeat: number;
  onJumpToBeat: (beatIndex: number) => void;
  registerBeatRef: (beatIndex: number, el: HTMLElement | null) => void;
}

const ANATOMY_START_BEAT = 3;
const ANATOMY_END_BEAT = ANATOMY_START_BEAT + HARDWARE_LAYERS.length; // 12

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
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

  const videoRef = useRef<HTMLVideoElement>(null);
  const wasAboveTrackRef = useRef(true);

  const subStep = Math.max(
    0,
    Math.min(HARDWARE_LAYERS.length, activeGlobalBeat - ANATOMY_START_BEAT)
  );
  const isInsideAnatomy =
    activeGlobalBeat >= ANATOMY_START_BEAT && activeGlobalBeat <= ANATOMY_END_BEAT;

  // Seek to the crisp settled exploded frame whenever jumping directly to a component step
  const seekToExplodedFrame = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.pause();
    const settledTime =
      Number.isFinite(vid.duration) && vid.duration > 1.2
        ? Math.max(4.6, vid.duration - 0.35)
        : 6.2;
    try {
      vid.currentTime = settledTime;
    } catch {
      // Ignore if metadata not loaded yet
    }
  };

  useEffect(() => {
    const vid = videoRef.current;

    if (activeGlobalBeat < ANATOMY_START_BEAT) {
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

    // Beat 3: Play the new 1080p explosion animation from assembled -> all 9 separated parts
    if (activeGlobalBeat === ANATOMY_START_BEAT && wasAboveTrackRef.current) {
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
          seekToExplodedFrame();
        });
      }
      return;
    }

    // Beats 4..12: Immediately ensure video is settled on the crisp exploded 9-part frame
    if (activeGlobalBeat > ANATOMY_START_BEAT) {
      wasAboveTrackRef.current = false;
      if (isOpeningPlaying) setIsOpeningPlaying(false);
      if (!hasOpened) setHasOpened(true);
      if (vid && (!vid.paused || vid.currentTime < 4.2)) {
        seekToExplodedFrame();
      }
    }
  }, [activeGlobalBeat, hasOpened, isOpeningPlaying]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = isMuted;
  }, [isMuted]);

  const handleReplayOpening = () => {
    const vid = videoRef.current;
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
      seekToExplodedFrame();
    });
  };

  const activeLayer = subStep >= 1 ? HARDWARE_LAYERS[subStep - 1] : null;
  const showHotspots = hasOpened && !isOpeningPlaying;
  const shouldZoomOnPart = showHotspots && activeLayer !== null && !overviewZoomOut;
  const zoomFactor = shouldZoomOnPart && activeLayer ? activeLayer.zoom : 1;

  // Center the active component gracefully into the golden optical spot above the bottom caption
  const panXPercent =
    shouldZoomOnPart && activeLayer
      ? clamp(53 - 50 - (activeLayer.markerX - 50) * zoomFactor, -45, 45)
      : 0;
  const panYPercent =
    shouldZoomOnPart && activeLayer
      ? clamp(44 - 50 - (activeLayer.markerY - 50) * zoomFactor, -36, 36)
      : 0;

  return (
    <section
      id="anatomie"
      aria-label="Décomposition pièce par pièce"
      className="relative w-full bg-[#040508]"
    >
      {/* Full-bleed edge-to-edge sticky 100vw x 100vh obsidian Apple keynote stage */}
      <div className="sticky top-0 h-screen w-full overflow-hidden bg-[#040508]">
        {/* Unified 1080p Exploded Video + Precision Component Camera Zoom */}
        <motion.div
          initial={false}
          animate={{
            scale: zoomFactor,
            x: `${panXPercent}%`,
            y: `${panYPercent}%`,
          }}
          transition={{ duration: 0.82, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0 will-change-transform"
          style={{ transformOrigin: '50% 50%' }}
        >
          <video
            ref={videoRef}
            src={ASSETS.videoExploding}
            poster={ASSETS.studioWithEcho}
            muted={isMuted}
            playsInline
            preload="auto"
            onLoadedMetadata={() => {
              if (activeGlobalBeat > ANATOMY_START_BEAT) {
                seekToExplodedFrame();
              }
            }}
            onEnded={() => {
              setIsOpeningPlaying(false);
              setHasOpened(true);
              seekToExplodedFrame();
            }}
            className="w-full h-full object-cover"
          />

          {/* Interactive numbered pins mapped onto all 9 separated hardware components */}
          {showHotspots &&
            HARDWARE_LAYERS.map((layer, idx) => {
              const beatIdx = ANATOMY_START_BEAT + 1 + idx;
              const isCurrent = activeLayer?.id === layer.id;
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
                    left: `${layer.markerX}%`,
                    top: `${layer.markerY}%`,
                    transform: `translate(-50%, -50%) scale(${1 / zoomFactor})`,
                  }}
                  className={`absolute rounded-full font-mono text-[10px] font-semibold flex items-center justify-center transition-all duration-300 border ${
                    isCurrent
                      ? 'w-9 h-9 bg-white text-[#040508] border-white shadow-[0_0_32px_rgba(255,255,255,0.75)] z-20'
                      : 'w-6 h-6 bg-[#040508]/75 text-white/85 border-white/40 hover:border-white hover:scale-110 z-10'
                  }`}
                >
                  {layer.index}
                </button>
              );
            })}
        </motion.div>

        {/* Measured bottom scrim for crisp typography contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#040508] via-[#040508]/72 to-transparent"
        />

        {/* Floating Keynote Caption directly on the obsidian stage */}
        <div className="pointer-events-none absolute bottom-10 inset-x-6 sm:inset-x-14 flex items-end justify-between gap-8 max-w-[1360px] mx-auto">
          <div className="max-w-lg pointer-events-auto">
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
                  <p className="font-mono text-xs text-[#93C5FD]">
                    Anatomie complète · 09 composants mappés
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-white text-balance">
                    Chaque pièce a une raison d’être. Aucune caméra.
                  </h2>
                  <p className="text-sm text-white/68 leading-relaxed">
                    Appuyez sur Flèche du bas (↓) ou faites défiler pour zoomer sur chacun des 9 composants un par un.
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key={activeLayer.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-2"
                >
                  <p className="font-mono text-xs text-white/55 tabular-nums">
                    {activeLayer.index} / 0{HARDWARE_LAYERS.length} · {activeLayer.subtitle}
                  </p>
                  <h2 className="text-3xl sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.1] text-white text-balance">
                    {activeLayer.title}
                  </h2>
                  <p className="text-sm sm:text-base text-white/78 leading-relaxed">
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
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.09] hover:bg-white/[0.18] text-white/85 hover:text-white transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Rejouer l’éclatement
            </button>
            {activeLayer !== null && (
              <button
                type="button"
                onClick={() => setOverviewZoomOut((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/[0.09] hover:bg-white/[0.18] text-white/85 hover:text-white transition-colors whitespace-nowrap"
              >
                <Expand className="w-3.5 h-3.5" />
                {overviewZoomOut ? 'Zoom pièce' : 'Vue globale'}
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? 'Activer le son' : 'Couper le son'}
              className="p-2 rounded-full bg-white/[0.09] hover:bg-white/[0.18] text-white/85 hover:text-white transition-colors"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Right-edge vertical component index (01..09) */}
        <aside
          aria-label="Index des 9 composants"
          className={`hidden lg:flex flex-col items-end gap-2.5 absolute right-8 top-1/2 -translate-y-1/2 z-30 transition-opacity duration-300 ${
            isInsideAnatomy ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
          }`}
        >
          {HARDWARE_LAYERS.map((layer, idx) => {
            const beatIdx = ANATOMY_START_BEAT + 1 + idx;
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
                  className={`text-xs transition-opacity duration-200 whitespace-nowrap ${
                    active
                      ? 'text-white opacity-100 font-medium'
                      : 'text-white/55 opacity-0 group-hover:opacity-100'
                  }`}
                >
                  {layer.index} · {layer.shortName}
                </span>
                <span
                  className={`h-[2px] rounded-full transition-all duration-300 ${
                    active ? 'w-8 bg-white' : 'w-3 bg-white/30 group-hover:bg-white/65'
                  }`}
                />
              </button>
            );
          })}
        </aside>
      </div>

      {/* Scroll-height beat markers behind the sticky stage: Beat 3 (opening) + Beats 4..12 (9 parts) */}
      <div className="relative -mt-[100vh] pointer-events-none" aria-hidden="true">
        {Array.from({ length: 1 + HARDWARE_LAYERS.length }).map((_, idx) => (
          <div
            key={idx}
            ref={(el) => registerBeatRef(ANATOMY_START_BEAT + idx, el)}
            className="h-screen w-full"
          />
        ))}
      </div>
    </section>
  );
}
