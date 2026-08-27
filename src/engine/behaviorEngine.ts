/**
 * TARS Mini - Behavior, Personality & Movement Engine
 */

import {
  MiniGameType,
  MouseInteractionState,
  RobotPhysics,
  STATE_PRIORITIES,
  TarsConfig,
  TarsPersonality,
  TarsState,
  TelemetryLog,
  Vector2D,
} from '../types/tars';
import { audioEngine } from './audioEngine';

export class BehaviorEngine {
  public state: TarsState = TarsState.WAKE;
  public physics: RobotPhysics;
  public mouseState: MouseInteractionState;
  public config: TarsConfig;
  public activeMiniGame: MiniGameType = MiniGameType.NONE;

  private stateTimer = 0;
  private stateDuration = 3.0; // Current state target duration
  private lastUserActivityTime = Date.now();
  private isDocked = false;
  private isHidden = false;
  private dockPosition: Vector2D = { x: 0, y: 0 };
  private containerBounds = { width: 1200, height: 800 };
  private forcedState: TarsState | null = null;
  private logs: TelemetryLog[] = [];
  private onLogCallback?: (log: TelemetryLog) => void;
  private onDialogueCallback?: (text: string, mood?: string) => void;

  constructor(initialConfig: TarsConfig) {
    this.config = initialConfig;
    this.physics = {
      x: 600,
      y: 400,
      vx: 0,
      vy: 0,
      targetX: 600,
      targetY: 400,
      speed: 0,
      maxSpeed: 80 * initialConfig.movementSpeed,
      acceleration: 140,
      friction: 0.88,
      rotation: 0,
      targetRotation: 0,
      facing: 'front',
      scale: initialConfig.robotScale,
      isGrounded: true,
      isMoving: false,
      distanceToTarget: 0,
    };

    this.mouseState = {
      stage: 0,
      stageTimer: 0,
      lastDistance: 999,
      cursorX: 0,
      cursorY: 0,
      lastMoveTime: Date.now(),
      hasNoticed: false,
      chaseFatigue: 0,
      cooldownTimer: 0,
    };
  }

  public setCallbacks(
    onLog: (log: TelemetryLog) => void,
    onDialogue: (text: string, mood?: string) => void
  ) {
    this.onLogCallback = onLog;
    this.onDialogueCallback = onDialogue;
  }

  public updateConfig(newConfig: TarsConfig) {
    this.config = newConfig;
    this.physics.maxSpeed = 80 * newConfig.movementSpeed;
    this.physics.scale = newConfig.robotScale;
    audioEngine.updateVolumes(newConfig);
  }

  public setContainerBounds(width: number, height: number) {
    this.containerBounds = { width, height };
    this.calculateDockPosition();
  }

  public calculateDockPosition() {
    const margin = 50 * this.physics.scale;
    const taskbarHeight = 44;

    switch (this.config.homePosition) {
      case 'bottom-right':
        this.dockPosition = {
          x: this.containerBounds.width - margin - 50,
          y: this.containerBounds.height - margin - taskbarHeight,
        };
        break;
      case 'bottom-left':
        this.dockPosition = {
          x: margin + 50,
          y: this.containerBounds.height - margin - taskbarHeight,
        };
        break;
      case 'top-right':
        this.dockPosition = {
          x: this.containerBounds.width - margin - 50,
          y: margin + 70,
        };
        break;
      case 'top-left':
        this.dockPosition = {
          x: margin + 50,
          y: margin + 70,
        };
        break;
      case 'center':
        this.dockPosition = {
          x: this.containerBounds.width / 2,
          y: this.containerBounds.height / 2,
        };
        break;
      case 'custom':
        if (this.config.customHomeX !== undefined && this.config.customHomeY !== undefined) {
          this.dockPosition = {
            x: this.config.customHomeX,
            y: this.config.customHomeY,
          };
        } else {
          this.dockPosition = {
            x: this.containerBounds.width - 100,
            y: this.containerBounds.height - 100,
          };
        }
        break;
    }
  }

