import {
  AlertCircle,
  Bell,
  Check,
  Mic,
  MicOff,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  CAREGIVER_ACTIONS,
  PATIENT_MOODS,
  PATIENT_SITUATIONS,
  ROOM_SCENARIOS,
} from '../data/content';
import type {
  AlertLevel,
  CaregiverActionId,
  MoodId,
  RoomScenarioId,
  SituationId,
  TriageResult,
  ValidationEntry,
} from '../types';
import { PatientPhone } from './PatientPhone';

interface LiveDemoViewProps {
  selectedMood: MoodId;
  selectedSituations: SituationId[];
  phoneStep: 'mood' | 'situations' | 'sent';
  scenarioId: RoomScenarioId;
  selectedAction: CaregiverActionId;
  validationLog: ValidationEntry[];
  onSelectMood: (mood: MoodId) => void;
  onToggleSituation: (id: SituationId) => void;
  onChangePhoneStep: (step: 'mood' | 'situations' | 'sent') => void;
  onSelectScenario: (id: RoomScenarioId) => void;
  onSelectAction: (id: CaregiverActionId) => void;
  onAddValidation: (note: string) => void;
}

interface TranscriptMessage {
  id: string;
  role: 'assistant' | 'patient';
  text: string;
  timestamp: string;
}

type DemoChannelTab = 'dual' | 'voice' | 'touch';

// Subtle pleasant hospital pager chime via Web Audio API (no external sound file needed)
function playEchoChime(level: AlertLevel) {
  if (typeof window === 'undefined' || level === 'Aucun') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const notes = level === 'Prioritaire' ? [659.25, 880, 1046.5] : [523.25, 659.25];

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.14 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.3);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 900);
  } catch {
    // Ignore autoplay-blocked AudioContext errors
  }
}

function nowTimeStr(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

// Browser Web Speech Recognition type shim
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
}

