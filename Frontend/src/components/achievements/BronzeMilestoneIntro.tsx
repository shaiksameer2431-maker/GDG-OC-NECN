import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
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

// Master Sequence: Exact Captions and Groups Provided by User
const LUXURY_CAPTIONS: LuxuryCaption[] = [
  // ### Group 1
  { text: 'IT WAS NEVER\nAN EASY JOURNEY.', theme: 'pink', duration: 2500 },
  { text: 'EVERY CHALLENGE\nMADE US STRONGER.', theme: 'cyan', duration: 2500 },
  { text: 'BUT WE NEVER\nGAVE UP.', theme: 'pink', duration: 2600 },

  // ### Group 2
  { text: 'COUNTLESS LABS.', theme: 'violet', duration: 2200 },
  { text: 'LATE NIGHTS.', theme: 'violet', duration: 2200 },
  { text: 'ONE GOAL.', theme: 'cyan', duration: 2200 },
  { text: 'WE KEPT MOVING\nFORWARD.', theme: 'pink', duration: 2600 },

  // ### Group 3
  { text: "WE DIDN'T\nDO IT ALONE.", theme: 'cyan', duration: 2400 },
  { text: 'WE LEARNED\nTOGETHER.', theme: 'cyan', duration: 2400 },
  { text: 'EVERY EFFORT\nCOUNTED.', theme: 'pink', duration: 2600 },

  // ### Group 4
  { text: '438 STUDENTS.', theme: 'cyan', duration: 2400 },
  { text: 'ONE COMMUNITY.', theme: 'pink', duration: 2400 },
  { text: 'ONE UNSTOPPABLE\nTEAM.', theme: 'cyan', duration: 2500 },
  { text: 'AND FINALLY...', theme: 'violet', duration: 2300 },

  // ### Group 5 — The Gold Reveal
  { text: 'THE WAIT IS OVER.', theme: 'gold', duration: 2400 },
  { text: 'WE DID IT!', theme: 'gold', duration: 2400, isCelebration: true },
  { text: 'WE REACHED\nGOLD!', theme: 'gold', duration: 3400, isCelebration: true },

  // ### Group 6 — Achievements
  { text: '280 ACHIEVERS.', theme: 'gold', duration: 2600 },
  { text: '2,661\nSKILL BADGES.', theme: 'gold', duration: 2800 },

  // ### Group 7 — Finale
  { text: 'THIS GOLD BELONGS\nTO EVERYONE.', theme: 'pink', duration: 2600 },
  { text: 'ONE TEAM.', theme: 'cyan', duration: 2200 },
  { text: 'ONE COMMUNITY.', theme: 'violet', duration: 2200 },
  { text: 'ONE GOLDEN\nMILESTONE.', theme: 'gold', duration: 2600 },
  { text: 'WE MADE IT HAPPEN.', theme: 'rainbow', duration: 3500, isCelebration: true },

  // Final Screen: Grand Gold Medal Reveal
  { text: 'GDG ON-CAMPUS\nNECN', theme: 'gold', duration: 15000, isCelebration: true },
];

interface LaserPhoton {
  t: number;
  speed: number;
  color: string;
  size: number;
  offset: number;
  pulsePhase: number;
}