  public getDockPosition(): Vector2D {
    return this.dockPosition;
  }

  /**
   * Main behavior update loop
   */
  public update(deltaTime: number) {
    this.stateTimer += deltaTime;
    this.mouseState.cooldownTimer = Math.max(0, this.mouseState.cooldownTimer - deltaTime);

    // Check user inactivity & sleep manager
    this.evaluateInactivity(deltaTime);

    // If forced state is active from dev tools / API
    if (this.forcedState) {
      this.transitionTo(this.forcedState, 9999);
      this.updateMovement(deltaTime);
      return;
    }

    // Process mouse interaction pipeline
    if (this.config.cursorInteraction && !this.isDocked && this.state !== TarsState.SLEEP) {
      this.processMouseInteraction(deltaTime);
    }

    // Process state machine transitions
    this.processStateMachine(deltaTime);

    // Update physical movement & boundary clamping
    this.updateMovement(deltaTime);
  }

  private processMouseInteraction(deltaTime: number) {
    const dx = this.mouseState.cursorX - this.physics.x;
    const dy = this.mouseState.cursorY - this.physics.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Notice radius and interaction parameters based on personality
    let noticeRadius = 220 * this.physics.scale;
    let curiousRadius = 140 * this.physics.scale;
    let chaseProbability = 0.7;

    if (this.config.personality === TarsPersonality.CURIOUS) {
      noticeRadius = 320 * this.physics.scale;
      curiousRadius = 200 * this.physics.scale;
      chaseProbability = 0.9;
    } else if (this.config.personality === TarsPersonality.CALM) {
      noticeRadius = 160 * this.physics.scale;
      curiousRadius = 90 * this.physics.scale;
      chaseProbability = 0.35;
    } else if (this.config.personality === TarsPersonality.PLAYFUL) {
      noticeRadius = 280 * this.physics.scale;
      curiousRadius = 180 * this.physics.scale;
      chaseProbability = 0.95;
    }

    // If cooldown is active, ignore cursor
    if (this.mouseState.cooldownTimer > 0) {
      if (this.mouseState.stage !== 0) {
        this.mouseState.stage = 0;
      }
      return;
    }

    // Stage 1: Notice
    if (this.mouseState.stage === 0 && distance < noticeRadius) {
      this.mouseState.stage = 1;
      this.mouseState.stageTimer = 0;
      this.physics.facing = dx < 0 ? 'left' : 'right';
      this.transitionTo(TarsState.LOOK, 1.5);
      audioEngine.playChirp();
      this.log('behavior', `Noticed cursor at ${Math.round(distance)}px`);
    }

    // Stage 2: Curious (if cursor lingers)
    else if (this.mouseState.stage === 1) {
      this.mouseState.stageTimer += deltaTime;
      if (distance > noticeRadius * 1.3) {
        // Cursor pulled away too fast
        this.mouseState.stage = 0;
      } else if (this.mouseState.stageTimer > 1.2 && distance < curiousRadius) {
        if (Math.random() < chaseProbability) {
          this.mouseState.stage = 2;
          this.mouseState.stageTimer = 0;
          this.transitionTo(TarsState.CURIOUS, 2.0);
          this.log('behavior', 'Engaging Curious stage');
        }
      }
    }

    // Stage 3: Playful follow / chase
    else if (this.mouseState.stage === 2) {
      this.mouseState.stageTimer += deltaTime;
      this.physics.targetX = this.mouseState.cursorX - (dx > 0 ? 40 : -40);
      this.physics.targetY = this.mouseState.cursorY - 20;

      if (this.mouseState.stageTimer > 1.5) {
        this.mouseState.stage = 3;
        this.mouseState.chaseFatigue = 0;
        this.transitionTo(TarsState.FOLLOW_CURSOR, 5.0);
        this.log('behavior', 'Engaging Playful cursor follow');
      }
    }

    // Stage 3 handling: Following
    else if (this.mouseState.stage === 3) {
      this.mouseState.chaseFatigue += deltaTime;
      this.physics.targetX = this.mouseState.cursorX - (dx > 0 ? 50 : -50);
      this.physics.targetY = this.mouseState.cursorY - 20;

      // Stage 4: Give Up (if chased too long or cursor fled across screen)
      if (this.mouseState.chaseFatigue > 7.0 || distance > noticeRadius * 1.8) {
        this.mouseState.stage = 4;
        this.mouseState.stageTimer = 0;
        this.mouseState.cooldownTimer = 8.0; // Rest before chasing again
        this.transitionTo(TarsState.LOOK, 1.8);
        this.log('behavior', 'TARS gave up chasing cursor. Returning to routine.');
        if (Math.random() > 0.4) {
          this.speak('Nice try, Coop.');
        }
      }
    }

    // Stage 4 cooldown
    else if (this.mouseState.stage === 4) {
      this.mouseState.stageTimer += deltaTime;
      if (this.mouseState.stageTimer > 2.0) {
        this.mouseState.stage = 0;
        this.roamToRandomLocation();
      }
    }
  }

