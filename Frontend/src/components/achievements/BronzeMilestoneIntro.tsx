import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { NeonArtBackground } from './neonArt/NeonArtBackground';
import { GoldMilestoneMedal } from './GoldMilestoneMedal';
import './BronzeMilestoneIntro.css';

interface BronzeMilestoneIntroProps {
  onComplete: () => void;
  onPreload?: () => void;
}

interface LuxuryCaption {
  text: string;
  theme: 'pink' | 'cyan' | 'violet' | 'gold' | 'rainbow';
  duration: number; // in milliseconds
  isCelebration?: boolean;
}

// Cinematic milestone celebration timeline with 30-second grand gold medal showcase.
const LUXURY_CAPTIONS: LuxuryCaption[] = [
  { text: 'EVERY CHALLENGE\nMADE US STRONGER.', theme: 'cyan', duration: 2600 },
  { text: 'WE LEARNED\nTOGETHER.', theme: 'violet', duration: 2500 },
  { text: 'ONE COMMUNITY.\nONE UNSTOPPABLE TEAM.', theme: 'pink', duration: 2900 },
  { text: 'THE WAIT\nIS OVER.', theme: 'gold', duration: 2400 },
  { text: 'WE REACHED\nGOLD.', theme: 'gold', duration: 3000, isCelebration: true },
  { text: '280 ACHIEVERS.\n2,661 SKILL BADGES.', theme: 'gold', duration: 2900, isCelebration: true },
  { text: 'WE MADE IT\nHAPPEN.', theme: 'rainbow', duration: 3800, isCelebration: true },
  // Grand Gold Medal Showcase: exactly 30.0 seconds
  { text: 'GDG ON-CAMPUS\nNECN', theme: 'gold', duration: 30000, isCelebration: true },
];

// Exact soundtrack timestamp thresholds for each caption (BPM-aligned)
const CAPTION_TIMESTAMPS = [0, 2.6, 5.1, 8.0, 10.4, 13.4, 16.3, 20.1];

