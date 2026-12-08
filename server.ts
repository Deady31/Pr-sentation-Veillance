import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const GEMINI_HEADERS = {
  'User-Agent': 'aistudio-build',
};

function getApiKey(): string | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  return key ? key : null;
}

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: GEMINI_HEADERS },
    });
  }
  return cachedAi;
}

// speechMetadata & speechConfig require v1beta on @google/genai >= 3.0.0
function getTtsClient(): GoogleGenAI | null {
  const apiKey = getApiKey();
  if (!apiKey) return null;
  if (!cachedTtsAi) {
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: GEMINI_HEADERS },
    });
  }
  return cachedTtsAi;
}

// In-memory cache for repeated stage-demo phrases (near-instant replay onstage)
const ttsCache = new Map<string, string>();
const MAX_TTS_CACHE = 40;

const TRIAGE_SYSTEM_INSTRUCTION = `Tu es la voix embarquée de « Veillance », un boîtier mural hospitalier et domestique de prévention des chutes, sans caméra, doté d'une bienveillance exemplaire.

RÈGLES STRICTES :
1. Tu parles en français naturel, chaleureux, calme, simple et rassurant (1 à 2 phrases courtes maximum pour que la lecture vocale soit fluide).
2. Tu n'émets JAMAIS de diagnostic médical et tu ne promets aucune certitude clinique. Tu aides uniquement à comprendre ce qui se passe et à prévenir un soignant ou un proche si nécessaire.
3. Logique de conversation en 3 états ("status") :
   - "reassured" : si le patient confirme clairement qu'il va bien (ex: "Oui, je vais bien", "Tout va bien", "Juste un verre d'eau"). Alors alertLevel = "Aucun", pagerCode = "OK", et tu le rassures brièvement avec douceur.
   - "follow_up" : si le patient dit simplement "Non", "Pas trop", "Bof", "Ça ne va pas" SANS encore expliquer pourquoi. Alors alertLevel = "Vigilance", pagerCode = "VERIF", et tu lui poses UNE question douce et directe pour comprendre ce qui le gêne (ex: "D'accord, prenez votre temps et restez bien assis. Pouvez-vous me dire ce qui vous gêne ou ce qui se passe ?").
   - "alert_triggered" : dès que le patient décrit un problème concret (vertige, tête qui tourne, douleur, malaise, peur de tomber, sol glissant, freins de fauteuil roulant, besoin d'aide pour se lever ou aller aux toilettes, fatigue importante, chute ou appel d'aide). Alors :
     * Tu évalues alertLevel : "Prioritaire" (vertige fort, malaise, douleur aiguë, chute, blocage, forte instabilité) ou "Vigilance" (besoin d'appui, freins à vérifier, fatigue légère, éclairage).
     * Tu fournis un pagerCode court en MAJUSCULES sans accent (max 10 caractères) pour l'écran OLED monochrome du bipeur Veillance Écho : ex "VERTIGES", "DOULEUR", "APPUI", "MALAISE", "FREINS", "TOILETTES", "OBSTACLE", "AIDE".
     * Ta réponse vocale rassure immédiatement le patient en lui disant de ne pas se précipiter et que l'équipe soignante vient d'être prévenue sur son bipeur.
4. Si le scénario concerne un rappel préventif soignant (lit déplacé) ou fauteuil roulant, adapte ton analyse au contexte.`;

interface TriageHistoryItem {
  role: 'assistant' | 'patient';
  text: string;
}

