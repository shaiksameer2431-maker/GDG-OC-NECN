/**
 * neonArtEngine — lightweight animated neon background (replaces the 28 MB video).
 *
 * Why it is light:
 *  - All glow (shadowBlur) is baked ONCE into sprites; per-frame work is drawImage + thin strokes.
 *  - Single opaque canvas, DPR capped, auto-lowers quality if frames get slow.
 *  - Pauses when the tab is hidden; renders one still frame for prefers-reduced-motion.
 *
 * Layers (back → front):
 *  1. deep-space base glow   2. flow-field neon ribbons (react to caption theme)
 *  3. concentric neon-tube heart + racetrack loops   4. floating neon line-art doodles
 *  5. twinkle dust   6. centre scrim so the hollow neon text stays readable
 */

export type NeonTheme = 'pink' | 'cyan' | 'violet' | 'gold' | 'rainbow';

export interface NeonArtOptions {
  theme?: NeonTheme;
  reducedMotion?: boolean;
  maxDpr?: number;
  /** Inject a canvas factory (used for headless previews/tests). */
  createCanvas?: (w: number, h: number) => HTMLCanvasElement;
}

export interface NeonArtHandle {
  setTheme(theme: NeonTheme): void;
  resize(w: number, h: number, dpr?: number): void;
  renderFrame(dt: number): void;
  start(): void;
  stop(): void;
  destroy(): void;
}

type Ctx = CanvasRenderingContext2D;
interface Sprite { c: HTMLCanvasElement; w: number; h: number }
interface Ribbon { p: number[]; x: number; y: number; age: number; life: number; k: number; sp: number; wd: number }

const PI = Math.PI;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const wrapHue = (h: number) => ((h % 360) + 360) % 360;
const angDiff = (a: number, b: number) => ((b - a + 540) % 360) - 180;

const PALETTE: Record<NeonTheme, { hue: number; spread: number }> = {
  pink: { hue: 322, spread: 78 },
  cyan: { hue: 195, spread: 80 },
  violet: { hue: 268, spread: 80 },
  gold: { hue: 36, spread: 40 },
  rainbow: { hue: 0, spread: 200 },
};

/* ---------- shapes: trace a path inside the unit box (-1..1) ---------- */
const SHAPES: Record<string, (c: Ctx) => void> = {
  cloud: (c) => {
    c.beginPath(); c.moveTo(-0.62, 0.34);
    c.bezierCurveTo(-1.0, 0.34, -1.0, -0.14, -0.6, -0.14);
    c.bezierCurveTo(-0.62, -0.62, 0.02, -0.66, 0.1, -0.3);
    c.bezierCurveTo(0.32, -0.58, 0.8, -0.42, 0.68, -0.02);
    c.bezierCurveTo(1.04, -0.02, 1.04, 0.34, 0.62, 0.34); c.closePath();
  },
  code: (c) => {
    c.beginPath();
    c.moveTo(-0.38, -0.5); c.lineTo(-0.88, 0); c.lineTo(-0.38, 0.5);
    c.moveTo(0.38, -0.5); c.lineTo(0.88, 0); c.lineTo(0.38, 0.5);
    c.moveTo(0.14, -0.62); c.lineTo(-0.14, 0.62);
  },
  bolt: (c) => {
    c.beginPath(); c.moveTo(0.1, -0.95); c.lineTo(-0.5, 0.1); c.lineTo(-0.06, 0.1);
    c.lineTo(-0.2, 0.95); c.lineTo(0.5, -0.18); c.lineTo(0.06, -0.18); c.closePath();
  },
  spark: (c) => {
    c.beginPath(); c.moveTo(0, -1);
    c.quadraticCurveTo(0.09, -0.09, 1, 0); c.quadraticCurveTo(0.09, 0.09, 0, 1);
    c.quadraticCurveTo(-0.09, 0.09, -1, 0); c.quadraticCurveTo(-0.09, -0.09, 0, -1); c.closePath();
  },
  hex: (c) => {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * 60 - 90) * (PI / 180);
      i ? c.lineTo(Math.cos(a) * 0.9, Math.sin(a) * 0.9) : c.moveTo(Math.cos(a) * 0.9, Math.sin(a) * 0.9);
    }
    c.closePath();
    for (const d of [-30, 90, 210]) { c.moveTo(0, 0); c.lineTo(Math.cos(d * PI / 180) * 0.9, Math.sin(d * PI / 180) * 0.9); }
  },
  heart: (c) => {
    c.beginPath(); c.moveTo(0, 0.85);
    c.bezierCurveTo(-1.15, 0.1, -0.75, -0.85, 0, -0.35);
    c.bezierCurveTo(0.75, -0.85, 1.15, 0.1, 0, 0.85); c.closePath();
  },
};

