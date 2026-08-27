/**
 * TARS Mini - Settings Panel
 * Minimal, futuristic spacecraft configuration console.
 */

import React, { useState } from 'react';
import {
  X,
  Volume2,
  Sliders,
  Sparkles,
  Monitor,
  Eye,
  Shield,
  RotateCcw,
  Save,
  PictureInPicture2,
  ExternalLink,
  Layers,
  Terminal,
  Check,
  Copy,
  Cpu,
  Upload,
  Film,
  Image as ImageIcon,
  Trash2,
  Link2,
  Disc,
  Play,
} from 'lucide-react';
import { CustomAnimationFormat, DesktopTheme, HomePositionType, TarsConfig, TarsPersonality } from '../types/tars';
import { audioEngine } from '../engine/audioEngine';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: TarsConfig;
  onSave: (newConfig: TarsConfig) => void;
  onReset: () => void;
  onTogglePip?: () => void;
  isPipActive?: boolean;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave,
  onReset,
  onTogglePip,
  isPipActive = false,
}) => {
  const [localConfig, setLocalConfig] = useState<TarsConfig>(config);
  const [activeTab, setActiveTab] = useState<'behavior' | 'audio' | 'desktop' | 'launcher' | 'advanced'>('behavior');
  const [copiedCode, setCopiedCode] = useState(false);
  const [customUrlInput, setCustomUrlInput] = useState(config.customAnimationUrl || '');
  const [uploadError, setUploadError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size limit: 50MB for smooth local base64 handling
    if (file.size > 50 * 1024 * 1024) {
      setUploadError('File exceeds 50MB limit. For large videos, use a direct URL.');
      return;
    }

    setUploadError(null);
    const isVideo = file.type.startsWith('video/') || file.name.match(/\.(mp4|webm|mov|mkv)$/i);
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result as string;
      setLocalConfig(prev => ({
        ...prev,
        desktopTheme: 'custom-animation',
        customAnimationUrl: result,
        customAnimationFormat: isVideo ? 'video' : 'gif',
      }));
      setCustomUrlInput(file.name);
      audioEngine.playChirp();
    };

    reader.onerror = () => {
      setUploadError('Failed to read file.');
    };

    reader.readAsDataURL(file);
  };

  const handleApplyUrl = () => {
    if (!customUrlInput.trim()) return;
    const isVideo = customUrlInput.match(/\.(mp4|webm|ogg|mov)(\?.*)?$/i) !== null;
    setLocalConfig(prev => ({
      ...prev,
      desktopTheme: 'custom-animation',
      customAnimationUrl: customUrlInput.trim(),
      customAnimationFormat: isVideo ? 'video' : 'gif',
    }));
    audioEngine.playChirp();
  };

  const handleClearCustomAnimation = () => {
    setLocalConfig(prev => ({
      ...prev,
      desktopTheme: 'gargantua-blackhole',
      customAnimationUrl: undefined,
      customAnimationFormat: undefined,
    }));
    setCustomUrlInput('');
    audioEngine.playJointClick();
  };

  const samplePresets = [
    {
      name: 'Interstellar Wormhole',
      url: 'https://assets.mixkit.co/videos/preview/mixkit-flying-through-a-star-field-in-outer-space-42618-large.mp4',
      format: 'video' as CustomAnimationFormat,
    },
    {
      name: 'Cosmic Nebula Clouds',
      url: 'https://assets.mixkit.co/videos/preview/mixkit-abstract-animation-of-a-purple-space-nebula-42797-large.mp4',
      format: 'video' as CustomAnimationFormat,
    },
    {
      name: 'Digital Matrix Grid',
      url: 'https://media.giphy.com/media/U3qYN8S0j3bpK/giphy.gif',
      format: 'gif' as CustomAnimationFormat,
    },
  ];

  const handleToggle = (key: keyof TarsConfig) => {
    setLocalConfig(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
    audioEngine.playJointClick(0.4);
  };

  const handleNumberChange = (key: keyof TarsConfig, val: number) => {
    setLocalConfig(prev => ({
      ...prev,
      [key]: val,
    }));
  };

  const handleSave = () => {
    audioEngine.playChirp();
    onSave(localConfig);
    onClose();
  };

  const handleResetDefaults = () => {
    audioEngine.playAlert();
    onReset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        id="tars-settings-modal"
        className="w-full max-w-xl rounded-sm border border-white/10 bg-[#0C0C0C]/98 shadow-2xl overflow-hidden font-mono text-[#A0A0A0] text-xs flex flex-col max-h-[90vh]"
        style={{
          boxShadow: '0 24px 64px rgba(0, 0, 0, 0.95), inset 0 1px 1px rgba(255, 255, 255, 0.05)',
        }}
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-white/5 flex items-center justify-between bg-[#121212]/80">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#F27D26]" />
            <span className="font-semibold tracking-wider text-white/90 text-sm">
              TARS MINI // CONFIGURATION
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-sm hover:bg-white/10 text-white/40 hover:text-white/90 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-white/5 bg-[#050505] px-4 pt-2 gap-1 text-[11px] overflow-x-auto">
          {[
            { id: 'behavior', label: 'BEHAVIOR', icon: Sparkles },
            { id: 'audio', label: 'AUDIO & VOICE', icon: Volume2 },
            { id: 'desktop', label: 'DESKTOP & DOCK', icon: Monitor },
            { id: 'launcher', label: 'OFF-SCREEN / FLOATING', icon: PictureInPicture2 },
            { id: 'advanced', label: 'TELEMETRY & DEV', icon: Shield },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as typeof activeTab);
                  audioEngine.playJointClick(0.3);
                }}
                className={`flex items-center gap-1.5 px-3 py-2 border-b-2 font-medium tracking-wide transition-all ${
                  isActive
                    ? 'border-[#F27D26] text-[#F27D26] bg-[#F27D26]/10 rounded-t-sm'
                    : 'border-transparent text-white/40 hover:text-white/80'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* BEHAVIOR TAB */}
          {activeTab === 'behavior' && (
            <div className="space-y-4">
              {/* Personality Profile */}
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-white/40">
                  Personality Engine Profile
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {Object.values(TarsPersonality).map(p => (
                    <button
                      key={p}
                      onClick={() => setLocalConfig(prev => ({ ...prev, personality: p }))}
                      className={`p-2 rounded-sm border text-left transition-all ${
                        localConfig.personality === p
                          ? 'border-[#F27D26] bg-[#F27D26]/10 text-[#F27D26] font-semibold'
                          : 'border-white/5 bg-[#141414]/70 text-white/60 hover:border-white/20'
                      }`}
                    >
                      <div className="text-[11px]">{p}</div>
                      <div className="text-[9px] text-white/40 mt-0.5">
                        {p === TarsPersonality.CALM && 'Quiet, observant'}
                        {p === TarsPersonality.CURIOUS && 'Explores & inspects'}
                        {p === TarsPersonality.PLAYFUL && 'Acrobatic & chases'}
                        {p === TarsPersonality.FOCUSED && 'Linear & steady'}
                        {p === TarsPersonality.SLEEPY && 'Frequent naps'}
                        {p === TarsPersonality.ALERT && 'High awareness'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Behavior Toggles */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center justify-between p-2.5 rounded-sm border border-white/5 bg-[#141414]/70">
                  <div>
                    <div className="text-[11px] font-medium text-white/90">Autonomous Roaming</div>
                    <div className="text-[9px] text-white/40">Wander desktop freely</div>
                  </div>
                  <button
                    onClick={() => handleToggle('roamingEnabled')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${
                      localConfig.roamingEnabled ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40' : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {localConfig.roamingEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-sm border border-white/5 bg-[#141414]/70">
                  <div>
                    <div className="text-[11px] font-medium text-white/90">Cursor Interaction</div>
                    <div className="text-[9px] text-white/40">Notice & respond to mouse</div>
                  </div>
                  <button
                    onClick={() => handleToggle('cursorInteraction')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${
                      localConfig.cursorInteraction ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40' : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {localConfig.cursorInteraction ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-sm border border-white/5 bg-[#141414]/70">
                  <div>
                    <div className="text-[11px] font-medium text-white/90">Follow Cursor Active</div>
                    <div className="text-[9px] text-white/40">Continuous pursuit</div>
                  </div>
                  <button
                    onClick={() => handleToggle('followCursor')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${
                      localConfig.followCursor ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40' : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {localConfig.followCursor ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-sm border border-white/5 bg-[#141414]/70">
                  <div>
                    <div className="text-[11px] font-medium text-white/90">Auto Sleep on Idle</div>
                    <div className="text-[9px] text-white/40">Dock when user is away</div>
                  </div>
                  <button
                    onClick={() => handleToggle('autoSleep')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-semibold transition-all ${
                      localConfig.autoSleep ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40' : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {localConfig.autoSleep ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* Sliders */}
              <div className="space-y-3 pt-2">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-white/80">Robot Scale</span>
                    <span className="text-[#F27D26]">{Math.round(localConfig.robotScale * 100)}% ({Math.round(126 * localConfig.robotScale)}px)</span>
                  </div>
                  <input
                    type="range"
                    min="0.6"
                    max="1.8"
                    step="0.05"
                    value={localConfig.robotScale}
                    onChange={e => handleNumberChange('robotScale', parseFloat(e.target.value))}
                    className="w-full accent-[#F27D26] h-1.5 bg-[#1a1a1a] rounded-sm cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-white/80">Movement Speed</span>
                    <span className="text-[#F27D26]">{localConfig.movementSpeed.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="2.0"
                    step="0.1"
                    value={localConfig.movementSpeed}
                    onChange={e => handleNumberChange('movementSpeed', parseFloat(e.target.value))}
                    className="w-full accent-[#F27D26] h-1.5 bg-[#1a1a1a] rounded-sm cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-white/80">Sleep Inactivity Threshold</span>
                    <span className="text-[#F27D26]">{localConfig.sleepTimeoutMinutes} minutes</span>
                  </div>
                  <input
                    type="range"
                    min="2"
                    max="30"
                    step="1"
                    value={localConfig.sleepTimeoutMinutes}
                    onChange={e => handleNumberChange('sleepTimeoutMinutes', parseInt(e.target.value))}
                    className="w-full accent-[#F27D26] h-1.5 bg-[#1a1a1a] rounded-sm cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* AUDIO TAB */}
          {activeTab === 'audio' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-sm border border-white/5 bg-[#141414]/70">
                <div>
                  <div className="text-[12px] font-medium text-white/90">Procedural Sound Effects</div>
                  <div className="text-[10px] text-white/40">Hydraulic servos, tactile footsteps, docking latches</div>
                </div>
                <button
                  onClick={() => handleToggle('soundEnabled')}
                  className={`px-3 py-1 rounded-sm text-xs font-semibold ${
                    localConfig.soundEnabled ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40' : 'bg-white/5 text-white/40'
                  }`}
                >
                  {localConfig.soundEnabled ? 'ENABLED' : 'MUTED'}
                </button>
              </div>

              <div className="space-y-3 pt-1">
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-white/80">Master Volume</span>
                    <span className="text-[#F27D26]">{Math.round(localConfig.masterVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={localConfig.masterVolume}
                    onChange={e => handleNumberChange('masterVolume', parseFloat(e.target.value))}
                    className="w-full accent-[#F27D26] h-1.5 bg-[#1a1a1a] rounded-sm cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-white/80">Movement / Footsteps Volume</span>
                    <span className="text-[#F27D26]">{Math.round(localConfig.movementVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={localConfig.movementVolume}
                    onChange={e => handleNumberChange('movementVolume', parseFloat(e.target.value))}
                    className="w-full accent-[#F27D26] h-1.5 bg-[#1a1a1a] rounded-sm cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-white/80">Interaction & Telemetry Volume</span>
                    <span className="text-[#F27D26]">{Math.round(localConfig.interactionVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={localConfig.interactionVolume}
                    onChange={e => handleNumberChange('interactionVolume', parseFloat(e.target.value))}
                    className="w-full accent-[#F27D26] h-1.5 bg-[#1a1a1a] rounded-sm cursor-pointer"
                  />
                </div>
              </div>

              {/* Local Voice TTS */}
              <div className="p-3 rounded-sm border border-white/5 bg-[#141414]/50 space-y-2 mt-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-medium text-white/90">Local Voice Synthesis</div>
                    <div className="text-[9px] text-white/40">Addresses Coop via offline browser speech</div>
                  </div>
                  <button
                    onClick={() => handleToggle('voiceEnabled')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-semibold ${
                      localConfig.voiceEnabled ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40' : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {localConfig.voiceEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>

                {localConfig.voiceEnabled && (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-white/70">Pitch</span>
                        <span className="text-[#F27D26]">{localConfig.voicePitch.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min="0.5"
                        max="1.5"
                        step="0.05"
                        value={localConfig.voicePitch}
                        onChange={e => handleNumberChange('voicePitch', parseFloat(e.target.value))}
                        className="w-full accent-[#F27D26] h-1 bg-[#1a1a1a] rounded cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-white/70">Speed / Rate</span>
                        <span className="text-[#F27D26]">{localConfig.voiceRate.toFixed(2)}</span>
                      </div>
                      <input
                        type="range"
                        min="0.7"
                        max="1.3"
                        step="0.05"
                        value={localConfig.voiceRate}
                        onChange={e => handleNumberChange('voiceRate', parseFloat(e.target.value))}
                        className="w-full accent-[#F27D26] h-1 bg-[#1a1a1a] rounded cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* DESKTOP TAB */}
          {activeTab === 'desktop' && (
            <div className="space-y-4">
              {/* Home Position */}
              <div className="space-y-1.5">
                <label className="text-[11px] uppercase tracking-wider text-white/40">
                  Docking Station Position
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['bottom-right', 'bottom-left', 'top-right', 'top-left', 'center'] as HomePositionType[]).map(pos => (
                    <button
                      key={pos}
                      onClick={() => setLocalConfig(prev => ({ ...prev, homePosition: pos }))}
                      className={`p-2 rounded-sm border text-center uppercase text-[10px] transition-all ${
                        localConfig.homePosition === pos
                          ? 'border-[#F27D26] bg-[#F27D26]/10 text-[#F27D26] font-semibold'
                          : 'border-white/5 bg-[#141414]/70 text-white/60 hover:border-white/20'
                      }`}
                    >
                      {pos.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Desktop Wallpaper & Background Animation Engine */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] uppercase tracking-wider text-white/40">
                    Background Animation & Environment
                  </label>
                  <span className="text-[9px] mono text-[#F27D26]">
                    CUSTOM ANIMATIONS SUPPORTED
                  </span>
                </div>

                {/* Preset Cosmic & Wallpaper Selector */}
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'gargantua-blackhole', label: 'Gargantua Black Hole', badge: 'PHYSICS CANVAS' },
                    { id: 'hyperspace-warp', label: 'Hyperspace Warp', badge: 'RELATIVISTIC' },
                    { id: 'wormhole-tesseract', label: '5D Wormhole', badge: 'HYPER-GRID' },
                    { id: 'space-matrix', label: 'Quantum Matrix', badge: 'TELEMETRY' },
                    { id: 'custom-animation', label: 'Custom Video / GIF', badge: localConfig.customAnimationUrl ? 'LOADED' : 'UPLOAD/URL' },
                    { id: 'endurance-dark', label: 'Endurance Dark', badge: 'STATIC' },
                    { id: 'deep-space', label: 'Deep Space', badge: 'STATIC' },
                    { id: 'titan-ice', label: 'Titan Surface', badge: 'STATIC' },
                    { id: 'transparent-grid', label: 'Clean Grid', badge: 'MINIMAL' },
                  ].map(th => (
                    <button
                      key={th.id}
                      onClick={() => {
                        setLocalConfig(prev => ({ ...prev, desktopTheme: th.id as DesktopTheme }));
                        audioEngine.playJointClick(0.3);
                      }}
                      className={`p-2.5 rounded-sm border text-left transition-all relative overflow-hidden ${
                        localConfig.desktopTheme === th.id
                          ? 'border-[#F27D26] bg-[#F27D26]/10 text-[#F27D26] font-semibold shadow-[0_0_10px_rgba(242,125,38,0.15)]'
                          : 'border-white/5 bg-[#141414]/70 text-white/60 hover:border-white/20'
                      }`}
                    >
                      <div className="text-[11px] leading-tight">{th.label}</div>
                      {th.badge && (
                        <div
                          className={`text-[8px] tracking-wider font-mono mt-1 ${
                            localConfig.desktopTheme === th.id ? 'text-[#F27D26]' : 'text-white/30'
                          }`}
                        >
                          {th.badge}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* 1. CUSTOM VIDEO / GIF / ANIMATION UPLOADER & URL SECTION */}
              <div
                className={`p-3.5 rounded-sm border transition-all space-y-3 ${
                  localConfig.desktopTheme === 'custom-animation'
                    ? 'border-[#F27D26] bg-[#161310]/90 shadow-[0_0_12px_rgba(242,125,38,0.1)]'
                    : 'border-white/10 bg-[#121212]/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-sm bg-[#F27D26]/10 text-[#F27D26]">
                      <Film className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-white/95">
                        Put Any Custom Animation / Video
                      </div>
                      <div className="text-[9px] text-white/40">
                        Upload your own MP4, WebM, GIF, or WebP animation, or paste any direct web link
                      </div>
                    </div>
                  </div>

                  {localConfig.customAnimationUrl && (
                    <button
                      onClick={handleClearCustomAnimation}
                      className="px-2 py-1 rounded-sm bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-[9px] flex items-center gap-1 transition-all"
                      title="Clear custom animation"
                    >
                      <Trash2 className="w-3 h-3" />
                      Clear
                    </button>
                  )}
                </div>

                {uploadError && (
                  <div className="p-2 rounded-sm bg-red-500/10 border border-red-500/20 text-red-400 text-[10px]">
                    {uploadError}
                  </div>
                )}

                {/* File Upload Drag-and-Drop or Button */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <label className="cursor-pointer group flex flex-col items-center justify-center p-3.5 rounded-sm border border-dashed border-white/20 hover:border-[#F27D26] bg-white/[0.02] hover:bg-[#F27D26]/5 transition-all text-center">
                    <Upload className="w-4 h-4 text-white/50 group-hover:text-[#F27D26] mb-1 transition-colors" />
                    <span className="text-[10px] text-white/80 group-hover:text-white font-medium">
                      Upload Video or Animated GIF
                    </span>
                    <span className="text-[8px] text-white/40 font-mono mt-0.5">
                      MP4, WEBM, MOV, GIF, WEBP
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/ogg,video/quicktime,image/gif,image/webp"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>

                  {/* URL Input Box */}
                  <div className="flex flex-col justify-center space-y-1.5">
                    <span className="text-[9px] text-white/50 uppercase tracking-wider flex items-center gap-1">
                      <Link2 className="w-3 h-3 text-[#F27D26]" /> Or Paste Animation URL
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        placeholder="https://example.com/animation.mp4"
                        value={customUrlInput}
                        onChange={e => setCustomUrlInput(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 rounded-sm bg-[#0a0a0a] border border-white/10 text-[10px] text-white focus:border-[#F27D26] outline-none font-mono placeholder:text-white/20"
                      />
                      <button
                        onClick={handleApplyUrl}
                        className="px-3 py-1.5 rounded-sm bg-[#F27D26] hover:bg-[#ff8f3d] text-neutral-950 font-semibold text-[10px] transition-all"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>

                {/* Curated Sample Presets */}
                <div className="pt-2 border-t border-white/5">
                  <div className="text-[9px] text-white/40 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Play className="w-2.5 h-2.5 text-[#F27D26]" /> One-Click Animation Samples:
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {samplePresets.map(preset => (
                      <button
                        key={preset.name}
                        onClick={() => {
                          setLocalConfig(prev => ({
                            ...prev,
                            desktopTheme: 'custom-animation',
                            customAnimationUrl: preset.url,
                            customAnimationFormat: preset.format,
                          }));
                          setCustomUrlInput(preset.url);
                          audioEngine.playChirp();
                        }}
                        className="px-2 py-1 rounded-sm bg-white/5 hover:bg-white/10 border border-white/5 text-[9px] text-white/80 hover:text-[#F27D26] flex items-center gap-1 transition-colors"
                      >
                        <Sparkles className="w-2.5 h-2.5 text-[#F27D26]" />
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Fine-Tuning Controls for Custom Animation */}
                {localConfig.customAnimationUrl && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 pt-2.5 border-t border-white/5">
                    <div>
                      <div className="flex justify-between text-[9px] mb-1">
                        <span className="text-white/60">Speed</span>
                        <span className="text-[#F27D26]">{(localConfig.customAnimationSpeed ?? 1.0).toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.25"
                        max="3.0"
                        step="0.25"
                        value={localConfig.customAnimationSpeed ?? 1.0}
                        onChange={e => handleNumberChange('customAnimationSpeed', parseFloat(e.target.value))}
                        className="w-full accent-[#F27D26] h-1 bg-[#1a1a1a] rounded cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[9px] mb-1">
                        <span className="text-white/60">Opacity</span>
                        <span className="text-[#F27D26]">{Math.round((localConfig.customAnimationOpacity ?? 0.85) * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1.0"
                        step="0.05"
                        value={localConfig.customAnimationOpacity ?? 0.85}
                        onChange={e => handleNumberChange('customAnimationOpacity', parseFloat(e.target.value))}
                        className="w-full accent-[#F27D26] h-1 bg-[#1a1a1a] rounded cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[9px] mb-1">
                        <span className="text-white/60">Dim Overlay</span>
                        <span className="text-[#F27D26]">{Math.round((localConfig.customAnimationDim ?? 0.35) * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.0"
                        max="0.85"
                        step="0.05"
                        value={localConfig.customAnimationDim ?? 0.35}
                        onChange={e => handleNumberChange('customAnimationDim', parseFloat(e.target.value))}
                        className="w-full accent-[#F27D26] h-1 bg-[#1a1a1a] rounded cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-[9px] mb-1">
                        <span className="text-white/60">Blur</span>
                        <span className="text-[#F27D26]">{localConfig.customAnimationBlur ?? 0}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="16"
                        step="1"
                        value={localConfig.customAnimationBlur ?? 0}
                        onChange={e => handleNumberChange('customAnimationBlur', parseInt(e.target.value, 10))}
                        className="w-full accent-[#F27D26] h-1 bg-[#1a1a1a] rounded cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* 2. PROCEDURAL RELATIVISTIC CANVAS ENGINE CONTROLS */}
              {['gargantua-blackhole', 'hyperspace-warp', 'wormhole-tesseract', 'space-matrix'].includes(localConfig.desktopTheme) && (
                <div className="p-3 rounded-sm border border-[#F27D26]/30 bg-[#141414]/70 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold text-white/95 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#F27D26] shadow-[0_0_6px_#F27D26]" />
                        Procedural Cosmic Simulation Engine
                      </div>
                      <div className="text-[9px] text-white/40">
                        Real-time 60 FPS relativistic physics & gravitational ray marching
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1 border-t border-white/5">
                    <div>
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-white/70">Flow / Warp Speed</span>
                        <span className="text-[#F27D26]">{(localConfig.blackHoleSpeed ?? 1.0).toFixed(1)}x</span>
                      </div>
                      <input
                        type="range"
                        min="0.2"
                        max="2.5"
                        step="0.1"
                        value={localConfig.blackHoleSpeed ?? 1.0}
                        onChange={e => handleNumberChange('blackHoleSpeed', parseFloat(e.target.value))}
                        className="w-full accent-[#F27D26] h-1 bg-[#1a1a1a] rounded cursor-pointer"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[10px] mb-1">
                        <span className="text-white/70">Luminosity & Energy</span>
                        <span className="text-[#F27D26]">{Math.round((localConfig.blackHoleIntensity ?? 1.0) * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0.3"
                        max="1.5"
                        step="0.05"
                        value={localConfig.blackHoleIntensity ?? 1.0}
                        onChange={e => handleNumberChange('blackHoleIntensity', parseFloat(e.target.value))}
                        className="w-full accent-[#F27D26] h-1 bg-[#1a1a1a] rounded cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Always on top & Desktop Awareness */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center justify-between p-2.5 rounded-sm border border-white/5 bg-[#141414]/70">
                  <div>
                    <div className="text-[11px] font-medium text-white/90">Always On Top</div>
                    <div className="text-[9px] text-white/40">Overlay over windows</div>
                  </div>
                  <button
                    onClick={() => handleToggle('alwaysOnTop')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-semibold ${
                      localConfig.alwaysOnTop ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40' : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {localConfig.alwaysOnTop ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-sm border border-white/5 bg-[#141414]/70">
                  <div>
                    <div className="text-[11px] font-medium text-white/90">Desktop Awareness</div>
                    <div className="text-[9px] text-white/40">Inspect open windows</div>
                  </div>
                  <button
                    onClick={() => handleToggle('desktopAwareness')}
                    className={`px-2 py-1 rounded-sm text-[10px] font-semibold ${
                      localConfig.desktopAwareness ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40' : 'bg-white/5 text-white/40'
                    }`}
                  >
                    {localConfig.desktopAwareness ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* OFF-SCREEN / FLOATING LAUNCHER TAB */}
          {activeTab === 'launcher' && (
            <div className="space-y-4">
              {/* Option 1: Native Picture-in-Picture Floating Window */}
              <div className="p-3.5 rounded-sm border border-[#F27D26]/30 bg-[#141414]/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-sm bg-[#F27D26]/10 text-[#F27D26]">
                      <PictureInPicture2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-[12px] font-semibold text-white/95">
                        Always-On-Top Floating Companion (PiP)
                      </div>
                      <div className="text-[10px] text-white/50">
                        Pops TARS into an OS-level floating window that remains active over all apps even when this browser tab is minimized.
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Document PiP Ready (Chrome / Edge / Chromium)
                  </span>
                  {onTogglePip && (
                    <button
                      onClick={() => {
                        onTogglePip();
                        onClose();
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-[#F27D26] hover:bg-[#ff8a38] text-neutral-950 font-semibold text-[11px] transition-all shadow-[0_0_12px_rgba(242,125,38,0.25)]"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {isPipActive ? 'Close Floating Mode' : 'Pop Out Floating TARS'}
                    </button>
                  )}
                </div>
              </div>

              {/* Background Roaming Active Indicator */}
              <div className="p-3 rounded-sm border border-white/5 bg-[#141414]/50 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-sky-400" />
                    <div>
                      <div className="text-[11px] font-medium text-white/90">Continuous Background Simulation</div>
                      <div className="text-[9px] text-white/40">
                        When minimized, TARS switches to a background worker loop so she keeps roaming, docking, and calculating telemetry.
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-sm bg-sky-500/10 text-sky-400 border border-sky-500/30 text-[9px] font-semibold">
                    ACTIVE
                  </span>
                </div>
              </div>

              {/* Option 2: Native Desktop App (Electron) Setup */}
              <div className="p-3 rounded-sm border border-white/5 bg-[#0A0A0A] space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#F27D26]" />
                    <div className="text-[11px] font-semibold text-white/90">
                      Native Desktop App (Electron Overlay)
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText('npx electron electron-main.cjs');
                      setCopiedCode(true);
                      setTimeout(() => setCopiedCode(false), 2000);
                    }}
                    className="flex items-center gap-1 px-2 py-1 rounded-sm bg-white/5 hover:bg-white/10 text-[10px] text-white/70 hover:text-white transition-colors"
                  >
                    {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedCode ? 'Copied' : 'Copy Command'}
                  </button>
                </div>
                <p className="text-[10px] text-white/50 leading-relaxed">
                  For a 100% frameless, transparent, click-through desktop companion directly on your Windows, Mac, or Linux desktop wallpaper, run the included Electron desktop wrapper:
                </p>
                <div className="p-2 rounded-sm bg-black/80 font-mono text-[10px] text-[#F27D26] border border-white/5 flex items-center justify-between">
                  <code>npx electron electron-main.cjs</code>
                </div>
              </div>
            </div>
          )}

          {/* ADVANCED / DEV TAB */}
          {activeTab === 'advanced' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-sm border border-white/5 bg-[#141414]/70">
                <div>
                  <div className="text-[12px] font-medium text-white/90">Developer Telemetry HUD</div>
                  <div className="text-[10px] text-white/40">Live vector angles, FPS, state override, command console</div>
                </div>
                <button
                  onClick={() => handleToggle('developerMode')}
                  className={`px-3 py-1 rounded-sm text-xs font-semibold ${
                    localConfig.developerMode ? 'bg-[#F27D26]/20 text-[#F27D26] border border-[#F27D26]/40' : 'bg-white/5 text-white/40'
                  }`}
                >
                  {localConfig.developerMode ? 'ACTIVE' : 'OFF'}
                </button>
              </div>

              <div className="p-3 rounded-sm border border-white/5 bg-[#050505] font-mono text-[10px] text-white/60 space-y-1.5">
                <div className="text-white/90 font-semibold mb-1">KEYBOARD SHORTCUTS:</div>
                <div className="flex justify-between"><span>Hide / Reveal TARS:</span> <span className="text-white/80">Esc or H</span></div>
                <div className="flex justify-between"><span>Pause / Stay Here:</span> <span className="text-white/80">Space</span></div>
                <div className="flex justify-between"><span>Toggle Developer HUD:</span> <span className="text-white/80">D</span></div>
                <div className="flex justify-between"><span>Open Quick Menu:</span> <span className="text-white/80">M or Right Click</span></div>
                <div className="flex justify-between"><span>Wake from Sleep:</span> <span className="text-white/80">W</span></div>
                <div className="flex justify-between"><span>Return to Dock:</span> <span className="text-white/80">Home</span></div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-white/5 bg-[#121212]/80 flex items-center justify-between">
          <button
            onClick={handleResetDefaults}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-sm border border-white/10 hover:bg-white/10 text-white/60 hover:text-white/90 text-xs transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-sm hover:bg-white/10 text-white/60 hover:text-white/90 text-xs transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-sm bg-[#F27D26] hover:bg-[#ff8a38] text-neutral-950 font-semibold text-xs shadow-[0_0_12px_rgba(242,125,38,0.3)] transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              Save Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
