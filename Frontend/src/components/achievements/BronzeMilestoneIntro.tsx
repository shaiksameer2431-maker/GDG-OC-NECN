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

// A concise cinematic sequence keeps every line readable and lets the finale breathe.
// The soundtrack is deliberately stopped at the end of this 22 second timeline.
const LUXURY_CAPTIONS: LuxuryCaption[] = [
  { text: 'EVERY CHALLENGE\nMADE US STRONGER.', theme: 'cyan', duration: 1800 },
  { text: 'WE LEARNED\nTOGETHER.', theme: 'violet', duration: 1700 },
  { text: 'ONE COMMUNITY.\nONE UNSTOPPABLE TEAM.', theme: 'pink', duration: 2100 },
  { text: 'THE WAIT\nIS OVER.', theme: 'gold', duration: 1800 },
  { text: 'WE REACHED\nGOLD.', theme: 'gold', duration: 2200, isCelebration: true },
  { text: '280 ACHIEVERS.\n2,661 SKILL BADGES.', theme: 'gold', duration: 2200, isCelebration: true },
  { text: 'WE MADE IT\nHAPPEN.', theme: 'rainbow', duration: 2000, isCelebration: true },
  { text: 'GDG ON-CAMPUS\nNECN', theme: 'gold', duration: 8200, isCelebration: true },
];

/** Original continuous-line technology clips from the first neon celebration. */
const LegacyLineArtBackdrop: React.FC = () => (
  <div className="bmi-legacy-line-art" aria-hidden="true">
    <svg className="bmi-legacy-clip bmi-legacy-journey" viewBox="0 0 100 100" fill="none">
      <path d="M10 75Q30 25 50 50T90 25" stroke="#FF007F" strokeWidth="2.5" strokeLinecap="round" className="bmi-line-draw" />
      <circle cx="90" cy="25" r="3.5" fill="#00F0FF" /><path d="M25 85 50 45 75 85" stroke="#00F0FF" strokeWidth="2" strokeDasharray="4 4" />
    </svg>
    <svg className="bmi-legacy-clip bmi-legacy-code" viewBox="0 0 100 100" fill="none">
      <rect x="15" y="20" width="70" height="50" rx="6" stroke="#A855F7" strokeWidth="2.5" className="bmi-line-draw" />
      <path d="M15 32H85M30 45l12 10-12 10M50 65h18" stroke="#00F0FF" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
    <svg className="bmi-legacy-clip bmi-legacy-unity" viewBox="0 0 100 100" fill="none">
      <circle cx="35" cy="40" r="14" stroke="#00FF88" strokeWidth="2.5" className="bmi-line-draw" /><circle cx="65" cy="40" r="14" stroke="#00F0FF" strokeWidth="2.5" className="bmi-line-draw" />
      <path d="M25 78c0-16 20-16 25-16s25 0 25 16" stroke="#FF007F" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
    <svg className="bmi-legacy-clip bmi-legacy-community" viewBox="0 0 100 100" fill="none">
      <circle cx="50" cy="50" r="32" stroke="#00F0FF" strokeWidth="2" strokeDasharray="6 4" /><circle cx="50" cy="22" r="5" fill="#FF007F" /><circle cx="75" cy="62" r="5" fill="#00FF88" /><circle cx="25" cy="62" r="5" fill="#FFB800" />
      <path d="m50 22 25 40H25Z" stroke="#A855F7" strokeWidth="1.8" />
    </svg>
    <svg className="bmi-legacy-clip bmi-legacy-trophy" viewBox="0 0 100 100" fill="none">
      <path d="M30 20h40c0 25-12 35-20 40-8-5-20-15-20-40Z" stroke="#FFD700" strokeWidth="3" strokeLinecap="round" className="bmi-line-draw" />
      <path d="M30 30c-12 0-12 15 0 18M70 30c12 0 12 15 0 18M50 60v15M35 75h30" stroke="#FFA500" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
    <svg className="bmi-legacy-clip bmi-legacy-cloud" viewBox="0 0 160 105" fill="none">
      <path d="M38 78C24 78 14 66 14 52c0-13 10-24 23-25C42 15 54 8 68 8c16 0 30 11 33 26 4-2 9-3 14-3 15 0 27 12 27 27v3c10 0 14 5 14 10 0 4-5 7-10 7Z" stroke="#00F0FF" strokeWidth="3.6" strokeLinecap="round" className="bmi-line-draw" />
      <path d="M44 71c-11 0-19-9-19-20 0-10 8-18 18-19 4-9 14-15 25-15 13 0 24 8 26 20 4-1 8-2 12-2 12 0 22 10 22 22v3c5 0 8 3 8 7 0 4-4 4-8 4Z" stroke="#FF007F" strokeWidth="2.4" opacity=".8" />
    </svg>
  </div>
);