  private processStateMachine(deltaTime: number) {
    if (this.stateTimer < this.stateDuration) {
      return; // Continue active state
    }

    // State duration expired; select next action
    switch (this.state) {
      case TarsState.WAKE:
        this.isDocked = false;
        this.transitionTo(TarsState.UNDOCK, 2.0);
        audioEngine.playUndock();
        break;

      case TarsState.UNDOCK:
        this.transitionTo(TarsState.LOOK, 2.0);
        this.speak('TARS Mini online, Coop.');
        break;

      case TarsState.DOCK:
        this.isDocked = true;
        audioEngine.playDockLock();
        this.transitionTo(TarsState.SLEEP, 9999);
        this.log('state', 'Docking sequence locked. Standby mode active.');
        break;

      case TarsState.SLEEP:
        // Stays sleeping until user activity
        break;

      case TarsState.IDLE:
        this.decideNextAutonomousAction();
        break;

      case TarsState.WALK:
      case TarsState.RUN:
      case TarsState.TURN:
        // Arrived or finished walking
        if (Math.random() < 0.35) {
          this.transitionTo(TarsState.LOOK, 2.5);
        } else if (Math.random() < 0.2) {
          this.transitionTo(TarsState.INSPECT, 3.0);
        } else {
          this.transitionTo(TarsState.IDLE, this.getRandomIdleTime());
        }
        break;

      case TarsState.LOOK:
      case TarsState.INSPECT:
      case TarsState.CURIOUS:
      case TarsState.PLAYFUL:
      case TarsState.THINK:
      case TarsState.CONFUSED:
      case TarsState.SUCCESS:
        this.transitionTo(TarsState.IDLE, this.getRandomIdleTime());
        break;

      case TarsState.MISSION:
        if (this.activeMiniGame === MiniGameType.SECTOR_SURVEY) {
          this.activeMiniGame = MiniGameType.NONE;
          this.transitionTo(TarsState.SUCCESS, 2.5);
          this.speak('Sector survey completed, Coop.');
        } else {
          this.transitionTo(TarsState.IDLE, 3.0);
        }
        break;

      default:
        this.transitionTo(TarsState.IDLE, 3.0);
        break;
    }
  }

  private decideNextAutonomousAction() {
    if (!this.config.roamingEnabled) {
      this.transitionTo(TarsState.IDLE, 5.0);
      return;
    }

    const rand = Math.random();

    // Behavior weighting based on personality
    if (this.config.personality === TarsPersonality.PLAYFUL && rand < 0.3) {
      this.transitionTo(TarsState.PLAYFUL, 3.5);
      audioEngine.playChirp();
      return;
    }

    if (this.config.personality === TarsPersonality.CURIOUS && rand < 0.25) {
      this.transitionTo(TarsState.INSPECT, 3.0);
      return;
    }

    if (this.config.personality === TarsPersonality.SLEEPY && rand < 0.25) {
      this.returnHome();
      return;
    }

    // Standard Roaming
    if (rand < 0.6) {
      this.roamToRandomLocation();
    } else if (rand < 0.8) {
      this.transitionTo(TarsState.LOOK, 2.5);
    } else {
      this.transitionTo(TarsState.IDLE, this.getRandomIdleTime());
    }
  }

