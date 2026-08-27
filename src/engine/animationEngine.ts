/**
 * TARS Mini - Kinematics & Animation Engine
 * Procedural articulation for the 4-module monolithic body of TARS.
 */

import { PillarModulePose, RobotPose, TarsState } from '../types/tars';
import { audioEngine } from './audioEngine';

export class AnimationEngine {
  private cycleTime = 0;
  private currentPose: RobotPose;
  private targetPose: RobotPose;
  private lastStepIndex = -1;
  private soundCooldown = 0;

  constructor() {
    this.currentPose = this.createDefaultPose();
    this.targetPose = this.createDefaultPose();
  }

  public createDefaultPose(): RobotPose {
    return {
      modules: [
        this.createModulePose(0),
        this.createModulePose(1),
        this.createModulePose(2),
        this.createModulePose(3),
      ],
      bodyTilt: 0,
      bodyRoll: 0,
      bodyElevation: 0,
      groundShadowScale: 1,
      groundShadowOpacity: 0.6,
      facing: 'front',
      subtleBreathing: 0,
    };
  }

  private createModulePose(index: number): PillarModulePose {
    return {
      index,
      offsetY: 0,
      offsetX: 0,
      rotation: 0,
      pivotX: 50,
      pivotY: 90,
      tiltX: 0,
      tiltY: 0,
      statusLedActive: true,
      statusColor: 'cyan',
      statusIntensity: 0.8,
    };
  }

  /**
   * Main update function called each animation frame (deltaTime in seconds)
   */
  public update(
    deltaTime: number,
    state: TarsState,
    speedMultiplier: number,
    facing: 'left' | 'right' | 'front',
    cursorAngle = 0,
    cursorDistance = 999
  ): RobotPose {
    this.cycleTime += deltaTime * speedMultiplier;
    this.soundCooldown = Math.max(0, this.soundCooldown - deltaTime);

    // Compute raw procedural target pose based on active state
    const rawTarget = this.computeStatePose(state, this.cycleTime, facing, cursorAngle, cursorDistance);

    // Smoothly interpolate current pose toward target pose for realistic mechanical inertia
    const blendRate = Math.min(1.0, deltaTime * 14); // Responsiveness factor
    this.currentPose = this.interpolatePose(this.currentPose, rawTarget, blendRate);

    return this.currentPose;
  }

