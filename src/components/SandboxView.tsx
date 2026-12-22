import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Compass,
  Eye,
  Hand,
  MapPin,
  Plus,
  RotateCcw,
  Trash2,
  Wind,
} from 'lucide-react';
import {
  normalizeAngle,
  offsetGeoPoint,
  projectArGeoPoint,
  shortestAngleDiff,
  unprojectClickToGeo,
  type CameraPov,
  type GeoPoint,
} from '../lib/arProjection';
import { playSoftClick } from '../lib/audio';
import {
  ROLE_LABELS,
  createCurisForZone,
  pickRandomQuote,
  spawnCuri,
  type CuriCharacter,
  type CuriRole,
} from '../lib/sandbox';
import { CuriSprite } from './CuriSprite';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) ?? '';

type ViewMode = 'streetview' | 'map';
type RealMapType = 'hybrid' | 'roadmap';
type ZoneKey = CuriCharacter['zone'];

interface RealSpotConfig {
  id: string;
  label: string;
  shortLabel: string;
  zone: ZoneKey;
  role: CuriRole;
  query: string;
  heading: number;
}

const LANDMARK_CONFIGS: RealSpotConfig[] = [
  {
    id: 'parque-urbano',
    label: 'Parque Urbano · jugando',
    shortLabel: 'Parque Urbano',
    zone: 'parque',
    role: 'jugando',
    query: 'Parque Urbano, Río Gallegos, Santa Cruz, Argentina',
    heading: 165,
  },
  {
    id: 'costanera',
    label: 'La Ría · charlando',
    shortLabel: 'La Ría',
    zone: 'ria',
    role: 'charlando',
    query: 'Costanera Local, Río Gallegos, Santa Cruz, Argentina',
    heading: 55,
  },
  {
    id: 'casas',
    label: 'Casas y barrio · tomando sol',
    shortLabel: 'Casas / Barrio',
    zone: 'casas',
    role: 'tomando-sol',
    query: 'Avenida Presidente Néstor Kirchner, Río Gallegos, Santa Cruz, Argentina',
    heading: 120,
  },
  {
    id: 'arbolito',
    label: 'El Arbolito · sacando fotos',
    shortLabel: 'El Arbolito',
    zone: 'arbolito',
    role: 'arbolito',
    query: 'Avenida San Martín y Maipú, Río Gallegos, Santa Cruz, Argentina',
    heading: 15,
  },
];

interface ResolvedSpot extends RealSpotConfig {
  position: GeoPoint | null;
}

interface ArCuri extends CuriCharacter {
  worldPos: GeoPoint;
  homePos: GeoPoint;
  patrolPhase: number;
  patrolRadiusM: number;
  patrolBearing: number;
}

interface CustomMapCuri {
  id: string;
  curi: CuriCharacter;
  position: GeoPoint;
  label: string;
}

type StreetViewLinkLike = {
  pano?: string | null;
  heading?: number | null;
  description?: string | null;
};

type StreetViewPanoLike = {
  setPano: (pano: string) => void;
  setPov: (pov: { heading: number; pitch: number }) => void;
  getPov: () => { heading: number; pitch: number };
  getPosition: () => { lat: () => number; lng: () => number } | null;
  getLinks: () => StreetViewLinkLike[] | null;
  getZoom: () => number;
  setVisible: (flag: boolean) => void;
  addListener: (eventName: string, handler: () => void) => { remove: () => void };
};

const SPAWN_OPTIONS: { role: CuriRole; label: string }[] = [
  { role: 'jugando', label: 'Jugando' },
  { role: 'charlando', label: 'Charlando' },
  { role: 'tomando-sol', label: 'Tomando sol' },
  { role: 'arbolito', label: 'El Arbolito' },
  { role: 'mateando', label: 'Mateando' },
  { role: 'pinguino', label: 'Pingüino' },
  { role: 'perro', label: 'Perrito' },
  { role: 'barrilete', label: 'Barrilete' },
];

function isQuotaError(err: unknown): boolean {
  const msg = String(err ?? '');
  return (
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OverQuotaMapError') ||
    msg.includes('QuotaExceededError')
  );
}

/**
 * Anchors a zone's doodle characters into real-world lat/lng coordinates around the
 * current Street View panorama so turning 360° or walking down the street moves them in 3D/AR.
 */
