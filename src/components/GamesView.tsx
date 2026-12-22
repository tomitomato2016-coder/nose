import { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Coins,
  Coffee,
  Gamepad2,
  Gift,
  HelpCircle,
  LayoutGrid,
} from 'lucide-react';
import type { GameId } from '../lib/progress';
import { CatcherGame } from './CatcherGame';
import { MemoryGame } from './MemoryGame';
import { TriviaGame } from './TriviaGame';

interface GamesViewProps {
  completedGames: GameId[];
  surpriseUnlocked: boolean;
  coins: number;
  onCompleteGame: (gameId: GameId) => void;
  onOpenSurprise: () => void;
}

const GAMES_META: {
  id: GameId;
  title: string;
  subtitle: string;
  description: string;
  cta: string;
  icon: typeof LayoutGrid;
}[] = [
  {
    id: 'memory',
    title: 'Memoria de la Patagonia',
    subtitle: '6 parejas de postales',
    description:
      'Encontrá las fotos iguales del Parque Urbano, la Ría, el Faro y los pingüinos.',
    cta: 'Jugar memoria',
    icon: LayoutGrid,
  },
  {
    id: 'trivia',
    title: 'Trivia Galleguense',
    subtitle: '5 preguntas rápidas',
    description:
      'Poné a prueba cuánto conocés de Río Gallegos y sus paisajes más conocidos.',
    cta: 'Jugar trivia',
    icon: HelpCircle,
  },
  {
    id: 'catcher',
    title: 'Atrapa los Mates',
    subtitle: 'Desafío en la Costanera',
    description:
      'Mové la bandeja para juntar 10 mates, medialunas y monedas esquivando las piedras.',
    cta: 'Jugar desafío',
    icon: Coffee,
  },
];

export function GamesView({
  completedGames,
  surpriseUnlocked,
  coins,
  onCompleteGame,
  onOpenSurprise,
}: GamesViewProps) {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);

  return (
    <section className="animate-soft-fade mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col gap-5 border-b border-white/15 pb-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#f3c86b]">Pasatiempos locales</p>
          <h1
            className="font-display mt-2 text-balance font-semibold tracking-tight text-white"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
          >
            Juegos
          </h1>
          <p className="mt-2 max-w-xl text-sm text-white/80 sm:text-base">
            Elegí cualquiera de estos mini-juegos para pasar un buen rato recorriendo
            Río Gallegos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {coins > 0 && (
            <div className="inline-flex items-center gap-2 rounded-lg border border-[#f3c86b]/45 bg-[#122638]/80 px-3.5 py-2 text-sm font-semibold tabular-nums text-[#f3c86b]">
              <Coins className="h-4 w-4" aria-hidden="true" />
              {coins.toLocaleString('es-AR')} monedas
            </div>
          )}

          {surpriseUnlocked && (
            <button
              type="button"
              onClick={onOpenSurprise}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#f3c86b] px-4 py-2 text-sm font-semibold text-[#0c1722] transition-colors hover:bg-[#f7d88e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Gift className="h-4 w-4" aria-hidden="true" />
              Ver mi premio
            </button>
          )}
        </div>
      </div>

      {activeGame ? (
        <div className="mt-7">
          <button
            type="button"
            onClick={() => setActiveGame(null)}
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-white/80 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver a los juegos
          </button>

          {activeGame === 'memory' && (
            <MemoryGame
              onWin={() => onCompleteGame('memory')}
              onBack={() => setActiveGame(null)}
            />
          )}
          {activeGame === 'trivia' && (
            <TriviaGame
              onWin={() => onCompleteGame('trivia')}
              onBack={() => setActiveGame(null)}
            />
          )}
          {activeGame === 'catcher' && (
            <CatcherGame
              onWin={() => onCompleteGame('catcher')}
              onBack={() => setActiveGame(null)}
            />
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {GAMES_META.map((game) => {
            const Icon = game.icon;
            const isDone = completedGames.includes(game.id);

            return (
              <article
                key={game.id}
                className="flex flex-col justify-between rounded-2xl border border-white/15 bg-[#0c1a27]/74 p-6 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f3c86b]/55"
              >
                <div>
                  <div className="flex items-center justify-between text-[#f3c86b]">
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    {isDone && (
                      <span
                        title="Completado"
                        className="inline-flex items-center gap-1 text-xs font-medium text-emerald-300"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Listo
                      </span>
                    )}
                  </div>
                  <p className="mt-5 text-xs text-white/65">{game.subtitle}</p>
                  <h2 className="font-display mt-1 text-2xl font-medium text-white">
                    {game.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/78">
                    {game.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveGame(game.id)}
                  className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#f3c86b] px-4 py-2.5 text-sm font-semibold text-[#0c1722] transition-colors hover:bg-[#f7d88e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                  {game.cta}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