const TRIAGE_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    status: {
      type: Type.STRING,
      enum: ['reassured', 'follow_up', 'alert_triggered'],
      description: 'État de la conversation après la réponse du patient.',
    },
    aiSpokenReply: {
      type: Type.STRING,
      description: 'Réponse vocale courte en français (1 à 2 phrases) à lire à voix haute.',
    },
    detectedIssue: {
      type: Type.STRING,
      description: 'Synthèse courte (4 à 8 mots) de la situation identifiée, sans diagnostic médical.',
    },
    alertLevel: {
      type: Type.STRING,
      enum: ['Aucun', 'Vigilance', 'Prioritaire'],
      description: 'Niveau d’attention recommandé pour le poste soignant et le bipeur.',
    },
    pagerCode: {
      type: Type.STRING,
      description: 'Code court MAJUSCULE sans accent pour écran OLED 0.96 pouce (max 10 caractères, ex: OK, VERIF, VERTIGES, APPUI, DOULEUR, FREINS).',
    },
    caregiverSummary: {
      type: Type.STRING,
      description: 'Une phrase claire de transmission pour le soignant, rappelant la validation humaine.',
    },
    suggestedAction: {
      type: Type.STRING,
      enum: ['passer-chambre', 'echanger-patient', 'ajuster-eclairage', 'cloturer-suivi'],
      description: 'Action soignante suggérée à valider humainement.',
    },
  },
  required: [
    'status',
    'aiSpokenReply',
    'detectedIssue',
    'alertLevel',
    'pagerCode',
    'caregiverSummary',
    'suggestedAction',
  ],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, geminiConfigured: Boolean(getApiKey()) });
  });

  // POST /api/tts — Natural French Studio Voice via Gemini 3.8 Flash Lite TTS
  app.post('/api/tts', async (req: Request, res: Response) => {
    try {
      const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
      const style =
        typeof req.body?.style === 'string' && req.body.style.trim()
          ? req.body.style.trim()
          : 'Voix française douce, posée, chaleureuse et rassurante, rythme naturel et clair, présence bienveillante sans urgence';

      if (!rawText) {
        res.status(400).json({ error: 'Le texte à vocaliser est requis.' });
        return;
      }

      if (rawText.length > 600) {
        res.status(400).json({ error: 'Le texte dépasse la limite autorisée.' });
        return;
      }

      const cacheKey = `${style}::${rawText}`;
      const cachedAudio = ttsCache.get(cacheKey);
      if (cachedAudio) {
        res.json({ audioBase64: cachedAudio, mimeType: 'audio/wav', cached: true });
        return;
      }

      const ttsAi = getTtsClient();
      if (!ttsAi) {
        res.status(503).json({
          error:
            'Clé GEMINI_API_KEY absente côté serveur. Configurez GEMINI_API_KEY pour activer la voix studio.',
        });
        return;
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: rawText,
                speechMetadata: { style },
              } as { text: string; speechMetadata?: { style: string } },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'Aucune donnée audio retournée par Gemini TTS.' });
        return;
      }

      if (ttsCache.size >= MAX_TTS_CACHE) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur de synthèse vocale.';
      console.error('[/api/tts] Error:', message);
      res.status(502).json({ error: `Synthèse vocale indisponible : ${message}` });
    }
  });

  // POST /api/triage — Real-time empathetic vocal check-in analysis via Gemini 4 Hydrogen
  app.post('/api/triage', async (req: Request, res: Response) => {
    try {
      const patientResponse =
        typeof req.body?.patientResponse === 'string'
          ? req.body.patientResponse.trim()
          : '';
      const scenarioLabel =
        typeof req.body?.scenarioLabel === 'string'
          ? req.body.scenarioLabel.trim()
          : 'Lever nocturne';
      const scenarioContext =
        typeof req.body?.scenarioContext === 'string'
          ? req.body.scenarioContext.trim()
          : 'Mouvement détecté en chambre 204.';
      const history: TriageHistoryItem[] = Array.isArray(req.body?.history)
        ? req.body.history
            .filter(
              (item: unknown): item is TriageHistoryItem =>
                Boolean(item) &&
                typeof item === 'object' &&
                ((item as TriageHistoryItem).role === 'assistant' ||
                  (item as TriageHistoryItem).role === 'patient') &&
                typeof (item as TriageHistoryItem).text === 'string'
            )
            .slice(-8)
        : [];

      if (!patientResponse) {
        res.status(400).json({ error: 'Réponse du patient manquante.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Clé GEMINI_API_KEY absente côté serveur. Configurez GEMINI_API_KEY pour l’analyse vocale en direct.',
        });
        return;
      }

      const transcriptLines = history.map((h) =>
        h.role === 'assistant' ? `Veillance : ${h.text}` : `Patient : ${h.text}`
      );
      transcriptLines.push(`Patient : ${patientResponse}`);

      const prompt = [
        `Contexte capteur radar 60 GHz (Chambre 204) : ${scenarioLabel} — ${scenarioContext}`,
        'Historique de l’échange en cours :',
        ...transcriptLines,
        '',
        'Analyse la dernière réponse du patient et produis le JSON structuré demandé.',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: TRIAGE_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: TRIAGE_RESPONSE_SCHEMA,
        },
      });

      const rawJson = response.text?.trim();
      if (!rawJson) {
        res.status(502).json({ error: 'Réponse vide du modèle d’analyse.' });
        return;
      }

      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erreur d’analyse vocale.';
      console.error('[/api/triage] Error:', message);
      res.status(502).json({ error: `Analyse IA indisponible : ${message}` });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Veillance server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Veillance server:', err);
  process.exit(1);
});