  private computeStatePose(
    state: TarsState,
    time: number,
    facing: 'left' | 'right' | 'front',
    cursorAngle: number,
    cursorDistance: number
  ): RobotPose {
    const pose = this.createDefaultPose();
    pose.facing = facing;
    const directionSign = facing === 'left' ? -1 : 1;

    switch (state) {
      case TarsState.IDLE: {
        // Subtle rhythmic micro-breathing & periodic weight shift
        const breath = Math.sin(time * 1.5) * 1.5;
        const shift = Math.sin(time * 0.4) * 2;
        pose.subtleBreathing = breath;
        pose.bodyTilt = Math.sin(time * 0.3) * 0.8;
        
        pose.modules[0].offsetY = -breath * 0.5 + shift * 0.3;
        pose.modules[1].offsetY = -breath;
        pose.modules[2].offsetY = -breath;
        pose.modules[3].offsetY = -breath * 0.5 - shift * 0.3;

        pose.modules[1].statusIntensity = 0.6 + Math.sin(time * 2) * 0.3;
        pose.modules[2].statusIntensity = 0.6 + Math.sin(time * 2) * 0.3;

        // Periodic micro joint calibration click
        if (Math.sin(time * 0.25) > 0.99 && this.soundCooldown === 0) {
          audioEngine.playJointClick(0.3);
          this.soundCooldown = 1.2;
        }
        break;
      }

      case TarsState.WALK: {
        // Authentic 4-pillar robotic stride
        // Outer pillars (0 & 3) vs Inner pillars (1 & 2) alternate
        const walkFreq = 5.2;
        const phase = (time * walkFreq) % (Math.PI * 2);
        const strideLift = 14; // px
        const strideAngle = 18 * directionSign; // degrees

        // Sine wave for leg cycle
        const sinOuter = Math.sin(phase);
        const sinInner = Math.sin(phase + Math.PI);

        // Ground contact & stride
        pose.modules[0].offsetY = sinOuter > 0 ? -sinOuter * strideLift : 0;
        pose.modules[3].offsetY = sinOuter > 0 ? -sinOuter * strideLift : 0;
        pose.modules[0].rotation = sinOuter * strideAngle;
        pose.modules[3].rotation = sinOuter * strideAngle;

        pose.modules[1].offsetY = sinInner > 0 ? -sinInner * strideLift : 0;
        pose.modules[2].offsetY = sinInner > 0 ? -sinInner * strideLift : 0;
        pose.modules[1].rotation = sinInner * strideAngle;
        pose.modules[2].rotation = sinInner * strideAngle;

        // Body pitch lean into forward velocity + vertical bounce
        pose.bodyTilt = 4 * directionSign;
        pose.bodyElevation = Math.abs(Math.sin(phase * 2)) * 3;
        pose.groundShadowScale = 1.0 - pose.bodyElevation * 0.05;

        // Trigger footstep sound at phase crossings
        const currentStep = phase < Math.PI ? 0 : 1;
        if (currentStep !== this.lastStepIndex && this.soundCooldown === 0) {
          this.lastStepIndex = currentStep;
          audioEngine.playStep(0.7, 1.0);
          audioEngine.playServo(0.08, 420, 0.4);
          this.soundCooldown = 0.18;
        }
        break;
      }

      case TarsState.RUN: {
        // High speed stride / mechanical sprint
        const runFreq = 8.5;
        const phase = (time * runFreq) % (Math.PI * 2);
        const strideLift = 22;
        const strideAngle = 28 * directionSign;

        const sinOuter = Math.sin(phase);
        const sinInner = Math.sin(phase + Math.PI);

        pose.modules[0].offsetY = sinOuter > 0 ? -sinOuter * strideLift : 0;
        pose.modules[3].offsetY = sinOuter > 0 ? -sinOuter * strideLift : 0;
        pose.modules[0].rotation = sinOuter * strideAngle;
        pose.modules[3].rotation = sinOuter * strideAngle;

        pose.modules[1].offsetY = sinInner > 0 ? -sinInner * strideLift : 0;
        pose.modules[2].offsetY = sinInner > 0 ? -sinInner * strideLift : 0;
        pose.modules[1].rotation = sinInner * strideAngle;
        pose.modules[2].rotation = sinInner * strideAngle;

        pose.bodyTilt = 10 * directionSign;
        pose.bodyElevation = Math.abs(Math.sin(phase * 2)) * 6;
        pose.groundShadowScale = 1.1;

        const currentStep = phase < Math.PI ? 0 : 1;
        if (currentStep !== this.lastStepIndex && this.soundCooldown === 0) {
          this.lastStepIndex = currentStep;
          audioEngine.playStep(0.9, 1.2);
          audioEngine.playServo(0.06, 520, 0.6);
          this.soundCooldown = 0.12;
        }
        break;
      }

      case TarsState.TURN: {
        // Column arc shift for pivoting
        const turnFreq = 4.0;
        const phase = time * turnFreq;
        pose.bodyTilt = Math.sin(phase) * 3;
        pose.bodyRoll = Math.cos(phase) * 4 * directionSign;

        pose.modules[0].rotation = Math.sin(phase) * 12 * directionSign;
        pose.modules[1].rotation = Math.sin(phase + 0.8) * 8 * directionSign;
        pose.modules[2].rotation = Math.sin(phase + 1.6) * 8 * directionSign;
        pose.modules[3].rotation = Math.sin(phase + 2.4) * 12 * directionSign;

        if (Math.sin(phase) > 0.9 && this.soundCooldown === 0) {
          audioEngine.playStep(0.5, 1.1);
          audioEngine.playServo(0.1, 480, 0.4);
          this.soundCooldown = 0.25;
        }
        break;
      }

      case TarsState.LOOK: {
        // Center sensor columns slide up and tilt slightly toward point of interest
        const lookTension = Math.sin(time * 2.0);
        pose.modules[1].offsetY = -12 - lookTension * 4;
        pose.modules[2].offsetY = -12 - lookTension * 4;
        pose.modules[0].offsetY = 0;
        pose.modules[3].offsetY = 0;

        pose.bodyTilt = Math.sin(time * 1.5) * 5;
        pose.modules[1].statusIntensity = 1.0;
        pose.modules[2].statusIntensity = 1.0;
        break;
      }

      case TarsState.LISTEN: {
        // Columns lock, one outer module articulates like a sensory antenna
        pose.modules[0].rotation = -8;
        pose.modules[3].rotation = 8;
        pose.modules[1].offsetY = -6;
        pose.modules[2].offsetY = -6;
        pose.modules[1].statusIntensity = 0.9;
        pose.modules[2].statusIntensity = 0.9;
        break;
      }

      case TarsState.CURIOUS: {
        // Asymmetric column elevation + curious head tilt
        const wobble = Math.sin(time * 3.0) * 3;
        pose.bodyTilt = -10 * directionSign + wobble;
        pose.modules[0].offsetY = -4;
        pose.modules[1].offsetY = -18 + wobble * 0.8;
        pose.modules[2].offsetY = -10;
        pose.modules[3].offsetY = 0;
        pose.modules[1].rotation = -6 * directionSign;
        pose.modules[2].rotation = -3 * directionSign;
        pose.modules[1].statusColor = 'cyan';
        pose.modules[1].statusIntensity = 1.0;
        break;
      }

      case TarsState.PLAYFUL: {
        // Dynamic column wave / pinwheel tumble flourish
        const waveFreq = 7.0;
        for (let i = 0; i < 4; i++) {
          const modPhase = time * waveFreq + i * 0.9;
          pose.modules[i as 0 | 1 | 2 | 3].offsetY = Math.sin(modPhase) * 16;
          pose.modules[i as 0 | 1 | 2 | 3].rotation = Math.cos(modPhase) * 14;
          pose.modules[i as 0 | 1 | 2 | 3].statusIntensity = 0.5 + Math.abs(Math.sin(modPhase)) * 0.5;
        }
        pose.bodyElevation = Math.abs(Math.sin(time * 4)) * 8;
        pose.bodyTilt = Math.sin(time * 3.5) * 12;

        if (Math.sin(time * 4) > 0.95 && this.soundCooldown === 0) {
          audioEngine.playServo(0.12, 600, 0.5);
          audioEngine.playJointClick(0.5);
          this.soundCooldown = 0.22;
        }
        break;
      }

      case TarsState.FOLLOW:
      case TarsState.FOLLOW_CURSOR: {
        // Eager forward tracking with gait and subtle head turn towards cursor
        const walkFreq = 6.0;
        const phase = (time * walkFreq) % (Math.PI * 2);
        const strideLift = 16;
        const strideAngle = 22 * directionSign;

        const sinOuter = Math.sin(phase);
        const sinInner = Math.sin(phase + Math.PI);

        pose.modules[0].offsetY = sinOuter > 0 ? -sinOuter * strideLift : 0;
        pose.modules[3].offsetY = sinOuter > 0 ? -sinOuter * strideLift : 0;
        pose.modules[0].rotation = sinOuter * strideAngle;
        pose.modules[3].rotation = sinOuter * strideAngle;

        pose.modules[1].offsetY = sinInner > 0 ? -sinInner * strideLift : 0;
        pose.modules[2].offsetY = sinInner > 0 ? -sinInner * strideLift : 0;
        pose.modules[1].rotation = sinInner * strideAngle;
        pose.modules[2].rotation = sinInner * strideAngle;

        // Lean slightly toward cursor
        const angleLean = Math.max(-15, Math.min(15, cursorAngle * 0.3));
        pose.bodyTilt = 6 * directionSign + angleLean;

        const currentStep = phase < Math.PI ? 0 : 1;
        if (currentStep !== this.lastStepIndex && this.soundCooldown === 0) {
          this.lastStepIndex = currentStep;
          audioEngine.playStep(0.7, 1.05);
          this.soundCooldown = 0.16;
        }
        break;
      }

      case TarsState.INSPECT: {
        // Top-down scan pose: body tilts forward, inner columns tilt down
        const scanCycle = Math.sin(time * 2.5);
        pose.bodyTilt = 18 * directionSign;
        pose.modules[1].offsetY = -14 + scanCycle * 3;
        pose.modules[2].offsetY = -14 + scanCycle * 3;
        pose.modules[0].rotation = -10 * directionSign;
        pose.modules[3].rotation = 10 * directionSign;
        pose.modules[1].statusColor = 'amber';
        pose.modules[2].statusColor = 'amber';
        pose.modules[1].statusIntensity = 1.0;
        pose.modules[2].statusIntensity = 1.0;

        if (Math.abs(scanCycle) > 0.98 && this.soundCooldown === 0) {
          audioEngine.playScan();
          this.soundCooldown = 0.4;
        }
        break;
      }

      case TarsState.THINK: {
        // Rhythmic sequential column taps
        const step = Math.floor((time * 4) % 4);
        for (let i = 0; i < 4; i++) {
          pose.modules[i as 0 | 1 | 2 | 3].offsetY = i === step ? -6 : 0;
        }
        pose.bodyTilt = -4 * directionSign;
        pose.modules[1].statusColor = 'amber';
        pose.modules[2].statusColor = 'amber';
        break;
      }

      case TarsState.ALERT: {
        // Rigid monolithic shield: all modules locked together, amber/red pulsing
        pose.bodyTilt = 0;
        pose.modules.forEach(m => {
          m.offsetY = 0;
          m.rotation = 0;
          m.statusColor = 'red';
          m.statusIntensity = 0.7 + Math.sin(time * 8) * 0.3;
        });
        break;
      }

      case TarsState.CONFUSED: {
        // Alternating micro-pivots & jitter
        const jitter = Math.sin(time * 12) * 2;
        pose.modules[0].rotation = -10 + jitter;
        pose.modules[1].rotation = 12 - jitter;
        pose.modules[2].rotation = -8 + jitter;
        pose.modules[3].rotation = 10 - jitter;
        pose.modules[1].statusColor = 'amber';
        pose.modules[2].statusColor = 'amber';
        break;
      }

      case TarsState.MISSION: {
        // Tactical high-cadence stride
        const missionFreq = 6.8;
        const phase = (time * missionFreq) % (Math.PI * 2);
        const strideLift = 18;
        const strideAngle = 24 * directionSign;

        pose.modules[0].offsetY = Math.sin(phase) > 0 ? -Math.sin(phase) * strideLift : 0;
        pose.modules[3].offsetY = Math.sin(phase) > 0 ? -Math.sin(phase) * strideLift : 0;
        pose.modules[0].rotation = Math.sin(phase) * strideAngle;
        pose.modules[3].rotation = Math.sin(phase) * strideAngle;

        pose.modules[1].offsetY = Math.sin(phase + Math.PI) > 0 ? -Math.sin(phase + Math.PI) * strideLift : 0;
        pose.modules[2].offsetY = Math.sin(phase + Math.PI) > 0 ? -Math.sin(phase + Math.PI) * strideLift : 0;
        pose.modules[1].rotation = Math.sin(phase + Math.PI) * strideAngle;
        pose.modules[2].rotation = Math.sin(phase + Math.PI) * strideAngle;

        pose.bodyTilt = 8 * directionSign;
        pose.modules[1].statusColor = 'cyan';
        pose.modules[2].statusColor = 'cyan';
        pose.modules[1].statusIntensity = 1.0;
        pose.modules[2].statusIntensity = 1.0;
        break;
      }

      case TarsState.SUCCESS: {
        // Synchronized celebratory ripple
        for (let i = 0; i < 4; i++) {
          const ripple = Math.sin(time * 6 + i * 1.2);
          pose.modules[i as 0 | 1 | 2 | 3].offsetY = ripple * 12;
          pose.modules[i as 0 | 1 | 2 | 3].statusColor = 'green';
          pose.modules[i as 0 | 1 | 2 | 3].statusIntensity = 0.9;
        }
        pose.bodyElevation = Math.abs(Math.sin(time * 3)) * 6;
        break;
      }

      case TarsState.ERROR: {
        pose.modules[0].rotation = -14;
        pose.modules[1].rotation = 6;
        pose.modules[2].rotation = -8;
        pose.modules[3].rotation = 12;
        pose.modules.forEach(m => {
          m.statusColor = 'red';
          m.statusIntensity = 1.0;
        });
        break;
      }

      case TarsState.SLEEP: {
        // Fully docked, monolithic, slow deep breathing pulse
        pose.bodyTilt = 0;
        pose.bodyElevation = -4; // Settled flush into dock
        pose.modules.forEach(m => {
          m.offsetY = 0;
          m.rotation = 0;
          m.statusColor = 'cyan';
          m.statusIntensity = 0.15 + Math.sin(time * 0.8) * 0.15; // Dim pulse
        });
        pose.groundShadowOpacity = 0.3;
        break;
      }

      case TarsState.WAKE: {
        // Telescoping extension from dock
        const progress = Math.min(1.0, (time * 1.5) % 2.5);
        pose.bodyElevation = -4 + progress * 4;
        pose.modules[1].offsetY = -progress * 8;
        pose.modules[2].offsetY = -progress * 8;
        pose.modules[1].statusIntensity = progress;
        pose.modules[2].statusIntensity = progress;
        break;
      }

      case TarsState.DOCK: {
        // Aligning and folding down into dock
        const dockProgress = Math.sin(time * 2.0);
        pose.bodyTilt = 0;
        pose.modules[0].offsetY = Math.max(0, dockProgress * 4);
        pose.modules[3].offsetY = Math.max(0, dockProgress * 4);
        pose.modules[1].offsetY = 0;
        pose.modules[2].offsetY = 0;
        pose.modules[1].statusColor = 'cyan';
        pose.modules[2].statusColor = 'cyan';
        break;
      }

      case TarsState.UNDOCK: {
        // Release locks, step out
        pose.bodyElevation = 2;
        pose.modules[1].offsetY = -6;
        pose.modules[2].offsetY = -6;
        pose.modules[0].rotation = 8 * directionSign;
        pose.modules[3].rotation = 8 * directionSign;
        break;
      }

      case TarsState.HIDDEN: {
        pose.groundShadowOpacity = 0;
        pose.modules.forEach(m => {
          m.statusIntensity = 0;
        });
        break;
      }
    }

    return pose;
  }

