import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  Music2,
  Play,
  Square,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

const BLOCKED_SELECTOR =
  'dialog,[role="dialog"],details,a,button,input,textarea,select,option,label,[contenteditable]:not([contenteditable="false"]),[role="button"],[role="link"],audio,video,iframe,#ram-audio-controls,#ram-yt-player-wrap';

const MAX_PARTICLES = 24;
const EMIT_INTERVAL_MS = 140;
const SOUND_ENABLED_KEY = 'sahil_ram_sound_enabled_v1';
const AUDIO_MODE_KEY = 'sahil_ram_audio_mode_v2';
const AUDIO_URL_KEY = 'sahil_ram_audio_url_v1';

const DEFAULT_YT_VIDEO_ID = '9r4jxs6XY9k';
const DEFAULT_YT_TITLE = 'Ram Naam Jap';
const DEFAULT_YT_AUTHOR = 'The Creator Room';
const DEFAULT_YT_URL = 'https://youtu.be/9r4jxs6XY9k';

type AudioMode = 'youtube' | 'tanpura' | 'om' | 'bell' | 'file' | 'url';

interface SynthSession {
  stop: () => void;
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (volume: number) => void;
  unMute: () => void;
  loadVideoById: (videoId: string) => void;
  cueVideoById: (videoId: string) => void;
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
        onError?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
  };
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

function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.hostname.includes('youtu.be')) {
      const id = parsed.pathname.replace(/^\//, '').split('/')[0];
      return /^[\w-]{11}$/.test(id) ? id : null;
    }
    if (parsed.hostname.includes('youtube.com') || parsed.hostname.includes('youtube-nocookie.com')) {
      const v = parsed.searchParams.get('v');
      if (v && /^[\w-]{11}$/.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (embedIdx !== -1 && parts[embedIdx + 1] && /^[\w-]{11}$/.test(parts[embedIdx + 1])) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

function getAudioContextClass(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as Window & { webkitAudioContext?: typeof AudioContext };
  return window.AudioContext || win.webkitAudioContext || null;
}

function startTanpuraDrone(ctx: AudioContext): SynthSession {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.65);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(620, ctx.currentTime);
  filter.Q.setValueAtTime(1.2, ctx.currentTime);

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.setValueAtTime(0.18, ctx.currentTime);
  lfoGain.gain.setValueAtTime(140, ctx.currentTime);
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);

  filter.connect(master);
  master.connect(ctx.destination);

  const notes: Array<{ freq: number; type: OscillatorType; gain: number }> = [
    { freq: 138.59, type: 'sawtooth', gain: 0.28 },
    { freq: 138.85, type: 'triangle', gain: 0.22 },
    { freq: 207.65, type: 'triangle', gain: 0.2 },
    { freq: 277.18, type: 'sine', gain: 0.16 },
  ];

  const oscillators: OscillatorNode[] = [lfo];
  for (const n of notes) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = n.type;
    osc.frequency.setValueAtTime(n.freq, ctx.currentTime);
    g.gain.setValueAtTime(n.gain, ctx.currentTime);
    osc.connect(g);
    g.connect(filter);
    osc.start();
    oscillators.push(osc);
  }
  lfo.start();

  let stopped = false;
  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      } catch {
        // Ignore teardown race
      }
      window.setTimeout(() => {
        for (const osc of oscillators) {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // Already stopped
          }
        }
        master.disconnect();
      }, 520);
    },
  };
}

function startOmResonance(ctx: AudioContext): SynthSession {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.8);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(480, ctx.currentTime);
  filter.connect(master);
  master.connect(ctx.destination);

  const partials = [
    { freq: 136.1, gain: 0.42 },
    { freq: 136.6, gain: 0.18 },
    { freq: 272.2, gain: 0.16 },
    { freq: 408.3, gain: 0.08 },
  ];

  const oscillators: OscillatorNode[] = [];
  for (const p of partials) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(p.freq, ctx.currentTime);
    g.gain.setValueAtTime(p.gain, ctx.currentTime);
    osc.connect(g);
    g.connect(filter);
    osc.start();
    oscillators.push(osc);
  }

  let stopped = false;
  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      } catch {
        // Ignore teardown race
      }
      window.setTimeout(() => {
        for (const osc of oscillators) {
          try {
            osc.stop();
            osc.disconnect();
          } catch {
            // Already stopped
          }
        }
        master.disconnect();
      }, 620);
    },
  };
}

