export type BreathPhase = 'inhale' | 'holdIn' | 'exhale' | 'holdOut' | 'idle' | 'getReady';

export type GuidedSessionDuration = 'unlimited' | '3min' | '5min' | '10min' | '15min' | '20min' | '30min' | '60min' | 'custom';

export interface BreathTiming {
  inhale: number;
  holdIn: number;
  exhale: number;
  holdOut: number;
}

export type TimingPresetName = 
  | 'box' 
  | 'relax' 
  | 'deep' 
  | 'awake' 
  | 'custom'
  | 'nadi'
  | 'kapalabhati'
  | 'samavritti'
  | 'ujjayi'
  | 'customA'
  | 'customB'
  | 'customC';

export type SoundType = 'calm' | 'nature' | '963hz' | 'off';

export type IntensityLevel = 'low' | 'medium' | 'high';

export type SoundCueType = 'chime' | 'drop' | 'windchime' | 'none';

export interface SessionLog {
  id: string;
  timestamp: string; // ISO string
  durationMinutes: number;
  durationSeconds: number;
  breathsCount: number;
  intensity: 'low' | 'medium' | 'high';
  avgHeartRateBefore: number;
  avgHeartRateAfter: number;
  hrvBefore: number; // in ms
  hrvAfter: number;  // in ms
  caloriesBurned: number;
  mood?: string;       // e.g. 'calm', 'energized', 'light', 'focused', 'sleepy'
  notes?: string;      // custom reflection notes
  presetName?: string; // technique preset used
}

