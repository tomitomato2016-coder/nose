export type FallingItemKind = 'mate' | 'coin' | 'medialuna' | 'rock';

export interface FallingItem {
  id: number;
  kind: FallingItemKind;
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  speed: number; // normalized height per second
  drift: number; // horizontal wind sway per second
  radius: number; // normalized width approximation
  rotation: number;
  rotSpeed: number;
}

export const CATCHER_TARGET_SCORE = 10;
export const CATCHER_MAX_HEARTS = 3;
export const BASKET_WIDTH = 0.17;
export const BASKET_Y = 0.87;

export function clampBasketX(x: number): number {
  const half = BASKET_WIDTH / 2;
  return Math.max(half + 0.02, Math.min(1 - half - 0.02, x));
}

export function createFallingItem(id: number, rng: () => number = Math.random): FallingItem {
  const roll = rng();
  let kind: FallingItemKind = 'mate';
  if (roll < 0.24) kind = 'rock';
  else if (roll < 0.48) kind = 'coin';
  else if (roll < 0.72) kind = 'medialuna';
  else kind = 'mate';

  return {
    id,
    kind,
    x: 0.09 + rng() * 0.82,
    y: -0.06,
    speed: (kind === 'rock' ? 0.30 : 0.25) + rng() * 0.16,
    drift: (rng() - 0.5) * 0.08,
    radius: kind === 'rock' ? 0.036 : 0.04,
    rotation: (rng() - 0.5) * 0.4,
    rotSpeed: (rng() - 0.5) * 1.4,
  };
}

export function checkCatchCollision(
  item: FallingItem,
  basketX: number
): boolean {
  const halfWidth = BASKET_WIDTH / 2 + 0.025;
  const hitX = Math.abs(item.x - basketX) <= halfWidth;
  const hitY = item.y + item.radius >= BASKET_Y - 0.03 && item.y - item.radius <= BASKET_Y + 0.04;
  return hitX && hitY;
}

export function evaluateCatcherOutcome(
  score: number,
  hearts: number
): 'playing' | 'victory' | 'defeat' {
  if (score >= CATCHER_TARGET_SCORE) return 'victory';
  if (hearts <= 0) return 'defeat';
  return 'playing';
}
