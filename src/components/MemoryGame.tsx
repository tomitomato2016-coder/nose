import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { RIO_PHOTOS } from '../data/rioGallegos';
import { playMatchChime, playSoftClick } from '../lib/audio';
import {
  canFlipCard,
  createMemoryDeck,
  isMatchingPair,
  isMemoryWon,
  type MemoryCard,
} from '../lib/memoryGame';

interface MemoryGameProps {
  onWin: () => void;
  onBack: () => void;
}

function buildDeck(): MemoryCard[] {
  return createMemoryDeck(
    RIO_PHOTOS.slice(0, 6).map((p) => ({
      pairId: p.id,
      title: p.title,
      src: p.src,
    }))
  );
}

export function MemoryGame({ onWin, onBack }: MemoryGameProps) {
  const [cards, setCards] = useState<MemoryCard[]>(() => buildDeck());
  const [openUids, setOpenUids] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const lockTimerRef = useRef<number | null>(null);
  const winNotifiedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  const matchedPairs = Math.floor(cards.filter((c) => c.matched).length / 2);

  const handleReset = () => {
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
    setCards(buildDeck());
    setOpenUids([]);
    setMoves(0);
    setWon(false);
    winNotifiedRef.current = false;
    playSoftClick();
  };

  const handleFlip = (uid: string) => {
    if (won || !canFlipCard(cards, uid, openUids)) return;
    playSoftClick();

    const nextOpen = [...openUids, uid];
    setCards((prev) =>
      prev.map((card) => (card.uid === uid ? { ...card, flipped: true } : card))
    );
    setOpenUids(nextOpen);

    if (nextOpen.length === 2) {
      setMoves((m) => m + 1);
      const [firstUid, secondUid] = nextOpen;

      if (isMatchingPair(cards, firstUid, secondUid)) {
        playMatchChime();
        const updated = cards.map((card) =>
          card.uid === firstUid || card.uid === secondUid
            ? { ...card, flipped: true, matched: true }
            : card
        );
        setCards(updated);
        setOpenUids([]);

        if (isMemoryWon(updated) && !winNotifiedRef.current) {
          winNotifiedRef.current = true;
          setWon(true);
          window.setTimeout(() => onWin(), 420);
        }
      } else {
        lockTimerRef.current = window.setTimeout(() => {
          setCards((prev) =>
            prev.map((card) =>
              card.uid === firstUid || card.uid === secondUid
                ? { ...card, flipped: false }
                : card
            )
          );
          setOpenUids([]);
          lockTimerRef.current = null;
        }, 720);
      }
    }
  };

  return (
    <div className="animate-soft-fade rounded-2xl border border-white/15 bg-[#0c1a27]/80 p-5 backdrop-blur-md sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">
            Memoria de la Patagonia
          </h2>
          <p className="mt-1 text-xs text-white/70">
            Encontrá las 6 parejas de postales de Río Gallegos.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 text-sm tabular-nums text-white/85">
            <span>
              Parejas: <strong className="text-white">{matchedPairs}/6</strong>
            </span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span>
              Movimientos: <strong className="text-white">{moves}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/20 bg-white/8 px-3 text-xs font-medium text-white transition-colors hover:bg-white/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reiniciar
          </button>
        </div>
      </div>

      {won ? (
        <div className="animate-modal-in my-8 rounded-xl border border-[#f3c86b]/40 bg-[#122638]/85 p-8 text-center">
          <h3 className="font-display text-3xl font-semibold text-white">
            ¡Excelente memoria!
          </h3>
          <p className="mt-2 text-sm text-white/80">
            Completaste las 6 parejas en{' '}
            <strong className="tabular-nums text-[#f3c86b]">{moves}</strong>{' '}
            movimientos.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20"
            >
              Jugar otra vez
            </button>
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg bg-[#f3c86b] px-5 py-2.5 text-sm font-semibold text-[#0c1722] hover:bg-[#f7d88e]"
            >
              Volver a juegos
            </button>
          </div>
        </div>
      ) : (
        <div
          data-testid="memory-grid"
          className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4"
        >
          {cards.map((card, idx) => {
            const faceUp = card.flipped || card.matched;
            return (
              <button
                key={card.uid}
                type="button"
                aria-label={faceUp ? card.title : `Carta oculta ${idx + 1}`}
                aria-pressed={faceUp}
                disabled={card.matched}
                onClick={() => handleFlip(card.uid)}
                className="perspective-800 group relative aspect-[4/3] w-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
              >
                <div
                  className={`preserve-3d relative h-full w-full transition-transform duration-300 ease-out ${
                    faceUp ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Back face */}
                  <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br from-[#17364f] to-[#0f2233] transition-colors group-hover:border-[#f3c86b]/60">
                    <svg
                      viewBox="0 0 32 32"
                      className="h-7 w-7 text-[#f3c86b]/85"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      aria-hidden="true"
                    >
                      <path d="M16 4L19.5 12.5L28 16L19.5 19.5L16 28L12.5 19.5L4 16L12.5 12.5L16 4Z" />
                      <circle cx="16" cy="16" r="2.2" fill="currentColor" />
                    </svg>
                    <span className="mt-1.5 text-[11px] font-medium tracking-wide text-white/60">
                      Sur
                    </span>
                  </div>

                  {/* Front face */}
                  <div
                    className={`backface-hidden rotate-y-180 absolute inset-0 overflow-hidden rounded-xl border ${
                      card.matched ? 'border-[#f3c86b]' : 'border-white/35'
                    }`}
                  >
                    <img
                      src={card.src}
                      alt={card.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071019]/90 via-[#071019]/40 to-transparent px-2 pb-1.5 pt-4"
                    >
                      <span className="block truncate text-[11px] font-medium text-white">
                        {card.title}
                      </span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
