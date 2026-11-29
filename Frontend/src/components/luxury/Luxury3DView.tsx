import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles } from 'lucide-react';
import type { Student, CohortStats, OfficialCourse } from '../../types';
import { Avatar } from '../common/Avatar';
import { SwagGiftExperience } from '../swags/SwagGiftExperience';
import { BronzeMilestoneExperience } from '../achievements/BronzeMilestoneExperience';
import CloudChampionsScene from '../cloud/CloudChampionsScene';
import CloudCircuitBackground from '../cloud/CloudCircuitBackground';
import { DeadlineCountdown } from '../common/DeadlineCountdown';
import goldMilestoneImage from '../../assets/gdg-gold-medal.png';

interface Luxury3DViewProps {
  stats: CohortStats;
  students: Student[];
  officialCourses: OfficialCourse[];
  onNavigate: (tab: string, studentId?: string) => void;
}

const GOOGLE_COLORS = [0x4285F4, 0xEA4335, 0xFBBC04, 0x34A853];
const CSS_COLORS = ['#4285F4', '#EA4335', '#FBBC04', '#34A853'];

export const Luxury3DView: React.FC<Luxury3DViewProps> = ({
  stats,
  students,
  officialCourses,
  onNavigate,
}) => {
  const [counterValue, setCounterValue] = useState(0);
  const [podiumInView, setPodiumInView] = useState(false);

  // Exact Badge Completion Breakdown (438 Verified Students)
  const count10Badges = students.filter(s => (s.skillBadgeCount || 0) === 10).length;
  const count5Badges = students.filter(s => (s.skillBadgeCount || 0) === 5).length;
  const countAbove5Badges = students.filter(s => (s.skillBadgeCount || 0) > 5).length;
  const count5To10Badges = students.filter(s => (s.skillBadgeCount || 0) >= 5).length;

  const stageRef = useRef<HTMLDivElement | null>(null);
  const siRef = useRef<HTMLDivElement | null>(null);
  const crackersCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const crackerBurstsRef = useRef<Array<{ x: number; y: number; color: string }>>([]);

  // 60FPS Crackers Animation Engine
  useEffect(() => {
    const canvas = crackersCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = canvas.parentElement?.clientWidth || 800);
    let h = (canvas.height = canvas.parentElement?.clientHeight || 450);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      w = canvas.width = canvas.parentElement.clientWidth;
      h = canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', handleResize);

    interface Spark {
      x: number;
      y: number;
      vx: number;
      vy: number;
      alpha: number;
      decay: number;
      color: string;
      size: number;
      flicker: boolean;
    }

    const sparks: Spark[] = [];
    let isRunning = true;

    const createBurst = (bx: number, by: number, bcolor: string) => {
      // Keep the effect dense but capped: both sides can keep firing without
      // building up enough particles to affect scrolling or rendering.
      const count = 26;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 3.6;
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.2,
          alpha: 1,
          decay: 0.016 + Math.random() * 0.024,
          color: Math.random() > 0.3 ? bcolor : '#FFD700',
          size: 1.2 + Math.random() * 2.4,
          flicker: Math.random() > 0.4,
        });
      }
      if (sparks.length > 220) sparks.splice(0, sparks.length - 220);
    };

    let ticker = 0;
    const render = () => {
      if (!isRunning) return;
      ctx.clearRect(0, 0, w, h);

      // Handle queued bursts
      while (crackerBurstsRef.current.length > 0) {
        const b = crackerBurstsRef.current.shift();
        if (b) createBurst(b.x, b.y, b.color);
      }

      ticker++;
      // Default two-sided, all-gold celebration—no button interaction required.
      if (podiumInView && ticker % 36 === 0) {
        // Both sides fire in the same frame—never alternating single-sided bursts.
        const y = h * (0.18 + Math.random() * 0.34);
        const golds = ['#FFF8D1', '#FFE57F', '#FFD700', '#F6B100'];
        createBurst(
          w * (0.11 + Math.random() * 0.1),
          y,
          golds[Math.floor(Math.random() * golds.length)]
        );
        createBurst(
          w * (0.79 + Math.random() * 0.1),
          y,
          golds[Math.floor(Math.random() * golds.length)]
        );
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.065; // gravity
        s.vx *= 0.982;
        s.vy *= 0.982;
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = s.flicker && Math.random() > 0.5 ? s.alpha * 0.4 : s.alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = s.size * 3.5;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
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
  }, [podiumInView]);

  // Top 3 champions for the 3D podium
  const champion1 = students[0];
  const champion2 = students[1];
  const champion3 = students[2];

  // Animated counter up to totalStudents
  useEffect(() => {
    let animId: number;
    const target = stats.totalStudents || 438;
    const startTime = performance.now();
    const duration = 1800;

    const tick = (now: number) => {
      const p = Math.min((now - startTime) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setCounterValue(Math.round(target * ease));
      if (p < 1) {
        animId = requestAnimationFrame(tick);
      }
    };
    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [stats.totalStudents]);

  // Scroll spy & reveal animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            if (e.target.id === 'stage' || e.target.closest('#stage')) {
              setPodiumInView(true);
            }
          }
        });
      },
      { threshold: 0.15 }
    );

    const revealElements = document.querySelectorAll('.luxury-rv');
    revealElements.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
    };
  }, []);

  // 3D Tilt handler for cards
  useEffect(() => {
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isReduced) return;

    const handleMouseMove = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('.luxury-tilt') as HTMLElement | null;
      document.querySelectorAll<HTMLElement>('.luxury-tilt').forEach((el) => {
        if (el !== target && el.style.transform) {
          el.style.transform = '';
        }
      });
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;

      target.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 20}deg) rotateX(${(0.5 - y) * 20}deg) scale(1.04)`;
      target.style.setProperty('--mx', `${x * 100}%`);
      target.style.setProperty('--my', `${y * 100}%`);
    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // 3D Stage mouse tilt
  useEffect(() => {
    const stage = stageRef.current;
    const si = siRef.current;
    if (!stage || !si) return;

    const handleStageMove = (e: MouseEvent) => {
      const rect = stage.getBoundingClientRect();
      const rotY = ((e.clientX - rect.left) / rect.width - 0.5) * 70;
      si.style.transform = `rotateX(14deg) rotateY(${rotY}deg)`;
    };

    stage.addEventListener('mousemove', handleStageMove);
    return () => stage.removeEventListener('mousemove', handleStageMove);
  }, []);

  // Three.js Helper Functions
  const createMaterial = (
    color: number | string,
    metalness = 0,
    roughness = 0.3,
    extra: Record<string, any> = {}
  ) => {
    return new THREE.MeshStandardMaterial({
      color: typeof color === 'string' ? new THREE.Color(color) : color,
      metalness,
      roughness,
      ...extra,
    });
  };

  const createMesh = (
    geom: THREE.BufferGeometry,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0
  ) => {
    const mesh = new THREE.Mesh(geom, mat);
    mesh.position.set(x, y, z);
    return mesh;
  };

  const createTextTexture = (
    text: string,
    w: number,
    h: number,
    bg: string | null,
    fg: string,
    font: string
  ) => {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d');
    if (ctx) {
      if (bg) {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }
      ctx.fillStyle = fg;
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, w / 2, h / 2);
    }
    return new THREE.CanvasTexture(c);
  };

  // Rounded Box Extrude Geometry
  const rb = (w: number, h: number, d: number, r: number) => {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: d,
      bevelEnabled: true,
      bevelThickness: r * 0.4,
      bevelSize: r * 0.4,
      bevelSegments: 4,
      curveSegments: 10,
    });
    g.translate(0, 0, -d / 2);
    return g;
  };



  return (
    <div className="luxury-3d-root relative w-full text-[#14182b] overflow-x-hidden selection:bg-amber-500/20 selection:text-amber-900 pb-0">
      {/* LUXURY AMBIENT BACKGROUND */}
      <div
        className="fixed inset-0 pointer-events-none -z-10"
        style={{
          background: 'radial-gradient(ellipse at 20% 0%, #F0E9D8, #FBF8F1 60%)',
        }}
      />

      {/* =========================================================================
          SECTION 1: HERO & 3D CLOUD SCENE
          ========================================================================= */}
      <section id="overview" className="relative isolate w-full pt-8 sm:pt-14 pb-16 overflow-hidden">
        {/* Full window-fit vector circuit-line background layer (desktop/tablet only, hidden on mobile per design specs) */}
        <div className="hidden md:block">
          <CloudCircuitBackground />
        </div>

        <div className="max-w-[1180px] mx-auto px-5 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 items-center lg:min-h-[85vh]">
          {/* Left Hero Column */}
          <div className="space-y-4">
            {/* Partners Bar */}
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap text-xs font-bold text-slate-800">
              {/* GDG */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-0 sm:py-0 rounded-full sm:rounded-none bg-white/80 sm:bg-transparent border border-amber-300/50 sm:border-0 shadow-2xs sm:shadow-none shrink-0">
                <svg width="28" height="18" viewBox="0 0 38 22" className="shrink-0">
                  <path d="M10 3 2 11l8 8" stroke="#EA4335" strokeWidth="5" fill="none" strokeLinecap="round" />
                  <path d="m28 3 8 8-8 8" stroke="#34A853" strokeWidth="5" fill="none" strokeLinecap="round" />
                  <path d="m22 2-6 18" stroke="#FBBC04" strokeWidth="5" strokeLinecap="round" />
                </svg>
                <span className="whitespace-nowrap">GDG On Campus</span>
              </div>
              <i className="hidden sm:inline-block w-px h-4 bg-amber-400/40" />
              {/* Narayana */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-0 sm:py-0 rounded-full sm:rounded-none bg-white/80 sm:bg-transparent border border-amber-300/50 sm:border-0 shadow-2xs sm:shadow-none shrink-0">
                <svg width="18" height="22" viewBox="0 0 22 26" className="shrink-0">
                  <path d="M1 1h20v14c0 6-6 9-10 10C7 24 1 21 1 15z" fill="#1c3f94" />
                  <path d="M6 18V8l10 10V8" stroke="#fff" strokeWidth="2.4" fill="none" />
                </svg>
                <span className="whitespace-nowrap">Narayana Engineering College</span>
              </div>
              <i className="hidden sm:inline-block w-px h-4 bg-amber-400/40" />
              {/* Google Cloud */}
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 sm:px-0 sm:py-0 rounded-full sm:rounded-none bg-white/80 sm:bg-transparent border border-amber-300/50 sm:border-0 shadow-2xs sm:shadow-none shrink-0">
                <svg width="26" height="18" viewBox="0 0 34 22" className="shrink-0">
                  <circle cx="11" cy="13" r="7" fill="#EA4335" />
                  <circle cx="19" cy="9" r="8" fill="#4285F4" />
                  <circle cx="26" cy="14" r="6" fill="#34A853" />
                  <circle cx="16" cy="15" r="5" fill="#FBBC04" />
                </svg>
                <span className="whitespace-nowrap">Google Cloud</span>
              </div>
            </div>

            {/* Main Title with Dynamic Wave & Glow Animation */}
            <h1 className="luxury-serif font-black leading-[1.02] text-[clamp(34px,6.2vw,86px)] tracking-tight select-none">
              <small className="title-necn block text-[0.58em] tracking-tight text-[#1c3f94] mb-1">
                NECN
              </small>
              <div className="title-cloud-champions flex flex-wrap items-baseline gap-x-3 sm:gap-x-4">
                <span className="title-cloud-word text-[#4285F4] whitespace-nowrap">
                  Cloud
                </span>
                <span className="title-champions-word whitespace-nowrap inline-block">
                  <span className="text-[#EA4335]">Ch</span>
                  <span className="text-[#FBBC04]">am</span>
                  <span className="text-[#34A853]">pions</span>
                </span>
              </div>
            </h1>

            {/* Program Pill with Pure Rotating Border (Only Border Rotates) */}
            <div className="rotating-border-box inline-flex items-center max-w-full">
              {/* Spinning Conic Gradient (Border only) */}
              <div className="rotating-border-spin" aria-hidden="true" />

              {/* Static Content (Stays upright, covers center so only border spins) */}
              <div className="rotating-border-content px-3 min-[380px]:px-4 sm:px-5 py-1.5 sm:py-2 font-bold text-[10.5px] min-[380px]:text-xs sm:text-sm text-[#14182b] flex items-center justify-center gap-1 sm:gap-1.5 shadow-sm whitespace-nowrap select-none">
                <span className="whitespace-nowrap">Google Cloud Learn with</span>
                <span className="font-extrabold text-[#4285F4] whitespace-nowrap">Communities</span>
                <span className="font-extrabold text-[#14182b] whitespace-nowrap">2026</span>
              </div>
            </div>

            {/* Tagline Colored Badges */}
            <div className="flex gap-3 flex-wrap font-extrabold tracking-wide text-xs sm:text-sm pt-2">
              <span className="border-b-4 border-[#4285F4] pb-1">Learn.</span>
              <span className="border-b-4 border-[#EA4335] pb-1">Build.</span>
              <span className="border-b-4 border-[#FBBC04] pb-1">Earn.</span>
              <span className="border-b-4 border-[#34A853] pb-1">Achieve.</span>
            </div>

            {/* Script Text */}
            <div className="luxury-script text-2xl sm:text-3xl text-[#B8922D] font-bold">
              Same Labs. Bigger Opportunities!
            </div>

            {/* Official Campaign Closure Announcement & Community Celebratory Showcase */}
            <div className="pt-2 sm:pt-3 w-full max-w-lg">
              <DeadlineCountdown
                variant="card"
              />
            </div>

            {/* Dynamic Counter Stats */}
            <div className="flex gap-8 pt-2">
              <div>
                <b className="luxury-gold luxury-serif text-3xl sm:text-4xl block leading-tight font-black">
                  {counterValue}
                </b>
                <span className="text-[11px] text-slate-500 tracking-[0.15em] uppercase font-semibold">
                  Registered Champions
                </span>
              </div>
              <div>
                <b className="luxury-gold luxury-serif text-3xl sm:text-4xl block leading-tight font-black">
                  10
                </b>
                <span className="text-[11px] text-slate-500 tracking-[0.15em] uppercase font-semibold">
                  Course Curriculum
                </span>
              </div>
            </div>

            {/* Call to Action Buttons */}
            <div className="flex gap-3 flex-wrap pt-4">
              <a
                href="#leaderboard"
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-br from-[#B8922D] via-[#E6C36A] to-[#B8922D] text-[#1a1405] font-black text-xs sm:text-sm tracking-wide shadow-[0_12px_32px_rgba(184,146,45,0.4)] hover:-translate-y-1 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>🏆</span>
                <span>Explore Leaderboard</span>
              </a>
              <a
                href="#journey"
                className="px-6 py-3.5 rounded-2xl bg-white/70 backdrop-blur-md border border-amber-300/50 text-[#14182b] font-bold text-xs sm:text-sm shadow-sm hover:-translate-y-1 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Learning Path</span>
              </a>
              <a
                href="#awards"
                className="px-6 py-3.5 rounded-2xl bg-white/70 backdrop-blur-md border border-amber-300/50 text-[#14182b] font-bold text-xs sm:text-sm shadow-sm hover:-translate-y-1 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>🎁 Swag Rewards</span>
              </a>
            </div>
          </div>

          {/* Right Column: 3D Interactive WebGL Hero Canvas */}
          <div className="relative w-full h-[400px] sm:h-[500px] lg:h-[560px] flex items-center justify-center">
            <CloudChampionsScene className="w-full h-full" />
          </div>
        </div>
      </div>
    </section>

      {/* =========================================================================
          OFFICIAL COHORT BADGE REPORT (Exact 4-Card Milestone Grid)
          Matches user attached report: 241, 24, 256, 280
          ========================================================================= */}
      <section className="max-w-[1180px] mx-auto px-5 pt-8 pb-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {/* Card 1: 241 · 10 Badges */}
          <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl flex flex-col justify-between hover:border-emerald-500/50 hover:shadow-[0_8px_30px_rgba(34,197,94,0.12)] transition-all duration-300">
            <span className="text-4xl sm:text-5xl font-extrabold text-[#22c55e] tracking-tight block">
              {count10Badges}
            </span>
            <div className="mt-4">
              <h3 className="text-lg font-bold text-white tracking-tight">
                10 Badges
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-normal leading-snug">
                Students completed all 10 badges
              </p>
            </div>
          </div>

          {/* Card 2: 24 · 5 Badges */}
          <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl flex flex-col justify-between hover:border-emerald-500/50 hover:shadow-[0_8px_30px_rgba(34,197,94,0.12)] transition-all duration-300">
            <span className="text-4xl sm:text-5xl font-extrabold text-[#22c55e] tracking-tight block">
              {count5Badges}
            </span>
            <div className="mt-4">
              <h3 className="text-lg font-bold text-white tracking-tight">
                5 Badges
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-normal leading-snug">
                Students completed exactly 5 badges
              </p>
            </div>
          </div>

          {/* Card 3: 256 · Above 5 Badges */}
          <div className="p-6 rounded-2xl bg-[#0B0F19] border border-slate-800 shadow-xl flex flex-col justify-between hover:border-slate-700 hover:shadow-[0_8px_30px_rgba(255,255,255,0.06)] transition-all duration-300">
            <span className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight block">
              {countAbove5Badges}
            </span>
            <div className="mt-4">
              <h3 className="text-lg font-bold text-white tracking-tight">
                Above 5 Badges
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-normal leading-snug">
                Students with 6–10
              </p>
            </div>
          </div>

          {/* Card 4: 280 · 5–10 Badges */}
          <div className="p-6 rounded-2xl bg-[#0B0F19] border border-amber-500/40 shadow-xl flex flex-col justify-between hover:border-amber-400 hover:shadow-[0_8px_30px_rgba(245,158,11,0.15)] transition-all duration-300 relative overflow-hidden">
            <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-black uppercase tracking-wider border border-amber-400/30">
              Gold Tier
            </div>
            <span className="text-4xl sm:text-5xl font-extrabold text-white tracking-tight block">
              {count5To10Badges}
            </span>
            <div className="mt-4">
              <h3 className="text-lg font-bold text-white tracking-tight">
                5–10 Badges
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-normal leading-snug">
                Students with at least 5
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 2: 3D TILT CARDS (LEARN · EARN · BUILD)
          ========================================================================= */}
      <section className="max-w-[1180px] mx-auto px-5 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="luxury-tilt luxury-rv group cursor-default">
            <div className="w-14 h-14 rounded-full bg-[#4285F4] text-white flex items-center justify-center text-2xl mb-4 shadow-lg">
              ☁️
            </div>
            <h3 className="text-xl font-bold mb-1 text-slate-900">Learn</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              In-demand cloud skills through official hands-on labs and architecture solutions.
            </p>
          </div>

          <div className="luxury-tilt luxury-rv group cursor-default">
            <div className="w-14 h-14 rounded-full bg-[#FBBC04] text-slate-950 flex items-center justify-center text-2xl mb-4 shadow-lg">
              ✦
            </div>
            <h3 className="text-xl font-bold mb-1 text-slate-900">Earn</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Official Google credentials and verifiable skill badges for every milestone completed.
            </p>
          </div>

          <div className="luxury-tilt luxury-rv group cursor-default">
            <div className="w-14 h-14 rounded-full bg-[#34A853] text-white flex items-center justify-center text-2xl mb-4 shadow-lg">
              📊
            </div>
            <h3 className="text-xl font-bold mb-1 text-slate-900">Build</h3>
            <p className="text-slate-600 text-sm leading-relaxed">
              Empower your professional Google developer profile for top-tier industry opportunities.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 3: GOLD MILESTONE ACHIEVEMENT
          ========================================================================= */}
      <section id="leaderboard" className="max-w-[1180px] mx-auto px-5 py-16 text-center">
        {/* Automatic two-sided gold crackers behind a single medal. */}
        <div
          ref={stageRef}
          id="stage"
          onClick={undefined}
          className="gold-achievement-stage relative min-h-[440px] overflow-hidden luxury-rv"
        >
          {/* Crackers Canvas Background */}
          <canvas
            ref={crackersCanvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
          />

          <div ref={siRef} id="si" className="relative z-20 flex min-h-[440px] flex-col items-center justify-center">
            {/* Rank 2 (Silver) Champion Card */}
            <div
              onClick={(e) => {
                e.stopPropagation();
                champion2 && onNavigate('students', champion2.id);
              }}
              className="hidden"
              title={champion2 ? `Click to view verified profile of ${champion2.fullName}` : undefined}
            >
              <div className="relative mb-3 flex justify-center">
                <Avatar
                  name={champion2 ? champion2.fullName : 'Champion #2'}
                  rank={2}
                  size="lg"
                  className="shadow-xl ring-4 ring-slate-300/80 transform transition-transform group-hover:scale-105"
                />
              </div>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-mono font-black bg-slate-100 text-slate-800 mb-1 border border-slate-300/60">
                RANK #2
              </span>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                {champion2 ? champion2.fullName : 'Champion #2'}
              </h3>
              <div className="mt-2 text-xs font-mono font-bold text-slate-700 bg-slate-100/80 py-1 px-2.5 rounded-lg border border-slate-200">
                {champion2 ? `${champion2.points} pts · 10 Badges` : ''}
              </div>
            </div>

            {/* Centerpiece: The Grand Official Gold Medal Achievement Display */}
            <div
              onClick={undefined}
              className="gold-achievement-medal relative flex flex-col items-center justify-center transition-transform duration-500 group"
            >
              <h2 className="mb-3 text-xl font-black uppercase tracking-[0.16em] text-amber-700 sm:text-2xl">
                Gold Milestone Achieved
              </h2>
              <img src={goldMilestoneImage} alt="Gold milestone achievement medal" className="gold-achievement-medal-image" />
            </div>

            {/* Rank 1 & Rank 3 Champion Cards */}
            <div className="hidden">
              {/* Rank 1 (Gold with Crown) */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  champion1 && onNavigate('students', champion1.id);
                }}
                className="w-full p-4.5 rounded-2xl bg-gradient-to-b from-amber-50/90 to-yellow-50/90 backdrop-blur-md border border-amber-300/80 shadow-[6px_6px_18px_#E4D8BE,-6px_-6px_18px_#FFFDF5] hover:shadow-[8px_8px_24px_#DFD1B3,-8px_-8px_24px_#FFFDF5] hover:-translate-y-1 transition-all duration-300 cursor-pointer text-center group relative"
                title={champion1 ? `Click to view verified profile of ${champion1.fullName}` : undefined}
              >
                <div className="relative mb-2 flex justify-center">
                  <i className="absolute -top-7 text-2xl animate-bounce" aria-hidden="true">👑</i>
                  <Avatar
                    name={champion1 ? champion1.fullName : 'Champion #1'}
                    rank={1}
                    size="lg"
                    className="shadow-xl ring-4 ring-amber-400/90 transform transition-transform group-hover:scale-105"
                  />
                </div>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-mono font-black bg-amber-500/20 text-amber-900 mb-1 border border-amber-400/60">
                  RANK #1 · CHAMPION
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                  {champion1 ? champion1.fullName : 'Champion #1'}
                </h3>
                <div className="mt-1.5 text-xs font-mono font-bold text-amber-900 bg-amber-500/15 py-1 px-2 rounded-lg border border-amber-300/50">
                  {champion1 ? `${champion1.points} pts · 10 Badges` : ''}
                </div>
              </div>

              {/* Rank 3 (Bronze) */}
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  champion3 && onNavigate('students', champion3.id);
                }}
                className="w-full p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-amber-700/30 shadow-[6px_6px_18px_#E4D8BE,-6px_-6px_18px_#FFFDF5] hover:shadow-[8px_8px_24px_#DFD1B3,-8px_-8px_24px_#FFFDF5] hover:-translate-y-1 transition-all duration-300 cursor-pointer text-center group"
                title={champion3 ? `Click to view verified profile of ${champion3.fullName}` : undefined}
              >
                <div className="relative mb-2 flex justify-center">
                  <Avatar
                    name={champion3 ? champion3.fullName : 'Champion #3'}
                    rank={3}
                    size="md"
                    className="shadow-lg ring-4 ring-amber-700/60 transform transition-transform group-hover:scale-105"
                  />
                </div>
                <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-mono font-black bg-amber-700/15 text-amber-900 mb-1 border border-amber-700/30">
                  RANK #3
                </span>
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                  {champion3 ? champion3.fullName : 'Champion #3'}
                </h3>
                <div className="mt-1 text-[11px] font-mono font-bold text-slate-700 bg-slate-100/80 py-0.5 px-2 rounded-lg border border-slate-200">
                  {champion3 ? `${champion3.points} pts · 10 Badges` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Button to Full Table */}
        <div className="pt-10 flex flex-col items-center gap-3">
          <button
            onClick={() => onNavigate('leaderboard')}
            className="px-6 py-3 rounded-2xl bg-white/90 backdrop-blur-md border border-amber-400/60 shadow-[4px_4px_12px_#E4D8BE,-4px_-4px_12px_#FFFDF5] text-xs font-extrabold text-slate-800 hover:text-amber-700 hover:border-amber-500 transition-all active:scale-95 flex items-center gap-2 cursor-pointer"
          >
            <span>📊</span>
            <span>View Complete 438-Student Cohort Leaderboard</span>
          </button>
          <p className="text-xs text-slate-500">
            Live rankings verified with Google Cloud official records.
          </p>
        </div>
      </section>

      {/* =========================================================================
          COMMUNITY MILESTONE: 3D CHAPTER MILESTONE SHOWCASE (Bronze & Silver)
          Dedicated section in Overview (distinct and separate from Intro)
          ========================================================================= */}
      <BronzeMilestoneExperience
        initialTier="silver"
        onExploreLeaderboard={() => onNavigate('leaderboard')}
      />

      {/* =========================================================================
          SECTION 4: LEARNING PATH & 10-COURSE GRID
          ========================================================================= */}
      <section id="journey" className="max-w-[1180px] mx-auto px-5 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Note Card */}
          <div className="luxury-note luxury-rv">
            <h3 className="font-extrabold text-[#B8922D] tracking-widest text-xs uppercase mb-3">
              YOUR LEARNING PATH
            </h3>
            <ul className="space-y-2 m-0 p-0">
              <li className="list-none py-2 pl-9 relative font-bold border-b border-dashed border-amber-300/50">
                <span className="absolute left-0 top-1.5 w-6 h-6 rounded-md bg-[#34A853] text-white flex items-center justify-center text-xs">
                  ✓
                </span>
                Complete Labs
              </li>
              <li className="list-none py-2 pl-9 relative font-bold border-b border-dashed border-amber-300/50">
                <span className="absolute left-0 top-1.5 w-6 h-6 rounded-md bg-[#34A853] text-white flex items-center justify-center text-xs">
                  ✓
                </span>
                Earn Badges
              </li>
              <li className="list-none py-2 pl-9 relative font-bold border-b border-dashed border-amber-300/50">
                <span className="absolute left-0 top-1.5 w-6 h-6 rounded-md bg-[#34A853] text-white flex items-center justify-center text-xs">
                  ✓
                </span>
                Win Swags
              </li>
              <li className="list-none py-2 pl-9 relative font-bold border-b border-dashed border-amber-300/50">
                <span className="absolute left-0 top-1.5 w-6 h-6 rounded-md bg-[#34A853] text-white flex items-center justify-center text-xs">
                  ✓
                </span>
                Build Your Future
              </li>
              <li className="list-none py-2 pl-9 relative font-bold">
                <span className="absolute left-0 top-1.5 w-6 h-6 rounded-md bg-[#34A853] text-white flex items-center justify-center text-xs">
                  ✓
                </span>
                Be Future Ready!
              </li>
            </ul>
          </div>

          {/* 10-Course Journey */}
          <div>
            <h2 className="luxury-serif text-3xl sm:text-4xl font-black mb-2 text-left luxury-rv">
              <span className="luxury-gold">10-Course</span> Journey
            </h2>
            <p className="text-slate-600 text-sm mb-6 text-left luxury-rv">
              Ten structured steps from your first lab to production readiness. Hover a tile to tilt it in 3D.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {officialCourses.map((c, i) => (
                <div
                  key={c.id}
                  onClick={() => onNavigate('journey')}
                  className="luxury-tilt luxury-rv cursor-pointer p-3.5 text-center group hover:scale-105 transition-all"
                  style={{
                    borderColor: `${CSS_COLORS[i % 4]}55`,
                  }}
                >
                  <span
                    className="luxury-serif text-2xl font-black block"
                    style={{ color: CSS_COLORS[i % 4] }}
                  >
                    {c.courseNumber}
                  </span>
                  <p className="text-[11px] font-semibold text-slate-700 truncate mt-1">
                    {c.category}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          SECTION 5: REWARDS & 3D SWAG SHOWCASE (Interactive 3D Gift Box)
          ========================================================================= */}
      <SwagGiftExperience />

      {/* =========================================================================
          FOOTER (Built with passion. Powered by community. ☁️)
          Fits cleanly and concludes the page with zero dead space
          ========================================================================= */}
      <footer className="relative mt-2 pt-6 pb-28 sm:pb-8 px-4 sm:px-6 text-center border-t border-slate-300/40">
        <div className="max-w-3xl mx-auto">
          {/* Header & Subtitle */}
          <h3 className="text-base sm:text-lg font-bold text-[#14182b] tracking-tight">
            Built with passion. Powered by community. ☁️
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 font-normal">
            Celebrating innovation, learning &amp; achievements.
          </p>

          {/* Thin Divider */}
          <div className="my-4 border-t border-slate-300/60 max-w-xl mx-auto" />

          {/* Details & Attribution */}
          <div className="space-y-1 text-xs text-slate-600 font-medium leading-relaxed">
            <p>GDG on Campus NECN · Google Cloud Learn with Communities 2026</p>
            <p>Narayana Engineering College, Nellore</p>
            <p className="pt-1.5 text-slate-700 font-semibold flex items-center justify-center gap-1.5">
              <span>Crafted with</span>
              <span className="text-rose-500 text-sm">❤️</span>
              <span>by SHAIK SAMEER</span>
            </p>
            <p className="text-[11px] text-slate-400 pt-0.5 font-normal">
              © 2026 GDG OC NECN. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
};

