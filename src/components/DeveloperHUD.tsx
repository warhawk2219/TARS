/**
 * TARS Mini - Developer Mode & Telemetry HUD
 */

import React, { useState } from 'react';
import {
  Terminal,
  Activity,
  Play,
  RotateCcw,
  Sliders,
  Send,
  Minimize2,
  Maximize2,
  X,
} from 'lucide-react';
import {
  RobotPhysics,
  RobotPose,
  TarsState,
  TelemetryLog,
} from '../types/tars';
import { TarsLocalApi } from '../engine/localApi';
import { audioEngine } from '../engine/audioEngine';

interface DeveloperHUDProps {
  state: TarsState;
  physics: RobotPhysics;
  pose: RobotPose;
  cursorDistance: number;
  fps: number;
  sleepCountdown: string;
  logs: TelemetryLog[];
  localApi: TarsLocalApi;
  onOverrideState: (state: TarsState | null) => void;
  onClose: () => void;
  showBoundaryVectors: boolean;
  onToggleBoundaryVectors: () => void;
}

export const DeveloperHUD: React.FC<DeveloperHUDProps> = ({
  state,
  physics,
  pose,
  cursorDistance,
  fps,
  sleepCountdown,
  logs,
  localApi,
  onOverrideState,
  onClose,
  showBoundaryVectors,
  onToggleBoundaryVectors,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [commandInput, setCommandInput] = useState('');
  const [selectedStateOverride, setSelectedStateOverride] = useState<string>('AUTO');
  const [apiResponse, setApiResponse] = useState<string | null>(null);

  const handleStateSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedStateOverride(val);
    if (val === 'AUTO') {
      onOverrideState(null);
    } else {
      onOverrideState(val as TarsState);
    }
    audioEngine.playJointClick(0.5);
  };

  const handleExecuteCommand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim()) return;

    const tokens = commandInput.trim().split(' ');
    const cmd = tokens[0].toLowerCase();

    let res;
    if (cmd === 'move_to' && tokens[1] && tokens[2]) {
      res = localApi.execute({
        command: 'move_to',
        params: { x: parseFloat(tokens[1]), y: parseFloat(tokens[2]) },
      });
    } else if (cmd === 'alert') {
      res = localApi.execute({
        command: 'alert',
        params: { message: tokens.slice(1).join(' ') || 'Caution Coop' },
      });
    } else if (cmd === 'inspect') {
      res = localApi.execute({
        command: 'inspect',
        params: { target: tokens.slice(1).join(' ') },
      });
    } else {
      res = localApi.execute({
        command: cmd as any,
      });
    }

    setApiResponse(`[${res.timestamp.split('T')[1].substring(0, 8)}] ${res.message}`);
    setCommandInput('');
  };

  return (
    <div
      id="tars-developer-hud"
      className="fixed bottom-14 left-4 z-40 w-96 rounded-sm border border-white/10 bg-[#0C0C0C]/95 backdrop-blur-xl shadow-2xl overflow-hidden font-mono text-[11px] text-[#A0A0A0] select-none animate-in fade-in zoom-in-95 duration-100"
      style={{
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.9), inset 0 1px 1px rgba(255, 255, 255, 0.05)',
      }}
    >
      {/* HUD Header */}
      <div className="px-3 py-2 border-b border-white/5 bg-[#141414]/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-[#F27D26] animate-pulse" />
          <span className="font-bold tracking-wider text-white/90 text-xs">
            TARS MINI // TELEMETRY HUD
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 rounded-sm hover:bg-white/10 text-white/40 hover:text-white/90 transition-colors"
          >
            {isMinimized ? <Maximize2 className="w-3 h-3" /> : <Minimize2 className="w-3 h-3" />}
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-sm hover:bg-white/10 text-white/40 hover:text-white/90 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <div className="p-3 space-y-3 max-h-[70vh] overflow-y-auto">
          {/* Real-time Telemetry Metrics */}
          <div className="grid grid-cols-2 gap-2 p-2.5 rounded-sm border border-white/5 bg-[#141414]/70">
            <div className="space-y-1">
              <div className="text-[9px] text-white/40 uppercase tracking-wider">Current State</div>
              <div className="text-xs font-bold text-[#F27D26] flex items-center gap-1.5 uppercase">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F27D26] animate-ping" />
                {state}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[9px] text-white/40 uppercase tracking-wider">Velocity / Speed</div>
              <div className="text-xs font-mono text-white/90">
                {physics.speed.toFixed(1)} px/s ({physics.vx > 0 ? '+' : ''}{physics.vx.toFixed(0)}, {physics.vy > 0 ? '+' : ''}{physics.vy.toFixed(0)})
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[9px] text-white/40 uppercase tracking-wider">Coordinates</div>
              <div className="text-[11px] text-white/80">
                X: {Math.round(physics.x)} | Y: {Math.round(physics.y)}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[9px] text-white/40 uppercase tracking-wider">Target Vector</div>
              <div className="text-[11px] text-[#A0A0A0]">
                ({Math.round(physics.targetX)}, {Math.round(physics.targetY)}) • {Math.round(physics.distanceToTarget)}px
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[9px] text-white/40 uppercase tracking-wider">Cursor Distance</div>
              <div className="text-[11px] text-[#F27D26] font-mono">
                {cursorDistance === 999 ? 'OUT OF RANGE' : `${Math.round(cursorDistance)} px`}
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-[9px] text-white/40 uppercase tracking-wider">Render FPS / Sleep</div>
              <div className="text-[11px] text-white/80 flex justify-between">
                <span className="text-emerald-400">{fps} FPS</span>
                <span className="text-white/40">{sleepCountdown}</span>
              </div>
            </div>
          </div>

          {/* Module Kinematics Visualizer (4 Pillars) */}
          <div className="p-2.5 rounded-sm border border-white/5 bg-[#141414]/70 space-y-1.5">
            <div className="text-[9px] text-white/40 uppercase tracking-wider flex justify-between">
              <span>Modular Kinematics</span>
              <span>Tilt: {pose.bodyTilt.toFixed(1)}°</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {pose.modules.map((m, idx) => (
                <div key={idx} className="p-1 rounded-sm bg-[#080808] border border-white/5">
                  <div className="text-[9px] text-white/40">M-0{idx + 1}</div>
                  <div className="text-[10px] text-[#F27D26] font-bold">{m.offsetY.toFixed(0)}px</div>
                  <div className="text-[8px] text-white/60">{m.rotation.toFixed(0)}°</div>
                </div>
              ))}
            </div>
          </div>

          {/* State Override Dropdown */}
          <div className="space-y-1">
            <label className="text-[9px] text-white/40 uppercase tracking-wider">
              State Machine Override:
            </label>
            <div className="flex gap-1.5">
              <select
                value={selectedStateOverride}
                onChange={handleStateSelect}
                className="flex-1 bg-[#141414] border border-white/10 rounded-sm px-2 py-1 text-xs text-white/90 focus:outline-none focus:border-[#F27D26] cursor-pointer"
              >
                <option value="AUTO">AUTO (Autonomous Behavior)</option>
                {Object.values(TarsState).map(s => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {selectedStateOverride !== 'AUTO' && (
                <button
                  onClick={() => {
                    setSelectedStateOverride('AUTO');
                    onOverrideState(null);
                  }}
                  className="px-2 py-1 rounded-sm bg-white/10 hover:bg-white/20 text-white/80 text-[10px]"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Collision & Vector Overlay Toggle */}
          <div className="flex items-center justify-between p-2 rounded-sm border border-white/5 bg-[#141414]/70">
            <span className="text-[10px] text-white/80">Screen Boundary Vectors</span>
            <button
              onClick={onToggleBoundaryVectors}
              className={`px-2 py-0.5 rounded-sm text-[9px] font-semibold transition-all ${
                showBoundaryVectors
                  ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40'
                  : 'bg-white/5 text-white/40'
              }`}
            >
              {showBoundaryVectors ? 'VISIBLE' : 'HIDDEN'}
            </button>
          </div>

          {/* Local API Terminal Console */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 text-[9px] text-white/40 uppercase tracking-wider">
              <Terminal className="w-3 h-3 text-[#F27D26]" />
              <span>TARS API Command Console:</span>
            </div>
            <form onSubmit={handleExecuteCommand} className="flex gap-1">
              <input
                type="text"
                value={commandInput}
                onChange={e => setCommandInput(e.target.value)}
                placeholder="wake, sleep, move_to 500 300, alert, mission..."
                className="flex-1 bg-[#141414] border border-white/10 rounded-sm px-2.5 py-1 text-[10px] text-white/90 focus:outline-none focus:border-[#F27D26] font-mono"
              />
              <button
                type="submit"
                className="px-2.5 py-1 rounded-sm bg-[#F27D26] hover:bg-[#ff8a38] text-neutral-950 font-semibold transition-colors"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>
            {apiResponse && (
              <div className="text-[9px] text-emerald-400 bg-emerald-950/30 p-1.5 rounded-sm border border-emerald-800/40 truncate">
                {apiResponse}
              </div>
            )}
          </div>

          {/* Telemetry Event Log */}
          <div className="space-y-1">
            <div className="text-[9px] text-white/40 uppercase tracking-wider">Live Event Logs (Latest 5):</div>
            <div className="p-2 rounded-sm bg-[#050505] border border-white/5 space-y-1 max-h-24 overflow-y-auto text-[9px]">
              {logs.slice(0, 5).map(log => (
                <div key={log.id} className="flex gap-1 text-[#A0A0A0] leading-tight">
                  <span className="text-white/30">{log.timestamp.split(' ')[0]}</span>
                  <span
                    className={
                      log.type === 'state'
                        ? 'text-[#F27D26]'
                        : log.type === 'behavior'
                        ? 'text-amber-400'
                        : 'text-white/70'
                    }
                  >
                    [{log.type.toUpperCase()}]
                  </span>
                  <span className="truncate text-white/80">{log.message}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
