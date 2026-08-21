import React, { useMemo } from 'react';
import { BreathPhase } from '../types';

interface BreathingCircleProps {
  phase: BreathPhase;
  secondsRemaining: number;
  totalDuration: number;
  isActive: boolean;
  intensity: 'low' | 'medium' | 'high';
  themeColor?: 'teal' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose';
}

const THEME_ACCENTS_MAP = {
  teal: {
    getReady: {
      colorClass: 'from-amber-400 to-orange-500',
      textColor: 'text-orange-400',
      ringColor: 'stroke-orange-400',
      glowColor: 'rgba(251, 146, 60, 0.4)',
    },
    inhale: {
      colorClass: 'from-teal-400 to-emerald-500',
      textColor: 'text-teal-400',
      ringColor: 'stroke-teal-400',
      glowColor: 'rgba(20, 184, 166, 0.4)',
    },
    holdIn: {
      colorClass: 'from-cyan-400 to-blue-500',
      textColor: 'text-blue-400',
      ringColor: 'stroke-blue-400',
      glowColor: 'rgba(56, 189, 248, 0.5)',
    },
    exhale: {
      colorClass: 'from-indigo-400 to-violet-500',
      textColor: 'text-violet-400',
      ringColor: 'stroke-violet-400',
      glowColor: 'rgba(129, 140, 248, 0.4)',
    },
    holdOut: {
      colorClass: 'from-slate-500 to-zinc-600',
      textColor: 'text-zinc-400',
      ringColor: 'stroke-zinc-500',
      glowColor: 'rgba(156, 163, 175, 0.3)',
    },
    orbit1: 'bg-teal-300',
    orbit2: 'bg-indigo-400',
  },
  indigo: {
    getReady: {
      colorClass: 'from-amber-400 to-orange-500',
      textColor: 'text-orange-400',
      ringColor: 'stroke-orange-400',
      glowColor: 'rgba(251, 146, 60, 0.4)',
    },
    inhale: {
      colorClass: 'from-indigo-400 to-violet-500',
      textColor: 'text-indigo-400',
      ringColor: 'stroke-indigo-400',
      glowColor: 'rgba(99, 102, 241, 0.4)',
    },
    holdIn: {
      colorClass: 'from-blue-400 to-indigo-600',
      textColor: 'text-blue-400',
      ringColor: 'stroke-blue-400',
      glowColor: 'rgba(59, 130, 246, 0.5)',
    },
    exhale: {
      colorClass: 'from-violet-400 to-pink-500',
      textColor: 'text-pink-400',
      ringColor: 'stroke-pink-400',
      glowColor: 'rgba(236, 72, 153, 0.4)',
    },
    holdOut: {
      colorClass: 'from-slate-500 to-zinc-600',
      textColor: 'text-zinc-400',
      ringColor: 'stroke-zinc-500',
      glowColor: 'rgba(156, 163, 175, 0.3)',
    },
    orbit1: 'bg-indigo-300',
    orbit2: 'bg-pink-400',
  },
  violet: {
    getReady: {
      colorClass: 'from-amber-400 to-orange-500',
      textColor: 'text-orange-400',
      ringColor: 'stroke-orange-400',
      glowColor: 'rgba(251, 146, 60, 0.4)',
    },
    inhale: {
      colorClass: 'from-violet-400 to-fuchsia-500',
      textColor: 'text-violet-400',
      ringColor: 'stroke-violet-400',
      glowColor: 'rgba(139, 92, 246, 0.4)',
    },
    holdIn: {
      colorClass: 'from-purple-400 to-pink-500',
      textColor: 'text-purple-400',
      ringColor: 'stroke-purple-400',
      glowColor: 'rgba(168, 85, 247, 0.5)',
    },
    exhale: {
      colorClass: 'from-pink-400 to-rose-500',
      textColor: 'text-rose-400',
      ringColor: 'stroke-rose-400',
      glowColor: 'rgba(244, 63, 94, 0.4)',
    },
    holdOut: {
      colorClass: 'from-slate-500 to-zinc-600',
      textColor: 'text-zinc-400',
      ringColor: 'stroke-zinc-500',
      glowColor: 'rgba(156, 163, 175, 0.3)',
    },
    orbit1: 'bg-violet-300',
    orbit2: 'bg-rose-400',
  },
  emerald: {
    getReady: {
      colorClass: 'from-amber-400 to-orange-500',
      textColor: 'text-orange-400',
      ringColor: 'stroke-orange-400',
      glowColor: 'rgba(251, 146, 60, 0.4)',
    },
    inhale: {
      colorClass: 'from-emerald-400 to-teal-500',
      textColor: 'text-emerald-400',
      ringColor: 'stroke-emerald-400',
      glowColor: 'rgba(16, 185, 129, 0.4)',
    },
    holdIn: {
      colorClass: 'from-teal-400 to-cyan-500',
      textColor: 'text-teal-400',
      ringColor: 'stroke-teal-400',
      glowColor: 'rgba(20, 184, 166, 0.5)',
    },
    exhale: {
      colorClass: 'from-cyan-500 to-blue-500',
      textColor: 'text-blue-500',
      ringColor: 'stroke-blue-500',
      glowColor: 'rgba(59, 130, 246, 0.4)',
    },
    holdOut: {
      colorClass: 'from-slate-500 to-zinc-600',
      textColor: 'text-zinc-400',
      ringColor: 'stroke-zinc-500',
      glowColor: 'rgba(156, 163, 175, 0.3)',
    },
    orbit1: 'bg-emerald-300',
    orbit2: 'bg-teal-400',
  },
  amber: {
    getReady: {
      colorClass: 'from-orange-400 to-red-500',
      textColor: 'text-orange-500',
      ringColor: 'stroke-orange-500',
      glowColor: 'rgba(249, 115, 22, 0.4)',
    },
    inhale: {
      colorClass: 'from-amber-400 to-yellow-500',
      textColor: 'text-amber-400',
      ringColor: 'stroke-amber-400',
      glowColor: 'rgba(245, 158, 11, 0.4)',
    },
    holdIn: {
      colorClass: 'from-yellow-400 to-orange-400',
      textColor: 'text-yellow-500',
      ringColor: 'stroke-yellow-500',
      glowColor: 'rgba(234, 179, 8, 0.5)',
    },
    exhale: {
      colorClass: 'from-orange-500 to-red-600',
      textColor: 'text-red-500',
      ringColor: 'stroke-red-500',
      glowColor: 'rgba(239, 68, 68, 0.4)',
    },
    holdOut: {
      colorClass: 'from-slate-500 to-zinc-600',
      textColor: 'text-zinc-400',
      ringColor: 'stroke-zinc-500',
      glowColor: 'rgba(156, 163, 175, 0.3)',
    },
    orbit1: 'bg-amber-300',
    orbit2: 'bg-orange-400',
  },
  rose: {
    getReady: {
      colorClass: 'from-amber-400 to-orange-500',
      textColor: 'text-orange-400',
      ringColor: 'stroke-orange-400',
      glowColor: 'rgba(251, 146, 60, 0.4)',
    },
    inhale: {
      colorClass: 'from-rose-400 to-pink-500',
      textColor: 'text-rose-400',
      ringColor: 'stroke-rose-400',
      glowColor: 'rgba(244, 63, 94, 0.4)',
    },
    holdIn: {
      colorClass: 'from-pink-400 to-violet-500',
      textColor: 'text-pink-400',
      ringColor: 'stroke-pink-400',
      glowColor: 'rgba(236, 72, 153, 0.5)',
    },
    exhale: {
      colorClass: 'from-violet-500 to-indigo-600',
      textColor: 'text-violet-500',
      ringColor: 'stroke-violet-500',
      glowColor: 'rgba(139, 92, 246, 0.4)',
    },
    holdOut: {
      colorClass: 'from-slate-500 to-zinc-600',
      textColor: 'text-zinc-400',
      ringColor: 'stroke-zinc-500',
      glowColor: 'rgba(156, 163, 175, 0.3)',
    },
    orbit1: 'bg-rose-300',
    orbit2: 'bg-violet-400',
  },
};

