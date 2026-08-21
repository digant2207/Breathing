import React, { useState, useMemo } from 'react';
import { SessionLog } from '../types';
import { TrendingDown, Info, Calendar, Activity, Sparkles } from 'lucide-react';

interface BreathingPaceChartProps {
  logs: SessionLog[];
}

export const BreathingPaceChart: React.FC<BreathingPaceChartProps> = ({ logs }) => {
  const [selectedPointIndex, setSelectedPointIndex] = useState<number | null>(null);

  // Take up to last 10 logs (oldest to newest for chronological flow)
  const chartData = useMemo(() => {
    return logs.slice(0, 10).reverse();
  }, [logs]);

  // Compute breathing paces (breaths per minute) for each log
  const paces = useMemo(() => {
    return chartData.map(log => {
      const mins = log.durationMinutes + (log.durationSeconds / 60);
      return mins > 0 ? Number((log.breathsCount / mins).toFixed(1)) : 6.0;
    });
  }, [chartData]);

  // Calculate overall average breathing pace
  const avgPace = useMemo(() => {
    if (paces.length === 0) return 6.0;
    const sum = paces.reduce((a, b) => a + b, 0);
    return Number((sum / paces.length).toFixed(1));
  }, [paces]);

  // SVG dimensions & margins
  const width = 500;
  const height = 180;
  const paddingLeft = 45;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;
  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Calculate scaling factors
  const { minY, maxY, points } = useMemo(() => {
    if (paces.length === 0) {
      return { minY: 4, maxY: 8, points: [] };
    }
    const rawMin = Math.min(...paces);
    const rawMax = Math.max(...paces);
    
    // Add margin to Y boundaries to keep the graph looking balanced
    const minY = Math.max(1, Math.floor(rawMin - 1.5));
    const maxY = Math.ceil(rawMax + 1.5);
    
    const points = chartData.map((log, index) => {
      const pace = paces[index];
      const x = paddingLeft + (index / Math.max(1, chartData.length - 1)) * chartWidth;
      const y = paddingTop + chartHeight - ((pace - minY) / Math.max(1, maxY - minY)) * chartHeight;
      return { x, y, pace, log, index };
    });

    return { minY, maxY, points };
  }, [paces, chartData, chartWidth, chartHeight]);

  // Construct SVG cubic Bezier curve paths
  const { linePath, areaPath } = useMemo(() => {
    if (points.length === 0) return { linePath: '', areaPath: '' };
    
    let linePath = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      const p0 = points[i - 1];
      const p1 = points[i];
      // Control points for a beautifully smoothed organic wave line
      const cpX1 = p0.x + (p1.x - p0.x) / 2.5;
      const cpY1 = p0.y;
      const cpX2 = p0.x + 1.5 * (p1.x - p0.x) / 2.5;
      const cpY2 = p1.y;
      linePath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${p1.x} ${p1.y}`;
    }

    let areaPath = linePath;
    areaPath += ` L ${points[points.length - 1].x} ${paddingTop + chartHeight}`;
    areaPath += ` L ${points[0].x} ${paddingTop + chartHeight} Z`;

    return { linePath, areaPath };
  }, [points, chartHeight]);

  // Y-axis grid guide lines
  const gridLines = useMemo(() => {
    const lines = [];
    const stepCount = 3;
    for (let i = 0; i <= stepCount; i++) {
      const value = minY + (i / stepCount) * (maxY - minY);
      const y = paddingTop + chartHeight - (i / stepCount) * chartHeight;
      lines.push({ y, value: Number(value.toFixed(1)) });
    }
    return lines;
  }, [minY, maxY, chartHeight]);

  // Selected session details helper
  const selectedPoint = selectedPointIndex !== null ? points[selectedPointIndex] : null;

  // Render a friendly insight message based on avg pace
  const paceInsight = useMemo(() => {
    if (avgPace <= 5.5) {
      return {
        label: "Exemplary Autonomic Balance",
        desc: "Practicing at ≤ 5.5 breaths/min optimizes your heart rate variability (HRV) and locks you into resonance frequency breathing.",
        colorClass: "text-emerald-400 border-emerald-500/20 bg-emerald-950/10"
      };
    } else if (avgPace <= 7.5) {
      return {
        label: "Grounding Parasympathetic State",
        desc: "Your pace is highly restorative. It effectively calms your amygdala and activates somatic rest pathways.",
        colorClass: "text-teal-400 border-teal-500/20 bg-teal-950/10"
      };
    } else {
      return {
        label: "Transitioning to Deeper Calm",
        desc: "Aim for longer exhalations in subsequent practices to slow your pace below 6.0 breaths per minute.",
        colorClass: "text-indigo-400 border-indigo-500/20 bg-indigo-950/10"
      };
    }
  }, [avgPace]);

  if (logs.length === 0) {
    return (
      <div className="p-6 bg-slate-950/20 border border-slate-900 rounded-3xl text-center space-y-2">
        <Activity className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
        <h4 className="text-xs font-semibold text-slate-400">Pace biofeedback requires at least one completed session.</h4>
        <p className="text-[10px] text-slate-500 max-w-xs mx-auto leading-relaxed">
          Complete a session or load seed samples below to populate your biological pacing charts.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-950/30 border border-slate-900/60 rounded-3xl p-4 md:p-5 flex flex-col space-y-4 text-left">
      {/* Header and Core Biofeedback Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center space-x-1.5">
            <span className="p-1 rounded-lg bg-teal-500/10 text-teal-400">
              <Activity className="w-3.5 h-3.5" />
            </span>
            <h4 className="text-xs font-bold text-slate-200 tracking-wider font-mono uppercase">
              Resonance Breathing Pace
            </h4>
          </div>
          <p className="text-[10px] text-slate-500">
            Evolution of your breaths per minute (bpm) across the last 10 sessions.
          </p>
        </div>
        
        {/* Biofeedback Core Indicator */}
        <div className="flex items-center space-x-2 bg-slate-900/50 border border-slate-800/50 rounded-2xl px-3 py-1.5 shrink-0 self-start sm:self-center">
          <span className="text-[9px] uppercase tracking-widest text-slate-500 font-mono font-bold">Overall Average</span>
          <span className="text-base font-extrabold font-mono text-teal-300">
            {avgPace} <span className="text-[9px] font-medium text-slate-400">cpm</span>
          </span>
        </div>
      </div>

      {/* SVG Interactive Chart Frame */}
      <div className="relative bg-slate-950/40 border border-slate-900 rounded-2xl p-2 select-none overflow-hidden">
        {/* Ambient background glows */}
        <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-teal-500/5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-indigo-500/5 blur-3xl pointer-events-none" />

        <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="180" className="overflow-visible">
          <defs>
            {/* Glowing line gradient */}
            <linearGradient id="paceLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="50%" stopColor="#2dd4bf" />
              <stop offset="100%" stopColor="#34d399" />
            </linearGradient>

            {/* Area gradient under curve */}
            <linearGradient id="paceAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Guide Gridlines with Labels */}
          {gridLines.map((line, idx) => (
            <g key={idx} className="opacity-40">
              <line 
                x1={paddingLeft} 
                y1={line.y} 
                x2={width - paddingRight} 
                y2={line.y} 
                stroke="#1e293b" 
                strokeWidth="1" 
                strokeDasharray="4,4" 
              />
              <text 
                x={paddingLeft - 8} 
                y={line.y + 3.5} 
                fill="#64748b" 
                fontSize="9" 
                fontFamily="monospace" 
                textAnchor="end"
              >
                {line.value}
              </text>
            </g>
          ))}

          {/* Area under line */}
          {areaPath && (
            <path d={areaPath} fill="url(#paceAreaGrad)" />
          )}

          {/* Glowing trace line */}
          {linePath && (
            <path 
              d={linePath} 
              fill="none" 
              stroke="url(#paceLineGrad)" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              className="drop-shadow-[0_2px_8px_rgba(45,212,191,0.2)]"
            />
          )}

          {/* Interaction Dots / Pulse anchors */}
          {points.map((pt, idx) => {
            const isSelected = selectedPointIndex === idx;
            const isLatest = idx === points.length - 1;
            
            return (
              <g key={idx} className="cursor-pointer group/dot" onClick={() => setSelectedPointIndex(isSelected ? null : idx)}>
                {/* Glow ring for the active/latest element */}
                {isLatest && (
                  <circle 
                    cx={pt.x} 
                    cy={pt.y} 
                    r="10" 
                    fill="#2dd4bf" 
                    fillOpacity="0.1" 
                    className="animate-ping" 
                    style={{ animationDuration: '3s' }}
                  />
                )}
                
                {/* Expanded touch/hover target */}
                <circle 
                  cx={pt.x} 
                  cy={pt.y} 
                  r="14" 
                  fill="transparent" 
                />

                {/* Main dot outline */}
                <circle 
                  cx={pt.x} 
                  cy={pt.y} 
                  r={isSelected ? "6" : "4.5"} 
                  fill={isSelected ? "#ffffff" : isLatest ? "#2dd4bf" : "#818cf8"} 
                  stroke={isSelected ? "#2dd4bf" : "#020617"} 
                  strokeWidth={isSelected ? "3.5" : "2"} 
                  className="transition-all duration-200 group-hover/dot:r-6 group-hover/dot:stroke-white"
                />
              </g>
            );
          })}

          {/* X Axis Labels (Dates) */}
          {points.map((pt, idx) => {
            // Only show labels for some elements to avoid cluttering small mobile screens
            const showLabel = points.length <= 5 || idx === 0 || idx === points.length - 1 || idx === Math.floor(points.length / 2);
            if (!showLabel) return null;

            const date = new Date(pt.log.timestamp);
            const labelStr = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
            
            return (
              <text 
                key={idx} 
                x={pt.x} 
                y={height - 10} 
                fill="#475569" 
                fontSize="8" 
                fontFamily="monospace" 
                textAnchor="middle"
              >
                {labelStr}
              </text>
            );
          })}
        </svg>

        {/* Floating Session Pacing Tooltip overlay inside the card frame */}
        {selectedPoint ? (
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[90%] max-w-sm p-2.5 bg-slate-900/95 border border-teal-500/30 rounded-xl flex items-center justify-between gap-3 shadow-2xl backdrop-blur-md animate-in fade-in zoom-in-95 duration-150 z-20">
            <div className="text-left space-y-0.5">
              <span className="text-[7.5px] uppercase tracking-widest text-teal-400 font-mono font-bold block">
                Session Biofeedback Logged
              </span>
              <span className="text-[10px] font-bold text-slate-200 block truncate">
                {selectedPoint.log.presetName === 'box' ? 'Box Breathing (4-4-4-4)' :
                 selectedPoint.log.presetName === 'relax' ? 'Relaxation (4-7-8)' :
                 selectedPoint.log.presetName === 'deep' ? 'Deep Calm (4-2-4-2)' :
                 selectedPoint.log.presetName === 'awake' ? 'Awake Breath (2-0-2-0)' : 'Pranayama Guided'}
              </span>
              <span className="text-[8px] text-slate-500 font-mono block">
                {new Date(selectedPoint.log.timestamp).toLocaleString(undefined, { 
                  month: 'short', 
                  day: 'numeric', 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </span>
            </div>
            
            <div className="flex items-center gap-2 border-l border-slate-800/80 pl-3 shrink-0">
              <div className="text-right">
                <span className="text-[7px] text-slate-500 block uppercase font-mono">Pace Recorded</span>
                <span className="text-sm font-black font-mono text-emerald-400 leading-none">
                  {selectedPoint.pace} <span className="text-[8px] font-medium text-slate-400">cpm</span>
                </span>
              </div>
              <button 
                onClick={() => setSelectedPointIndex(null)}
                className="p-1 text-slate-500 hover:text-white hover:bg-slate-800/50 rounded-lg transition-all"
                title="Dismiss"
              >
                ✕
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center py-1 bg-slate-950/20 text-slate-500 text-[8.5px] font-mono tracking-wide">
            💡 Tap on any dot to see specific session details &amp; practices.
          </div>
        )}
      </div>

      {/* Cognitive Pace Insight Banner */}
      <div className={`p-3 rounded-2xl border ${paceInsight.colorClass} flex items-start space-x-2.5 text-left`}>
        <div className="p-1 rounded-lg bg-teal-500/10 text-teal-400 shrink-0 mt-0.5">
          <Sparkles className="w-3.5 h-3.5" />
        </div>
        <div className="space-y-0.5">
          <span className="text-[10px] font-bold tracking-wide uppercase font-display block">
            {paceInsight.label}
          </span>
          <p className="text-[9.5px] leading-relaxed text-slate-400">
            {paceInsight.desc}
          </p>
        </div>
      </div>
    </div>
  );
};
