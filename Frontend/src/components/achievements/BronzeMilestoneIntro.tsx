import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { NeonArtBackground } from './neonArt/NeonArtBackground';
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

// Master Cinematic Sequence: EXACTLY 25.00 Seconds Total Duration (0.0s - 25.0s)
// 19.3s fast-paced energetic journey + 5.7s grand gold medal climax = 25,000ms
const LUXURY_CAPTIONS: LuxuryCaption[] = [
  // Group 1 — The Journey (0.0s - 3.15s)
  { text: 'IT WAS NEVER\nAN EASY JOURNEY.', theme: 'pink', duration: 1050 },
  { text: 'EVERY CHALLENGE\nMADE US STRONGER.', theme: 'cyan', duration: 1050 },
  { text: 'BUT WE NEVER\nGAVE UP.', theme: 'pink', duration: 1050 },

  // Group 2 — The Grind (3.15s - 5.45s)
  { text: 'COUNTLESS LABS.\nLATE NIGHTS.', theme: 'violet', duration: 1150 },
  { text: 'ONE GOAL.\nWE KEPT MOVING.', theme: 'cyan', duration: 1150 },

  // Group 3 — Together (5.45s - 8.60s)
  { text: "WE DIDN'T\nDO IT ALONE.", theme: 'cyan', duration: 1050 },
  { text: 'WE LEARNED\nTOGETHER.', theme: 'cyan', duration: 1050 },
  { text: 'EVERY EFFORT\nCOUNTED.', theme: 'pink', duration: 1050 },

  // Group 4 — The Community (8.60s - 10.90s)
  { text: '438 STUDENTS.\nONE COMMUNITY.', theme: 'pink', duration: 1150 },
  { text: 'ONE UNSTOPPABLE\nTEAM.', theme: 'cyan', duration: 1150 },

  // Group 5 — The Turning Point & Gold (10.90s - 14.45s)
  { text: 'AND FINALLY...', theme: 'violet', duration: 1000 },
  { text: 'THE WAIT IS OVER.', theme: 'gold', duration: 1100 },
  { text: 'WE DID IT!', theme: 'gold', duration: 1100, isCelebration: true },
  { text: 'WE REACHED\nGOLD!', theme: 'gold', duration: 1350, isCelebration: true },

  // Group 6 — Achievements & Pride (14.45s - 19.30s)
  { text: '280 ACHIEVERS.\n2,661 SKILL BADGES.', theme: 'gold', duration: 1350 },
  { text: 'THIS GOLD BELONGS\nTO EVERYONE.', theme: 'pink', duration: 1150 },
  { text: 'WE MADE IT HAPPEN.', theme: 'rainbow', duration: 1350, isCelebration: true },

  // Final Screen: Grand Gold Medal Reveal (19.30s - 25.0s = exactly 5.7s showcase)
  { text: 'GDG ON-CAMPUS\nNECN', theme: 'gold', duration: 5700, isCelebration: true },
];

