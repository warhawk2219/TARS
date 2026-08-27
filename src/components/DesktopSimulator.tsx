/**
 * TARS Mini - Desktop Environment & Window Simulator
 */

import React, { useState } from 'react';
import {
  Terminal,
  Orbit,
  FileText,
  Minus,
  Square,
  X,
  Volume2,
  VolumeX,
  Sliders,
  Play,
  Monitor,
  EyeOff,
  Eye,
  Activity,
  Sparkles,
  RefreshCw,
  Compass,
  PictureInPicture2,
  Disc,
} from 'lucide-react';
import { DesktopTheme, DesktopWindow, MiniGameType, TarsConfig, TarsState } from '../types/tars';
import { audioEngine } from '../engine/audioEngine';
import { DynamicBackgroundRenderer } from './DynamicBackgroundRenderer';

interface DesktopSimulatorProps {
  config: TarsConfig;
  state: TarsState;
  onOpenSettings: () => void;
  onToggleDevHUD: () => void;
  onToggleSound: () => void;
  onHideToggle: () => void;
  isHidden: boolean;
  onStartMiniGame: (game: MiniGameType) => void;
  onWindowClick: (x: number, y: number) => void;
  onTogglePip?: () => void;
  isPipActive?: boolean;
  children: React.ReactNode;
}

