import React, { useCallback, useEffect, useRef } from 'react';

const BLOCKED_SELECTOR =
  'dialog,[role="dialog"],details,a,button,input,textarea,select,option,label,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="link"],audio,video,iframe,#ram-yt-player-wrap';

const MAX_PARTICLES = 24;
const EMIT_INTERVAL_MS = 140;
const DEFAULT_YT_VIDEO_ID = '9r4jxs6XY9k';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (volume: number) => void;
  unMute: () => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    config: {
      host?: string;
      videoId: string;
      width?: number | string;
      height?: number | string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousReady === 'function') previousReady();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        reject(new Error('YouTube API failed to initialize'));
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existing) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        ytApiPromise = null;
        reject(new Error('Could not load YouTube IFrame API'));
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

export const RamTouchEffect: React.FC = () => {
  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef<boolean>(false);
  const pendingYtPlayRef = useRef<boolean>(false);

  // Initialize hidden official YouTube IFrame Player API for hold-to-play audio
  useEffect(() => {
    let cancelled = false;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !ytContainerRef.current) return;

        ytPlayerRef.current = new YT.Player(ytContainerRef.current, {
          host: 'https://www.youtube-nocookie.com',
          videoId: DEFAULT_YT_VIDEO_ID,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 0,
            controls: 0,
            enablejsapi: 1,
            loop: 1,
            playlist: DEFAULT_YT_VIDEO_ID,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              ytReadyRef.current = true;
              try {
                event.target.setVolume(70);
                if (pendingYtPlayRef.current) {
                  event.target.unMute();
                  event.target.playVideo();
                }
              } catch {
                // Ignore autoplay restrictions
              }
            },
            onStateChange: (event) => {
              // ENDED === 0 -> keep looping while holding
              if (event.data === 0 && pendingYtPlayRef.current) {
                try {
                  event.target.playVideo();
                } catch {
                  // Ignore
                }
              }
            },
          },
        });
      })
      .catch(() => {
        // Silently ignore if offline or blocked
      });

    return () => {
      cancelled = true;
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        ytPlayerRef.current = null;
        ytReadyRef.current = false;
      }
    };
  }, []);

  const stopPlayback = useCallback(() => {
    pendingYtPlayRef.current = false;
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // Ignore pause race
      }
    }
  }, []);

  const startPlayback = useCallback(() => {
    if (document.hidden) return;
    pendingYtPlayRef.current = true;
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume(70);
        ytPlayerRef.current.playVideo();
      } catch {
        // Ignore autoplay restrictions
      }
    }
  }, []);

  // Press/touch-and-hold particle effect + background audio trigger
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

      if (wasGenerating) {
        stopPlayback();
      }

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
      startPlayback();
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
    <div
      id="ram-yt-player-wrap"
      aria-hidden="true"
      className="fixed w-[1px] h-[1px] -left-[9999px] -top-[9999px] opacity-0 pointer-events-none overflow-hidden print:hidden"
    >
      <div ref={ytContainerRef} className="w-full h-full" />
    </div>
  );
};
