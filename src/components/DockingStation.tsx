/**
 * TARS Mini - Docking Station
 * Futuristic magnetic induction recharge & standby dock.
 */

import React from 'react';
import { Vector2D } from '../types/tars';

interface DockingStationProps {
  position: Vector2D;
  scale: number;
  isDocked: boolean;
  onDockClick: () => void;
}

export const DockingStation: React.FC<DockingStationProps> = ({
  position,
  scale,
  isDocked,
  onDockClick,
}) => {
  const dockWidth = 100 * scale;
  const dockHeight = 22 * scale;

  return (
    <div
      id="tars-docking-station"
      className="absolute cursor-pointer select-none group"
      style={{
        left: `${position.x - dockWidth / 2}px`,
        top: `${position.y - dockHeight / 2}px`,
        width: `${dockWidth}px`,
        height: `${dockHeight}px`,
        zIndex: 20,
      }}
      onClick={onDockClick}
      title="TARS Magnetic Docking Bay (Click to Recall)"
    >
      {/* Inductive charge glow */}
      <div
        className="absolute inset-0 -top-2 rounded-lg filter blur-md transition-all duration-700 pointer-events-none"
        style={{
          background: isDocked
            ? 'radial-gradient(circle, rgba(242, 125, 38, 0.4) 0%, rgba(0,0,0,0) 75%)'
            : 'radial-gradient(circle, rgba(242, 125, 38, 0.12) 0%, rgba(0,0,0,0) 75%)',
        }}
      />

      {/* Dock base plate */}
      <div
        className="relative w-full h-full rounded-sm border flex items-center justify-between px-2 overflow-hidden"
        style={{
          background: 'linear-gradient(145deg, #1a1a1a 0%, #0c0c0c 100%)',
          borderColor: isDocked ? 'rgba(242, 125, 38, 0.5)' : 'rgba(255, 255, 255, 0.08)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.8), inset 0 1px 1px rgba(255, 255, 255, 0.05)',
        }}
      >
        {/* Left magnetic locking clamp */}
        <div
          className="h-3/4 rounded-sm border transition-all duration-500"
          style={{
            width: `${10 * scale}px`,
            background: isDocked ? '#F27D26' : '#222222',
            borderColor: isDocked ? '#F27D26' : 'rgba(255,255,255,0.1)',
            boxShadow: isDocked ? '0 0 8px rgba(242, 125, 38, 0.8)' : 'none',
          }}
        />

        {/* Center alignment guides & telemetry text */}
        <div className="flex flex-col items-center justify-center flex-1 mx-2">
          <div className="flex items-center gap-1.5">
            <div
              className={`w-1.5 h-1.5 rounded-full ${
                isDocked ? 'bg-[#F27D26] animate-pulse shadow-[0_0_8px_#F27D26]' : 'bg-white/30'
              }`}
            />
            <span className="mono text-[8px] text-white/60 uppercase tracking-widest leading-none">
              {isDocked ? 'DOCKED • STANDBY' : 'BAY READY'}
            </span>
          </div>
          <div className="w-full h-0.5 bg-white/10 rounded-full mt-1 flex justify-between">
            <div className="w-1.5 h-full bg-white/20" />
            <div className="w-1.5 h-full bg-white/20" />
            <div className="w-1.5 h-full bg-white/20" />
          </div>
        </div>

        {/* Right magnetic locking clamp */}
        <div
          className="h-3/4 rounded-sm border transition-all duration-500"
          style={{
            width: `${10 * scale}px`,
            background: isDocked ? '#F27D26' : '#222222',
            borderColor: isDocked ? '#F27D26' : 'rgba(255,255,255,0.1)',
            boxShadow: isDocked ? '0 0 8px rgba(242, 125, 38, 0.8)' : 'none',
          }}
        />
      </div>

      {/* Dock floor coordinate crosshairs */}
      <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 opacity-50 mono text-[7px] text-white/40 tracking-wider whitespace-nowrap">
        <span>[DOCK-01]</span>
        <span>IND-LOCK: {isDocked ? 'ENGAGED' : 'ARMED'}</span>
      </div>
    </div>
  );
};
