import { useEffect, useRef, useState } from 'react';
import { Heart, Play, RotateCcw } from 'lucide-react';
import { playCatchChime, playRockThud, playSoftClick } from '../lib/audio';
import {
  BASKET_WIDTH,
  BASKET_Y,
  CATCHER_MAX_HEARTS,
  CATCHER_TARGET_SCORE,
  checkCatchCollision,
  clampBasketX,
  createFallingItem,
  evaluateCatcherOutcome,
  type FallingItem,
} from '../lib/catcherGame';

interface CatcherGameProps {
  onWin: () => void;
  onBack: () => void;
}

type CatcherPhase = 'idle' | 'playing' | 'victory' | 'defeat';

export function CatcherGame({ onWin, onBack }: CatcherGameProps) {
  const [phase, setPhase] = useState<CatcherPhase>('idle');
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(CATCHER_MAX_HEARTS);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  const stateRef = useRef({
    phase: 'idle' as CatcherPhase,
    basketX: 0.5,
    score: 0,
    hearts: CATCHER_MAX_HEARTS,
    items: [] as FallingItem[],
    nextId: 1,
    spawnTimer: 0.65,
    keys: new Set<string>(),
    flashTimer: 0,
    flashKind: 'good' as 'good' | 'bad',
    winNotified: false,
    windPhase: 0,
    popScale: 1,
  });

  const startGame = () => {
    const s = stateRef.current;
    s.phase = 'playing';
    s.basketX = 0.5;
    s.score = 0;
    s.hearts = CATCHER_MAX_HEARTS;
    s.items = [];
    s.nextId = 1;
    s.spawnTimer = 0.45;
    s.flashTimer = 0;
    s.winNotified = false;
    s.popScale = 1;
    setScore(0);
    setHearts(CATCHER_MAX_HEARTS);
    setPhase('playing');
    playSoftClick();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(300, Math.round(rect.width * dpr));
      canvas.height = Math.max(240, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd' || e.key === 'A' || e.key === 'D') {
        stateRef.current.keys.add(e.key.toLowerCase());
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      stateRef.current.keys.delete(e.key.toLowerCase());
    };
    const onBlur = () => {
      stateRef.current.keys.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);

    const drawItem = (item: FallingItem, w: number, h: number) => {
      const x = item.x * w;
      const y = item.y * h;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(item.rotation);

      if (item.kind === 'mate') {
        // Mate gourd
        ctx.fillStyle = '#5c3a21';
        ctx.beginPath();
        ctx.arc(0, 3, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f3c86b';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Rim
        ctx.fillStyle = '#d1d5db';
        ctx.fillRect(-10, -10, 20, 5);
        // Yerba
        ctx.fillStyle = '#4d7c3f';
        ctx.beginPath();
        ctx.ellipse(0, -10, 9, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        // Bombilla
        ctx.strokeStyle = '#e5e7eb';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(4, -9);
        ctx.lineTo(14, -22);
        ctx.stroke();
      } else if (item.kind === 'coin') {
        ctx.fillStyle = '#f3c86b';
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#b47412';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#7c4b07';
        ctx.font = 'bold 13px DM Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('$', 0, 1);
      } else if (item.kind === 'medialuna') {
        ctx.fillStyle = '#d98f32';
        ctx.beginPath();
        ctx.arc(0, 0, 15, Math.PI * 0.15, Math.PI * 0.85, false);
        ctx.arc(0, -7, 13, Math.PI * 0.85, Math.PI * 0.15, true);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#f9d89c';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else {
        // Rock obstacle
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(-14, 6);
        ctx.lineTo(-10, -10);
        ctx.lineTo(5, -13);
        ctx.lineTo(15, -2);
        ctx.lineTo(11, 11);
        ctx.lineTo(-4, 13);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const s = stateRef.current;

      // Sky gradient evoking La Ría sunset
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#0f283b');
      grad.addColorStop(0.55, '#1b4f69');
      grad.addColorStop(0.82, '#5c6b73');
      grad.addColorStop(1, '#10212e');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Gentle wind streaks
      s.windPhase += dt * 1.4;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const wy = ((i * 73 + 35) % (h * 0.78));
        const wx = ((s.windPhase * (90 + i * 18) + i * 190) % (w + 160)) - 80;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 60 + (i % 3) * 18, wy + Math.sin(s.windPhase + i) * 3);
        ctx.stroke();
      }

      // Coastal silhouette line
      ctx.fillStyle = '#0c1b27';
      ctx.fillRect(0, h * 0.91, w, h * 0.09);

      if (s.phase === 'playing') {
        const moveSpeed = 0.85;
        if (s.keys.has('arrowleft') || s.keys.has('a')) {
          s.basketX = clampBasketX(s.basketX - moveSpeed * dt);
        }
        if (s.keys.has('arrowright') || s.keys.has('d')) {
          s.basketX = clampBasketX(s.basketX + moveSpeed * dt);
        }

        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          s.items.push(createFallingItem(s.nextId++));
          s.spawnTimer = 0.62 + Math.random() * 0.38;
        }

        const remaining: FallingItem[] = [];
        let scoreChanged = false;
        let heartsChanged = false;

        for (const item of s.items) {
          item.y += item.speed * dt;
          item.x += item.drift * dt;
          if (item.x < 0.06 || item.x > 0.94) item.drift *= -1;
          item.rotation += item.rotSpeed * dt;

          if (checkCatchCollision(item, s.basketX)) {
            if (item.kind === 'rock') {
              s.hearts = Math.max(0, s.hearts - 1);
              heartsChanged = true;
              s.flashTimer = 0.25;
              s.flashKind = 'bad';
              s.popScale = 0.88;
              playRockThud();
            } else {
              s.score += 1;
              scoreChanged = true;
              s.flashTimer = 0.2;
              s.flashKind = 'good';
              s.popScale = 1.12;
              playCatchChime();
            }
            continue;
          }
          if (item.y < 1.12) {
            remaining.push(item);
          }
        }
        s.items = remaining;

        if (scoreChanged) setScore(s.score);
        if (heartsChanged) setHearts(s.hearts);

        const outcome = evaluateCatcherOutcome(s.score, s.hearts);
        if (outcome !== 'playing') {
          s.phase = outcome;
          setPhase(outcome);
          if (outcome === 'victory' && !s.winNotified) {
            s.winNotified = true;
            window.setTimeout(() => onWinRef.current(), 400);
          }
        }
      }

      if (s.flashTimer > 0) {
        s.flashTimer = Math.max(0, s.flashTimer - dt);
      }
      s.popScale += (1 - s.popScale) * Math.min(1, dt * 12);

      // Draw falling items
      for (const item of s.items) {
        drawItem(item, w, h);
      }

      // Draw wooden tray/basket
      const bx = s.basketX * w;
      const by = BASKET_Y * h;
      const bw = BASKET_WIDTH * w;
      const bh = 22;

      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(s.popScale, 2 - s.popScale);
      ctx.fillStyle =
        s.flashTimer > 0
          ? s.flashKind === 'good'
            ? '#f3c86b'
            : '#f87171'
          : '#a46b3b';
      ctx.beginPath();
      ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 8);
      ctx.fill();
      ctx.strokeStyle = '#f3e1c6';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner rim detail
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(-bw / 2 + 8, -bh / 2 + 4, bw - 16, 4);
      ctx.restore();

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.phase !== 'playing') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    stateRef.current.basketX = clampBasketX(nx);
  };

  return (
    <div className="animate-soft-fade rounded-2xl border border-white/15 bg-[#0c1a27]/80 p-5 backdrop-blur-md sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/12 pb-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">
            Atrapa los Mates
          </h2>
          <p className="mt-1 text-xs text-white/70">
            Juntá {CATCHER_TARGET_SCORE} mates, medialunas o monedas y esquivá las piedras.
          </p>
        </div>

        <div className="flex items-center gap-4 text-sm tabular-nums text-white/85">
          <span>
            Juntados:{' '}
            <strong className="text-[#f3c86b]">
              {score}/{CATCHER_TARGET_SCORE}
            </strong>
          </span>
          <div className="flex items-center gap-1" aria-label={`Vidas: ${hearts}`}>
            {Array.from({ length: CATCHER_MAX_HEARTS }).map((_, i) => (
              <Heart
                key={i}
                className={`h-4 w-4 ${
                  i < hearts ? 'text-rose-400' : 'text-white/25'
                }`}
                fill={i < hearts ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="relative mt-5 overflow-hidden rounded-xl border border-white/15 bg-[#0f283b]">
        <canvas
          ref={canvasRef}
          data-testid="catcher-canvas"
          onPointerMove={handlePointerMove}
          onPointerDown={handlePointerMove}
          className="block h-[360px] w-full cursor-pointer touch-none sm:h-[400px]"
        />

        {phase === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#08121b]/65 p-6 text-center">
            <h3 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              Tarde de viento en la Ría
            </h3>
            <p className="mt-2 max-w-md text-sm text-white/80">
              Mové la bandeja con el mouse, el dedo o las flechas del teclado para
              atrapar mates, monedas y medialunas.
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#f3c86b] px-5 py-2.5 text-sm font-semibold text-[#0c1722] transition-colors hover:bg-[#f7d88e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              Empezar
            </button>
          </div>
        )}

        {(phase === 'victory' || phase === 'defeat') && (
          <div className="animate-modal-in absolute inset-0 flex flex-col items-center justify-center bg-[#08121b]/78 p-6 text-center">
            <h3 className="font-display text-3xl font-semibold text-white">
              {phase === 'victory' ? '¡Lo lograste!' : '¡Se los llevó el viento!'}
            </h3>
            <p className="mt-2 text-sm text-white/80">
              {phase === 'victory'
                ? `Atrapaste ${score} mates, monedas y medialunas.`
                : `Juntaste ${score} de ${CATCHER_TARGET_SCORE}. Probá una vez más.`}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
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
        )}
      </div>

      <p className="mt-3 text-center text-xs text-white/60">
        Controles: flechas izquierda / derecha, teclas A / D, o deslizá sobre el cielo.
      </p>
    </div>
  );
}
