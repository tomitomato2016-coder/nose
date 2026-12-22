import { Menu, X } from 'lucide-react';
import { useState } from 'react';

export type AppSection = 'home' | 'map' | 'images' | 'phrases' | 'games';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  onCycleBackdrop: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'home', label: 'Inicio' },
  { id: 'map', label: 'Mapa' },
  { id: 'images', label: 'Imágenes' },
  { id: 'phrases', label: 'Frases' },
  { id: 'games', label: 'Juegos' },
];

export function TopBar({ activeSection, onNavigate, onCycleBackdrop }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (section: AppSection) => {
    onNavigate(section);
    setMobileOpen(false);
  };

  return (
    <header className="relative z-30 w-full border-b border-white/12 bg-[#0b1622]/55 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-5 py-3.5 sm:px-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight text-white transition-opacity hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
        >
          Río Gallegos
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] ${
                  isActive
                    ? 'text-white'
                    : 'text-white/75 hover:text-white'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px transition-opacity duration-200 ${
                    isActive ? 'bg-[#f3c86b] opacity-100' : 'bg-white/40 opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onCycleBackdrop}
            className="hidden shrink-0 whitespace-nowrap rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] sm:inline-flex"
          >
            Cambiar paisaje
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-white/12 bg-[#0b1622]/95 px-5 py-4 md:hidden">
          <nav aria-label="Menú móvil" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-white/12 text-[#f3c86b]'
                      : 'text-white/85 hover:bg-white/8'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                onCycleBackdrop();
                setMobileOpen(false);
              }}
              className="mt-2 flex min-h-[44px] items-center justify-center rounded-lg border border-white/25 bg-white/10 px-4 text-sm font-medium text-white hover:bg-white/20"
            >
              Cambiar paisaje
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