export function LiveDemoView({
  selectedMood,
  selectedSituations,
  phoneStep,
  scenarioId,
  selectedAction,
  validationLog,
  onSelectMood,
  onToggleSituation,
  onChangePhoneStep,
  onSelectScenario,
  onSelectAction,
  onAddValidation,
}: LiveDemoViewProps) {
  const [channelTab, setChannelTab] = useState<DemoChannelTab>('dual');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [pagerMode, setPagerMode] = useState<'hopital' | 'domicile'>('hopital');

  // Voice conversation state
  const [sessionActive, setSessionActive] = useState(false);
  const [messages, setMessages] = useState<TranscriptMessage[]>([]);
  const [customReply, setCustomReply] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isListeningMic, setIsListeningMic] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Live alert & Veillance Écho pager state
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [pagerAlertLevel, setPagerAlertLevel] = useState<AlertLevel>('Aucun');
  const [pagerCode, setPagerCode] = useState<string>('VEILLE');
  const [pagerAcknowledged, setPagerAcknowledged] = useState(false);
  const [caregiverNote, setCaregiverNote] = useState('');
  const [justValidated, setJustValidated] = useState(false);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const activeScenario =
    ROOM_SCENARIOS.find((s) => s.id === scenarioId) ?? ROOM_SCENARIOS[0];
  const activeMood =
    PATIENT_MOODS.find((m) => m.id === selectedMood) ?? PATIENT_MOODS[1];
  const activeSituations = PATIENT_SITUATIONS.filter((s) =>
    selectedSituations.includes(s.id)
  );

  const stopCurrentAudio = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.src = '';
      audioElRef.current = null;
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCurrentAudio();
      recognitionRef.current?.stop();
    };
  }, [stopCurrentAudio]);

  // Play real Gemini studio French voice from /api/tts
  const speakWithGeminiTts = useCallback(
    async (text: string) => {
      stopCurrentAudio();
      if (!audioEnabled) return;

      setIsSpeaking(true);
      setApiError(null);
      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        });
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };

        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || 'Synthèse vocale indisponible.');
        }

        const audio = new Audio(
          `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
        );
        audioElRef.current = audio;
        audio.onended = () => setIsSpeaking(false);
        audio.onerror = () => setIsSpeaking(false);
        await audio.play();
      } catch (err) {
        setIsSpeaking(false);
        const msg =
          err instanceof Error ? err.message : 'Erreur de lecture vocale.';
        setApiError(msg);
      }
    },
    [audioEnabled, stopCurrentAudio]
  );

  const resetVoiceSession = useCallback(
    (nextScenarioId?: RoomScenarioId) => {
      stopCurrentAudio();
      recognitionRef.current?.stop();
      setIsListeningMic(false);
      setSessionActive(false);
      setMessages([]);
      setTriageResult(null);
      setPagerAlertLevel('Aucun');
      setPagerCode('VEILLE');
      setPagerAcknowledged(false);
      setApiError(null);
      setCustomReply('');
      if (nextScenarioId) {
        onSelectScenario(nextScenarioId);
      }
    },
    [onSelectScenario, stopCurrentAudio]
  );

  // Start stage voice check-in ("Bonjour, allez-vous bien ?")
  const handleStartVoiceCheckIn = async () => {
    setApiError(null);
    setTriageResult(null);
    setPagerAlertLevel('Aucun');
    setPagerCode('ECOUTE');
    setPagerAcknowledged(false);
    setSessionActive(true);

    const openingText = activeScenario.openingVoicePrompt;
    setMessages([
      {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: openingText,
        timestamp: nowTimeStr(),
      },
    ]);

    await speakWithGeminiTts(openingText);
  };

  // Send patient spoken/clicked reply to Gemini 4 Hydrogen (/api/triage)
  const handlePatientReply = async (spokenText: string) => {
    const trimmed = spokenText.trim();
    if (!trimmed || isAnalyzing) return;

    setApiError(null);
    setCustomReply('');

    const baseHistory: TranscriptMessage[] = sessionActive
      ? messages
      : [
          {
            id: `ai-init-${Date.now()}`,
            role: 'assistant',
            text: activeScenario.openingVoicePrompt,
            timestamp: nowTimeStr(),
          },
        ];

    const patientMsg: TranscriptMessage = {
      id: `pt-${Date.now()}`,
      role: 'patient',
      text: trimmed,
      timestamp: nowTimeStr(),
    };

    setSessionActive(true);
    setMessages([...baseHistory, patientMsg]);
    setIsAnalyzing(true);

    try {
      const res = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientResponse: trimmed,
          scenarioLabel: activeScenario.label,
          scenarioContext: activeScenario.radarSummary,
          history: baseHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = (await res.json()) as TriageResult & { error?: string };
      if (!res.ok || !data.aiSpokenReply) {
        throw new Error(data.error || 'Analyse IA indisponible.');
      }

      const aiMsg: TranscriptMessage = {
        id: `ai-${Date.now() + 1}`,
        role: 'assistant',
        text: data.aiSpokenReply,
        timestamp: nowTimeStr(),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setTriageResult(data);
      setPagerAlertLevel(data.alertLevel);
      setPagerCode((data.pagerCode || 'VERIF').toUpperCase().slice(0, 10));
      setPagerAcknowledged(false);
      onSelectAction(data.suggestedAction);

      if (data.alertLevel !== 'Aucun' && audioEnabled) {
        playEchoChime(data.alertLevel);
      }

      await speakWithGeminiTts(data.aiSpokenReply);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Erreur d’analyse vocale.';
      setApiError(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Real browser microphone dictation (French fr-FR)
  const handleToggleMicrophone = () => {
    if (isListeningMic) {
      recognitionRef.current?.stop();
      setIsListeningMic(false);
      return;
    }

    const SpeechRecognitionCtor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setApiError(
        'La dictée micro du navigateur n’est pas disponible ici. Utilisez les boutons de réponse ou la saisie texte.'
      );
      return;
    }

    setApiError(null);
    stopCurrentAudio();
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'fr-FR';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      setIsListeningMic(false);
      if (transcript) {
        void handlePatientReply(transcript);
      }
    };
    recognition.onerror = (event) => {
      setIsListeningMic(false);
      setApiError(`Micro interrompu (${event.error}). Vous pouvez cliquer une réponse ou saisir le texte.`);
    };
    recognition.onend = () => {
      setIsListeningMic(false);
    };

    recognitionRef.current = recognition;
    setIsListeningMic(true);
    recognition.start();
  };

  // Tactile tablet feedback triggers Veillance Écho pager live too!
  const handleTouchSendFeedback = () => {
    const level: AlertLevel =
      selectedMood === 'inquiet'
        ? 'Prioritaire'
        : selectedMood === 'fragile' || selectedSituations.length > 0
          ? 'Vigilance'
          : 'Aucun';

    const firstSit = activeSituations[0];
    const code =
      selectedMood === 'serein' && selectedSituations.length === 0
        ? 'OK'
        : firstSit?.id === 'etourdissement'
          ? 'VERTIGES'
          : firstSit?.id === 'sol-glissant'
            ? 'OBSTACLE'
            : firstSit?.id === 'besoin-appui'
              ? 'APPUI'
              : firstSit?.id === 'eclairage-nuit'
                ? 'LUMIERE'
                : 'TACTILE';

    setPagerAlertLevel(level);
    setPagerCode(code);
    setPagerAcknowledged(false);
    if (level !== 'Aucun' && audioEnabled) {
      playEchoChime(level);
    }
  };

  const handleTouchQuickAlert = () => {
    onSelectMood('inquiet');
    onChangePhoneStep('sent');
    setPagerAlertLevel('Prioritaire');
    setPagerCode('APPEL');
    setPagerAcknowledged(false);
    onSelectAction('passer-chambre');
    if (audioEnabled) playEchoChime('Prioritaire');
  };

  const handleValidateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddValidation(
      caregiverNote.trim() ||
        (triageResult ? triageResult.detectedIssue : 'Relecture poste soignant')
    );
    setCaregiverNote('');
    setPagerAcknowledged(true);
    setJustValidated(true);
    window.setTimeout(() => setJustValidated(false), 3200);
  };

  const alertToneClasses =
    pagerAlertLevel === 'Prioritaire'
      ? 'text-red-700 bg-red-50 border-red-200'
      : pagerAlertLevel === 'Vigilance'
        ? 'text-amber-800 bg-amber-50 border-amber-200'
        : 'text-emerald-700 bg-emerald-50 border-emerald-200';

  const alertStatusText =
    pagerAlertLevel === 'Prioritaire'
      ? 'Alerte prioritaire · Bipeur déclenché'
      : pagerAlertLevel === 'Vigilance'
        ? 'Vigilance partagée · Vérification conseillée'
        : sessionActive || phoneStep === 'sent'
          ? 'Rassurant · Aucune alerte nécessaire'
          : 'Veille calme en chambre';

  return (
    <div className="relative min-h-screen text-[#0F172A] pt-24 pb-20 px-6 lg:px-12">
      <div className="max-w-[1360px] mx-auto space-y-8">
        {/* Top Stage Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-6 border-b border-[#0F172A]/12">
          <div className="space-y-1.5">
            <p className="font-mono text-xs text-[#1D4ED8]">
              Démonstration live sur scène · Chambre 204 ↔ Veillance Écho
            </p>
            <h1 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#0F172A]">
              Voix IA, tablette tactile &amp; bipeur en direct.
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Channel view switcher */}
            <div className="inline-flex items-center p-1 rounded-full bg-[#0F172A]/[0.06]">
              {(
                [
                  { id: 'dual', label: 'Vue double' },
                  { id: 'voice', label: 'Voix IA' },
                  { id: 'touch', label: 'Tablette tactile' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setChannelTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    channelTab === tab.id
                      ? 'bg-[#0F172A] text-white'
                      : 'text-[#0F172A]/70 hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                if (audioEnabled) stopCurrentAudio();
                setAudioEnabled((prev) => !prev);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/80 border border-[#0F172A]/12 text-xs font-medium text-[#0F172A] hover:bg-white transition-colors whitespace-nowrap"
            >
              {audioEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-[#1D4ED8]" />
                  Audio actif
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-[#64748B]" />
                  Audio coupé
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => resetVoiceSession()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/80 border border-[#0F172A]/12 text-xs font-medium text-[#0F172A]/80 hover:text-[#0F172A] hover:bg-white transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Réinitialiser
            </button>
          </div>
        </div>

        {/* Scenario Selector Bar */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-[#64748B]">
            <span className="font-medium text-[#0F172A]">
              Scénario détecté par le radar 60 GHz (sans caméra)
            </span>
            <span className="font-mono tabular-nums">{activeScenario.timeLabel} · Chambre 204</span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {ROOM_SCENARIOS.map((sc) => {
              const active = sc.id === scenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => resetVoiceSession(sc.id)}
                  className={`text-left px-4 py-3 rounded-2xl border transition-all ${
                    active
                      ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-sm'
                      : 'bg-white/75 border-[#0F172A]/10 text-[#0F172A] hover:border-[#0F172A]/30'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold truncate">{sc.label}</span>
                    <span
                      className={`font-mono text-[11px] tabular-nums shrink-0 ${
                        active ? 'text-white/65' : 'text-[#64748B]'
                      }`}
                    >
                      {sc.timeLabel}
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-xs line-clamp-1 ${
                      active ? 'text-white/72' : 'text-[#475569]'
                    }`}
                  >
                    {sc.haloLabel}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Stage Split */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* LEFT COLUMN (7 cols): Voice AI Studio + Inclusive Tactile Tablet */}
          <div className="xl:col-span-7 space-y-8">
            {/* VOICE AI INTERACTION PANEL */}
            {(channelTab === 'dual' || channelTab === 'voice') && (
              <div className="rounded-[24px] bg-[#070910] text-white p-6 sm:p-8 shadow-[0_28px_70px_-28px_rgba(15,23,42,0.45)] space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.1]">
                  <div className="space-y-1">
                    <p className="font-mono text-[11px] text-[#93C5FD]">
                      01 · Échange vocal IA · Voix studio française
                    </p>
                    <h2 className="text-lg sm:text-xl font-semibold text-white">
                      Contrôle vocal préventif
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handleStartVoiceCheckIn}
                    disabled={isAnalyzing}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#070910] text-xs font-semibold hover:bg-[#E2E8F0] transition-colors whitespace-nowrap disabled:opacity-60"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {sessionActive
                      ? 'Relancer « Allez-vous bien ? »'
                      : 'Lancer « Allez-vous bien ? »'}
                  </button>
                </div>

                {/* Live Voice Waveform & Status */}
                <div className="flex items-center justify-between gap-4 px-4 py-3 rounded-2xl bg-white/[0.05] border border-white/[0.08]">
                  <div className="flex items-center gap-3">
                    <div className="flex items-end gap-1 h-5" aria-hidden="true">
                      {[0.4, 0.9, 0.65, 1, 0.55, 0.85, 0.45].map((h, i) => (
                        <motion.span
                          key={i}
                          animate={
                            isSpeaking
                              ? { scaleY: [0.3, h, 0.25, h * 0.9, 0.3] }
                              : isListeningMic
                                ? { scaleY: [0.25, 0.75, 0.35] }
                                : { scaleY: 0.2 }
                          }
                          transition={{
                            repeat: isSpeaking || isListeningMic ? Infinity : 0,
                            duration: 0.75 + i * 0.08,
                            ease: 'easeInOut',
                          }}
                          className={`w-1 h-5 rounded-full origin-bottom ${
                            isSpeaking
                              ? 'bg-[#60A5FA]'
                              : isListeningMic
                                ? 'bg-emerald-400'
                                : 'bg-white/25'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-white/80">
                      {isSpeaking
                        ? 'Veillance parle à voix haute…'
                        : isAnalyzing
                          ? 'Analyse de la réponse en cours…'
                          : isListeningMic
                            ? 'Écoute du micro actif (parlez en français)…'
                            : sessionActive
                              ? 'En attente de la réponse du patient'
                              : 'Cliquez sur « Lancer » pour démarrer la démonstration vocale'}
                    </span>
                  </div>

                  <span className="font-mono text-[11px] text-white/50 whitespace-nowrap">
                    {activeScenario.radarSummary.slice(0, 34)}…
                  </span>
                </div>

                {/* Conversation Transcript */}
                <div className="space-y-3 min-h-[140px] max-h-[260px] overflow-y-auto pr-1">
                  {messages.length === 0 ? (
                    <div className="py-8 text-center space-y-2">
                      <p className="text-sm text-white/70">
                        Message prêt : « {activeScenario.openingVoicePrompt} »
                      </p>
                      <p className="text-xs text-white/45">
                        Testez d’abord « Oui, je vais bien », puis « Non… » pour voir l’IA poser une question de suivi et alerter le bipeur.
                      </p>
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {messages.map((m) => (
                        <motion.div
                          key={m.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.25 }}
                          className={`flex flex-col ${
                            m.role === 'assistant' ? 'items-start' : 'items-end'
                          }`}
                        >
                          <div
                            className={`max-w-[86%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                              m.role === 'assistant'
                                ? 'bg-white/[0.09] text-white'
                                : 'bg-[#2563EB] text-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-4 mb-1 text-[10px] text-white/55 font-mono">
                              <span>
                                {m.role === 'assistant' ? 'VEILLANCE' : 'PATIENT'}
                              </span>
                              <span>{m.timestamp}</span>
                            </div>
                            <p>{m.text}</p>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>

                {apiError && (
                  <div className="rounded-xl bg-red-500/15 border border-red-400/30 px-4 py-3 flex items-start gap-2.5 text-xs text-red-200">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-300" />
                    <span>{apiError}</span>
                  </div>
                )}

                {/* Stage-Safe 1-Click Patient Replies */}
                <div className="space-y-2.5 pt-2 border-t border-white/[0.1]">
                  <p className="text-xs text-white/55">
                    Réponses rapides pour la démonstration sur scène (ou parlez au micro) :
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {activeScenario.quickReplies.map((qr) => (
                      <button
                        key={qr.id}
                        type="button"
                        disabled={isAnalyzing}
                        onClick={() => void handlePatientReply(qr.spokenText)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors disabled:opacity-50 ${
                          qr.tone === 'positive'
                            ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200 hover:bg-emerald-500/25'
                            : qr.tone === 'uncertain'
                              ? 'bg-amber-500/15 border-amber-400/35 text-amber-200 hover:bg-amber-500/25'
                              : 'bg-red-500/15 border-red-400/35 text-red-200 hover:bg-red-500/25'
                        }`}
                      >
                        {qr.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Microphone + Custom Patient Speech Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void handlePatientReply(customReply);
                  }}
                  className="flex items-center gap-2.5 pt-1"
                >
                  <button
                    type="button"
                    onClick={handleToggleMicrophone}
                    disabled={isAnalyzing}
                    aria-label={isListeningMic ? 'Arrêter le micro' : 'Parler au micro'}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isListeningMic
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white/10 text-white hover:bg-white/20'
                    }`}
                  >
                    {isListeningMic ? (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        Écoute…
                      </>
                    ) : (
                      <>
                        <MicOff className="w-3.5 h-3.5" />
                        Micro live
                      </>
                    )}
                  </button>

                  <input
                    type="text"
                    value={customReply}
                    onChange={(e) => setCustomReply(e.target.value)}
                    placeholder="Ou tapez librement la réponse du patient…"
                    aria-label="Réponse libre du patient"
                    className="flex-1 min-w-0 px-4 py-2.5 rounded-xl bg-white/[0.07] border border-white/[0.12] text-sm text-white placeholder:text-white/40 focus:border-[#60A5FA] focus:outline-none"
                  />

                  <button
                    type="submit"
                    disabled={isAnalyzing || !customReply.trim()}
                    aria-label="Envoyer la réponse"
                    className="p-2.5 rounded-xl bg-[#2563EB] text-white hover:bg-[#1D4ED8] transition-colors disabled:opacity-40 shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

            {/* INCLUSIVE TOUCH TABLET PANEL */}
            {(channelTab === 'dual' || channelTab === 'touch') && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-[#1D4ED8]" />
                    <h2 className="text-sm font-semibold text-[#0F172A]">
                      02 · Mode tactile inclusif (doigt sur écran · smileys &amp; pictogrammes)
                    </h2>
                  </div>
                  <span className="font-mono text-xs text-[#64748B] tabular-nums">
                    {activeMood.shortLabel} · {selectedSituations.length}/6 situations
                  </span>
                </div>

                <PatientPhone
                  selectedMood={selectedMood}
                  selectedSituations={selectedSituations}
                  phoneStep={phoneStep}
                  onSelectMood={onSelectMood}
                  onToggleSituation={onToggleSituation}
                  onChangePhoneStep={onChangePhoneStep}
                  onSendFeedback={handleTouchSendFeedback}
                  onQuickAlert={handleTouchQuickAlert}
                  compact
                />
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (5 cols): Live Veillance Écho OLED Pager + Caregiver Station */}
          <div className="xl:col-span-5 space-y-6">
            {/* LIVE VEILLANCE ÉCHO OLED HARDWARE TWIN */}
            <div className="rounded-[24px] bg-[#070910] text-white p-6 space-y-5 shadow-[0_28px_70px_-28px_rgba(15,23,42,0.4)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] text-[#93C5FD]">
                    03 · Bipeur Veillance Écho
                  </p>
                  <h2 className="text-base font-semibold text-white mt-0.5">
                    Réception instantanée en poche
                  </h2>
                </div>

                <div className="inline-flex items-center p-0.5 rounded-full bg-white/[0.08] text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPagerMode('hopital')}
                    className={`px-2.5 py-1 rounded-full transition-colors whitespace-nowrap ${
                      pagerMode === 'hopital'
                        ? 'bg-white text-[#070910] font-semibold'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    Hôpital
                  </button>
                  <button
                    type="button"
                    onClick={() => setPagerMode('domicile')}
                    className={`px-2.5 py-1 rounded-full transition-colors whitespace-nowrap ${
                      pagerMode === 'domicile'
                        ? 'bg-white text-[#070910] font-semibold'
                        : 'text-white/65 hover:text-white'
                    }`}
                  >
                    Domicile
                  </button>
                </div>
              </div>

              {/* Stylized Veillance Écho Pager Body */}
              <div className="flex items-center justify-between gap-5 py-3">
                <motion.div
                  animate={
                    pagerAlertLevel !== 'Aucun' && !pagerAcknowledged
                      ? { x: [0, -2.5, 2.5, -2, 2, 0] }
                      : { x: 0 }
                  }
                  transition={{
                    repeat:
                      pagerAlertLevel !== 'Aucun' && !pagerAcknowledged
                        ? Infinity
                        : 0,
                    repeatDelay: 1.6,
                    duration: 0.45,
                  }}
                  className="relative mx-auto w-[210px] rounded-[28px] bg-gradient-to-b from-[#F5F4F0] to-[#DFDFD8] p-4 border border-white/40 shadow-[0_18px_45px_rgba(0,0,0,0.65)] text-[#0F172A] flex flex-col items-center gap-3.5"
                >
                  {/* Monochrome 0.96" OLED Display */}
                  <div
                    className={`w-full rounded-[14px] bg-[#040507] px-3 py-3.5 border text-center transition-shadow ${
                      pagerAlertLevel === 'Prioritaire' && !pagerAcknowledged
                        ? 'border-red-400/70 shadow-[0_0_24px_rgba(248,113,113,0.45)]'
                        : pagerAlertLevel === 'Vigilance' && !pagerAcknowledged
                          ? 'border-amber-300/70 shadow-[0_0_22px_rgba(251,191,36,0.35)]'
                          : 'border-white/20'
                    }`}
                  >
                    <div className="font-mono text-[10px] tracking-[0.16em] text-white/55">
                      {pagerMode === 'hopital' ? 'CHAMBRE' : 'DOMICILE'}
                    </div>
                    <div className="font-mono text-2xl font-bold tracking-wider text-white tabular-nums leading-tight mt-0.5">
                      {pagerMode === 'hopital' ? '204' : 'CHAMBRE'}
                    </div>
                    <div
                      className={`mt-1 font-mono text-[11px] font-semibold tracking-[0.18em] ${
                        pagerAlertLevel === 'Prioritaire'
                          ? 'text-red-300'
                          : pagerAlertLevel === 'Vigilance'
                            ? 'text-amber-300'
                            : 'text-[#93C5FD]'
                      }`}
                    >
                      {pagerAcknowledged ? 'ACQUITTE' : pagerCode}
                    </div>
                  </div>

                  {/* Tactile Acknowledge Button on Pager */}
                  <button
                    type="button"
                    onClick={() => setPagerAcknowledged(true)}
                    className="w-20 h-6 rounded-full bg-[#D5D5CE] hover:bg-[#C7C7BF] border border-black/10 text-[10px] font-semibold text-[#1E293B] transition-colors"
                    title="Acquitter le bipeur"
                  >
                    {pagerAcknowledged ? 'OK' : 'Acquitter'}
                  </button>

                  {/* Circular ringer micro-grille */}
                  <div className="flex items-center gap-2 text-[10px] font-mono text-[#475569]">
                    <Bell className="w-3 h-3" />
                    <span>
                      {pagerAlertLevel === 'Aucun' || pagerAcknowledged
                        ? 'Silencieux'
                        : 'Vibration + Bip'}
                    </span>
                  </div>
                </motion.div>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-white/[0.1] text-white/65">
                <span>Niveau attribué :</span>
                <span className="font-mono font-semibold text-white">
                  {pagerAlertLevel}
                </span>
              </div>
            </div>

            {/* CAREGIVER SYNTHESIS & MANDATORY HUMAN VALIDATION */}
            <div className="rounded-[24px] bg-white/88 backdrop-blur-xl border border-[#0F172A]/10 p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#0F172A]/10">
                <div>
                  <p className="font-mono text-[11px] text-[#64748B]">
                    04 · Poste soignant · Chambre 204
                  </p>
                  <h2 className="mt-0.5 text-lg font-semibold text-[#0F172A]">
                    Synthèse &amp; validation humaine
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#64748B] tabular-nums">
                  {activeScenario.timeLabel}
                </span>
              </div>

              {/* Explicit Text + Color Status Bar (WCAG accessible) */}
              <div
                className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${alertToneClasses}`}
              >
                <span>{alertStatusText}</span>
                <span className="font-mono">{pagerAlertLevel}</span>
              </div>

              <div className="space-y-2 text-sm text-[#334155] leading-relaxed">
                {triageResult && (
                  <p>
                    <span className="text-[#64748B]">Analyse vocale IA · </span>
                    <strong className="text-[#0F172A] font-semibold">
                      {triageResult.detectedIssue}
                    </strong>{' '}
                    — {triageResult.caregiverSummary}
                  </p>
                )}
                <p>
                  <span className="text-[#64748B]">Radar 60 GHz · </span>
                  {activeScenario.radarSummary}
                </p>
                <p>
                  <span className="text-[#64748B]">Tablette patient · </span>
                  <strong className="text-[#0F172A] font-semibold">
                    {activeMood.label}
                  </strong>
                  {activeSituations.length > 0
                    ? ` — ${activeSituations.map((s) => s.label).join(', ')}.`
                    : '.'}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#0F172A]/[0.04] flex items-start gap-2.5 text-xs text-[#475569]">
                <ShieldCheck className="w-4 h-4 text-[#1D4ED8] shrink-0 mt-0.5" />
                <span>
                  Aucun diagnostic médical ni décision automatisée. Validation soignante obligatoire.
                </span>
              </div>

              <form onSubmit={handleValidateSubmit} className="space-y-3.5 pt-2 border-t border-[#0F172A]/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {CAREGIVER_ACTIONS.map((action) => {
                    const active = selectedAction === action.id;
                    return (
                      <button
                        key={action.id}
                        type="button"
                        onClick={() => onSelectAction(action.id)}
                        className={`text-left p-2.5 rounded-xl border transition-colors ${
                          active
                            ? 'bg-[#0F172A] text-white border-[#0F172A]'
                            : 'bg-white border-[#0F172A]/12 text-[#0F172A] hover:border-[#0F172A]/35'
                        }`}
                      >
                        <div className="text-xs font-semibold">{action.label}</div>
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={caregiverNote}
                  onChange={(e) => setCaregiverNote(e.target.value)}
                  placeholder="Note de transmission soignante (optionnel)"
                  aria-label="Note de transmission"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#0F172A]/14 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#1D4ED8] focus:outline-none"
                />

                <div className="flex items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#0F172A] text-white text-xs font-semibold hover:bg-[#1E293B] transition-colors whitespace-nowrap"
                  >
                    Valider humainement
                  </button>

                  {justValidated && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                      <Check className="w-4 h-4" />
                      Consigné aux transmissions
                    </span>
                  )}
                </div>
              </form>

              {/* Compact Validation Log */}
              <div className="pt-4 border-t border-[#0F172A]/10 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#64748B]">
                  <span className="font-semibold text-[#0F172A]">Journal des validations</span>
                  <span className="font-mono tabular-nums">{validationLog.length}</span>
                </div>
                <div className="divide-y divide-[#0F172A]/[0.08] max-h-[150px] overflow-y-auto">
                  {validationLog.map((entry) => (
                    <div key={entry.id} className="py-2 first:pt-0 last:pb-0 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-[#0F172A]">
                          {entry.actionLabel}
                        </span>
                        <span className="font-mono tabular-nums text-[#64748B]">
                          {entry.timestamp} · {entry.caregiverName}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-[#475569] mt-0.5">« {entry.note} »</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
