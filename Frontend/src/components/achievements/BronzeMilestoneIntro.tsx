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

// Master Cinematic Sequence: EXACTLY 25 Seconds Total Duration (0.0s - 25.0s)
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
  const [isMuted, setIsMuted] = useState<boolean>(true); // Safe default for browsers, unmuted on first interaction or autoplay
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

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
  // HIGH-ENERGY CELEBRATION SOUNDTRACK (Immediate Start, Robust Autoplay Unlock)
  // -------------------------------------------------------------------------
  useEffect(() => {
    const audio = new Audio('/gdg-celebration.mp3');
    audio.loop = false;
    audio.volume = 0.92;
    audio.preload = 'auto';
    audioRef.current = audio;

    // Try starting unmuted first
    audio.muted = false;
    const playPromise = audio.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlayingAudio(true);
          setIsMuted(false);
        })
        .catch(() => {
          // Browser autoplay restriction: start muted so music timeline syncs immediately from 0.0s
          audio.muted = true;
          audio
            .play()
            .then(() => {
              setIsPlayingAudio(true);
              setIsMuted(true);
            })
            .catch(() => {
              setIsPlayingAudio(false);
              setIsMuted(true);
            });
        });
    }

    // Unmute immediately on the very first touch, pointer or keyboard gesture anywhere
    const unmuteOnFirstGesture = () => {
      if (audioRef.current) {
        audioRef.current.muted = false;
        audioRef.current.volume = 0.92;
        if (audioRef.current.paused) {
          audioRef.current.play().catch(() => {});
        }
        setIsMuted(false);
        setIsPlayingAudio(true);
      }
    };

    window.addEventListener('pointerdown', unmuteOnFirstGesture, { once: true });
    window.addEventListener('touchstart', unmuteOnFirstGesture, { once: true });
    window.addEventListener('click', unmuteOnFirstGesture, { once: true });
    window.addEventListener('keydown', unmuteOnFirstGesture, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unmuteOnFirstGesture);
      window.removeEventListener('touchstart', unmuteOnFirstGesture);
      window.removeEventListener('click', unmuteOnFirstGesture);
      window.removeEventListener('keydown', unmuteOnFirstGesture);
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
    };
  }, []);

  // Speaker Icon Mute / Unmute Toggle
  const toggleSound = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!audioRef.current) return;

    if (audioRef.current.paused) {
      audioRef.current.muted = false;
      audioRef.current.volume = 0.92;
      audioRef.current
        .play()
        .then(() => {
          setIsMuted(false);
          setIsPlayingAudio(true);
        })
        .catch(() => {});
    } else {
      const nextMuted = !audioRef.current.muted;
      audioRef.current.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  }, []);

  // -------------------------------------------------------------------------
  // CLEAN EXIT HANDLER (Ends music & transitions to dashboard)
  // -------------------------------------------------------------------------
  const handleExit = useCallback(() => {
    if (isExiting) return;
    setIsExiting(true);
    onPreloadRef.current?.();

    // Immediately stop and fade out music as neon effects & medal conclude
    if (audioRef.current) {
      const a = audioRef.current;
      const step = Math.max(0.12, a.volume / 6);
      const fadeInterval = setInterval(() => {
        if (a.volume > step) {
          a.volume -= step;
        } else {
          a.pause();
          a.currentTime = 0;
          clearInterval(fadeInterval);
        }
      }, 30);
    }

    setTimeout(() => {
      onCompleteRef.current?.();
    }, 400);
  }, [isExiting]);

  // -------------------------------------------------------------------------
  // LUXURY GOLD CHRYSANTHEMUM FIREWORKS ENGINE
  // Exact match to user reference: dense radial golden needle rays, radiant white-gold core,
  // ascending tracer spark rockets, and weeping willow sparkling glitter dust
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

    const GOLD_COLORS = ['#FFFFFF', '#FFF9D2', '#FFE57F', '#FFD700', '#FFB703', '#FFA000'];

    interface Rocket {
      x: number;
      y: number;
      targetY: number;
      vy: number;
      sparkTimer: number;
    }

    interface CoreFlare {
      x: number;
      y: number;
      radius: number;
      maxRadius: number;
      alpha: number;
      decay: number;
    }

    interface GoldRay {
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
      twinkle: number;
      sparkRate: number;
    }

    interface WillowSpark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      size: number;
      color: string;
      decay: number;
      twinkleOffset: number;
    }

    const rockets: Rocket[] = [];
    const flares: CoreFlare[] = [];
    const rays: GoldRay[] = [];
    const sparks: WillowSpark[] = [];
    let isRunning = true;

    // Spawn a rich Golden Chrysanthemum burst (matching reference image)
    const spawnGoldChrysanthemum = (x: number, y: number, scale = 1.0) => {
      // 1. Radiant White-Gold Core Flare
      flares.push({
        x,
        y,
        radius: 4,
        maxRadius: (45 + Math.random() * 20) * scale,
        alpha: 1,
        decay: 0.045,
      });

      // 2. Dense Golden Needle Rays (70-88 rays radiating 360°)
      const rayCount = Math.floor((72 + Math.random() * 16) * Math.min(1.2, scale));
      for (let i = 0; i < rayCount; i++) {
        const angle = (Math.PI * 2 * i) / rayCount + (Math.random() - 0.5) * 0.08;
        // Dual speed layers: fast outer needles + dense inner chrysanthemum petals
        const isOuter = i % 2 === 0;
        const speed = (isOuter ? 4.2 + Math.random() * 2.2 : 2.5 + Math.random() * 1.5) * scale;
        const color = GOLD_COLORS[Math.floor(Math.random() * GOLD_COLORS.length)];

        rays.push({
          x,
          y,
          prevX: x,
          prevY: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color,
          lineWidth: (isOuter ? 1.6 : 2.4) + Math.random() * 0.8,
          decay: 0.015 + Math.random() * 0.012,
          twinkle: Math.random() * Math.PI * 2,
          sparkRate: Math.random(),
        });
      }
    };

    let launchTimer = 0;
    const render = () => {
      if (!isRunning) return;

      // Soft trails to retain the glowing willow spark ambience
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(0, 0, width, height);

      ctx.globalCompositeOperation = 'lighter';

      // Drain external burst queue (celebration milestones)
      while (burstQueueRef.current.length > 0) {
        const b = burstQueueRef.current.shift();
        if (b) {
          spawnGoldChrysanthemum(b.x, b.y, b.scale ?? 1.0);
        }
      }

      // Continuous golden rockets shooting upward
      launchTimer++;
      if (launchTimer % 45 === 0) {
        const x = width * (0.2 + Math.random() * 0.6);
        const targetY = height * (0.22 + Math.random() * 0.28);
        rockets.push({
          x,
          y: height,
          targetY,
          vy: -8.5 - Math.random() * 3.5,
          sparkTimer: 0,
        });
      }

      // Update & render ascending golden rockets with glittering tracer beads
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;
        r.sparkTimer++;

        // Upward glittering rocket tracer spark
        sparks.push({
          x: r.x + (Math.random() - 0.5) * 4,
          y: r.y + Math.random() * 8,
          vx: (Math.random() - 0.5) * 0.8,
          vy: Math.random() * 1.5,
          alpha: 0.9,
          size: 1.5 + Math.random() * 1.5,
          color: '#FFE066',
          decay: 0.045,
          twinkleOffset: Math.random() * 10,
        });

        // Glowing rocket head
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= 0) {
          spawnGoldChrysanthemum(r.x, r.y, 1.05 + Math.random() * 0.35);
          rockets.splice(i, 1);
        }
      }

      // Render white-gold core flares
      for (let i = flares.length - 1; i >= 0; i--) {
        const fl = flares[i];
        fl.radius += (fl.maxRadius - fl.radius) * 0.25;
        fl.alpha -= fl.decay;

        if (fl.alpha <= 0) {
          flares.splice(i, 1);
          continue;
        }

        ctx.save();
        const g = ctx.createRadialGradient(fl.x, fl.y, 0, fl.x, fl.y, fl.radius);
        g.addColorStop(0, `rgba(255, 255, 255, ${fl.alpha.toFixed(3)})`);
        g.addColorStop(0.35, `rgba(255, 245, 180, ${(fl.alpha * 0.85).toFixed(3)})`);
        g.addColorStop(0.7, `rgba(255, 215, 0, ${(fl.alpha * 0.45).toFixed(3)})`);
        g.addColorStop(1, 'rgba(255, 160, 0, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fl.x, fl.y, fl.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Update & render radiating golden needle rays (Chrysanthemum streaks)
      for (let i = rays.length - 1; i >= 0; i--) {
        const ray = rays[i];
        ray.prevX = ray.x;
        ray.prevY = ray.y;

        ray.x += ray.vx;
        ray.y += ray.vy;
        ray.vx *= 0.972; // air friction
        ray.vy *= 0.972;
        ray.vy += 0.048; // soft weeping willow gravity
        ray.alpha -= ray.decay;

        if (ray.alpha <= 0) {
          rays.splice(i, 1);
          continue;
        }

        // Spawn glittering willow dust along the ray path
        if (Math.random() > 0.45) {
          sparks.push({
            x: ray.x + (Math.random() - 0.5) * 2,
            y: ray.y + (Math.random() - 0.5) * 2,
            vx: ray.vx * 0.2 + (Math.random() - 0.5) * 0.5,
            vy: ray.vy * 0.2 + 0.2 + Math.random() * 0.6,
            alpha: ray.alpha * 0.85,
            size: 1.2 + Math.random() * 1.8,
            color: ray.color,
            decay: 0.02 + Math.random() * 0.02,
            twinkleOffset: Math.random() * 10,
          });
        }

        // Draw crisp golden needle ray
        ctx.save();
        ctx.globalAlpha = ray.alpha;
        ctx.strokeStyle = ray.color;
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 10;
        ctx.lineWidth = ray.lineWidth * ray.alpha;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ray.prevX, ray.prevY);
        ctx.lineTo(ray.x, ray.y);
        ctx.stroke();
        ctx.restore();
      }

      // Update & render weeping willow glitter sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const sp = sparks[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.98;
        sp.vy += 0.035; // gentle glitter cascade
        sp.alpha -= sp.decay;

        if (sp.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        // Glitter twinkle
        const twinkle = Math.sin(launchTimer * 0.4 + sp.twinkleOffset) > 0 ? 1 : 0.4;

        ctx.save();
        ctx.globalAlpha = sp.alpha * twinkle;
        ctx.fillStyle = sp.color;
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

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
      { x: w * 0.50, y: h * 0.42, scale: 1.35 }, // Grand centerpiece
      { x: w * 0.28, y: h * 0.40, scale: 1.15 }, // Mid-left
      { x: w * 0.72, y: h * 0.38, scale: 1.2 },  // Mid-right
      { x: w * 0.38, y: h * 0.22, scale: 1.1 },  // Top-left
      { x: w * 0.62, y: h * 0.24, scale: 1.1 }   // Top-right
    );
  }, []);

  // Advance smoothly to next caption or finish
  const advanceNext = useCallback(() => {
    // Unmute if muted on user click
    if (audioRef.current && audioRef.current.muted) {
      audioRef.current.muted = false;
      audioRef.current.volume = 0.92;
      setIsMuted(false);
    }
    if (audioRef.current && audioRef.current.paused) {
      audioRef.current.play().then(() => setIsPlayingAudio(true)).catch(() => {});
    }

    if (captionIndex < LUXURY_CAPTIONS.length - 1) {
      const nextIdx = captionIndex + 1;
      setCaptionIndex(nextIdx);

      // Trigger the spectacular golden chrysanthemum formation on celebrations and medal reveal
      if (nextIdx === LUXURY_CAPTIONS.length - 1 || LUXURY_CAPTIONS[nextIdx]?.isCelebration) {
        fireGoldCluster();
      }
    } else {
      // 25-second scene completed -> end music and transition into leaderboard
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
      onClick={advanceNext} // Click anywhere to step forward & unmute sound immediately
    >
      {/* 1. Neon art background with animated pulsing cardiac heart (100% full screen, zero lag) */}
      <NeonArtBackground theme={currentItem.theme} />

      {/* 2. Real 60FPS Golden Chrysanthemum Fireworks Canvas (Matching reference image) */}
      <canvas ref={fireworksCanvasRef} className="bmi-fireworks-canvas" aria-hidden="true" />

      {/* 3. Minimal Full-Screen Sound HUD (Only speaker symbol, no text) */}
      <header className="bmi-hud-bar" onClick={(e) => e.stopPropagation()}>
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
