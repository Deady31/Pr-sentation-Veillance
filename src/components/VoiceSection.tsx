import { Volume2, Square } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { VOICE_LINES } from '../data/content';

const BAR_COUNT = 28;

/** Barres animées : décor sonore, sans lien avec une image ni une silhouette. */
export function SoundWave({
  active = true,
  className = '',
  tone = 'dark',
}: {
  active?: boolean;
  className?: string;
  tone?: 'dark' | 'light';
}) {
  const reduce = useReducedMotion();
  const color = tone === 'light' ? 'bg-white' : 'bg-[#1D4ED8]';
  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-[3px] h-10 ${className}`}
    >
      {Array.from({ length: BAR_COUNT }).map((_, i) => {
        const base = 18 + ((i * 37) % 55);
        const peak = Math.min(100, base + 25 + ((i * 13) % 30));
        return (
          <motion.span
            key={i}
            className={`w-[3px] rounded-full ${color} ${active ? 'opacity-90' : 'opacity-35'}`}
            initial={false}
            animate={
              active && !reduce
                ? { height: [`${base}%`, `${peak}%`, `${base}%`] }
                : { height: `${base}%` }
            }
            transition={{
              duration: 1.1 + (i % 5) * 0.18,
              repeat: active && !reduce ? Infinity : 0,
              ease: 'easeInOut',
              delay: (i % 7) * 0.06,
            }}
          />
        );
      })}
    </div>
  );
}

export function VoiceSection() {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const supported = useRef(
    typeof window !== 'undefined' && 'speechSynthesis' in window
  );

  useEffect(() => {
    return () => {
      if (supported.current) window.speechSynthesis.cancel();
    };
  }, []);

  const toggle = (id: string, text: string) => {
    if (!supported.current) return;
    if (playingId === id) {
      window.speechSynthesis.cancel();
      setPlayingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    u.rate = 0.88;
    u.pitch = 0.95;
    u.onend = () => setPlayingId((cur) => (cur === id ? null : cur));
    u.onerror = () => setPlayingId((cur) => (cur === id ? null : cur));
    setPlayingId(id);
    window.speechSynthesis.speak(u);
  };

  return (
    <section
      id="voix"
      aria-labelledby="voice-title"
      className="relative min-h-screen w-full px-6 lg:px-12 py-24 flex items-center"
    >
      <div className="w-full max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        <div className="lg:col-span-6 space-y-7">
          <p className="font-mono text-[11px] text-[#0B1220]/60">LA VOIX</p>
          <h2
            id="voice-title"
            className="text-[clamp(2.25rem,5vw,4.25rem)] font-semibold tracking-[-0.035em] leading-[1.03] text-[#0B1220] text-balance"
          >
            Une voix, pas une alarme.
          </h2>
          <p className="text-base text-[#0B1220]/70 leading-relaxed max-w-lg">
            Quand un patient se lève, une voix calme lui parle pendant que l’équipe est prévenue.
            Il n’est pas retenu : il est accompagné jusqu’à ce que quelqu’un arrive.
          </p>

          <ul className="space-y-4 max-w-lg">
            {[
              ['Parle doucement', 'Deux haut-parleurs calibrés pour la voix, sans sonnerie stressante.'],
              ['N’écoute pas', 'Le micro est coupé physiquement par défaut et s’active seulement à la demande.'],
              ['Se lit aussi', 'Chaque message s’affiche en texte à l’écran, pour les patients malentendants.'],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-4">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 rounded-full bg-[#1D4ED8] shrink-0" />
                <p className="text-sm text-[#0B1220]/70 leading-relaxed">
                  <strong className="font-semibold text-[#0B1220]">{t}.</strong> {d}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-[32px] bg-[#07080A] text-[#FFFFFF] p-6 sm:p-8 space-y-6 shadow-[0_30px_80px_-30px_rgba(11,18,32,0.45)]">
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-[11px] text-[#FFFFFF]/55">
                CE QUE LE PATIENT ENTEND
              </p>
              <span className="font-mono text-[11px] text-[#FFFFFF]/45 whitespace-nowrap">
                {playingId ? 'EN COURS' : 'AU REPOS'}
              </span>
            </div>

            <SoundWave tone="light" active={playingId !== null} className="w-full justify-between h-14" />

            <ul className="divide-y divide-[#FFFFFF]/10">
              {VOICE_LINES.map((line) => {
                const isPlaying = playingId === line.id;
                return (
                  <li key={line.id} className="py-4 first:pt-0 last:pb-0 flex items-start gap-4">
                    <button
                      type="button"
                      onClick={() => toggle(line.id, line.text)}
                      disabled={!supported.current}
                      aria-label={isPlaying ? 'Arrêter la lecture' : `Écouter : ${line.moment}`}
                      className="mt-0.5 h-9 w-9 shrink-0 rounded-full bg-[#FFFFFF] text-[#07080A] flex items-center justify-center hover:bg-[#FFFFFF]/90 disabled:opacity-40 transition-colors"
                    >
                      {isPlaying ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                    <div className="min-w-0 space-y-1">
                      <p className="text-[11px] font-mono text-[#FFFFFF]/50">{line.moment}</p>
                      <p className="text-sm sm:text-base text-[#FFFFFF]/90 leading-relaxed">
                        « {line.text} »
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="text-[11px] text-[#FFFFFF]/45 leading-relaxed">
              {supported.current
                ? 'Voix de synthèse de ton navigateur, pour la démonstration. Phrases à valider avec les équipes soignantes.'
                : 'La lecture audio n’est pas disponible dans ce navigateur. Phrases à valider avec les équipes soignantes.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