function startTempleBell(ctx: AudioContext): SynthSession {
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.24, ctx.currentTime);
  master.connect(ctx.destination);

  let stopped = false;

  const strike = () => {
    if (stopped) return;
    const now = ctx.currentTime;
    const harmonics = [
      { freq: 528, gain: 0.4, decay: 2.8 },
      { freq: 1056, gain: 0.18, decay: 1.9 },
      { freq: 1584, gain: 0.09, decay: 1.2 },
      { freq: 792, gain: 0.12, decay: 2.2 },
    ];
    for (const h of harmonics) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(h.freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(h.gain, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + h.decay);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + h.decay + 0.1);
    }
  };

  strike();
  const intervalId = window.setInterval(strike, 2400);

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      clearInterval(intervalId);
      const now = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now);
        master.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      } catch {
        // Ignore teardown race
      }
      window.setTimeout(() => {
        master.disconnect();
      }, 460);
    },
  };
}

const BUILTIN_OPTIONS: Array<{ id: 'tanpura' | 'om' | 'bell'; label: string; desc: string }> = [
  { id: 'tanpura', label: 'Tanpura Drone', desc: 'Warm Sa-Pa-Sa ambient drone' },
  { id: 'om', label: 'Om Resonance', desc: 'Deep 136.1 Hz singing bowl hum' },
  { id: 'bell', label: 'Temple Bell', desc: 'Soft harmonic chime on hold' },
];

