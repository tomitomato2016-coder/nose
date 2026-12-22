export interface MemoryCard {
  uid: string;
  pairId: string;
  title: string;
  src: string;
  flipped: boolean;
  matched: boolean;
}

export interface MemorySeedItem {
  pairId: string;
  title: string;
  src: string;
}

export function createMemoryDeck(
  items: MemorySeedItem[],
  rng: () => number = Math.random
): MemoryCard[] {
  const cards: MemoryCard[] = [];
  for (const item of items) {
    cards.push(
      {
        uid: `${item.pairId}-a`,
        pairId: item.pairId,
        title: item.title,
        src: item.src,
        flipped: false,
        matched: false,
      },
      {
        uid: `${item.pairId}-b`,
        pairId: item.pairId,
        title: item.title,
        src: item.src,
        flipped: false,
        matched: false,
      }
    );
  }
  // Fisher-Yates shuffle
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = cards[i];
    cards[i] = cards[j];
    cards[j] = temp;
  }
  return cards;
}

export function canFlipCard(cards: MemoryCard[], uid: string, openUids: string[]): boolean {
  if (openUids.length >= 2) return false;
  if (openUids.includes(uid)) return false;
  const target = cards.find((c) => c.uid === uid);
  return Boolean(target && !target.matched && !target.flipped);
}

export function isMatchingPair(cards: MemoryCard[], firstUid: string, secondUid: string): boolean {
  if (firstUid === secondUid) return false;
  const a = cards.find((c) => c.uid === firstUid);
  const b = cards.find((c) => c.uid === secondUid);
  return Boolean(a && b && a.pairId === b.pairId);
}

export function isMemoryWon(cards: MemoryCard[]): boolean {
  return cards.length > 0 && cards.every((card) => card.matched);
}