export const BronzeMilestoneIntro: React.FC<BronzeMilestoneIntroProps> = ({
  onComplete,
  onPreload,
}) => {
  const [captionIndex, setCaptionIndex] = useState<number>(0);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlayingSound, setIsPlayingSound] = useState<boolean>(false);
  const [needsUserTap, setNeedsUserTap] = useState<boolean>(false);

  const fireworksCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioFadeRef = useRef<number | null>(null);
  const burstQueueRef = useRef<Array<{ x: number; y: number; scale?: number }>>([]);
  const isExitingRef = useRef(false);
  const celebrationActiveRef = useRef(false);
  const audioStartedRef = useRef<boolean>(false);
  const medalRevealedAtRef = useRef<number | null>(null);

  const onCompleteRef = useRef(onComplete);
  const onPreloadRef = useRef(onPreload);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onPreloadRef.current = onPreload;
  });

  const currentItem = LUXURY_CAPTIONS[captionIndex];
  const isFinalScreen = captionIndex === LUXURY_CAPTIONS.length - 1;

  useEffect(() => {
    celebrationActiveRef.current = Boolean(currentItem?.isCelebration);
    if (isFinalScreen && medalRevealedAtRef.current === null) {
      medalRevealedAtRef.current = performance.now();
    }
  }, [currentItem, isFinalScreen]);

  // -------------------------------------------------------------------------
  // CLEAN EXIT HANDLER (Ends music & transitions smoothly to dashboard)
  // -------------------------------------------------------------------------
  const handleExit = useCallback(() => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;
    setIsExiting(true);
    onPreloadRef.current?.();

    if (audioFadeRef.current) window.clearInterval(audioFadeRef.current);
    if (audioRef.current) {
      const a = audioRef.current;
      a.pause();
      a.currentTime = 0;
      a.volume = 0;
      setIsPlayingSound(false);
    }

    setTimeout(() => {
      onCompleteRef.current?.();
    }, 400);
  }, []);

  // -------------------------------------------------------------------------
  // FIREWORKS CLUSTER TRIGGER
  // -------------------------------------------------------------------------
  const fireGoldCluster = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    burstQueueRef.current.push(
      { x: w * 0.50, y: h * 0.42, scale: 1.35 },
      { x: w * 0.28, y: h * 0.40, scale: 1.15 },
      { x: w * 0.72, y: h * 0.38, scale: 1.20 },
      { x: w * 0.38, y: h * 0.22, scale: 1.10 },
      { x: w * 0.62, y: h * 0.24, scale: 1.10 }
    );
  }, []);

  // -------------------------------------------------------------------------
  // GUARANTEED AUDIO PLAYBACK FROM STARTING (0:00)
  // -------------------------------------------------------------------------
  const startCelebration = useCallback(() => {
    if (isExitingRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;

    // Reset audio explicitly to the start: 0:00
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = 1.0;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          audioStartedRef.current = true;
          setNeedsUserTap(false);
          setIsPlayingSound(true);
          setIsMuted(false);
          setCaptionIndex(0);
        })
        .catch(() => {
          // If still blocked for some reason, don't crash
        });
    }
  }, []);

  // Speaker button toggle
  const toggleSound = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const audio = audioRef.current;
      if (!audio) return;

      if (!audioStartedRef.current || audio.paused) {
        startCelebration();
      } else if (audio.muted) {
        audio.muted = false;
        setIsMuted(false);
      } else {
        audio.muted = true;
        setIsMuted(true);
      }
    },
    [startCelebration]
  );

  // Play silently fallback (when user explicitly skips sound)
  const handlePlaySilently = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setNeedsUserTap(false);
      audioStartedRef.current = false;
      setIsPlayingSound(false);
      setIsMuted(true);
    },
    []
  );

  // Screen click/touch handler: any tap while waiting starts celebration immediately from 0:00
  const handleOverlayClick = useCallback(() => {
    if (!audioStartedRef.current && needsUserTap) {
      startCelebration();
    }
  }, [needsUserTap, startCelebration]);

  // Initial mount & audio autoplay attempt
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;
    audio.volume = 1.0;
    audio.muted = false;

    try {
      audio.load();
    } catch {
      // safe fallback
    }

    // 1. Attempt unmuted autoplay from starting (0:00)
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          // Autoplay allowed by browser (e.g. desktop with MEI)
          audioStartedRef.current = true;
          setNeedsUserTap(false);
          setIsPlayingSound(true);
          setIsMuted(false);
        })
        .catch(() => {
          // Autoplay blocked by browser policy (standard mobile behavior)
          // Keep timeline paused at Caption 0 until user taps to ensure 0:00 playback
          audioStartedRef.current = false;
          setNeedsUserTap(true);
          setIsPlayingSound(false);
          setIsMuted(true);
        });
    }

    // 2. Window listeners for first user gesture anywhere
    const onFirstUserGesture = () => {
      if (isExitingRef.current) return;
      if (!audioStartedRef.current) {
        startCelebration();
      }
    };

    window.addEventListener('pointerdown', onFirstUserGesture, { capture: true, passive: true });
    window.addEventListener('touchstart', onFirstUserGesture, { capture: true, passive: true });
    window.addEventListener('click', onFirstUserGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onFirstUserGesture, { capture: true, passive: true });

    return () => {
      window.removeEventListener('pointerdown', onFirstUserGesture, { capture: true });
      window.removeEventListener('touchstart', onFirstUserGesture, { capture: true });
      window.removeEventListener('click', onFirstUserGesture, { capture: true });
      window.removeEventListener('keydown', onFirstUserGesture, { capture: true });
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, [startCelebration]);

  // Primary: Synchronize captions strictly to active audio playback time
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    let rafId: number;

    const syncToAudio = () => {
      if (isExitingRef.current) return;

      if (audioStartedRef.current) {
        const t = audio.currentTime;
        let targetIdx = 0;
        for (let i = CAPTION_TIMESTAMPS.length - 1; i >= 0; i--) {
          if (t >= CAPTION_TIMESTAMPS[i]) {
            targetIdx = i;
            break;
          }
        }

        // Only advance forward to prevent any backward jumping or stutter
        setCaptionIndex((prev) => {
          if (targetIdx > prev) {
            if (targetIdx === CAPTION_TIMESTAMPS.length - 1 || LUXURY_CAPTIONS[targetIdx]?.isCelebration) {
              fireGoldCluster();
            }
            return targetIdx;
          }
          return prev;
        });

        // 30 seconds medal showcase after reveal at 20.1s (total 50.1s)
        if (t >= 50.1) {
          handleExit();
          return;
        }

        // If audio finished naturally at 44.8s, ensure medal remains visible for full 30s
        if (audio.ended && medalRevealedAtRef.current) {
          const medalElapsed = (performance.now() - medalRevealedAtRef.current) / 1000;
          if (medalElapsed >= 30.0) {
            handleExit();
            return;
          }
        }
      }

      rafId = requestAnimationFrame(syncToAudio);
    };

    rafId = requestAnimationFrame(syncToAudio);
    return () => cancelAnimationFrame(rafId);
  }, [fireGoldCluster, handleExit]);

  // Fallback timer: only active when audio is NOT actively driving AND user chose silent mode
  const advanceNext = useCallback(() => {
    if (captionIndex < LUXURY_CAPTIONS.length - 1) {
      const nextIdx = captionIndex + 1;
      setCaptionIndex(nextIdx);
      if (nextIdx === LUXURY_CAPTIONS.length - 1 || LUXURY_CAPTIONS[nextIdx]?.isCelebration) {
        fireGoldCluster();
      }
    } else {
      handleExit();
    }
  }, [captionIndex, fireGoldCluster, handleExit]);

  useEffect(() => {
    // While waiting for user tap, keep timeline paused at Caption 0
    if (needsUserTap) return;

    // If audio is actively driving, do not run fallback timer
    const audio = audioRef.current;
    if (audioStartedRef.current && audio && !audio.paused && audio.currentTime > 0) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    const current = LUXURY_CAPTIONS[captionIndex];
    if (!current) return;

    timerRef.current = setTimeout(advanceNext, current.duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [captionIndex, advanceNext, needsUserTap]);

  // Complete immediately on final button click
  const handleButtonClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      handleExit();
    },
    [handleExit]
  );

  // Map theme to neon tube style
  const getTubeClass = (theme: LuxuryCaption['theme']): string => {
    switch (theme) {
      case 'pink':
        return 'bmi-tube-pink';
      case 'cyan':
        return 'bmi-tube-cyan';
      case 'violet':
        return 'bmi-tube-violet';
      case 'gold':
        return 'bmi-tube-gold';
      case 'rainbow':
        return 'bmi-tube-rainbow';
      default:
        return 'bmi-tube-pink';
    }
  };

  // -------------------------------------------------------------------------
  // 60FPS HARDWARE-ACCELERATED GOLD CHRYSANTHEMUM FIREWORKS ENGINE
  // -------------------------------------------------------------------------
  useEffect(() => {
    const canvas = fireworksCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const handleResize = () => {
      if (!canvas) return;
      width = window.innerWidth;
      height = window.innerHeight;
      resizeCanvas();
    };
    window.addEventListener('resize', handleResize);

    const GOLD_COLORS = ['#FFFFFF', '#FFF9D2', '#FFE57F', '#FFD700', '#FFB703'];

    const flareCanvas = document.createElement('canvas');
    flareCanvas.width = 128;
    flareCanvas.height = 128;
    const fCtx = flareCanvas.getContext('2d');
    if (fCtx) {
      const g = fCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(255, 255, 255, 1)');
      g.addColorStop(0.25, 'rgba(255, 245, 180, 0.85)');
      g.addColorStop(0.55, 'rgba(255, 215, 0, 0.35)');
      g.addColorStop(1, 'rgba(255, 160, 0, 0)');
      fCtx.fillStyle = g;
      fCtx.fillRect(0, 0, 128, 128);
    }

    interface Rocket {
      x: number;
      y: number;
      targetY: number;
      vy: number;
    }

    interface Flare {
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      alpha: number;
    }

    interface Ray {
      x: number;
      y: number;
      prevX: number;
      prevY: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      lineWidth: number;
      decay: number;
    }

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      size: number;
      decay: number;
    }

    const rockets: Rocket[] = [];
    const flares: Flare[] = [];
    const rays: Ray[] = [];
    const sparks: Spark[] = [];
    let isRunning = true;

    const spawnGoldBurst = (x: number, y: number, scale = 1.0) => {
      flares.push({
        x,
        y,
        radius: 3,
        maxRadius: (38 + Math.random() * 16) * scale,
        alpha: 1,
      });

      const count = Math.min(48, Math.floor((36 + Math.random() * 12) * scale));
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        const isOuter = i % 2 === 0;
        const speed = (isOuter ? 3.8 + Math.random() * 1.8 : 2.2 + Math.random() * 1.2) * scale;
        const color = GOLD_COLORS[i % GOLD_COLORS.length];

        rays.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          lineWidth: isOuter ? 1.4 : 2.0,
          decay: 0.018 + Math.random() * 0.014,
        });
      }

      if (rays.length > 120) rays.splice(0, rays.length - 120);
    };

    let launchTimer = 0;
    const render = () => {
      if (!isRunning) return;

      if (
        !celebrationActiveRef.current &&
        burstQueueRef.current.length === 0 &&
        rockets.length === 0 &&
        rays.length === 0 &&
        sparks.length === 0 &&
        flares.length === 0
      ) {
        requestAnimationFrame(render);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      while (burstQueueRef.current.length > 0) {
        const b = burstQueueRef.current.shift();
        if (b) spawnGoldBurst(b.x, b.y, b.scale ?? 1.0);
      }

      launchTimer++;
      if (celebrationActiveRef.current && launchTimer % 78 === 0) {
        const x = width * (0.2 + Math.random() * 0.6);
        const targetY = height * (0.22 + Math.random() * 0.28);
        rockets.push({
          x,
          y: height,
          targetY,
          vy: -9 - Math.random() * 3,
        });
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;

        sparks.push({
          x: r.x + (Math.random() - 0.5) * 3,
          y: r.y + Math.random() * 6,
          vx: (Math.random() - 0.5) * 0.6,
          vy: Math.random() * 1.2,
          alpha: 0.9,
          size: 1.6,
          decay: 0.05,
        });

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= 0) {
          spawnGoldBurst(r.x, r.y, 1.0 + Math.random() * 0.3);
          rockets.splice(i, 1);
        }
      }

      for (let i = flares.length - 1; i >= 0; i--) {
        const fl = flares[i];
        fl.radius += (fl.maxRadius - fl.radius) * 0.28;
        fl.alpha -= 0.05;

        if (fl.alpha <= 0) {
          flares.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = Math.max(0, fl.alpha);
        const d = fl.radius * 2;
        ctx.drawImage(flareCanvas, fl.x - fl.radius, fl.y - fl.radius, d, d);
      }

      for (let i = rays.length - 1; i >= 0; i--) {
        const ray = rays[i];
        ray.prevX = ray.x;
        ray.prevY = ray.y;
        ray.x += ray.vx;
        ray.y += ray.vy;
        ray.vx *= 0.972;
        ray.vy *= 0.972;
        ray.vy += 0.045;
        ray.alpha -= ray.decay;

        if (ray.alpha <= 0) {
          rays.splice(i, 1);
          continue;
        }

        if (Math.random() > 0.7 && sparks.length < 100) {
          sparks.push({
            x: ray.x,
            y: ray.y,
            vx: ray.vx * 0.2 + (Math.random() - 0.5) * 0.4,
            vy: ray.vy * 0.2 + 0.3 + Math.random() * 0.5,
            alpha: ray.alpha * 0.85,
            size: 1.4,
            decay: 0.025,
          });
        }
      }

      if (rays.length > 0) {
        ctx.lineCap = 'round';
        ctx.globalAlpha = 0.35;
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = '#FFA500';
        ctx.beginPath();
        for (let i = 0; i < rays.length; i++) {
          const ray = rays[i];
          ctx.moveTo(ray.prevX, ray.prevY);
          ctx.lineTo(ray.x, ray.y);
        }
        ctx.stroke();

        ctx.globalAlpha = 0.95;
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = '#FFE066';
        ctx.beginPath();
        for (let i = 0; i < rays.length; i++) {
          const ray = rays[i];
          ctx.moveTo(ray.prevX, ray.prevY);
          ctx.lineTo(ray.x, ray.y);
        }
        ctx.stroke();
      }

      if (sparks.length > 0) {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = '#FFE066';
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vy += 0.03;
          sp.alpha -= sp.decay;

          if (sp.alpha <= 0) {
            sparks.splice(i, 1);
            continue;
          }

          ctx.fillRect(sp.x, sp.y, sp.size, sp.size);
        }
      }

      if (sparks.length > 80) sparks.splice(0, sparks.length - 80);

      ctx.globalAlpha = 1;
      requestAnimationFrame(render);
    };

    const animId = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div
      className={`bmi-overlay ${isExiting ? 'bmi-exiting' : ''} ${isFinalScreen ? 'bmi-finale' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Google Cloud Gold Milestone Celebration"
      onClick={handleOverlayClick}
    >
      {/* High-reliability HTML5 Audio Element */}
      <audio
        ref={audioRef}
        src="/gdg-celebration.mp3"
        preload="auto"
        playsInline
      />

      {/* Moving neon-line artwork is hidden during final medal screen for a clean, pristine stage */}
      {!isFinalScreen && <NeonArtBackground theme={currentItem.theme} />}

      {/* Lightweight premium composition layered over line artwork */}
      <div className="bmi-premium-scene" aria-hidden="true">
        <div className="bmi-aurora bmi-aurora-one" />
        <div className="bmi-aurora bmi-aurora-two" />
        <div className="bmi-horizon-glow" />
        <div className="bmi-wave bmi-wave-back" />
        <div className="bmi-wave bmi-wave-mid" />
        <div className="bmi-wave bmi-wave-front" />
        <div className="bmi-wave bmi-wave-far" />
        <div className="bmi-stage-grid" />
        <div className="bmi-side-rule bmi-side-rule-left" />
        <div className="bmi-side-rule bmi-side-rule-right" />
      </div>

      {/* 60FPS Golden Chrysanthemum Fireworks Canvas */}
      <canvas ref={fireworksCanvasRef} className="bmi-fireworks-canvas" aria-hidden="true" />

      {/* Minimal Full-Screen HUD Bar (Speaker Toggle & Direct Skip) */}
      <header className="bmi-hud-bar" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={toggleSound}
          className={`bmi-speaker-btn ${isMuted && !needsUserTap ? 'bmi-speaker-unmute-pulse' : ''}`}
          aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          title={isMuted ? 'Click to Unmute Sound' : 'Mute Sound'}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 text-amber-300" />
          ) : (
            <Volume2 className="w-5 h-5 text-amber-300 animate-pulse" />
          )}
        </button>

        <button
          type="button"
          onClick={handleExit}
          className="bmi-skip-btn"
          aria-label="Skip to Leaderboard"
          title="Skip Celebration"
        >
          <span>Skip</span>
        </button>
      </header>

      {/* Pure Full-Screen Center Stage */}
      <main className="bmi-fullscreen-stage">
        <div
          key={captionIndex}
          className="bmi-caption-ignition bmi-caption-shell w-full flex flex-col items-center justify-center px-4"
        >
          {isFinalScreen ? (
            /* =========================================================================
               GRAND GOLD MEDAL REVEAL (Pristine, 3D Gold Milestone Medal showcase)
               ========================================================================= */
            <div className="bmi-medal-reveal-wrapper flex flex-col items-center justify-center space-y-4 sm:space-y-6">
              <div className="bmi-medal-stage relative flex items-center justify-center">
                <div className="bmi-medal-halo" aria-hidden="true" />
                <div className="bmi-medal-frame relative z-10 flex items-center justify-center">
                  <GoldMilestoneMedal className="bmi-cinematic-medal" size="clamp(205px, 32vh, 332px)" animate={true} showRibbon={true} />
                </div>
                <div className="bmi-medal-pedestal" aria-hidden="true" />
              </div>

              <div className="bmi-final-text-stage space-y-3 text-center max-w-2xl px-4 w-full">
                <div className="bmi-achievement-kicker">
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
                  <span className="text-xs sm:text-sm font-black uppercase tracking-widest text-amber-300">
                    Official Gold Milestone Achieved
                  </span>
                </div>

                <h1 className="bmi-final-neon-title bmi-tube-gold">
                  <span>GDG ON-CAMPUS</span> <span>NECN</span>
                </h1>

                <p className="text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.22em] text-amber-200/95 drop-shadow-[0_0_12px_#F59E0B]">
                  • 280 ACHIEVERS • 2,661 SKILL BADGES • WE MADE IT HAPPEN •
                </p>
              </div>

              <div className="pt-2">
                <button onClick={handleButtonClick} className="bmi-enter-btn">
                  <span>Enter Chapter Leaderboard & Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Standard and Climax Captions (100% Full-Screen Centered Neon Text) */
            <h1 className="bmi-caption-copy w-full max-w-5xl text-center px-2">
              {currentItem.text.split('\n').map((line, idx) => (
                <span
                  key={idx}
                  className={`bmi-luxury-neon-text ${getTubeClass(currentItem.theme)}`}
                >
                  {line}
                </span>
              ))}
            </h1>
          )}
        </div>

        {/* Clean Luxury Interactive Tap-To-Start Prompt (Shown when mobile/browser blocks unmuted autoplay) */}
        {needsUserTap && !isFinalScreen && (
          <div className="bmi-tap-prompt-wrapper" onClick={(e) => { e.stopPropagation(); startCelebration(); }}>
            <button
              type="button"
              className="bmi-tap-start-btn"
              onClick={(e) => { e.stopPropagation(); startCelebration(); }}
            >
              <Volume2 className="w-5 h-5 text-amber-300 animate-pulse" />
              <span>Tap Anywhere to Play Celebration</span>
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
            </button>
            <button
              type="button"
              className="bmi-silent-link"
              onClick={handlePlaySilently}
            >
              continue without sound →
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default BronzeMilestoneIntro;