function anchorCurisForSpot(
  zone: ZoneKey,
  cameraPos: GeoPoint,
  cameraHeading: number
): ArCuri[] {
  const base = createCurisForZone(zone);
  const spreadAngles = [-26, -8, 12, 28];
  const distances = [9.5, 11.5, 13.5, 8.2];

  return base.map((c, idx) => {
    const bearing = normalizeAngle(cameraHeading + (spreadAngles[idx % spreadAngles.length] ?? 0));
    const dist = distances[idx % distances.length] ?? 10;
    const worldPos = offsetGeoPoint(cameraPos, bearing, dist);
    const patrolRadiusM =
      c.role === 'tomando-sol'
        ? 0
        : c.role === 'jugando' || c.role === 'perro'
          ? 2.2
          : 0.9;
    return {
      ...c,
      worldPos,
      homePos: worldPos,
      patrolPhase: idx * 1.4,
      patrolRadiusM,
      patrolBearing: normalizeAngle(cameraHeading + 90),
    };
  });
}

interface StreetViewStageProps {
  spots: ResolvedSpot[];
  activeSpotId: string;
  onSelectSpot: (spotId: string) => void;
  spawnRole: CuriRole;
  windStrength: number;
  placeMode: boolean;
  onTogglePlaceMode: () => void;
  resetSignal: number;
  clearSignal: number;
  spawnSignal: number;
  onSwitchToMap: () => void;
}

