/**
 * TARS Mini - Visual Robot Renderer
 * High-fidelity, GPU-accelerated rendering of the 4-module monolithic TARS robotic body.
 */

import React from 'react';
import { RobotPose, TarsState } from '../types/tars';

interface TarsRendererProps {
  pose: RobotPose;
  x: number;
  y: number;
  scale: number;
  state: TarsState;
  onClick: (e: React.MouseEvent) => void;
  onDoubleClick: (e: React.MouseEvent) => void;
  onContextMenu: (e: React.MouseEvent) => void;
}

export const TarsRenderer: React.FC<TarsRendererProps> = ({
  pose,
  x,
  y,
  scale,
  state,
  onClick,
  onDoubleClick,
  onContextMenu,
}) => {
  // Base dimensions of the standard monolithic TARS
  // Height: ~120px, Width: ~84px total (4 pillars each ~20px wide + 1px micro-gaps)
  const baseWidth = 84;
  const baseHeight = 126;
  const pillarWidth = 19.5;
  const pillarGap = 1.5;

  const facingMultiplier = pose.facing === 'left' ? -1 : 1;

  // Status LED glow colors matching Sophisticated Dark palette
  const getLedGlowColor = (color: string, intensity: number) => {
    switch (color) {
      case 'amber':
        return `rgba(242, 125, 38, ${intensity})`;
      case 'red':
        return `rgba(239, 68, 68, ${intensity})`;
      case 'green':
        return `rgba(34, 197, 94, ${intensity})`;
      case 'white':
        return `rgba(255, 255, 255, ${intensity})`;
      case 'cyan':
      default:
        // Default aerospace telemetry orange
        return `rgba(242, 125, 38, ${intensity})`;
    }
  };

  return (
    <div
      id="tars-robot-entity"
      className="absolute select-none cursor-pointer group"
      style={{
        transform: `translate3d(${x - (baseWidth * scale) / 2}px, ${y - (baseHeight * scale)}px, 0)`,
        width: `${baseWidth * scale}px`,
        height: `${baseHeight * scale}px`,
        zIndex: 40,
        pointerEvents: state === TarsState.HIDDEN ? 'none' : 'auto',
        opacity: state === TarsState.HIDDEN ? 0 : 1,
        transition: 'opacity 0.25s ease',
      }}
      onClick={onClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
    >
      {/* Ground Contact Shadow */}
      <div
        id="tars-ground-shadow"
        className="absolute bottom-0 left-1/2 -translate-x-1/2 pointer-events-none"
        style={{
          width: `${baseWidth * 1.15 * scale * pose.groundShadowScale}px`,
          height: `${14 * scale * pose.groundShadowScale}px`,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.75) 0%, rgba(0, 0, 0, 0) 70%)',
          opacity: pose.groundShadowOpacity,
          transform: `translate(-50%, ${pose.bodyElevation * scale * 0.4}px)`,
          transition: 'transform 0.08s ease, opacity 0.1s ease',
        }}
      />

      {/* Main Articulated Robot Container */}
      <div
        className="relative w-full h-full"
        style={{
          transform: `
            translate3d(0, ${-pose.bodyElevation * scale}px, 0)
            rotate(${pose.bodyTilt}deg)
            scaleX(${facingMultiplier})
          `,
          transformOrigin: '50% 90%',
          transition: 'transform 0.05s linear',
        }}
      >
        {/* 4 Articulated Pillars (0, 1, 2, 3) */}
        <div className="flex justify-between items-end w-full h-full relative">
          {pose.modules.map((modulePose, idx) => {
            const isCenterModule = idx === 1 || idx === 2;
            const ledColor = getLedGlowColor(modulePose.statusColor, modulePose.statusIntensity);

            return (
              <div
                key={idx}
                id={`tars-module-${idx}`}
                className="relative h-full flex flex-col justify-between overflow-hidden"
                style={{
                  width: `${pillarWidth * scale}px`,
                  transform: `
                    translate3d(${modulePose.offsetX * scale}px, ${modulePose.offsetY * scale}px, 0)
                    rotate(${modulePose.rotation}deg)
                  `,
                  transformOrigin: `${modulePose.pivotX}% ${modulePose.pivotY}%`,
                  // Dark matte metal styling matching Sophisticated Dark
                  background: 'linear-gradient(145deg, #1f1f1f 0%, #171717 40%, #101010 85%, #080808 100%)',
                  borderRadius: `${2 * scale}px`,
                  boxShadow: `
                    inset 1px 1px 1px rgba(255, 255, 255, 0.08),
                    inset -1px -1px 2px rgba(0, 0, 0, 0.9),
                    0 6px 16px rgba(0, 0, 0, 0.7)
                  `,
                  border: '1px solid #222222',
                }}
              >
                {/* Metallic chamfer highlight top */}
                <div
                  className="w-full h-1 bg-gradient-to-r from-neutral-600 via-neutral-400 to-neutral-700 opacity-40"
                  style={{ height: `${2 * scale}px` }}
                />

                {/* Micro-etched panel lines & spacecraft textures */}
                <div className="flex-1 px-1 py-1.5 flex flex-col justify-between relative">
                  {/* Top telemetry identifier */}
                  <div className="flex justify-between items-center opacity-40">
                    <span
                      className="font-mono text-[7px] text-neutral-400 tracking-tighter leading-none"
                      style={{ fontSize: `${Math.max(6, 7 * scale)}px` }}
                    >
                      {idx === 0 ? 'T-01' : idx === 1 ? 'A-02' : idx === 2 ? 'R-03' : 'S-04'}
                    </span>
                    <div
                      className="w-1 h-1 rounded-full bg-neutral-600"
                      style={{ width: `${2 * scale}px`, height: `${2 * scale}px` }}
                    />
                  </div>

                  {/* Horizontal modular joint seams */}
                  <div className="w-full my-auto space-y-2">
                    <div
                      className="w-full border-t border-neutral-900 border-b border-neutral-700/30"
                      style={{ height: `${1 * scale}px` }}
                    />

                    {/* Sensor aperture / Status LED on center columns */}
                    {isCenterModule && (
                      <div className="flex flex-col items-center gap-1 my-1">
                        <div
                          className="w-full rounded-sm transition-all duration-100"
                          style={{
                            height: `${3 * scale}px`,
                            backgroundColor: ledColor,
                            boxShadow: `0 0 ${8 * modulePose.statusIntensity}px ${ledColor}`,
                          }}
                        />
                        {/* Braille-style status indicator dots */}
                        <div className="grid grid-cols-2 gap-0.5 opacity-60">
                          <div className="w-0.5 h-0.5 rounded-full bg-neutral-400" />
                          <div
                            className="w-0.5 h-0.5 rounded-full"
                            style={{ backgroundColor: ledColor }}
                          />
                          <div
                            className="w-0.5 h-0.5 rounded-full"
                            style={{ backgroundColor: ledColor }}
                          />
                          <div className="w-0.5 h-0.5 rounded-full bg-neutral-500" />
                        </div>
                      </div>
                    )}

                    <div
                      className="w-full border-t border-neutral-900 border-b border-neutral-700/30"
                      style={{ height: `${1 * scale}px` }}
                    />
                  </div>

                  {/* Lower industrial marking */}
                  <div className="flex flex-col items-center gap-0.5 opacity-30">
                    <div className="w-2/3 h-px bg-neutral-500" />
                    <span
                      className="font-mono text-[5px] text-neutral-400 tracking-widest uppercase"
                      style={{ fontSize: `${Math.max(5, 5 * scale)}px` }}
                    >
                      {idx % 2 === 0 ? 'LOCK' : 'HYDR'}
                    </span>
                  </div>
                </div>

                {/* Base reinforced rubberized joint pad */}
                <div
                  className="w-full bg-neutral-950 border-t border-neutral-800"
                  style={{ height: `${4 * scale}px` }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