  public roamToRandomLocation() {
    if (this.isDocked) return;

    const margin = 80 * this.physics.scale;
    const taskbarHeight = 44;
    const minX = margin;
    const maxX = this.containerBounds.width - margin;
    const minY = margin + 40;
    const maxY = this.containerBounds.height - margin - taskbarHeight;

    const targetX = minX + Math.random() * (maxX - minX);
    const targetY = minY + Math.random() * (maxY - minY);

    this.physics.targetX = targetX;
    this.physics.targetY = targetY;

    const dx = targetX - this.physics.x;
    this.physics.facing = dx < 0 ? 'left' : 'right';

    const dist = Math.hypot(dx, targetY - this.physics.y);
    const walkDuration = Math.max(2.0, dist / (this.physics.maxSpeed * 0.8));

    this.transitionTo(TarsState.WALK, walkDuration);
    this.log('behavior', `Roaming to coordinates (${Math.round(targetX)}, ${Math.round(targetY)})`);
  }

  public returnHome() {
    this.calculateDockPosition();
    this.physics.targetX = this.dockPosition.x;
    this.physics.targetY = this.dockPosition.y;

    const dx = this.dockPosition.x - this.physics.x;
    this.physics.facing = dx < 0 ? 'left' : 'right';

    const dist = Math.hypot(dx, this.dockPosition.y - this.physics.y);
    const duration = Math.max(2.5, dist / (this.physics.maxSpeed * 0.9));

    this.transitionTo(TarsState.WALK, duration);
    this.log('behavior', 'Initiating return to Docking Station');
  }

  public wake() {
    this.lastUserActivityTime = Date.now();
    if (this.state === TarsState.SLEEP || this.isDocked) {
      audioEngine.playWake();
      this.transitionTo(TarsState.WAKE, 2.0);
      this.log('state', 'Wake sequence engaged');
    } else {
      this.transitionTo(TarsState.LOOK, 1.5);
    }
  }

  public sleep() {
    this.returnHome();
    setTimeout(() => {
      if (this.state === TarsState.WALK) {
        this.transitionTo(TarsState.DOCK, 2.0);
      }
    }, 3000);
  }

  public moveTo(x: number, y: number) {
    this.physics.targetX = x;
    this.physics.targetY = y;
    this.physics.facing = x < this.physics.x ? 'left' : 'right';
    this.transitionTo(TarsState.WALK, 4.0);
  }

  public startMiniGame(game: MiniGameType) {
    this.activeMiniGame = game;
    this.lastUserActivityTime = Date.now();

    switch (game) {
      case MiniGameType.CURSOR_CHASE:
        this.mouseState.stage = 3;
        this.mouseState.chaseFatigue = 0;
        this.transitionTo(TarsState.RUN, 8.0);
        this.speak('Pursuit protocol initiated, Coop.');
        break;

      case MiniGameType.FOLLOW_ME:
        this.mouseState.stage = 3;
        this.transitionTo(TarsState.FOLLOW_CURSOR, 15.0);
        this.speak('Following your lead, Coop.');
        break;

      case MiniGameType.HIDE_AND_SEEK: {
        // Pick a corner or edge
        const hideSpots = [
          { x: 80, y: 80 },
          { x: this.containerBounds.width - 80, y: 80 },
          { x: 80, y: this.containerBounds.height - 120 },
          { x: this.containerBounds.width - 80, y: this.containerBounds.height - 120 },
        ];
        const spot = hideSpots[Math.floor(Math.random() * hideSpots.length)];
        this.moveTo(spot.x, spot.y);
        this.speak('Find me if you can, Coop.');
        break;
      }

      case MiniGameType.EXPLORE:
        this.roamToRandomLocation();
        this.speak('Exploring sector.');
        break;

      case MiniGameType.SECTOR_SURVEY:
        this.transitionTo(TarsState.MISSION, 6.0);
        this.speak('Conducting sector scan and alignment check.');
        break;
    }
  }