export const DesktopSimulator: React.FC<DesktopSimulatorProps> = ({
  config,
  state,
  onOpenSettings,
  onToggleDevHUD,
  onToggleSound,
  onHideToggle,
  isHidden,
  onStartMiniGame,
  onWindowClick,
  onTogglePip,
  isPipActive = false,
  children,
}) => {
  const [time, setTime] = useState(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
  const [windows, setWindows] = useState<DesktopWindow[]>([
    {
      id: 'win-terminal',
      title: 'Endurance // Mission Telemetry',
      type: 'terminal',
      x: 60,
      y: 70,
      width: 380,
      height: 240,
      minimized: false,
      zIndex: 10,
    },
    {
      id: 'win-notes',
      title: 'Field Notes — Coop',
      type: 'notes',
      x: 520,
      y: 90,
      width: 320,
      height: 220,
      minimized: false,
      zIndex: 9,
    },
  ]);

  // Update clock
  React.useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getBackgroundStyle = (theme: DesktopTheme) => {
    switch (theme) {
      case 'gargantua-blackhole':
        return {
          backgroundColor: '#030305',
        };
      case 'gargantua-nebula':
        return {
          background: 'radial-gradient(circle at 75% 25%, #1c1328 0%, #0c0812 50%, #050505 100%)',
        };
      case 'deep-space':
        return {
          background: 'radial-gradient(circle at 50% 50%, #0c101c 0%, #070911 60%, #050505 100%)',
        };
      case 'titan-ice':
        return {
          background: 'radial-gradient(circle at 40% 60%, #0f1a21 0%, #080e14 50%, #050505 100%)',
        };
      case 'transparent-grid':
        return {
          backgroundColor: '#050505',
          backgroundImage: 'radial-gradient(#333 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        };
      case 'endurance-dark':
      default:
        return {
          background: 'linear-gradient(145deg, #0e0e0e 0%, #080808 50%, #050505 100%)',
        };
    }
  };

  const bringToFront = (id: string) => {
    setWindows(prev =>
      prev.map(w => ({
        ...w,
        zIndex: w.id === id ? 15 : 8,
      }))
    );
  };

  const toggleMinimize = (id: string) => {
    audioEngine.playJointClick(0.3);
    setWindows(prev =>
      prev.map(w => (w.id === id ? { ...w, minimized: !w.minimized } : w))
    );
  };

  const getThemeTitle = (theme: DesktopTheme) => {
    switch (theme) {
      case 'gargantua-blackhole':
        return 'GARGANTUA GRAVITATIONAL SINGULARITY';
      case 'hyperspace-warp':
        return 'HYPERSPACE RELATIVISTIC WARP';
      case 'wormhole-tesseract':
        return '5D WORMHOLE TESSERACT';
      case 'space-matrix':
        return 'QUANTUM TELEMETRY STREAM';
      case 'custom-animation':
        return 'CUSTOM BACKGROUND ANIMATION';
      default:
        return null;
    }
  };

  const themeTitle = getThemeTitle(config.desktopTheme);

  return (
    <div
      id="tars-desktop-environment"
      className="relative w-screen h-screen overflow-hidden select-none bg-[#050505] text-[#A0A0A0] font-sans flex flex-col"
      style={getBackgroundStyle(config.desktopTheme)}
    >
      {/* Dynamic Background Animation Engine (Custom Video/GIF or Procedural Cosmic Canvas) */}
      <DynamicBackgroundRenderer config={config} />

      {/* Top Aerospace Status Header Bar */}
      <header className="h-10 flex items-center justify-between px-6 border-b border-white/5 z-20 bg-[#050505]/80 backdrop-blur-sm select-none">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#F27D26] animate-pulse shadow-[0_0_8px_#F27D26]" />
          <span className="mono text-[11px] tracking-widest uppercase text-white/90 font-medium">
            TARS MINI // MK-I // V.0.84
          </span>
          {themeTitle && (
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#F27D26]/10 border border-[#F27D26]/30 text-[#F27D26] text-[9px] mono tracking-wider">
              <Disc className="w-2.5 h-2.5 animate-spin" style={{ animationDuration: '8s' }} />
              {themeTitle}
            </div>
          )}
        </div>
        <div className="flex items-center gap-5">
          <span className="text-[10px] mono text-white/40 uppercase tracking-wider">
            Station: ALPHA-4
          </span>
          <span className="text-[10px] mono text-white/40 uppercase tracking-wider">
            Environment: OK
          </span>
          <span className="text-[10px] mono text-white/60 uppercase tracking-wider underline decoration-[#F27D26] decoration-2 underline-offset-4">
            COOP LOGGED IN
          </span>
        </div>
      </header>

      {/* Simulated Draggable Desktop Windows */}
      {windows.map(win => {
        if (win.minimized) return null;
        return (
          <div
            key={win.id}
            id={win.id}
            className="absolute rounded-sm border border-white/10 bg-[#0C0C0C]/90 backdrop-blur-md shadow-2xl overflow-hidden font-mono text-[#A0A0A0] text-xs select-none transition-all duration-100"
            style={{
              left: `${win.x}px`,
              top: `${win.y}px`,
              width: `${win.width}px`,
              height: `${win.height}px`,
              zIndex: win.zIndex,
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.9), inset 0 1px 1px rgba(255, 255, 255, 0.05)',
            }}
            onClick={e => {
              bringToFront(win.id);
              onWindowClick(win.x + win.width / 2, win.y + win.height / 2);
            }}
          >
            {/* Window Titlebar */}
            <div className="px-3 py-2 border-b border-white/5 bg-[#141414]/80 flex items-center justify-between cursor-move">
              <div className="flex items-center gap-2">
                {win.type === 'terminal' ? (
                  <Terminal className="w-3.5 h-3.5 text-[#F27D26]" />
                ) : (
                  <FileText className="w-3.5 h-3.5 text-[#F27D26]" />
                )}
                <span className="text-[11px] font-medium text-white/90 truncate tracking-wide">
                  {win.title}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={e => {
                    e.stopPropagation();
                    toggleMinimize(win.id);
                  }}
                  className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-white/90 transition-colors"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    toggleMinimize(win.id);
                  }}
                  className="p-1 rounded hover:bg-white/10 text-white/40 hover:text-white/90 transition-colors"
                >
                  <Square className="w-2.5 h-2.5" />
                </button>
                <button
                  onClick={e => {
                    e.stopPropagation();
                    toggleMinimize(win.id);
                  }}
                  className="p-1 rounded hover:bg-red-950/60 text-white/40 hover:text-red-400 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Window Content */}
            <div className="p-3 text-[11px] leading-relaxed text-[#A0A0A0] overflow-y-auto h-[calc(100%-36px)]">
              {win.type === 'terminal' ? (
                <div className="space-y-1.5 font-mono">
                  <div className="text-[#F27D26] font-semibold tracking-wide">
                    [SYS] TARS MINI MK-I ONLINE
                  </div>
                  <div>&gt; INERTIAL DAMPENERS: NOMINAL</div>
                  <div>&gt; HUMOR PARAMETER: 75%</div>
                  <div>&gt; HONESTY PARAMETER: 90%</div>
                  <div>&gt; AUTONOMOUS ROAM: {config.roamingEnabled ? 'ACTIVE' : 'STANDBY'}</div>
                  <div className="text-white/50 pt-1 text-[10px] flex items-center gap-1.5 border-t border-white/5 mt-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F27D26] animate-ping" />
                    Continuous background telemetry & observation active
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="text-white/90 font-medium border-b border-white/5 pb-1 flex justify-between items-center">
                    <span>Mission Log — Endurance Station</span>
                    <span className="text-[9px] text-[#F27D26] mono">SECTOR: 7G</span>
                  </div>
                  <p className="text-[#A0A0A0] text-[10px] leading-relaxed">
                    "TARS is roaming across the workstation floor. Her mechanical articulation is smooth, and she responds whenever I move the cursor nearby. Reliable companion for long orbital watches."
                  </p>
                  <div className="text-[9px] text-white/40 italic mono">— Cooper</div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Main App Overlay Content (TARS Robot, Docking Station, HUDs) */}
      <div className="absolute inset-0 z-30 pointer-events-none [&>*]:pointer-events-auto">{children}</div>

      {/* Desktop Taskbar / Dock Bar */}
      <div
        id="tars-desktop-taskbar"
        className="absolute bottom-0 inset-x-0 h-11 border-t border-white/10 bg-[#050505]/95 backdrop-blur-xl z-40 flex items-center justify-between px-6 font-mono text-xs text-[#A0A0A0] select-none shadow-2xl"
      >
        {/* Left Side: System launcher & Mini-Games */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-sm bg-[#121212] border border-white/10 text-white font-medium text-[11px]">
            <div className="w-1.5 h-1.5 rounded-full bg-[#F27D26] animate-pulse shadow-[0_0_6px_#F27D26]" />
            <span className="tracking-wider">TARS MINI</span>
          </div>

          <div className="h-4 w-px bg-white/10 mx-0.5" />

          {/* Quick Activities / Mini-games dropdown triggers */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onStartMiniGame(MiniGameType.CURSOR_CHASE)}
              className="px-2.5 py-1 rounded-sm border border-white/5 hover:border-[#F27D26] bg-white/5 hover:bg-white/10 text-[10px] text-white/70 hover:text-white transition-all uppercase tracking-wider"
              title="Mini-Game: TARS pursues the cursor"
            >
              Chase Cursor
            </button>
            <button
              onClick={() => onStartMiniGame(MiniGameType.FOLLOW_ME)}
              className="px-2.5 py-1 rounded-sm border border-white/5 hover:border-[#F27D26] bg-white/5 hover:bg-white/10 text-[10px] text-white/70 hover:text-white transition-all uppercase tracking-wider"
              title="Mini-Game: TARS follows your lead"
            >
              Follow Me
            </button>
            <button
              onClick={() => onStartMiniGame(MiniGameType.SECTOR_SURVEY)}
              className="px-2.5 py-1 rounded-sm border border-white/5 hover:border-[#F27D26] bg-white/5 hover:bg-white/10 text-[10px] text-white/70 hover:text-white transition-all uppercase tracking-wider"
              title="Mini-Game: Tactical sector scan & survey"
            >
              Sector Scan
            </button>
          </div>
        </div>

        {/* Center: Active State Badge */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-white/40 uppercase tracking-[0.2em]">STATE:</span>
          <span className="px-2.5 py-0.5 rounded-sm bg-[#F27D26]/10 border border-[#F27D26]/40 text-[#F27D26] font-semibold text-[10px] tracking-widest uppercase">
            {state}
          </span>
        </div>

        {/* Right Side: Tray Icons, Settings, Audio Toggle, Dev HUD, System Clock */}
        <div className="flex items-center gap-2">
          {/* Audio toggle */}
          <button
            onClick={onToggleSound}
            className="p-1.5 rounded-sm hover:bg-white/10 text-white/50 hover:text-white transition-colors"
            title={config.soundEnabled ? 'Mute Audio Effects' : 'Unmute Audio Effects'}
          >
            {config.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#F27D26]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-white/30" />
            )}
          </button>

          {/* Floating Companion Picture-in-Picture mode */}
          {onTogglePip && (
            <button
              onClick={onTogglePip}
              className={`p-1.5 rounded-sm transition-colors ${
                isPipActive
                  ? 'bg-[#F27D26]/20 border border-[#F27D26]/40 text-[#F27D26]'
                  : 'hover:bg-white/10 text-white/50 hover:text-white'
              }`}
              title="Pop Out Always-On-Top Floating Companion (Picture-in-Picture)"
            >
              <PictureInPicture2 className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Dev HUD toggle */}
          <button
            onClick={onToggleDevHUD}
            className={`p-1.5 rounded-sm transition-colors ${
              config.developerMode
                ? 'bg-[#F27D26]/20 border border-[#F27D26]/40 text-[#F27D26]'
                : 'hover:bg-white/10 text-white/50 hover:text-white'
            }`}
            title="Toggle Developer Telemetry HUD (D)"
          >
            <Activity className="w-3.5 h-3.5" />
          </button>

          {/* Hide / Reveal toggle */}
          <button
            onClick={onHideToggle}
            className={`p-1.5 rounded-sm transition-colors ${
              isHidden ? 'bg-amber-950/60 text-amber-400' : 'hover:bg-white/10 text-white/50 hover:text-white'
            }`}
            title="Emergency Hide / Reveal TARS (Esc or H)"
          >
            {isHidden ? <EyeOff className="w-3.5 h-3.5 text-[#F27D26]" /> : <Eye className="w-3.5 h-3.5" />}
          </button>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            className="p-1.5 rounded-sm hover:bg-white/10 text-white/50 hover:text-white transition-colors"
            title="TARS Settings (,)"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-white/10 mx-1" />

          {/* Clock */}
          <div className="text-[11px] font-mono text-white/80 pl-1">{time}</div>
        </div>
      </div>
    </div>
  );
};
