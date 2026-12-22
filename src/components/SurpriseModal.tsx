import { useState } from 'react';
import { Award, Check, Coins, Coffee, Gift, Mail, Printer, RotateCcw, X } from 'lucide-react';
import { PRIZE_OPTIONS, type PrizeId } from '../data/rioGallegos';
import type { SecretProgressState } from '../lib/progress';

interface SurpriseModalProps {
  progress: SecretProgressState;
  onClaimPrize: (prizeId: PrizeId, winnerName: string) => void;
  onClose: () => void;
  onResetAll: () => void;
}

const PRIZE_ICONS: Record<PrizeId, typeof Coins> = {
  coins: Coins,
  medal: Award,
  postcard: Mail,
  'mate-voucher': Coffee,
};

const CONFETTI_PIECES = Array.from({ length: 28 }).map((_, i) => ({
  id: i,
  left: `${(i * 3.7 + 2) % 96}%`,
  color: i % 3 === 0 ? '#f3c86b' : i % 3 === 1 ? '#49a4bd' : '#f8fafc',
  drift: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 5) * 14)}px`,
  delay: `${(i % 7) * 0.14}s`,
  duration: `${3.0 + (i % 4) * 0.45}s`,
}));

export function SurpriseModal({
  progress,
  onClaimPrize,
  onClose,
  onResetAll,
}: SurpriseModalProps) {
  const [selectedPrize, setSelectedPrize] = useState<PrizeId>(
    progress.claimedPrize ?? 'coins'
  );
  const [nameInput, setNameInput] = useState(progress.winnerName);

  const isClaimed = progress.claimedPrize !== null;
  const activeOption =
    PRIZE_OPTIONS.find((p) => p.id === (progress.claimedPrize ?? selectedPrize)) ??
    PRIZE_OPTIONS[0];
  const ActiveIcon = PRIZE_ICONS[activeOption.id];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onClaimPrize(selectedPrize, nameInput);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Sorpresa final y premio especial"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#060d14]/88 p-4 backdrop-blur-md sm:p-6"
    >
      {/* Delicate golden confetti */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        {CONFETTI_PIECES.map((piece) => (
          <span
            key={piece.id}
            className="animate-confetti absolute -top-4 h-2.5 w-2 rounded-sm opacity-90"
            style={
              {
                left: piece.left,
                backgroundColor: piece.color,
                '--drift': piece.drift,
                '--delay': piece.delay,
                '--duration': piece.duration,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <div className="animate-modal-in relative my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#f3c86b]/45 bg-[#0e1e2e] shadow-2xl">
        <button
          type="button"
          aria-label="Cerrar sorpresa"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
        >
          <X className="h-5 w-5" />
        </button>

        {isClaimed ? (
          <div className="p-6 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#f3c86b]/60 bg-[#f3c86b]/15 text-[#f3c86b]">
              <ActiveIcon className="h-8 w-8" aria-hidden="true" />
            </div>

            <p className="mt-4 text-xs font-medium tracking-wide text-[#f3c86b]">
              3/3 · Premio especial reclamado
            </p>
            <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
              {activeOption.title}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/80">
              ¡Felicitaciones, <strong className="text-white">{progress.winnerName}</strong>!
              Este regalo es tuyo por descubrir el secreto de Río Gallegos.
            </p>

            {/* Reward Ticket / Certificate Card */}
            <div className="mx-auto mt-7 max-w-md rounded-xl border border-[#f3c86b]/40 bg-gradient-to-br from-[#142c42] to-[#0d1c2b] p-5 text-left">
              <div className="flex items-center justify-between text-xs text-white/65">
                <span>Río Gallegos · Santa Cruz</span>
                <span className="tabular-nums text-[#f3c86b]">
                  Código {progress.voucherCode}
                </span>
              </div>
              <p className="font-display mt-3 text-xl font-medium text-white">
                {activeOption.title}
              </p>
              <p className="mt-1 text-sm text-white/75">{activeOption.subtitle}</p>
              {progress.claimedPrize === 'coins' && (
                <div className="mt-4 flex items-center gap-2 border-t border-white/12 pt-3 text-sm font-semibold tabular-nums text-[#f3c86b]">
                  <Coins className="h-4 w-4" aria-hidden="true" />
                  Saldo acreditado: {progress.coins.toLocaleString('es-AR')} monedas
                </div>
              )}
              {progress.claimedPrize !== 'coins' && (
                <div className="mt-4 border-t border-white/12 pt-3 text-xs text-white/70">
                  Otorgado a: <strong className="text-white">{progress.winnerName}</strong>
                </div>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir / guardar
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-[#f3c86b] px-5 py-2.5 text-sm font-semibold text-[#0c1722] hover:bg-[#f7d88e]"
              >
                Seguir explorando
              </button>
            </div>

            <button
              type="button"
              onClick={onResetAll}
              className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/55 transition-colors hover:text-white/85"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reiniciar recorrido secreto
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8">
            <div className="pr-10">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#f3c86b]">
                <Gift className="h-4 w-4" aria-hidden="true" />
                3/3 · Completado
              </p>
              <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-4xl">
                ¡Sorpresa final!
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                Completaste los tres juegos sin darte cuenta. Como ganador tenés un{' '}
                <strong className="text-[#f3c86b]">premio especial</strong>: elegí tu
                regalo acá abajo.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {PRIZE_OPTIONS.map((prize) => {
                const Icon = PRIZE_ICONS[prize.id];
                const active = selectedPrize === prize.id;
                return (
                  <button
                    key={prize.id}
                    type="button"
                    onClick={() => setSelectedPrize(prize.id)}
                    aria-pressed={active}
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] ${
                      active
                        ? 'border-[#f3c86b] bg-[#f3c86b]/14'
                        : 'border-white/15 bg-white/5 hover:border-white/35'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={active ? 'text-[#f3c86b]' : 'text-white/75'}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      {active ? (
                        <Check className="h-4 w-4 text-[#f3c86b]" aria-hidden="true" />
                      ) : (
                        <span className="text-[11px] text-white/55">
                          {prize.highlight}
                        </span>
                      )}
                    </div>
                    <p className="font-display mt-3 text-lg font-medium text-white">
                      {prize.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/70">
                      {prize.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <label
                htmlFor="winner-name"
                className="block text-xs font-medium text-white/80"
              >
                Tu nombre para el premio (opcional)
              </label>
              <input
                id="winner-name"
                type="text"
                maxLength={40}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Ej: Valentina, Lucas..."
                className="mt-2 w-full rounded-lg border border-white/20 bg-[#08131d]/75 px-3.5 py-2.5 text-sm text-white placeholder-white/40 focus:border-[#f3c86b] focus:outline-none focus:ring-2 focus:ring-[#f3c86b]/40"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/20 bg-transparent px-4 py-2.5 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
              >
                Más tarde
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#f3c86b] px-6 py-2.5 text-sm font-semibold text-[#0c1722] transition-colors hover:bg-[#f7d88e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Reclamar regalo
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