  public onUserClick(x: number, y: number, isDirectRobotClick: boolean) {
    this.lastUserActivityTime = Date.now();

    if (this.state === TarsState.SLEEP) {
      this.wake();
      return;
    }

    if (isDirectRobotClick) {
      const reactions = [
        () => {
          this.transitionTo(TarsState.LOOK, 1.8);
          audioEngine.playChirp();
          this.speak('Yes, Coop?');
        },
        () => {
          this.transitionTo(TarsState.CURIOUS, 2.2);
          audioEngine.playServo(0.15, 540, 0.6);
        },
        () => {
          this.transitionTo(TarsState.PLAYFUL, 2.5);
          audioEngine.playChirp();
        },
      ];
      reactions[Math.floor(Math.random() * reactions.length)]();
      return;
    }

    // Nearby click on desktop
    const dx = x - this.physics.x;
    const dy = y - this.physics.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 350) {
      if (Math.random() < 0.6) {
        this.moveTo(x, y);
      } else {
        this.physics.facing = dx < 0 ? 'left' : 'right';
        this.transitionTo(TarsState.LOOK, 1.8);
      }
    }
  }

  public onUserDoubleClick() {
    this.lastUserActivityTime = Date.now();
    this.transitionTo(TarsState.PLAYFUL, 3.0);
    audioEngine.playChirp();
    this.speak('Setting humor to 75%.');
  }

  public onMouseMove(x: number, y: number) {
    this.lastUserActivityTime = Date.now();
    this.mouseState.cursorX = x;
    this.mouseState.cursorY = y;
    this.mouseState.lastMoveTime = Date.now();

    // If sleeping and user moves actively nearby, wake up
    if (this.state === TarsState.SLEEP) {
      const dist = Math.hypot(x - this.physics.x, y - this.physics.y);
      if (dist < 150) {
        this.wake();
      }
    }
  }

  private evaluateInactivity(deltaTime: number) {
    if (!this.config.autoSleep) return;

    const inactiveMs = Date.now() - this.lastUserActivityTime;
    const inactiveMinutes = inactiveMs / 60000;

    // Inactivity thresholds
    if (inactiveMinutes >= this.config.sleepTimeoutMinutes && this.state !== TarsState.SLEEP && !this.isDocked) {
      this.log('behavior', `User inactive for ${Math.round(inactiveMinutes)}m. Returning home to sleep.`);
      this.returnHome();
      setTimeout(() => {
        if (!this.isDocked) {
          this.transitionTo(TarsState.DOCK, 2.0);
        }
      }, 4000);
    }
  }

  private updateMovement(deltaTime: number) {
    const dx = this.physics.targetX - this.physics.x;
    const dy = this.physics.targetY - this.physics.y;
    const dist = Math.hypot(dx, dy);
    this.physics.distanceToTarget = dist;

    const isMovingState = [
      TarsState.WALK,
      TarsState.RUN,
      TarsState.FOLLOW,
      TarsState.FOLLOW_CURSOR,
      TarsState.MISSION,
    ].includes(this.state);

    if (isMovingState && dist > 8) {
      this.physics.isMoving = true;
      const moveSpeed = this.state === TarsState.RUN ? this.physics.maxSpeed * 1.5 : this.physics.maxSpeed;

      const targetVx = (dx / dist) * moveSpeed;
      const targetVy = (dy / dist) * moveSpeed;

      // Smooth acceleration with inertia
      const accel = this.physics.acceleration * deltaTime;
      this.physics.vx += (targetVx - this.physics.vx) * Math.min(1.0, accel);
      this.physics.vy += (targetVy - this.physics.vy) * Math.min(1.0, accel);

      this.physics.x += this.physics.vx * deltaTime;
      this.physics.y += this.physics.vy * deltaTime;

      this.physics.speed = Math.hypot(this.physics.vx, this.physics.vy);
      if (Math.abs(this.physics.vx) > 5) {
        this.physics.facing = this.physics.vx < 0 ? 'left' : 'right';
      }

      // Check if arrived at target
      if (dist < 12) {
        if (Math.hypot(this.physics.x - this.dockPosition.x, this.physics.y - this.dockPosition.y) < 15) {
          if (!this.isDocked && this.state !== TarsState.DOCK) {
            this.transitionTo(TarsState.DOCK, 2.0);
          }
        }
      }
    } else {
      this.physics.isMoving = false;
      this.physics.vx *= this.physics.friction;
      this.physics.vy *= this.physics.friction;
      this.physics.speed = Math.hypot(this.physics.vx, this.physics.vy);
    }

    // Clamp within screen boundaries
    this.clampToScreenBoundaries();
  }

  private clampToScreenBoundaries() {
    const margin = 40 * this.physics.scale;
    const taskbarHeight = 44;

    const minX = margin;
    const maxX = this.containerBounds.width - margin;
    const minY = margin + 30;
    const maxY = this.containerBounds.height - margin - taskbarHeight;

    if (this.physics.x < minX) {
      this.physics.x = minX;
      this.physics.vx = 0;
      this.physics.targetX = minX + 60;
    } else if (this.physics.x > maxX) {
      this.physics.x = maxX;
      this.physics.vx = 0;
      this.physics.targetX = maxX - 60;
    }

    if (this.physics.y < minY) {
      this.physics.y = minY;
      this.physics.vy = 0;
      this.physics.targetY = minY + 60;
    } else if (this.physics.y > maxY) {
      this.physics.y = maxY;
      this.physics.vy = 0;
      this.physics.targetY = maxY - 60;
    }
  }

  public transitionTo(newState: TarsState, duration = 3.0, force = false) {
    if (!force && this.state !== newState) {
      const currentPri = STATE_PRIORITIES[this.state] || 0;
      const newPri = STATE_PRIORITIES[newState] || 0;
      if (newPri < currentPri && this.stateTimer < this.stateDuration) {
        // Block lower priority state interruption
        return false;
      }
    }

    this.state = newState;
    this.stateTimer = 0;
    this.stateDuration = duration;
    this.log('state', `State transition -> ${newState} (${duration.toFixed(1)}s)`);
    return true;
  }

  public forceStateOverride(state: TarsState | null) {
    this.forcedState = state;
    if (state) {
      this.transitionTo(state, 9999, true);
    } else {
      this.transitionTo(TarsState.IDLE, 2.0, true);
    }
  }

  private getRandomIdleTime(): number {
    if (this.config.personality === TarsPersonality.CALM) return 4.0 + Math.random() * 5.0;
    if (this.config.personality === TarsPersonality.PLAYFUL) return 1.5 + Math.random() * 2.5;
    if (this.config.personality === TarsPersonality.CURIOUS) return 2.0 + Math.random() * 3.0;
    if (this.config.personality === TarsPersonality.SLEEPY) return 3.5 + Math.random() * 4.0;
    return 3.0 + Math.random() * 3.0;
  }

  private speak(text: string, mood: 'normal' | 'curious' | 'playful' | 'alert' | 'docking' = 'normal') {
    if (this.onDialogueCallback) {
      this.onDialogueCallback(text, mood);
    }
    audioEngine.speak(text, this.config);
  }

  private log(type: 'state' | 'behavior' | 'audio' | 'api' | 'user', message: string) {
    const entry: TelemetryLog = {
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toLocaleTimeString(),
      type,
      message,
    };
    this.logs.unshift(entry);
    if (this.logs.length > 50) this.logs.pop();
    if (this.onLogCallback) {
      this.onLogCallback(entry);
    }
  }

  public getLogs(): TelemetryLog[] {
    return this.logs;
  }
}