export const BreathingCircle: React.FC<BreathingCircleProps> = ({
  phase,
  secondsRemaining,
  totalDuration,
  isActive,
  intensity,
  themeColor = 'teal',
}) => {
  // Compute progress percentage
  const progressPercent = useMemo(() => {
    if (!isActive || totalDuration <= 0) return 100;
    return Math.max(0, Math.min(100, (secondsRemaining / totalDuration) * 100));
  }, [secondsRemaining, totalDuration, isActive]);

  // SVG dash offsets for circular timers
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Dynamic Botanical Lotus Color Fill Ratio (0.0 in Idle, 0.0 -> 1.0 during Inhale, 1.0 in HoldIn, 1.0 -> 0.0 in Exhale, 0.0 in HoldOut)
  const fillRatio = useMemo(() => {
    if (!isActive || totalDuration <= 0) return 0.0;
    const elapsed = totalDuration - secondsRemaining;
    const fraction = Math.max(0, Math.min(1, elapsed / totalDuration));
    
    if (phase === 'inhale') {
      return fraction; // Color fills in slowly as you inhale
    } else if (phase === 'holdIn') {
      return 1.0; // Stays 100% fully colored in hold
    } else if (phase === 'exhale') {
      return 1.0 - fraction; // Color fill slowly fades away as you exhale
    } else if (phase === 'holdOut') {
      return 0.0; // Rest in pure line drawing outline
    } else if (phase === 'getReady') {
      return 0.15;
    }
    return 0.0;
  }, [phase, secondsRemaining, totalDuration, isActive]);

  // Retrieve current active design colors mapped to active theme
  const activeAccent = useMemo(() => {
    return THEME_ACCENTS_MAP[themeColor] || THEME_ACCENTS_MAP.teal;
  }, [themeColor]);

  // Determine elegant color scheme based on phase
  const config = useMemo(() => {
    switch (phase) {
      case 'inhale':
        return {
          title: 'INHALE',
          subtitle: 'Fill your lungs slowly',
          colorClass: activeAccent.inhale.colorClass,
          textColor: activeAccent.inhale.textColor,
          ringColor: activeAccent.inhale.ringColor,
          glowColor: activeAccent.inhale.glowColor,
          scale: 1.5, // expanded size
        };
      case 'holdIn':
        return {
          title: 'HOLD',
          subtitle: 'Keep the air inside',
          colorClass: activeAccent.holdIn.colorClass,
          textColor: activeAccent.holdIn.textColor,
          ringColor: activeAccent.holdIn.ringColor,
          glowColor: activeAccent.holdIn.glowColor,
          scale: 1.5, // maintain expanded size
        };
      case 'exhale':
        return {
          title: 'EXHALE',
          subtitle: 'Release tension completely',
          colorClass: activeAccent.exhale.colorClass,
          textColor: activeAccent.exhale.textColor,
          ringColor: activeAccent.exhale.ringColor,
          glowColor: activeAccent.exhale.glowColor,
          scale: 1.0, // contract to base size
        };
      case 'holdOut':
        return {
          title: 'REST',
          subtitle: 'Wait in stillness',
          colorClass: activeAccent.holdOut.colorClass,
          textColor: activeAccent.holdOut.textColor,
          ringColor: activeAccent.holdOut.ringColor,
          glowColor: activeAccent.holdOut.glowColor,
          scale: 1.0, // contract base
        };
      case 'getReady':
        return {
          title: 'GET READY',
          subtitle: 'Establish a comfortable, upright posture',
          colorClass: activeAccent.getReady.colorClass,
          textColor: activeAccent.getReady.textColor,
          ringColor: activeAccent.getReady.ringColor,
          glowColor: activeAccent.getReady.glowColor,
          scale: 1.15,
        };
      case 'idle':
      default:
        return {
          title: 'READY',
          subtitle: 'Tap play to begin focus session',
          colorClass: 'from-slate-800/40 to-slate-900/40',
          textColor: 'text-slate-400',
          ringColor: 'stroke-slate-700/50',
          glowColor: 'rgba(148, 163, 184, 0.05)',
          scale: 1.1,
        };
    }
  }, [phase, activeAccent]);

  // Adjust scaling slightly based on Intensity mode
  const currentScale = useMemo(() => {
    if (!isActive) return 1.1;
    // Lower intensity: slightly gentler expansion; High intensity: deep expansion
    const intensityBonus = intensity === 'low' ? -0.1 : intensity === 'high' ? 0.1 : 0;
    
    // During transitions, smooth scaling is handled by CSS transitions
    if (phase === 'getReady') {
      return 1.15;
    } else if (phase === 'inhale') {
      // Linearly interpolate scale as inhale completes (progress decreases from 100 to 0)
      const completion = (totalDuration - secondsRemaining) / totalDuration;
      return 1.0 + (0.5 + intensityBonus) * completion;
    } else if (phase === 'holdIn') {
      // Subtle pulse during hold
      const pulseSecs = Date.now() / 1000;
      const breatheOsc = Math.sin(pulseSecs * 2.5) * 0.02;
      return 1.5 + intensityBonus + breatheOsc;
    } else if (phase === 'exhale') {
      // Scale decreases as exhale completes
      const completion = (totalDuration - secondsRemaining) / totalDuration;
      return (1.5 + intensityBonus) - (0.5 + intensityBonus) * completion;
    } else if (phase === 'holdOut') {
      // Rest flat scale
      return 1.0;
    }
    return 1.1;
  }, [phase, secondsRemaining, totalDuration, isActive, intensity]);

  return (
    <div className="flex flex-col items-center justify-center py-4 select-none w-full">
      {/* Decorative Outer Aura */}
      <div className="relative flex items-center justify-center w-80 h-80">
        
        {/* Pulsing Backlit Radial Glow */}
        <div
          id="visualizer-backlight"
          className="absolute inset-0 rounded-full transition-all duration-1000 ease-in-out blur-3xl opacity-20"
          style={{
            background: `radial-gradient(circle, ${config.glowColor} 0%, rgba(0,0,0,0) 70%)`,
            transform: `scale(${currentScale * 1.25})`,
          }}
        />

        {/* Concentric Breathing focus waves */}
        {isActive && (
          <>
            <div
              className="absolute inset-0 rounded-full border border-teal-500/20 transition-all duration-1000 ease-out pointer-events-none"
              style={{
                transform: `scale(${currentScale * 1.35})`,
                opacity: phase === 'inhale' ? 0.4 : phase === 'exhale' ? 0.15 : 0.25,
              }}
            />
            <div
              className="absolute inset-0 rounded-full border border-indigo-400/15 transition-all duration-1000 ease-out pointer-events-none"
              style={{
                transform: `scale(${currentScale * 1.7})`,
                opacity: phase === 'inhale' ? 0.3 : phase === 'exhale' ? 0.15 : 0.2,
              }}
            />
            <div
              className="absolute inset-0 rounded-full border border-purple-500/10 transition-all duration-1000 ease-out pointer-events-none"
              style={{
                transform: `scale(${currentScale * 2.1})`,
                opacity: phase === 'inhale' ? 0.15 : phase === 'exhale' ? 0.05 : 0.1,
              }}
            />
          </>
        )}

        {/* Dual Orbiting Atoms (Particles Effect) */}
        {isActive && (
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '30s' }}>
            <div className={`absolute top-4 left-1/2 w-2 h-2 rounded-full ${activeAccent.orbit1} blur-[1px] -translate-x-1/2 opacity-75`} />
            <div className={`absolute bottom-4 left-1/2 w-2 h-2 rounded-full ${activeAccent.orbit2} blur-[1px] -translate-x-1/2 opacity-75`} />
          </div>
        )}

        {/* SLOW MOVING MILKY WAY GALAXY BACKGROUND (LOW LIGHT) */}
        <div className="absolute inset-[-140px] flex items-center justify-center pointer-events-none opacity-25">
          <svg 
            className="w-full h-full animate-spin transition-all duration-1000" 
            style={{ animationDuration: '55s' }}
            viewBox="0 0 500 500"
          >
            <defs>
              <radialGradient id="milkyWayCoreLow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
                <stop offset="30%" stopColor="#6366f1" stopOpacity="0.2" />
                <stop offset="70%" stopColor="#2dd4bf" stopOpacity="0.1" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
              <radialGradient id="nebulaSoftViolet" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.15" />
                <stop offset="100%" stopColor="transparent" />
              </radialGradient>
            </defs>

            {/* Low Light Galactic Core Light */}
            <circle cx="250" cy="250" r="160" fill="url(#milkyWayCoreLow)" />
            <ellipse cx="250" cy="250" rx="200" ry="90" fill="url(#nebulaSoftViolet)" transform="rotate(-30 250 250)" />
            <ellipse cx="250" cy="250" rx="220" ry="100" fill="url(#milkyWayCoreLow)" transform="rotate(40 250 250)" />

            {/* Low Light Star Dust Particles along Spiral Arms */}
            <g fill="#ffffff" opacity="0.5">
              <circle cx="250" cy="250" r="1.5" />
              <circle cx="270" cy="230" r="1.0" className="animate-pulse" />
              <circle cx="290" cy="210" r="1.8" />
              <circle cx="320" cy="195" r="1.2" />
              <circle cx="350" cy="190" r="2.0" className="animate-pulse" />
              <circle cx="380" cy="200" r="1.5" />
              <circle cx="410" cy="225" r="1.0" />
              <circle cx="230" cy="270" r="1.5" />
              <circle cx="210" cy="290" r="2.0" className="animate-pulse" />
              <circle cx="180" cy="305" r="1.2" />
              <circle cx="150" cy="310" r="1.8" />
              <circle cx="120" cy="300" r="1.0" />
              <circle cx="90" cy="275" r="1.6" />
            </g>
          </svg>
        </div>

        {/* LIGHT PINK BOTANICAL LOTUS BLOOM (Fully Visible Center, Crystal Clear) */}
        <div
          id="sacred-pink-lotus-visualizer"
          className="absolute flex items-center justify-center w-[480px] h-[480px] pointer-events-none transition-transform duration-300 ease-out z-0"
          style={{
            transform: `scale(${currentScale})`,
          }}
        >
          {/* Soft Backlit Light Pink Radial Aura Glow */}
          <div 
            className="absolute inset-8 rounded-full blur-3xl transition-opacity duration-300 pointer-events-none"
            style={{
              background: `radial-gradient(circle, rgba(244, 114, 182, ${fillRatio * 0.35}) 0%, rgba(251, 113, 133, ${fillRatio * 0.18}) 50%, transparent 80%)`,
              opacity: fillRatio * 0.65,
            }}
          />

          {/* BASE LAYER: Lotus Bloom Line-Art Outline (100% Visible & Clear) */}
          <img
            src={`${import.meta.env.BASE_URL}sacred_gold_lotus.jpg`}
            alt="Light Pink Lotus Line Art"
            className="w-full h-full object-contain pointer-events-none transition-all duration-300"
            style={{
              clipPath: 'circle(48% at 50% 50%)',
              filter: 'grayscale(100%) invert(90%) sepia(35%) hue-rotate(290deg) contrast(150%) brightness(85%)',
              opacity: 0.75,
              mixBlendMode: 'screen',
            }}
          />

          {/* COLOR LAYER: Light Pink Lotus Bloom (Fills in on Inhale, Fades on Exhale) */}
          <img
            src={`${import.meta.env.BASE_URL}sacred_gold_lotus.jpg`}
            alt="Light Pink Lotus Bloom"
            className="absolute inset-0 w-full h-full object-contain pointer-events-none transition-all duration-300"
            style={{
              clipPath: 'circle(48% at 50% 50%)',
              filter: `drop-shadow(0px 0px ${fillRatio * 12}px rgba(244, 114, 182, 0.45)) sepia(35%) hue-rotate(290deg) saturate(${110 + fillRatio * 30}%)`,
              opacity: fillRatio * 0.72,
              mixBlendMode: 'screen',
            }}
          />
        </div>

        {/* TRANSPARENT BREATHING RING (Lotus Fully Visible Through Center) */}
        <div
          id="breathing-bubble"
          className="absolute flex items-center justify-center w-72 h-72 rounded-full transition-transform duration-300 ease-out z-10 pointer-events-none"
          style={{
            transform: `scale(${currentScale})`,
          }}
        >
          {/* Countdown Spinner Ring around Lotus */}
          <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 288 288">
            <circle
              cx="144"
              cy="144"
              r="132"
              className="stroke-slate-800/30 fill-none"
              strokeWidth="2.5"
            />
            <circle
              id="breathing-ring-progress"
              cx="144"
              cy="144"
              r="132"
              className="fill-none stroke-pink-400/80 transition-all duration-100"
              strokeWidth="3.5"
              strokeDasharray={2 * Math.PI * 132}
              strokeDashoffset={isActive ? (2 * Math.PI * 132) - (progressPercent / 100) * (2 * Math.PI * 132) : 0}
              strokeLinecap="round"
            />
          </svg>
          
          <div className="flex flex-col items-center justify-center z-10 text-center px-4">
            <span className="text-lg font-extrabold tracking-[0.25em] font-display uppercase text-pink-200 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] bg-slate-950/40 px-3.5 py-1 rounded-full border border-pink-500/20 backdrop-blur-sm">
              {config.title}
            </span>
          </div>
        </div>
      </div>

      {/* Subtitle Guidance Below Circle */}
      <div className="mt-5 text-center px-4 flex items-center justify-center">
        <p className="text-xs text-slate-400 font-light tracking-wide max-w-xs transition-opacity duration-300 text-center">
          {config.subtitle}
        </p>
      </div>
    </div>
  );
};
