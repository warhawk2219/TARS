/**
 * TARS Mini - Procedural Gargantua Black Hole Simulation Canvas
 * Renders an Interstellar-accurate relativistic black hole with gravitational lensing,
 * warped dual-arc accretion disk, photon ring, Doppler beaming asymmetry, and orbiting plasma particles.
 */

import React, { useEffect, useRef } from 'react';

interface BlackHoleCanvasProps {
  speedMultiplier?: number;
  intensity?: number;
  interactive?: boolean;
  className?: string;
}

interface Particle {
  radius: number; // Distance from center
  angle: number; // Current orbital angle
  angularSpeed: number; // Orbital velocity
  size: number;
  color: string;
  opacity: number;
  life: number;
  maxLife: number;
  zOffset: number; // Vertical wobble in accretion disc
}

export const BlackHoleCanvas: React.FC<BlackHoleCanvasProps> = ({
  speedMultiplier = 1.0,
  intensity = 1.0,
  interactive = true,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; targetX: number; targetY: number }>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    // Initial mouse center
    mouseRef.current.x = width / 2;
    mouseRef.current.y = height / 2;
    mouseRef.current.targetX = width / 2;
    mouseRef.current.targetY = height / 2;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const handleMouseMove = (e: MouseEvent) => {
      if (!interactive) return;
      mouseRef.current.targetX = e.clientX;
      mouseRef.current.targetY = e.clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Generate static background stars with brightness and color
    const starCount = 320;
    const stars: Array<{ x: number; y: number; size: number; baseAlpha: number; twinkleSpeed: number; color: string }> = [];
    const starColors = ['#FFFFFF', '#FFE8D6', '#D8E2DC', '#FFD166', '#90E0EF'];
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 1.6 + 0.4,
        baseAlpha: Math.random() * 0.7 + 0.3,
        twinkleSpeed: Math.random() * 2 + 1,
        color: starColors[Math.floor(Math.random() * starColors.length)],
      });
    }

    // Accretion disk particles
    const particleCount = 180;
    const particles: Particle[] = [];

    const createParticle = (initialRandom = false): Particle => {
      const minR = 90;
      const maxR = 340;
      const radius = initialRandom
        ? minR + Math.random() * (maxR - minR)
        : maxR - Math.random() * 20;

      // Relativistic Keplerian orbital speed: faster closer to event horizon
      const speedBase = 1.6 / Math.sqrt(radius / 100);

      const colorPalette = [
        '#FFE599', // Brilliant hot yellow-white
        '#F27D26', // Signature TARS / Gargantua amber
        '#FF9F45', // Bright accretion flare
        '#D94B18', // Deep red-shifted plasma
        '#FFFFFF', // Core photon discharge
      ];

      return {
        radius,
        angle: Math.random() * Math.PI * 2,
        angularSpeed: speedBase * (0.008 + Math.random() * 0.004),
        size: Math.random() * 2.2 + 0.8,
        color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
        opacity: Math.random() * 0.6 + 0.4,
        life: initialRandom ? Math.random() * 200 : 0,
        maxLife: 200 + Math.random() * 200,
        zOffset: (Math.random() - 0.5) * 8,
      };
    };

    for (let i = 0; i < particleCount; i++) {
      particles.push(createParticle(true));
    }

    let globalRotation = 0;
    let time = 0;

    const render = () => {
      time += 0.016 * speedMultiplier;
      globalRotation += 0.003 * speedMultiplier;

      // Smooth mouse follow parallax for black hole center
      const m = mouseRef.current;
      m.x += (m.targetX - m.x) * 0.03;
      m.y += (m.targetY - m.y) * 0.03;

      // Base Black Hole center with subtle cosmic floating motion
      const floatX = Math.sin(time * 0.4) * 8;
      const floatY = Math.cos(time * 0.3) * 6;
      const bhX = width * 0.5 + (m.x - width / 2) * 0.04 + floatX;
      const bhY = height * 0.48 + (m.y - height / 2) * 0.04 + floatY;

      // Black Hole Physical Dimensions
      const horizonRadius = Math.min(width, height) * 0.11; // Shadow radius (~85-110px)
      const diskRadiusX = horizonRadius * 3.4;
      const diskRadiusY = horizonRadius * 0.72; // Inclined accretion disk tilt
      const lensedRadiusY = horizonRadius * 2.1; // Top/bottom gravitationally lensed arc

      // Clear Canvas with Deep Cosmic Void
      ctx.fillStyle = '#030305';
      ctx.fillRect(0, 0, width, height);

      // Deep ambient cosmic dust nebula glow in background
      const nebulaGrad = ctx.createRadialGradient(bhX, bhY, horizonRadius * 0.5, bhX, bhY, width * 0.8);
      nebulaGrad.addColorStop(0, `rgba(242, 125, 38, ${0.15 * intensity})`);
      nebulaGrad.addColorStop(0.3, `rgba(180, 70, 20, ${0.08 * intensity})`);
      nebulaGrad.addColorStop(0.6, `rgba(15, 18, 30, ${0.4 * intensity})`);
      nebulaGrad.addColorStop(1, 'rgba(3, 3, 5, 0.95)');
      ctx.fillStyle = nebulaGrad;
      ctx.fillRect(0, 0, width, height);

      // 1. Draw Starfield with Gravitational Lensing Distortion
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        let sx = star.x;
        let sy = star.y;

        // Gravitational lensing calculation around event horizon
        const dx = sx - bhX;
        const dy = sy - bhY;
        const dist = Math.hypot(dx, dy);

        // Einstein deflection ring effect
        if (dist < horizonRadius * 2.8 && dist > horizonRadius) {
          const deflection = (horizonRadius * horizonRadius * 0.9) / dist;
          const angle = Math.atan2(dy, dx);
          sx = bhX + Math.cos(angle) * (dist + deflection);
          sy = bhY + Math.sin(angle) * (dist + deflection);
        } else if (dist <= horizonRadius) {
          // Inside event horizon shadow - star light is swallowed
          continue;
        }

        const twinkle = Math.sin(time * star.twinkleSpeed + i) * 0.25 + 0.75;
        ctx.fillStyle = star.color;
        ctx.globalAlpha = star.baseAlpha * twinkle;
        ctx.beginPath();
        ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;

      // 2. Gravitationally Lensed Back Arc (Top & Bottom warped accretion disc halo)
      // Top lensed arc
      ctx.save();
      ctx.translate(bhX, bhY);

      // Back top halo arc
      const topArcGrad = ctx.createRadialGradient(0, -horizonRadius * 0.2, horizonRadius * 0.9, 0, 0, diskRadiusX * 0.95);
      topArcGrad.addColorStop(0, 'rgba(0,0,0,0)');
      topArcGrad.addColorStop(0.25, `rgba(255, 220, 150, ${0.9 * intensity})`);
      topArcGrad.addColorStop(0.45, `rgba(242, 125, 38, ${0.75 * intensity})`);
      topArcGrad.addColorStop(0.7, `rgba(180, 50, 10, ${0.35 * intensity})`);
      topArcGrad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.beginPath();
      ctx.ellipse(0, 0, diskRadiusX * 0.88, lensedRadiusY, 0, Math.PI, 0, false); // Upper half ellipse
      ctx.lineWidth = horizonRadius * 0.85;
      ctx.strokeStyle = topArcGrad;
      ctx.stroke();

      // Back bottom halo arc (bent under the shadow)
      const bottomArcGrad = ctx.createRadialGradient(0, horizonRadius * 0.2, horizonRadius * 0.9, 0, 0, diskRadiusX * 0.85);
      bottomArcGrad.addColorStop(0, 'rgba(0,0,0,0)');
      bottomArcGrad.addColorStop(0.25, `rgba(255, 200, 120, ${0.5 * intensity})`);
      bottomArcGrad.addColorStop(0.5, `rgba(200, 80, 20, ${0.3 * intensity})`);
      bottomArcGrad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.beginPath();
      ctx.ellipse(0, 0, diskRadiusX * 0.78, lensedRadiusY * 0.85, 0, 0, Math.PI, false); // Lower half ellipse
      ctx.lineWidth = horizonRadius * 0.55;
      ctx.strokeStyle = bottomArcGrad;
      ctx.stroke();

      ctx.restore();

      // 3. Relativistic Accretion Disk (Equatorial Plane)
      ctx.save();
      ctx.translate(bhX, bhY);
      ctx.rotate(-0.06); // Slight cinematic tilt

      // Doppler Beaming Asymmetry Gradient (Left side moving towards observer is brighter and hotter)
      const diskGrad = ctx.createRadialGradient(0, 0, horizonRadius * 0.95, 0, 0, diskRadiusX);
      diskGrad.addColorStop(0, 'rgba(0,0,0,0)');
      diskGrad.addColorStop(0.05, `rgba(255, 245, 220, ${0.95 * intensity})`);
      diskGrad.addColorStop(0.2, `rgba(242, 125, 38, ${0.9 * intensity})`);
      diskGrad.addColorStop(0.5, `rgba(217, 75, 24, ${0.65 * intensity})`);
      diskGrad.addColorStop(0.8, `rgba(138, 46, 11, ${0.25 * intensity})`);
      diskGrad.addColorStop(1, 'rgba(0,0,0,0)');

      // Draw primary disk
      ctx.beginPath();
      ctx.ellipse(0, 0, diskRadiusX, diskRadiusY, 0, 0, Math.PI * 2);
      ctx.fillStyle = diskGrad;
      ctx.fill();

      // Left-side Doppler Hotspot (Relativistic Beaming)
      const dopplerGrad = ctx.createRadialGradient(-diskRadiusX * 0.45, 0, 10, -diskRadiusX * 0.45, 0, diskRadiusX * 0.6);
      dopplerGrad.addColorStop(0, `rgba(255, 255, 255, ${0.85 * intensity})`);
      dopplerGrad.addColorStop(0.3, `rgba(255, 210, 140, ${0.65 * intensity})`);
      dopplerGrad.addColorStop(0.7, `rgba(242, 125, 38, ${0.3 * intensity})`);
      dopplerGrad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.beginPath();
      ctx.ellipse(-diskRadiusX * 0.45, 0, diskRadiusX * 0.55, diskRadiusY * 1.15, 0, 0, Math.PI * 2);
      ctx.fillStyle = dopplerGrad;
      ctx.fill();

      ctx.restore();

      // 4. Orbiting Plasma Particles & Filament Streaks
      ctx.save();
      ctx.translate(bhX, bhY);
      ctx.rotate(-0.06);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.angle += p.angularSpeed * speedMultiplier;
        p.radius -= 0.12 * speedMultiplier; // Spiral inward toward event horizon
        p.life += 1;

        // Reset if sucked into event horizon or life expired
        if (p.radius < horizonRadius * 0.95 || p.life > p.maxLife) {
          particles[i] = createParticle(false);
          continue;
        }

        // 3D projected elliptical position
        const px = Math.cos(p.angle) * p.radius * 1.05;
        const py = Math.sin(p.angle) * (p.radius * (diskRadiusY / diskRadiusX)) + p.zOffset;

        // Doppler brightening on left side (negative x)
        const isApproaching = px < 0;
        const dopplerMultiplier = isApproaching ? 1.6 : 0.6;
        const alpha = Math.min(1, p.opacity * (1 - p.life / p.maxLife) * dopplerMultiplier * intensity);

        ctx.fillStyle = p.color;
        ctx.globalAlpha = Math.max(0, alpha);

        // Draw particle with trail
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();

        // High-velocity motion streak near event horizon
        if (p.radius < horizonRadius * 1.6) {
          const trailLength = (horizonRadius * 1.8 - p.radius) * 0.35;
          const trailAngle = p.angle - 0.15;
          const tx = Math.cos(trailAngle) * p.radius * 1.05;
          const ty = Math.sin(trailAngle) * (p.radius * (diskRadiusY / diskRadiusX)) + p.zOffset;

          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(tx, ty);
          ctx.lineWidth = p.size * 0.8;
          ctx.strokeStyle = p.color;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1.0;
      ctx.restore();

      // 5. Central Event Horizon (Pitch Black Singularity Void & Sharp Photon Ring)
      ctx.save();
      ctx.translate(bhX, bhY);

      // Super-bright Razor-thin Photon Sphere Ring
      ctx.beginPath();
      ctx.arc(0, 0, horizonRadius * 1.02, 0, Math.PI * 2);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = `rgba(255, 235, 180, ${0.95 * intensity})`;
      ctx.shadowColor = '#F27D26';
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Event Horizon Shadow (Absolute Black Void)
      ctx.beginPath();
      ctx.arc(0, 0, horizonRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#000000';
      ctx.fill();

      // Inner shadow edge gradient for true gravitational absorption
      const shadowEdge = ctx.createRadialGradient(0, 0, horizonRadius * 0.7, 0, 0, horizonRadius);
      shadowEdge.addColorStop(0, '#000000');
      shadowEdge.addColorStop(0.9, '#000000');
      shadowEdge.addColorStop(1, 'rgba(15, 8, 4, 0.4)');
      ctx.fillStyle = shadowEdge;
      ctx.fill();

      ctx.restore();

      // 6. Front Pass of Accretion Disk (crosses in front of bottom half of shadow)
      ctx.save();
      ctx.translate(bhX, bhY);
      ctx.rotate(-0.06);

      // Only draw the foreground half of the disk (y > 0)
      ctx.beginPath();
      ctx.rect(-diskRadiusX * 1.2, 0, diskRadiusX * 2.4, diskRadiusY * 1.8);
      ctx.clip();

      const frontDiskGrad = ctx.createRadialGradient(0, 0, horizonRadius * 0.95, 0, 0, diskRadiusX);
      frontDiskGrad.addColorStop(0, 'rgba(0,0,0,0)');
      frontDiskGrad.addColorStop(0.08, `rgba(255, 240, 200, ${0.95 * intensity})`);
      frontDiskGrad.addColorStop(0.25, `rgba(242, 125, 38, ${0.85 * intensity})`);
      frontDiskGrad.addColorStop(0.6, `rgba(200, 60, 15, ${0.45 * intensity})`);
      frontDiskGrad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.beginPath();
      ctx.ellipse(0, 0, diskRadiusX, diskRadiusY, 0, 0, Math.PI * 2);
      ctx.fillStyle = frontDiskGrad;
      ctx.fill();

      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [speedMultiplier, intensity, interactive]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
      style={{ zIndex: 0 }}
    />
  );
};
