import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Image as ImageIcon, Monitor, X } from 'lucide-react';
import { RIO_PHOTOS, type PhotoCategory, type RioPhoto } from '../data/rioGallegos';

interface GalleryViewProps {
  activeBackdropId: string;
  onSetBackdrop: (photo: RioPhoto) => void;
}

const FILTER_TABS: { id: 'todas' | PhotoCategory; label: string }[] = [
  { id: 'todas', label: 'Todas' },
  { id: 'paisajes', label: 'Paisajes' },
  { id: 'ciudad', label: 'Ciudad' },
  { id: 'fauna', label: 'Fauna' },
];

export function GalleryView({ activeBackdropId, onSetBackdrop }: GalleryViewProps) {
  const [filter, setFilter] = useState<'todas' | PhotoCategory>('todas');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [brokenIds, setBrokenIds] = useState<Record<string, boolean>>({});

  const visiblePhotos =
    filter === 'todas'
      ? RIO_PHOTOS
      : RIO_PHOTOS.filter((photo) => photo.category === filter);

  const activePhoto = selectedIndex !== null ? visiblePhotos[selectedIndex] ?? null : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePhotos.length
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev - 1 + visiblePhotos.length) % visiblePhotos.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex, visiblePhotos.length]);

  return (
    <section className="animate-soft-fade mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
      <div className="flex flex-col gap-6 border-b border-white/15 pb-7 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#f3c86b]">Fotos reales · Wikimedia Commons</p>
          <h1
            className="font-display mt-1 font-semibold tracking-tight text-white"
            style={{ fontSize: 'clamp(2rem, 4vw, 3.25rem)' }}
          >
            Imágenes de Río Gallegos
          </h1>
          <p className="mt-1.5 text-sm text-white/80">
            Tocá cualquier foto real para verla en grande o ponerla de fondo.
          </p>
        </div>

        {/* Interactive filter tabs */}
        <div
          role="tablist"
          aria-label="Filtrar fotografías"
          className="inline-flex w-fit items-center gap-1 rounded-lg bg-[#0b1622]/70 p-1 backdrop-blur-md"
        >
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setFilter(tab.id);
                  setSelectedIndex(null);
                }}
                className={`whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b] ${
                  active
                    ? 'bg-white text-[#0c1722]'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Media-first Balanced Magazine Grid */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {visiblePhotos.map((photo, index) => {
          const isCurrentBackdrop = photo.id === activeBackdropId;
          const hasError = Boolean(brokenIds[photo.id]);

          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              className="group relative overflow-hidden rounded-xl border border-white/15 bg-[#0e1c2a]/70 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#f3c86b]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#122536]">
                {hasError ? (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#163147] via-[#0e2030] to-[#0a141e] p-6 text-center text-white/70">
                    <ImageIcon className="mb-2 h-8 w-8 opacity-70" />
                    <span className="font-display text-lg text-white">{photo.title}</span>
                  </div>
                ) : (
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenIds((prev) => ({ ...prev, [photo.id]: true }))
                    }
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08111a]/90 via-[#08111a]/25 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-white/75">
                    <span>{photo.categoryLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{photo.location}</span>
                    {isCurrentBackdrop && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#f3c86b]">Fondo actual</span>
                      </>
                    )}
                  </div>
                  <h2 className="font-display mt-1 text-xl font-medium text-white sm:text-2xl">
                    {photo.title}
                  </h2>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Fullscreen Lightbox */}
      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060d14]/92 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="animate-modal-in relative w-full max-w-5xl overflow-hidden rounded-2xl border border-white/15 bg-[#0e1d2b] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] w-full bg-[#09131c]">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                aria-label="Cerrar imagen"
                onClick={() => setSelectedIndex(null)}
                className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#08111a]/75 text-white transition-colors hover:bg-[#08111a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
              >
                <X className="h-5 w-5" />
              </button>

              {visiblePhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Imagen anterior"
                    onClick={() =>
                      setSelectedIndex(
                        ((selectedIndex ?? 0) - 1 + visiblePhotos.length) %
                          visiblePhotos.length
                      )
                    }
                    className="absolute left-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#08111a]/70 text-white transition-colors hover:bg-[#08111a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Siguiente imagen"
                    onClick={() =>
                      setSelectedIndex(((selectedIndex ?? 0) + 1) % visiblePhotos.length)
                    }
                    className="absolute right-4 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-[#08111a]/70 text-white transition-colors hover:bg-[#08111a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3c86b]"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs text-[#f3c86b]">
                  {activePhoto.categoryLabel} · {activePhoto.location}
                </p>
                <h3 className="font-display mt-1 text-2xl font-semibold text-white">
                  {activePhoto.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/80">
                  {activePhoto.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSetBackdrop(activePhoto)}
                className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#f3c86b] px-4 py-2.5 text-sm font-semibold text-[#0c1722] transition-colors hover:bg-[#f7d88e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <Monitor className="h-4 w-4" aria-hidden="true" />
                {activePhoto.id === activeBackdropId ? 'Fondo activo' : 'Usar como fondo'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
