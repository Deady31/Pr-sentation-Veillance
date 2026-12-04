export type MoodId = 'serein' | 'fragile' | 'inquiet';

export type SituationId =
  | 'etourdissement'
  | 'sol-glissant'
  | 'fatigue-jambes'
  | 'eclairage-nuit'
  | 'besoin-appui'
  | 'inconfort-traitement';

export type RoomScenarioId =
  | 'calme'
  | 'lever-nocturne'
  | 'hesitation-lit'
  | 'marche-lente';

export type HardwareLayerId =
  | 'shell'
  | 'halo'
  | 'display'
  | 'radar'
  | 'compute'
  | 'speakers'
  | 'microphone';

export type CaregiverActionId =
  | 'passer-chambre'
  | 'ajuster-eclairage'
  | 'echanger-patient'
  | 'cloturer-suivi';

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
  markerX: number; // percentage X on 16:9 exploded render
  markerY: number; // percentage Y on 16:9 exploded render
  zoom: number; // cinematic camera zoom factor on focus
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

export interface LocalMediaConfig {
  mode: 'renders' | 'video' | 'sequence';
  videoUrl: string | null;
  videoName: string | null;
  sequenceUrls: string[];
}
