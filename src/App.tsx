import { useEffect, useRef, useState } from 'react';
import { GalleryView } from './components/GalleryView';
import { GamesView } from './components/GamesView';
import { HomeView } from './components/HomeView';
import { MusicPlayer } from './components/MusicPlayer';
import { PhrasesView } from './components/PhrasesView';
import { SandboxView } from './components/SandboxView';
import { SurpriseModal } from './components/SurpriseModal';
import { TopBar, type AppSection } from './components/TopBar';
import { BACKDROP_PHOTOS, RIO_PHOTOS, type PrizeId, type RioPhoto } from './data/rioGallegos';
import { playDiscreetCounterTone, playRewardFanfare } from './lib/audio';
import {
  claimPrize,
  createInitialProgress,
  getDiscreetLabel,
  isSurpriseUnlocked,
  markGameCompleted,
  sanitizeProgress,
  shouldShowDiscreetCounter,
  type GameId,
  type SecretProgressState,
} from './lib/progress';

const STORAGE_PROGRESS_KEY = 'rg_welcome_progress_v1';
const STORAGE_FAVS_KEY = 'rg_welcome_fav_phrases_v1';
const STORAGE_BACKDROP_KEY = 'rg_welcome_backdrop_v1';

function loadProgress(): SecretProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
    if (!raw) return createInitialProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return createInitialProgress();
  }
}

function loadFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_FAVS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function loadBackdropId(): string {
  try {
    const raw = window.localStorage.getItem(STORAGE_BACKDROP_KEY);
    if (raw && RIO_PHOTOS.some((p) => p.id === raw)) return raw;
  } catch {
    // ignore storage errors
  }
  return BACKDROP_PHOTOS[0].id;
}

