/**
 * Custom Web Audio Synth Engine for Breathing Meditation
 * Synthesizes high-quality soundscapes (Calm pad, Nature waves),
 * aesthetic transitions (Chimes, Water drops), and ultra-low frequency simulated haptics.
 */

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private isInitialized = false;

  // Master Gain Nodes
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  // Sound Sources
  private ambientSource: {
    oscillators: OscillatorNode[];
    filter: BiquadFilterNode;
    lfo?: OscillatorNode;
    lfoGain?: GainNode;
    noiseSource?: AudioBufferSourceNode;
    noiseFilter?: BiquadFilterNode;
    noiseLFO?: OscillatorNode;
    noiseLFOGain?: GainNode;
  } | null = null;

  // Current states
  private currentAmbientType: 'calm' | 'nature' | 'om' | 'off' = 'off';
  private currentIntensity: 'low' | 'medium' | 'high' = 'medium';
  private ambientVolume = 0.5;
  private sfxVolume = 0.6;

  constructor() {
    // Lazy initialize to bypass initial autoplay restrictions
  }

  public init() {
    if (this.isInitialized) return;

    try {
      // Support legacy webkitAudioContext
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      
      // Setup master gains
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(this.ambientVolume, this.ctx.currentTime);
      this.ambientGain.connect(this.ctx.destination);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.setValueAtTime(this.sfxVolume, this.ctx.currentTime);
      this.sfxGain.connect(this.ctx.destination);

      _testAudioUnlock(this.ctx);

      this.isInitialized = true;
      console.log('Audio Engine initialized successfully');
    } catch (e) {
      console.error('Failed to initialize AudioContext:', e);
    }
  }

  public setAmbientVolume(vol: number) {
    this.ambientVolume = Math.max(0, Math.min(1, vol));
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setTargetAtTime(this.ambientVolume, this.ctx.currentTime, 0.1);
    }
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.1);
    }
  }

  public getAmbientType() {
    return this.currentAmbientType;
  }

  public getIntensity() {
    return this.currentIntensity;
  }

  // Generate Brownian Noise for wave sounds
  private createBrownNoiseBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error('AudioContext not ready');
    const bufferSize = 4 * this.ctx.sampleRate; // 4 seconds
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Brownian motion integration formula
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 4.0; // Volume compensation
    }
    return noiseBuffer;
  }

  /**
   * Start custom synthesizers matching a specific intensity and atmosphere
   */
  public startAmbient(type: 'calm' | 'nature' | '963hz' | 'off', intensity: 'low' | 'medium' | 'high' = 'medium') {
    this.init();
    if (!this.ctx || !this.ambientGain) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    // Keep background soundtrack 100% continuous & unbroken if already playing
    if (this.currentAmbientType === type && this.currentIntensity === intensity && this.ambientSource) {
      return;
    }

    // Stop current ambient sound first with a quick slide
    this.stopAmbient(0.3);

    this.currentAmbientType = type;
    this.currentIntensity = intensity;

    if (type === 'off') return;

    const t = this.ctx.currentTime;

    if (type === 'calm') {
      // Base frequencies corresponding to intensities
      // Low: deep comforting intervals (F major / drone)
      // Medium: warm centered intervals (A minor / drone)
      // High: alert focused intervals (C major / drone)
      let frequencies = [110.0, 165.0, 220.0, 330.0]; // Low pitch (A2, E3, A3, E4)
      if (intensity === 'medium') {
        frequencies = [130.81, 196.0, 261.63, 392.00]; // Medium pitch (C3, G3, C4, G4)
      } else if (intensity === 'high') {
        frequencies = [164.81, 246.94, 329.63, 493.88]; // High pitch (E3, B3, E4, B4)
      }

      const oscillators: OscillatorNode[] = [];
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      
      // Low: deep warm filter; High: dynamic open filter
      const baseCutoff = intensity === 'low' ? 350 : intensity === 'medium' ? 450 : 600;
      filter.Q.value = 1.5;
      filter.frequency.setValueAtTime(baseCutoff, t);
      filter.connect(this.ambientGain);

      // Assemble synthesizer pad
      frequencies.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        // Stagger detuning to create a lush landscape
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq + (Math.random() * 2 - 1) * 0.3, t);

        // Individual gains
        const targetVol = idx === 0 ? 0.35 : idx === 1 ? 0.25 : 0.15;
        oscGain.gain.setValueAtTime(0, t);
        oscGain.gain.linearRampToValueAtTime(targetVol, t + 1.5); // Fade-in

        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start(t);
        oscillators.push(osc);
      });

      // LFO to slowly sweep filter cutoff and create breathing soundscapes
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(0.08, t); // Ultra slow breathing sweep
      lfoGain.gain.setValueAtTime(baseCutoff * 0.4, t); // modulate 40% of cutoff frequency

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start(t);

      this.ambientSource = { oscillators, filter, lfo, lfoGain };

    } else if (type === '963hz') {
      // Pure 963 Hz Solfeggio Divine Consciousness Frequency (Crown Chakra Activation)
      const baseFreq = 963.0; // 963 Hz Divine Frequency
      const oscillators: OscillatorNode[] = [];
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.value = 2.0;
      filter.frequency.setValueAtTime(1400, t);
      filter.connect(this.ambientGain);

      // Solfeggio harmonics & warmth (963Hz fundamental, 481.5Hz sub-octave, 1444.5Hz fifth sheen)
      const solfeggioTones = [
        { freq: 963.0, type: 'sine', vol: 0.45 },   // 963Hz Solfeggio fundamental
        { freq: 481.5, type: 'sine', vol: 0.25 },   // Sub-octave warmth
        { freq: 1444.5, type: 'sine', vol: 0.12 },  // Upper fifth celestial sheen
        { freq: 528.0, type: 'sine', vol: 0.10 }   // 528Hz Miracle frequency overtone
      ];

      solfeggioTones.forEach((tone) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        osc.type = tone.type as OscillatorType;
        const detune = (Math.random() * 2 - 1) * 0.15;
        osc.frequency.setValueAtTime(tone.freq + detune, t);

        oscGain.gain.setValueAtTime(0, t);
        oscGain.gain.linearRampToValueAtTime(tone.vol * 0.5, t + 2.0); // Smooth fade in

        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start(t);
        oscillators.push(osc);
      });

      // Slow 0.05Hz LFO filter modulation for ethereal ambient swell
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(0.05, t);
      lfoGain.gain.setValueAtTime(300, t);

      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start(t);

      this.ambientSource = { oscillators, filter, lfo, lfoGain };

    } else if (type === 'nature') {
      // Wave soundscape synthesized from Brownian Noise
      const noiseBuffer = this.createBrownNoiseBuffer();
      const noiseSource = this.ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'lowpass';
      
      // Filter sweep determines intensity sound
      // Low: deep thunder ocean swells
      // Medium: classic sandy shore sound
      // High: breezy light seaside rustle
      const filterMin = intensity === 'low' ? 180 : intensity === 'medium' ? 260 : 400;
      const filterMax = intensity === 'low' ? 450 : intensity === 'medium' ? 650 : 1000;
      
      noiseFilter.frequency.setValueAtTime(filterMin, t);

      const noiseGainNode = this.ctx.createGain();
      noiseGainNode.gain.setValueAtTime(0, t);
      noiseGainNode.gain.linearRampToValueAtTime(0.4, t + 1.5); // Fade-in

      noiseSource.connect(noiseFilter);
      noiseFilter.connect(noiseGainNode);
      noiseGainNode.connect(this.ambientGain);
      noiseSource.start(t);

      // Slow LFO simulating continuous waves rolling in and out
      const noiseLFO = this.ctx.createOscillator();
      const noiseLFOGain = this.ctx.createGain();
      noiseLFO.frequency.setValueAtTime(0.09, t); // Waves roll speed (approx 5-6 BPM equivalents)
      noiseLFOGain.gain.setValueAtTime((filterMax - filterMin) / 2, t);

      // Hook up LFO to filter frequency
      noiseLFO.connect(noiseLFOGain);
      noiseLFOGain.connect(noiseFilter.frequency);
      noiseLFO.start(t);

      // Additional background ocean hum chord (faint 55Hz)
      const humOsc = this.ctx.createOscillator();
      const humGain = this.ctx.createGain();
      humOsc.frequency.setValueAtTime(55.0, t); // F1
      humOsc.type = 'sine';
      humGain.gain.setValueAtTime(0, t);
      humGain.gain.linearRampToValueAtTime(intensity === 'low' ? 0.15 : 0.05, t + 2);
      humOsc.connect(humGain);
      humGain.connect(this.ambientGain);
      humOsc.start(t);

      this.ambientSource = {
        oscillators: [humOsc],
        filter: noiseFilter,
        noiseSource,
        noiseFilter,
        noiseLFO,
        noiseLFOGain
      };
    }
  }

  public stopAmbient(fadeOutDuration = 0.5) {
    if (!this.ctx || !this.ambientSource) return;

    const t = this.ctx.currentTime;
    
    // Smoothly fade out everything
    if (this.ambientSource.noiseSource) {
      try {
        this.ambientSource.noiseSource.stop(t + fadeOutDuration);
      } catch (e) {}
    }

    this.ambientSource.oscillators.forEach(osc => {
      try {
        osc.stop(t + fadeOutDuration);
      } catch (e) {}
    });

    if (this.ambientSource.lfo) {
      try { this.ambientSource.lfo.stop(t + fadeOutDuration); } catch (e) {}
    }
    if (this.ambientSource.noiseLFO) {
      try { this.ambientSource.noiseLFO.stop(t + fadeOutDuration); } catch (e) {}
    }

    this.ambientSource = null;
    this.currentAmbientType = 'off';
  }

  /**
   * Sound cue: Pristine Hindu Temple Bell with shimmering, beating bronze resonance
   */
  public playChime(phase: 'inhale' | 'holdIn' | 'exhale' | 'holdOut' | 'idle' = 'idle') {
    this.init();
    if (!this.ctx || !this.sfxGain) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;
    
    // Base frequency for the bell (A4 / 440Hz or 432Hz is a beautiful temple bell tuning)
    let baseFreq = 432.0; // Auspicious standard
    if (this.currentIntensity === 'low') {
      baseFreq = 324.0; // Deeper resonant temple bell
    } else if (this.currentIntensity === 'high') {
      baseFreq = 512.0; // Higher clear ringing bell
    }

    // Hindu Temple Bell has sharp strike, rich metallic overtones (non-harmonic multipliers),
    // and a slow beating ring (slightly detuned frequencies to create acoustic phase beating).
    let overtones = [
      { mult: 1.0, type: 'sine' as OscillatorType, vol: 0.35, detune: 0 },
      { mult: 1.0, type: 'sine' as OscillatorType, vol: 0.15, detune: 1.5 }, // Creating acoustic beating shimmer!
      { mult: 2.0, type: 'triangle' as OscillatorType, vol: 0.25, detune: -0.5 },
      { mult: 2.76, type: 'sine' as OscillatorType, vol: 0.2, detune: 2.0 }, // Metallic inharmonic
      { mult: 3.41, type: 'sine' as OscillatorType, vol: 0.15, detune: -1.0 }, // Metallic inharmonic
      { mult: 4.59, type: 'sine' as OscillatorType, vol: 0.1, detune: 0.5 },  // High silver ring
      { mult: 0.5, type: 'sine' as OscillatorType, vol: 0.15, detune: 0 }     // Sub-hum of the bell body (Ghenta)
    ];

    // Tailor the strike parameters and decay based on the breath phase
    let decayTime = 5.0; // Long lingering temple bell resonance
    let strikeGain = 0.25; // Good present volume
    
    if (phase === 'inhale') {
      // Bright, ascending, ringing alert
      decayTime = 4.8;
      strikeGain = 0.22;
    } else if (phase === 'holdIn' || phase === 'holdOut') {
      // Gentle, softer gong resonance for holding
      decayTime = 4.5;
      strikeGain = 0.15;
    } else if (phase === 'exhale') {
      // Deeper, extremely relaxing release bell
      baseFreq = baseFreq * 0.85; // Drop pitch slightly
      decayTime = 6.0; // Extra long decay for deep relaxation
      strikeGain = 0.28;
    }

    const chimeGain = this.ctx.createGain();
    chimeGain.gain.setValueAtTime(0, t);
    // Instantaneous sharp strike attack characteristic of a metal clapper hitting bronze
    chimeGain.gain.linearRampToValueAtTime(strikeGain, t + 0.005);
    // Exponential decay to simulate physical vibration dampening in bronze
    chimeGain.gain.exponentialRampToValueAtTime(0.0001, t + decayTime);
    chimeGain.connect(this.sfxGain);

    overtones.forEach(over => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();

      osc.type = over.type;
      osc.frequency.setValueAtTime(baseFreq * over.mult, t);
      // Detuning creates that beautiful, shimmering, beating resonance of a hand-cast temple bell
      osc.detune.setValueAtTime(over.detune * 100, t);

      oscGain.gain.setValueAtTime(over.vol, t);

      osc.connect(oscGain);
      oscGain.connect(chimeGain);
      osc.start(t);
      osc.stop(t + decayTime + 0.5);
    });
  }

  /**
   * Sound cue: Pristine Water Drop customized per breathing phase
   */
  public playWaterDrop(phase: 'inhale' | 'holdIn' | 'exhale' | 'holdOut' | 'idle' = 'idle') {
    this.init();
    if (!this.ctx || !this.sfxGain) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;

    let startFreq = 500;
    let endFreq = 950;
    if (this.currentIntensity === 'low') {
      startFreq = 400;
      endFreq = 750;
    } else if (this.currentIntensity === 'high') {
      startFreq = 650;
      endFreq = 1200;
    }

    // Modify ranges according to phase for distinctive profiles
    if (phase === 'inhale') {
      // Soft ascending splash
      startFreq = startFreq * 0.9;
      endFreq = endFreq * 1.1;
    } else if (phase === 'holdIn' || phase === 'holdOut') {
      // Extremely quick, high frequency tiny light mist droplet
      startFreq = startFreq * 1.25;
      endFreq = startFreq * 1.35;
    } else if (phase === 'exhale') {
      // Deeper, larger-sounding slow drop signaling release
      startFreq = startFreq * 0.7;
      endFreq = endFreq * 0.75;
    }

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const dropGain = this.ctx.createGain();

    osc.type = 'sine';
    
    // Rapidly modulate frequency upwards inside a tiny fraction of a second to reproduce the splash
    osc.frequency.setValueAtTime(startFreq, t);
    osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.15);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1200, t);

    // Let's make it calmer and softer than original 0.4 gain
    const gainMultiplier = phase === 'exhale' ? 0.08 : phase === 'inhale' ? 0.07 : 0.05;

    // Exponential sound envelope
    dropGain.gain.setValueAtTime(0, t);
    dropGain.gain.linearRampToValueAtTime(gainMultiplier, t + 0.005);
    dropGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);

    osc.connect(filter);
    filter.connect(dropGain);
    dropGain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + 0.45);
  }

  /**
   * Sound cue: Gentle, shimmering Wind-Chime synthesized with staggered metallic high-pitched notes
   */
  public playWindChime(phase: 'inhale' | 'holdIn' | 'exhale' | 'holdOut' | 'idle' = 'idle') {
    this.init();
    if (!this.ctx || !this.sfxGain) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;

    // Wind chimes consist of several small metal tubes or glass pieces chiming in a gentle breeze
    // We trigger 4 staggered chimes with slightly different delays, pitches, and decay times.
    let scaleMult = 1.0;
    if (this.currentIntensity === 'low') {
      scaleMult = 0.85; // Deeper wooden or thick glass chime
    } else if (this.currentIntensity === 'high') {
      scaleMult = 1.15; // Higher crystal chime
    }

    // Different chord profiles according to breath phase for acoustic guidance
    let notes = [1800, 2200, 2400, 2700]; // Neutral chord
    if (phase === 'inhale') {
      // Ascending bright notes (Inspiratory surge)
      notes = [1600, 2000, 2400, 2900];
    } else if (phase === 'exhale') {
      // Descending soothing notes (Expiratory release)
      notes = [2500, 2100, 1800, 1400];
    } else if (phase === 'holdIn' || phase === 'holdOut') {
      // Stable, hovering chord
      notes = [1900, 2300, 2300, 1900];
    }

    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      
      const noteFreq = freq * scaleMult;
      const delay = idx * 0.12; // Staggered delays create the flutter wind effect
      const chimeTime = t + delay;
      
      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = 'triangle'; // Triangle provides clean tone with soft overtones
      osc.frequency.setValueAtTime(noteFreq, chimeTime);
      // Detune a tiny bit to make it less dry
      osc.detune.setValueAtTime((Math.random() * 2 - 1) * 8, chimeTime);

      filter.type = 'highpass';
      filter.frequency.setValueAtTime(400, chimeTime);

      oscGain.gain.setValueAtTime(0, chimeTime);
      oscGain.gain.linearRampToValueAtTime(0.08, chimeTime + 0.005);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, chimeTime + 1.2);

      osc.connect(filter);
      filter.connect(oscGain);
      oscGain.connect(this.sfxGain);

      osc.start(chimeTime);
      osc.stop(chimeTime + 1.3);
    });
  }

  /**
   * Triggers a simulated low-frequency haptic thump
   */
  public playHapticThump(intensity: 'low' | 'medium' | 'high' = 'medium') {
    this.init();
    if (!this.ctx || !this.sfxGain) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;

    // Use extreme low pitch (sub-bass 48Hz - 58Hz) that creates physical rumble on earbuds
    const freq = intensity === 'low' ? 45 : intensity === 'medium' ? 52 : 62;
    const duration = 0.08;

    const osc = this.ctx.createOscillator();
    const thumpGain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    thumpGain.gain.setValueAtTime(0, t);
    thumpGain.gain.linearRampToValueAtTime(0.8, t + 0.005);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    osc.connect(thumpGain);
    thumpGain.connect(this.sfxGain);

    osc.start(t);
    osc.stop(t + duration * 1.5);
  }

  /**
   * Browser hardware level haptic vibration
   */
  public triggerVibration(pattern: number[] = [100]) {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        console.warn('Physical local vibration failed:', e);
      }
    }
  }

  /**
   * Majestic Temple Bell symphony on session completion
   */
  public playTempleBellCompletion() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const t = this.ctx.currentTime;
    const rootFreq = 384.0; 
    const multipliers = [1.0, 1.25, 1.5, 1.875]; 

    multipliers.forEach((chordMult, chordIdx) => {
      const baseFreq = rootFreq * chordMult;
      const delay = chordIdx * 0.35;
      const bellTime = t + delay;

      const chimeGain = this.ctx!.createGain();
      chimeGain.gain.setValueAtTime(0, bellTime);
      chimeGain.gain.linearRampToValueAtTime(0.18, bellTime + 0.008);
      chimeGain.gain.exponentialRampToValueAtTime(0.0001, bellTime + 4.5);
      chimeGain.connect(this.sfxGain!);

      let overtones = [
        { mult: 1.0, type: 'sine' as OscillatorType, vol: 0.35, detune: 0 },
        { mult: 1.0, type: 'sine' as OscillatorType, vol: 0.15, detune: 1.5 },
        { mult: 2.0, type: 'triangle' as OscillatorType, vol: 0.2, detune: -0.5 },
        { mult: 2.76, type: 'sine' as OscillatorType, vol: 0.12, detune: 2.0 },
        { mult: 0.5, type: 'sine' as OscillatorType, vol: 0.15, detune: 0 }
      ];

      overtones.forEach(over => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();

        osc.type = over.type;
        osc.frequency.setValueAtTime(baseFreq * over.mult, bellTime);
        osc.detune.setValueAtTime(over.detune * 100, bellTime);

        oscGain.gain.setValueAtTime(over.vol, bellTime);

        osc.connect(oscGain);
        oscGain.connect(chimeGain);
        osc.start(bellTime);
        osc.stop(bellTime + 5.0);
      });
    });
  }

  /**
   * Gentle, shimmering Soft Chime cascade
   */
  public playSoftChimeCompletion() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const t = this.ctx.currentTime;
    const notes = [880.0, 987.77, 1174.66, 1318.51, 1567.98, 1760.0]; 
    notes.forEach((freq, idx) => {
      const delay = idx * 0.15;
      const chimeTime = t + delay;

      const osc = this.ctx!.createOscillator();
      const oscGain = this.ctx!.createGain();
      const filter = this.ctx!.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, chimeTime);
      osc.detune.setValueAtTime((Math.random() * 2 - 1) * 12, chimeTime);

      filter.type = 'highpass';
      filter.frequency.setValueAtTime(300, chimeTime);

      oscGain.gain.setValueAtTime(0, chimeTime);
      oscGain.gain.linearRampToValueAtTime(0.06, chimeTime + 0.01);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, chimeTime + 2.5);

      osc.connect(filter);
      filter.connect(oscGain);
      oscGain.connect(this.sfxGain!);

      osc.start(chimeTime);
      osc.stop(chimeTime + 2.6);
    });
  }

  /**
   * Sweeping, comforting Nature Wave using Brownian Noise
   */
  public playNatureWaveCompletion() {
    this.init();
    if (!this.ctx || !this.sfxGain) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const t = this.ctx.currentTime;
    const duration = 5.0; 

    let noiseBuffer: AudioBuffer;
    try {
      noiseBuffer = this.createBrownNoiseBuffer();
    } catch (e) {
      return;
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(150, t);
    filter.frequency.exponentialRampToValueAtTime(800, t + 2.2); 
    filter.frequency.exponentialRampToValueAtTime(120, t + duration); 

    const waveGain = this.ctx.createGain();
    waveGain.gain.setValueAtTime(0, t);
    waveGain.gain.linearRampToValueAtTime(0.28, t + 2.2); 
    waveGain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    const highpass = this.ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.setValueAtTime(250, t);

    noiseSource.connect(filter);
    filter.connect(highpass);
    highpass.connect(waveGain);
    waveGain.connect(this.sfxGain);

    noiseSource.start(t);
    noiseSource.stop(t + duration + 0.5);
  }

  /**
   * Web Haptics trigger for mobile physical vibration feedback
   */
  public triggerHaptic(type: 'inhale' | 'hold' | 'exhale' | 'chime') {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        if (type === 'inhale') {
          navigator.vibrate([15, 30, 20]);
        } else if (type === 'hold') {
          navigator.vibrate([40]);
        } else if (type === 'exhale') {
          navigator.vibrate([30, 20, 10]);
        } else if (type === 'chime') {
          navigator.vibrate([50, 50, 50]);
        }
      } catch (e) {}
    }
  }
}

/**
 * Multiplatform mobile unlock helper for modern/legacy browsers
 */
function _testAudioUnlock(ctx: AudioContext) {
  const unlockEvents = ['touchstart', 'click', 'keydown'];
  const unlock = () => {
    if (ctx.state === 'suspended') {
      ctx.resume().then(() => {
        unlockEvents.forEach(evt => document.removeEventListener(evt, unlock));
      });
    } else {
      unlockEvents.forEach(evt => document.removeEventListener(evt, unlock));
    }
  };
  unlockEvents.forEach(evt => document.addEventListener(evt, unlock, { passive: true }));
}

// Singleton global instance so music maintains consistency across screen config toggles
export const globalAudio = new AudioEngine();
