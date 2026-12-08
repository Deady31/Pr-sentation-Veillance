import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Loader2,
  LogOut,
  Presentation,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { BUSINESS_PLAN_META, BUSINESS_PLAN_SLIDES } from '../data/businessPlan';
import { ASSETS } from '../data/content';
import {
  getGoogleAccessToken,
  initGoogleAuth,
  signInWithGoogleSlides,
  signOutGoogle,
} from '../services/googleAuth';
import {
  createVeillanceGoogleSlidesDeck,
  type CreatedDeckResult,
} from '../services/googleSlidesDeck';

function GoogleSignInButton({
  onClick,
  disabled,
  loading,
}: {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="gsi-material-button inline-flex items-center justify-center gap-3 px-4 py-2.5 rounded-full bg-white border border-[#747775]/40 text-[#1F1F1F] text-sm font-medium shadow-sm hover:bg-[#F8FAFD] hover:shadow transition-all disabled:opacity-60 whitespace-nowrap"
    >
      <span className="w-[18px] h-[18px] shrink-0 block" aria-hidden="true">
        <svg viewBox="0 0 48 48" className="block w-full h-full">
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      </span>
      <span>
        {loading ? 'Connexion à Google…' : 'Se connecter avec Google'}
      </span>
    </button>
  );
}

