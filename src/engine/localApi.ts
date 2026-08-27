/**
 * TARS Mini - Local Inter-Process API Interface
 * Enables standalone offline operation, and allows future integration with the main TARS AI system.
 */

import { BehaviorEngine } from './behaviorEngine';
import { MiniGameType, TarsPersonality, TarsState } from '../types/tars';
import { audioEngine } from './audioEngine';

export interface TarsApiCommand {
  command:
    | 'wake'
    | 'sleep'
    | 'go_home'
    | 'move_to'
    | 'follow_cursor'
    | 'follow_user'
    | 'play'
    | 'stop'
    | 'alert'
    | 'mission'
    | 'celebrate'
    | 'look_at'
    | 'inspect'
    | 'set_behavior';
  params?: {
    x?: number;
    y?: number;
    game?: MiniGameType;
    personality?: TarsPersonality;
    message?: string;
    target?: string;
  };
}

export interface TarsApiResponse {
  success: boolean;
  message: string;
  currentState: TarsState;
  coordinates: { x: number; y: number };
  timestamp: string;
}

export class TarsLocalApi {
  private engine: BehaviorEngine;

  constructor(engine: BehaviorEngine) {
    this.engine = engine;
  }

  public execute(cmd: TarsApiCommand): TarsApiResponse {
    let message = '';
    let success = true;

    switch (cmd.command) {
      case 'wake':
        this.engine.wake();
        message = 'TARS Mini woke up successfully.';
        break;

      case 'sleep':
        this.engine.sleep();
        message = 'TARS Mini returning to dock for sleep.';
        break;

      case 'go_home':
        this.engine.returnHome();
        message = 'Navigating to docking station.';
        break;

      case 'move_to':
        if (cmd.params?.x !== undefined && cmd.params?.y !== undefined) {
          this.engine.moveTo(cmd.params.x, cmd.params.y);
          message = `Moving to coordinates (${cmd.params.x}, ${cmd.params.y})`;
        } else {
          success = false;
          message = 'Missing x,y coordinates';
        }
        break;

      case 'follow_cursor':
      case 'follow_user':
        this.engine.startMiniGame(MiniGameType.FOLLOW_ME);
        message = 'Cursor tracking initiated.';
        break;

      case 'play':
        this.engine.startMiniGame(cmd.params?.game || MiniGameType.CURSOR_CHASE);
        message = `Starting interactive game: ${cmd.params?.game || 'CURSOR_CHASE'}`;
        break;

      case 'stop':
        this.engine.forceStateOverride(null);
        this.engine.transitionTo(TarsState.IDLE, 3.0, true);
        message = 'All active commands halted. TARS is now IDLE.';
        break;

      case 'alert':
        this.engine.transitionTo(TarsState.ALERT, 4.0, true);
        audioEngine.playAlert();
        message = `Alert triggered: ${cmd.params?.message || 'General Alert'}`;
        break;

      case 'mission':
        this.engine.transitionTo(TarsState.MISSION, 6.0, true);
        message = 'Tactical mission mode activated.';
        break;

      case 'celebrate':
        this.engine.transitionTo(TarsState.SUCCESS, 3.5, true);
        message = 'Celebration routine engaged.';
        break;

      case 'look_at':
        if (cmd.params?.x !== undefined) {
          this.engine.physics.facing = cmd.params.x < this.engine.physics.x ? 'left' : 'right';
          this.engine.transitionTo(TarsState.LOOK, 3.0, true);
          message = `Looking toward (${cmd.params.x}, ${cmd.params.y ?? 0})`;
        }
        break;

      case 'inspect':
        this.engine.transitionTo(TarsState.INSPECT, 3.5, true);
        message = `Inspecting ${cmd.params?.target || 'target area'}`;
        break;

      case 'set_behavior':
        if (cmd.params?.personality) {
          this.engine.updateConfig({
            ...this.engine.config,
            personality: cmd.params.personality,
          });
          message = `Personality adjusted to ${cmd.params.personality}`;
        }
        break;

      default:
        success = false;
        message = `Unknown command: ${(cmd as { command: string }).command}`;
    }

    return {
      success,
      message,
      currentState: this.engine.state,
      coordinates: {
        x: Math.round(this.engine.physics.x),
        y: Math.round(this.engine.physics.y),
      },
      timestamp: new Date().toISOString(),
    };
  }
}
