import { useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { TRIVIA_QUESTIONS } from '../data/rioGallegos';
import { playMatchChime, playSoftClick } from '../lib/audio';

interface TriviaGameProps {
  onWin: () => void;
  onBack: () => void;
}

export function TriviaGame({ onWin, onBack }: TriviaGameProps) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const winNotifiedRef = useRef(false);

  const current = TRIVIA_QUESTIONS[index];
  const passed = score >= 3;

  const handleSelect = (optionIdx: number) => {
    if (selected !== null) return;
    setSelected(optionIdx);
    const isCorrect = optionIdx === current.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 1);
      playMatchChime();
    } else {
      playSoftClick();
    }
  };

  const handleNext = () => {
    if (index + 1 < TRIVIA_QUESTIONS.length) {
      setIndex((i) => i + 1);
      setSelected(null);
      playSoftClick();
    } else {
      setFinished(true);
      if (score >= 3 && !winNotifiedRef.current) {
        winNotifiedRef.current = true;
        window.setTimeout(() => onWin(), 350);
      }
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    winNotifiedRef.current = false;
    playSoftClick();
  };

  return (
    <div className="animate-soft-fade rounded-2xl border border-white/15 bg-[#0c1a27]/80 p-5 backdrop-blur-md sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">
            Trivia Galleguense
          </h2>
          <p className="mt-1 text-xs text-white/70">
            Respondé bien al menos 3 de 5 preguntas sobre la ciudad.
          </p>
        </div>

        <div className="flex items-center gap-3 text-sm tabular-nums text-white/85">
          <span>
            Pregunta{' '}
            <strong className="text-white">
              {finished ? TRIVIA_QUESTIONS.length : index + 1}/{TRIVIA_QUESTIONS.length}
            </strong>
          </span>
          <span aria-hidden="true" className="text-white/30">
            ·
          </span>
          <span>
            Aciertos: <strong className="text-[#f3c86b]">{score}</strong>
          </span>
        </div>
      </div>

      {finished ? (
        <div className="animate-modal-in my-8 rounded-xl border border-white/15 bg-[#122638]/85 p-8 text-center">
          <h3 className="font-display text-3xl font-semibold text-white">
            {passed ? '¡Gran conocimiento del sur!' : '¡Casi lo lográs!'}
          </h3>
          <p className="mt-2 text-sm text-white/80">
            Acertaste{' '}
            <strong className="tabular-nums text-[#f3c86b]">
              {score} de {TRIVIA_QUESTIONS.length}
            </strong>{' '}
            preguntas sobre Río Gallegos.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reintentar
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
        <div className="mt-6 max-w-2xl">
          {/* Question progress bar */}
          <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-[#f3c86b] transition-transform duration-300 origin-left"
              style={{
                transform: `scaleX(${(index + (selected !== null ? 1 : 0)) / TRIVIA_QUESTIONS.length})`,
              }}
            />
          </div>

          <h3 className="font-display text-2xl font-medium leading-snug text-white sm:text-[1.7rem]">
            {current.question}
          </h3>

          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {current.options.map((option, optIdx) => {
              const isSelected = selected === optIdx;
              const isCorrect = optIdx === current.correctIndex;
              let styleClass =
                'border-white/18 bg-white/6 text-white hover:border-[#f3c86b]/65 hover:bg-white/12';

              if (selected !== null) {
                if (isCorrect) {
                  styleClass =
                    'border-emerald-400/75 bg-emerald-500/20 text-white';
                } else if (isSelected && !isCorrect) {
                  styleClass = 'border-rose-400/75 bg-rose-500/20 text-white/90';
                } else {
                  styleClass = 'border-white/10 bg-white/3 text-white/45';
                }
              }

              return (
                <button
                  key={option}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => handleSelect(optIdx)}
                  className={`flex min-h-[54px] items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] ${styleClass}`}
                >
                  <span>{option}</span>
                  {selected !== null && isCorrect && (
                    <Check className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                  )}
                  {selected !== null && isSelected && !isCorrect && (
                    <X className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="animate-soft-fade mt-6 flex flex-col gap-4 rounded-xl border border-white/12 bg-white/6 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm leading-relaxed text-white/85">
                <strong
                  className={
                    selected === current.correctIndex
                      ? 'text-emerald-300'
                      : 'text-[#f3c86b]'
                  }
                >
                  {selected === current.correctIndex ? '¡Correcto! ' : 'Buen intento: '}
                </strong>
                {current.fact}
              </p>
              <button
                type="button"
                onClick={handleNext}
                className="shrink-0 whitespace-nowrap rounded-lg bg-[#f3c86b] px-5 py-2.5 text-sm font-semibold text-[#0c1722] transition-colors hover:bg-[#f7d88e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {index + 1 < TRIVIA_QUESTIONS.length ? 'Siguiente' : 'Ver resultado'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