interface DoodleSpec { s: keyof typeof SHAPES; x: number; y: number; size: number; col: string; rot: number }
const DOODLES: DoodleSpec[] = [
  { s: 'cloud', x: 0.36, y: 0.12, size: 0.085, col: '#35f2ff', rot: -0.08 },
  { s: 'code', x: 0.7, y: 0.1, size: 0.075, col: '#ff3fa4', rot: 0.06 },
  { s: 'bolt', x: 0.045, y: 0.76, size: 0.07, col: '#ffd24a', rot: -0.2 },
  { s: 'hex', x: 0.955, y: 0.32, size: 0.065, col: '#4f8dff', rot: 0.1 },
  { s: 'spark', x: 0.2, y: 0.9, size: 0.05, col: '#c18bff', rot: 0 },
  { s: 'heart', x: 0.44, y: 0.9, size: 0.06, col: '#ff3f7f', rot: 0.12 },
  { s: 'spark', x: 0.58, y: 0.07, size: 0.035, col: '#ffffff', rot: 0 },
];

/* ---------- sprite helpers (all glow is baked here, once) ---------- */
function makeSprite(mk: (w: number, h: number) => HTMLCanvasElement, w: number, h: number, dpr: number, draw: (c: Ctx) => void): Sprite {
  const c = mk(Math.max(1, Math.ceil(w * dpr)), Math.max(1, Math.ceil(h * dpr)));
  const ctx = c.getContext('2d') as Ctx;
  ctx.scale(dpr, dpr);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  draw(ctx);
  return { c, w, h };
}

/** Real neon-tube look: wide bloom → coloured tube → white-hot core. Uses the current path. */
function neonStroke(ctx: Ctx, color: string | CanvasGradient, glow: string, width: number) {
  ctx.save();
  ctx.shadowColor = glow; ctx.strokeStyle = color;
  ctx.globalAlpha = 0.55; ctx.lineWidth = width * 1.7; ctx.shadowBlur = width * 8; ctx.stroke();
  ctx.globalAlpha = 1; ctx.lineWidth = width; ctx.shadowBlur = width * 3; ctx.stroke();
  ctx.shadowBlur = 0; ctx.globalAlpha = 0.92; ctx.lineWidth = width * 0.42; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke();
  ctx.restore();
}

function heartSprite(mk: (w: number, h: number) => HTMLCanvasElement, S: number, dpr: number): Sprite {
  const W = S * 1.12;
  return makeSprite(mk, W, W, dpr, (ctx) => {
    const u = S / 1000;
    ctx.translate(W / 2, W / 2 + 25 * u);
    const g = ctx.createLinearGradient(-90 * u, -340 * u, 90 * u, 300 * u);   // cyan crown -> hot-pink tip
    g.addColorStop(0, '#2ff3ff'); g.addColorStop(0.3, '#3d7bff'); g.addColorStop(0.62, '#a24bff'); g.addColorStop(1, '#ff3d6e');
    const d = 170 * u, cy = -150 * u, seam = Math.SQRT2 * d - 12 * u;   // leg ends land on the centre axis
    for (const side of [-1, 1]) {
      for (const r of [190, 142, 94, 46]) {
        const rr = r * u;
        ctx.save();
        ctx.translate(side * d, cy); ctx.rotate(side * PI / 4);
        // outer leg is longer, inner leg shorter -> the closing cap is a vertical seam, so lobes never cross
        // outer leg = side*rr (long), inner leg = -side*rr (short); arc runs outer-top -> inner-top over the crown
        ctx.beginPath(); ctx.moveTo(side * rr, seam + rr); ctx.lineTo(side * rr, 0);
        ctx.arc(0, 0, rr, side < 0 ? PI : 0, side < 0 ? 0 : PI, side > 0);
        ctx.lineTo(-side * rr, seam - rr); ctx.closePath();
        ctx.restore();
        neonStroke(ctx, g, '#6f5cff', Math.max(2, 7 * u));
      }
    }
  });
}