export default function App() {
  const [section, setSection] = useState<AppSection>('home');
  const [backdropId, setBackdropId] = useState<string>(() => loadBackdropId());
  const [progress, setProgress] = useState<SecretProgressState>(() => loadProgress());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites());
  const [mapsQuotaHit, setMapsQuotaHit] = useState(false);

  const [discreetFlash, setDiscreetFlash] = useState<string | null>(null);
  const [surpriseOpen, setSurpriseOpen] = useState(false);

  const flashTimerRef = useRef<number | null>(null);
  const surpriseTimerRef = useRef<number | null>(null);

  const activeBackdrop: RioPhoto =
    RIO_PHOTOS.find((p) => p.id === backdropId) ?? BACKDROP_PHOTOS[0];

  useEffect(() => {
    const onQuota = () => setMapsQuotaHit(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage errors
    }
  }, [progress]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_FAVS_KEY, JSON.stringify(favoriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_BACKDROP_KEY, backdropId);
    } catch {
      // ignore storage errors
    }
  }, [backdropId]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      if (surpriseTimerRef.current !== null) window.clearTimeout(surpriseTimerRef.current);
    };
  }, []);

  const handleCycleBackdrop = () => {
    const idx = BACKDROP_PHOTOS.findIndex((p) => p.id === backdropId);
    const next = BACKDROP_PHOTOS[(idx + 1) % BACKDROP_PHOTOS.length];
    setBackdropId(next.id);
  };

  const handleSetBackdrop = (photo: RioPhoto) => {
    setBackdropId(photo.id);
  };

  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCompleteGame = (gameId: GameId) => {
    setProgress((prev) => {
      const result = markGameCompleted(prev, gameId);
      if (!result.newlyCompleted) return prev;

      const label = getDiscreetLabel(result.state);
      const step = result.state.completedGames.length;
      playDiscreetCounterTone(step);

      setDiscreetFlash(label);
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = window.setTimeout(() => {
        setDiscreetFlash(null);
      }, 2800);

      if (result.justUnlockedSurprise) {
        if (surpriseTimerRef.current !== null) window.clearTimeout(surpriseTimerRef.current);
        surpriseTimerRef.current = window.setTimeout(() => {
          playRewardFanfare();
          setSurpriseOpen(true);
        }, 1250);
      }

      return result.state;
    });
  };

  const handleClaimPrize = (prizeId: PrizeId, winnerName: string) => {
    playRewardFanfare();
    setProgress((prev) => claimPrize(prev, prizeId, winnerName));
  };

  const handleResetAll = () => {
    setProgress(createInitialProgress());
    setSurpriseOpen(false);
    setDiscreetFlash(null);
  };

  const showCornerCounter = shouldShowDiscreetCounter(progress);
  const surpriseUnlocked = isSurpriseUnlocked(progress);

  return (
    <div className="relative flex min-h-screen flex-col bg-[#0c1722] text-white">
      {mapsQuotaHit && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Persistent real Río Gallegos photo backdrop */}
      <div aria-hidden="true" className="fixed inset-0 z-0 overflow-hidden">
        {RIO_PHOTOS.map((photo) => {
          const isCurrent = photo.id === activeBackdrop.id;
          return (
            <img
              key={photo.id}
              src={photo.src}
              alt=""
              referrerPolicy="no-referrer"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                isCurrent ? 'opacity-100' : 'opacity-0'
              }`}
            />
          );
        })}
        <div
          className={`absolute inset-0 transition-colors duration-500 ${
            section === 'home'
              ? 'bg-gradient-to-r from-[#07111a]/88 via-[#07111a]/55 to-[#07111a]/28'
              : 'bg-[#08121c]/76'
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07111a]/82 via-transparent to-[#07111a]/38" />
      </div>

      {/* Foreground shell */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <TopBar
          activeSection={section}
          onNavigate={setSection}
          onCycleBackdrop={handleCycleBackdrop}
        />

        <main className="flex-1 pb-14">
          {section === 'home' && (
            <HomeView
              backdrops={BACKDROP_PHOTOS}
              activeBackdrop={activeBackdrop}
              onSelectBackdrop={handleSetBackdrop}
              onNavigate={setSection}
            />
          )}

          {section === 'map' && <SandboxView />}

          {section === 'images' && (
            <GalleryView
              activeBackdropId={activeBackdrop.id}
              onSetBackdrop={handleSetBackdrop}
            />
          )}

          {section === 'phrases' && (
            <PhrasesView
              favoriteIds={favoriteIds}
              onToggleFavorite={handleToggleFavorite}
            />
          )}

          {section === 'games' && (
            <GamesView
              completedGames={progress.completedGames}
              surpriseUnlocked={surpriseUnlocked}
              coins={progress.coins}
              onCompleteGame={handleCompleteGame}
              onOpenSurprise={() => setSurpriseOpen(true)}
            />
          )}
        </main>
      </div>

      {/* Floating ambient Patagonian Music Player */}
      <MusicPlayer />

      {/* Discreet unannounced 1/3 -> 2/3 -> 3/3 flash & subtle corner mark */}
      {discreetFlash && (
        <div
          role="status"
          aria-live="polite"
          data-testid="discreet-flash"
          className="animate-discreet-rise pointer-events-none fixed bottom-6 right-6 z-40 rounded-lg border border-white/20 bg-[#08131d]/88 px-3.5 py-2 text-sm font-semibold tracking-wider tabular-nums text-[#f3c86b] shadow-lg backdrop-blur-md"
        >
          {discreetFlash}
        </div>
      )}

      {!discreetFlash && showCornerCounter && !surpriseOpen && (
        <button
          type="button"
          data-testid="discreet-corner"
          onClick={() => {
            if (surpriseUnlocked) setSurpriseOpen(true);
          }}
          aria-label={
            surpriseUnlocked
              ? '3/3 completado, abrir premio especial'
              : `Progreso secreto ${getDiscreetLabel(progress)}`
          }
          className={`fixed bottom-5 right-5 z-30 rounded-md border px-2.5 py-1 text-xs font-medium tabular-nums backdrop-blur-sm transition-colors ${
            surpriseUnlocked
              ? 'border-[#f3c86b]/55 bg-[#0e1e2e]/85 text-[#f3c86b] hover:bg-[#142c42]'
              : 'pointer-events-none border-white/12 bg-[#08131d]/55 text-white/65'
          }`}
        >
          {getDiscreetLabel(progress)}
        </button>
      )}

      {/* Sorpresa Final Modal */}
      {surpriseOpen && surpriseUnlocked && (
        <SurpriseModal
          progress={progress}
          onClaimPrize={handleClaimPrize}
          onClose={() => setSurpriseOpen(false)}
          onResetAll={handleResetAll}
        />
      )}
    </div>
  );
}
