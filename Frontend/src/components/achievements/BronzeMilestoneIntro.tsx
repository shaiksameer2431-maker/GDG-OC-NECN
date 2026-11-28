import React, { useEffect, useRef, useState, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight } from 'lucide-react';
import './BronzeMilestoneIntro.css';

interface BronzeMilestoneIntroProps {
  onComplete: () => void;
  onPreload?: () => void;
}

interface LuxuryScene {
  lines: string[];
  theme: 'pink' | 'cyan' | 'violet' | 'gold' | 'white';
  duration: number; // in milliseconds
  isCelebration?: boolean;
}

// 5 Master Scenes requested by user + Grand Finale (12 - 15 seconds total)
const LUXURY_SCENES: LuxuryScene[] = [
  // ### Scene 1
  {
    lines: [
      'IT WAS NEVER AN EASY JOURNEY.',
      'EVERY CHALLENGE MADE US STRONGER.',
      'BUT WE NEVER GAVE UP.',
    ],
    theme: 'pink',
    duration: 2700,
  },

  // ### Scene 2
  {
    lines: [
      'COUNTLESS LABS.',
      'LATE NIGHTS.',
      'ONE GOAL.',
      'WE KEPT MOVING FORWARD.',
    ],
    theme: 'violet',
    duration: 2700,
  },

  // ### Scene 3
  {
    lines: [
      '438 STUDENTS.',
      'UNSTOPPABLE DETERMINATION.',
      'AND FINALLY...',
    ],
    theme: 'cyan',
    duration: 2600,
  },

  // ### Scene 4 — The Gold Reveal
  {
    lines: [
      'THE WAIT IS OVER.',
      'WE DID IT!',
      'WE REACHED GOLD!',
    ],
    theme: 'gold',
    duration: 2800,
    isCelebration: true,
  },

  // ### Scene 5 — The Achievements
  {
    lines: [
      '280 ACHIEVERS.',
      '2,661 SKILL BADGES.',
    ],
    theme: 'gold',
    duration: 2800,
    isCelebration: true,
  },

  // Grand Finale Scene (exactly matching attached final reference)
  {
    lines: [
      'GDG ON-CAMPUS NECN',
      'WE MADE IT HAPPEN',
    ],
    theme: 'gold',
    duration: 10000,
    isCelebration: true,
  },
];

/**
 * Concentric Multi-Tube Neon Cloud Logo Component
 */
export const ConcentricNeonCloud: React.FC<{ size?: number; className?: string }> = ({
  size = 64,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size * 0.65}
      viewBox="0 0 160 105"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`bmi-concentric-cloud ${className}`}
      aria-label="Google Cloud Neon Logo"
    >
      <defs>
        <linearGradient id="bmiLuxuryCloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00F0FF" />
          <stop offset="28%" stopColor="#3B82F6" />
          <stop offset="55%" stopColor="#A855F7" />
          <stop offset="82%" stopColor="#FF007F" />
          <stop offset="100%" stopColor="#FF3366" />
        </linearGradient>

        <filter id="bmiLuxuryGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer Tube Ambient Glow */}
      <path
        d="M 38 78 C 24 78 14 66 14 52 C 14 39 24 28 37 27 C 42 15 54 8 68 8 C 84 8 98 19 101 34 C 105 32 110 31 115 31 C 130 31 142 43 142 58 C 142 59 142 60 142 61 C 145 61 146 61 146 61 C 151 61 156 66 156 71 C 156 75 151 78 146 78 Z"
        stroke="url(#bmiLuxuryCloudGrad)"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.5"
        filter="url(#bmiLuxuryGlow)"
      />

      {/* Outer Loop */}
      <path
        d="M 38 78 C 24 78 14 66 14 52 C 14 39 24 28 37 27 C 42 15 54 8 68 8 C 84 8 98 19 101 34 C 105 32 110 31 115 31 C 130 31 142 43 142 58 C 142 59 142 60 142 61 C 145 61 146 61 146 61 C 151 61 156 66 156 71 C 156 75 151 78 146 78 Z"
        stroke="url(#bmiLuxuryCloudGrad)"
        strokeWidth="3.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Middle Loop */}
      <path
        d="M 44 71 C 33 71 25 62 25 51 C 25 41 33 33 43 32 C 47 23 57 17 68 17 C 81 17 92 25 94 37 C 98 36 102 35 106 35 C 118 35 128 45 128 57 C 128 58 128 59 128 60 C 132 60 136 63 136 67 C 136 71 132 71 128 71 Z"
        stroke="url(#bmiLuxuryCloudGrad)"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />

      {/* Inner Core */}
      <path
        d="M 50 64 C 42 64 36 57 36 49 C 36 41 42 35 50 35 C 53 29 60 25 68 25 C 77 25 84 31 86 39 C 89 38 92 37 95 37 C 104 37 111 44 111 53 C 111 59 106 64 100 64 Z"
        stroke="url(#bmiLuxuryCloudGrad)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.8"
      />

      {/* White-Hot Filament */}
      <path
        d="M 38 78 C 24 78 14 66 14 52 C 14 39 24 28 37 27 C 42 15 54 8 68 8 C 84 8 98 19 101 34 C 105 32 110 31 115 31 C 130 31 142 43 142 58 C 142 59 142 60 142 61 C 145 61 146 61 146 61 C 151 61 156 66 156 71 C 156 75 151 78 146 78 Z"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.92"
      />
    </svg>
  );
};