export const RamTouchEffect: React.FC = () => {
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_ENABLED_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [audioMode, setAudioMode] = useState<AudioMode>(() => {
    try {
      const saved = localStorage.getItem(AUDIO_MODE_KEY) as AudioMode | null;
      if (
        saved === 'youtube' ||
        saved === 'tanpura' ||
        saved === 'om' ||
        saved === 'bell' ||
        saved === 'url'
      ) {
        return saved;
      }
      return 'youtube';
    } catch {
      return 'youtube';
    }
  });
  const [customUrl, setCustomUrl] = useState<string>(() => {
    try {
      return localStorage.getItem(AUDIO_URL_KEY) || '';
    } catch {
      return '';
    }
  });
  const [customFileName, setCustomFileName] = useState<string | null>(null);
  const [customFileUrl, setCustomFileUrl] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [previewingMode, setPreviewingMode] = useState<AudioMode | null>(null);
  const [ytReady, setYtReady] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const ytContainerRef = useRef<HTMLDivElement | null>(null);
  const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
  const ytReadyRef = useRef<boolean>(false);
  const ytVideoIdRef = useRef<string>(DEFAULT_YT_VIDEO_ID);
  const pendingYtPlayRef = useRef<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSynthRef = useRef<SynthSession | null>(null);
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewTimerRef = useRef<number | null>(null);
  const playbackRequestRef = useRef<number>(0);

  const soundEnabledRef = useRef<boolean>(soundEnabled);
  const audioModeRef = useRef<AudioMode>(audioMode);
  const customUrlRef = useRef<string>(customUrl);
  const customFileUrlRef = useRef<string | null>(customFileUrl);

  const activeYoutubeId =
    audioMode === 'url'
      ? extractYouTubeId(customUrl) || DEFAULT_YT_VIDEO_ID
      : DEFAULT_YT_VIDEO_ID;

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
    try {
      localStorage.setItem(SOUND_ENABLED_KEY, String(soundEnabled));
    } catch {
      // Ignore storage errors
    }
  }, [soundEnabled]);

  useEffect(() => {
    audioModeRef.current = audioMode;
    try {
      if (audioMode !== 'file') {
        localStorage.setItem(AUDIO_MODE_KEY, audioMode);
      }
    } catch {
      // Ignore storage errors
    }
  }, [audioMode]);

  useEffect(() => {
    customUrlRef.current = customUrl;
    try {
      localStorage.setItem(AUDIO_URL_KEY, customUrl);
    } catch {
      // Ignore storage errors
    }
  }, [customUrl]);

  useEffect(() => {
    customFileUrlRef.current = customFileUrl;
  }, [customFileUrl]);

  // Revoke object URL on change/unmount
  useEffect(() => {
    return () => {
      if (customFileUrl) {
        URL.revokeObjectURL(customFileUrl);
      }
    };
  }, [customFileUrl]);

  // Initialize official YouTube IFrame Player API when using YouTube mode
  useEffect(() => {
    const usesYouTube =
      audioMode === 'youtube' || (audioMode === 'url' && !!extractYouTubeId(customUrl));
    if (!usesYouTube) {
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch {
          // Ignore teardown errors
        }
        ytPlayerRef.current = null;
        ytReadyRef.current = false;
        setYtReady(false);
      }
      return;
    }

    let cancelled = false;

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !ytContainerRef.current) return;

        // If player already exists, swap video if needed
        if (ytPlayerRef.current && ytReadyRef.current) {
          if (ytVideoIdRef.current !== activeYoutubeId) {
            ytVideoIdRef.current = activeYoutubeId;
            try {
              ytPlayerRef.current.cueVideoById(activeYoutubeId);
            } catch {
              // Ignore cue errors
            }
          }
          return;
        }

        ytVideoIdRef.current = activeYoutubeId;
        ytPlayerRef.current = new YT.Player(ytContainerRef.current, {
          host: 'https://www.youtube-nocookie.com',
          videoId: activeYoutubeId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 0,
            controls: 1,
            enablejsapi: 1,
            loop: 1,
            playlist: activeYoutubeId,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              ytReadyRef.current = true;
              setYtReady(true);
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
            onError: () => {
              setAudioError('YouTube audio unavailable here. Try a built-in sound or MP3.');
            },
          },
        });
      })
      .catch(() => {
        if (!cancelled) {
          setAudioError('Could not load YouTube player. Check network or try another sound.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [audioMode, customUrl, activeYoutubeId]);

  // Destroy YouTube player on component unmount
  useEffect(() => {
    return () => {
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
    playbackRequestRef.current += 1;
    pendingYtPlayRef.current = false;
    if (previewTimerRef.current !== null) {
      clearTimeout(previewTimerRef.current);
      previewTimerRef.current = null;
    }
    setPreviewingMode(null);

    if (activeSynthRef.current) {
      activeSynthRef.current.stop();
      activeSynthRef.current = null;
    }
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
    }
    if (ytPlayerRef.current && ytReadyRef.current) {
      try {
        ytPlayerRef.current.pauseVideo();
      } catch {
        // Ignore pause race
      }
    }
  }, []);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    const Ctx = getAudioContextClass();
    if (!Ctx) return null;
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new Ctx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {
        // Browser may require another user gesture
      });
    }
    return audioCtxRef.current;
  }, []);

  const startPlayback = useCallback(
    (modeOverride?: AudioMode, isPreview = false) => {
      if (!isPreview && (!soundEnabledRef.current || document.hidden)) return;
      stopPlayback();
      setAudioError(null);

      const mode = modeOverride ?? audioModeRef.current;
      const requestId = playbackRequestRef.current;
      const urlIsYouTube = mode === 'url' && !!extractYouTubeId(customUrlRef.current);

      if (mode === 'youtube' || urlIsYouTube) {
        pendingYtPlayRef.current = true;
        if (ytPlayerRef.current && ytReadyRef.current) {
          try {
            ytPlayerRef.current.unMute();
            ytPlayerRef.current.setVolume(70);
            ytPlayerRef.current.playVideo();
          } catch {
            setAudioError('Press play on the YouTube mini-player to start audio.');
          }
        }
      } else if (mode === 'file' || mode === 'url') {
        const src = mode === 'file' ? customFileUrlRef.current : customUrlRef.current.trim();
        if (!src) {
          setAudioError(
            mode === 'file'
              ? 'Please choose an audio file first.'
              : 'Please enter a valid audio or YouTube URL.'
          );
          return;
        }
        const audioEl = htmlAudioRef.current;
        if (!audioEl) return;
        if (audioEl.src !== src) {
          audioEl.src = src;
        }
        audioEl.volume = 0.65;
        audioEl.loop = true;
        audioEl
          .play()
          .then(() => {
            if (requestId !== playbackRequestRef.current) {
              audioEl.pause();
            }
          })
          .catch((error: DOMException) => {
            if (requestId !== playbackRequestRef.current || error.name === 'AbortError') return;
            setAudioError('Could not play that audio source.');
          });
      } else {
        const ctx = ensureAudioContext();
        if (!ctx) {
          setAudioError('Web Audio is not supported in this browser.');
          return;
        }
        if (mode === 'tanpura') {
          activeSynthRef.current = startTanpuraDrone(ctx);
        } else if (mode === 'om') {
          activeSynthRef.current = startOmResonance(ctx);
        } else {
          activeSynthRef.current = startTempleBell(ctx);
        }
      }

      if (isPreview) {
        setPreviewingMode(mode);
        previewTimerRef.current = window.setTimeout(() => {
          stopPlayback();
        }, mode === 'youtube' || urlIsYouTube ? 8000 : 4500);
      }
    },
    [ensureAudioContext, stopPlayback]
  );

  // Press/touch-and-hold particle effect + audio trigger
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

      if (soundEnabledRef.current) {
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
      if (event.key === 'Escape') {
        stop();
        setPickerOpen(false);
      }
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
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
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

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (!next) stopPlayback();
      return next;
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (customFileUrl) {
      URL.revokeObjectURL(customFileUrl);
    }
    const objectUrl = URL.createObjectURL(file);
    setCustomFileUrl(objectUrl);
    setCustomFileName(file.name);
    setAudioMode('file');
    setAudioError(null);
    setSoundEnabled(true);
  };

  const handlePreview = (mode: AudioMode) => {
    if (previewingMode === mode) {
      stopPlayback();
    } else {
      startPlayback(mode, true);
    }
  };

  const usesYouTube =
    audioMode === 'youtube' || (audioMode === 'url' && !!extractYouTubeId(customUrl));
  const showYouTubeCard = usesYouTube && pickerOpen;

  const currentModeLabel =
    audioMode === 'youtube'
      ? 'Ram Naam Jap'
      : audioMode === 'tanpura'
      ? 'Tanpura'
      : audioMode === 'om'
      ? 'Om Hum'
      : audioMode === 'bell'
      ? 'Bell'
      : audioMode === 'file'
      ? customFileName || 'Custom File'
      : extractYouTubeId(customUrl)
      ? 'YouTube'
      : 'Audio URL';

  return (
    <>
      {/* Official YouTube Mini-Player (kept mounted so hold-to-play reacts immediately) */}
      {usesYouTube && (
        <div
          id="ram-yt-player-wrap"
          aria-hidden={!showYouTubeCard}
          className={`fixed z-30 w-[224px] rounded-xl overflow-hidden bg-zinc-950/95 border border-amber-500/40 shadow-2xl backdrop-blur-md transition-all duration-200 origin-bottom-left print:hidden ${
            pickerOpen
              ? 'top-20 left-4 sm:top-auto sm:bottom-[112px] sm:left-[356px]'
              : 'bottom-[112px] left-4 sm:left-6'
          } ${
            showYouTubeCard
              ? 'opacity-100 scale-100 pointer-events-auto'
              : 'opacity-0 scale-95 pointer-events-none'
          }`}
        >
          <div className="w-[224px] h-[126px] bg-black">
            <div ref={ytContainerRef} className="w-full h-full" />
          </div>
          <div className="px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10px] font-mono text-amber-200/90 bg-zinc-950">
            <span className="truncate">
              {ytReady ? `${DEFAULT_YT_TITLE} • ${DEFAULT_YT_AUTHOR}` : 'Loading YouTube player…'}
            </span>
            <a
              href={audioMode === 'url' && customUrl.trim() ? customUrl : DEFAULT_YT_URL}
              target="_blank"
              rel="noreferrer"
              title="Open on YouTube"
              className="text-amber-400 hover:text-amber-300 shrink-0"
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}

      <div id="ram-audio-controls" className="fixed bottom-17 left-4 sm:left-6 z-30 print:hidden">
        <audio ref={htmlAudioRef} preload="none" loop className="hidden" />

        {/* Audio Selection Popover */}
        {pickerOpen && (
          <div
            role="dialog"
            aria-label="Select hold audio"
            className="absolute bottom-full left-0 mb-2 w-72 sm:w-80 rounded-2xl bg-white/95 dark:bg-[#141a12]/95 border border-zinc-300/90 dark:border-[#536344]/80 shadow-xl backdrop-blur-md p-3.5 text-zinc-800 dark:text-[#e6f0dc]"
          >
            <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-zinc-200/80 dark:border-[#2e3a28]">
              <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-amber-700 dark:text-[#ffb95f]">
                <Music2 className="w-3.5 h-3.5" />
                <span>राम Hold Audio</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopPlayback();
                  setPickerOpen(false);
                }}
                aria-label="Close audio selector"
                className="p-1 rounded-lg text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white hover:bg-zinc-200/70 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Selected YouTube Track */}
            <div className="space-y-1.5">
              <div
                className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border transition-colors ${
                  audioMode === 'youtube'
                    ? 'bg-amber-500/12 border-amber-500/50 dark:bg-[#ff9933]/15 dark:border-[#ff9933]/50'
                    : 'bg-zinc-100/70 dark:bg-white/5 border-zinc-200/70 dark:border-white/10 hover:border-amber-500/30'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setAudioMode('youtube');
                    setAudioError(null);
                    setSoundEnabled(true);
                  }}
                  className="flex-1 text-left cursor-pointer min-w-0"
                >
                  <div className="flex items-center gap-1.5 text-xs font-semibold truncate">
                    <span>{DEFAULT_YT_TITLE} (YouTube)</span>
                    {audioMode === 'youtube' && (
                      <Check className="w-3 h-3 text-amber-600 dark:text-[#ffb95f] shrink-0" />
                    )}
                  </div>
                  <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                    {DEFAULT_YT_AUTHOR} • Official embed
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => handlePreview('youtube')}
                  aria-label={
                    previewingMode === 'youtube' ? 'Stop YouTube preview' : 'Preview Ram Naam Jap'
                  }
                  title={previewingMode === 'youtube' ? 'Stop preview' : 'Preview sound'}
                  className="p-1.5 rounded-lg bg-white/80 dark:bg-black/30 border border-zinc-200 dark:border-white/15 text-zinc-700 dark:text-[#ffb95f] hover:text-amber-700 dark:hover:text-white cursor-pointer shrink-0"
                >
                  {previewingMode === 'youtube' ? (
                    <Square className="w-3 h-3 fill-current" />
                  ) : (
                    <Play className="w-3 h-3 fill-current" />
                  )}
                </button>
              </div>

              {/* Built-in Royalty-Free Ambient Sounds */}
              {BUILTIN_OPTIONS.map((opt) => {
                const selected = audioMode === opt.id;
                const isPreviewing = previewingMode === opt.id;
                return (
                  <div
                    key={opt.id}
                    className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border transition-colors ${
                      selected
                        ? 'bg-amber-500/12 border-amber-500/50 dark:bg-[#ff9933]/15 dark:border-[#ff9933]/50'
                        : 'bg-zinc-100/70 dark:bg-white/5 border-zinc-200/70 dark:border-white/10 hover:border-amber-500/30'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setAudioMode(opt.id);
                        setAudioError(null);
                        setSoundEnabled(true);
                      }}
                      className="flex-1 text-left cursor-pointer min-w-0"
                    >
                      <div className="flex items-center gap-1.5 text-xs font-semibold truncate">
                        <span>{opt.label}</span>
                        {selected && (
                          <Check className="w-3 h-3 text-amber-600 dark:text-[#ffb95f] shrink-0" />
                        )}
                      </div>
                      <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                        {opt.desc}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreview(opt.id)}
                      aria-label={isPreviewing ? `Stop ${opt.label} preview` : `Preview ${opt.label}`}
                      title={isPreviewing ? 'Stop preview' : 'Preview sound'}
                      className="p-1.5 rounded-lg bg-white/80 dark:bg-black/30 border border-zinc-200 dark:border-white/15 text-zinc-700 dark:text-[#ffb95f] hover:text-amber-700 dark:hover:text-white cursor-pointer shrink-0"
                    >
                      {isPreviewing ? (
                        <Square className="w-3 h-3 fill-current" />
                      ) : (
                        <Play className="w-3 h-3 fill-current" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Custom Audio File Upload */}
            <div className="mt-2.5 pt-2.5 border-t border-zinc-200/80 dark:border-[#2e3a28] space-y-2">
              <div className="flex items-center gap-1.5">
                <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-zinc-100 dark:bg-white/5 hover:bg-zinc-200/80 dark:hover:bg-white/10 border border-zinc-300/80 dark:border-white/15 cursor-pointer truncate">
                  <Upload className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {customFileName ? customFileName : 'Upload MP3 / WAV / OGG'}
                  </span>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {customFileUrl && (
                  <button
                    type="button"
                    onClick={() => handlePreview('file')}
                    aria-label={previewingMode === 'file' ? 'Stop preview' : 'Preview uploaded file'}
                    className="p-1.5 rounded-lg bg-white/80 dark:bg-black/30 border border-zinc-200 dark:border-white/15 text-zinc-700 dark:text-[#ffb95f] cursor-pointer shrink-0"
                  >
                    {previewingMode === 'file' ? (
                      <Square className="w-3 h-3 fill-current" />
                    ) : (
                      <Play className="w-3 h-3 fill-current" />
                    )}
                  </button>
                )}
              </div>

              {/* Direct Audio or YouTube URL */}
              <div className="flex items-center gap-1.5">
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => {
                    setCustomUrl(e.target.value);
                    setAudioError(null);
                    if (e.target.value.trim()) {
                      setAudioMode('url');
                    }
                  }}
                  placeholder="Or paste YouTube / .mp3 URL"
                  className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg text-[11px] font-mono bg-white dark:bg-black/30 border border-zinc-300/80 dark:border-white/15 text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-amber-500"
                />
                {customUrl.trim() && (
                  <button
                    type="button"
                    onClick={() => handlePreview('url')}
                    aria-label={previewingMode === 'url' ? 'Stop preview' : 'Preview URL'}
                    className="p-1.5 rounded-lg bg-white/80 dark:bg-black/30 border border-zinc-200 dark:border-white/15 text-zinc-700 dark:text-[#ffb95f] cursor-pointer shrink-0"
                  >
                    {previewingMode === 'url' ? (
                      <Square className="w-3 h-3 fill-current" />
                    ) : (
                      <Play className="w-3 h-3 fill-current" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {audioError && (
              <p className="mt-2 text-[10px] font-mono text-red-600 dark:text-red-400">
                {audioError}
              </p>
            )}

            <p className="mt-2 text-[10px] text-zinc-500 dark:text-zinc-400 leading-snug">
              Press &amp; hold empty space to play. Uses the official YouTube embed player.
            </p>
          </div>
        )}

        {/* Compact Floating Sound Toggle & Audio Picker Pill */}
        <div className="inline-flex items-center rounded-full bg-white/85 dark:bg-[#141a12]/90 border border-zinc-300/90 dark:border-[#536344]/80 shadow-sm hover:shadow-md backdrop-blur-md overflow-hidden">
          <button
            id="btn-toggle-ram-sound"
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            title={soundEnabled ? 'Mute राम hold sound' : 'Enable राम hold sound'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-[11px] sm:text-xs font-mono text-zinc-700 dark:text-[#d6e6c8] hover:text-amber-700 dark:hover:text-[#ffb95f] transition-colors cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-[#ffb95f]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound on' : 'Sound off'}</span>
          </button>

          <span className="h-4 w-px bg-zinc-300/80 dark:bg-[#536344]/60" aria-hidden="true" />

          <button
            id="btn-open-ram-audio-picker"
            type="button"
            onClick={() => setPickerOpen((prev) => !prev)}
            aria-expanded={pickerOpen}
            title={`Choose hold audio (current: ${currentModeLabel})`}
            className="inline-flex items-center gap-1 px-2.5 py-2 text-[11px] sm:text-xs font-mono text-zinc-600 dark:text-[#d6e6c8] hover:text-amber-700 dark:hover:text-[#ffb95f] transition-colors cursor-pointer max-w-[140px]"
          >
            <Music2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate hidden sm:inline">{currentModeLabel}</span>
          </button>
        </div>
      </div>
    </>
  );
};