  /**
   * Smooth linear & angular interpolation between poses
   */
  private interpolatePose(from: RobotPose, to: RobotPose, factor: number): RobotPose {
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const interpolatedModules = from.modules.map((mFrom, i) => {
      const mTo = to.modules[i];
      return {
        ...mTo,
        offsetY: lerp(mFrom.offsetY, mTo.offsetY, factor),
        offsetX: lerp(mFrom.offsetX, mTo.offsetX, factor),
        rotation: lerp(mFrom.rotation, mTo.rotation, factor),
        tiltX: lerp(mFrom.tiltX, mTo.tiltX, factor),
        tiltY: lerp(mFrom.tiltY, mTo.tiltY, factor),
        statusIntensity: lerp(mFrom.statusIntensity, mTo.statusIntensity, factor),
      };
    }) as [PillarModulePose, PillarModulePose, PillarModulePose, PillarModulePose];

    return {
      modules: interpolatedModules,
      bodyTilt: lerp(from.bodyTilt, to.bodyTilt, factor),
      bodyRoll: lerp(from.bodyRoll, to.bodyRoll, factor),
      bodyElevation: lerp(from.bodyElevation, to.bodyElevation, factor),
      groundShadowScale: lerp(from.groundShadowScale, to.groundShadowScale, factor),
      groundShadowOpacity: lerp(from.groundShadowOpacity, to.groundShadowOpacity, factor),
      facing: to.facing,
      subtleBreathing: lerp(from.subtleBreathing, to.subtleBreathing, factor),
    };
  }
}
