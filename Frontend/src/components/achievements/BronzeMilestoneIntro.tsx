import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, Sparkles, Volume2, VolumeX, FastForward } from 'lucide-react';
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

// Master Cinematic Sequence synchronized to ~47s energetic celebration soundtrack
const LUXURY_CAPTIONS: LuxuryCaption[] = [
  // Group 1 — The Journey (0.0s - 5.1s)
  { text: 'IT WAS NEVER\nAN EASY JOURNEY.', theme: 'pink', duration: 1700 },
  { text: 'EVERY CHALLENGE\nMADE US STRONGER.', theme: 'cyan', duration: 1700 },
  { text: 'BUT WE NEVER\nGAVE UP.', theme: 'pink', duration: 1700 },

  // Group 2 — The Grind (5.1s - 11.3s)
  { text: 'COUNTLESS LABS.', theme: 'violet', duration: 1500 },
  { text: 'LATE NIGHTS.', theme: 'violet', duration: 1500 },
  { text: 'ONE GOAL.', theme: 'cyan', duration: 1500 },
  { text: 'WE KEPT MOVING\nFORWARD.', theme: 'pink', duration: 1700 },

  // Group 3 — Together (11.3s - 16.2s)
  { text: "WE DIDN'T\nDO IT ALONE.", theme: 'cyan', duration: 1600 },
  { text: 'WE LEARNED\nTOGETHER.', theme: 'cyan', duration: 1600 },
  { text: 'EVERY EFFORT\nCOUNTED.', theme: 'pink', duration: 1700 },

  // Group 4 — The Community (16.2s - 20.9s)
  { text: '438 STUDENTS.', theme: 'cyan', duration: 1500 },
  { text: 'ONE COMMUNITY.', theme: 'pink', duration: 1500 },
  { text: 'ONE UNSTOPPABLE\nTEAM.', theme: 'cyan', duration: 1700 },

  // Group 5 — The Turning Point & Climax (20.9s - 28.7s)
  { text: 'AND FINALLY...', theme: 'violet', duration: 1800 },
  { text: 'THE WAIT IS OVER.', theme: 'gold', duration: 1800 },
  { text: 'WE DID IT!', theme: 'gold', duration: 1800, isCelebration: true },
  { text: 'WE REACHED\nGOLD!', theme: 'gold', duration: 2400, isCelebration: true },

  // Group 6 — Achievements (28.7s - 32.5s)
  { text: '280 ACHIEVERS.', theme: 'gold', duration: 1800 },
  { text: '2,661\nSKILL BADGES.', theme: 'gold', duration: 2000 },

  // Group 7 — Finale Build-up (32.5s - 36.8s)
  { text: 'THIS GOLD BELONGS\nTO EVERYONE.', theme: 'pink', duration: 1900 },
  { text: 'WE MADE IT HAPPEN.', theme: 'rainbow', duration: 2400, isCelebration: true },

  // Final Screen: Grand Gold Medal Reveal (Synchronized to 37s vocal crescendo peak)
  { text: 'GDG ON-CAMPUS\nNECN', theme: 'gold', duration: 16000, isCelebration: true },
];

