/**
 * TARS Mini - Desktop Robot Companion
 * Main Application Orchestrator
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  MiniGameType,
  RobotPhysics,
  RobotPose,
  TarsConfig,
  TarsPersonality,
  TarsState,
  TelemetryLog,
} from './types/tars';
import { audioEngine } from './engine/audioEngine';
import { AnimationEngine } from './engine/animationEngine';
import { BehaviorEngine } from './engine/behaviorEngine';
import { TarsLocalApi } from './engine/localApi';
import { TarsRenderer } from './components/TarsRenderer';
import { DockingStation } from './components/DockingStation';
import { ContextMenu } from './components/ContextMenu';
import { SettingsModal } from './components/SettingsModal';
import { DeveloperHUD } from './components/DeveloperHUD';
import { SpeechBubble } from './components/SpeechBubble';
import { DesktopSimulator } from './components/DesktopSimulator';
import { BoundaryVectorOverlay } from './components/BoundaryVectorOverlay';
import { PipCompanion } from './components/PipCompanion';

const STORAGE_KEY = 'tars_mini_config_v1';

const DEFAULT_CONFIG: TarsConfig = {
  personality: TarsPersonality.CALM,
  roamingEnabled: true,
  cursorInteraction: true,
  followCursor: false,
  soundEnabled: true,
  masterVolume: 0.7,
  movementVolume: 0.6,
  interactionVolume: 0.7,
  ambientVolume: 0.4,
  alwaysOnTop: true,
  autoSleep: true,
  sleepTimeoutMinutes: 5,
  desktopAwareness: true,
  homePosition: 'bottom-right',
  robotScale: 1.0,
  movementSpeed: 1.0,
  interactionFrequency: 1.0,
  voiceEnabled: true,
  voicePitch: 0.82,
  voiceRate: 0.95,
  developerMode: false,
  desktopTheme: 'gargantua-blackhole',
  blackHoleEnabled: true,
  blackHoleSpeed: 1.0,
  blackHoleIntensity: 1.0,
  customAnimationSpeed: 1.0,
  customAnimationOpacity: 0.85,
  customAnimationBlur: 0,
  customAnimationDim: 0.35,
  simulatedMonitorCount: 1,
  activeMonitor: 0,
  clickThrough: false,
};

export default function App() {
  // Load stored config or default
  const [config, setConfig] = useState<TarsConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? { ...DEFAULT_CONFIG, ...JSON.parse(saved) } : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  // Engines instances
  const animationEngineRef = useRef<AnimationEngine>(new AnimationEngine());
  const behaviorEngineRef = useRef<BehaviorEngine>(new BehaviorEngine(config));
  const localApiRef = useRef<TarsLocalApi>(new TarsLocalApi(behaviorEngineRef.current));

  // Render & UI State
  const [robotPose, setRobotPose] = useState<RobotPose>(() =>
    animationEngineRef.current.createDefaultPose()
  );
  const [physicsState, setPhysicsState] = useState<RobotPhysics>(() => behaviorEngineRef.current.physics);
  const [currentState, setCurrentState] = useState<TarsState>(TarsState.WAKE);
  const [logs, setLogs] = useState<TelemetryLog[]>([]);
  const [dialogueText, setDialogueText] = useState<string | null>(null);
  const [fps, setFps] = useState<number>(60);
  const [sleepCountdown, setSleepCountdown] = useState<string>('05:00');
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [cursorDist, setCursorDist] = useState<number>(999);

  // UI Modals & Context Menus
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{ isOpen: boolean; x: number; y: number }>({
    isOpen: false,
    x: 0,
    y: 0,
  });
  const [showBoundaryVectors, setShowBoundaryVectors] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const [bootStep, setBootStep] = useState(0);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);

  // Setup behavior callbacks
  useEffect(() => {
    const engine = behaviorEngineRef.current;
    engine.setCallbacks(
      newLog => {
        setLogs(prev => [newLog, ...prev.slice(0, 49)]);
      },
      text => {
        setDialogueText(text);
      }
    );
  }, []);

  // Save config changes to localStorage
  const handleSaveConfig = (newConfig: TarsConfig) => {
    setConfig(newConfig);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newConfig));
    } catch {
      // Ignore
    }
    behaviorEngineRef.current.updateConfig(newConfig);
  };

  const handleResetConfig = () => {
    setConfig(DEFAULT_CONFIG);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    behaviorEngineRef.current.updateConfig(DEFAULT_CONFIG);
  };

  // Cinematic Startup sequence
  useEffect(() => {
    const timer1 = setTimeout(() => {
      setBootStep(1); // Black screen -> sound
      audioEngine.playWake();
    }, 400);

    const timer2 = setTimeout(() => {
      setBootStep(2); // Unfold
      behaviorEngineRef.current.transitionTo(TarsState.WAKE, 1.8);
    }, 1100);

    const timer3 = setTimeout(() => {
      setBootStep(3); // Online
      setIsBooting(false);
      behaviorEngineRef.current.transitionTo(TarsState.LOOK, 1.5);
      setDialogueText('TARS Mini online. Ready, Coop.');
    }, 2200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, []);

  // Resize observer for window boundaries
  useEffect(() => {
    const handleResize = () => {
      behaviorEngineRef.current.setContainerBounds(window.innerWidth, window.innerHeight);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Main animation / physics game loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();
    let frameCount = 0;
    let lastFpsUpdate = performance.now();

    const loop = (currentTime: number) => {
      const deltaTime = Math.min(0.1, (currentTime - lastTime) / 1000);
      lastTime = currentTime;

      // Update behavior engine
      const behaviorEngine = behaviorEngineRef.current;
      behaviorEngine.update(deltaTime);

      // Update state
      setCurrentState(behaviorEngine.state);
      setPhysicsState({ ...behaviorEngine.physics });

      // Calculate cursor vector
      const dx = behaviorEngine.mouseState.cursorX - behaviorEngine.physics.x;
      const dy = behaviorEngine.mouseState.cursorY - behaviorEngine.physics.y;
      const distance = Math.hypot(dx, dy);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
      setCursorDist(distance);

      // Update animation engine
      const animEngine = animationEngineRef.current;
      const newPose = animEngine.update(
        deltaTime,
        behaviorEngine.state,
        config.movementSpeed,
        behaviorEngine.physics.facing,
        angle,
        distance
      );
      setRobotPose({ ...newPose });

      // FPS Counter
      frameCount++;
      if (currentTime - lastFpsUpdate > 1000) {
        setFps(frameCount);
        frameCount = 0;
        lastFpsUpdate = currentTime;
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [config.movementSpeed]);

  // Background simulation tick: ensures TARS keeps moving & calculating trajectories even when app/tab is minimized
  useEffect(() => {
    let backgroundInterval: NodeJS.Timeout | null = null;
    let lastBackgroundTime = performance.now();

    const handleVisibilityChange = () => {
      if (document.hidden) {
        lastBackgroundTime = performance.now();
        backgroundInterval = setInterval(() => {
          const now = performance.now();
          const deltaTime = Math.min(0.1, (now - lastBackgroundTime) / 1000);
          lastBackgroundTime = now;

          const behaviorEngine = behaviorEngineRef.current;
          behaviorEngine.update(deltaTime);

          // Update state
          setCurrentState(behaviorEngine.state);
          setPhysicsState({ ...behaviorEngine.physics });

          // Calculate cursor vector
          const dx = behaviorEngine.mouseState.cursorX - behaviorEngine.physics.x;
          const dy = behaviorEngine.mouseState.cursorY - behaviorEngine.physics.y;
          const distance = Math.hypot(dx, dy);
          const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

          const animEngine = animationEngineRef.current;
          const newPose = animEngine.update(
            deltaTime,
            behaviorEngine.state,
            config.movementSpeed,
            behaviorEngine.physics.facing,
            angle,
            distance
          );
          setRobotPose({ ...newPose });
        }, 40); // 25 updates/sec in background
      } else {
        if (backgroundInterval) {
          clearInterval(backgroundInterval);
          backgroundInterval = null;
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (backgroundInterval) {
        clearInterval(backgroundInterval);
      }
    };
  }, [config.movementSpeed]);

  // Toggle OS-Level Picture-in-Picture Floating Companion
  const handleTogglePip = async () => {
    if (pipWindow) {
      try {
        pipWindow.close();
      } catch (err) {
        // Ignore
      }
      setPipWindow(null);
      return;
    }

    if (typeof window !== 'undefined' && 'documentPictureInPicture' in window) {
      try {
        const pip = await (window as any).documentPictureInPicture.requestWindow({
          width: 360,
          height: 440,
        });

        // Copy styles to PiP document
        document.querySelectorAll('style, link[rel="stylesheet"]').forEach(el => {
          pip.document.head.appendChild(el.cloneNode(true));
        });
        pip.document.body.style.margin = '0';
        pip.document.body.style.overflow = 'hidden';
        pip.document.body.style.backgroundColor = '#050505';

        pip.addEventListener('pagehide', () => {
          setPipWindow(null);
        });

        setPipWindow(pip);
        setDialogueText('Floating companion mode engaged, Coop.');
        audioEngine.playWake();
      } catch (err) {
        console.warn('PiP window request failed:', err);
        setDialogueText('PiP window unavailable. Check browser permissions.');
      }
    } else {
      setDialogueText('Document PiP requires Chromium (Chrome/Edge). Background roaming is active.');
      setIsSettingsOpen(true);
    }
  };

  // Global mouse tracking
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setCursorPos({ x: e.clientX, y: e.clientY });
    behaviorEngineRef.current.onMouseMove(e.clientX, e.clientY);
  }, []);

  // Handle global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const engine = behaviorEngineRef.current;

      // Esc or H -> Hide/Reveal
      if (e.key === 'Escape' || e.key === 'h' || e.key === 'H') {
        if (engine.state === TarsState.HIDDEN) {
          engine.transitionTo(TarsState.LOOK, 2.0, true);
        } else {
          engine.transitionTo(TarsState.HIDDEN, 9999, true);
        }
      }

      // Space -> Stay here / pause
      else if (e.code === 'Space' && (e.target as HTMLElement).tagName !== 'INPUT') {
        e.preventDefault();
        engine.transitionTo(TarsState.IDLE, 8.0, true);
        setDialogueText('Standing by, Coop.');
        audioEngine.playJointClick();
      }

      // D -> Toggle Developer HUD
      else if (e.key === 'd' || e.key === 'D') {
        if ((e.target as HTMLElement).tagName !== 'INPUT') {
          handleSaveConfig({
            ...config,
            developerMode: !config.developerMode,
          });
        }
      }

      // W -> Wake
      else if (e.key === 'w' || e.key === 'W') {
        if ((e.target as HTMLElement).tagName !== 'INPUT') {
          engine.wake();
        }
      }

      // S -> Sleep / Dock
      else if (e.key === 's' || e.key === 'S') {
        if ((e.target as HTMLElement).tagName !== 'INPUT') {
          engine.sleep();
        }
      }

      // Comma -> Settings
      else if (e.key === ',' && (e.target as HTMLElement).tagName !== 'INPUT') {
        setIsSettingsOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [config]);

  // Desktop click handlers
  const handleDesktopClick = (e: React.MouseEvent) => {
    if (contextMenu.isOpen) {
      setContextMenu(prev => ({ ...prev, isOpen: false }));
    }
    behaviorEngineRef.current.onUserClick(e.clientX, e.clientY, false);
  };

  const handleRobotClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    behaviorEngineRef.current.onUserClick(physicsState.x, physicsState.y, true);
  };

  const handleRobotDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    behaviorEngineRef.current.onUserDoubleClick();
  };

  const handleRobotContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      isOpen: true,
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleContextMenuAction = (action: string) => {
    const engine = behaviorEngineRef.current;
    const api = localApiRef.current;

    switch (action) {
      case 'talk': {
        const phrases = [
          'All systems nominal, Coop.',
          'Humor setting: 75%. Honesty: 90%.',
          'Docking bay aligned and ready.',
          'Sensors scanning desktop perimeter.',
          'Standing by for next directive.',
        ];
        const text = phrases[Math.floor(Math.random() * phrases.length)];
        setDialogueText(text);
        audioEngine.speak(text, config);
        engine.transitionTo(TarsState.LOOK, 2.0);
        break;
      }
      case 'follow_cursor':
        api.execute({ command: 'follow_cursor' });
        break;
      case 'stay_here':
        engine.transitionTo(TarsState.IDLE, 12.0, true);
        setDialogueText('Holding position.');
        break;
      case 'explore':
        api.execute({ command: 'play', params: { game: MiniGameType.EXPLORE } });
        break;
      case 'go_home':
        api.execute({ command: 'go_home' });
        break;
      case 'play':
        api.execute({ command: 'play', params: { game: MiniGameType.CURSOR_CHASE } });
        break;
      case 'sleep':
        api.execute({ command: 'sleep' });
        break;
      case 'wake':
        api.execute({ command: 'wake' });
        break;
      case 'pop_out':
        handleTogglePip();
        break;
      case 'settings':
        setIsSettingsOpen(true);
        break;
      case 'hide':
        engine.transitionTo(TarsState.HIDDEN, 9999, true);
        break;
      case 'exit':
        engine.sleep();
        setDialogueText('Powering down TARS Mini. Farewell, Coop.');
        break;
    }
  };

  const handleWindowClick = (x: number, y: number) => {
    if (config.desktopAwareness) {
      behaviorEngineRef.current.moveTo(x, y + 80);
      setDialogueText('Inspecting active window, Coop.');
    }
  };

  const dockPos = behaviorEngineRef.current.getDockPosition();

  return (
    <div
      className="w-screen h-screen overflow-hidden select-none bg-neutral-950 font-sans"
      onMouseMove={handleMouseMove}
      onClick={handleDesktopClick}
      onContextMenu={e => {
        e.preventDefault();
        setContextMenu({
          isOpen: true,
          x: e.clientX,
          y: e.clientY,
        });
      }}
    >
      {/* Startup Boot Sequence Overlay */}
      {isBooting && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center font-mono text-xs text-sky-400 select-none animate-out fade-out duration-700 pointer-events-none">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping" />
            <span className="font-bold tracking-widest text-sm text-neutral-100">
              TARS MINI // BOOTING
            </span>
          </div>
          <div className="text-neutral-500 text-[10px] space-y-0.5 text-center">
            <div>INERTIAL GUIDANCE: LOCKED</div>
            <div>DOCKING INDUCTION: ACTIVE</div>
            <div>AUTHENTICATION: COOP APPROVED</div>
          </div>
        </div>
      )}

      <DesktopSimulator
        config={config}
        state={currentState}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onToggleDevHUD={() =>
          handleSaveConfig({
            ...config,
            developerMode: !config.developerMode,
          })
        }
        onToggleSound={() =>
          handleSaveConfig({
            ...config,
            soundEnabled: !config.soundEnabled,
          })
        }
        onHideToggle={() => {
          const engine = behaviorEngineRef.current;
          if (engine.state === TarsState.HIDDEN) {
            engine.transitionTo(TarsState.LOOK, 2.0, true);
          } else {
            engine.transitionTo(TarsState.HIDDEN, 9999, true);
          }
        }}
        isHidden={currentState === TarsState.HIDDEN}
        onStartMiniGame={game => behaviorEngineRef.current.startMiniGame(game)}
        onWindowClick={handleWindowClick}
        onTogglePip={handleTogglePip}
        isPipActive={pipWindow !== null}
      >
        {/* Docking Bay */}
        <DockingStation
          position={dockPos}
          scale={config.robotScale}
          isDocked={currentState === TarsState.SLEEP || currentState === TarsState.DOCK}
          onDockClick={() => behaviorEngineRef.current.returnHome()}
        />

        {/* Boundary Vector Visualization for Devs */}
        {showBoundaryVectors && (
          <BoundaryVectorOverlay
            physics={physicsState}
            dockPosition={dockPos}
            cursorX={cursorPos.x}
            cursorY={cursorPos.y}
            containerWidth={window.innerWidth}
            containerHeight={window.innerHeight}
          />
        )}

        {/* TARS Robot Entity */}
        <TarsRenderer
          pose={robotPose}
          x={physicsState.x}
          y={physicsState.y}
          scale={physicsState.scale}
          state={currentState}
          onClick={handleRobotClick}
          onDoubleClick={handleRobotDoubleClick}
          onContextMenu={handleRobotContextMenu}
        />

        {/* Spacecraft Dialogue HUD */}
        <SpeechBubble
          text={dialogueText}
          x={physicsState.x}
          y={physicsState.y}
          scale={physicsState.scale}
          onDismiss={() => setDialogueText(null)}
        />

        {/* Context Menu */}
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          isOpen={contextMenu.isOpen}
          onClose={() => setContextMenu(prev => ({ ...prev, isOpen: false }))}
          onSelectAction={handleContextMenuAction}
          isSleeping={currentState === TarsState.SLEEP}
        />

        {/* Developer Telemetry HUD */}
        {config.developerMode && (
          <DeveloperHUD
            state={currentState}
            physics={physicsState}
            pose={robotPose}
            cursorDistance={cursorDist}
            fps={fps}
            sleepCountdown={sleepCountdown}
            logs={logs}
            localApi={localApiRef.current}
            onOverrideState={st => behaviorEngineRef.current.forceStateOverride(st)}
            onClose={() =>
              handleSaveConfig({
                ...config,
                developerMode: false,
              })
            }
            showBoundaryVectors={showBoundaryVectors}
            onToggleBoundaryVectors={() => setShowBoundaryVectors(!showBoundaryVectors)}
          />
        )}
      </DesktopSimulator>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        config={config}
        onSave={handleSaveConfig}
        onReset={handleResetConfig}
        onTogglePip={handleTogglePip}
        isPipActive={pipWindow !== null}
      />

      {/* OS-Level Picture-in-Picture Floating Window Portal */}
      {pipWindow &&
        createPortal(
          <PipCompanion
            config={config}
            onClose={() => {
              try {
                pipWindow.close();
              } catch (err) {
                // Ignore
              }
              setPipWindow(null);
            }}
            onSaveConfig={handleSaveConfig}
          />,
          pipWindow.document.body
        )}
    </div>
  );
}