export function BusinessPlanView() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [deckTitle, setDeckTitle] = useState<string>(BUSINESS_PLAN_META.deckTitle);
  const [user, setUser] = useState<User | null>(null);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [createdDeck, setCreatedDeck] = useState<CreatedDeckResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = initGoogleAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
      }
    );
    return unsubscribe;
  }, []);

  const handleSignIn = async () => {
    setErrorMsg(null);
    setIsLoggingIn(true);
    try {
      const result = await signInWithGoogleSlides();
      setUser(result.user);
      setNeedsAuth(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Connexion Google interrompue. Réessayez.';
      setErrorMsg(message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOutGoogle();
    setUser(null);
    setNeedsAuth(true);
    setErrorMsg(null);
  };

  const handleConfirmCreateDeck = async () => {
    const token = getGoogleAccessToken();
    if (!token) {
      setShowConfirmModal(false);
      setNeedsAuth(true);
      setErrorMsg('Session Google expirée : reconnectez-vous pour créer la présentation.');
      return;
    }

    setShowConfirmModal(false);
    setErrorMsg(null);
    setIsCreating(true);
    try {
      const result = await createVeillanceGoogleSlidesDeck(token, deckTitle);
      setCreatedDeck(result);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Impossible de créer la présentation Google Slides.';
      setErrorMsg(message);
    } finally {
      setIsCreating(false);
    }
  };

  const slide = BUSINESS_PLAN_SLIDES[activeIdx];
  const isCover = activeIdx === 0;

  return (
    <div className="relative min-h-screen text-[#12142E] pt-24 pb-20 px-6 lg:px-12">
      <div className="max-w-[1320px] mx-auto space-y-8">
        {/* Header & Google Slides Export Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#12142E]/[0.12]">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] text-[#12142E]/60">
              VEILLANCE · BUSINESS PLAN &amp; MISE EN PRODUCTION
            </p>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#12142E]">
              Dossier investisseurs (10 slides).
            </h1>
            <p className="text-sm text-[#12142E]/70 max-w-2xl">
              Boîtier mural 499 € + bipeur OLED 49 €, coûts industriels réels, besoin d’amorçage 280 k€ et export direct dans Google Slides.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {needsAuth ? (
              <GoogleSignInButton onClick={handleSignIn} loading={isLoggingIn} />
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(true)}
                  disabled={isCreating}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#12142E] text-white text-sm font-semibold hover:bg-[#1E224A] transition-colors disabled:opacity-60 whitespace-nowrap shadow-[0_12px_30px_-12px_rgba(18,20,46,0.45)]"
                >
                  {isCreating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Presentation className="w-4 h-4" />
                  )}
                  {isCreating
                    ? 'Génération Google Slides…'
                    : 'Générer le Google Slides'}
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  title={user?.email ?? 'Déconnexion'}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/80 border border-[#12142E]/12 text-xs font-medium text-[#12142E]/75 hover:text-[#12142E] hover:bg-white transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{user?.email?.split('@')[0] ?? 'Google'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Creation success or error notice */}
        {createdDeck && (
          <div className="rounded-[20px] bg-white/88 backdrop-blur-xl border border-emerald-600/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shrink-0">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold text-[#12142E]">
                  Présentation créée dans votre Google Slides ({createdDeck.slideCount} diapositives)
                </div>
                <div className="text-xs text-[#12142E]/65 mt-0.5">
                  {createdDeck.title}
                </div>
              </div>
            </div>

            <a
              href={createdDeck.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#12142E] text-white text-xs font-semibold hover:bg-[#1E224A] transition-colors whitespace-nowrap shrink-0"
            >
              Ouvrir dans Google Slides
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-[18px] bg-red-50/90 border border-red-200 px-4 py-3 text-xs text-red-800 flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              aria-label="Fermer l’erreur"
              className="p-1 rounded-full hover:bg-red-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* New MVP Hardware Visual Duo */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <figure className="rounded-[24px] overflow-hidden bg-white/80 backdrop-blur-xl border border-[#12142E]/[0.1] shadow-[0_20px_60px_-24px_rgba(18,20,46,0.14)]">
            <div className="aspect-[16/9] overflow-hidden bg-[#ECECE8]">
              <img
                src={ASSETS.veillanceWithPager}
                alt="Boîtier mural Veillance avec son bipeur détachable magnétique clipsé sur la tranche droite"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="px-5 py-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#12142E]">
                  Boîtier Veillance + Dock magnétique
                </div>
                <div className="text-xs text-[#12142E]/60">
                  Radar 60 GHz sans caméra · Alim encastrée · COGS ~138 €
                </div>
              </div>
              <span className="font-mono text-sm font-semibold text-[#12142E] whitespace-nowrap">
                499 €
              </span>
            </figcaption>
          </figure>

          <figure className="rounded-[24px] overflow-hidden bg-white/80 backdrop-blur-xl border border-[#12142E]/[0.1] shadow-[0_20px_60px_-24px_rgba(18,20,46,0.14)]">
            <div className="aspect-[16/9] overflow-hidden bg-[#ECECE8]">
              <img
                src={ASSETS.bipeurOled}
                alt="Bipeur détachable Veillance avec écran OLED monochrome affichant CH. 204 LEVER"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <figcaption className="px-5 py-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#12142E]">
                  Bipeur OLED détachable (Hôpital &amp; Domicile)
                </div>
                <div className="text-xs text-[#12142E]/60">
                  OLED 0,96" · Vibreur nuit · IP65 · COGS ~11 €
                </div>
              </div>
              <span className="font-mono text-sm font-semibold text-[#12142E] whitespace-nowrap">
                49 €
              </span>
            </figcaption>
          </figure>
        </div>

        {/* Interactive 10-Slide Deck Previewer */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Slide List Sidebar (4 cols) */}
          <div className="xl:col-span-4 rounded-[24px] bg-white/80 backdrop-blur-xl border border-[#12142E]/[0.1] shadow-[0_20px_60px_-24px_rgba(18,20,46,0.14)] p-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="deck-title-input"
                className="block font-mono text-[11px] text-[#12142E]/55"
              >
                TITRE DU GOOGLE SLIDES
              </label>
              <input
                id="deck-title-input"
                type="text"
                value={deckTitle}
                onChange={(e) => setDeckTitle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white/90 border border-[#12142E]/15 text-xs font-medium text-[#12142E] focus:border-[#12142E]/50 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              {BUSINESS_PLAN_SLIDES.map((item, idx) => {
                const active = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs transition-colors flex items-baseline gap-2.5 ${
                      active
                        ? 'bg-[#12142E] text-white font-semibold'
                        : 'text-[#12142E]/75 hover:bg-[#12142E]/[0.05]'
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        active ? 'text-white/70' : 'text-[#12142E]/45'
                      }`}
                    >
                      {item.number}
                    </span>
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 16:9 Live Slide Stage (8 cols) */}
          <div className="xl:col-span-8 space-y-4">
            <div
              className={`rounded-[26px] border p-7 sm:p-10 min-h-[460px] flex flex-col justify-between gap-6 shadow-[0_28px_80px_-24px_rgba(18,20,46,0.22)] ${
                isCover
                  ? 'bg-[#12142E] text-white border-[#12142E]'
                  : 'bg-[#FAF9F6]/95 text-[#12142E] border-[#12142E]/[0.12]'
              }`}
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div
                      className={`w-9 h-[3px] rounded-full ${
                        isCover ? 'bg-[#93C5FD]' : 'bg-[#1D4ED8]'
                      }`}
                    />
                    <p
                      className={`font-mono text-[11px] font-medium ${
                        isCover ? 'text-[#93C5FD]' : 'text-[#1D4ED8]'
                      }`}
                    >
                      {slide.eyebrow}
                    </p>
                  </div>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isCover ? 'text-white/55' : 'text-[#12142E]/45'
                    }`}
                  >
                    {slide.number} / {BUSINESS_PLAN_SLIDES.length}
                  </span>
                </div>

                <div className="space-y-2">
                  <h2
                    className={`font-semibold tracking-[-0.03em] leading-[1.12] text-balance ${
                      isCover ? 'text-4xl sm:text-5xl text-white' : 'text-2xl sm:text-3xl text-[#12142E]'
                    }`}
                  >
                    {slide.title}
                  </h2>
                  <p
                    className={`text-sm leading-relaxed ${
                      isCover ? 'text-white/75' : 'text-[#12142E]/70'
                    }`}
                  >
                    {slide.subtitle}
                  </p>
                </div>

                {slide.metrics && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    {slide.metrics.map((metric) => (
                      <div
                        key={metric.label}
                        className={`rounded-2xl p-4 ${
                          isCover
                            ? 'bg-white/10 border border-white/15'
                            : 'bg-white border border-[#12142E]/[0.08]'
                        }`}
                      >
                        <div
                          className={`text-[11px] ${
                            isCover ? 'text-white/65' : 'text-[#12142E]/55'
                          }`}
                        >
                          {metric.label}
                        </div>
                        <div
                          className={`mt-1 text-xl font-semibold font-mono tabular-nums ${
                            isCover ? 'text-white' : 'text-[#12142E]'
                          }`}
                        >
                          {metric.value}
                        </div>
                        {metric.note && (
                          <div
                            className={`mt-0.5 text-[11px] ${
                              isCover ? 'text-white/60' : 'text-[#12142E]/55'
                            }`}
                          >
                            {metric.note}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {slide.table && (
                  <div className="overflow-x-auto rounded-2xl border border-[#12142E]/10 bg-white">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-[#12142E] text-white">
                          {slide.table.headers.map((head) => (
                            <th key={head} className="px-3.5 py-2.5 font-semibold">
                              {head}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#12142E]/[0.08]">
                        {slide.table.rows.map((row, rIdx) => {
                          const isTotal =
                            rIdx === slide.table!.rows.length - 1 &&
                            (row[0].includes('TOTAL') || row[0].includes('EBITDA'));
                          return (
                            <tr
                              key={row[0]}
                              className={
                                isTotal
                                  ? 'bg-[#EDF2FC] font-semibold text-[#12142E]'
                                  : rIdx % 2 === 1
                                    ? 'bg-[#FAF9F6]'
                                    : 'bg-white'
                              }
                            >
                              {row.map((cell, cIdx) => (
                                <td
                                  key={`${rIdx}-${cIdx}`}
                                  className={`px-3.5 py-2 ${
                                    cIdx === 0 ? 'font-medium text-[#12142E]' : 'text-[#12142E]/80'
                                  }`}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {slide.bullets && slide.bullets.length > 0 && (
                  <ul className="space-y-2.5 pt-1">
                    {slide.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className={`text-xs sm:text-sm leading-relaxed flex items-start gap-2.5 ${
                          isCover ? 'text-white/85' : 'text-[#12142E]/82'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-2 w-1.5 h-1.5 rounded-full shrink-0 ${
                            isCover ? 'bg-[#93C5FD]' : 'bg-[#1D4ED8]'
                          }`}
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div
                className={`pt-4 border-t text-[11px] leading-relaxed ${
                  isCover
                    ? 'border-white/10 text-white/55'
                    : 'border-[#12142E]/[0.08] text-[#12142E]/55'
                }`}
              >
                {slide.footnote ??
                  'Veillance · Prévenir la chute, sans jamais filmer · Boîtier 499 € + Bipeur OLED 49 €'}
              </div>
            </div>

            {/* Slide Prev / Next Bar */}
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setActiveIdx((prev) => Math.max(0, prev - 1))}
                disabled={activeIdx === 0}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/80 border border-[#12142E]/12 text-xs font-medium text-[#12142E] hover:bg-white disabled:opacity-40 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Précédente
              </button>

              <span className="font-mono text-xs text-[#12142E]/60 tabular-nums">
                Slide {activeIdx + 1} sur {BUSINESS_PLAN_SLIDES.length}
              </span>

              <button
                type="button"
                onClick={() =>
                  setActiveIdx((prev) =>
                    Math.min(BUSINESS_PLAN_SLIDES.length - 1, prev + 1)
                  )
                }
                disabled={activeIdx === BUSINESS_PLAN_SLIDES.length - 1}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/80 border border-[#12142E]/12 text-xs font-medium text-[#12142E] hover:bg-white disabled:opacity-40 transition-colors"
              >
                Suivante
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Confirmation Dialog before creating the Google Slides presentation */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#12142E]/40 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-slides-title"
          onClick={() => setShowConfirmModal(false)}
        >
          <div
            className="w-full max-w-md rounded-[24px] bg-[#FAF9F6] border border-[#12142E]/15 p-6 sm:p-7 text-[#12142E] shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-1.5">
              <p className="font-mono text-[11px] text-[#1D4ED8] font-medium">
                CONFIRMATION GOOGLE SLIDES
              </p>
              <h2
                id="confirm-slides-title"
                className="text-lg font-semibold tracking-tight text-[#12142E]"
              >
                Créer la présentation dans votre compte Google ?
              </h2>
              <p className="text-xs text-[#12142E]/70 leading-relaxed">
                Cette action va créer un nouveau fichier Google Slides intitulé{' '}
                <strong className="text-[#12142E]">« {deckTitle} »</strong> contenant les{' '}
                {BUSINESS_PLAN_SLIDES.length} diapositives du business plan Veillance (coûts BOM, investissement 280 k€ et projections 3 ans).
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 rounded-full border border-[#12142E]/15 text-xs font-medium text-[#12142E]/80 hover:bg-[#12142E]/[0.05] transition-colors"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmCreateDeck}
                className="px-5 py-2 rounded-full bg-[#12142E] text-white text-xs font-semibold hover:bg-[#1E224A] transition-colors whitespace-nowrap"
              >
                Confirmer et créer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