function ringsSprite(mk: (w: number, h: number) => HTMLCanvasElement, S: number, dpr: number): Sprite {
  const W = S * 1.15;
  return makeSprite(mk, W, W, dpr, (ctx) => {
    ctx.translate(W / 2, W / 2);
    const g = ctx.createLinearGradient(-S / 2, -S / 3, S / 2, S / 3);
    g.addColorStop(0, '#2ff3ff'); g.addColorStop(0.5, '#7a5cff'); g.addColorStop(1, '#ff3fa4');
    for (let i = 0; i < 6; i++) {
      const f = 1 - i * 0.15, w = S * 0.95 * f, h = S * 0.46 * f, r = h / 2;
      ctx.save(); ctx.rotate(i * 0.075);
      ctx.beginPath();
      ctx.moveTo(-w / 2 + r, -h / 2); ctx.lineTo(w / 2 - r, -h / 2); ctx.arc(w / 2 - r, 0, r, -PI / 2, PI / 2);
      ctx.lineTo(-w / 2 + r, h / 2); ctx.arc(-w / 2 + r, 0, r, PI / 2, PI * 1.5); ctx.closePath();
      ctx.restore();
      neonStroke(ctx, g, '#5d7bff', Math.max(2, S * 0.007));
    }
  });
}

function doodleSprite(mk: (w: number, h: number) => HTMLCanvasElement, spec: DoodleSpec, r: number, dpr: number): Sprite {
  const W = r * 3;
  return makeSprite(mk, W, W, dpr, (ctx) => {
    ctx.save(); ctx.translate(W / 2, W / 2); ctx.scale(r, r); SHAPES[spec.s](ctx); ctx.restore();
    // path is already traced; stroke widths below stay in unscaled px
    neonStroke(ctx, spec.col, spec.col, Math.max(2.2, r * 0.07));
  });
}

