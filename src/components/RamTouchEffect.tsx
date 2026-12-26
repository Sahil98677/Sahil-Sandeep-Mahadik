import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

const BLOCKED_SELECTOR =
  'dialog,[role="dialog"],details,a,button,input,textarea,select,option,label,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="link"],audio,video,iframe';

const MAX_PARTICLES = 24;
const EMIT_INTERVAL_MS = 140;
const RAM_AUDIO_SRC =
  '/assets/aistudio/Ram_Naam_Jap_-_11_000_Times_with_Counter_Ram_Ram_Chanting_with_Hanuman_Ji_The_Creator_Room__trimmed_by_happyscribe.com__7a5f00d6.mp3';
const TARGET_VOLUME = 0.7;

export const RamTouchEffect: React.FC = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const [songEnabled, setSongEnabled] = useState<boolean>(true);
  const songEnabledRef = useRef<boolean>(true);

  const clearFade = useCallback(() => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(
    (immediate = false) => {
      clearFade();
      const audio = audioRef.current;
      if (!audio) return;

      if (immediate || audio.paused) {
        audio.pause();
        audio.volume = TARGET_VOLUME;
        return;
      }

      const startVol = audio.volume;
      const steps = 6;
      let current = 0;

      fadeTimerRef.current = window.setInterval(() => {
        current += 1;
        const nextVol = Math.max(0, startVol * (1 - current / steps));
        audio.volume = nextVol;
        if (current >= steps) {
          clearFade();
          audio.pause();
          audio.volume = TARGET_VOLUME;
        }
      }, 25);
    },
    [clearFade]
  );

  const startPlayback = useCallback(() => {
    if (document.hidden || !songEnabledRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;

    clearFade();
    audio.loop = true;
    audio.volume = TARGET_VOLUME;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Ignore browser autoplay interruption if released immediately
      });
    }
  }, [clearFade]);

  // Toggle whether touching/holding the screen plays the song (never auto-plays on click)
  const handleToggleSong = () => {
    const next = !songEnabledRef.current;
    songEnabledRef.current = next;
    setSongEnabled(next);
    if (!next) {
      stopPlayback(true);
    }
  };

  // Clean up audio fade timer on unmount
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      clearFade();
      if (audio) {
        audio.pause();
      }
    };
  }, [clearFade]);

  // Press/touch-and-hold particle effect + touch-gated MP3 audio trigger
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setInterval> | null = null;
    let x = 0;
    let y = 0;
    let startX = 0;
    let startY = 0;
    let touchHold = false;
    let activePointer: number | null = null;
    const particles = new Set<HTMLSpanElement>();

    const isEmptySpace = (target: EventTarget | null): boolean => {
      return target instanceof Element && !target.closest(BLOCKED_SELECTOR);
    };

    const emit = () => {
      if (particles.size >= MAX_PARTICLES) return;

      const word = document.createElement('span');
      word.className = 'ram-particle';
      word.textContent = 'राम';
      word.setAttribute('aria-hidden', 'true');
      word.style.left = `${Math.max(28, Math.min(x, window.innerWidth - 28))}px`;
      word.style.top = `${Math.max(24, Math.min(y, window.innerHeight - 24))}px`;
      document.body.append(word);
      particles.add(word);

      const remove = () => {
        particles.delete(word);
        word.remove();
      };

      if (!word.animate) {
        window.setTimeout(remove, 700);
        return;
      }

      const drift = (Math.random() - 0.5) * 110;
      const reduced = reducedMotion.matches;
      const animation = word.animate(
        reduced
          ? [{ opacity: 0.9 }, { opacity: 0 }]
          : [
              { opacity: 0, transform: 'translate(-50%, -50%) scale(.7)' },
              { opacity: 1, offset: 0.15, transform: 'translate(-50%, -75%) scale(1)' },
              { opacity: 0, transform: `translate(calc(-50% + ${drift}px), -130px) scale(.85)` },
            ],
        {
          duration: reduced ? 650 : 1500,
          easing: 'ease-out',
          fill: 'forwards',
        }
      );

      animation.onfinish = animation.oncancel = remove;
    };

    const stop = () => {
      const wasGenerating = timer !== null;
      const pointer = activePointer;
      activePointer = null;

      if (timer !== null) {
        clearInterval(timer);
        timer = null;
      }

      stopPlayback(false);
      document.documentElement.classList.remove('ram-holding');

      if (pointer !== null && document.documentElement.hasPointerCapture?.(pointer)) {
        try {
          document.documentElement.releasePointerCapture(pointer);
        } catch {
          // Ignore if capture was already lost
        }
      }

      if (wasGenerating) {
        window.dispatchEvent(new CustomEvent<boolean>('ram-rain-mode', { detail: false }));
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.button !== 0 ||
        !event.isPrimary ||
        !['mouse', 'touch', 'pen'].includes(event.pointerType) ||
        !isEmptySpace(event.target)
      ) {
        return;
      }

      if (event.pointerType === 'mouse') event.preventDefault();

      stop();
      activePointer = event.pointerId;
      touchHold = event.pointerType !== 'mouse';
      x = startX = event.clientX;
      y = startY = event.clientY;
      document.documentElement.classList.add('ram-holding');

      try {
        document.documentElement.setPointerCapture(event.pointerId);
      } catch {
        // Global release listeners remain the fallback.
      }

      emit();
      timer = setInterval(emit, EMIT_INTERVAL_MS);
      window.dispatchEvent(new CustomEvent<boolean>('ram-rain-mode', { detail: true }));

      if (songEnabledRef.current) {
        startPlayback();
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (timer === null || event.pointerId !== activePointer) return;
      if (
        (!touchHold && !(event.buttons & 1)) ||
        (touchHold && Math.hypot(event.clientX - startX, event.clientY - startY) > 12)
      ) {
        stop();
        return;
      }
      x = event.clientX;
      y = event.clientY;
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerId === activePointer && (touchHold || event.button === 0)) {
        stop();
      }
    };

    const handlePointerCancel = (event: PointerEvent) => {
      if (event.pointerId === activePointer) stop();
    };

    const handleLostPointerCapture = (event: PointerEvent) => {
      if (event.pointerId === activePointer) stop();
    };

    const handleContextMenu = (event: MouseEvent) => {
      if (timer !== null && touchHold) event.preventDefault();
    };

    const handleVisibilityChange = () => {
      if (document.hidden) stop();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') stop();
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: false });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerCancel);
    document.documentElement.addEventListener('lostpointercapture', handleLostPointerCapture);
    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('blur', stop);
    window.addEventListener('pagehide', stop);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      stop();
      particles.forEach((word) => word.remove());
      particles.clear();
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerCancel);
      document.documentElement.removeEventListener('lostpointercapture', handleLostPointerCapture);
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('blur', stop);
      window.removeEventListener('pagehide', stop);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [startPlayback, stopPlayback]);

  return (
    <>
      <audio
        ref={audioRef}
        src={RAM_AUDIO_SRC}
        preload="auto"
        loop
        aria-hidden="true"
        className="hidden print:hidden"
      />
      <button
        id="btn-toggle-ram-song"
        type="button"
        onClick={handleToggleSong}
        aria-pressed={!songEnabled}
        title={
          songEnabled
            ? 'Touch song is on. Click to pause song.'
            : 'Touch song is paused. Click to turn it back on.'
        }
        className="fixed bottom-[68px] left-4 sm:left-6 z-30 inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-[11px] sm:text-xs font-mono bg-white/85 dark:bg-[#141a12]/90 text-zinc-700 dark:text-[#d6e6c8] border border-zinc-300/90 dark:border-[#536344]/80 hover:border-amber-600 dark:hover:border-[#ffb95f] hover:text-amber-700 dark:hover:text-[#ffb95f] shadow-sm hover:shadow-md backdrop-blur-md transition-all cursor-pointer print:hidden"
      >
        {songEnabled ? (
          <>
            <Pause className="w-3 h-3" />
            <span className="hidden sm:inline">Pause song</span>
            <span className="sm:hidden">Pause</span>
          </>
        ) : (
          <>
            <Play className="w-3 h-3" />
            <span className="hidden sm:inline">Play song</span>
            <span className="sm:hidden">Play</span>
          </>
        )}
      </button>
    </>
  );
};
