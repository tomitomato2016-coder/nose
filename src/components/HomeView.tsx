import { ArrowRight, Gamepad2, Images, MapPin, Quote } from 'lucide-react';
import type { RioPhoto } from '../data/rioGallegos';
import { createInitialCuris } from '../lib/sandbox';
import { CuriSprite } from './CuriSprite';
import type { AppSection } from './TopBar';

interface HomeViewProps {
  backdrops: RioPhoto[];
  activeBackdrop: RioPhoto;
  onSelectBackdrop: (photo: RioPhoto) => void;
  onNavigate: (section: AppSection) => void;
}

const PEEK_CURIS = createInitialCuris().slice(0, 2);

export function HomeView({
  backdrops,
  activeBackdrop,
  onSelectBackdrop,
  onNavigate,
}: HomeViewProps) {
  return (
    <section className="animate-soft-fade mx-auto flex min-h-[calc(100vh-4.5rem)] w-full max-w-7xl flex-col justify-between px-5 pb-16 pt-10 sm:px-8 sm:pt-16 lg:pb-12">
      {/* Punchy, low-text hero */}
      <div className="my-auto max-w-4xl">
        <div className="mb-3 flex items-center gap-3">
          <p className="text-sm font-medium tracking-wide text-[#f3c86b]">
            Santa Cruz · Patagonia
          </p>
          <div className="flex -space-x-2" aria-hidden="true">
            {PEEK_CURIS.map((c) => (
              <CuriSprite key={c.id} curi={c} windTilt={16} size={30} />
            ))}
          </div>
        </div>

        <h1
          className="font-display text-balance font-semibold leading-[1.06] tracking-tight text-white"
          style={{ fontSize: 'clamp(2.5rem, 5.4vw, 4.7rem)' }}
        >
          Bienvenido a Río Gallegos
        </h1>

        <p className="mt-3 max-w-lg text-base text-white/85 sm:text-lg">
          Fotos reales, Street View con dibujitos, música y mini-juegos.
        </p>

        {/* The 3 exact requested buttons */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate('images')}
            className="group flex min-h-[116px] flex-col justify-between rounded-xl border border-white/20 bg-[#0d1c2b]/70 p-5 text-left backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f3c86b]/75 hover:bg-[#102538]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
          >
            <div className="flex items-center justify-between text-[#f3c86b]">
              <Images className="h-5 w-5" aria-hidden="true" />
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
            <span className="font-display mt-4 text-[1.08rem] font-medium leading-snug text-white">
              Imágenes de Río Gallegos
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('phrases')}
            className="group flex min-h-[116px] flex-col justify-between rounded-xl border border-white/20 bg-[#0d1c2b]/70 p-5 text-left backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f3c86b]/75 hover:bg-[#102538]/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
          >
            <div className="flex items-center justify-between text-[#49a4bd]">
              <Quote className="h-5 w-5" aria-hidden="true" />
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
            <span className="font-display mt-4 text-[1.08rem] font-medium leading-snug text-white">
              Frases
            </span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('games')}
            className="group flex min-h-[116px] flex-col justify-between rounded-xl border border-[#f3c86b]/45 bg-[#122638]/80 p-5 text-left backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f3c86b] hover:bg-[#163147]/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
          >
            <div className="flex items-center justify-between text-[#f3c86b]">
              <Gamepad2 className="h-5 w-5" aria-hidden="true" />
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
            <span className="font-display mt-4 text-[1.08rem] font-medium leading-snug text-white">
              Juegos
            </span>
          </button>
        </div>

        {/* Direct lively Street View & Real Map shortcut */}
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="mt-4 inline-flex items-center gap-2.5 rounded-xl border border-white/25 bg-[#f3c86b] px-5 py-3 text-sm font-semibold text-[#0c1722] shadow-lg transition-transform duration-150 hover:-translate-y-0.5 hover:bg-[#f7d88e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          <MapPin className="h-4 w-4" aria-hidden="true" />
          Recorrer Street View con personitas
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Bottom real photo backdrop selector */}
      <div className="mt-10 flex flex-col gap-4 border-t border-white/15 pt-5 sm:flex-row sm:items-end sm:justify-between sm:pl-36 lg:pl-40">
        <div>
          <p className="text-sm font-medium text-white">{activeBackdrop.title}</p>
          <p className="text-xs text-white/70">
            {activeBackdrop.location} · {activeBackdrop.credit}
          </p>
        </div>

        <div
          role="group"
          aria-label="Seleccionar fondo de paisaje"
          className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#0b1622]/60 p-1 backdrop-blur-sm"
        >
          {backdrops.map((photo) => {
            const isSelected = photo.id === activeBackdrop.id;
            const shortLabel =
              photo.id === 'atardecer-rg'
                ? 'Atardecer'
                : photo.id === 'ria-marea-baja'
                  ? 'La Ría'
                  : photo.id === 'costanera-cartel'
                    ? 'Costanera'
                    : 'Faro';
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => onSelectBackdrop(photo)}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] ${
                  isSelected
                    ? 'bg-white text-[#0c1722]'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