function StreetViewStage({
  spots,
  activeSpotId,
  onSelectSpot,
  spawnRole,
  windStrength,
  placeMode,
  onTogglePlaceMode,
  resetSignal,
  clearSignal,
  spawnSignal,
  onSwitchToMap,
}: StreetViewStageProps) {
  const streetViewLib = useMapsLibrary('streetView');
  const stageRef = useRef<HTMLDivElement | null>(null);
  const panoHostRef = useRef<HTMLDivElement | null>(null);
  const panoRef = useRef<StreetViewPanoLike | null>(null);
  const dragIdRef = useRef<string | null>(null);
  const spawnCounterRef = useRef(100);
  const bubbleTimerRef = useRef<number | null>(null);

  const [cameraPos, setCameraPos] = useState<GeoPoint | null>(null);
  const [pov, setPov] = useState<CameraPov>({ heading: 0, pitch: 0 });
  const [zoom, setZoom] = useState(1);
  const [stageAspect, setStageAspect] = useState(16 / 9);
  const [arCuris, setArCuris] = useState<ArCuri[]>([]);
  const [activeBubble, setActiveBubble] = useState<{ id: string; text: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>('Cargando Street View real de Río Gallegos...');
  const [panoAddress, setPanoAddress] = useState<string | null>(null);
  const [canWalkForward, setCanWalkForward] = useState(false);
  const [canWalkBack, setCanWalkBack] = useState(false);

  const activeSpot = spots.find((s) => s.id === activeSpotId) ?? spots[0];

  const showBubble = useCallback((id: string, text: string) => {
    setActiveBubble({ id, text });
    if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      setActiveBubble((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  // Track responsive stage aspect ratio for accurate perspective projection
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const updateAspect = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setStageAspect(r.width / r.height);
    };
    updateAspect();
    window.addEventListener('resize', updateAspect);
    return () => window.removeEventListener('resize', updateAspect);
  }, []);

  const refreshLinks = useCallback((p: StreetViewPanoLike) => {
    const links = p.getLinks() ?? [];
    const heading = p.getPov().heading;
    setCanWalkForward(
      links.some((l) => l.pano && typeof l.heading === 'number' && Math.abs(shortestAngleDiff(l.heading, heading)) < 85)
    );
    setCanWalkBack(
      links.some((l) => l.pano && typeof l.heading === 'number' && Math.abs(shortestAngleDiff(l.heading, heading + 180)) < 85)
    );
  }, []);

  // Initialize real Street View Panorama with camera listeners
  useEffect(() => {
    if (!streetViewLib || !panoHostRef.current || panoRef.current) return;
    const pano = new streetViewLib.StreetViewPanorama(panoHostRef.current, {
      addressControl: false,
      linksControl: true,
      panControl: true,
      zoomControl: true,
      fullscreenControl: true,
      enableCloseButton: false,
      motionTracking: false,
      showRoadLabels: true,
      clickToGo: true,
    }) as unknown as StreetViewPanoLike;

    panoRef.current = pano;

    const listeners = [
      pano.addListener('pov_changed', () => {
        const nextPov = pano.getPov();
        setPov({ heading: nextPov.heading, pitch: nextPov.pitch });
        refreshLinks(pano);
      }),
      pano.addListener('zoom_changed', () => {
        setZoom(pano.getZoom());
      }),
      pano.addListener('position_changed', () => {
        const pos = pano.getPosition();
        if (pos) {
          setCameraPos({ lat: pos.lat(), lng: pos.lng() });
        }
        refreshLinks(pano);
      }),
      pano.addListener('links_changed', () => {
        refreshLinks(pano);
      }),
    ];

    return () => {
      for (const l of listeners) l.remove();
      panoRef.current = null;
    };
  }, [streetViewLib, refreshLinks]);

  // Load bright official outdoor Street View panorama when active spot resolves
  useEffect(() => {
    if (!streetViewLib || !panoRef.current || !activeSpot?.position) return;
    let alive = true;
    const sv = new streetViewLib.StreetViewService();
    const target = activeSpot.position;

    const tryFetch = async (radius: number, outdoorOnly: boolean): Promise<boolean> => {
      try {
        const res = await sv.getPanorama({
          location: target,
          radius,
          preference: streetViewLib.StreetViewPreference.NEAREST,
          ...(outdoorOnly ? { source: streetViewLib.StreetViewSource.OUTDOOR } : {}),
        });
        const panoData = res.data?.location;
        if (!alive || !panoData?.pano || !panoRef.current) return false;
        const latLng = panoData.latLng;
        const resolvedPos: GeoPoint = latLng
          ? { lat: latLng.lat(), lng: latLng.lng() }
          : target;

        panoRef.current.setPano(panoData.pano);
        panoRef.current.setPov({ heading: activeSpot.heading, pitch: -2 });
        panoRef.current.setVisible(true);

        setCameraPos(resolvedPos);
        setPov({ heading: activeSpot.heading, pitch: -2 });
        setZoom(panoRef.current.getZoom() ?? 1);
        setPanoAddress(panoData.description || activeSpot.shortLabel);
        setArCuris(anchorCurisForSpot(activeSpot.zone, resolvedPos, activeSpot.heading));
        setStatusMsg(null);
        refreshLinks(panoRef.current);
        return true;
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        return false;
      }
    };

    const load = async () => {
      setStatusMsg(`Entrando a Street View real en ${activeSpot.shortLabel}...`);
      if (await tryFetch(450, true)) return;
      if (!alive) return;
      if (await tryFetch(1200, true)) return;
      if (!alive) return;
      if (await tryFetch(1500, false)) return;
      if (alive) {
        setStatusMsg('No encontramos Street View exacto acá. Probá otro lugar o el Mapa real.');
      }
    };

    void load();
    return () => {
      alive = false;
    };
  }, [streetViewLib, activeSpot, refreshLinks]);

  // Toolbar actions: reset, clear, spawn ahead of camera
  useEffect(() => {
    if (resetSignal === 0 || !cameraPos) return;
    setArCuris(anchorCurisForSpot(activeSpot.zone, cameraPos, pov.heading));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  useEffect(() => {
    if (clearSignal === 0) return;
    setArCuris([]);
  }, [clearSignal]);

  useEffect(() => {
    if (spawnSignal === 0 || !cameraPos) return;
    const idNum = spawnCounterRef.current++;
    const jitterAngle = (Math.random() - 0.5) * 34;
    const dist = 8.5 + Math.random() * 5.5;
    const worldPos = offsetGeoPoint(cameraPos, normalizeAngle(pov.heading + jitterAngle), dist);
    const base = spawnCuri(spawnRole, 0.5, 0.78, idNum);
    const ar: ArCuri = {
      ...base,
      worldPos,
      homePos: worldPos,
      patrolPhase: idNum * 0.7,
      patrolRadiusM: spawnRole === 'tomando-sol' ? 0 : spawnRole === 'perro' || spawnRole === 'jugando' ? 2 : 0.7,
      patrolBearing: normalizeAngle(pov.heading + 90),
    };
    setArCuris((prev) => [...prev.slice(-24), ar]);
    playSoftClick();
    showBubble(ar.id, ar.quote);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spawnSignal]);

  // Gentle world-space idle patrol + hop physics loop
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setArCuris((prev) => {
        if (prev.length === 0) return prev;
        return prev.map((c) => {
          let { hopOffset, hopVel, patrolPhase, worldPos, facing } = c;
          if (!c.dragging && c.patrolRadiusM > 0) {
            patrolPhase += dt * (c.role === 'perro' || c.role === 'jugando' ? 1.5 : 0.65);
            const offsetM = Math.sin(patrolPhase) * c.patrolRadiusM;
            const dir = Math.cos(patrolPhase) >= 0 ? 1 : -1;
            facing = dir as 1 | -1;
            worldPos = offsetGeoPoint(
              c.homePos,
              offsetM >= 0 ? c.patrolBearing : normalizeAngle(c.patrolBearing + 180),
              Math.abs(offsetM)
            );
          }
          if (hopOffset !== 0 || hopVel !== 0) {
            hopOffset += hopVel * dt;
            hopVel += 520 * dt;
            if (hopOffset > 0) {
              hopOffset = 0;
              hopVel = 0;
            }
          }
          return { ...c, worldPos, patrolPhase, facing, hopOffset, hopVel };
        });
      });
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Move along the real Street View street graph
  const walkStep = useCallback(
    (dir: 'forward' | 'back') => {
      const p = panoRef.current;
      if (!p) return;
      const links = p.getLinks() ?? [];
      if (links.length === 0) return;
      const targetHeading = dir === 'forward' ? p.getPov().heading : normalizeAngle(p.getPov().heading + 180);
      let best: StreetViewLinkLike | null = null;
      let bestDiff = 85;
      for (const link of links) {
        if (!link.pano || typeof link.heading !== 'number') continue;
        const diff = Math.abs(shortestAngleDiff(link.heading, targetHeading));
        if (diff < bestDiff) {
          bestDiff = diff;
          best = link;
        }
      }
      if (best?.pano) {
        playSoftClick();
        p.setPano(best.pano);
      }
    },
    []
  );

  const turnCamera = useCallback((deltaHeading: number) => {
    const p = panoRef.current;
    if (!p) return;
    const cur = p.getPov();
    p.setPov({ heading: normalizeAngle(cur.heading + deltaHeading), pitch: cur.pitch });
  }, []);

  // WASD / Arrow keyboard movement so the user can explore smoothly in AR
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') {
        walkStep('forward');
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') {
        walkStep('back');
      } else if (e.key === 'a' || e.key === 'A' || e.key === 'ArrowLeft') {
        turnCamera(-16);
      } else if (e.key === 'd' || e.key === 'D' || e.key === 'ArrowRight') {
        turnCamera(16);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [walkStep, turnCamera]);

  const handleOverlayPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!placeMode || !cameraPos) return;
    if ((e.target as HTMLElement).closest('[data-curi-node="true"]')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const worldPos = unprojectClickToGeo(cameraPos, nx, ny, pov, zoom, stageAspect);
    const idNum = spawnCounterRef.current++;
    const base = spawnCuri(spawnRole, nx, ny, idNum);
    const ar: ArCuri = {
      ...base,
      worldPos,
      homePos: worldPos,
      patrolPhase: idNum * 0.6,
      patrolRadiusM: spawnRole === 'tomando-sol' ? 0 : 1.0,
      patrolBearing: normalizeAngle(pov.heading + 90),
    };
    setArCuris((prev) => [...prev.slice(-24), ar]);
    playSoftClick();
    showBubble(ar.id, ar.quote);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const id = dragIdRef.current;
    if (!id || !cameraPos) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.28, Math.min(0.92, (e.clientY - rect.top) / rect.height));
    const newWorldPos = unprojectClickToGeo(cameraPos, nx, ny, pov, zoom, stageAspect);
    setArCuris((prev) =>
      prev.map((c) => (c.id === id ? { ...c, worldPos: newWorldPos, homePos: newWorldPos } : c))
    );
  };

  const handleStagePointerUp = () => {
    const id = dragIdRef.current;
    if (!id) return;
    dragIdRef.current = null;
    setArCuris((prev) => prev.map((c) => (c.id === id ? { ...c, dragging: false } : c)));
  };

  // Project every world-anchored AR curi onto the live Street View camera view
  const projectedList = cameraPos
    ? arCuris
        .map((curi) => ({
          curi,
          proj: projectArGeoPoint(cameraPos, curi.worldPos, pov, zoom, stageAspect),
        }))
        .filter((item) => item.proj.visible)
        .sort((a, b) => b.proj.distance - a.proj.distance) // far behind near
    : [];

  return (
    <div className="mt-4">
      {/* Real landmark switcher strip */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Lugares en Street View">
          {spots.map((spot) => {
            const active = spot.id === activeSpotId;
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => onSelectSpot(spot.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#f3c86b] text-[#0c1722]'
                    : 'border border-white/15 bg-[#0c1a27]/80 text-white/85 hover:bg-white/15 hover:text-white'
                }`}
              >
                {spot.shortLabel}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onTogglePlaceMode}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
            placeMode
              ? 'border-[#f3c86b] bg-[#f3c86b] text-[#0c1722]'
              : 'border-white/20 bg-[#0c1a27]/80 text-white/90 hover:bg-white/15'
          }`}
        >
          {placeMode ? (
            <>
              <Hand className="h-3.5 w-3.5" aria-hidden="true" />
              Modo poner AR (activo)
            </>
          ) : (
            <>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              Explorar y caminar 360°
            </>
          )}
        </button>
      </div>

      {/* Real Street View container + true world-anchored AR doodle layer */}
      <div
        ref={stageRef}
        data-testid="streetview-stage"
        onPointerMove={handleStagePointerMove}
        onPointerUp={handleStagePointerUp}
        onPointerLeave={handleStagePointerUp}
        className="relative h-[460px] w-full overflow-hidden rounded-2xl border border-white/20 bg-[#0c1a27] shadow-2xl sm:h-[490px]"
      >
        <div ref={panoHostRef} className="h-full w-full" />

        {/* Optional click layer when user wants to tap to anchor an AR curi directly on the street */}
        <div
          onPointerDown={handleOverlayPointerDown}
          className={`absolute inset-0 z-10 ${
            placeMode ? 'pointer-events-auto cursor-crosshair bg-black/5' : 'pointer-events-none'
          }`}
        />

        {/* Animated Patagonian Wind Streaks */}
        {windStrength > 10 && (
          <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
            {Array.from({ length: Math.min(8, Math.floor(windStrength / 11)) }).map((_, i) => (
              <div
                key={i}
                className="animate-wind-streak absolute h-[2px] rounded-full bg-white/40"
                style={{
                  top: `${16 + i * 10}%`,
                  width: `${42 + windStrength * 0.7}px`,
                  animationDuration: `${Math.max(0.7, 3.2 - windStrength * 0.025)}s`,
                  animationDelay: `${i * 0.25}s`,
                }}
              />
            ))}
          </div>
        )}

        {/* World-anchored AR doodle characters ("solo las personitas son dibujitos") */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {projectedList.map(({ curi, proj }) => {
            const isSpeaking = activeBubble?.id === curi.id;
            const spriteSize = Math.round(62 * proj.scale);
            return (
              <div
                key={curi.id}
                data-curi-node="true"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  dragIdRef.current = curi.id;
                  const newQuote = pickRandomQuote(curi.role);
                  setArCuris((prev) =>
                    prev.map((c) =>
                      c.id === curi.id
                        ? { ...c, dragging: true, hopVel: -185, quote: newQuote }
                        : c
                    )
                  );
                  playSoftClick();
                  showBubble(curi.id, `${newQuote} (${Math.round(proj.distance)} m)`);
                }}
                style={{
                  left: `${proj.x * 100}%`,
                  top: `${proj.y * 100}%`,
                  transform: `translate(-50%, calc(-92% + ${curi.hopOffset * proj.scale}px))`,
                  opacity: Math.min(1, Math.max(0.55, 1.15 - proj.distance / 80)),
                }}
                className="pointer-events-auto absolute cursor-grab touch-none drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] active:cursor-grabbing"
              >
                {isSpeaking && (
                  <div className="pointer-events-none absolute -top-9 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-lg border-2 border-[#0b0f17] bg-white px-2.5 py-1 text-[11px] font-bold text-[#0b0f17] shadow-md">
                    {activeBubble.text}
                  </div>
                )}
                <CuriSprite curi={curi} windTilt={windStrength} size={Math.max(24, spriteSize)} />
              </div>
            );
          })}
        </div>

        {/* Clean non-overlapping top-left real spot badge */}
        {panoAddress && !statusMsg && (
          <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-2 rounded-lg border border-white/15 bg-[#0b1826]/82 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
            <span>{activeSpot?.label ?? panoAddress}</span>
            <span className="text-white/55">·</span>
            <span className="tabular-nums text-[#f3c86b]">
              {Math.round(normalizeAngle(pov.heading))}°
            </span>
          </div>
        )}

        {/* Compact on-screen AR movement pad (walk forward/back + turn left/right) */}
        {!statusMsg && (
          <div
            className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 rounded-xl border border-white/20 bg-[#0b1826]/82 p-1.5 shadow-lg backdrop-blur-md"
            aria-label="Controles para moverse en Street View"
          >
            <button
              type="button"
              onClick={() => turnCamera(-22)}
              aria-label="Girar a la izquierda"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => walkStep('forward')}
              disabled={!canWalkForward}
              aria-label="Avanzar por la calle"
              className="flex h-9 items-center gap-1 rounded-lg bg-[#f3c86b] px-3 text-xs font-semibold text-[#0c1722] transition-opacity hover:bg-[#f7d88e] disabled:opacity-40"
            >
              <ArrowUp className="h-4 w-4" />
              Avanzar
            </button>
            <button
              type="button"
              onClick={() => walkStep('back')}
              disabled={!canWalkBack}
              aria-label="Retroceder"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20 disabled:opacity-35"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => turnCamera(22)}
              aria-label="Girar a la derecha"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Loading / fallback overlay */}
        {statusMsg && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-3 bg-[#0c1a27]/90 p-6 text-center text-sm text-white/85">
            <p>{statusMsg}</p>
            {statusMsg.includes('No encontramos') && (
              <button
                type="button"
                onClick={onSwitchToMap}
                className="rounded-lg bg-[#f3c86b] px-4 py-2 text-xs font-semibold text-[#0c1722]"
              >
                Abrir Mapa real
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function RealGoogleMapInner({
  spots,
  cityCenter,
  spawnRole,
  windStrength,
  onSelectBubble,
  onJumpToStreetView,
}: {
  spots: ResolvedSpot[];
  cityCenter: GeoPoint | null;
  spawnRole: CuriRole;
  windStrength: number;
  onSelectBubble: (text: string) => void;
  onJumpToStreetView: (spotId: string) => void;
}) {
  const [mapType, setMapType] = useState<RealMapType>('hybrid');
  const [extraCuris, setExtraCuris] = useState<CustomMapCuri[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const spawnCounterRef = useRef(1);

  const handleMapClick = (e: { detail: { latLng: GeoPoint | null } }) => {
    const ll = e.detail.latLng;
    if (!ll) return;
    const idNum = spawnCounterRef.current++;
    const curi = spawnCuri(spawnRole, 0.5, 0.5, idNum);
    playSoftClick();
    setExtraCuris((prev) => [
      ...prev.slice(-24),
      {
        id: `map-curi-${idNum}`,
        curi,
        position: { lat: ll.lat, lng: ll.lng },
        label: ROLE_LABELS[spawnRole],
      },
    ]);
    onSelectBubble(`${curi.name}: "${curi.quote}"`);
  };

  return (
    <div className="mt-4">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5" role="group" aria-label="Tipo de mapa">
          <button
            type="button"
            onClick={() => setMapType('hybrid')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mapType === 'hybrid'
                ? 'bg-[#f3c86b] text-[#0c1722]'
                : 'border border-white/15 bg-[#0c1a27]/80 text-white/85 hover:bg-white/15'
            }`}
          >
            Satélite real
          </button>
          <button
            type="button"
            onClick={() => setMapType('roadmap')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mapType === 'roadmap'
                ? 'bg-[#f3c86b] text-[#0c1722]'
                : 'border border-white/15 bg-[#0c1a27]/80 text-white/85 hover:bg-white/15'
            }`}
          >
            Calles
          </button>
        </div>
        <span className="text-xs text-white/75">
          Tocá cualquier punto para dejar un dibujito o abrí un lugar en Street View
        </span>
      </div>

      <div className="relative h-[460px] w-full overflow-hidden rounded-2xl border border-white/20 bg-[#0d1c2b] shadow-2xl sm:h-[490px]">
        {!cityCenter ? (
          <div className="flex h-full items-center justify-center text-sm text-white/75">
            Cargando mapa real de Río Gallegos...
          </div>
        ) : (
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={cityCenter}
            defaultZoom={14}
            mapTypeId={mapType}
            streetViewControl={true}
            gestureHandling="greedy"
            disableDefaultUI={false}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            onClick={handleMapClick}
            className="h-full w-full"
          >
            {spots.map((spot) => {
              if (!spot.position) return null;
              const sprite = spawnCuri(spot.role, 0.5, 0.5, spot.label.length);
              const isOpen = activeId === spot.id;
              return (
                <AdvancedMarker
                  key={spot.id}
                  position={spot.position}
                  title={spot.shortLabel}
                  onClick={() => {
                    setActiveId(spot.id);
                    const q = pickRandomQuote(spot.role);
                    playSoftClick();
                    onSelectBubble(`${spot.shortLabel}: "${q}"`);
                  }}
                >
                  <div className="flex -translate-y-2 cursor-pointer flex-col items-center transition-transform hover:scale-110">
                    <div className="mb-0.5 whitespace-nowrap rounded-md bg-[#0b1826]/90 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow">
                      {spot.shortLabel}
                    </div>
                    <CuriSprite curi={sprite} windTilt={windStrength} size={46} />
                  </div>
                  {isOpen && (
                    <InfoWindow
                      position={spot.position}
                      onCloseClick={() => setActiveId(null)}
                    >
                      <div className="p-1 text-slate-900">
                        <p className="text-sm font-bold">{spot.shortLabel}</p>
                        <p className="mb-2 text-xs text-slate-600">{pickRandomQuote(spot.role)}</p>
                        <button
                          type="button"
                          onClick={() => onJumpToStreetView(spot.id)}
                          className="rounded-md bg-[#0c1a27] px-2.5 py-1 text-xs font-semibold text-[#f3c86b]"
                        >
                          Entrar en Street View AR
                        </button>
                      </div>
                    </InfoWindow>
                  )}
                </AdvancedMarker>
              );
            })}

            {extraCuris.map((entry) => (
              <AdvancedMarker
                key={entry.id}
                position={entry.position}
                title={entry.label}
                onClick={() => {
                  playSoftClick();
                  onSelectBubble(`${entry.label}: "${entry.curi.quote}"`);
                }}
              >
                <div className="cursor-pointer transition-transform hover:scale-110">
                  <CuriSprite curi={entry.curi} windTilt={windStrength} size={42} />
                </div>
              </AdvancedMarker>
            ))}
          </GoogleMap>
        )}
      </div>
    </div>
  );
}

function PlacesLoader({
  onResolved,
}: {
  onResolved: (center: GeoPoint | null, spots: ResolvedSpot[]) => void;
}) {
  const placesLib = useMapsLibrary('places');
  const fetchedRef = useRef(false);
  const onResolvedRef = useRef(onResolved);
  onResolvedRef.current = onResolved;

  useEffect(() => {
    if (!placesLib || fetchedRef.current) return;
    fetchedRef.current = true;
    let alive = true;

    const load = async () => {
      let center: GeoPoint | null = null;
      try {
        const centerRes = await placesLib.Place.searchByText({
          textQuery: 'Río Gallegos, Santa Cruz, Argentina',
          fields: ['location', 'displayName'],
          maxResultCount: 1,
        });
        const firstLoc = centerRes.places?.[0]?.location;
        if (firstLoc) {
          center = { lat: firstLoc.lat(), lng: firstLoc.lng() };
        }
      } catch (err) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }

      const resolved = await Promise.all(
        LANDMARK_CONFIGS.map(async (item): Promise<ResolvedSpot> => {
          try {
            const res = await placesLib.Place.searchByText({
              textQuery: item.query,
              fields: ['location', 'displayName'],
              maxResultCount: 1,
            });
            const loc = res.places?.[0]?.location;
            return {
              ...item,
              position: loc ? { lat: loc.lat(), lng: loc.lng() } : null,
            };
          } catch (err) {
            if (isQuotaError(err)) {
              window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
            }
            return { ...item, position: null };
          }
        })
      );

      if (alive) {
        if (!center) {
          center = resolved.find((r) => r.position)?.position ?? null;
        }
        onResolvedRef.current(center, resolved);
      }
    };

    void load();
    return () => {
      alive = false;
    };
  }, [placesLib]);

  return null;
}

function SandboxWorkspace() {
  const [mode, setMode] = useState<ViewMode>('streetview');
  const [cityCenter, setCityCenter] = useState<GeoPoint | null>(null);
  const [spots, setSpots] = useState<ResolvedSpot[]>(() =>
    LANDMARK_CONFIGS.map((q) => ({ ...q, position: null }))
  );
  const [activeSpotId, setActiveSpotId] = useState<string>(LANDMARK_CONFIGS[0].id);
  const [spawnRole, setSpawnRole] = useState<CuriRole>('mateando');
  const [windStrength, setWindStrength] = useState(24);
  const [placeMode, setPlaceMode] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [clearSignal, setClearSignal] = useState(0);
  const [spawnSignal, setSpawnSignal] = useState(0);
  const [mapBubble, setMapBubble] = useState<string>('Tocá cualquier calle para dejar un dibujito');

  const handlePlacesResolved = useCallback((center: GeoPoint | null, resolved: ResolvedSpot[]) => {
    setCityCenter(center);
    setSpots(resolved);
  }, []);

  return (
    <section className="animate-soft-fade mx-auto w-full max-w-7xl px-5 py-5 sm:px-8 sm:py-6">
      <PlacesLoader onResolved={handlePlacesResolved} />

      <div className="flex flex-col gap-3 border-b border-white/15 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-[#f3c86b]">Street View AR · personitas dibujadas</p>
          <h1
            className="font-display mt-1 font-semibold tracking-tight text-white"
            style={{ fontSize: 'clamp(1.9rem, 3.8vw, 2.9rem)' }}
          >
            Río Gallegos en Street View
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Modo de vista"
          className="inline-flex w-fit items-center gap-1 rounded-lg bg-[#0b1622]/75 p-1 backdrop-blur-md"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'streetview'}
            onClick={() => setMode('streetview')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              mode === 'streetview'
                ? 'bg-[#f3c86b] text-[#0c1722]'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Compass className="h-3.5 w-3.5" aria-hidden="true" />
            Street View AR
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'map'}
            onClick={() => setMode('map')}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-4 py-2 text-xs font-semibold transition-colors ${
              mode === 'map'
                ? 'bg-[#f3c86b] text-[#0c1722]'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Mapa real
          </button>
        </div>
      </div>

      {/* Spawn doodle toolbar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-[#0c1a27]/82 p-3 backdrop-blur-md">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-white/70">
            <Plus className="h-3.5 w-3.5 text-[#f3c86b]" aria-hidden="true" />
            Personita:
          </span>
          {SPAWN_OPTIONS.map((opt) => {
            const active = spawnRole === opt.role;
            return (
              <button
                key={opt.role}
                type="button"
                onClick={() => setSpawnRole(opt.role)}
                className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white text-[#0c1722]'
                    : 'bg-white/8 text-white/80 hover:bg-white/16 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
          {mode === 'streetview' && (
            <button
              type="button"
              onClick={() => setSpawnSignal((n) => n + 1)}
              className="ml-1 inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-[#f3c86b] px-3 py-1.5 text-xs font-semibold text-[#0c1722] transition-colors hover:bg-[#f7d88e]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Sumar acá
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-white/80">
            <Wind className="h-4 w-4 text-[#49a4bd]" aria-hidden="true" />
            <span className="tabular-nums">{windStrength} km/h</span>
            <input
              type="range"
              min={0}
              max={95}
              value={windStrength}
              onChange={(e) => setWindStrength(Number(e.target.value))}
              className="h-1.5 w-20 cursor-pointer accent-[#49a4bd]"
            />
          </label>

          {mode === 'streetview' && (
            <>
              <button
                type="button"
                aria-label="Reiniciar personitas"
                onClick={() => setResetSignal((n) => n + 1)}
                className="inline-flex h-8 items-center gap-1 rounded-md bg-white/8 px-2.5 text-xs text-white/80 hover:bg-white/16 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Quitar personitas"
                onClick={() => setClearSignal((n) => n + 1)}
                className="inline-flex h-8 items-center gap-1 rounded-md bg-white/8 px-2.5 text-xs text-white/80 hover:bg-rose-500/30 hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {mode === 'streetview' ? (
        <StreetViewStage
          spots={spots}
          activeSpotId={activeSpotId}
          onSelectSpot={(id) => {
            setActiveSpotId(id);
            playSoftClick();
          }}
          spawnRole={spawnRole}
          windStrength={windStrength}
          placeMode={placeMode}
          onTogglePlaceMode={() => setPlaceMode((p) => !p)}
          resetSignal={resetSignal}
          clearSignal={clearSignal}
          spawnSignal={spawnSignal}
          onSwitchToMap={() => setMode('map')}
        />
      ) : (
        <RealGoogleMapInner
          spots={spots}
          cityCenter={cityCenter}
          spawnRole={spawnRole}
          windStrength={windStrength}
          onSelectBubble={setMapBubble}
          onJumpToStreetView={(spotId) => {
            setActiveSpotId(spotId);
            setMode('streetview');
          }}
        />
      )}

      <p className="mt-2.5 text-center text-xs text-white/70">
        {mode === 'streetview'
          ? 'Las personitas quedan fijas en el lugar real: girá 360°, usá las flechas o W/A/S/D para caminar y acercarte o alejarte.'
          : mapBubble}
      </p>
    </section>
  );
}

export function SandboxView() {
  if (!MAPS_API_KEY) {
    return (
      <section className="mx-auto w-full max-w-4xl px-5 py-16 text-center text-white/85">
        <h1 className="font-display text-2xl font-semibold text-white">
          Río Gallegos en Street View
        </h1>
        <p className="mt-3 text-sm">
          El mapa real y Street View necesitan la clave de Google Maps configurada.
        </p>
      </section>
    );
  }

  return (
    <APIProvider apiKey={MAPS_API_KEY} language="es" region="AR">
      <SandboxWorkspace />
    </APIProvider>
  );
}