export const BronzeMilestoneIntro: React.FC<BronzeMilestoneIntroProps> = ({
  onComplete,
  onPreload,
}) => {
  const [captionIndex, setCaptionIndex] = useState<number>(0);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  const fireworksCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const burstQueueRef = useRef<Array<{ x: number; y: number; scale?: number }>>([]);

  const onCompleteRef = useRef(onComplete);
  const onPreloadRef = useRef(onPreload);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onPreloadRef.current = onPreload;
  });

  const currentItem = LUXURY_CAPTIONS[captionIndex];
  const isFinalScreen = captionIndex === LUXURY_CAPTIONS.length - 1;

  // -------------------------------------------------------------------------
  // HIGH-ENERGY CELEBRATION SOUNDTRACK (Native <audio> DOM Element & Instant Unmute)
  // -------------------------------------------------------------------------
  const unmuteAndPlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = false;
    audio.volume = 1.0;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsMuted(false);
        })
        .catch(() => {});
    } else {
      setIsMuted(false);
    }
  }, []);

  const handleOverlayClick = useCallback(() => {
    if (isMuted) {
      unmuteAndPlay();
    }
  }, [isMuted, unmuteAndPlay]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 1.0;
    audio.muted = false;

    // Attempt direct unmuted play
    const p = audio.play();
    if (p !== undefined) {
      p.then(() => {
        setIsMuted(false);
      }).catch(() => {
        // Autoplay blocked without gesture: play muted to sync second 0.0
        audio.muted = true;
        audio
          .play()
          .then(() => setIsMuted(true))
          .catch(() => setIsMuted(true));
      });
    }

    // Unmute immediately on the first user interaction anywhere
    const handleGlobalInteraction = () => {
      unmuteAndPlay();
    };

    window.addEventListener('pointerdown', handleGlobalInteraction, { capture: true, once: true });
    window.addEventListener('touchstart', handleGlobalInteraction, { capture: true, once: true });
    window.addEventListener('click', handleGlobalInteraction, { capture: true, once: true });
    window.addEventListener('keydown', handleGlobalInteraction, { capture: true, once: true });

    return () => {
      window.removeEventListener('pointerdown', handleGlobalInteraction, { capture: true });
      window.removeEventListener('touchstart', handleGlobalInteraction, { capture: true });
      window.removeEventListener('click', handleGlobalInteraction, { capture: true });
      window.removeEventListener('keydown', handleGlobalInteraction, { capture: true });
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, [unmuteAndPlay]);

  // Speaker Icon Mute / Unmute Toggle
  const toggleSound = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      const audio = audioRef.current;
      if (!audio) return;

      if (audio.paused || audio.muted) {
        unmuteAndPlay();
      } else {
        audio.muted = true;
        setIsMuted(true);
      }
    },
    [unmuteAndPlay]
  );

  // -------------------------------------------------------------------------
  // CLEAN EXIT HANDLER (Ends music & transitions to dashboard)
  // -------------------------------------------------------------------------
  const handleExit = useCallback(() => {
    if (isExiting) return;
    setIsExiting(true);
    onPreloadRef.current?.();

    if (audioRef.current) {
      const a = audioRef.current;
      const step = Math.max(0.15, a.volume / 6);
      const fadeInterval = setInterval(() => {
        if (a.volume > step) {
          a.volume -= step;
        } else {
          a.pause();
          a.currentTime = 0;
          clearInterval(fadeInterval);
        }
      }, 25);
    }

    setTimeout(() => {
      onCompleteRef.current?.();
    }, 400);
  }, [isExiting]);

  // -------------------------------------------------------------------------
  // 60FPS HARDWARE-ACCELERATED GOLD CHRYSANTHEMUM FIREWORKS ENGINE
  // Zero shadowBlur CPU thrashing, dual-pass needle glow, pure silky 60FPS
  // -------------------------------------------------------------------------
  useEffect(() => {
    const canvas = fireworksCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const GOLD_COLORS = ['#FFFFFF', '#FFF9D2', '#FFE57F', '#FFD700', '#FFB703'];

    // Pre-bake radial flare sprite once (100x faster than creating gradients inside render loop)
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

    // Spawn rich Golden Chrysanthemum burst matching reference photo
    const spawnGoldBurst = (x: number, y: number, scale = 1.0) => {
      // White-gold central core flare
      flares.push({
        x,
        y,
        radius: 3,
        maxRadius: (38 + Math.random() * 16) * scale,
        alpha: 1,
      });

      // Radiating golden needle rays
      const count = Math.min(64, Math.floor((48 + Math.random() * 16) * scale));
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

      // Keep arrays within strict caps for locked 60FPS
      if (rays.length > 140) rays.splice(0, rays.length - 140);
    };

    let launchTimer = 0;
    const render = () => {
      if (!isRunning) return;

      // Clean, zero-lag canvas clear (100x faster than destination-out trails)
      ctx.clearRect(0, 0, width, height);

      // Drain burst queue (from celebrations & medal reveal)
      while (burstQueueRef.current.length > 0) {
        const b = burstQueueRef.current.shift();
        if (b) spawnGoldBurst(b.x, b.y, b.scale ?? 1.0);
      }

      // Periodically launch ascending golden rockets
      launchTimer++;
      if (launchTimer % 45 === 0) {
        const x = width * (0.2 + Math.random() * 0.6);
        const targetY = height * (0.22 + Math.random() * 0.28);
        rockets.push({
          x,
          y: height,
          targetY,
          vy: -9 - Math.random() * 3,
        });
      }

      // Update rockets & upward glittering sparks
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;

        // Sparkling tracer spark
        sparks.push({
          x: r.x + (Math.random() - 0.5) * 3,
          y: r.y + Math.random() * 6,
          vx: (Math.random() - 0.5) * 0.6,
          vy: Math.random() * 1.2,
          alpha: 0.9,
          size: 1.6,
          decay: 0.05,
        });

        // Glowing rocket head
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= 0) {
          spawnGoldBurst(r.x, r.y, 1.0 + Math.random() * 0.3);
          rockets.splice(i, 1);
        }
      }

      // Render white-gold core flares via pre-baked sprite (Hardware-accelerated blit)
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

      // Update needle rays & spawn weeping willow sparks
      for (let i = rays.length - 1; i >= 0; i--) {
        const ray = rays[i];
        ray.prevX = ray.x;
        ray.prevY = ray.y;
        ray.x += ray.vx;
        ray.y += ray.vy;
        ray.vx *= 0.972;
        ray.vy *= 0.972;
        ray.vy += 0.045; // weeping willow gravity
        ray.alpha -= ray.decay;

        if (ray.alpha <= 0) {
          rays.splice(i, 1);
          continue;
        }

        // Spawn occasional willow glitter spark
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

      // Render needle rays in TWO fast GPU batches (2 draw calls instead of 300!)
      if (rays.length > 0) {
        ctx.lineCap = 'round';

        // Batch 1: Warm amber outer aura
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

        // Batch 2: Sharp golden inner needle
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

      // Render weeping willow glitter sparks (Single batched fillRect, zero overhead)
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

      if (sparks.length > 100) sparks.splice(0, sparks.length - 100);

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

  // Signature 5-Burst Golden Chrysanthemum Formation (Exact layout of reference photo)
  const fireGoldCluster = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    burstQueueRef.current.push(
      { x: w * 0.50, y: h * 0.42, scale: 1.35 }, // Centerpiece
      { x: w * 0.28, y: h * 0.40, scale: 1.15 }, // Mid-left
      { x: w * 0.72, y: h * 0.38, scale: 1.2 },  // Mid-right
      { x: w * 0.38, y: h * 0.22, scale: 1.1 },  // Top-left
      { x: w * 0.62, y: h * 0.24, scale: 1.1 }   // Top-right
    );
  }, []);

  // Advance smoothly to next caption via synchronized timer
  const advanceNext = useCallback(() => {
    if (captionIndex < LUXURY_CAPTIONS.length - 1) {
      const nextIdx = captionIndex + 1;
      setCaptionIndex(nextIdx);

      // Trigger spectacular golden fireworks on celebrations and medal reveal
      if (nextIdx === LUXURY_CAPTIONS.length - 1 || LUXURY_CAPTIONS[nextIdx]?.isCelebration) {
        fireGoldCluster();
      }
    } else {
      handleExit();
    }
  }, [captionIndex, fireGoldCluster, handleExit]);

  // Synchronized automatic timeline advance (Sum of durations = exactly 25.0s)
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    const current = LUXURY_CAPTIONS[captionIndex];
    if (!current) return;

    timerRef.current = setTimeout(advanceNext, current.duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [captionIndex, advanceNext]);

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

  return (
    <div
      className={`bmi-overlay ${isExiting ? 'bmi-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Google Cloud Gold Milestone Celebration"
      onClick={handleOverlayClick} // Tap anywhere on screen to unmute sound immediately without skipping
    >
      {/* Native HTML5 Audio Element (High reliability across iOS & Desktop) */}
      <audio
        ref={audioRef}
        src="/gdg-celebration.mp3"
        preload="auto"
        playsInline
      />

      {/* 1. Neon art background with animated pulsing cardiac heart (100% full screen, 60FPS) */}
      <NeonArtBackground theme={currentItem.theme} />

      {/* 2. 60FPS Golden Chrysanthemum Fireworks Canvas (Matching reference image) */}
      <canvas ref={fireworksCanvasRef} className="bmi-fireworks-canvas" aria-hidden="true" />

      {/* 3. Minimal Full-Screen Sound HUD (Only speaker symbol, zero clutter) */}
      <header className="bmi-hud-bar" onClick={(e) => e.stopPropagation()}>
        {isMuted && (
          <button
            type="button"
            onClick={unmuteAndPlay}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 shadow-sm text-amber-200 text-xs font-bold tracking-wide transition-all cursor-pointer animate-pulse"
          >
            <VolumeX className="w-4 h-4 text-amber-300" />
            <span>Tap for sound</span>
          </button>
        )}
        <button
          type="button"
          onClick={toggleSound}
          className={`bmi-speaker-btn ${isMuted ? 'bmi-speaker-unmute-pulse' : ''}`}
          aria-label={isMuted ? 'Unmute Sound' : 'Mute Sound'}
          title={isMuted ? 'Click to Unmute Sound' : 'Mute Sound'}
        >
          {isMuted ? (
            <VolumeX className="w-5 h-5 text-amber-300" />
          ) : (
            <Volume2 className="w-5 h-5 text-amber-300 animate-pulse" />
          )}
        </button>
      </header>

      {/* 4. Pure Full-Screen Center Stage */}
      <main className="bmi-fullscreen-stage">
        <div
          key={captionIndex}
          className="bmi-caption-ignition w-full flex flex-col items-center justify-center px-4"
        >
          {isFinalScreen ? (
            /* =========================================================================
               GRAND GOLD MEDAL REVEAL (Crisp, stylish revealing effect with zero blur haze)
               ========================================================================= */
            <div className="bmi-medal-reveal-wrapper flex flex-col items-center justify-center space-y-4 sm:space-y-6">
              {/* Stylish Floating Gold Medal Stage without blur background */}
              <div className="bmi-medal-stage relative flex items-center justify-center">
                {/* Crisp geometric shockwave ring */}
                <div className="bmi-medal-shockwave" aria-hidden="true" />
                {/* Outer and inner mechanical orbit rings */}
                <div className="bmi-medal-orbit-outer" aria-hidden="true" />
                <div className="bmi-medal-orbit-inner" aria-hidden="true" />
                {/* Crisp rotating optical rays without blur */}
                <div className="bmi-medal-rays" aria-hidden="true" />

                {/* Hero Gold Medal Image with Specular Shimmer Sweep */}
                <div className="bmi-medal-frame relative">
                  <img
                    src="/gdg-gold-medal.png"
                    alt="GDG OC NECN Official Gold Medal"
                    className="bmi-gold-medal-hero"
                  />
                  <div className="bmi-medal-shimmer" aria-hidden="true" />
                </div>
              </div>

              {/* Title & Stats — 100% Balanced, Non-Cropping Typography */}
              <div className="bmi-final-text-stage space-y-3 text-center max-w-2xl px-4 w-full">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/50 shadow-[0_0_20px_rgba(255,215,0,0.3)]">
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
                  <span className="text-xs sm:text-sm font-black uppercase tracking-widest text-amber-300">
                    Official Gold Milestone Achieved
                  </span>
                </div>

                {/* Non-cropping adaptive title */}
                <h1 className="bmi-final-neon-title bmi-tube-gold">
                  <span>GDG ON-CAMPUS</span> <span>NECN</span>
                </h1>

                <p className="text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.22em] text-amber-200/95 drop-shadow-[0_0_12px_#F59E0B]">
                  • 280 ACHIEVERS • 2,661 SKILL BADGES • WE MADE IT HAPPEN •
                </p>
              </div>

              {/* Action Button to Leaderboard */}
              <div className="pt-2">
                <button onClick={handleButtonClick} className="bmi-enter-btn">
                  <span>Enter Chapter Leaderboard & Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Standard and Climax Captions (100% Full-Screen Centered Neon Text, Safe Bounds) */
            <h1 className="w-full max-w-5xl text-center px-2">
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
      </main>
    </div>
  );
};

export default BronzeMilestoneIntro;
