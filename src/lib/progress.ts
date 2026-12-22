import type { PrizeId } from '../data/rioGallegos';

export type GameId = 'memory' | 'trivia' | 'catcher';

export const ALL_GAME_IDS: readonly GameId[] = ['memory', 'trivia', 'catcher'];
export const TOTAL_SECRET_GAMES = ALL_GAME_IDS.length;

export interface SecretProgressState {
  completedGames: GameId[];
  surpriseShown: boolean;
  claimedPrize: PrizeId | null;
  winnerName: string;
  coins: number;
  voucherCode: string | null;
}

export function createInitialProgress(): SecretProgressState {
  return {
    completedGames: [],
    surpriseShown: false,
    claimedPrize: null,
    winnerName: '',
    coins: 0,
    voucherCode: null,
  };
}

export function isValidGameId(value: unknown): value is GameId {
  return typeof value === 'string' && (ALL_GAME_IDS as readonly string[]).includes(value);
}

export function sanitizeProgress(raw: unknown): SecretProgressState {
  if (!raw || typeof raw !== 'object') {
    return createInitialProgress();
  }
  const obj = raw as Record<string, unknown>;
  const completedRaw = Array.isArray(obj.completedGames) ? obj.completedGames : [];
  const uniqueCompleted: GameId[] = [];
  for (const item of completedRaw) {
    if (isValidGameId(item) && !uniqueCompleted.includes(item)) {
      uniqueCompleted.push(item);
    }
  }
  const allowedPrizes: PrizeId[] = ['coins', 'medal', 'postcard', 'mate-voucher'];
  const claimedPrize =
    typeof obj.claimedPrize === 'string' && allowedPrizes.includes(obj.claimedPrize as PrizeId)
      ? (obj.claimedPrize as PrizeId)
      : null;

  return {
    completedGames: uniqueCompleted,
    surpriseShown: Boolean(obj.surpriseShown),
    claimedPrize,
    winnerName: typeof obj.winnerName === 'string' ? obj.winnerName.slice(0, 40) : '',
    coins: typeof obj.coins === 'number' && Number.isFinite(obj.coins) && obj.coins >= 0 ? Math.floor(obj.coins) : 0,
    voucherCode: typeof obj.voucherCode === 'string' ? obj.voucherCode.slice(0, 20) : null,
  };
}

export function markGameCompleted(
  state: SecretProgressState,
  gameId: GameId
): { state: SecretProgressState; newlyCompleted: boolean; justUnlockedSurprise: boolean } {
  if (state.completedGames.includes(gameId)) {
    return { state, newlyCompleted: false, justUnlockedSurprise: false };
  }
  const nextCompleted = [...state.completedGames, gameId];
  const justUnlockedSurprise =
    state.completedGames.length < TOTAL_SECRET_GAMES && nextCompleted.length === TOTAL_SECRET_GAMES;

  return {
    state: {
      ...state,
      completedGames: nextCompleted,
    },
    newlyCompleted: true,
    justUnlockedSurprise,
  };
}

export function shouldShowDiscreetCounter(state: SecretProgressState): boolean {
  return state.completedGames.length > 0;
}

export function getDiscreetLabel(state: SecretProgressState): string {
  const count = Math.min(state.completedGames.length, TOTAL_SECRET_GAMES);
  return `${count}/${TOTAL_SECRET_GAMES}`;
}

export function isSurpriseUnlocked(state: SecretProgressState): boolean {
  return state.completedGames.length >= TOTAL_SECRET_GAMES;
}

export function generateVoucherCode(seedText: string): string {
  let hash = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    hash ^= seedText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const suffix = Math.abs(hash % 9000 + 1000).toString();
  return `RG-${suffix}`;
}

export function claimPrize(
  state: SecretProgressState,
  prizeId: PrizeId,
  winnerName: string,
  codeSeed = 'RIO-GALLEGOS'
): SecretProgressState {
  if (!isSurpriseUnlocked(state)) {
    return state;
  }
  const cleanName = winnerName.trim().slice(0, 40) || 'Invitado de honor';
  const coinBonus = prizeId === 'coins' && state.claimedPrize !== 'coins' ? 1000 : 0;
  return {
    ...state,
    claimedPrize: prizeId,
    winnerName: cleanName,
    coins: state.coins + coinBonus,
    surpriseShown: true,
    voucherCode: state.voucherCode ?? generateVoucherCode(`${codeSeed}-${prizeId}-${cleanName}`),
  };
}
