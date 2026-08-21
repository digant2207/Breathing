import React from 'react';
import { 
  BreathTiming, 
  TimingPresetName, 
  SoundType, 
  IntensityLevel, 
  SoundCueType,
  GuidedSessionDuration
} from '../types';
import { 
  Sliders, 
  Wind, 
  Music, 
  Volume2, 
  Sparkles, 
  Zap, 
  Tv, 
  HelpCircle,
  Timer,
  Smartphone,
  Palette,
  Trophy
} from 'lucide-react';

interface SettingsPanelProps {
  timingMode: 'custom' | 'bpm';
  timing: BreathTiming;
  setTiming: (newTiming: BreathTiming) => void;
  bpm: number;
  setBpm: (newBpm: number) => void;
  bpmPattern: 'symmetrical' | 'box';
  setBpmPattern: (pattern: 'symmetrical' | 'box') => void;
  preset: TimingPresetName;
  applyPreset: (name: TimingPresetName) => void;
  soundType: SoundType;
  setSoundType: (sound: SoundType) => void;
  intensity: IntensityLevel;
  setIntensity: (level: IntensityLevel) => void;
  soundCue: SoundCueType;
  setSoundCue: (cue: SoundCueType) => void;
  duration: GuidedSessionDuration;
  setDuration: (dur: GuidedSessionDuration) => void;
  wakeLockActive: boolean;
  requestLock: () => void;
  releaseLock: () => void;
  hapticEnabled: boolean;
  setHapticEnabled: (enabled: boolean) => void;
  subAudioHaptic: boolean;
  setSubAudioHaptic: (enabled: boolean) => void;
  customA: BreathTiming;
  customB: BreathTiming;
  customC: BreathTiming;
  savePreset: (slot: 'customA' | 'customB' | 'customC') => void;
  sessionCompleteSound: 'temple_bell' | 'soft_chime' | 'nature_wave';
  setSessionCompleteSound: (sound: 'temple_bell' | 'soft_chime' | 'nature_wave') => void;
  themeColor: 'teal' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose';
  setThemeColor: (color: 'teal' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose') => void;
  designStyle: 'galaxy' | 'aurora' | 'nebula' | 'geometry' | 'minimal';
  setDesignStyle: (style: 'galaxy' | 'aurora' | 'nebula' | 'geometry' | 'minimal') => void;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  timingMode,
  timing,
  setTiming,
  bpm,
  setBpm,
  bpmPattern,
  setBpmPattern,
  preset,
  applyPreset,
  soundType,
  setSoundType,
  intensity,
  setIntensity,
  soundCue,
  setSoundCue,
  duration,
  setDuration,
  wakeLockActive,
  requestLock,
  releaseLock,
  hapticEnabled,
  setHapticEnabled,
  subAudioHaptic,
  setSubAudioHaptic,
  customA,
  customB,
  customC,
  savePreset,
  sessionCompleteSound,
  setSessionCompleteSound,
  themeColor,
  setThemeColor,
  designStyle,
  setDesignStyle
}) => {

  const updateTimingField = (field: keyof BreathTiming, value: number) => {
    setTiming({
      ...timing,
      [field]: value,
    });
  };

  return (
    <div className="w-full space-y-6">
      
      {/* 1. SEED SESSIONS / MODE tabs */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
          <div className="flex items-center space-x-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold tracking-wide text-slate-200">Session Mode</h2>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-mono font-bold px-2 py-0.5 rounded-full uppercase">
            {timingMode === 'bpm' ? 'Guided BPM' : 'Custom Seconds'}
          </span>
        </div>

        {/* GUIDED MODE SEPARATION SLIDERS */}
        {timingMode === 'custom' ? (
          <div className="space-y-4">
            {/* Quick Presets Grid */}
            <div className="space-y-3 pb-3">
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold font-mono block">Classical Pranayama Techniques</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="preset-box-btn"
                  onClick={() => applyPreset('box')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-left flex flex-col justify-between ${
                    preset === 'box'
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-semibold text-[11px] tracking-wide">Box Breathing</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">4s • 4s • 4s • 4s</span>
                </button>
                <button
                  id="preset-relax-btn"
                  onClick={() => applyPreset('relax')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-left flex flex-col justify-between ${
                    preset === 'relax'
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-semibold text-[11px] tracking-wide">Calm Mind</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">4s • 2s • 4s • 2s</span>
                </button>
                <button
                  id="preset-deep-btn"
                  onClick={() => applyPreset('deep')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-left flex flex-col justify-between ${
                    preset === 'deep'
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-semibold text-[11px] tracking-wide">Deep Sleep (4-7-8)</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">4s • 7s • 8s • 0s</span>
                </button>
                <button
                  id="preset-awake-btn"
                  onClick={() => applyPreset('awake')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-left flex flex-col justify-between ${
                    preset === 'awake'
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-semibold text-[11px] tracking-wide">Awake (Soma)</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">6s • 2s • 7s • 0s</span>
                </button>
                <button
                  id="preset-nadi-btn"
                  onClick={() => applyPreset('nadi')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-left flex flex-col justify-between ${
                    preset === 'nadi'
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-semibold text-[11px] tracking-wide">Nadi Shodhana</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">4s • 16s • 8s • 0s</span>
                </button>
                <button
                  id="preset-kapalabhati-btn"
                  onClick={() => applyPreset('kapalabhati')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-left flex flex-col justify-between ${
                    preset === 'kapalabhati'
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-semibold text-[11px] tracking-wide">Kapalabhati Boost</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">2s • 0s • 2s • 0s</span>
                </button>
                <button
                  id="preset-samavritti-btn"
                  onClick={() => applyPreset('samavritti')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-left flex flex-col justify-between ${
                    preset === 'samavritti'
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-semibold text-[11px] tracking-wide">Sama Vritti</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">5s • 5s • 5s • 5s</span>
                </button>
                <button
                  id="preset-ujjayi-btn"
                  onClick={() => applyPreset('ujjayi')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-left flex flex-col justify-between ${
                    preset === 'ujjayi'
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-semibold text-[11px] tracking-wide">Ujjayi Calm</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">6s • 6s • 6s • 0s</span>
                </button>
              </div>
            </div>

            {/* Custom Memory Slots */}
            <div className="space-y-3 pt-3 border-t border-slate-850/40">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold font-mono block">Your Custom Slots</span>
                <span className="text-[9px] text-slate-600 font-mono uppercase font-semibold">Offline Savable</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  id="preset-customA-btn"
                  onClick={() => applyPreset('customA')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-center flex flex-col justify-center items-center ${
                    preset === 'customA'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-lg shadow-emerald-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-bold text-[11px] tracking-wide">Custom A</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">
                    {customA.inhale}•{customA.holdIn}•{customA.exhale}•{customA.holdOut}
                  </span>
                </button>
                <button
                  id="preset-customB-btn"
                  onClick={() => applyPreset('customB')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-center flex flex-col justify-center items-center ${
                    preset === 'customB'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-lg shadow-emerald-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-bold text-[11px] tracking-wide">Custom B</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">
                    {customB.inhale}•{customB.holdIn}•{customB.exhale}•{customB.holdOut}
                  </span>
                </button>
                <button
                  id="preset-customC-btn"
                  onClick={() => applyPreset('customC')}
                  className={`text-xs py-2 px-3 rounded-xl transition-all border text-center flex flex-col justify-center items-center ${
                    preset === 'customC'
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 shadow-lg shadow-emerald-950/10'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-700/60'
                  }`}
                >
                  <span className="font-bold text-[11px] tracking-wide">Custom C</span>
                  <span className="text-[9px] text-slate-500 font-mono mt-0.5">
                    {customC.inhale}•{customC.holdIn}•{customC.exhale}•{customC.holdOut}
                  </span>
                </button>
              </div>

              {/* Action save current pattern to selected slot */}
              <div className="bg-slate-950/80 p-2.5 rounded-xl border border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 mt-1.5 animate-in fade-in duration-300">
                <span className="text-[9.5px] text-slate-400 font-medium text-center sm:text-left leading-normal">
                  Adjust sliders, then save as preset slot:
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => savePreset('customA')}
                    className="px-2.5 py-1.5 rounded-lg text-[9.5px] font-bold uppercase tracking-wider bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-emerald-400 hover:text-white transition-all active:scale-95"
                    title="Save current slider timings to Custom Slot A"
                  >
                    Save A
                  </button>
                  <button
                    type="button"
                    onClick={() => savePreset('customB')}
                    className="px-2.5 py-1.5 rounded-lg text-[9.5px] font-bold uppercase tracking-wider bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-emerald-400 hover:text-white transition-all active:scale-95"
                    title="Save current slider timings to Custom Slot B"
                  >
                    Save B
                  </button>
                  <button
                    type="button"
                    onClick={() => savePreset('customC')}
                    className="px-2.5 py-1.5 rounded-lg text-[9.5px] font-bold uppercase tracking-wider bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-emerald-400 hover:text-white transition-all active:scale-95"
                    title="Save current slider timings to Custom Slot C"
                  >
                    Save C
                  </button>
                </div>
              </div>
            </div>

            {/* Custom Sliders & Filling Blanks */}
            <div className="space-y-4 pt-2">
              {/* Inhale */}
              <div className="p-3 bg-slate-950/40 rounded-2xl border border-slate-900/50 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] tracking-wider text-teal-400 font-semibold font-display">Inhale Duration</label>
                  <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800/80 focus-within:border-teal-500/60 rounded-xl p-1 shadow-inner">
                    <button
                      type="button"
                      onClick={() => updateTimingField('inhale', Math.min(60, Math.max(2, parseFloat((timing.inhale - 0.5).toFixed(1)))))}
                      className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="2"
                      max="60"
                      step="0.5"
                      value={timing.inhale}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) {
                          updateTimingField('inhale', Math.min(60, Math.max(2, val)));
                        }
                      }}
                      className="w-12 bg-transparent text-center text-xs font-mono font-bold text-teal-300 outline-none p-0 border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-[10px] text-slate-500 pr-1.5 font-mono select-none">s</span>
                    <button
                      type="button"
                      onClick={() => updateTimingField('inhale', Math.min(60, Math.max(2, parseFloat((timing.inhale + 0.5).toFixed(1)))))}
                      className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id="slider-inhale"
                  type="range"
                  min="2"
                  max="60"
                  step="0.5"
                  value={timing.inhale}
                  onChange={(e) => updateTimingField('inhale', parseFloat(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #2dd4bf 0%, #2dd4bf ${((timing.inhale - 2) / (60 - 2)) * 100}%, #020617 ${((timing.inhale - 2) / (60 - 2)) * 100}%, #020617 100%)`
                  }}
                  className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-teal-400"
                />
              </div>

              {/* Hold Inside */}
              <div className="p-3 bg-slate-950/40 rounded-2xl border border-slate-900/50 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] tracking-wider text-blue-400 font-semibold font-display">Hold Inside</label>
                  <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800/80 focus-within:border-blue-500/60 rounded-xl p-1 shadow-inner">
                    <button
                      type="button"
                      onClick={() => updateTimingField('holdIn', Math.min(60, Math.max(0, parseFloat((timing.holdIn - 0.5).toFixed(1)))))}
                      className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="0"
                      max="60"
                      step="0.5"
                      value={timing.holdIn}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) {
                          updateTimingField('holdIn', Math.min(60, Math.max(0, val)));
                        }
                      }}
                      className="w-12 bg-transparent text-center text-xs font-mono font-bold text-blue-300 outline-none p-0 border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-[10px] text-slate-500 pr-1.5 font-mono select-none">s</span>
                    <button
                      type="button"
                      onClick={() => updateTimingField('holdIn', Math.min(60, Math.max(0, parseFloat((timing.holdIn + 0.5).toFixed(1)))))}
                      className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id="slider-hold-in"
                  type="range"
                  min="0"
                  max="60"
                  step="0.5"
                  value={timing.holdIn}
                  onChange={(e) => updateTimingField('holdIn', parseFloat(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #60a5fa 0%, #60a5fa ${((timing.holdIn - 0) / (60 - 0)) * 100}%, #020617 ${((timing.holdIn - 0) / (60 - 0)) * 100}%, #020617 100%)`
                  }}
                  className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-blue-450"
                />
              </div>

              {/* Exhale */}
              <div className="p-3 bg-slate-950/40 rounded-2xl border border-slate-900/50 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] tracking-wider text-violet-400 font-semibold font-display">Exhale Duration</label>
                  <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800/80 focus-within:border-violet-500/60 rounded-xl p-1 shadow-inner">
                    <button
                      type="button"
                      onClick={() => updateTimingField('exhale', Math.min(60, Math.max(2, parseFloat((timing.exhale - 0.5).toFixed(1)))))}
                      className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="2"
                      max="60"
                      step="0.5"
                      value={timing.exhale}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) {
                          updateTimingField('exhale', Math.min(60, Math.max(2, val)));
                        }
                      }}
                      className="w-12 bg-transparent text-center text-xs font-mono font-bold text-violet-300 outline-none p-0 border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-[10px] text-slate-500 pr-1.5 font-mono select-none">s</span>
                    <button
                      type="button"
                      onClick={() => updateTimingField('exhale', Math.min(60, Math.max(2, parseFloat((timing.exhale + 0.5).toFixed(1)))))}
                      className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id="slider-exhale"
                  type="range"
                  min="2"
                  max="60"
                  step="0.5"
                  value={timing.exhale}
                  onChange={(e) => updateTimingField('exhale', parseFloat(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #a78bfa 0%, #a78bfa ${((timing.exhale - 2) / (60 - 2)) * 100}%, #020617 ${((timing.exhale - 2) / (60 - 2)) * 100}%, #020617 100%)`
                  }}
                  className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-violet-400"
                />
              </div>

              {/* Hold Outside */}
              <div className="p-3 bg-slate-950/40 rounded-2xl border border-slate-900/50 space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] tracking-wider text-zinc-400 font-semibold font-display">Hold Outside (Rest)</label>
                  <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800/80 focus-within:border-zinc-500/60 rounded-xl p-1 shadow-inner">
                    <button
                      type="button"
                      onClick={() => updateTimingField('holdOut', Math.min(60, Math.max(0, parseFloat((timing.holdOut - 0.5).toFixed(1)))))}
                      className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="0"
                      max="60"
                      step="0.5"
                      value={timing.holdOut}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!isNaN(val)) {
                          updateTimingField('holdOut', Math.min(60, Math.max(0, val)));
                        }
                      }}
                      className="w-12 bg-transparent text-center text-xs font-mono font-bold text-zinc-300 outline-none p-0 border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <span className="text-[10px] text-slate-500 pr-1.5 font-mono select-none">s</span>
                    <button
                      type="button"
                      onClick={() => updateTimingField('holdOut', Math.min(60, Math.max(0, parseFloat((timing.holdOut + 0.5).toFixed(1)))))}
                      className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                    >
                      +
                    </button>
                  </div>
                </div>
                <input
                  id="slider-hold-out"
                  type="range"
                  min="0"
                  max="60"
                  step="0.5"
                  value={timing.holdOut}
                  onChange={(e) => updateTimingField('holdOut', parseFloat(e.target.value))}
                  style={{
                    background: `linear-gradient(to right, #71717a 0%, #71717a ${((timing.holdOut - 0) / (60 - 0)) * 100}%, #020617 ${((timing.holdOut - 0) / (60 - 0)) * 100}%, #020617 100%)`
                  }}
                  className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-zinc-500"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* BPM Slider & Filling Blank */}
            <div className="p-3 bg-slate-950/40 rounded-2xl border border-slate-900/50 space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-1.5">
                  <Wind className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  <label className="text-[11px] tracking-wider text-slate-300 font-semibold font-display">Target Breaths per Minute</label>
                </div>
                <div className="flex items-center space-x-1 bg-slate-950 border border-slate-800/80 focus-within:border-teal-500/60 rounded-xl p-1 shadow-inner">
                  <button
                    type="button"
                    onClick={() => setBpm(Math.min(40, Math.max(3, bpm - 1)))}
                    className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="3"
                    max="40"
                    step="1"
                    value={bpm}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (!isNaN(val)) {
                        setBpm(Math.min(40, Math.max(3, val)));
                      }
                    }}
                    className="w-10 bg-transparent text-center text-xs font-mono font-bold text-teal-300 outline-none p-0 border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <span className="text-[9px] text-slate-500 pr-1.5 font-mono select-none">bpm</span>
                  <button
                    type="button"
                    onClick={() => setBpm(Math.min(40, Math.max(3, bpm + 1)))}
                    className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-850 active:bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center font-bold text-sm transition-all shadow-md"
                  >
                    +
                  </button>
                </div>
              </div>
              <input
                id="slider-bpm"
                type="range"
                min="3"
                max="40"
                value={bpm}
                onChange={(e) => setBpm(parseInt(e.target.value))}
                style={{
                  background: `linear-gradient(to right, #2dd4bf 0%, #2dd4bf ${((bpm - 3) / (40 - 3)) * 100}%, #020617 ${((bpm - 3) / (40 - 3)) * 100}%, #020617 100%)`
                }}
                className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-teal-400"
              />
              <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                <span>Slow (3 bpm)</span>
                <span>Calm (6-12 bpm)</span>
                <span>Active (15-40 bpm)</span>
              </div>
            </div>

            {/* Pattern subdivision */}
            <div className="space-y-2 pt-1 border-t border-slate-800/40">
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold font-display block">Guided Subdivision Pattern</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="pattern-symmetrical-btn"
                  onClick={() => setBpmPattern('symmetrical')}
                  className={`text-xs p-2.5 rounded-xl border transition-all text-center ${
                    bpmPattern === 'symmetrical'
                      ? 'bg-teal-500/10 border-teal-500/40 text-teal-200 font-medium'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400'
                  }`}
                >
                  Symmetrical
                  <span className="block text-[8px] opacity-60 font-mono mt-0.5">Inhale & Exhale Only</span>
                </button>
                <button
                  id="pattern-box-btn"
                  onClick={() => setBpmPattern('box')}
                  className={`text-xs p-2.5 rounded-xl border transition-all text-center ${
                    bpmPattern === 'box'
                      ? 'bg-teal-500/10 border-teal-500/40 text-teal-200 font-medium'
                      : 'bg-slate-950/40 border-slate-800/40 text-slate-400'
                  }`}
                >
                  Balanced Box
                  <span className="block text-[8px] opacity-60 font-mono mt-0.5">Four Symmetrical Phases</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. AUDIO & FOCUS INTENSITY PANEL */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
          <div className="flex items-center space-x-2">
            <Music className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold tracking-wide text-slate-200">Audio & Environment</h2>
          </div>
        </div>

        {/* Ambient Sound choice */}
        <div id="ambient-sound-selection" className="space-y-2">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 font-display flex items-center space-x-1.5">
            <Volume2 className="w-3.5 h-3.5 text-slate-500" />
            <span>Background Soundtrack</span>
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            {(['calm', 'nature', '963hz', 'off'] as SoundType[]).map((type) => (
              <button
                key={type}
                id={`sound-btn-${type}`}
                onClick={() => setSoundType(type)}
                className={`text-[11px] py-2 px-1.5 rounded-xl transition-all border text-center capitalize truncate ${
                  soundType === type
                    ? 'bg-pink-500/10 border-pink-500/40 text-pink-300 font-semibold'
                    : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-800'
                }`}
              >
                {type === 'off' ? 'Mute' : type === '963hz' ? '963Hz Crown' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Focus Intensity Slider (Low, Medium, High preset) */}
        <div id="focus-intensity-selection" className="space-y-2 pt-1">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 font-display flex items-center space-x-1.5">
            <Zap className="w-3.5 h-3.5 text-slate-500" />
            <span>Sound Intensity Preset</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['low', 'medium', 'high'] as IntensityLevel[]).map((level) => (
              <button
                key={level}
                id={`intensity-btn-${level}`}
                onClick={() => setIntensity(level)}
                className={`text-xs py-2 px-1 rounded-xl transition-all border text-center ${
                  intensity === level
                    ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-semibold'
                    : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-800'
                }`}
              >
                <span className="capitalize">{level}</span>
                <span className="block text-[8px] opacity-40 font-mono">
                  {level === 'low' ? 'Deep' : level === 'medium' ? 'Warm' : 'Bright'}
                </span>
              </button>
            ))}
          </div>
          <p className="text-[9px] text-slate-500 font-light leading-relaxed">
            Changing intensity dynamically adapts the frequency, harmonics, and volume parameters of our warm pad synthesizers for your primary mind state.
          </p>
        </div>

        {/* Closed Eyes Chime Transitions */}
        <div id="closed-eyes-cue-selection" className="space-y-2 pt-2 border-t border-slate-800/40">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 font-display flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-slate-500" />
            <span>Transition Chimes (Closed Eyes Guide)</span>
          </label>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              id="cue-btn-chime"
              onClick={() => setSoundCue('chime')}
              className={`text-[11px] py-2 px-1 rounded-xl transition-all border text-center ${
                soundCue === 'chime'
                  ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-semibold'
                  : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-800'
              }`}
            >
              Temple Bell
            </button>
            <button
              id="cue-btn-drop"
              onClick={() => setSoundCue('drop')}
              className={`text-[11px] py-2 px-1 rounded-xl transition-all border text-center ${
                soundCue === 'drop'
                  ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-semibold'
                  : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-800'
              }`}
            >
              Water Drop
            </button>
            <button
              id="cue-btn-windchime"
              onClick={() => setSoundCue('windchime')}
              className={`text-[11px] py-2 px-1 rounded-xl transition-all border text-center ${
                soundCue === 'windchime'
                  ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-semibold'
                  : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-800'
              }`}
            >
              Wind-Chime
            </button>
            <button
              id="cue-btn-none"
              onClick={() => setSoundCue('none')}
              className={`text-[11px] py-2 px-1 rounded-xl transition-all border text-center ${
                soundCue === 'none'
                  ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-semibold'
                  : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-800'
              }`}
            >
              Silent
            </button>
          </div>
          <p className="text-[9px] text-slate-500 leading-normal">
            Triggers distinct audio notifications at step boundaries so you can perform the full exercises comfortably with closed eyes.
          </p>
        </div>

        {/* Session Completion Sound Option */}
        <div id="session-completion-sound-selection" className="space-y-2 pt-3 border-t border-slate-800/40">
          <label className="text-[11px] uppercase tracking-wider font-semibold text-slate-400 font-display flex items-center space-x-1.5">
            <Trophy className="w-3.5 h-3.5 text-slate-500" />
            <span>Session Completion Audio Cue</span>
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {([
              { id: 'temple_bell', label: 'Temple Bell', desc: 'Resonant bronze chords' },
              { id: 'soft_chime', label: 'Soft Chime', desc: 'Shimmering cascade' },
              { id: 'nature_wave', label: 'Nature Wave', desc: 'Sweeping ocean wash' },
            ] as const).map((soundOpt) => (
              <button
                key={soundOpt.id}
                id={`complete-sound-btn-${soundOpt.id}`}
                onClick={() => setSessionCompleteSound(soundOpt.id)}
                className={`text-[11px] py-2 px-1 rounded-xl transition-all border text-center flex flex-col justify-center items-center ${
                  sessionCompleteSound === soundOpt.id
                    ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-semibold'
                    : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-800'
                }`}
              >
                <span>{soundOpt.label}</span>
                <span className="block text-[7.5px] opacity-50 font-mono mt-0.5 truncate max-w-full">
                  {soundOpt.desc}
                </span>
              </button>
            ))}
          </div>
          <p className="text-[9px] text-slate-500 leading-normal">
            Select the high-fidelity synthesized audio cue that sounds to celebrate your completed breathing session.
          </p>
        </div>
      </div>

      {/* 3. SCREEN & HAPTICS (IPHONE HARDWARE FIXES) */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
          <div className="flex items-center space-x-2">
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-semibold tracking-wide text-slate-200">Phone Hardware & Screen Lock</h2>
          </div>
        </div>

        {/* Wake Lock Status Option */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950/50 border border-slate-800/55">
          <div className="max-w-[70%]">
            <span className="text-[11px] font-bold tracking-wide text-slate-200 block">Prevent Screen Sleep</span>
            <span className="text-[9px] text-slate-500 block leading-normal mt-0.5">
              Acquires a secure Wake Lock to keep your browser active throughout long sessions without dimming or sleeping.
            </span>
          </div>
          <div>
            {typeof navigator !== 'undefined' && 'wakeLock' in navigator ? (
              <button
                id="toggle-wakelock-btn"
                onClick={wakeLockActive ? releaseLock : requestLock}
                className={`text-xs px-3 py-1.5 rounded-xl font-semibold transition-all border ${
                  wakeLockActive 
                    ? 'bg-emerald-500/15 border-emerald-500/45 text-emerald-400' 
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                {wakeLockActive ? 'Active' : 'Enable'}
              </button>
            ) : (
              <span className="text-[9px] bg-amber-500/10 text-amber-500 px-2.5 py-1 rounded-full border border-amber-500/20 font-mono uppercase">
                Mock active
              </span>
            )}
          </div>
        </div>

        {/* iPhone Tactility Haptics simulation */}
        <div className="space-y-3">
          <span className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold font-display block">Tactility & Haptics Feedback</span>
          
          <div className="grid grid-cols-2 gap-2">
            {/* Standard Vibration */}
            <button
              id="haptic-pattern-btn"
              onClick={() => setHapticEnabled(!hapticEnabled)}
              className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                hapticEnabled 
                  ? 'bg-teal-500/10 border-teal-500/40 text-teal-300' 
                  : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-850'
              }`}
            >
              <span className="text-xs font-semibold block">Vibration Pattern</span>
              <span className="text-[9px] text-slate-500 leading-tight mt-1 truncate">
                {hapticEnabled ? 'Active (Android/Chrome)' : 'Disabled'}
              </span>
            </button>

            {/* Audio Low End haptic Subpulse helper */}
            <button
              id="audio-subpulse-btn"
              onClick={() => setSubAudioHaptic(!subAudioHaptic)}
              className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                subAudioHaptic 
                  ? 'bg-indigo-500/10 border-indigo-500/40 text-indigo-300' 
                  : 'bg-slate-950/40 border-slate-800/40 text-slate-400 hover:border-slate-850'
              }`}
            >
              <span className="text-xs font-semibold block">iOS Simulated Haptic</span>
              <span className="text-[9px] text-slate-500 leading-tight mt-1">
                {subAudioHaptic ? 'Sub-bass thump active' : 'Disabled'}
              </span>
            </button>
          </div>
          <p className="text-[9px] text-slate-500 leading-normal">
            <strong>iOS Safari Tip:</strong> iOS disables standard vibration APIs in-browser. Enable <strong>iOS Simulated Haptic</strong> to play dynamic sub-bass sonic thumps through headphones, helping you sense boundaries perfectly.
          </p>
        </div>

        {/* Background Audio Playback Help */}
        <div className="bg-slate-950/40 border border-slate-800/40 rounded-xl p-3">
          <div className="flex items-start space-x-2">
            <HelpCircle className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-300 block">iOS Background Audio Guide</span>
              <p className="text-[9px] text-slate-400 leading-relaxed">
                To guarantee uninterrupted background sessions and bypass state resets: Add this app to your iPhone Home Screen (<span className="text-white">Share &gt; Add to Home Screen</span>). Then play your session. Turn off your screen lock button or close your eyes, and backplane audio will carry on seamlessly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
