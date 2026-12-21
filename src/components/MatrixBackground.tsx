import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

interface MatrixStream {
  x: number;
  y: number;
  speed: number;
  length: number;
  characters: string[];
}

interface MatrixBackgroundProps {
  isDarkMode: boolean;
}

const GLYPHS: string[] = [
  // Devanagari numerals (Sanskrit & Marathi)
  '०', '१', '२', '३', '४', '५', '६', '७', '८', '९',
  // Sanskrit & Marathi vowels (स्वर)
  'अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ',
  // Consonants (व्यंजन) including Marathi 'ळ'
  'क', 'ख', 'ग', 'घ', 'च', 'छ', 'ज', 'झ',
  'ट', 'ठ', 'ड', 'ढ', 'ण', 'त', 'थ', 'द', 'ध', 'न',
  'प', 'फ', 'ब', 'भ', 'म', 'य', 'र', 'ल', 'व',
  'श', 'ष', 'स', 'ह', 'ळ',
  // Classic Sanskrit conjuncts & symbol
  'क्ष', 'ज्ञ', 'ॐ',
  // Subtle code symbols
  '{', '}', '<', '>', '/',
];
const CELL = 24;
const TARGET_FRAME_MS = 1000 / 24;

function randomGlyph(): string {
  return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
}

export const MatrixBackground: React.FC<MatrixBackgroundProps> = ({ isDarkMode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const darkModeRef = useRef<boolean>(isDarkMode);
  const [paused, setPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const pausedRef = useRef<boolean>(paused);

  useEffect(() => {
    darkModeRef.current = isDarkMode;
  }, [isDarkMode]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let streams: MatrixStream[] = [];
    let ramRain = false;

    const seed = () => {
      streams = Array.from({ length: Math.ceil(width / CELL) }, (_, index) => ({
        x: index * CELL + CELL / 2,
        y: Math.random() * (height + 450) - 250,
        speed: 28 + Math.random() * 40,
        length: 8 + Math.floor(Math.random() * 14),
        characters: Array.from({ length: 24 }, randomGlyph),
      }));
    };

    const draw = (delta = 0) => {
      context.clearRect(0, 0, width, height);
      context.font = ramRain
        ? '18px "Noto Sans Devanagari", "Kohinoor Devanagari", "Mangal", sans-serif'
        : '15px "Noto Sans Devanagari", "Kohinoor Devanagari", "Mangal", "JetBrains Mono", ui-monospace, monospace';
      context.textAlign = 'center';

      const dark = darkModeRef.current;

      for (let column = 0; column < streams.length; column++) {
        const stream = streams[column];
        stream.y += stream.speed * delta;
        if (stream.y - stream.length * CELL > height) {
          stream.y = -CELL;
        }

        for (let i = 0; i < stream.length; i++) {
          const y = stream.y - i * CELL;
          if (y < -CELL || y > height + CELL) continue;
          // Whole words need more horizontal and vertical space than code glyphs.
          if (ramRain && (column % 2 || i % 2)) continue;

          if (ramRain) {
            const alpha = i === 0 ? 0.35 : 0.19 * (1 - i / stream.length);
            if (dark) {
              context.fillStyle =
                i === 0
                  ? `rgba(255,185,95,${alpha + 0.08})`
                  : `rgba(255,153,51,${alpha + 0.03})`;
            } else {
              context.fillStyle =
                i === 0
                  ? `rgba(234,88,12,${alpha + 0.1})`
                  : `rgba(249,115,22,${alpha + 0.05})`;
            }
          } else if (dark) {
            const alpha = i === 0 ? 0.35 : 0.19 * (1 - i / stream.length);
            context.fillStyle =
              i === 0 ? `rgba(180,255,175,${alpha})` : `rgba(64,220,105,${alpha})`;
          } else {
            const alpha = i === 0 ? 0.32 : 0.18 * (1 - i / stream.length);
            context.fillStyle =
              i === 0 ? `rgba(5,150,105,${alpha})` : `rgba(16,185,129,${alpha})`;
          }

          context.fillText(ramRain ? 'राम' : stream.characters[i], stream.x, y);
        }

        if (delta && Math.random() < 0.025) {
          const i = Math.floor(Math.random() * stream.characters.length);
          stream.characters[i] = randomGlyph();
        }
      }
    };

    const tick = (timestamp: number) => {
      frame = 0;
      if (pausedRef.current || document.hidden) return;
      if (!last) last = timestamp;
      const elapsed = timestamp - last;
      if (elapsed >= TARGET_FRAME_MS) {
        draw(Math.min(elapsed / 1000, 0.1));
        last = timestamp;
      }
      frame = requestAnimationFrame(tick);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      draw(0);
      if (!pausedRef.current && !document.hidden) {
        frame = requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      seed();
      draw(0);
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      setPaused(event.matches);
    };

    // Expose a small custom event so theme/pause updates redraw immediately
    const handleSyncEvent = () => sync();

    const handleRamRainMode = (event: Event) => {
      const customEvent = event as CustomEvent<boolean>;
      ramRain = customEvent.detail === true;
      canvas.dataset.mode = ramRain ? 'ram' : 'matrix';
      draw(0); // Switch immediately, even if background motion is paused.
    };

    canvas.dataset.mode = 'matrix';
    reducedMotion.addEventListener('change', handleMotionChange);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('matrix-bg-sync', handleSyncEvent);
    window.addEventListener('ram-rain-mode', handleRamRainMode);

    resize();
    sync();

    return () => {
      cancelAnimationFrame(frame);
      reducedMotion.removeEventListener('change', handleMotionChange);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('resize', resize);
      window.removeEventListener('matrix-bg-sync', handleSyncEvent);
      window.removeEventListener('ram-rain-mode', handleRamRainMode);
    };
  }, []);

  // Redraw and start/stop loop whenever theme or paused state changes
  useEffect(() => {
    window.dispatchEvent(new Event('matrix-bg-sync'));
  }, [isDarkMode, paused]);

  return (
    <>
      <canvas
        ref={canvasRef}
        id="matrix-background"
        aria-hidden="true"
        className="fixed inset-0 w-full h-full z-0 pointer-events-none print:hidden"
      />
      <button
        id="btn-toggle-matrix"
        type="button"
        onClick={() => setPaused((prev) => !prev)}
        aria-pressed={paused}
        title={
          paused
            ? 'Background paused. Click to animate the rain.'
            : 'Background running. Click to pause the rain.'
        }
        className="fixed bottom-6 left-4 sm:left-6 z-30 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[11px] sm:text-xs font-mono bg-white/85 dark:bg-[#141a12]/90 text-zinc-700 dark:text-[#d6e6c8] border border-zinc-300/90 dark:border-[#536344]/80 hover:border-emerald-600 dark:hover:border-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 shadow-sm hover:shadow-md backdrop-blur-md transition-all cursor-pointer print:hidden"
      >
        {paused ? (
          <>
            <Play className="w-3 h-3" />
            <span className="hidden sm:inline">Play background</span>
            <span className="sm:hidden">Play bg</span>
          </>
        ) : (
          <>
            <Pause className="w-3 h-3" />
            <span className="hidden sm:inline">Pause background</span>
            <span className="sm:hidden">Pause bg</span>
          </>
        )}
      </button>
    </>
  );
};
