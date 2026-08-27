/**
 * TARS Mini - Floating Picture-in-Picture Companion
 * Renders an always-on-top OS-level floating widget that remains visible
 * and active over other desktop applications even when the main app is minimized.
 */

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  TarsConfig,
  TarsState,
  RobotPose,
  RobotPhysics,
} from '../types/tars';
import { AnimationEngine } from '../engine/animationEngine';
import { BehaviorEngine } from '../engine/behaviorEngine';
import { audioEngine } from '../engine/audioEngine';
import { TarsRenderer } from './TarsRenderer';
import { SpeechBubble } from './SpeechBubble';
import { DynamicBackgroundRenderer } from './DynamicBackgroundRenderer';
import {
  Volume2,
  VolumeX,
  Sparkles,
  Compass,
  Moon,
  Sun,
  X,
  Bot,
} from 'lucide-react';

interface PipCompanionProps {
  config: TarsConfig;
  onClose: () => void;
  onSaveConfig?: (config: TarsConfig) => void;
}

export const PipCompanion: React.FC<PipCompanionProps> = ({
  config,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const animationEngineRef = useRef<AnimationEngine>(new AnimationEngine());
  const behaviorEngineRef = useRef<BehaviorEngine>(new BehaviorEngine({
    ...config,
    robotScale: 0.85, // Optimized scale for compact floating window
  }));

  const [physics, setPhysics] = useState<RobotPhysics>(() => behaviorEngineRef.current.physics);
  const [pose, setPose] = useState<RobotPose>(() => animationEngineRef.current.createDefaultPose());
  const [state, setState] = useState<TarsState>(TarsState.WAKE);
  const [dialogue, setDialogue] = useState<string | null>('TARS Floating Companion active, Coop.');
  const [soundEnabled, setSoundEnabled] = useState(config.soundEnabled);

  // Setup callbacks
  useEffect(() => {
    const engine = behaviorEngineRef.current;
    engine.setCallbacks(
      () => {},
      text => {
        setDialogue(text);
        if (config.voiceEnabled && soundEnabled) {
          audioEngine.speak(text, {
            ...config,
            soundEnabled: true,
          });
        }
      }
    );
  }, [config, soundEnabled]);

  // Adjust container bounds on resize
  useEffect(() => {
    const updateBounds = () => {
      const w = window.innerWidth || 340;
      const h = window.innerHeight || 420;
      behaviorEngineRef.current.setContainerBounds(w, h);
    };
    updateBounds();
    window.addEventListener('resize', updateBounds);
    return () => window.removeEventListener('resize', updateBounds);
  }, []);

  // Main animation / physics loop
  useEffect(() => {
    let animationFrameId: number;
    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const deltaTime = Math.min(0.1, (currentTime - lastTime) / 1000);
      lastTime = currentTime;

      const behaviorEngine = behaviorEngineRef.current;
      behaviorEngine.update(deltaTime);

      setPhysics({ ...behaviorEngine.physics });
      setState(behaviorEngine.state);

      const dx = behaviorEngine.mouseState.cursorX - behaviorEngine.physics.x;
      const dy = behaviorEngine.mouseState.cursorY - behaviorEngine.physics.y;
      const dist = Math.hypot(dx, dy);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

      const animEngine = animationEngineRef.current;
      const newPose = animEngine.update(
        deltaTime,
        behaviorEngine.state,
        config.movementSpeed,
        behaviorEngine.physics.facing,
        angle,
        dist
      );
      setPose({ ...newPose });

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [config.movementSpeed]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    behaviorEngineRef.current.onMouseMove(e.clientX, e.clientY);
  }, []);

  const handleRobotClick = () => {
    const quotes = [
      'Humor parameter at 75%, Coop.',
      'Always on top, watching your perimeter.',
      'Inertial dampeners operational.',
      'System nominal. What is the next vector?',
    ];
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    setDialogue(quote);
    if (soundEnabled && config.voiceEnabled) {
      audioEngine.speak(quote, { ...config, soundEnabled: true });
    }
    audioEngine.playJointClick();
    behaviorEngineRef.current.transitionTo(TarsState.LOOK, 2.5, true);
  };

  const handleTriggerChase = () => {
    behaviorEngineRef.current.startMiniGame(0 as any); // Cursor chase
    setDialogue('Initiating target pursuit, Coop.');
    audioEngine.playAlert();
  };

  const handleTriggerSurvey = () => {
    behaviorEngineRef.current.startMiniGame(2 as any); // Sector scan
    setDialogue('Performing tactical sector scan.');
    audioEngine.playJointClick();
  };

  const handleToggleSleep = () => {
    if (state === TarsState.SLEEP || state === TarsState.DOCK) {
      behaviorEngineRef.current.transitionTo(TarsState.WAKE, 3.0, true);
      setDialogue('Systems online, Coop.');
      audioEngine.playWake();
    } else {
      behaviorEngineRef.current.transitionTo(TarsState.SLEEP, 9999, true);
      setDialogue('Entering low-power standby.');
      audioEngine.playSleep();
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative w-screen h-screen bg-[#050505] text-[#A0A0A0] font-mono text-xs overflow-hidden select-none flex flex-col justify-between"
    >
      {/* Dynamic Background Animation Engine (Cosmic Simulations & Custom Video/GIFs) */}
      <DynamicBackgroundRenderer config={config} />

      {/* Floating Header */}
      <div className="relative z-40 h-9 border-b border-white/10 bg-[#0C0C0C]/90 backdrop-blur-md px-3 flex items-center justify-between text-[10px]">
        <div className="flex items-center gap-1.5 text-white/90 font-medium">
          <div className="w-1.5 h-1.5 rounded-full bg-[#F27D26] animate-pulse shadow-[0_0_6px_#F27D26]" />
          <span className="tracking-wider">TARS MINI // PiP COMPANION</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setSoundEnabled(prev => !prev)}
            className="p-1 rounded-sm hover:bg-white/10 text-white/40 hover:text-white transition-colors"
            title="Toggle Sound"
          >
            {soundEnabled ? <Volume2 className="w-3 h-3 text-[#F27D26]" /> : <VolumeX className="w-3 h-3" />}
          </button>
          <button
            onClick={onClose}
            className="p-1 rounded-sm hover:bg-white/10 text-white/40 hover:text-red-400 transition-colors"
            title="Close Floating Mode"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Play Area */}
      <div className="relative flex-1 w-full h-full overflow-hidden">
        {/* State readout watermark */}
        <div className="absolute top-2 left-3 z-10 pointer-events-none opacity-40 text-[9px] uppercase tracking-widest">
          STATUS: <span className="text-[#F27D26] font-semibold">{state}</span>
        </div>

        {/* Speech Bubble */}
        <SpeechBubble
          text={dialogue}
          x={physics.x}
          y={physics.y}
          scale={0.85}
          onDismiss={() => setDialogue(null)}
        />

        {/* Interactive TARS Robot */}
        <TarsRenderer
          pose={pose}
          x={physics.x}
          y={physics.y}
          scale={0.85}
          state={state}
          onClick={handleRobotClick}
          onDoubleClick={handleRobotClick}
          onContextMenu={e => e.preventDefault()}
        />
      </div>

      {/* Action Tray */}
      <div className="relative z-40 border-t border-white/10 bg-[#0C0C0C]/95 backdrop-blur-md p-2 flex items-center justify-between gap-1 text-[9px]">
        <div className="flex items-center gap-1">
          <button
            onClick={handleRobotClick}
            className="px-2 py-1 rounded-sm bg-white/5 hover:bg-white/10 border border-white/5 text-white/80 hover:text-white flex items-center gap-1 transition-all"
            title="Interact with TARS"
          >
            <Bot className="w-3 h-3 text-[#F27D26]" />
            Talk
          </button>
          <button
            onClick={handleTriggerChase}
            className="px-2 py-1 rounded-sm bg-white/5 hover:bg-white/10 border border-white/5 text-white/80 hover:text-white flex items-center gap-1 transition-all"
            title="Pursue mouse cursor"
          >
            <Sparkles className="w-3 h-3 text-[#F27D26]" />
            Chase
          </button>
          <button
            onClick={handleTriggerSurvey}
            className="px-2 py-1 rounded-sm bg-white/5 hover:bg-white/10 border border-white/5 text-white/80 hover:text-white flex items-center gap-1 transition-all"
            title="Scan sector perimeter"
          >
            <Compass className="w-3 h-3 text-[#F27D26]" />
            Scan
          </button>
        </div>

        <button
          onClick={handleToggleSleep}
          className={`px-2 py-1 rounded-sm border transition-all flex items-center gap-1 ${
            state === TarsState.SLEEP
              ? 'bg-[#F27D26]/20 border-[#F27D26]/40 text-[#F27D26]'
              : 'bg-white/5 hover:bg-white/10 border-white/5 text-white/60 hover:text-white'
          }`}
          title="Toggle sleep / standby"
        >
          {state === TarsState.SLEEP ? <Sun className="w-3 h-3" /> : <Moon className="w-3 h-3" />}
          {state === TarsState.SLEEP ? 'Wake' : 'Sleep'}
        </button>
      </div>
    </div>
  );
};
