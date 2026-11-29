import React, { useEffect, useRef } from 'react';
import { createNeonArt } from './neonArtEngine';
import type { NeonArtHandle, NeonTheme } from './neonArtEngine';
import './NeonArtBackground.css';

interface NeonArtBackgroundProps {
  /** Caption colour theme — ribbons smoothly shift to match the neon text. */
  theme: NeonTheme;
}

export const NeonArtBackground: React.FC<NeonArtBackgroundProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<NeonArtHandle | null>(null);
  const themeRef = useRef<NeonTheme>(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    // The original line-art scene is deliberately rendered at a restrained DPR.
    // This preserves its heart, orbit and clip-art motion on modest devices.
    const engine = createNeonArt(canvas, { theme: themeRef.current, reducedMotion: reduced, maxDpr: 1 });
    engineRef.current = engine;
    engine.resize(window.innerWidth, window.innerHeight);
    engine.start();

    let t: number | undefined;
    const onResize = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => engine.resize(window.innerWidth, window.innerHeight), 150);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', onResize);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setTheme(theme);
  }, [theme]);

  return <canvas ref={canvasRef} className="bmi-neon-art" aria-hidden="true" />;
};

export default NeonArtBackground;
