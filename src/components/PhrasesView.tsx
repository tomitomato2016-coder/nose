import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Copy, Heart, Shuffle } from 'lucide-react';
import { PHRASE_THEMES, RIO_PHRASES, type PhraseTheme } from '../data/rioGallegos';

interface PhrasesViewProps {
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
}

export function PhrasesView({ favoriteIds, onToggleFavorite }: PhrasesViewProps) {
  const [theme, setTheme] = useState<PhraseTheme>('todas');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [spotlightId, setSpotlightId] = useState<string>(RIO_PHRASES[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return RIO_PHRASES.filter((phrase) => {
      if (onlyFavorites && !favoriteIds.includes(phrase.id)) return false;
      if (theme !== 'todas' && phrase.theme !== theme) return false;
      return true;
    });
  }, [theme, onlyFavorites, favoriteIds]);

  const currentIndex = Math.max(
    0,
    filtered.findIndex((p) => p.id === spotlightId)
  );
  const spotlight = filtered[currentIndex] ?? null;

  const handleCopy = async (id: string, text: string, author: string) => {
    try {
      await navigator.clipboard.writeText(`"${text}" — ${author}`);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1800);
  };

  const handleRandom = () => {
    if (filtered.length <= 1) return;
    const pool = filtered.filter((p) => p.id !== spotlight?.id);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) setSpotlightId(pick.id);
  };

  return (
    <section className="animate-soft-fade mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col gap-5 border-b border-white/15 pb-7">
        <div>
          <p className="text-sm font-medium text-[#f3c86b]">Palabras del sur</p>
          <h1
            className="font-display mt-2 font-semibold tracking-tight text-white"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
          >
            Frases de Río Gallegos
          </h1>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filtrar frases por tema"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0b1622]/70 p-1 backdrop-blur-md"
          >
            {PHRASE_THEMES.map((item) => {
              const active = theme === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTheme(item.id);
                    setOnlyFavorites(false);
                  }}
                  className={`whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] ${
                    active && !onlyFavorites
                      ? 'bg-white text-[#0c1722]'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setOnlyFavorites((prev) => !prev)}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] ${
              onlyFavorites
                ? 'border-[#f3c86b] bg-[#f3c86b] text-[#0c1722]'
                : 'border-white/20 bg-[#0b1622]/70 text-white/85 hover:bg-white/10'
            }`}
          >
            <Heart
              className="h-3.5 w-3.5"
              fill={onlyFavorites ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
            Favoritas ({favoriteIds.length})
          </button>
        </div>
      </div>

      {/* Featured Phrase Spotlight */}
      {spotlight ? (
        <div className="mt-8 rounded-2xl border border-white/15 bg-[#0d1c2b]/72 p-7 backdrop-blur-md sm:p-10">
          <div className="flex items-center justify-between gap-4 text-xs text-white/70">
            <span>{spotlight.themeLabel}</span>
            <span className="tabular-nums">
              {currentIndex + 1} / {filtered.length}
            </span>
          </div>

          <blockquote className="font-display mt-6 max-w-3xl text-balance text-2xl font-medium leading-[1.28] text-white sm:text-4xl">
            “{spotlight.text}”
          </blockquote>

          <p className="mt-5 text-sm font-medium text-[#f3c86b]">{spotlight.author}</p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Frase anterior"
                onClick={() => {
                  const prevIdx = (currentIndex - 1 + filtered.length) % filtered.length;
                  setSpotlightId(filtered[prevIdx].id);
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/8 text-white transition-colors hover:bg-white/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Siguiente frase"
                onClick={() => {
                  const nextIdx = (currentIndex + 1) % filtered.length;
                  setSpotlightId(filtered[nextIdx].id);
                }}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/8 text-white transition-colors hover:bg-white/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleRandom}
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border border-white/20 bg-white/8 px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
                Otra frase
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleFavorite(spotlight.id)}
                className={`inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg border px-3.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] ${
                  favoriteIds.includes(spotlight.id)
                    ? 'border-[#f3c86b] bg-[#f3c86b]/20 text-[#f3c86b]'
                    : 'border-white/20 bg-white/8 text-white hover:bg-white/16'
                }`}
              >
                <Heart
                  className="h-3.5 w-3.5"
                  fill={favoriteIds.includes(spotlight.id) ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
                {favoriteIds.includes(spotlight.id) ? 'Guardada' : 'Guardar'}
              </button>

              <button
                type="button"
                onClick={() => handleCopy(spotlight.id, spotlight.text, spotlight.author)}
                className="inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-lg bg-[#f3c86b] px-4 text-xs font-semibold text-[#0c1722] transition-colors hover:bg-[#f7d88e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                {copiedId === spotlight.id ? (
                  <>
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    Copiada
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    Copiar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-white/15 bg-[#0d1c2b]/70 p-10 text-center backdrop-blur-md">
          <p className="font-display text-xl text-white">
            Todavía no guardaste frases favoritas
          </p>
          <p className="mt-2 text-sm text-white/75">
            Tocá el corazón en cualquier frase para armar tu selección del sur.
          </p>
          <button
            type="button"
            onClick={() => setOnlyFavorites(false)}
            className="mt-5 rounded-lg bg-[#f3c86b] px-4 py-2 text-sm font-semibold text-[#0c1722] hover:bg-[#f7d88e]"
          >
            Ver todas las frases
          </button>
        </div>
      )}

      {/* Editorial Grid of all filtered phrases */}
      {filtered.length > 0 && (
        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((phrase) => {
            const isSelected = phrase.id === spotlight?.id;
            const isFav = favoriteIds.includes(phrase.id);
            return (
              <article
                key={phrase.id}
                className={`flex flex-col justify-between rounded-xl border p-5 backdrop-blur-md transition-colors ${
                  isSelected
                    ? 'border-[#f3c86b]/65 bg-[#122638]/80'
                    : 'border-white/15 bg-[#0c1a27]/68 hover:border-white/30'
                }`}
              >
                <div>
                  <p className="text-xs text-white/60">{phrase.themeLabel}</p>
                  <button
                    type="button"
                    onClick={() => setSpotlightId(phrase.id)}
                    className="mt-2 block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
                  >
                    <p className="font-display text-lg leading-snug text-white">
                      “{phrase.text}”
                    </p>
                  </button>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-xs text-white/70">{phrase.author}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={isFav ? `Quitar de favoritas: ${phrase.author}` : `Guardar favorita: ${phrase.author}`}
                      onClick={() => onToggleFavorite(phrase.id)}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-white/10 ${
                        isFav ? 'text-[#f3c86b]' : 'text-white/65 hover:text-white'
                      }`}
                    >
                      <Heart className="h-4 w-4" fill={isFav ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Copiar frase de ${phrase.author}`}
                      onClick={() => handleCopy(phrase.id, phrase.text, phrase.author)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-white/65 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      {copiedId === phrase.id ? (
                        <Check className="h-4 w-4 text-[#f3c86b]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