/* ---------------------------------- engine ---------------------------------- */
export function createNeonArt(canvas: HTMLCanvasElement, opts: NeonArtOptions = {}): NeonArtHandle {
  const mk = opts.createCanvas ?? ((w: number, h: number) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  });
  const ctx = canvas.getContext('2d', { alpha: false }) as Ctx;
  const reduced = !!opts.reducedMotion;
  const maxDpr = opts.maxDpr ?? 1.5;

  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R0 = 0, U = 0;
  let time = 0, raf = 0, last = 0, running = false;
  let theme: NeonTheme = opts.theme ?? 'pink';
  let hue = PALETTE[theme].hue, spread = PALETTE[theme].spread;
  // A smaller trail field keeps the original hand-drawn neon graphics fluid.
  // The visible heart, orbit loops and clip art are retained in full.
  let quality = 0.78, accDt = 0, accN = 0, calm = 0;

  let bg: Sprite, overlay: Sprite, heart: Sprite, rings: Sprite;
  let doodles: { spec: DoodleSpec; sp: Sprite; ph: number; nextFlick: number; flickUntil: number }[] = [];
  let ribbons: Ribbon[] = [];
  let dust: { x: number; y: number; ph: number; s: number }[] = [];
  const BASE_RIBBONS = 26;

  const spawn = (rb?: Ribbon): Ribbon => {
    const a = rand(0, PI * 2), rho = R0 * rand(0.95, 1.55);
    const x = cx + Math.cos(a) * rho, y = cy + Math.sin(a) * rho;
    const o = rb ?? ({} as Ribbon);
    o.p = [x, y]; o.x = x; o.y = y; o.age = 0; o.life = rand(6.5, 11); o.k = Math.random();
    o.sp = rand(70, 125); o.wd = rand(1.5, 2.7);
    return o;
  };

  const flow = (x: number, y: number, t: number, out: number[]) => {
    const nx = x * 0.0032, ny = y * 0.0032;
    const a = Math.sin(nx * 1.9 + t * 0.21) * 1.7 + Math.cos(ny * 2.3 - t * 0.17) * 1.7 + Math.sin((nx + ny) * 1.4 + t * 0.29) * 1.2;
    let vx = Math.cos(a), vy = Math.sin(a);
    const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) || 1, rx = dx / r, ry = dy / r;
    vx += -ry * 0.9; vy += rx * 0.9;                              // swirl around centre
    const push = clamp((R0 * 1.35 - r) / R0, 0, 1) * 2.2 + 0.35;   // keep centre empty, drift outward
    vx += rx * push; vy += ry * push;
    const m = Math.hypot(vx, vy) || 1; out[0] = vx / m; out[1] = vy / m;
  };

  const buildSprites = () => {
    U = Math.min(W, H);
    R0 = U * 0.25; cx = W / 2; cy = H / 2;
    bg = makeSprite(mk, W, H, 0.5, (c) => {
      c.fillStyle = '#05020b'; c.fillRect(0, 0, W, H);
      const blob = (x: number, y: number, r: number, col: string) => {
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      };
      blob(W * 0.14, H * 0.18, Math.max(W, H) * 0.5, 'rgba(76,30,170,0.42)');
      blob(W * 0.9, H * 0.86, Math.max(W, H) * 0.55, 'rgba(190,20,100,0.36)');
      blob(W * 0.85, H * 0.12, Math.max(W, H) * 0.42, 'rgba(14,70,190,0.34)');
      blob(W * 0.2, H * 0.92, Math.max(W, H) * 0.38, 'rgba(0,150,170,0.18)');
    });
    overlay = makeSprite(mk, W, H, 0.5, (c) => {
      c.save(); c.translate(cx, cy); c.scale(1.45, 0.72);          // wide ellipse: matches wide neon text
      let g = c.createRadialGradient(0, 0, 0, 0, 0, Math.max(W, H) * 0.5);
      g.addColorStop(0, 'rgba(5,2,11,0.7)'); g.addColorStop(0.4, 'rgba(5,2,11,0.42)'); g.addColorStop(0.8, 'rgba(5,2,11,0)');
      c.fillStyle = g; c.fillRect(-W * 2, -H * 3, W * 4, H * 6); c.restore();
      g = c.createRadialGradient(cx, cy, Math.min(W, H) * 0.45, cx, cy, Math.hypot(W, H) * 0.55);
      g.addColorStop(0, 'rgba(3,1,8,0)'); g.addColorStop(1, 'rgba(3,1,8,0.55)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    });
    heart = heartSprite(mk, Math.max(160, U * 0.38), dpr);
    rings = ringsSprite(mk, Math.max(200, U * 0.52), dpr);
    doodles = DOODLES.map((spec, i) => ({
      spec, sp: doodleSprite(mk, spec, Math.max(14, spec.size * U), dpr), ph: i * 1.7,
      nextFlick: rand(2, 7), flickUntil: 0,
    }));
    dust = Array.from({ length: 26 }, () => ({ x: Math.random() * W, y: Math.random() * H, ph: rand(0, 6.3), s: rand(1, 2.2) }));
    ribbons = Array.from({ length: BASE_RIBBONS }, () => { const r = spawn(); r.age = rand(0, r.life * 0.7); return r; });
  };

  const traceSmooth = (p: number[], s: number, e: number) => {
    ctx.moveTo(p[s * 2], p[s * 2 + 1]);
    for (let i = s + 1; i < e; i++) {
      ctx.quadraticCurveTo(p[i * 2], p[i * 2 + 1], (p[i * 2] + p[i * 2 + 2]) / 2, (p[i * 2 + 1] + p[i * 2 + 3]) / 2);
    }
    ctx.lineTo(p[e * 2], p[e * 2 + 1]);
  };

  const v = [0, 0];
  const update = (dt: number) => {
    const count = Math.round(BASE_RIBBONS * quality);
    for (let i = 0; i < count; i++) {
      const rb = ribbons[i];
      rb.age += dt;
      flow(rb.x, rb.y, time, v);
      rb.x += v[0] * rb.sp * dt; rb.y += v[1] * rb.sp * dt;
      const n = rb.p.length;
      if (Math.hypot(rb.x - rb.p[n - 2], rb.y - rb.p[n - 1]) >= 5) {
        rb.p.push(rb.x, rb.y);
        if (rb.p.length > 140) rb.p.splice(0, 2);
      }
      if (rb.age > rb.life || rb.x < -200 || rb.x > W + 200 || rb.y < -200 || rb.y > H + 200) spawn(rb);
    }
  };

  const draw = () => {
    if (!bg) return; // resize() not called yet
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.drawImage(bg.c, 0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    // 2. flow-field ribbons
    const count = Math.round(BASE_RIBBONS * quality), halo = quality > 0.7;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 0; i < count; i++) {
      const rb = ribbons[i], n = rb.p.length / 2;
      if (n < 4) continue;
      const env = Math.min(1, rb.age / 1.2, (rb.life - rb.age) / 1.6);
      if (env <= 0) continue;
      const h0 = wrapHue(hue + (rb.k - 0.5) * spread), per = Math.ceil((n - 1) / 3);
      for (let ch = 0; ch < 3; ch++) {
        const s = ch * per, e = Math.min(n - 1, s + per + 1);
        if (e <= s) break;
        const a = env * (0.32 + 0.3 * ch), hh = Math.round(wrapHue(h0 + ch * spread * 0.18));
        ctx.beginPath(); traceSmooth(rb.p, s, e);
        if (halo) { ctx.lineWidth = rb.wd * 3.6; ctx.strokeStyle = `hsla(${hh},100%,58%,${(a * 0.26).toFixed(3)})`; ctx.stroke(); }
        ctx.lineWidth = rb.wd; ctx.strokeStyle = `hsla(${hh},100%,${62 + ch * 5}%,${a.toFixed(3)})`; ctx.stroke();
      }
    }

    // 3. big tube art: multi-layered neon heart with EVERY LINE drawing & shifting neon colors
    const heartX = Math.min(W * 0.84, W - heart.w * 0.48);
    const heartY = H * 0.72;

    if (!reduced) {
      // 4 Concentric Nested Heart Layers — Every single line actively draws and shifts neon colors
      const HEART_LAYERS = [
        { scaleMul: 1.00, speed: 0.36, phase: 0.00, hueOffset: 0 },   // Outer neon line (Magenta/Pink)
        { scaleMul: 0.76, speed: 0.42, phase: 0.25, hueOffset: 70 },  // Mid-outer neon line (Electric Cyan)
        { scaleMul: 0.54, speed: 0.48, phase: 0.50, hueOffset: 140 }, // Mid-inner neon line (Neon Violet)
        { scaleMul: 0.34, speed: 0.54, phase: 0.75, hueOffset: 210 }, // Core inner neon line (24K Gold)
      ];

      const heartS = heart.w * 0.32;
      const STEPS = 32;

      ctx.save();
      ctx.translate(heartX, heartY - heart.w * 0.04);

      for (let L = 0; L < HEART_LAYERS.length; L++) {
        const layer = HEART_LAYERS[L];
        const layerHue = Math.round((time * 50 + layer.hueOffset) % 360);
        const cycle = (time * layer.speed + layer.phase) % 1;
        const drawProgress = cycle < 0.82 ? cycle / 0.82 : 1.0;
        const maxTheta = drawProgress * Math.PI;
        const layerS = heartS * layer.scaleMul;
        const currentSteps = Math.max(2, Math.floor(STEPS * drawProgress));

        // 1. Base ambient neon contour glow for this line
        ctx.beginPath();
        for (const side of [-1, 1]) {
          for (let s = 0; s <= STEPS; s++) {
            const theta = (s / STEPS) * Math.PI;
            const x = side * layerS * Math.pow(Math.sin(theta), 3);
            const y = -layerS * (
              0.82 * Math.cos(theta) -
              0.32 * Math.cos(2 * theta) -
              0.12 * Math.cos(3 * theta) -
              0.06 * Math.cos(4 * theta)
            );
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
        }
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = `hsla(${layerHue}, 100%, 60%, 0.2)`;
        ctx.stroke();

        // 2. Active Animated Line-Drawing Stroke
        for (const pass of [1, 2]) {
          ctx.beginPath();
          if (pass === 1) {
            ctx.lineWidth = 3.6;
            ctx.strokeStyle = `hsla(${layerHue}, 100%, 65%, 0.85)`;
          } else {
            ctx.lineWidth = 1.4;
            ctx.strokeStyle = '#FFFFFF';
            ctx.globalAlpha = 0.95;
          }

          // Trace Left and Right lobes symmetrically from cleft to tip
          for (const side of [-1, 1]) {
            for (let s = 0; s <= currentSteps; s++) {
              const theta = (s / STEPS) * maxTheta;
              const x = side * layerS * Math.pow(Math.sin(theta), 3);
              const y = -layerS * (
                0.82 * Math.cos(theta) -
                0.32 * Math.cos(2 * theta) -
                0.12 * Math.cos(3 * theta) -
                0.06 * Math.cos(4 * theta)
              );
              if (s === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
          }
          ctx.stroke();
        }

        // 3. Glowing Stylus Flare Head actively tracing each line
        if (drawProgress < 0.98) {
          for (const side of [-1, 1]) {
            const hx = side * layerS * Math.pow(Math.sin(maxTheta), 3);
            const hy = -layerS * (
              0.82 * Math.cos(maxTheta) -
              0.32 * Math.cos(2 * maxTheta) -
              0.12 * Math.cos(3 * maxTheta) -
              0.06 * Math.cos(4 * maxTheta)
            );
            // Outer neon sparkle
            ctx.fillStyle = `hsla(${layerHue}, 100%, 75%, 0.9)`;
            ctx.beginPath();
            ctx.arc(hx, hy, 3.8, 0, Math.PI * 2);
            ctx.fill();
            // Crisp white center
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(hx, hy, 1.6, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      ctx.restore();
    }

    // Racetrack rings with flowing animated neon strokes & color shifting
    ctx.save();
    ctx.translate(W * 0.08, H * 0.16);
    ctx.rotate(time * 0.035);
    const ringBaseHue = (time * 48) % 360;
    const ringCount = 5;
    for (let i = 0; i < ringCount; i++) {
      const f = 1 - i * 0.16;
      const rw = Math.max(160, U * 0.46) * f;
      const rh = rw * 0.46;
      const rRad = rh / 2;
      const rHue = Math.round((ringBaseHue + i * 48) % 360);
      const strokeLen = (time * 70 + i * 35) % (rw * 2);

      ctx.save();
      ctx.rotate(i * 0.06);
      ctx.setLineDash([rw * 0.65, rw * 0.35]);
      ctx.lineDashOffset = -strokeLen;

      // Outer neon stroke
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = `hsla(${rHue}, 100%, 62%, 0.6)`;
      ctx.beginPath();
      ctx.moveTo(-rw / 2 + rRad, -rh / 2);
      ctx.lineTo(rw / 2 - rRad, -rh / 2);
      ctx.arc(rw / 2 - rRad, 0, rRad, -PI / 2, PI / 2);
      ctx.lineTo(-rw / 2 + rRad, rh / 2);
      ctx.arc(-rw / 2 + rRad, 0, rRad, PI / 2, PI * 1.5);
      ctx.closePath();
      ctx.stroke();

      // Sharp white inner wire
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.globalAlpha = 0.85;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();

    // 4. floating neon doodles with active neon color shifting & electric glow
    for (let i = 0; i < doodles.length; i++) {
      const d = doodles[i];
      const t = time + d.ph;
      let fl = 1;
      if (!reduced) {
        if (time > d.nextFlick) { d.flickUntil = time + 0.22; d.nextFlick = time + rand(3, 9); }
        if (time < d.flickUntil) fl = Math.sin(time * 95) > 0.15 ? 1 : 0.2;
      }
      const dHue = Math.round((time * 55 + i * 50) % 360);
      const r = Math.max(14, d.spec.size * U);

      ctx.save();
      ctx.translate(d.spec.x * W + Math.sin(t * 0.3) * 12, d.spec.y * H + Math.cos(t * 0.26) * 14);
      ctx.rotate(d.spec.rot + Math.sin(t * 0.22) * 0.12);

      // Real-time neon color shifting stroke
      ctx.scale(r, r);
      ctx.beginPath();
      SHAPES[d.spec.s](ctx);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Pass 1: Wide neon bloom
      ctx.lineWidth = 0.16;
      ctx.strokeStyle = `hsla(${dHue}, 100%, 65%, ${(0.75 * fl).toFixed(3)})`;
      ctx.stroke();

      // Pass 2: White-hot inner core
      ctx.lineWidth = 0.07;
      ctx.strokeStyle = '#FFFFFF';
      ctx.globalAlpha = 0.95;
      ctx.stroke();

      ctx.restore();
    }

    // 5. twinkle dust
    ctx.fillStyle = '#fff';
    for (const s of dust) { ctx.globalAlpha = 0.5 * Math.max(0, Math.sin(time * 1.4 + s.ph)); ctx.fillRect(s.x, s.y, s.s, s.s); }

    // 6. centre scrim + edge vignette
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.drawImage(overlay.c, 0, 0, W, H);
  };

  const renderFrame = (rawDt: number) => {
    const dt = clamp(rawDt, 0, 0.05);
    time += dt;
    const k = 1 - Math.exp(-dt * 2.2);
    const tgt = theme === 'rainbow' ? { hue: (time * 26) % 360, spread: PALETTE.rainbow.spread } : PALETTE[theme];
    hue = wrapHue(hue + angDiff(hue, tgt.hue) * k); spread = lerp(spread, tgt.spread, k);
    update(dt); draw();

    // adaptive quality: drop ribbons if the device struggles, recover slowly
    accDt += rawDt; accN++;
    if (accN >= 90) {
      const avg = accDt / accN; accDt = 0; accN = 0;
      if (avg > 0.024 && quality > 0.4) { quality = Math.max(0.4, quality - 0.2); calm = 0; }
      else if (avg < 0.0185 && quality < 1 && ++calm >= 4) { quality = Math.min(1, quality + 0.1); calm = 0; }
    }
  };

  const loop = (now: number) => {
    if (!running) return;
    renderFrame(last ? (now - last) / 1000 : 1 / 60); last = now;
    raf = requestAnimationFrame(loop);
  };
  const onVis = () => { if (document.hidden) { cancelAnimationFrame(raf); last = 0; } else if (running) raf = requestAnimationFrame(loop); };

  const stop = () => { running = false; cancelAnimationFrame(raf); last = 0; document.removeEventListener('visibilitychange', onVis); };

  return {
    setTheme(t) { theme = t; },
    resize(w, h, d) {
      W = Math.max(1, Math.round(w)); H = Math.max(1, Math.round(h));
      dpr = Math.min(d ?? (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1), maxDpr);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      buildSprites();
      if (reduced) { for (let i = 0; i < 240; i++) { time += 1 / 30; update(1 / 30); } draw(); }
    },
    renderFrame,
    start() {
      if (running) return; running = true;
      if (reduced) { draw(); return; }
      document.addEventListener('visibilitychange', onVis);
      raf = requestAnimationFrame(loop);
    },
    stop,
    destroy: stop,
  };
}
