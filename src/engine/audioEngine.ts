/**
 * TARS Mini - Procedural Audio Engine
 * Pure Web Audio API synthesized mechanical, hydraulic, and telemetry sound effects.
 * 100% offline, zero external sound asset dependencies.
 */

import { TarsConfig } from '../types/tars';

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private movementGain: GainNode | null = null;
  private interactionGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private isInitialized = false;

  public init() {
    if (this.isInitialized) return;
    try {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
      
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);

      this.movementGain = this.ctx.createGain();
      this.movementGain.gain.setValueAtTime(0.6, this.ctx.currentTime);
      this.movementGain.connect(this.masterGain);

      this.interactionGain = this.ctx.createGain();
      this.interactionGain.gain.setValueAtTime(0.7, this.ctx.currentTime);
      this.interactionGain.connect(this.masterGain);

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(0.4, this.ctx.currentTime);
      this.ambientGain.connect(this.masterGain);

      this.isInitialized = true;
    } catch {
      console.warn('Web Audio API not supported or blocked by browser policy');
    }
  }

  private ensureContext(): boolean {
    if (!this.isInitialized || !this.ctx) {
      this.init();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return !!this.ctx && !!this.masterGain;
  }

  public updateVolumes(config: TarsConfig) {
    if (!this.ensureContext() || !this.ctx) return;
    const now = this.ctx.currentTime;
    
    if (!config.soundEnabled) {
      this.masterGain?.gain.setValueAtTime(0, now);
      return;
    }

    this.masterGain?.gain.setTargetAtTime(config.masterVolume, now, 0.05);
    this.movementGain?.gain.setTargetAtTime(config.movementVolume, now, 0.05);
    this.interactionGain?.gain.setTargetAtTime(config.interactionVolume, now, 0.05);
    this.ambientGain?.gain.setTargetAtTime(config.ambientVolume, now, 0.05);
  }

  /**
   * Subtle mechanical footstep / module ground contact
   */
  public playStep(intensity = 0.8, pitchMod = 1.0) {
    if (!this.ensureContext() || !this.ctx || !this.movementGain) return;
    const now = this.ctx.currentTime;

    // 1. Low frequency tactile mechanical thud
    const osc = this.ctx.createOscillator();
    const oscGain = this.ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(110 * pitchMod, now);
    osc.frequency.exponentialRampToValueAtTime(32 * pitchMod, now + 0.08);

    oscGain.gain.setValueAtTime(0.35 * intensity, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(oscGain);
    oscGain.connect(this.movementGain);

    osc.start(now);
    osc.stop(now + 0.1);

    // 2. High metallic micro-latch friction
    const noiseBuffer = this.createWhiteNoiseBuffer(0.03);
    if (noiseBuffer) {
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1800 * pitchMod, now);
      filter.Q.setValueAtTime(4.0, now);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.12 * intensity, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      noiseSource.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.movementGain);

      noiseSource.start(now);
      noiseSource.stop(now + 0.04);
    }
  }

  /**
   * Hydraulic servo motor articulation hum
   */
  public playServo(duration = 0.15, frequency = 440, intensity = 0.5) {
    if (!this.ensureContext() || !this.ctx || !this.movementGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(frequency, now);
    osc.frequency.linearRampToValueAtTime(frequency * 0.92, now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.linearRampToValueAtTime(400, now + duration);

    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(0.08 * intensity, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.movementGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /**
   * Mechanical joint click / latch alignment
   */
  public playJointClick(intensity = 0.6) {
    if (!this.ensureContext() || !this.ctx || !this.movementGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.025);

    gain.gain.setValueAtTime(0.15 * intensity, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(gain);
    gain.connect(this.movementGain);

    osc.start(now);
    osc.stop(now + 0.035);
  }

  /**
   * Magnetic Dock Lock
   */
  public playDockLock() {
    if (!this.ensureContext() || !this.ctx || !this.interactionGain) return;
    const now = this.ctx.currentTime;

    // Pneumatic clank
    this.playStep(1.2, 0.7);

    // Magnetic seal hum
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(88, now + 0.05);
    osc.frequency.linearRampToValueAtTime(55, now + 0.4);

    gain.gain.setValueAtTime(0.2, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    osc.connect(gain);
    gain.connect(this.interactionGain);

    osc.start(now + 0.05);
    osc.stop(now + 0.5);

    // High confirmation micro-tone
    this.playTone(880, 0.08, 0.1, now + 0.15);
  }

  /**
   * Magnetic Undock Release
   */
  public playUndock() {
    if (!this.ensureContext() || !this.ctx || !this.interactionGain) return;
    const now = this.ctx.currentTime;

    // Decompression release whoosh
    const noiseBuffer = this.createWhiteNoiseBuffer(0.12);
    if (noiseBuffer) {
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(200, now + 0.12);

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.18, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      noiseSource.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(this.interactionGain);

      noiseSource.start(now);
      noiseSource.stop(now + 0.13);
    }

    this.playServo(0.2, 520, 0.7);
  }

  /**
   * Wake-up Telemetry Harmonic Chime
   */
  public playWake() {
    if (!this.ensureContext() || !this.ctx || !this.interactionGain) return;
    const now = this.ctx.currentTime;
    const tones = [330, 440, 554, 659]; // E4, A4, C#5, E5
    tones.forEach((freq, idx) => {
      this.playTone(freq, 0.18, 0.12, now + idx * 0.09);
    });
    this.playServo(0.35, 380, 0.6);
  }

  /**
   * Sleep / Standby Power-down
   */
  public playSleep() {
    if (!this.ensureContext() || !this.ctx || !this.interactionGain) return;
    const now = this.ctx.currentTime;
    const tones = [659, 554, 440, 220];
    tones.forEach((freq, idx) => {
      this.playTone(freq, 0.22, 0.1, now + idx * 0.11);
    });
  }

  /**
   * Industrial Alert
   */
  public playAlert() {
    if (!this.ensureContext() || !this.ctx || !this.interactionGain) return;
    const now = this.ctx.currentTime;
    this.playTone(987, 0.1, 0.2, now);
    this.playTone(987, 0.14, 0.22, now + 0.14);
  }

  /**
   * Scanner telemetry pulse
   */
  public playScan() {
    if (!this.ensureContext() || !this.ctx || !this.interactionGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(1400, now + 0.08);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.interactionGain);

    osc.start(now);
    osc.stop(now + 0.1);
  }

  /**
   * Curious / Interactive Chirp
   */
  public playChirp() {
    if (!this.ensureContext() || !this.ctx || !this.interactionGain) return;
    const now = this.ctx.currentTime;
    this.playTone(587, 0.06, 0.15, now);
    this.playTone(784, 0.08, 0.12, now + 0.06);
  }

  /**
   * Helper to play pure harmonic tone
   */
  private playTone(freq: number, duration: number, vol: number, startTime: number) {
    if (!this.ctx || !this.interactionGain) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.interactionGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  /**
   * Generate lightweight white noise buffer for friction / air releases
   */
  private createWhiteNoiseBuffer(duration: number): AudioBuffer | null {
    if (!this.ctx) return null;
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  /**
   * Speech Synthesis for TARS (Addressing Coop)
   */
  public speak(text: string, config?: TarsConfig) {
    if (!window.speechSynthesis) return;
    if (config && !config.voiceEnabled) return;

    window.speechSynthesis.cancel(); // Cancel any existing speech

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = config ? config.voicePitch : 0.8;
    utterance.rate = config ? config.voiceRate : 0.95;
    utterance.volume = config && config.soundEnabled ? config.interactionVolume * config.masterVolume : 0.7;

    // Look for a calm, professional voice if available
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => 
      v.lang.startsWith('en') && (v.name.includes('Samantha') || v.name.includes('Victoria') || v.name.includes('Female') || v.name.includes('Google UK English Female') || v.name.includes('Zira'))
    );
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    window.speechSynthesis.speak(utterance);
  }
}

export const audioEngine = new AudioEngine();
