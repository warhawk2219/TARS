/**
 * TARS Mini - Core Types & Definitions
 */

export enum TarsState {
  IDLE = 'IDLE',
  WALK = 'WALK',
  RUN = 'RUN',
  TURN = 'TURN',
  LOOK = 'LOOK',
  LISTEN = 'LISTEN',
  CURIOUS = 'CURIOUS',
  PLAYFUL = 'PLAYFUL',
  FOLLOW = 'FOLLOW',
  INSPECT = 'INSPECT',
  THINK = 'THINK',
  ALERT = 'ALERT',
  CONFUSED = 'CONFUSED',
  MISSION = 'MISSION',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
  SLEEP = 'SLEEP',
  WAKE = 'WAKE',
  DOCK = 'DOCK',
  UNDOCK = 'UNDOCK',
  FOLLOW_CURSOR = 'FOLLOW_CURSOR',
  HIDDEN = 'HIDDEN',
}

export enum TarsPersonality {
  CALM = 'CALM',
  CURIOUS = 'CURIOUS',
  PLAYFUL = 'PLAYFUL',
  FOCUSED = 'FOCUSED',
  SLEEPY = 'SLEEPY',
  ALERT = 'ALERT',
}

export enum MiniGameType {
  NONE = 'NONE',
  CURSOR_CHASE = 'CURSOR_CHASE',
  FOLLOW_ME = 'FOLLOW_ME',
  HIDE_AND_SEEK = 'HIDE_AND_SEEK',
  EXPLORE = 'EXPLORE',
  SECTOR_SURVEY = 'SECTOR_SURVEY',
}

export type HomePositionType = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'center' | 'custom';

export type DesktopTheme =
  | 'gargantua-blackhole'
  | 'hyperspace-warp'
  | 'wormhole-tesseract'
  | 'space-matrix'
  | 'endurance-dark'
  | 'gargantua-nebula'
  | 'deep-space'
  | 'titan-ice'
  | 'transparent-grid'
  | 'custom-animation'
  | 'custom';

export type CustomAnimationFormat = 'video' | 'gif' | 'image' | 'canvas';

export interface TarsConfig {
  personality: TarsPersonality;
  roamingEnabled: boolean;
  cursorInteraction: boolean;
  followCursor: boolean;
  soundEnabled: boolean;
  masterVolume: number; // 0 - 1
  movementVolume: number; // 0 - 1
  interactionVolume: number; // 0 - 1
  ambientVolume: number; // 0 - 1
  alwaysOnTop: boolean;
  autoSleep: boolean;
  sleepTimeoutMinutes: number; // e.g. 5, 10, 15
  desktopAwareness: boolean;
  homePosition: HomePositionType;
  customHomeX?: number;
  customHomeY?: number;
  robotScale: number; // 0.6 to 1.8 (default 1.0 = ~120px)
  movementSpeed: number; // 0.5 to 2.0 (default 1.0)
  interactionFrequency: number; // 0.2 to 2.0 (default 1.0)
  voiceEnabled: boolean;
  voicePitch: number;
  voiceRate: number;
  developerMode: boolean;
  desktopTheme: DesktopTheme;
  blackHoleEnabled: boolean;
  blackHoleSpeed: number; // 0.2 to 2.5
  blackHoleIntensity: number; // 0.2 to 1.5
  customWallpaperUrl?: string;
  customAnimationUrl?: string; // Custom video (mp4/webm) or animated GIF/WebP URL or uploaded base64 data URL
  customAnimationFormat?: CustomAnimationFormat;
  customAnimationSpeed?: number; // 0.25x to 3.0x
  customAnimationOpacity?: number; // 0.1 to 1.0
  customAnimationBlur?: number; // 0px to 16px
  customAnimationDim?: number; // 0% to 90%
  simulatedMonitorCount: number; // 1 or 2
  activeMonitor: number; // 0 or 1
  clickThrough: boolean;
}

export interface PillarModulePose {
  index: number; // 0: Left Outer, 1: Left Center, 2: Right Center, 3: Right Outer
  offsetY: number; // Vertical slide displacement in px
  offsetX: number; // Horizontal slide displacement in px
  rotation: number; // Degrees rotation around center/joint
  pivotX: number; // 0-100% pivot point
  pivotY: number; // 0-100% pivot point
  tiltX: number; // 3D tilt perspective
  tiltY: number;
  statusLedActive: boolean;
  statusColor: 'cyan' | 'amber' | 'green' | 'white' | 'red';
  statusIntensity: number; // 0 to 1
}

export interface RobotPose {
  modules: [PillarModulePose, PillarModulePose, PillarModulePose, PillarModulePose];
  bodyTilt: number; // Main robot pitch/lean in degrees
  bodyRoll: number;
  bodyElevation: number; // Lift off ground
  groundShadowScale: number;
  groundShadowOpacity: number;
  facing: 'left' | 'right' | 'front';
  subtleBreathing: number;
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface RobotPhysics {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  speed: number;
  maxSpeed: number;
  acceleration: number;
  friction: number;
  rotation: number; // Overall orientation
  targetRotation: number;
  facing: 'left' | 'right' | 'front';
  scale: number;
  isGrounded: boolean;
  isMoving: boolean;
  distanceToTarget: number;
}

export interface MouseInteractionState {
  stage: 0 | 1 | 2 | 3 | 4; // 0: None, 1: Notice, 2: Curious, 3: Playful, 4: Give Up
  stageTimer: number;
  lastDistance: number;
  cursorX: number;
  cursorY: number;
  lastMoveTime: number;
  hasNoticed: boolean;
  chaseFatigue: number; // Increases as she chases, triggers Give Up
  cooldownTimer: number;
}

export interface TelemetryLog {
  id: string;
  timestamp: string;
  type: 'state' | 'behavior' | 'audio' | 'api' | 'user';
  message: string;
}

export interface DialogueMessage {
  id: string;
  text: string;
  mood: 'normal' | 'curious' | 'playful' | 'alert' | 'docking';
  duration: number;
  timestamp: number;
}

export interface DesktopWindow {
  id: string;
  title: string;
  type: 'terminal' | 'chart' | 'mission' | 'notes';
  x: number;
  y: number;
  width: number;
  height: number;
  minimized: boolean;
  zIndex: number;
}

// State priority ranking (higher number = higher priority override)
export const STATE_PRIORITIES: Record<TarsState, number> = {
  [TarsState.HIDDEN]: 100,
  [TarsState.ERROR]: 90,
  [TarsState.ALERT]: 85,
  [TarsState.MISSION]: 80,
  [TarsState.SUCCESS]: 75,
  [TarsState.DOCK]: 70,
  [TarsState.UNDOCK]: 70,
  [TarsState.WAKE]: 65,
  [TarsState.SLEEP]: 60,
  [TarsState.FOLLOW_CURSOR]: 50,
  [TarsState.PLAYFUL]: 45,
  [TarsState.CURIOUS]: 40,
  [TarsState.INSPECT]: 35,
  [TarsState.FOLLOW]: 30,
  [TarsState.LISTEN]: 25,
  [TarsState.THINK]: 20,
  [TarsState.RUN]: 18,
  [TarsState.WALK]: 15,
  [TarsState.TURN]: 12,
  [TarsState.LOOK]: 10,
  [TarsState.CONFUSED]: 10,
  [TarsState.IDLE]: 0,
};