export const BronzeMilestoneIntro: React.FC<BronzeMilestoneIntroProps> = ({
  onComplete,
  onPreload,
}) => {
  const [captionIndex, setCaptionIndex] = useState<number>(0);
  const [isExiting, setIsExiting] = useState<boolean>(false);

  const fireworksCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const photonCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const burstQueueRef = useRef<Array<{ x: number; y: number; color: string; isBig: boolean }>>([]);

  const onCompleteRef = useRef(onComplete);
  const onPreloadRef = useRef(onPreload);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onPreloadRef.current = onPreload;
  });

  const currentItem = LUXURY_CAPTIONS[captionIndex];
  const isFinalScreen = captionIndex === LUXURY_CAPTIONS.length - 1;
  const isGoldClimax = currentItem?.theme === 'gold' || !!currentItem?.isCelebration;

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
      const count = isBig ? 95 : 55;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = (isBig ? 3.6 : 2.4) + Math.random() * (isBig ? 4.8 : 3.2);
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: Math.random() > 0.25 ? color : '#FFD700',
          size: 1.5 + Math.random() * 2.4,
          decay: 0.012 + Math.random() * 0.016,
          flicker: Math.random() > 0.35,
        });
      }
    };

    let launchTimer = 0;
    const render = () => {
      if (!isRunning) return;
      ctx.clearRect(0, 0, width, height);

      // Process manual trigger bursts from burstQueueRef
      while (burstQueueRef.current.length > 0) {
        const b = burstQueueRef.current.shift();
        if (b) {
          explode(b.x, b.y, b.color, b.isBig);
        }
      }

      launchTimer++;
      // Launch rockets periodically (intense during gold/final phases)
      const interval = isFinalScreen || isGoldClimax ? 14 : 32;
      if (launchTimer % interval === 0) {
        const startX = width * 0.12 + Math.random() * (width * 0.76);
        const targetY = height * 0.08 + Math.random() * (height * 0.48);
        rockets.push({
          x: startX,
          y: height,
          targetY,
          vy: -(8.5 + Math.random() * 4.5),
          color: fireworkColors[Math.floor(Math.random() * fireworkColors.length)],
        });
      }

      // Update & Draw Rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y += r.vy;

        // Draw rocket head & tail spark
        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = r.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x, r.y - r.vy * 2.4);
        ctx.stroke();
        ctx.restore();

        if (r.y <= r.targetY || r.vy >= 0) {
          explode(r.x, r.y, r.color, isFinalScreen || isGoldClimax);
          rockets.splice(i, 1);
        }
      }

      // Update & Draw Particles (Explosion Crackers)
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.065; // gravity
        p.vx *= 0.982; // air resistance
        p.vy *= 0.982;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.flicker && Math.random() > 0.5 ? p.alpha * 0.4 : p.alpha;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = p.size * 4;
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
  }, [isFinalScreen, isGoldClimax]);

  // Ensure HD video autoplay plays reliably across all browsers
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {
        // Autoplay policy fallback handled cleanly
      });
    }
  }, []);

  // -------------------------------------------------------------------------
  // COHERENT PHOTONICS LASER ANIMATION ENGINE
  // Renders real streaming photons, fiber-optic laser pulses, and data particles
  // traveling along the curved trajectory of the Coherent hero graphic
  // -------------------------------------------------------------------------
  useEffect(() => {
    const canvas = photonCanvasRef.current;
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

    // Quadratic Bezier Curve evaluation for the Coherent photonics arc
    const getCurvePoint = (t: number, offset: number) => {
      const p0 = { x: width * 0.04, y: height * 0.08 };
      const p1 = { x: width * 0.36, y: height * 0.94 };
      const p2 = { x: width * 0.98, y: height * 0.58 };

      const u = 1 - t;
      const tt = t * t;
      const uu = u * u;

      let x = uu * p0.x + 2 * u * t * p1.x + tt * p2.x;
      let y = uu * p0.y + 2 * u * t * p1.y + tt * p2.y;

      const dx = 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
      const dy = 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;

      return {
        x: x + nx * offset,
        y: y + ny * offset,
      };
    };

    const laserColors = [
      '#00F0FF', // Coherent Cyan
      '#FF007F', // Magenta Laser
      '#A855F7', // Violet Beam
      '#FFD700', // Gold Pulse
      '#FFFFFF', // Core White
    ];

    const photons: LaserPhoton[] = [];
    const photonCount = 55;
    for (let i = 0; i < photonCount; i++) {
      photons.push({
        t: Math.random(),
        speed: 0.0018 + Math.random() * 0.0035,
        color: laserColors[Math.floor(Math.random() * laserColors.length)],
        size: 1.8 + Math.random() * 3.2,
        offset: (Math.random() - 0.5) * 65,
        pulsePhase: Math.random() * Math.PI * 2,
      });
    }

    let isRunning = true;
    let frame = 0;

    const render = () => {
      if (!isRunning) return;
      frame++;
      ctx.clearRect(0, 0, width, height);

      // 1. Draw Subtle Glowing Photonics Trajectory Wave
      ctx.save();
      ctx.lineWidth = 2.0;
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.18)';
      ctx.shadowColor = '#00F0FF';
      ctx.shadowBlur = 15;
      ctx.beginPath();
      for (let s = 0; s <= 50; s++) {
        const pt = getCurvePoint(s / 50, 0);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();

      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(255, 0, 127, 0.15)';
      ctx.shadowColor = '#FF007F';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      for (let s = 0; s <= 50; s++) {
        const pt = getCurvePoint(s / 50, 18);
        if (s === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
      ctx.restore();

      // 2. Stream Optical Photons along the Laser Channel
      photons.forEach((p) => {
        p.t += p.speed;
        if (p.t > 1) {
          p.t = 0;
          p.offset = (Math.random() - 0.5) * 65;
        }

        const curr = getCurvePoint(p.t, p.offset);
        const prev = getCurvePoint(Math.max(0, p.t - 0.025), p.offset);

        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;

        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(prev.x, prev.y);
        ctx.lineTo(curr.x, curr.y);
        ctx.stroke();

        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(curr.x, curr.y, p.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      isRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Trigger high-burst fireworks crackers on celebratory moments
  const fireCelebration = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const colors = ['#FFD700', '#FFA500', '#00F0FF', '#FF007F', '#A855F7'];

    // Schedule 4 multi-position cracker bursts
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        burstQueueRef.current.push({
          x: w * (0.2 + Math.random() * 0.6),
          y: h * (0.2 + Math.random() * 0.4),
          color: colors[Math.floor(Math.random() * colors.length)],
          isBig: true,
        });
      }, i * 180);
    }
  }, []);

  // Advance to next caption
  const advanceNext = useCallback(() => {
    if (captionIndex < LUXURY_CAPTIONS.length - 1) {
      const nextIdx = captionIndex + 1;
      setCaptionIndex(nextIdx);

      // Preload dashboard data before final screens
      if (nextIdx >= 14) {
        onPreloadRef.current?.();
      }

      // Trigger fireworks when reaching major gold moments
      if (LUXURY_CAPTIONS[nextIdx]?.isCelebration) {
        fireCelebration();
      }
    } else {
      // Final exit
      onPreloadRef.current?.();
      setIsExiting(true);
      setTimeout(() => {
        onCompleteRef.current?.();
      }, 700);
    }
  }, [captionIndex, fireCelebration]);

  // Attractive cinematic timing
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
  const handleComplete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onPreloadRef.current?.();
      setIsExiting(true);
      setTimeout(() => {
        onCompleteRef.current?.();
      }, 350);
    },
    []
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
      onClick={advanceNext} // Click anywhere to step forward
    >
      {/* 1. Official Coherent Photonics HD Video Loop */}
      <video
        ref={videoRef}
        className="bmi-bg-video"
        autoPlay
        loop
        muted
        playsInline
        poster="/coherent-photonics-bg.jpg"
        aria-hidden="true"
      >
        <source src="/coherent-bg.mp4" type="video/mp4" />
      </video>

      {/* 2. Living Animated Coherent Photonics Video Layer (Fallback & ambient drift) */}
      <div className="bmi-bg-animated-layer" aria-hidden="true" />

      {/* 3. Optical Laser Vignette */}
      <div className="bmi-ambient-wall" aria-hidden="true" />

      {/* 4. Real 60FPS Streaming Photonics Laser & Data Pulse Canvas */}
      <canvas ref={photonCanvasRef} className="bmi-photon-canvas" aria-hidden="true" />

      {/* 5. Real 60FPS Fireworks & Crackers Canvas */}
      <canvas ref={fireworksCanvasRef} className="bmi-fireworks-canvas" aria-hidden="true" />

      {/* 6. Pure Full-Screen Center Stage */}
      <main className="bmi-fullscreen-stage">
        <div
          key={captionIndex}
          className="bmi-caption-ignition w-full flex flex-col items-center justify-center"
        >
          {isFinalScreen ? (
            /* =========================================================================
               GRAND GOLD MEDAL REVEAL (Smooth, stylish floating medal + fireworks)
               ========================================================================= */
            <div className="bmi-medal-reveal-wrapper flex flex-col items-center justify-center space-y-5 sm:space-y-6">
              {/* Floating 3D Gold Medal with Radiant Golden Aura */}
              <div className="bmi-medal-stage relative flex items-center justify-center">
                <div className="bmi-medal-aura" aria-hidden="true" />
                <div className="bmi-medal-rays" aria-hidden="true" />
                <img
                  src="/gdg-gold-medal.png"
                  alt="GDG OC NECN Official Gold Medal"
                  className="bmi-gold-medal-hero"
                />
              </div>

              {/* Title & Stats */}
              <div className="space-y-2 text-center max-w-2xl px-4">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/50 backdrop-blur-md shadow-[0_0_20px_rgba(255,215,0,0.3)]">
                  <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '6s' }} />
                  <span className="text-xs sm:text-sm font-black uppercase tracking-widest text-amber-300">
                    Official Gold Milestone Achieved
                  </span>
                </div>

                <h1 className="bmi-luxury-neon-text bmi-tube-gold text-3xl sm:text-5xl md:text-6xl font-black">
                  GDG ON-CAMPUS NECN
                </h1>

                <p className="text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.25em] text-amber-200/90 text-shadow-[0_0_12px_#F59E0B]">
                  • 280 ACHIEVERS • 2,661 SKILL BADGES • WE MADE IT HAPPEN •
                </p>
              </div>

              {/* Action Button to Leaderboard */}
              <div className="pt-3">
                <button onClick={handleComplete} className="bmi-enter-btn">
                  <span>Enter Chapter Leaderboard & Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Standard and Climax Captions (100% Full-Screen Centered Neon Text) */
            <h1 className="w-full max-w-5xl text-center">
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
