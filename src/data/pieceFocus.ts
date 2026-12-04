import type { HardwareLayerId } from '../types';
import { PIECE_CUTOUTS } from './pieces.generated';

/** Point de visée (en % de l'image éclatée 16:9) et zoom caméra pour chaque pièce. */
export interface PieceFocus {
  x: number;
  y: number;
  zoom: number;
}

const MIN_ZOOM = 1.35;
const MAX_ZOOM = 2.3; // au-delà, la source 1080p devient molle en projection

// L'anneau est minuscule : on impose le zoom plutôt que de le déduire de sa taille.
const MANUAL: Partial<Record<HardwareLayerId, Partial<PieceFocus>>> = {
  halo: { zoom: 2.3 },
};

function fromCutouts(id: HardwareLayerId): PieceFocus {
  const parts = PIECE_CUTOUTS[id];
  const left = Math.min(...parts.map((p) => p.left));
  const top = Math.min(...parts.map((p) => p.top));
  const right = Math.max(...parts.map((p) => p.left + p.width));
  const bottom = Math.max(...parts.map((p) => p.top + p.height));
  const w = right - left;
  const h = bottom - top;
  const fit = Math.min(55 / w, 55 / h);
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    zoom: Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, fit)),
    ...MANUAL[id],
  };
}

const IDS: HardwareLayerId[] = ['shell', 'halo', 'display', 'radar', 'compute', 'speakers', 'microphone'];

export const PIECE_FOCUS = Object.fromEntries(
  IDS.map((id) => [id, fromCutouts(id)]),
) as Record<HardwareLayerId, PieceFocus>;
