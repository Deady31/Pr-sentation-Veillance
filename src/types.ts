export type MoodId = 'serein' | 'fragile' | 'inquiet';

export type SituationId =
  | 'etourdissement'
  | 'sol-glissant'
  | 'fatigue-jambes'
  | 'eclairage-nuit'
  | 'besoin-appui'
  | 'inconfort-traitement';

export type RoomScenarioId =
  | 'lever-nocturne'
  | 'hesitation-lit'
  | 'fauteuil-freins'
  | 'lit-deplace';

export type HardwareLayerId =
  | 'shell'
  | 'halo'
  | 'display'
  | 'radar'
  | 'compute'
  | 'speakers'
  | 'microphone'
  | 'power'
  | 'echo-dock';

export type CaregiverActionId =
  | 'passer-chambre'
  | 'ajuster-eclairage'
  | 'echanger-patient'
  | 'cloturer-suivi';

export type AlertLevel = 'Aucun' | 'Vigilance' | 'Prioritaire';

export interface MoodOption {
  id: MoodId;
  label: string;
  shortLabel: string;
  description: string;
  toneText: string;
  accentHex: string;
  surfaceClass: string;
}

export interface SituationOption {
  id: SituationId;
  label: string;
  detail: string;
  contextFactor: string;
}

export interface HardwareLayer {
  id: HardwareLayerId;
  index: string;
  shortName: string;
  title: string;
  subtitle: string;
  description: string;
  specDetail: string;
  safeguard: string;
  markerX: number;
  markerY: number;
  zoom: number;
}

export interface RoomScenario {
  id: RoomScenarioId;
  label: string;
  timeLabel: string;
  haloLabel: string;
  haloColor: string;
  radarSummary: string;
  movementFactor: string;
  cadenceValue: string;
  transfersValue: string;
  dwellValue: string;
  attentionLevel: 'Faible' | 'À vérifier' | 'Prioritaire';
  openingVoicePrompt: string;
  quickReplies: {
    id: string;
    label: string;
    spokenText: string;
    tone: 'positive' | 'uncertain' | 'alert';
  }[];
}

export interface ValidationEntry {
  id: string;
  timestamp: string;
  caregiverName: string;
  actionLabel: string;
  note: string;
  moodLabel: string;
  situationsCount: number;
}

export interface TriageResult {
  status: 'reassured' | 'follow_up' | 'alert_triggered';
  aiSpokenReply: string;
  detectedIssue: string;
  alertLevel: AlertLevel;
  pagerCode: string;
  caregiverSummary: string;
  suggestedAction: CaregiverActionId;
}