export const BronzeMilestoneIntro: React.FC<BronzeMilestoneIntroProps> = ({
  onComplete,
  onPreload,
}) => {
  const [sceneIndex, setSceneIndex] = useState<number>(0);
  const [isExiting, setIsExiting] = useState<boolean>(false);

  const confettiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const partyConfettiRef = useRef<confetti.CreateTypes | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const onCompleteRef = useRef(onComplete);
  const onPreloadRef = useRef(onPreload);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onPreloadRef.current = onPreload;
  });

  // Pure Metallic Gold Paper Confetti Palette (Replaces colourful party papers)
  const goldPaperColors = [
    '#FFD700', // 24K Pure Gold
    '#F59E0B', // Rich Amber Gold
    '#D4AF37', // Metallic Gold Leaf
    '#FFE57F', // Light Shimmer Gold
    '#FFF275', // Sparkling Pale Gold
    '#E6C200', // Vibrant Imperial Gold
  ];

  // Initialize Confetti
  useEffect(() => {
    if (!confettiCanvasRef.current) return;
    const partyConfetti = confetti.create(confettiCanvasRef.current, {
      resize: true,
      useWorker: true,
    });
    partyConfettiRef.current = partyConfetti;

    return () => {
      partyConfetti.reset();
    };
  }, []);

  // Ensure video autoplay plays reliably across all devices
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, []);

  // Fire Pure Metallic Gold Paper Effect
  const fireGoldPaper = useCallback(() => {
    const party = partyConfettiRef.current;
    if (!party) return;

    // Launch rich golden paper burst from left and right
    party({
      particleCount: 65,
      spread: 75,
      origin: { x: 0.12, y: 0.65 },
      colors: goldPaperColors,
      shapes: ['square'],
      scalar: 1.15,
      drift: 0.2,
      gravity: 0.8,
      ticks: 220,
    });

    party({
      particleCount: 65,
      spread: 75,
      origin: { x: 0.88, y: 0.65 },
      colors: goldPaperColors,
      shapes: ['square'],
      scalar: 1.15,
      drift: -0.2,
      gravity: 0.8,
      ticks: 220,
    });
  }, []);

  // Continuous Gentle Gold Paper Falling for Grand Finale
  useEffect(() => {
    const isFinalScreen = sceneIndex === LUXURY_SCENES.length - 1;
    if (!isFinalScreen) return;

    fireGoldPaper();

    const interval = setInterval(() => {
      const party = partyConfettiRef.current;
      if (!party) return;
      party({
        particleCount: 22,
        spread: 100,
        origin: { x: Math.random() * 0.8 + 0.1, y: -0.05 },
        colors: goldPaperColors,
        shapes: ['square'],
        scalar: 1.1,
        gravity: 0.7,
        ticks: 250,
      });
    }, 900);

    return () => clearInterval(interval);
  }, [sceneIndex, fireGoldPaper]);

  // Advance to next scene or trigger final exit
  const advanceNext = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (sceneIndex < LUXURY_SCENES.length - 1) {
      setSceneIndex((prev) => prev + 1);
    }
  }, [sceneIndex]);

  // Handle scene timer transitions (~12-14 seconds total to grand finale)
  useEffect(() => {
    if (sceneIndex >= LUXURY_SCENES.length - 1) return;

    const currentScene = LUXURY_SCENES[sceneIndex];

    if (currentScene.isCelebration) {
      fireGoldPaper();
    }

    timerRef.current = setTimeout(() => {
      advanceNext();
    }, currentScene.duration);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [sceneIndex, advanceNext, fireGoldPaper]);

  const handleComplete = () => {
    setIsExiting(true);
    setTimeout(() => {
      if (onCompleteRef.current) {
        onCompleteRef.current();
      }
    }, 700);
  };

  const currentScene = LUXURY_SCENES[sceneIndex] || LUXURY_SCENES[0];
  const isFinalScreen = sceneIndex === LUXURY_SCENES.length - 1;

  // Resolve CSS class for neon tube color
  const getTubeClass = (theme: string) => {
    switch (theme) {
      case 'cyan':
        return 'bmi-tube-cyan';
      case 'violet':
        return 'bmi-tube-violet';
      case 'gold':
        return 'bmi-tube-gold';
      case 'white':
        return 'bmi-tube-white';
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
      onClick={!isFinalScreen ? advanceNext : undefined}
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

      {/* 2. Living Animated Background Motion Layer (Active Fluid Breathing & Shimmer) */}
      <div className="bmi-bg-animated-layer" aria-hidden="true" />

      {/* 3. Optical Laser Vignette for High Contrast & Text Legibility */}
      <div className="bmi-ambient-wall" aria-hidden="true" />

      {/* 4. Metallic Gold Paper Canvas (No rainbow party paper, strictly gold paper) */}
      <canvas ref={confettiCanvasRef} className="bmi-confetti-canvas" aria-hidden="true" />

      {/* 5. Pure Full-Screen Center Stage */}
      <main className="bmi-fullscreen-stage">
        <div
          key={sceneIndex}
          className="bmi-caption-ignition w-full flex flex-col items-center justify-center text-center px-4"
        >
          {isFinalScreen ? (
            /* Grand Finale Scene: Exactly matches user's attached final reference (media_1795868775084_cf2d67c2.jpg) */
            <div className="w-full flex flex-col items-center justify-center space-y-4 sm:space-y-6">
              {/* Top Google Cloud Neon Logo */}
              <div className="mb-2 animate-pulse">
                <ConcentricNeonCloud size={105} />
              </div>

              {/* GDG ON-CAMPUS NECN (Cyan Neon Tube) */}
              <h1 className="bmi-luxury-neon-text bmi-tube-cyan text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-wider uppercase leading-tight">
                GDG ON-CAMPUS<br />NECN
              </h1>

              {/* Tagline dots */}
              <p className="text-xs sm:text-sm md:text-base font-bold uppercase tracking-[0.25em] text-purple-200/90 text-shadow-[0_0_12px_#A855F7] px-4">
                • ONE TEAM • ONE COMMUNITY • ONE GOLDEN MILESTONE •
              </p>

              {/* WE MADE IT HAPPEN (White / Hot Glow Tube) */}
              <h2 className="bmi-luxury-neon-text bmi-tube-white text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-wide uppercase leading-tight">
                WE MADE IT HAPPEN
              </h2>

              {/* Enter Button with Cyan to Magenta Gradient */}
              <div className="mt-8 pt-4">
                <button onClick={handleComplete} className="bmi-enter-btn">
                  <span>ENTER CHAPTER LEADERBOARD &amp; DASHBOARD</span>
                  <ArrowRight className="w-4 h-4 ml-2" />
                </button>
              </div>
            </div>
          ) : (
            /* Scene Captions (Lines rendered cleanly with authentic hollow neon tube) */
            <div className="flex flex-col items-center justify-center space-y-3 sm:space-y-5 max-w-4xl">
              {currentScene.lines.map((line, idx) => {
                // For Gold scene (e.g. 2,661 / SKILL BADGES), size appropriately
                const isBigNumber = line.includes('2,661') || line.includes('438') || line.includes('280') || line === 'WE REACHED GOLD!';
                return (
                  <div
                    key={idx}
                    className={`bmi-luxury-neon-text ${getTubeClass(currentScene.theme)} ${
                      isBigNumber
                        ? 'text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black'
                        : 'text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold'
                    } uppercase tracking-wider leading-tight`}
                  >
                    {line}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