export const BronzeMilestoneIntro: React.FC<BronzeMilestoneIntroProps> = ({
  onComplete,
  onPreload,
}) => {
  const [captionIndex, setCaptionIndex] = useState<number>(0);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPlayingSound, setIsPlayingSound] = useState<boolean>(false);

  const fireworksCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioFadeRef = useRef<number | null>(null);
  const burstQueueRef = useRef<Array<{ x: number; y: number; scale?: number }>>([]);
  const isExitingRef = useRef(false);
  const celebrationActiveRef = useRef(false);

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
  }, [currentItem]);

  // -------------------------------------------------------------------------
  // HIGH-ENERGY CELEBRATION SOUNDTRACK (Immediate Unmuted Play & Universal Screen Tap)
  // -------------------------------------------------------------------------
  const unmuteAndPlay = useCallback(() => {
    if (isExitingRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = false;
    audio.volume = 1.0;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setIsPlayingSound(true);
          setIsMuted(false);
        })
        .catch(() => {});
    } else {
      setIsPlayingSound(true);
      setIsMuted(false);
    }
  }, []);

  // Clicking or tapping ANYWHERE on the screen triggers audio immediately if paused
  const handleOverlayClick = useCallback(() => {
    const audio = audioRef.current;
    if (audio && (audio.paused || audio.muted)) {
      unmuteAndPlay();
    }
  }, [unmuteAndPlay]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = 1.0;
    audio.muted = false;

    const playWithSound = () => {
      if (isExitingRef.current) return;
      audio.muted = false;
      audio.volume = 1.0;
      const p = audio.play();
      if (p !== undefined) {
        p.then(() => {
          setIsPlayingSound(true);
          setIsMuted(false);
        }).catch(() => {});
      }
    };

    // 1. Direct immediate unmuted play attempt on component mount
    playWithSound();

    // 2. Global window listeners for ANY natural interaction (pointerdown, touchstart, click, keydown)
    window.addEventListener('pointerdown', playWithSound, { capture: true });
    window.addEventListener('touchstart', playWithSound, { capture: true });
    window.addEventListener('click', playWithSound, { capture: true });
    window.addEventListener('keydown', playWithSound, { capture: true });

    return () => {
      window.removeEventListener('pointerdown', playWithSound, { capture: true });
      window.removeEventListener('touchstart', playWithSound, { capture: true });
      window.removeEventListener('click', playWithSound, { capture: true });
      window.removeEventListener('keydown', playWithSound, { capture: true });
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    };
  }, []);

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
    isExitingRef.current = true;
    setIsExiting(true);
    onPreloadRef.current?.();

    if (audioFadeRef.current) window.clearInterval(audioFadeRef.current);
    if (audioRef.current) {
      const a = audioRef.current;
      // Stop before the page receives input: music can never bleed into the app.
      a.pause();
      a.currentTime = 0;
      a.volume = 0;
      setIsPlayingSound(false);
    }

    setTimeout(() => {
      onCompleteRef.current?.();
    }, 400);
  }, [isExiting]);

  // The soundtrack belongs exclusively to the celebration overlay; it can never
  // continue beneath the website after the neon sequence has completed.
  useEffect(() => () => {
    if (audioFadeRef.current) window.clearInterval(audioFadeRef.current);
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, []);

  // -------------------------------------------------------------------------
  // 60FPS HARDWARE-ACCELERATED GOLD CHRYSANTHEMUM FIREWORKS ENGINE
  // Zero shadowBlur CPU thrashing, dual-pass needle glow, pure silky 60FPS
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
      // A restrained particle count feels more natural and protects frame time.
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

      // Keep arrays within strict caps for locked 60FPS
      if (rays.length > 120) rays.splice(0, rays.length - 120);
    };

    let launchTimer = 0;
    const render = () => {
      if (!isRunning) return;

      // Outside celebration beats, leave the transparent canvas untouched. This
      // avoids a full-screen clear/composite cost while captions are on screen.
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

      // Clean, zero-lag canvas clear (100x faster than destination-out trails)
      ctx.clearRect(0, 0, width, height);

      // Drain burst queue (from celebrations & medal reveal)
      while (burstQueueRef.current.length > 0) {
        const b = burstQueueRef.current.shift();
        if (b) spawnGoldBurst(b.x, b.y, b.scale ?? 1.0);
      }

      // Periodically launch ascending golden rockets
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

      {/* Original animated neon-line artwork, restored behind the new premium stage. */}
      <NeonArtBackground theme={currentItem.theme} />
      <LegacyLineArtBackdrop />

      {/* Lightweight premium composition layered over the restored line artwork. */}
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
        <div className="bmi-tech-mark bmi-tech-cloud">☁</div>
        <div className="bmi-tech-mark bmi-tech-code">&lt;/&gt;</div>
        <div className="bmi-tech-mark bmi-tech-nodes"><i /><i /><i /></div>
        {/* Restored neon heritage graphics — SVG stays crisp without a second animation canvas. */}
        <svg className="bmi-heritage-art bmi-heritage-orbits" viewBox="0 0 240 150" fill="none">
          <rect x="12" y="30" width="216" height="88" rx="44" stroke="currentColor" strokeWidth="2" />
          <rect x="31" y="43" width="178" height="62" rx="31" stroke="currentColor" strokeWidth="2" opacity=".74" />
          <rect x="50" y="55" width="140" height="38" rx="19" stroke="currentColor" strokeWidth="2" opacity=".48" />
          <path d="M75 75h90" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" opacity=".55" />
        </svg>
        <svg className="bmi-heritage-art bmi-heritage-heart" viewBox="0 0 260 240" fill="none">
          <path d="M130 211C98 184 30 139 30 77c0-35 26-58 58-58 20 0 34 10 42 25 8-15 22-25 42-25 32 0 58 23 58 58 0 62-68 107-100 134Z" stroke="currentColor" strokeWidth="5" />
          <path d="M130 190C105 166 52 131 52 82c0-23 17-39 38-39 18 0 31 12 40 29 9-17 22-29 40-29 21 0 38 16 38 39 0 49-53 84-78 108Z" stroke="currentColor" strokeWidth="3" opacity=".72" />
          <path d="M130 168c-20-20-55-46-55-80 0-13 10-23 23-23 16 0 25 13 32 27 7-14 16-27 32-27 13 0 23 10 23 23 0 34-35 60-55 80Z" stroke="currentColor" strokeWidth="2" opacity=".52" />
        </svg>
        <div className="bmi-heritage-spark bmi-heritage-spark-one">✦</div>
        <div className="bmi-heritage-spark bmi-heritage-spark-two">✧</div>
      </div>

      {/* 2. 60FPS Golden Chrysanthemum Fireworks Canvas (Matching reference image) */}
      <canvas ref={fireworksCanvasRef} className="bmi-fireworks-canvas" aria-hidden="true" />

      {/* 3. Minimal Full-Screen Sound HUD (Universal Tap-to-Play & Speaker Toggle) */}
      <header className="bmi-hud-bar" onClick={(e) => e.stopPropagation()}>
        {!isPlayingSound && (
          <button
            type="button"
            onClick={unmuteAndPlay}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500/25 hover:bg-amber-500/40 border border-amber-400/60 shadow-[0_0_16px_rgba(255,215,0,0.4)] text-amber-200 text-xs font-bold tracking-wide transition-all cursor-pointer animate-pulse"
          >
            <Volume2 className="w-4 h-4 text-amber-300" />
            <span>Tap for sound 🔊</span>
          </button>
        )}
        <button
          type="button"
          onClick={toggleSound}
          className="bmi-speaker-btn"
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
          className="bmi-caption-ignition bmi-caption-shell w-full flex flex-col items-center justify-center px-4"
        >
          {isFinalScreen ? (
            /* =========================================================================
               GRAND GOLD MEDAL REVEAL (Crisp, custom 3D gold milestone medal reveal)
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
                <div className="bmi-medal-halo" aria-hidden="true" />

                {/* Custom Handcrafted 3D Gold Milestone Medal (Enlarged Luxury 3D Presence) */}
                <div className="bmi-medal-frame relative z-10 flex items-center justify-center">
                  <GoldMilestoneMedal size="clamp(190px, 30vh, 310px)" animate={true} showRibbon={true} />
                </div>
                <div className="bmi-medal-pedestal" aria-hidden="true" />
              </div>

              {/* Title & Stats — 100% Balanced, Non-Cropping Typography */}
              <div className="bmi-final-text-stage space-y-3 text-center max-w-2xl px-4 w-full">
                <div className="bmi-achievement-kicker">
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
      </main>
    </div>
  );
};

export default BronzeMilestoneIntro;