export const BronzeMilestoneIntro: React.FC<BronzeMilestoneIntroProps> = ({
  onComplete,
  onPreload,
}) => {
  const [captionIndex, setCaptionIndex] = useState<number>(0);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const fireworksCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const burstQueueRef = useRef<Array<{ x: number; y: number; color: string; isBig: boolean }>>([]);

  const onCompleteRef = useRef(onComplete);
  const onPreloadRef = useRef(onPreload);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onPreloadRef.current = onPreload;
  });

  const currentItem = LUXURY_CAPTIONS[captionIndex];
  const isFinalScreen = captionIndex === LUXURY_CAPTIONS.length - 1;

  // -------------------------------------------------------------------------
  // HIGH-ENERGY CELEBRATION SOUNDTRACK (Syncs seamlessly with neon visual effects)
  // -------------------------------------------------------------------------
  useEffect(() => {
    const audio = new Audio('/gdg-celebration.mp3');
    audio.loop = true;
    audio.volume = 0.85;
    audio.preload = 'auto';
    audioRef.current = audio;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlayingAudio(true);
        })
        .catch(() => {
          // Autoplay policy prevented playback, start on user gesture
          setIsPlayingAudio(false);
        });
    }

    const unlockAudio = () => {
      if (audio.paused) {
        audio
          .play()
          .then(() => setIsPlayingAudio(true))
          .catch(() => {});
      }
    };

    window.addEventListener('pointerdown', unlockAudio, { once: true });
    window.addEventListener('keydown', unlockAudio, { once: true });

    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      audio.pause();
      audio.src = '';
    };
  }, []);

  const toggleSound = useCallback((e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!audioRef.current) return;
    if (audioRef.current.paused) {
      audioRef.current
        .play()
        .then(() => {
          audioRef.current!.muted = false;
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
  // LUXURY FIREWORKS & CRACKERS ENGINE
  // Multi-tier fireworks rockets, exploding cracker sparks, glowing ember trails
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

    const fireworkColors = [
      '#FFD700', // 24K Gold
      '#FFA500', // Deep Amber
      '#00F0FF', // Cyan Flash
      '#FF007F', // Neon Magenta
      '#A855F7', // Violet
      '#00FF88', // Emerald Spark
      '#FFFFFF', // Specular White
    ];

    interface Particle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      color: string;
      size: number;
      decay: number;
      flicker: boolean;
    }

    interface Rocket {
      x: number;
      y: number;
      targetY: number;
      vy: number;
      color: string;
    }

    const particles: Particle[] = [];
    const rockets: Rocket[] = [];
    let isRunning = true;

    const explode = (x: number, y: number, color: string, isBig: boolean = false) => {
      const count = isBig ? 85 : 45;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = (isBig ? 3.4 : 2.2) + Math.random() * (isBig ? 4.2 : 2.8);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: Math.random() > 0.25 ? color : '#FFD700',
          size: 1.4 + Math.random() * 2.2,
          decay: 0.014 + Math.random() * 0.018,
          flicker: Math.random() > 0.35,
        });
      }
    };

    let launchTimer = 0;
    const render = () => {
      if (!isRunning) return;
      ctx.clearRect(0, 0, width, height);

      while (burstQueueRef.current.length > 0) {
        const burst = burstQueueRef.current.shift();
        if (burst) {
          explode(burst.x, burst.y, burst.color, burst.isBig);
        }
      }

      launchTimer++;
      if (launchTimer % 55 === 0) {
        const x = width * (0.15 + Math.random() * 0.7);
        const targetY = height * (0.18 + Math.random() * 0.38);
        const color = fireworkColors[Math.floor(Math.random() * fireworkColors.length)];
        rockets.push({
          x,
          y: height,
          targetY,
          vy: -8 - Math.random() * 4,
          color,
        });
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;

        ctx.save();
        ctx.fillStyle = r.color;
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= 0) {
          explode(r.x, r.y, r.color, Math.random() > 0.6);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045; // gravity
        p.vx *= 0.985;
        p.vy *= 0.985;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        const displayAlpha = p.flicker && Math.random() > 0.5 ? p.alpha * 0.45 : p.alpha;
        ctx.globalAlpha = displayAlpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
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

  // Trigger high-burst fireworks crackers on celebratory moments
  const fireCelebration = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    burstQueueRef.current.push(
      { x: w * 0.25, y: h * 0.32, color: '#FFD700', isBig: true },
      { x: w * 0.75, y: h * 0.32, color: '#FF007F', isBig: true },
      { x: w * 0.5, y: h * 0.24, color: '#00F0FF', isBig: true },
      { x: w * 0.35, y: h * 0.45, color: '#A855F7', isBig: false },
      { x: w * 0.65, y: h * 0.45, color: '#00FF88', isBig: false }
    );
  }, []);

  // Special synchronized fireworks burst on Grand Gold Medal Reveal
  const fireMedalReveal = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    burstQueueRef.current.push(
      { x: w * 0.5, y: h * 0.34, color: '#FFD700', isBig: true },
      { x: w * 0.36, y: h * 0.30, color: '#FFA500', isBig: true },
      { x: w * 0.64, y: h * 0.30, color: '#FFD700', isBig: true },
      { x: w * 0.22, y: h * 0.42, color: '#00F0FF', isBig: true },
      { x: w * 0.78, y: h * 0.42, color: '#FF007F', isBig: true }
    );
  }, []);

  // Advance smoothly to next caption or finish
  const advanceNext = useCallback(() => {
    if (captionIndex < LUXURY_CAPTIONS.length - 1) {
      const nextIdx = captionIndex + 1;
      setCaptionIndex(nextIdx);

      // Start music on user click if not playing yet
      if (audioRef.current && audioRef.current.paused) {
        audioRef.current.play().then(() => setIsPlayingAudio(true)).catch(() => {});
      }

      // Trigger fireworks when reaching major gold moments or the grand reveal
      if (nextIdx === LUXURY_CAPTIONS.length - 1) {
        fireMedalReveal();
      } else if (LUXURY_CAPTIONS[nextIdx]?.isCelebration) {
        fireCelebration();
      }
    } else {
      handleExit();
    }
  }, [captionIndex, fireCelebration, fireMedalReveal]);

  // Clean exit with smooth audio fade-out
  const handleExit = useCallback(() => {
    onPreloadRef.current?.();
    setIsExiting(true);
    if (audioRef.current && !audioRef.current.paused) {
      const a = audioRef.current;
      const step = a.volume / 10;
      const fadeInterval = setInterval(() => {
        if (a.volume > step) {
          a.volume -= step;
        } else {
          a.pause();
          clearInterval(fadeInterval);
        }
      }, 35);
    }
    setTimeout(() => {
      onCompleteRef.current?.();
    }, 450);
  }, []);

  // Synchronized automatic timeline advance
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

  const progressPercent = Math.min(100, Math.round(((captionIndex + 1) / LUXURY_CAPTIONS.length) * 100));

  return (
    <div
      className={`bmi-overlay ${isExiting ? 'bmi-exiting' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Google Cloud Gold Milestone Celebration"
      onClick={advanceNext} // Click anywhere to step forward seamlessly
    >
      {/* 1. Neon art background: baked-glow sprites + flow-field ribbons (lightweight, zero video lag) */}
      <NeonArtBackground theme={currentItem.theme} />

      {/* 2. Real 60FPS Fireworks & Crackers Canvas */}
      <canvas ref={fireworksCanvasRef} className="bmi-fireworks-canvas" aria-hidden="true" />

      {/* 3. Floating HUD Controls (Skip & Sound Controls) */}
      <header className="bmi-hud-bar" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={handleExit}
          className="bmi-skip-btn"
          aria-label="Skip to Chapter Leaderboard"
        >
          <span>Skip to Leaderboard</span>
          <FastForward className="w-3.5 h-3.5 opacity-80" />
        </button>

        <button
          type="button"
          onClick={toggleSound}
          className="bmi-sound-toggle-btn"
          aria-label={isMuted ? 'Unmute Celebration Music' : 'Mute Music'}
        >
          {isMuted ? (
            <VolumeX className="w-4 h-4 text-rose-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-cyan-300 animate-pulse" />
          )}
          <span>{isMuted ? 'Muted' : isPlayingAudio ? 'Sound ON' : 'Tap for Sound'}</span>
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

      {/* 5. Sleek Bottom Progress Track */}
      <footer className="bmi-progress-track" aria-hidden="true">
        <div
          className="bmi-progress-fill"
          style={{ width: `${progressPercent}%` }}
        />
      </footer>
    </div>
  );
};

export default BronzeMilestoneIntro;
