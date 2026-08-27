/**
 * TARS Mini - Cosmic Canvas Background Animations
 * Provides procedural Hyperspace Warp, 5D Wormhole/Tesseract, Quantum Matrix, and Nebula flows.
 */

import React, { useEffect, useRef } from 'react';

// ==========================================
// 1. HYPERSPACE WARP CANVAS
// ==========================================
interface HyperspaceCanvasProps {
  speed?: number;
  intensity?: number;
  className?: string;
}

export const HyperspaceCanvas: React.FC<HyperspaceCanvasProps> = ({
  speed = 1.0,
  intensity = 1.0,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId: number;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const numStars = 450;
    const stars: Array<{
      x: number;
      y: number;
      z: number;
      pz: number;
      color: string;
    }> = [];

    const colors = ['#FFFFFF', '#FFE8D6', '#90E0EF', '#F27D26', '#FFD166'];

    for (let i = 0; i < numStars; i++) {
      stars.push({
        x: (Math.random() - 0.5) * width * 2,
        y: (Math.random() - 0.5) * height * 2,
        z: Math.random() * width,
        pz: Math.random() * width,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const render = () => {
      // Warp speed streak fade
      ctx.fillStyle = 'rgba(3, 3, 6, 0.28)';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const velocity = 18 * speed;

      for (let i = 0; i < numStars; i++) {
        const star = stars[i];
        star.pz = star.z;
        star.z -= velocity;

        if (star.z <= 10) {
          star.z = width;
          star.pz = width;
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
        }

        const k = 280 / star.z;
        const pk = 280 / star.pz;

        const sx = star.x * k + cx;
        const sy = star.y * k + cy;

        const px = star.x * pk + cx;
        const py = star.y * pk + cy;

        if (sx < 0 || sx >= width || sy < 0 || sy >= height) continue;

        const alpha = Math.min(1, (1 - star.z / width) * 1.5 * intensity);
        ctx.strokeStyle = star.color;
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.lineWidth = Math.min(3.5, (1 - star.z / width) * 4);

        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }
      ctx.globalAlpha = 1.0;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [speed, intensity]);

  return <canvas ref={canvasRef} className={`absolute inset-0 w-full h-full pointer-events-none ${className}`} />;
};

// ==========================================
// 2. 5D WORMHOLE / TESSERACT CANVAS
// ==========================================
interface WormholeCanvasProps {
  speed?: number;
  intensity?: number;
  className?: string;
}

export const WormholeCanvas: React.FC<WormholeCanvasProps> = ({
  speed = 1.0,
  intensity = 1.0,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId: number;
    let time = 0;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const render = () => {
      time += 0.012 * speed;
      ctx.fillStyle = 'rgba(4, 4, 8, 0.25)';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const rings = 22;

      ctx.save();
      ctx.translate(cx, cy);

      for (let r = 0; r < rings; r++) {
        const progress = ((r / rings) + (time * 0.2)) % 1;
        const radius = Math.pow(progress, 2.2) * Math.max(width, height) * 0.75;
        const alpha = Math.sin(progress * Math.PI) * 0.8 * intensity;

        if (radius < 5) continue;

        ctx.strokeStyle = r % 2 === 0 ? `rgba(242, 125, 38, ${alpha})` : `rgba(120, 200, 255, ${alpha * 0.6})`;
        ctx.lineWidth = Math.max(1, progress * 3);

        ctx.beginPath();
        const segments = 12;
        for (let s = 0; s <= segments; s++) {
          const angle = (s / segments) * Math.PI * 2 + (time * (r % 2 === 0 ? 0.3 : -0.3));
          const distortion = Math.sin(angle * 4 + time * 2) * (radius * 0.08);
          const currentRadius = radius + distortion;
          const x = Math.cos(angle) * currentRadius;
          const y = Math.sin(angle) * (currentRadius * 0.7); // Tilted perspective

          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }

      // Gravitational warp rays
      const rays = 16;
      for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * Math.PI * 2 + time * 0.1;
        const outerR = Math.max(width, height) * 0.8;
        ctx.strokeStyle = `rgba(242, 125, 38, ${0.15 * intensity})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(angle) * outerR, Math.sin(angle) * outerR * 0.7);
        ctx.stroke();
      }

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [speed, intensity]);

  return <canvas ref={canvasRef} className={`absolute inset-0 w-full h-full pointer-events-none ${className}`} />;
};

// ==========================================
// 3. QUANTUM SPACE MATRIX CANVAS
// ==========================================
interface SpaceMatrixCanvasProps {
  speed?: number;
  intensity?: number;
  className?: string;
}

export const SpaceMatrixCanvas: React.FC<SpaceMatrixCanvasProps> = ({
  speed = 1.0,
  intensity = 1.0,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let animId: number;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const fontSize = 13;
    const columns = Math.floor(width / fontSize);
    const drops: number[] = Array(columns).fill(1);

    const chars = '0123456789TARSCOOPERENDURANCEGARGANTUAXYZΩΨΔΦ∑√∫≈≠≤≥';

    const render = () => {
      ctx.fillStyle = 'rgba(4, 5, 8, 0.18)';
      ctx.fillRect(0, 0, width, height);

      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        // Head of stream is bright amber/white, tail is deep orange
        ctx.fillStyle = drops[i] % 12 === 0 ? '#FFFFFF' : '#F27D26';
        ctx.globalAlpha = (0.35 + Math.random() * 0.4) * intensity;
        ctx.fillText(text, x, y);

        if (y > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i] += 1 * speed;
      }
      ctx.globalAlpha = 1.0;

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
    };
  }, [speed, intensity]);

  return <canvas ref={canvasRef} className={`absolute inset-0 w-full h-full pointer-events-none ${className}`} />;
};
