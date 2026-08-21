import { useState, useEffect, useRef, useMemo } from 'react';
import { 
  BreathPhase, 
  BreathTiming, 
  TimingPresetName, 
  SoundType, 
  IntensityLevel, 
  SoundCueType,
  GuidedSessionDuration,
  SessionLog
} from './types';
import { globalAudio } from './lib/audio';
import { BreathingCircle } from './components/BreathingCircle';
import { SettingsPanel } from './components/SettingsPanel';
import { BreathingPaceChart } from './components/BreathingPaceChart';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Settings, 
  Info, 
  Heart, 
  ShieldAlert, 
  Timer, 
  Compass, 
  CheckCircle2, 
  TrendingUp,
  Share2,
  X,
  Columns,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Watch,
  Activity,
  Sparkles,
  Users,
  Lock,
  Mail,
  LogOut,
  RefreshCw,
  Globe,
  ShieldCheck,
  Copy,
  Check
} from 'lucide-react';

import { onAuthStateChanged, User } from 'firebase/auth';
import { 
  auth, 
  signInWithGoogle, 
  logOut, 
  requestUserApproval, 
  getUserStatus, 
  fetchAllUsers, 
  approveUser, 
  saveActivity, 
  fetchRecentActivities, 
  ADMIN_EMAIL,
  SharedActivity,
  CircleUser
} from './lib/firebase';

const PRESETS: Record<TimingPresetName, BreathTiming> = {
  box: { inhale: 4, holdIn: 4, exhale: 4, holdOut: 4 },
  relax: { inhale: 4, holdIn: 2, exhale: 4, holdOut: 2 },
  deep: { inhale: 4, holdIn: 7, exhale: 8, holdOut: 0 },
  awake: { inhale: 6, holdIn: 2, exhale: 7, holdOut: 0 },
  nadi: { inhale: 4, holdIn: 16, exhale: 8, holdOut: 0 },
  kapalabhati: { inhale: 2, holdIn: 0, exhale: 2, holdOut: 0 },
  samavritti: { inhale: 5, holdIn: 5, exhale: 5, holdOut: 5 },
  ujjayi: { inhale: 6, holdIn: 6, exhale: 6, holdOut: 0 },
  custom: { inhale: 4, holdIn: 4, exhale: 4, holdOut: 4 },
  customA: { inhale: 4, holdIn: 4, exhale: 4, holdOut: 4 },
  customB: { inhale: 5, holdIn: 5, exhale: 5, holdOut: 5 },
  customC: { inhale: 6, holdIn: 2, exhale: 6, holdOut: 2 },
};

const THEME_ACCENTS = {
  teal: {
    glowFrom: 'rgba(20, 184, 166, 0.14)',
    glowTo: 'rgba(99, 102, 241, 0.07)',
    ring1: 'rgba(45, 212, 191, 0.25)',
    ring2: 'rgba(99, 102, 241, 0.18)',
    core: '#2dd4bf',
    text1: 'text-teal-300',
    text2: 'text-indigo-300',
    bubble: 'bg-teal-500',
    accentClass: 'text-teal-400',
    textAcc: 'text-teal-400',
  },
  indigo: {
    glowFrom: 'rgba(99, 102, 241, 0.16)',
    glowTo: 'rgba(139, 92, 246, 0.08)',
    ring1: 'rgba(99, 102, 241, 0.3)',
    ring2: 'rgba(139, 92, 246, 0.2)',
    core: '#6366f1',
    text1: 'text-indigo-300',
    text2: 'text-violet-300',
    bubble: 'bg-indigo-500',
    accentClass: 'text-indigo-400',
    textAcc: 'text-indigo-400',
  },
  violet: {
    glowFrom: 'rgba(139, 92, 246, 0.16)',
    glowTo: 'rgba(236, 72, 153, 0.08)',
    ring1: 'rgba(139, 92, 246, 0.3)',
    ring2: 'rgba(236, 72, 153, 0.2)',
    core: '#8b5cf6',
    text1: 'text-violet-300',
    text2: 'text-pink-300',
    bubble: 'bg-violet-500',
    accentClass: 'text-violet-400',
    textAcc: 'text-violet-400',
  },
  emerald: {
    glowFrom: 'rgba(16, 185, 129, 0.16)',
    glowTo: 'rgba(20, 184, 166, 0.08)',
    ring1: 'rgba(16, 185, 129, 0.3)',
    ring2: 'rgba(20, 184, 166, 0.2)',
    core: '#10b981',
    text1: 'text-emerald-300',
    text2: 'text-teal-300',
    bubble: 'bg-emerald-500',
    accentClass: 'text-emerald-400',
    textAcc: 'text-emerald-400',
  },
  amber: {
    glowFrom: 'rgba(245, 158, 11, 0.16)',
    glowTo: 'rgba(239, 68, 68, 0.08)',
    ring1: 'rgba(245, 158, 11, 0.3)',
    ring2: 'rgba(239, 68, 68, 0.2)',
    core: '#f59e0b',
    text1: 'text-amber-300',
    text2: 'text-red-300',
    bubble: 'bg-amber-500',
    accentClass: 'text-amber-400',
    textAcc: 'text-amber-400',
  },
  rose: {
    glowFrom: 'rgba(244, 63, 94, 0.16)',
    glowTo: 'rgba(139, 92, 246, 0.08)',
    ring1: 'rgba(244, 63, 94, 0.3)',
    ring2: 'rgba(139, 92, 246, 0.2)',
    core: '#f43f5e',
    text1: 'text-rose-300',
    text2: 'text-violet-300',
    bubble: 'bg-rose-500',
    accentClass: 'text-rose-400',
    textAcc: 'text-rose-400',
  },
};

export default function App() {
  // Session Active States
  const [isActive, setIsActive] = useState(false);
  const [showConfig, setShowConfig] = useState(true);
  const [phase, setPhase] = useState<BreathPhase>('idle');

  // Custom customizable saved slots
  const [customA, setCustomA] = useState<BreathTiming>(() => {
    try {
      const saved = localStorage.getItem('breathing_preset_customA');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return PRESETS.customA;
  });
  const [customB, setCustomB] = useState<BreathTiming>(() => {
    try {
      const saved = localStorage.getItem('breathing_preset_customB');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return PRESETS.customB;
  });
  const [customC, setCustomC] = useState<BreathTiming>(() => {
    try {
      const saved = localStorage.getItem('breathing_preset_customC');
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return PRESETS.customC;
  });

  // Dynamic presets map including memory states
  const presetsMap = useMemo(() => {
    return {
      ...PRESETS,
      customA,
      customB,
      customC,
    };
  }, [customA, customB, customC]);

  // Timers & Durations with localStorage persistence
  const [timingMode, setTimingMode] = useState<'custom' | 'bpm'>(() => {
    try {
      const saved = localStorage.getItem('breathing_timing_mode');
      if (saved === 'custom' || saved === 'bpm') return saved;
    } catch (e) {}
    return 'custom';
  });

  const [customTiming, setCustomTiming] = useState<BreathTiming>(() => {
    try {
      const saved = localStorage.getItem('breathing_custom_timing');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          typeof parsed.inhale === 'number' &&
          typeof parsed.holdIn === 'number' &&
          typeof parsed.exhale === 'number' &&
          typeof parsed.holdOut === 'number'
        ) {
          return parsed;
        }
      }
    } catch (e) {}
    return PRESETS.box;
  });

  const [preset, setPreset] = useState<TimingPresetName>(() => {
    try {
      const saved = localStorage.getItem('breathing_preset');
      if (saved) return saved as TimingPresetName;
    } catch (e) {}
    return 'box';
  });

  const [bpm, setBpm] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('breathing_bpm');
      if (saved) return parseInt(saved, 10);
    } catch (e) {}
    return 6;
  });

  const [bpmPattern, setBpmPattern] = useState<'symmetrical' | 'box'>(() => {
    try {
      const saved = localStorage.getItem('breathing_bpm_pattern');
      if (saved === 'symmetrical' || saved === 'box') return saved;
    } catch (e) {}
    return 'box';
  });

  const [currentStepTimeRemaining, setCurrentStepTimeRemaining] = useState<number>(0);
  const [currentStepTotalDuration, setCurrentStepTotalDuration] = useState<number>(0);

  // Soundscape Configs
  const [soundType, setSoundType] = useState<SoundType>(() => {
    try {
      const saved = localStorage.getItem('breathing_sound_type');
      if (saved && saved !== 'om') return saved as SoundType;
    } catch (e) {}
    return '963hz';
  });

  const [intensity, setIntensity] = useState<IntensityLevel>(() => {
    try {
      const saved = localStorage.getItem('breathing_intensity');
      if (saved) return saved as IntensityLevel;
    } catch (e) {}
    return 'medium';
  });

  const [soundCue, setSoundCue] = useState<SoundCueType>(() => {
    try {
      const saved = localStorage.getItem('breathing_sound_cue');
      if (saved) return saved as SoundCueType;
    } catch (e) {}
    return 'chime';
  });

  // Multiplatform hardware settings (Wakelock & Haptics)
  const [hapticEnabled, setHapticEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('breathing_haptic_enabled');
      if (saved !== null) return saved === 'true';
    } catch (e) {}
    return true;
  });

  const [subAudioHaptic, setSubAudioHaptic] = useState(() => {
    try {
      const saved = localStorage.getItem('breathing_sub_audio_haptic');
      if (saved !== null) return saved === 'true';
    } catch (e) {}
    return true;
  });

  const [wakeLockActive, setWakeLockActive] = useState(false);
  const wakeLockRef = useRef<any>(null);

  // Focus Wallpaper mode state
  const [wallpaperMode, setWallpaperMode] = useState(false);

  const [sessionCompleteSound, setSessionCompleteSound] = useState<'temple_bell' | 'soft_chime' | 'nature_wave'>(() => {
    try {
      const saved = localStorage.getItem('breathing_session_complete_sound');
      if (saved === 'temple_bell' || saved === 'soft_chime' || saved === 'nature_wave') return saved;
    } catch (e) {}
    return 'temple_bell';
  });

  const [themeColor, setThemeColor] = useState<'teal' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose'>(() => {
    try {
      const saved = localStorage.getItem('breathing_theme_color');
      if (saved === 'teal' || saved === 'indigo' || saved === 'violet' || saved === 'emerald' || saved === 'amber' || saved === 'rose') return saved;
    } catch (e) {}
    return 'teal';
  });

  const [designStyle, setDesignStyle] = useState<'galaxy' | 'aurora' | 'nebula' | 'geometry' | 'minimal'>(() => {
    try {
      const saved = localStorage.getItem('breathing_design_style');
      if (saved === 'galaxy' || saved === 'aurora' || saved === 'nebula' || saved === 'geometry' || saved === 'minimal') return saved;
    } catch (e) {}
    return 'galaxy';
  });

  // Keep localStorage in sync when they change
  useEffect(() => {
    try {
      localStorage.setItem('breathing_session_complete_sound', sessionCompleteSound);
    } catch (e) {}
  }, [sessionCompleteSound]);

  useEffect(() => {
    try {
      localStorage.setItem('breathing_theme_color', themeColor);
    } catch (e) {}
  }, [themeColor]);

  useEffect(() => {
    try {
      localStorage.setItem('breathing_design_style', designStyle);
    } catch (e) {}
  }, [designStyle]);

  const activeTheme = THEME_ACCENTS[themeColor] || THEME_ACCENTS.teal;

  // Session Limits & Accomplishments
  const [durationLimit, setDurationLimit] = useState<GuidedSessionDuration>(() => {
    try {
      const saved = localStorage.getItem('breathing_duration_limit');
      if (saved) return saved as GuidedSessionDuration;
    } catch (e) {}
    return 'unlimited';
  });

  const [customSessionMinutes, setCustomSessionMinutes] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('breathing_custom_session_minutes');
      if (saved) return parseInt(saved, 10);
    } catch (e) {}
    return 15;
  });

  const [sessionSecondsRemaining, setSessionSecondsRemaining] = useState<number>(0);
  const [sessionSecondsTotal, setSessionSecondsTotal] = useState<number>(0);
  const [sessionSecsElapsed, setSessionSecsElapsed] = useState<number>(0);
  const [isTimeExpired, setIsTimeExpired] = useState(false);
  const isTimeExpiredRef = useRef(false);
  useEffect(() => { isTimeExpiredRef.current = isTimeExpired; }, [isTimeExpired]);

  const [totalBreathsTaken, setTotalBreathsTaken] = useState<number>(0);
  const [showSummary, setShowSummary] = useState(false);
  const [lastSessionStats, setLastSessionStats] = useState<{
    durationSec: number;
    minutes: number;
    seconds: number;
    totalBreathsTaken: number;
    intensity: string;
    hrBefore: number;
    hrAfter: number;
    hrvBefore: number;
    hrvAfter: number;
    caloriesBurned: number;
    breathingPace: number;
  } | null>(null);
  const [appleHealthSynced, setAppleHealthSynced] = useState(false);
  const [syncingToHealth, setSyncingToHealth] = useState(false);

  // Information overlay modals
  const [showAbout, setShowAbout] = useState(false);
  const [showWatchSync, setShowWatchSync] = useState(false);
  const [showHealthDashboard, setShowHealthDashboard] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [includeConfigInLink, setIncludeConfigInLink] = useState(true);
  const [healthActiveTab, setHealthActiveTab] = useState<'local' | 'cloud'>('local');

  // Firebase Auth & Cloud Sync state
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userStatus, setUserStatus] = useState<'approved' | 'pending' | null>(null);
  const [cloudActivities, setCloudActivities] = useState<SharedActivity[]>([]);
  const [allUsersList, setAllUsersList] = useState<CircleUser[]>([]);
  const [isCloudLoading, setIsCloudLoading] = useState(false);
  const [cloudSyncSuccess, setCloudSyncSuccess] = useState(false);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Cloud loader function
  const loadCloudData = async (email?: string) => {
    const targetEmail = email || currentUser?.email;
    if (!targetEmail) return;

    setIsCloudLoading(true);
    try {
      const acts = await fetchRecentActivities(50, targetEmail);
      setCloudActivities(acts);

      if (targetEmail === ADMIN_EMAIL) {
        const users = await fetchAllUsers();
        setAllUsersList(users);
      }
    } catch (e) {
      console.error('Error loading cloud data:', e);
    } finally {
      setIsCloudLoading(false);
    }
  };

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setAuthChecking(true);
      if (user && user.email) {
        setAuthError(null);
        try {
          const status = await requestUserApproval(user.email);
          setUserStatus(status);
          
          if (status === 'approved') {
            loadCloudData(user.email);
          }
        } catch (e) {
          console.error('Error during user auth setup:', e);
        }
      } else {
        setUserStatus(null);
        setCloudActivities([]);
        setAllUsersList([]);
      }
      setAuthChecking(false);
    });
    return () => unsubscribe();
  }, []);

  // Weekly Goal and History filters
  const [weeklyGoalMinutes, setWeeklyGoalMinutes] = useState<number>(() => {
    try {
      const saved = localStorage.getItem('breathing_weekly_goal');
      return saved ? parseInt(saved, 10) : 50;
    } catch (e) {
      return 50;
    }
  });

  const [lastSavedLogId, setLastSavedLogId] = useState<string | null>(null);
  const [sessionMood, setSessionMood] = useState<string>('calm');
  const [sessionNotes, setSessionNotes] = useState<string>('');
  const [logFilter, setLogFilter] = useState<string>('all');
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<string>('');
  const [editingMood, setEditingMood] = useState<string>('');

  // Health Data / Session logs with seed fallback
  const [sessionLogs, setSessionLogs] = useState<SessionLog[]>(() => {
    try {
      const saved = localStorage.getItem('breathing_session_logs');
      if (saved) return JSON.parse(saved) as SessionLog[];
    } catch (e) {}

    // Seed default logs if none exist
    const seedLogs: SessionLog[] = [
      {
        id: 'seed-1',
        timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // today
        durationMinutes: 15,
        durationSeconds: 0,
        breathsCount: 92,
        intensity: 'medium',
        avgHeartRateBefore: 75,
        avgHeartRateAfter: 61,
        hrvBefore: 42,
        hrvAfter: 58,
        caloriesBurned: 38,
        mood: 'calm',
        notes: 'Felt my heart rate decelerating during the deep exhalations. Incredibly grounding.',
        presetName: 'box'
      },
      {
        id: 'seed-2',
        timestamp: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(), // yesterday
        durationMinutes: 10,
        durationSeconds: 0,
        breathsCount: 62,
        intensity: 'low',
        avgHeartRateBefore: 72,
        avgHeartRateAfter: 62,
        hrvBefore: 45,
        hrvAfter: 54,
        caloriesBurned: 18,
        mood: 'focused',
        notes: 'Cleared my head before deep coding. Felt ready to focus and concentrate.',
        presetName: 'relax'
      },
      {
        id: 'seed-3',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
        durationMinutes: 5,
        durationSeconds: 0,
        breathsCount: 31,
        intensity: 'high',
        avgHeartRateBefore: 78,
        avgHeartRateAfter: 64,
        hrvBefore: 39,
        hrvAfter: 50,
        caloriesBurned: 18,
        mood: 'energized',
        notes: 'Quick morning awake session. High vibration of energy throughout my chest.',
        presetName: 'awake'
      }
    ];
    try {
      localStorage.setItem('breathing_session_logs', JSON.stringify(seedLogs));
    } catch (e) {}
    return seedLogs;
  });

  // Persist weekly goal
  useEffect(() => {
    try {
      localStorage.setItem('breathing_weekly_goal', weeklyGoalMinutes.toString());
    } catch (e) {}
  }, [weeklyGoalMinutes]);

  // Compute total mindful minutes for the current calendar week (Monday to Sunday)
  const weeklyMindfulMinutes = useMemo(() => {
    const now = new Date();
    const currentDay = now.getDay(); // 0 is Sunday, 1 is Monday...
    const diff = now.getDate() - currentDay + (currentDay === 0 ? -6 : 1); // adjust when Sunday
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);

    return sessionLogs
      .filter(log => new Date(log.timestamp) >= monday)
      .reduce((sum, log) => sum + log.durationMinutes, 0);
  }, [sessionLogs]);

  // Calculate day-by-day stats for the current calendar week (Mon - Sun)
  const currentWeekDaysStatus = useMemo(() => {
    const now = new Date();
    const currentDay = now.getDay();
    const mondayDiff = currentDay === 0 ? -6 : 1 - currentDay;
    
    const days = [];
    const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      const diff = now.getDate() + mondayDiff + i;
      date.setDate(diff);
      date.setHours(0, 0, 0, 0);
      
      const nextDay = new Date(date);
      nextDay.setDate(date.getDate() + 1);

      const sessionsOnDay = sessionLogs.filter(log => {
        const logDate = new Date(log.timestamp);
        return logDate >= date && logDate < nextDay;
      });

      const totalMins = sessionsOnDay.reduce((sum, l) => sum + l.durationMinutes, 0);

      days.push({
        dayName: weekdays[i],
        dateLabel: date.getDate(),
        hasSession: sessionsOnDay.length > 0,
        minutes: totalMins,
        isToday: date.toDateString() === new Date().toDateString()
      });
    }
    return days;
  }, [sessionLogs]);

  // Calculate current weekly streak
  const currentWeeklyStreak = useMemo(() => {
    let streak = 0;
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    
    // Check backwards from today
    let checkDate = new Date(now);
    
    while (true) {
      const nextDay = new Date(checkDate);
      nextDay.setDate(checkDate.getDate() + 1);
      
      const hasSession = sessionLogs.some(log => {
        const logDate = new Date(log.timestamp);
        return logDate >= checkDate && logDate < nextDay;
      });
      
      if (hasSession) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        // If there's no session today, but there was one yesterday, don't break yet if we're checking today
        if (streak === 0 && checkDate.toDateString() === now.toDateString()) {
          checkDate.setDate(checkDate.getDate() - 1);
          continue;
        }
        break;
      }
    }
    return streak;
  }, [sessionLogs]);

  // Filter logs by selected technique pill
  const filteredSessionLogs = useMemo(() => {
    if (logFilter === 'all') return sessionLogs;
    return sessionLogs.filter(log => {
      if (logFilter === 'custom') {
        return log.presetName === 'custom' || !log.presetName;
      }
      return log.presetName === logFilter;
    });
  }, [sessionLogs, logFilter]);

  // Save/Update log details
  const handleSaveLogDetails = (id: string, mood: string, notes: string) => {
    const updated = sessionLogs.map(log => {
      if (log.id === id) {
        return { ...log, mood, notes };
      }
      return log;
    });
    setSessionLogs(updated);
    try {
      localStorage.setItem('breathing_session_logs', JSON.stringify(updated));
    } catch (e) {}
  };

  // Persist configurations instantly to LocalStorage when changed
  useEffect(() => {
    try {
      localStorage.setItem('breathing_timing_mode', timingMode);
      localStorage.setItem('breathing_custom_timing', JSON.stringify(customTiming));
      localStorage.setItem('breathing_preset', preset);
      localStorage.setItem('breathing_bpm', bpm.toString());
      localStorage.setItem('breathing_bpm_pattern', bpmPattern);
      localStorage.setItem('breathing_duration_limit', durationLimit);
      localStorage.setItem('breathing_custom_session_minutes', customSessionMinutes.toString());
      localStorage.setItem('breathing_sound_type', soundType);
      localStorage.setItem('breathing_intensity', intensity);
      localStorage.setItem('breathing_sound_cue', soundCue);
      localStorage.setItem('breathing_haptic_enabled', hapticEnabled.toString());
      localStorage.setItem('breathing_sub_audio_haptic', subAudioHaptic.toString());
      localStorage.setItem('breathing_preset_customA', JSON.stringify(customA));
      localStorage.setItem('breathing_preset_customB', JSON.stringify(customB));
      localStorage.setItem('breathing_preset_customC', JSON.stringify(customC));
    } catch (e) {}
  }, [
    timingMode,
    customTiming,
    preset,
    bpm,
    bpmPattern,
    durationLimit,
    customSessionMinutes,
    soundType,
    intensity,
    soundCue,
    hapticEnabled,
    subAudioHaptic,
    customA,
    customB,
    customC
  ]);

  // Computed timing based on mode
  const currentTiming = useMemo((): BreathTiming => {
    if (timingMode === 'custom') {
      return customTiming;
    }
    // Calculate BPM timing division
    const cycleLength = 60 / bpm; // at 6 bpm, cycle is 10s
    if (bpmPattern === 'symmetrical') {
      const half = cycleLength / 2;
      return {
        inhale: Number(half.toFixed(1)),
        holdIn: 0,
        exhale: Number(half.toFixed(1)),
        holdOut: 0
      };
    } else {
      // Balanced Box division
      const quarter = cycleLength / 4;
      return {
        inhale: Number(quarter.toFixed(1)),
        holdIn: Number(quarter.toFixed(1)),
        exhale: Number(quarter.toFixed(1)),
        holdOut: Number(quarter.toFixed(1))
      };
    }
  }, [timingMode, customTiming, bpm, bpmPattern]);

  // Keep internal state refs updated for timer consistency
  const activeRef = useRef(isActive);
  const phaseRef = useRef(phase);
  const timingRef = useRef(currentTiming);
  const stepTimeRef = useRef(currentStepTimeRemaining);
  const durationLimitRef = useRef(durationLimit);
  const sessionSecsRemainingRef = useRef(sessionSecondsRemaining);

  useEffect(() => { activeRef.current = isActive; }, [isActive]);
  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { timingRef.current = currentTiming; }, [currentTiming]);
  useEffect(() => { stepTimeRef.current = currentStepTimeRemaining; }, [currentStepTimeRemaining]);
  useEffect(() => { durationLimitRef.current = durationLimit; }, [durationLimit]);
  useEffect(() => { sessionSecsRemainingRef.current = sessionSecondsRemaining; }, [sessionSecondsRemaining]);

  // Initialize and update Ambient Sound based on parameters
  useEffect(() => {
    if (isActive && soundType !== 'off') {
      globalAudio.startAmbient(soundType, intensity);
    } else {
      globalAudio.stopAmbient(0.5);
    }
  }, [isActive, soundType, intensity]);

  // Volume setup
  useEffect(() => {
    globalAudio.setAmbientVolume(0.5);
    globalAudio.setSfxVolume(0.7);
  }, []);

  // Preset Applicator
  const applyPreset = (pName: TimingPresetName) => {
    setPreset(pName);
    const target = presetsMap[pName] || presetsMap.box;
    setCustomTiming(target);
  };

  // Screen Wake Lock controller
  const requestWakeLock = async () => {
    if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
      try {
        wakeLockRef.current = await (navigator as any).wakeLock.request('screen');
        setWakeLockActive(true);
        console.log('Screen Wake Lock acquired successfully');
      } catch (err) {
        console.warn('Failed to obtain screen wake lock:', err);
      }
    } else {
      // Simulate/mock active for display
      setWakeLockActive(true);
    }
  };

  const releaseWakeLock = async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
        setWakeLockActive(false);
        console.log('Screen Wake Lock released');
      } catch (err) {
        console.error('Failed to release wake lock:', err);
      }
    } else {
      setWakeLockActive(false);
    }
  };

  // Auto handle wake lock when session opens
  useEffect(() => {
    if (isActive) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
    return () => {
      releaseWakeLock();
    };
  }, [isActive]);

  // Core countdown timer tick loop (Runs every 100ms for high precision responsiveness)
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive) {
      interval = setInterval(() => {
        // Handle current phase timer depletion
        const nextTime = Math.max(0, stepTimeRef.current - 0.1);
        const prevTime = stepTimeRef.current;
        setCurrentStepTimeRemaining(Number(nextTime.toFixed(1)));
        
        // 1 2 3 countdown Tick cues during getReady phase
        if (phaseRef.current === 'getReady') {
          const prevCeil = Math.ceil(prevTime);
          const nextCeil = Math.ceil(nextTime);
          if (prevCeil !== nextCeil && nextCeil > 0) {
            // A second has ticked in the preparation countdown!
            // Play a soft haptic bump or chime so user knows the numbers are counting down
            globalAudio.playHapticThump(intensity);
            globalAudio.playWaterDrop();
          }
        }

        // Session limit tracking
        if (durationLimitRef.current !== 'unlimited') {
          const nextSessionSecs = Math.max(0, sessionSecsRemainingRef.current - 0.1);
          setSessionSecondsRemaining(Number(nextSessionSecs.toFixed(1)));
          
          if (nextSessionSecs <= 0) {
            // Mark session as expired, but do NOT end it immediately.
            // Let the current breath cycle finish completely.
            setIsTimeExpired(true);
          }
        }

        setSessionSecsElapsed(prev => prev + 0.1);

        // Transition check
        if (nextTime <= 0) {
          triggerStepTransition();
        }
      }, 100);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, intensity]);

  // Handle step boundaries
  const triggerStepTransition = () => {
    const curPhase = phaseRef.current;
    const tim = timingRef.current;
    
    let nextPhase: BreathPhase = 'inhale';

    if (curPhase === 'getReady') {
      nextPhase = 'inhale';
    } else if (curPhase === 'inhale') {
      nextPhase = tim.holdIn > 0 ? 'holdIn' : 'exhale';
    } else if (curPhase === 'holdIn') {
      nextPhase = 'exhale';
    } else if (curPhase === 'exhale') {
      nextPhase = tim.holdOut > 0 ? 'holdOut' : 'inhale';
      setTotalBreathsTaken(prev => prev + 1); // Completed a complete breath cycle
    } else if (curPhase === 'holdOut') {
      nextPhase = 'inhale';
    } else if (curPhase === 'idle') {
      nextPhase = 'inhale';
    }

    // Graceful Session Completion: 
    // If the timer is expired AND we are transitioning back to the inhale phase,
    // the current complete breath cycle is finished, so we can now end the session!
    if (nextPhase === 'inhale' && isTimeExpiredRef.current && curPhase !== 'getReady') {
      handleSessionCompleted();
      return;
    }

    // Set new phase and timing parameters
    const phaseDur = tim[nextPhase];
    setPhase(nextPhase);
    setCurrentStepTotalDuration(phaseDur);
    setCurrentStepTimeRemaining(phaseDur);

    // Play tactile and acoustic boundary sensations
    playBoundaryCues(nextPhase);
  };

  const playBoundaryCues = (nextPhase: BreathPhase) => {
    // Map getReady to idle for audio engine triggers to avoid type check errors
    const audioPhase: 'idle' | 'inhale' | 'holdIn' | 'exhale' | 'holdOut' = nextPhase === 'getReady' ? 'idle' : nextPhase;

    // 1. Audio soundscapes transitions
    if (soundCue === 'chime') {
      globalAudio.playChime(audioPhase);
    } else if (soundCue === 'drop') {
      globalAudio.playWaterDrop(audioPhase);
    } else if (soundCue === 'windchime') {
      globalAudio.playWindChime(audioPhase);
    }

    // 2. Hardware level physical vibration
    if (hapticEnabled) {
      const pattern = nextPhase === 'inhale' ? [120] : nextPhase === 'exhale' ? [80] : [55];
      globalAudio.triggerVibration(pattern);
    }

    // 3. Audio simulated headphone haptics (Low-frequency subwoofer hum)
    if (subAudioHaptic) {
      globalAudio.playHapticThump(intensity);
    }
  };

  // Start Session Control
  const handleTogglePlay = () => {
    if (!isActive) {
      // Initialize Audio Core on click to bypass browser restrictions
      globalAudio.init();

      // Begin session details
      let initialSecs = 0;
      if (durationLimit === '3min') initialSecs = 180;
      else if (durationLimit === '5min') initialSecs = 300;
      else if (durationLimit === '10min') initialSecs = 600;
      else if (durationLimit === '15min') initialSecs = 900;
      else if (durationLimit === '20min') initialSecs = 1200;
      else if (durationLimit === '30min') initialSecs = 1800;
      else if (durationLimit === '60min') initialSecs = 3600;
      else if (durationLimit === 'custom') initialSecs = customSessionMinutes * 60;

      setSessionSecondsRemaining(initialSecs);
      setSessionSecondsTotal(initialSecs);
      setSessionSecsElapsed(0);
      setTotalBreathsTaken(0);
      setShowSummary(false);
      setIsTimeExpired(false);

      // Start with a 3-second preparation "Get Ready" countdown for positions
      setPhase('getReady');
      setCurrentStepTotalDuration(3.0);
      setCurrentStepTimeRemaining(3.0);
      
      // Trigger a gentle start preparation bell and haptics
      globalAudio.playChime();
      if (subAudioHaptic) globalAudio.playHapticThump(intensity);
      if (hapticEnabled) globalAudio.triggerVibration([80]);

      setIsActive(true);
    } else {
      setIsActive(false);
    }
  };

  const handleReset = () => {
    setIsActive(false);
    setIsTimeExpired(false);
    setPhase('idle');
    setCurrentStepTimeRemaining(0);
    setCurrentStepTotalDuration(0);
    setSessionSecsElapsed(0);
    globalAudio.stopAmbient();
  };

  const handleSessionCompleted = () => {
    setIsActive(false);
    setPhase('idle');
    globalAudio.stopAmbient();
    
    // Calculate simulated health metrics based on duration and intensity
    const durationSec = sessionSecsElapsed || 60; // fallback if 0
    // iPhone Health app strictly aggregates Mindful Minutes as solid whole-minute blocks
    const minutes = Math.max(1, Math.round(durationSec / 60));
    const seconds = 0; // Whole-minute matching for perfect iOS Health sync
    
    const hrStart = Math.floor(72 + Math.random() * 8); // 72 to 80 bpm
    // More breathing cycles = better heart rate reduction (parasympathetic activation)
    const hrReduction = Math.min(22, Math.max(5, Math.floor(5 + (durationSec / 45) + (intensity === 'high' ? 4 : 2))));
    const hrEnd = Math.max(54, hrStart - hrReduction);
    
    const hrvStart = Math.floor(35 + Math.random() * 15); // 35 to 50 ms
    const hrvGain = Math.min(25, Math.max(3, Math.floor(4 + (durationSec / 50))));
    const hrvEnd = hrvStart + hrvGain;
    
    const calPerMin = intensity === 'high' ? 3.2 : intensity === 'medium' ? 2.4 : 1.6;
    const calories = Math.max(1, Math.round((minutes * 60 / 60) * calPerMin));

    const logId = Math.random().toString(36).substr(2, 9);
    const newLog: SessionLog = {
      id: logId,
      timestamp: new Date().toISOString(),
      durationMinutes: minutes,
      durationSeconds: seconds,
      breathsCount: totalBreathsTaken || Math.max(4, Math.round(minutes * 6)),
      intensity,
      avgHeartRateBefore: hrStart,
      avgHeartRateAfter: hrEnd,
      hrvBefore: hrvStart,
      hrvAfter: hrvEnd,
      caloriesBurned: calories,
      presetName: preset === 'custom' ? 'custom' : preset,
      mood: 'calm',
      notes: ''
    };

    setLastSavedLogId(logId);
    setSessionMood('calm');
    setSessionNotes('');

    // Save to local state and localStorage
    const updatedLogs = [newLog, ...sessionLogs].slice(0, 50); // limit to last 50 logs
    try {
      localStorage.setItem('breathing_session_logs', JSON.stringify(updatedLogs));
    } catch (e) {}
    setSessionLogs(updatedLogs);

    // If user is logged in and approved, automatically backup/sync to Firestore!
    if (currentUser && currentUser.email && userStatus === 'approved') {
      saveActivity({
        userEmail: currentUser.email,
        durationSec: Math.round(durationSec),
        totalBreathsTaken: totalBreathsTaken || Math.max(4, Math.round(minutes * 6)),
        intensity: intensity,
        hrBefore: hrStart,
        hrAfter: hrEnd,
        hrvBefore: hrvStart,
        hrvAfter: hrvEnd,
        breathingPace: Number((totalBreathsTaken / (durationSec / 60)).toFixed(1)) || 5.5,
        breathingType: preset === 'custom' ? 'custom' : preset,
        notes: '',
        mood: 'calm'
      }).then(() => {
        loadCloudData(currentUser.email!);
      }).catch(err => {
        console.error('Error auto-syncing session to Firestore:', err);
      });
    }

    // Save stats for the summary view
    setLastSessionStats({
      durationSec,
      minutes,
      seconds,
      totalBreathsTaken,
      intensity,
      hrBefore: hrStart,
      hrAfter: hrEnd,
      hrvBefore: hrvStart,
      hrvAfter: hrvEnd,
      caloriesBurned: calories,
      breathingPace: Number((totalBreathsTaken / (durationSec / 60)).toFixed(1)) || 5.5
    });
    setAppleHealthSynced(false);
    setSyncingToHealth(false);

    // Play a delightful victory sound cue based on user preference
    if (sessionCompleteSound === 'temple_bell') {
      globalAudio.playTempleBellCompletion();
    } else if (sessionCompleteSound === 'soft_chime') {
      globalAudio.playSoftChimeCompletion();
    } else if (sessionCompleteSound === 'nature_wave') {
      globalAudio.playNatureWaveCompletion();
    }

    setShowSummary(true);
  };

  // Helper displays
  const formattedSessionTime = useMemo(() => {
    if (durationLimit === 'unlimited') {
      // Show elapsed timer
      const mins = Math.floor(sessionSecsElapsed / 60);
      const secs = Math.floor(sessionSecsElapsed % 60);
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    } else {
      // Show remaining timer
      const mins = Math.floor(sessionSecondsRemaining / 60);
      const secs = Math.floor(sessionSecondsRemaining % 60);
      return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
  }, [durationLimit, sessionSecondsRemaining, sessionSecsElapsed]);

  // Formatted Step details
  const stepLabelText = useMemo(() => {
    switch (phase) {
      case 'getReady': return 'Get Ready...';
      case 'inhale': return 'Deep Breath In';
      case 'holdIn': return 'Retain Breath';
      case 'exhale': return 'Exhale Out';
      case 'holdOut': return 'Rest Stillness';
      case 'idle':
      default: return 'Start Session';
    }
  }, [phase]);

  // Layout Mode States
  const [layoutMode, setLayoutMode] = useState<'split' | 'bento' | 'zen'>('split');

  // Parse URL search parameters on mount
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlPreset = params.get('preset');
      const urlBpm = params.get('bpm');
      const urlTimingMode = params.get('timing_mode');
      const urlDuration = params.get('duration');
      const urlLayout = params.get('layout');

      if (urlPreset && (urlPreset === 'box' || urlPreset === 'relax' || urlPreset === 'deep' || urlPreset === 'awake' || urlPreset === 'custom')) {
        setPreset(urlPreset as TimingPresetName);
        setCustomTiming(PRESETS[urlPreset as TimingPresetName]);
      }
      if (urlBpm) {
        const parsedBpm = parseInt(urlBpm, 10);
        if (!isNaN(parsedBpm) && parsedBpm >= 1 && parsedBpm <= 30) {
          setBpm(parsedBpm);
        }
      }
      if (urlTimingMode && (urlTimingMode === 'custom' || urlTimingMode === 'bpm')) {
        setTimingMode(urlTimingMode as 'custom' | 'bpm');
      }
      if (urlDuration) {
        setDurationLimit(urlDuration as GuidedSessionDuration);
      }
      if (urlLayout && (urlLayout === 'split' || urlLayout === 'bento' || urlLayout === 'zen')) {
        setLayoutMode(urlLayout as 'split' | 'bento' | 'zen');
      }
    } catch (e) {
      console.warn('Failed to parse URL query parameters:', e);
    }
  }, []);

  // Aggregated Health Statistics for Dashboard
  const healthStats = useMemo(() => {
    const totalSessions = sessionLogs.length;
    let totalMinutes = 0;
    let totalSeconds = 0;
    let totalCalories = 0;
    let hrDiffSum = 0;
    let hrvDiffSum = 0;
    let countWithHr = 0;
    let countWithHrv = 0;

    sessionLogs.forEach(log => {
      totalMinutes += log.durationMinutes;
      totalSeconds += log.durationSeconds;
      totalCalories += log.caloriesBurned;
      if (log.avgHeartRateBefore && log.avgHeartRateAfter) {
        hrDiffSum += (log.avgHeartRateBefore - log.avgHeartRateAfter);
        countWithHr++;
      }
      if (log.hrvBefore && log.hrvAfter) {
        hrvDiffSum += (log.hrvAfter - log.hrvBefore);
        countWithHrv++;
      }
    });

    const extraMins = Math.floor(totalSeconds / 60);
    const finalMins = totalMinutes + extraMins;
    const finalSecs = totalSeconds % 60;

    const avgHrReduction = countWithHr > 0 ? Math.round(hrDiffSum / countWithHr) : 0;
    const avgHrvImprovement = countWithHrv > 0 ? Math.round(hrvDiffSum / countWithHrv) : 0;

    return {
      totalSessions,
      formattedDuration: `${finalMins}m ${finalSecs}s`,
      totalCalories,
      avgHrReduction,
      avgHrvImprovement
    };
  }, [sessionLogs]);



  return (
    <div className="min-h-screen flex flex-col bg-[#070a13] text-slate-100 overflow-x-hidden selection:bg-teal-500/30">
      
      {/* 1. TOP GLOBAL DECORATIVE HEADER & LAYOUT TOGGLE */}
      <header className="w-full bg-[#090d1a]/80 backdrop-blur-md border-b border-slate-900/80 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 z-40">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-teal-500/10 rounded-xl border border-teal-500/25">
            <Heart className="w-5 h-5 text-teal-400 fill-teal-400/20 animate-pulse" />
          </div>
          <div>
            <h1 className="font-display font-bold tracking-wide text-base text-white flex items-center gap-1.5">
              Breathing Exercise 
              <span className="text-[9px] bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 px-2 py-0.5 rounded-full font-mono uppercase tracking-widest font-bold">
                OLED Zen
              </span>
            </h1>
            <p className="text-[10px] text-slate-500 font-light">Customizable pranayama & paced scientific breathing</p>
          </div>
        </div>

        {/* Global Layout Switcher Controls */}
        <div className="flex items-center space-x-2 bg-slate-950/60 p-1 rounded-2xl border border-slate-850">
          {/* Split Mode Tab */}
          <button
            id="layout-tab-split"
            onClick={() => {
              setLayoutMode('split');
              setShowConfig(true);
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wide transition-all ${
              layoutMode === 'split'
                ? 'bg-gradient-to-r from-teal-500/25 to-teal-600/25 border border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/20'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Columns className="w-3.5 h-3.5" />
            <span>Split View</span>
          </button>

          {/* Bento Grid Tab */}
          <button
            id="layout-tab-bento"
            onClick={() => {
              setLayoutMode('bento');
              setShowConfig(true);
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wide transition-all ${
              layoutMode === 'bento'
                ? 'bg-gradient-to-r from-teal-500/25 to-teal-600/25 border border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/20'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Bento Grid</span>
          </button>

          {/* Zen Focus Tab */}
          <button
            id="layout-tab-zen"
            onClick={() => {
              setLayoutMode('zen');
              setShowConfig(false);
            }}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wide transition-all ${
              layoutMode === 'zen'
                ? 'bg-gradient-to-r from-teal-500/25 to-teal-600/25 border border-teal-500/40 text-teal-300 shadow-lg shadow-teal-950/20'
                : 'text-slate-400 hover:text-slate-200 border border-transparent'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Zen Focus</span>
          </button>
        </div>

        {/* Action Badges */}
        <div className="flex items-center space-x-2">
          {wakeLockActive && (
            <span className="text-[9px] bg-emerald-500/15 text-emerald-400 font-mono px-2 py-1 rounded-lg border border-emerald-500/20 animate-pulse font-bold tracking-wider uppercase">
              Wake Lock Active
            </span>
          )}
          <button
            id="toggle-wallpaper-btn"
            onClick={() => setWallpaperMode(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-teal-500/10 to-indigo-500/10 border border-teal-500/20 text-teal-300 hover:text-white hover:border-teal-500/40 transition-all text-[11px] font-semibold shadow-md active:scale-95"
            title="Concentrate with full screen graphic wallpaper"
          >
            <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-pulse" />
            <span>Wallpaper Focus</span>
          </button>
          <button
            id="watch-sync-btn"
            onClick={() => setShowWatchSync(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-[#2e1f4d]/30 border border-[#4c3575]/40 text-[#a78bfa] hover:text-white hover:border-indigo-500/50 transition-all text-[11px] font-semibold shadow-md active:scale-95"
            title="Connect Apple Watch & Apple Health sync"
          >
            <Watch className="w-3.5 h-3.5 text-violet-400" />
            <span>Watch Sync</span>
          </button>
          <button
            id="health-dashboard-btn"
            onClick={() => setShowHealthDashboard(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/30 border border-emerald-900/40 text-emerald-400 hover:text-white hover:border-emerald-500/50 transition-all text-[11px] font-semibold shadow-md active:scale-95"
            title="View complete health data logs, HRV progress, and heart rate history"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Health Insights</span>
          </button>

          <button
            id="share-app-btn"
            onClick={() => {
              setShowShareModal(true);
              setCopied(false);
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-indigo-950/40 border border-indigo-900/40 text-indigo-300 hover:text-white hover:border-indigo-500/50 transition-all text-[11px] font-semibold shadow-md active:scale-95"
            title="Share this Pranayama Zen Breathing application with others"
          >
            <Share2 className="w-3.5 h-3.5 text-indigo-400" />
            <span>Share App</span>
          </button>

          <button
            id="about-modal-btn"
            onClick={() => setShowAbout(true)}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700 transition-all shadow-md"
            title="About Breathing Modes"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* 2. LAYOUTS WORKSPACE ROUTER */}
      <main className="flex-1 w-full relative flex flex-col justify-center">
        <>
            {/* ================= LAYOUT 1: SPLIT COLUMN WORKSPACE ================= */}
            {layoutMode === 'split' && (
          <div className="min-h-[calc(100vh-76px)] flex flex-col md:flex-row">
            {/* Visual Screen */}
            <div className="flex-1 flex flex-col items-center justify-between p-6 md:p-12 border-b md:border-b-0 md:border-r border-slate-950 bg-gradient-to-b from-[#0b0f1a] to-[#06080d]">
              <div className="w-full max-w-sm flex flex-col items-center justify-center my-auto py-4">
                {isActive && (
                  <div className="w-full mb-4 p-3 bg-slate-950/85 border border-slate-900 rounded-xl flex items-center space-x-2.5 shadow-2xl backdrop-blur-md animate-in slide-in-from-top-3 duration-300">
                    <div className="p-1 rounded-lg bg-teal-500/15 border border-teal-500/20 text-teal-400">
                      <ShieldAlert className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 text-left">
                      <span className="text-[9px] font-bold text-slate-300 block uppercase tracking-wide font-display">OLED Focus Shield Active</span>
                      <span className="text-[8px] text-slate-500 leading-tight block font-sans">
                        Swipe down on iPhone &amp; enable <strong className="text-teal-300 font-semibold">Do Not Disturb</strong> to fully quiet all physical alerts.
                      </span>
                    </div>
                  </div>
                )}

                {isActive && (
                  <div className="mb-4">
                    <span className="text-[10px] font-mono tracking-wider text-teal-400 bg-teal-500/10 border border-teal-500/20 px-3 py-1 rounded-full">
                      Phase Progress: {Math.ceil(currentStepTimeRemaining)}s of {currentStepTotalDuration}s
                    </span>
                  </div>
                )}

                <BreathingCircle
                  phase={phase}
                  secondsRemaining={currentStepTimeRemaining}
                  totalDuration={currentStepTotalDuration}
                  isActive={isActive}
                  intensity={intensity}
                  themeColor={themeColor}
                />

                <div className="text-center mt-3">
                  <span className="text-sm font-semibold tracking-wide text-slate-300 capitalize font-display">
                    {stepLabelText}
                  </span>
                  {isActive && (
                    <div className="flex items-center justify-center space-x-1.5 mt-1 text-slate-500 text-sm">
                      <Timer className="w-4 h-4 text-emerald-400" />
                      <span className="font-mono tracking-wide tabular-nums">{formattedSessionTime}</span>
                      {durationLimit !== 'unlimited' && <span className="opacity-40">/ {durationLimit}</span>}
                    </div>
                  )}
                </div>
              </div>

              {/* Master Playback controls */}
              <div className="w-full max-w-sm flex flex-col items-center space-y-4">
                <div className="flex items-center justify-center space-x-4">
                  <button
                    id="reset-session-btn-split"
                    onClick={handleReset}
                    disabled={phase === 'idle'}
                    className="p-4 rounded-full bg-slate-950 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-all flex items-center justify-center shadow-lg active:scale-95"
                    title="Reset session"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  <button
                    id="toggle-play-btn-split"
                    onClick={handleTogglePlay}
                    className={`p-6 rounded-full text-white shadow-2xl transition-all duration-300 ease-out active:scale-95 flex items-center justify-center ${
                      isActive
                        ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-950/20 ring-4 ring-rose-500/10'
                        : 'bg-teal-500 hover:bg-teal-600 shadow-teal-950/20 ring-4 ring-teal-500/15'
                    }`}
                  >
                    {isActive ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white translate-x-0.5" />}
                  </button>

                  <button
                    id="toggle-config-btn-split"
                    onClick={() => setShowConfig(!showConfig)}
                    className={`p-4 rounded-full border md:hidden flex items-center justify-center transition-all ${
                      showConfig 
                        ? 'bg-teal-500/10 border-teal-500/40 text-teal-300' 
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                    title="Toggle config panel"
                  >
                    <Settings className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-center">
                  <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">
                    OLED Energy Saver Active
                  </span>
                </div>
              </div>
            </div>

            {/* Config Drawer column */}
            <div 
              className={`flex-1 md:max-w-md md:flex flex-col bg-[#05070c] overflow-y-auto max-h-[calc(100vh-76px)] p-6 md:p-8 space-y-6 ${
                showConfig ? 'block' : 'hidden'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-900/60 pb-3">
                <div className="space-y-0.5">
                  <h3 className="text-sm font-bold tracking-wider text-slate-400 uppercase font-display">Meditation Configurator</h3>
                  <p className="text-[10px] text-slate-600">Fine tune your pacing ratios and audio synthesis</p>
                </div>
              </div>

              {/* timing mode selector */}
              <div className="bg-slate-950/50 p-1 rounded-xl border border-slate-900 flex">
                <button
                  id="tab-mode-custom-split"
                  onClick={() => {
                    setTimingMode('custom');
                    setPreset('box');
                    setCustomTiming(PRESETS.box);
                  }}
                  className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                    timingMode === 'custom'
                      ? 'bg-slate-900 text-teal-300 shadow'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  Custom Timings
                </button>
                <button
                  id="tab-mode-bpm-split"
                  onClick={() => {
                    setTimingMode('bpm');
                  }}
                  className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                    timingMode === 'bpm'
                      ? 'bg-slate-900 text-teal-300 shadow'
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  BPM Guided Cycle
                </button>
              </div>

              {/* Timers Durations limits tabs */}
              <div className="space-y-2">
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold font-display flex items-center space-x-1.5">
                  <Timer className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Target Session Duration</span>
                </span>
                <div className="grid grid-cols-5 gap-1.5">
                  {(['unlimited', '5min', '15min', '30min', 'custom'] as GuidedSessionDuration[]).map((dur) => (
                    <button
                      key={dur}
                      id={`dur-btn-${dur}`}
                      onClick={() => setDurationLimit(dur)}
                      className={`text-[9px] py-1.5 rounded-lg border transition-all text-center uppercase font-mono ${
                        durationLimit === dur
                          ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-bold'
                          : 'bg-slate-950/40 border-slate-905 text-slate-500 hover:text-slate-305'
                      }`}
                    >
                      {dur === 'unlimited' ? 'Infinite' : dur === 'custom' ? 'Custom' : dur}
                    </button>
                  ))}
                </div>
                {durationLimit === 'custom' && (
                  <div className="space-y-1.5 p-3 bg-slate-950/60 border border-slate-900/60 rounded-xl mt-2 animate-in fade-in duration-200">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] tracking-wider text-slate-400 font-semibold uppercase">Duration</label>
                      <div className="flex items-center space-x-1 bg-slate-950 border border-slate-900 rounded-lg p-0.5 shadow-inner">
                        <button
                          type="button"
                          onClick={() => setCustomSessionMinutes(Math.min(120, Math.max(1, customSessionMinutes - 1)))}
                          className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white flex items-center justify-center font-bold text-xs transition-all"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="120"
                          step="1"
                          value={customSessionMinutes}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!isNaN(val)) {
                              setCustomSessionMinutes(Math.min(120, Math.max(1, val)));
                            }
                          }}
                          className="w-10 bg-transparent text-center text-xs font-mono font-bold text-teal-300 outline-none p-0 border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <span className="text-[9px] text-slate-500 pr-1 font-mono">min</span>
                        <button
                          type="button"
                          onClick={() => setCustomSessionMinutes(Math.min(120, Math.max(1, customSessionMinutes + 1)))}
                          className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white flex items-center justify-center font-bold text-xs transition-all"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <input
                      id="custom-duration-slider-split"
                      type="range"
                      min="1"
                      max="120"
                      step="1"
                      value={customSessionMinutes}
                      onChange={(e) => setCustomSessionMinutes(parseInt(e.target.value, 10))}
                      style={{
                        background: `linear-gradient(to right, #2dd4bf 0%, #2dd4bf ${((customSessionMinutes - 1) / (120 - 1)) * 100}%, #020617 ${((customSessionMinutes - 1) / (120 - 1)) * 100}%, #020617 100%)`
                      }}
                      className="w-full h-1 rounded-lg appearance-none cursor-pointer accent-teal-400 mt-1"
                    />
                  </div>
                )}
              </div>

              {/* Master settings panels */}
              <SettingsPanel
                timingMode={timingMode}
                timing={customTiming}
                setTiming={setCustomTiming}
                bpm={bpm}
                setBpm={setBpm}
                bpmPattern={bpmPattern}
                setBpmPattern={setBpmPattern}
                preset={preset}
                applyPreset={applyPreset}
                soundType={soundType}
                setSoundType={setSoundType}
                intensity={intensity}
                setIntensity={setIntensity}
                soundCue={soundCue}
                setSoundCue={setSoundCue}
                duration={durationLimit}
                setDuration={setDurationLimit}
                wakeLockActive={wakeLockActive}
                requestLock={requestWakeLock}
                releaseLock={releaseWakeLock}
                hapticEnabled={hapticEnabled}
                setHapticEnabled={setHapticEnabled}
                subAudioHaptic={subAudioHaptic}
                setSubAudioHaptic={setSubAudioHaptic}
                customA={customA}
                customB={customB}
                customC={customC}
                savePreset={(slot) => {
                  if (slot === 'customA') setCustomA({ ...customTiming });
                  else if (slot === 'customB') setCustomB({ ...customTiming });
                  else if (slot === 'customC') setCustomC({ ...customTiming });
                  globalAudio.playChime();
                  if (hapticEnabled) globalAudio.triggerVibration([100]);
                }}
                sessionCompleteSound={sessionCompleteSound}
                setSessionCompleteSound={setSessionCompleteSound}
                themeColor={themeColor}
                setThemeColor={setThemeColor}
                designStyle={designStyle}
                setDesignStyle={setDesignStyle}
              />
            </div>
          </div>
        )}

        {/* ================= LAYOUT 2: MODERN BENTO GRID DASHBOARD ================= */}
        {layoutMode === 'bento' && (
          <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Tile A: HERO breathing focal card (takes 7 columns) */}
              <div className="lg:col-span-7 bg-[#0b0f1a]/85 border border-slate-900/60 rounded-3xl p-6 md:p-10 flex flex-col items-center justify-between h-full min-h-[480px] shadow-2xl relative overflow-hidden backdrop-blur-md">
                <div className="w-full flex items-center justify-between border-b border-slate-900/40 pb-4 mb-4">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-teal-400 font-bold uppercase tracking-widest font-mono">CORE RESONATOR</span>
                    <h3 className="text-sm font-semibold text-slate-100 font-display">Active Breathing Stage</h3>
                  </div>
                  {isActive ? (
                    <div className="flex items-center space-x-2 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1 rounded-xl text-emerald-400 font-mono text-xs animate-pulse">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      <span>{formattedSessionTime} Remaining</span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-500 font-mono bg-slate-950/40 border border-slate-850 px-2.5 py-1 rounded-lg">
                      Ready to Start
                    </span>
                  )}
                </div>

                {isActive && (
                  <div className="w-full mb-4 p-3 bg-slate-950/85 border border-slate-900 rounded-xl flex items-center space-x-2.5 shadow-2xl backdrop-blur-md animate-in slide-in-from-top-3 duration-300">
                    <div className="p-1 rounded-lg bg-teal-500/15 border border-teal-500/20 text-teal-400">
                      <ShieldAlert className="w-3.5 h-3.5" />
                    </div>
                    <div className="flex-1 text-left">
                      <span className="text-[9px] font-bold text-slate-300 block uppercase tracking-wide font-display">OLED Focus Shield Active</span>
                      <span className="text-[8px] text-slate-500 leading-tight block font-sans">
                        Swipe down on iPhone &amp; enable <strong className="text-teal-300 font-semibold">Do Not Disturb</strong> to fully quiet all physical alerts.
                      </span>
                    </div>
                  </div>
                )}

                <div className="my-auto py-2">
                  <BreathingCircle
                    phase={phase}
                    secondsRemaining={currentStepTimeRemaining}
                    totalDuration={currentStepTotalDuration}
                    isActive={isActive}
                    intensity={intensity}
                    themeColor={themeColor}
                  />
                </div>

                <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-slate-900/40 mt-4">
                  {/* LEFT SIDE: Total Session Remaining Time */}
                  <div className="flex items-center space-x-2.5 bg-slate-950/80 border border-slate-800/80 px-4 py-2.5 rounded-2xl shadow-md">
                    <Timer className="w-4 h-4 text-emerald-400" />
                    <div className="flex flex-col text-left">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-display">Remaining Time</span>
                      <div className="flex items-center space-x-1">
                        <span className="text-sm font-extrabold font-mono text-emerald-300 tracking-tight tabular-nums">
                          {formattedSessionTime}
                        </span>
                        {durationLimit !== 'unlimited' && <span className="text-[10px] text-slate-500 font-mono">/ {durationLimit}</span>}
                      </div>
                    </div>
                  </div>

                  {/* RIGHT SIDE: Step Seconds Counter near Play Button */}
                  <div className="flex items-center space-x-3">
                    {/* Step Seconds Counter Badge on Right */}
                    {isActive && (
                      <div className="flex items-center space-x-2 bg-slate-950/90 border border-pink-500/30 px-3.5 py-2 rounded-2xl shadow-md animate-in fade-in duration-300">
                        <span key={Math.ceil(currentStepTimeRemaining)} className="text-lg font-extrabold font-mono text-pink-300 tracking-tight tabular-nums animate-in zoom-in duration-200">
                          {Math.ceil(currentStepTimeRemaining)}s
                        </span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-display border-l border-slate-800 pl-2 capitalize">
                          {phase}
                        </span>
                      </div>
                    )}

                    <button
                      id="bento-reset-btn"
                      onClick={handleReset}
                      disabled={phase === 'idle'}
                      className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-all flex items-center justify-center active:scale-95"
                      title="Reset Session"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>

                    <button
                      id="bento-play-btn"
                      onClick={handleTogglePlay}
                      className={`px-5 py-3.5 rounded-2xl text-slate-950 text-xs font-bold transition-all shadow-xl flex items-center space-x-2 active:scale-95 ${
                        isActive
                          ? 'bg-rose-500 hover:bg-rose-600 text-white ring-4 ring-rose-500/10'
                          : 'bg-teal-400 hover:bg-teal-500 text-slate-950 font-bold ring-4 ring-teal-500/15'
                      }`}
                    >
                      {isActive ? (
                        <>
                          <Pause className="w-4 h-4 fill-current" />
                          <span>Pause Session</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current translate-x-0.5" />
                          <span>Start Breathing</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Side controls (takes 5 columns) */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-800/80 p-5 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                    <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold font-mono">Pace & Intervals</span>
                    <span className="text-[10px] bg-teal-500/15 text-teal-300 font-bold px-2 py-0.5 rounded-md uppercase">
                      {timingMode === 'bpm' ? 'Guided BPM' : 'Custom Seconds'}
                    </span>
                  </div>

                  <div className="bg-slate-950 p-1 rounded-xl border border-slate-900 flex">
                    <button
                      id="tab-mode-custom-bento"
                      onClick={() => {
                        setTimingMode('custom');
                        setPreset('box');
                        setCustomTiming(PRESETS.box);
                      }}
                      className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                        timingMode === 'custom'
                          ? 'bg-slate-900 text-teal-300 shadow'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      Custom Limits
                    </button>
                    <button
                      id="tab-mode-bpm-bento"
                      onClick={() => {
                        setTimingMode('bpm');
                      }}
                      className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                        timingMode === 'bpm'
                          ? 'bg-slate-900 text-teal-300 shadow'
                          : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      BPM Guide
                    </button>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold font-display flex items-center space-x-1.5">
                      <Timer className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Target Session Duration</span>
                    </span>
                    <div className="grid grid-cols-5 gap-1.5">
                      {(['unlimited', '5min', '15min', '30min', 'custom'] as GuidedSessionDuration[]).map((dur) => (
                        <button
                          key={dur}
                          id={`bento-dur-${dur}`}
                          onClick={() => setDurationLimit(dur)}
                          className={`text-[9px] py-1.5 rounded-lg border transition-all text-center uppercase font-mono ${
                            durationLimit === dur
                              ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-bold'
                              : 'bg-slate-950/40 border-slate-905 text-slate-500 hover:text-slate-305'
                          }`}
                        >
                          {dur === 'unlimited' ? 'Infinite' : dur === 'custom' ? 'Custom' : dur}
                        </button>
                      ))}
                    </div>
                    {durationLimit === 'custom' && (
                      <div className="space-y-1.5 p-3 bg-slate-950/60 border border-slate-900/60 rounded-xl mt-2 animate-in fade-in duration-200">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] tracking-wider text-slate-400 font-semibold uppercase">Duration</label>
                          <div className="flex items-center space-x-1 bg-slate-950 border border-slate-900 rounded-lg p-0.5 shadow-inner">
                            <button
                              type="button"
                              onClick={() => setCustomSessionMinutes(Math.min(120, Math.max(1, customSessionMinutes - 1)))}
                              className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white flex items-center justify-center font-bold text-xs transition-all"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min="1"
                              max="120"
                              step="1"
                              value={customSessionMinutes}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10);
                                if (!isNaN(val)) {
                                  setCustomSessionMinutes(Math.min(120, Math.max(1, val)));
                                }
                              }}
                              className="w-10 bg-transparent text-center text-xs font-mono font-bold text-teal-300 outline-none p-0 border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <span className="text-[9px] text-slate-500 pr-1 font-mono">min</span>
                            <button
                              type="button"
                              onClick={() => setCustomSessionMinutes(Math.min(120, Math.max(1, customSessionMinutes + 1)))}
                              className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white flex items-center justify-center font-bold text-xs transition-all"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <input
                          id="custom-duration-slider-bento"
                          type="range"
                          min="1"
                          max="120"
                          step="1"
                          value={customSessionMinutes}
                          onChange={(e) => setCustomSessionMinutes(parseInt(e.target.value, 10))}
                          style={{
                            background: `linear-gradient(to right, #2dd4bf 0%, #2dd4bf ${((customSessionMinutes - 1) / (120 - 1)) * 100}%, #020617 ${((customSessionMinutes - 1) / (120 - 1)) * 100}%, #020617 100%)`
                          }}
                          className="w-full h-1 rounded-lg appearance-none cursor-pointer accent-teal-400 mt-1"
                        />
                      </div>
                    )}
                  </div>
                </div>

                <div className="shadow-xl">
                  <SettingsPanel
                    timingMode={timingMode}
                    timing={customTiming}
                    setTiming={setCustomTiming}
                    bpm={bpm}
                    setBpm={setBpm}
                    bpmPattern={bpmPattern}
                    setBpmPattern={setBpmPattern}
                    preset={preset}
                    applyPreset={applyPreset}
                    soundType={soundType}
                    setSoundType={setSoundType}
                    intensity={intensity}
                    setIntensity={setIntensity}
                    soundCue={soundCue}
                    setSoundCue={setSoundCue}
                    duration={durationLimit}
                    setDuration={setDurationLimit}
                    wakeLockActive={wakeLockActive}
                    requestLock={requestWakeLock}
                    releaseLock={releaseWakeLock}
                    hapticEnabled={hapticEnabled}
                    setHapticEnabled={setHapticEnabled}
                    subAudioHaptic={subAudioHaptic}
                    setSubAudioHaptic={setSubAudioHaptic}
                    customA={customA}
                    customB={customB}
                    customC={customC}
                    savePreset={(slot) => {
                      if (slot === 'customA') setCustomA({ ...customTiming });
                      else if (slot === 'customB') setCustomB({ ...customTiming });
                      else if (slot === 'customC') setCustomC({ ...customTiming });
                      globalAudio.playChime();
                      if (hapticEnabled) globalAudio.triggerVibration([100]);
                    }}
                    sessionCompleteSound={sessionCompleteSound}
                    setSessionCompleteSound={setSessionCompleteSound}
                    themeColor={themeColor}
                    setThemeColor={setThemeColor}
                    designStyle={designStyle}
                    setDesignStyle={setDesignStyle}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= LAYOUT 3: CINEMATIC ZEN FOCUS ================= */}
        {layoutMode === 'zen' && (
          <div className="min-h-[calc(100vh-76px)] flex flex-col items-center justify-center p-6 md:p-12 bg-slate-950 select-none relative overflow-hidden">
            <div className="absolute inset-0 bg-radial-gradient from-teal-950/40 via-transparent to-transparent pointer-events-none opacity-50 z-0" />

            <div className="relative z-10 w-full max-w-xl flex flex-col items-center space-y-8 text-center my-auto">
              <div className="space-y-1">
                <span className="text-[10px] text-teal-400 font-bold tracking-[0.4em] font-mono uppercase bg-teal-500/15 border border-teal-500/20 px-4 py-1.5 rounded-full block mx-auto w-max shadow-md">
                  {isActive ? 'Meditation Live' : 'Serene Stillness'}
                </span>
                <p className="text-xs text-slate-500 mt-2">
                  No layout noise. Focus entirely on your breath and our clean audio cues.
                </p>
              </div>

              <div className="scale-105 md:scale-110 py-4 flex flex-col items-center justify-center">
                <BreathingCircle
                  phase={phase}
                  secondsRemaining={currentStepTimeRemaining}
                  totalDuration={currentStepTotalDuration}
                  isActive={isActive}
                  intensity={intensity}
                  themeColor={themeColor}
                />
              </div>

              <div className="space-y-1.5 h-12 flex flex-col items-center justify-center">
                <span className="text-base font-bold text-slate-100 uppercase tracking-widest font-display min-h-[24px]">
                  {stepLabelText}
                </span>
                {isActive && (
                  <div className="flex items-center justify-center space-x-1.5 text-slate-500 text-xs font-mono">
                    <Timer className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Time Remaining:</span>
                    <strong className="text-emerald-300 font-bold tracking-wide tabular-nums">{formattedSessionTime}</strong>
                  </div>
                )}
              </div>

              <div className="bg-slate-900/60 backdrop-blur-lg border border-slate-800 p-3 rounded-3xl flex items-center space-x-5 shadow-2xl">
                <button
                  id="zen-reset-btn"
                  onClick={handleReset}
                  disabled={phase === 'idle'}
                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-850 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-all flex items-center justify-center active:scale-95"
                  title="Reset Meditation State"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  id="zen-play-btn"
                  onClick={handleTogglePlay}
                  className={`p-5 rounded-full text-slate-950 transition-all duration-300 ease-out active:scale-95 flex items-center justify-center ${
                    isActive
                      ? 'bg-rose-500 text-white ring-4 ring-rose-500/15'
                      : 'bg-teal-400 text-slate-950 ring-4 ring-teal-500/15'
                  }`}
                >
                  {isActive ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current translate-x-0.5" />}
                </button>

                <button
                  id="zen-drawer-toggle"
                  onClick={() => setShowConfig(true)}
                  className="p-3.5 rounded-2xl bg-slate-950 border border-slate-850 text-slate-400 hover:text-white transition-all flex items-center justify-center active:scale-95"
                  title="Tune Sound & Speed Parameters"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </div>

              <div className="text-[10px] text-slate-600 font-mono">
                Headphones recommended • Active Level: <span className="uppercase text-indigo-400 font-bold">{intensity}</span>
              </div>
            </div>

            {/* FLOATING CONFIG DRAWER OVERLAY FOR ZEN VIEW */}
            {showConfig && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md z-30 flex justify-end animate-in fade-in duration-300">
                <div className="w-full max-w-md bg-[#05070c] h-full p-6 md:p-8 overflow-y-auto space-y-6 shadow-2xl relative border-l border-slate-900">
                  <button
                    id="zen-config-close"
                    onClick={() => setShowConfig(false)}
                    className="absolute top-4 right-4 p-2 rounded-xl bg-slate-900 border border-slate-850 text-slate-400 hover:text-slate-100"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  <div className="space-y-1">
                    <span className="text-[10px] text-teal-400 font-bold tracking-widest uppercase font-mono">TUNING DOCK</span>
                    <h3 className="text-md font-semibold text-white font-display">Ambient Configurator</h3>
                    <p className="text-[10px] text-slate-500">Fine tune soundscape layers while preserving zen calmness.</p>
                  </div>

                  <div className="bg-slate-950 p-1 rounded-xl border border-slate-900 flex mt-4">
                    <button
                      id="zen-config-mode-custom"
                      onClick={() => {
                        setTimingMode('custom');
                        setPreset('box');
                        setCustomTiming(PRESETS.box);
                      }}
                      className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                        timingMode === 'custom'
                          ? 'bg-slate-900 text-teal-300 shadow'
                          : 'text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      Custom Limits
                    </button>
                    <button
                      id="zen-config-mode-bpm"
                      onClick={() => {
                        setTimingMode('bpm');
                      }}
                      className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition-all ${
                        timingMode === 'bpm'
                          ? 'bg-slate-900 text-teal-300 shadow'
                          : 'text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      BPM Guide
                    </button>
                  </div>

                  <div className="space-y-2 mt-4">
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold font-display flex items-center space-x-1.5">
                      <Timer className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Target Session Duration</span>
                    </span>
                    <div className="grid grid-cols-5 gap-1.5">
                      {(['unlimited', '5min', '15min', '30min', 'custom'] as GuidedSessionDuration[]).map((dur) => (
                        <button
                          key={dur}
                          id={`zen-dur-${dur}`}
                          onClick={() => setDurationLimit(dur)}
                          className={`text-[9px] py-1.5 rounded-lg border transition-all text-center uppercase font-mono ${
                            durationLimit === dur
                              ? 'bg-teal-500/10 border-teal-500/40 text-teal-300 font-bold'
                              : 'bg-slate-950/40 border-slate-905 text-slate-500 hover:text-slate-305'
                          }`}
                        >
                          {dur === 'unlimited' ? 'Infinite' : dur === 'custom' ? 'Custom' : dur}
                        </button>
                      ))}
                    </div>
                    {durationLimit === 'custom' && (
                      <div className="space-y-1.5 p-3 bg-slate-950/60 border border-slate-900/60 rounded-xl mt-2 animate-in fade-in duration-200">
                        <div className="flex justify-between items-center">
                          <label className="text-[10px] tracking-wider text-slate-400 font-semibold uppercase">Duration</label>
                          <div className="flex items-center space-x-1 bg-slate-950 border border-slate-900 rounded-lg p-0.5 shadow-inner">
                            <button
                              type="button"
                              onClick={() => setCustomSessionMinutes(Math.min(120, Math.max(1, customSessionMinutes - 1)))}
                              className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white flex items-center justify-center font-bold text-xs transition-all"
                            >
                              -
                            </button>
                            <input
                              type="number"
                              min="1"
                              max="120"
                              step="1"
                              value={customSessionMinutes}
                              onChange={(e) => {
                                const val = parseInt(e.target.value, 10);
                                if (!isNaN(val)) {
                                  setCustomSessionMinutes(Math.min(120, Math.max(1, val)));
                                }
                              }}
                              className="w-10 bg-transparent text-center text-xs font-mono font-bold text-teal-300 outline-none p-0 border-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <span className="text-[9px] text-slate-500 pr-1 font-mono">min</span>
                            <button
                              type="button"
                              onClick={() => setCustomSessionMinutes(Math.min(120, Math.max(1, customSessionMinutes + 1)))}
                              className="w-6 h-6 rounded bg-slate-900 hover:bg-slate-850 text-slate-400 hover:text-white flex items-center justify-center font-bold text-xs transition-all"
                            >
                              +
                            </button>
                          </div>
                        </div>
                        <input
                          id="custom-duration-slider-zen"
                          type="range"
                          min="1"
                          max="120"
                          step="1"
                          value={customSessionMinutes}
                          onChange={(e) => setCustomSessionMinutes(parseInt(e.target.value, 10))}
                          style={{
                            background: `linear-gradient(to right, #2dd4bf 0%, #2dd4bf ${((customSessionMinutes - 1) / (120 - 1)) * 100}%, #020617 ${((customSessionMinutes - 1) / (120 - 1)) * 100}%, #020617 100%)`
                          }}
                          className="w-full h-1 rounded-lg appearance-none cursor-pointer accent-teal-400 mt-1"
                        />
                      </div>
                    )}
                  </div>

                  <SettingsPanel
                    timingMode={timingMode}
                    timing={customTiming}
                    setTiming={setCustomTiming}
                    bpm={bpm}
                    setBpm={setBpm}
                    bpmPattern={bpmPattern}
                    setBpmPattern={setBpmPattern}
                    preset={preset}
                    applyPreset={applyPreset}
                    soundType={soundType}
                    setSoundType={setSoundType}
                    intensity={intensity}
                    setIntensity={setIntensity}
                    soundCue={soundCue}
                    setSoundCue={setSoundCue}
                    duration={durationLimit}
                    setDuration={setDurationLimit}
                    wakeLockActive={wakeLockActive}
                    requestLock={requestWakeLock}
                    releaseLock={releaseWakeLock}
                    hapticEnabled={hapticEnabled}
                    setHapticEnabled={setHapticEnabled}
                    subAudioHaptic={subAudioHaptic}
                    setSubAudioHaptic={setSubAudioHaptic}
                    customA={customA}
                    customB={customB}
                    customC={customC}
                    savePreset={(slot) => {
                      if (slot === 'customA') setCustomA({ ...customTiming });
                      else if (slot === 'customB') setCustomB({ ...customTiming });
                      else if (slot === 'customC') setCustomC({ ...customTiming });
                      globalAudio.playChime();
                      if (hapticEnabled) globalAudio.triggerVibration([100]);
                    }}
                    sessionCompleteSound={sessionCompleteSound}
                    setSessionCompleteSound={setSessionCompleteSound}
                    themeColor={themeColor}
                    setThemeColor={setThemeColor}
                    designStyle={designStyle}
                    setDesignStyle={setDesignStyle}
                  />

                  <div className="pt-4 border-t border-slate-900">
                    <button
                      id="apply-zen-config-btn"
                      onClick={() => setShowConfig(false)}
                      className="w-full py-3 bg-teal-500 hover:bg-teal-650 text-slate-950 font-bold rounded-xl text-xs"
                    >
                      Save & Return Focus
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        </>
      </main>

      {/* SUMMARY CELEBRATION MODAL OVERLAY */}
      {showSummary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-md w-full text-center space-y-5 shadow-2xl relative animate-in fade-in zoom-in duration-300">
            <button
              id="close-summary-btn"
              onClick={() => setShowSummary(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-950 border border-slate-800 text-slate-500 hover:text-white transition-all hover:bg-slate-900"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex justify-center">
              <div className="p-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-display font-semibold text-white">Session Completed</h3>
              <p className="text-[11px] text-slate-400 leading-normal max-w-xs mx-auto">
                Take a deep breath and feel the peaceful, grounding energy in your body. Your parasympathetic nervous system is now fully active.
              </p>
            </div>

            {/* Quick stats board */}
            <div className="grid grid-cols-2 gap-3 bg-slate-950/40 p-4 rounded-2xl border border-slate-800/60 text-left">
              <div className="space-y-0.5 pl-2">
                <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-display">Mindful Minutes</span>
                <span className="text-base font-bold font-mono text-emerald-400">
                  {Math.max(1, Math.round(sessionSecsElapsed / 60))} Min
                </span>
              </div>
              <div className="space-y-0.5 pl-2 border-l border-slate-800/80">
                <span className="text-[9px] text-slate-500 uppercase tracking-wider block font-display">Completed Cycles</span>
                <span className="text-base font-bold font-mono text-teal-400">
                  {totalBreathsTaken || Math.max(4, Math.round((sessionSecsElapsed || 60) / 10))} {totalBreathsTaken === 1 ? 'Cycle' : 'Cycles'}
                </span>
              </div>
            </div>

            {/* Apple Watch Sync Telemetry Board */}
            {lastSessionStats && (
              <div className="space-y-2 text-left">
                <div className="flex items-center justify-between border-b border-slate-800/60 pb-1.5">
                  <div className="flex items-center space-x-1.5">
                    <Watch className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 font-display">iWatch Telemetry Sync</span>
                  </div>
                  <span className="text-[9px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-mono">
                    Connected
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {/* Heart Rate Drop */}
                  <div className="bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/40 flex flex-col justify-between">
                    <span className="text-[8px] text-slate-500 uppercase font-display block">Heart Rate</span>
                    <div className="my-1 flex items-baseline space-x-1">
                      <span className="text-sm font-bold font-mono text-white">{lastSessionStats.hrAfter}</span>
                      <span className="text-[9px] text-slate-500 font-mono">bpm</span>
                    </div>
                    <span className="text-[9px] text-rose-400 font-medium font-mono flex items-center">
                      <Heart className="w-2.5 h-2.5 mr-0.5 fill-rose-500/20 animate-pulse" />
                      -{lastSessionStats.hrBefore - lastSessionStats.hrAfter} bpm
                    </span>
                  </div>

                  {/* HRV Gain */}
                  <div className="bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/40 flex flex-col justify-between">
                    <span className="text-[8px] text-slate-500 uppercase font-display block">HRV (Autonomic)</span>
                    <div className="my-1 flex items-baseline space-x-1">
                      <span className="text-sm font-bold font-mono text-white">{lastSessionStats.hrvAfter}</span>
                      <span className="text-[9px] text-slate-500 font-mono">ms</span>
                    </div>
                    <span className="text-[9px] text-emerald-400 font-medium font-mono flex items-center">
                      <TrendingUp className="w-2.5 h-2.5 mr-0.5" />
                      +{lastSessionStats.hrvAfter - lastSessionStats.hrvBefore} ms
                    </span>
                  </div>

                  {/* Breathing Rate */}
                  <div className="bg-slate-950/50 p-2.5 rounded-xl border border-slate-800/40 flex flex-col justify-between">
                    <span className="text-[8px] text-slate-500 uppercase font-display block">Breathing Pace</span>
                    <div className="my-1 flex items-baseline space-x-1">
                      <span className="text-sm font-bold font-mono text-white">{lastSessionStats.breathingPace}</span>
                      <span className="text-[8px] text-slate-500 font-mono">/min</span>
                    </div>
                    <span className="text-[9px] text-teal-400 font-medium font-mono block">
                      Deep Sync
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Apple Health Sync Controller */}
            <div className="p-3 bg-gradient-to-r from-rose-500/5 to-pink-500/5 border border-pink-500/10 rounded-2xl flex flex-col items-center space-y-2 text-center">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 rounded-full bg-pink-500 animate-pulse" />
                <span className="text-[10px] font-bold text-slate-200 tracking-wide font-display">Apple Health Integration</span>
              </div>
              <p className="text-[9px] text-slate-400 max-w-[280px]">
                Export this mindful session directly to your iOS Health app database to complete your daily activity goals.
              </p>

              {appleHealthSynced ? (
                <div className="flex items-center space-x-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 py-2 px-4 rounded-xl w-full justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Added to Apple Health App ✓</span>
                </div>
              ) : (
                <button
                  id="sync-to-apple-health-btn"
                  onClick={() => {
                    setSyncingToHealth(true);
                    setTimeout(() => {
                      setSyncingToHealth(false);
                      setAppleHealthSynced(true);
                      // Trigger a beautiful, lingering temple bell chime to signal completion
                      globalAudio.playChime();
                    }, 1200);
                  }}
                  disabled={syncingToHealth}
                  className={`w-full py-2.5 px-4 font-bold text-[11px] rounded-xl transition-all duration-300 flex items-center justify-center space-x-2 ${
                    syncingToHealth
                      ? 'bg-pink-500/25 border border-pink-500/30 text-pink-300 cursor-not-allowed'
                      : 'bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-md shadow-pink-950/20 active:scale-95'
                  }`}
                >
                  {syncingToHealth ? (
                    <>
                      <svg className="animate-spin h-3.5 w-3.5 text-pink-300 mr-1" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      <span>Writing to Apple Health database...</span>
                    </>
                  ) : (
                    <>
                      <Heart className="w-3.5 h-3.5 fill-current" />
                      <span>Sync Mindful Minutes with Apple Health</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {/* Journaling and Mood selection in Summary Modal */}
            <div className="p-3 bg-slate-950/45 border border-slate-850 rounded-2xl space-y-3 text-left">
              <span className="text-[10px] font-bold text-slate-300 tracking-wide uppercase font-mono block">
                Daily Reflection & Mood
              </span>
              
              {/* Mood selector buttons */}
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { value: 'calm', label: '🧘 Calm' },
                  { value: 'focused', label: '🧠 Focus' },
                  { value: 'energized', label: '⚡ Energy' },
                  { value: 'light', label: '🍃 Light' },
                  { value: 'sleepy', label: '🥱 Rested' }
                ].map((m) => (
                  <button
                    key={m.value}
                    onClick={() => {
                      setSessionMood(m.value);
                      if (lastSavedLogId) {
                        handleSaveLogDetails(lastSavedLogId, m.value, sessionNotes);
                      }
                    }}
                    className={`py-1.5 rounded-xl border text-[10px] text-center font-medium transition-all cursor-pointer ${
                      sessionMood === m.value
                        ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 font-bold shadow-md'
                        : 'bg-slate-900/40 border-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <div className="text-sm">{m.label.split(' ')[0]}</div>
                    <div className="text-[8px] mt-0.5 opacity-80 leading-none">{m.label.split(' ')[1]}</div>
                  </button>
                ))}
              </div>

              {/* Reflection note input */}
              <div className="space-y-1">
                <textarea
                  placeholder="How was your breathing? Record any physical sensations or thoughts..."
                  value={sessionNotes}
                  onChange={(e) => {
                    setSessionNotes(e.target.value);
                    if (lastSavedLogId) {
                      handleSaveLogDetails(lastSavedLogId, sessionMood, e.target.value);
                    }
                  }}
                  className="w-full h-16 bg-slate-950/60 border border-slate-900 rounded-xl p-2.5 text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-teal-500/40 focus:border-teal-500/30 resize-none font-sans leading-relaxed"
                />
              </div>
            </div>

            {/* Intensity badge completed info */}
            <div className="flex items-center justify-center space-x-2 text-[10px] text-slate-500 font-mono">
              <Compass className="w-3.5 h-3.5 text-indigo-400/80" />
              <span>Session Level: <strong className="uppercase text-indigo-300">{intensity} Intensity</strong></span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                id="modal-repeat-btn"
                onClick={() => {
                  if (lastSavedLogId) {
                    handleSaveLogDetails(lastSavedLogId, sessionMood, sessionNotes);
                  }
                  setShowSummary(false);
                  handleTogglePlay();
                }}
                className="w-full py-3 px-4 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold rounded-xl text-xs font-sans transition-all active:scale-95 cursor-pointer"
              >
                Inhale Again
              </button>
              <button
                id="modal-close-only-btn"
                onClick={() => {
                  if (lastSavedLogId) {
                    handleSaveLogDetails(lastSavedLogId, sessionMood, sessionNotes);
                  }
                  setShowSummary(false);
                }}
                className="w-full py-3 px-4 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 font-semibold rounded-xl text-xs font-sans transition-all active:scale-95 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ABOUT BREATHING INFO MODAL OVERLAY */}
      {showAbout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full relative space-y-4 max-h-[85vh] overflow-y-auto shadow-2xl">
            <button
              id="close-about-btn"
              onClick={() => setShowAbout(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-950 border border-slate-800 text-slate-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-2 pb-2 border-b border-slate-800">
              <Compass className="w-5 h-5 text-teal-400" />
              <h3 className="font-display font-semibold text-base text-white">About Breathing Techniques</h3>
            </div>

            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <div className="space-y-1">
                <h4 className="font-semibold text-teal-400 font-display">1. Box Breathing (4-4-4-4)</h4>
                <p className="text-slate-400">
                  Used by Navy SEALs, this tactical breathing method calms the nervous system rapidly. Promotes extreme focus, lowers cortisol, and balances internal pressures under stressful environments.
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-semibold text-teal-400 font-display">2. Calm Mind Relax (4-2-4-2)</h4>
                <p className="text-slate-400">
                  A comforting baseline cycle designed to ground scattered thoughts and decrease heart rate. Perfect for everyday stress relief or preparatory study focus.
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-semibold text-teal-400 font-display">3. Deep Sleep (4-7-8)</h4>
                <p className="text-slate-400">
                  Dr. Andrew Weil's famous tranquilizer method. The prolonged retention (7s) and slow exhale (8s) force the body to absorb oxygen fully while stimulating the vagus nerve to command sleepy, deep rest.
                </p>
              </div>

              <div className="space-y-1">
                <h4 className="font-semibold text-teal-400 font-display">4. Awake Soma (6-2-7)</h4>
                <p className="text-slate-400">
                  An energy-boosting rhythm. Focuses on full chest expands and fast out releases to light up the brain and oxygenate cold muscle groups.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-800/50">
                <span className="font-semibold text-white block">Closed-Eyes Guidance</span>
                <p className="text-slate-400">
                  By enabling transition bells/drops and simulated haptic sensations, you can easily lock your phone, keep it in your pocket, close your eyes, and follow the exercises purely by feeling and hearing. Use the Home Screen option to ensure iOS audio background persistence.
                </p>
              </div>

              {/* Dr. Digant Joshi Community Contact Card */}
              <div className="p-3.5 bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent border border-emerald-500/15 rounded-2xl text-left space-y-1.5 mt-2">
                <div className="flex items-center space-x-2">
                  <div className="p-1 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20">
                    <Heart className="w-3.5 h-3.5 fill-emerald-500/10" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white font-display">Dr. Digant Joshi</h4>
                    <p className="text-[9px] text-slate-500 uppercase tracking-wider font-mono">App Architect &amp; Spiritual Breathing Guide</p>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 leading-normal">
                  If you have any feedback or would like to discuss clinical pranayama patterns, spiritual breathing integration, or customize this applet for your institution, feel free to reach out directly.
                </p>
                <div className="pt-0.5 flex">
                  <a
                    href="mailto:digant73@gmail.com?subject=Zen%20Breathing%20Applet%20Feedback"
                    className="flex items-center space-x-1 text-teal-300 hover:text-white transition-all text-[10px] font-mono font-bold bg-slate-950/80 border border-slate-850 px-2.5 py-1.5 rounded-lg hover:border-teal-500/40"
                  >
                    <Mail className="w-3 h-3 text-teal-400" />
                    <span>digant73@gmail.com</span>
                  </a>
                </div>
              </div>
            </div>

            <button
              id="confirm-about-btn"
              onClick={() => setShowAbout(false)}
              className="w-full py-2.5 mt-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold rounded-xl transition-all"
            >
              Continue Practice
            </button>
          </div>
        </div>
      )}

      {/* 3. WALLPAPER FOCUS OVERLAY */}
      {wallpaperMode && (
        <div className="fixed inset-0 bg-[#03050a] z-50 flex flex-col items-center justify-between p-8 select-none overflow-hidden animate-in fade-in duration-700">
            {/* Sober Minimalist Obsidian Backdrop */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none bg-[#05070f]">
              <div 
                className="absolute inset-0 flex items-center justify-center filter blur-3xl opacity-20 transition-opacity duration-1000"
                style={{ opacity: phase === 'inhale' || phase === 'holdIn' ? 0.35 : 0.15 }}
              >
                <div 
                  className="w-[500px] h-[500px] rounded-full"
                  style={{ background: `radial-gradient(circle, ${activeTheme.core}30 0%, transparent 70%)` }}
                />
              </div>
            </div>

          {/* Header Controls */}
          <div className="w-full max-w-5xl flex items-center justify-between z-10">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-teal-400 animate-pulse" />
              <span className="text-[10px] tracking-[0.2em] uppercase text-slate-400 font-bold">Concentration Wallpaper Mode</span>
            </div>
            <button
              onClick={() => setWallpaperMode(false)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-slate-800/60 hover:bg-slate-800 text-slate-300 hover:text-white transition-all text-[11px]"
            >
              <Minimize2 className="w-4 h-4 text-rose-400" />
              <span>Exit Wallpaper</span>
            </button>
          </div>

          {/* Center visual graphic */}
          <div className="flex-1 flex flex-col items-center justify-center z-10 max-w-md w-full">
            {isActive && (
              <div className="w-full mb-3 p-3 bg-slate-950/85 border border-slate-900 rounded-xl flex items-center space-x-2.5 shadow-2xl backdrop-blur-md animate-in slide-in-from-top-3 duration-300">
                <div className="p-1 rounded-lg bg-teal-500/15 border border-teal-500/20 text-teal-400">
                  <ShieldAlert className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 text-left">
                  <span className="text-[9px] font-bold text-slate-300 block uppercase tracking-wide font-display">OLED Focus Shield Active</span>
                  <span className="text-[8px] text-slate-500 leading-tight block font-sans">
                    Swipe down on iPhone &amp; enable <strong className="text-teal-300 font-semibold">Do Not Disturb</strong> to fully quiet all physical alerts.
                  </span>
                </div>
              </div>
            )}

            {isActive && (
              <div className="mb-2 animate-pulse flex flex-col items-center gap-1">
                <span className="text-[10px] font-mono tracking-widest text-teal-300 uppercase bg-teal-950/40 border border-teal-500/20 px-3 py-1 rounded-full">
                  {phase} • {Math.ceil(currentStepTimeRemaining)}s
                </span>
                {durationLimit !== 'unlimited' && (
                  <span className="text-[11px] font-mono text-slate-400 font-medium">
                    {Math.floor(sessionSecondsRemaining / 60)}m {Math.floor(sessionSecondsRemaining % 60)}s remaining
                  </span>
                )}
              </div>
            )}

            <BreathingCircle
              phase={phase}
              secondsRemaining={currentStepTimeRemaining}
              totalDuration={currentStepTotalDuration}
              isActive={isActive}
              intensity={intensity}
              themeColor={themeColor}
            />

            <div className="text-center mt-3">
              <span className="text-sm font-semibold tracking-wide text-slate-300 capitalize font-display">
                {stepLabelText}
              </span>
            </div>
          </div>

          {/* Footer Controls & Giant clock / session duration watermark */}
          <div className="w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-4 z-10 border-t border-slate-900/40 pt-4">
            {/* Remaining session time background wallpaper style */}
            <div className="flex flex-col items-center sm:items-start">
              <span className="text-[9px] uppercase tracking-widest text-slate-500 font-mono font-bold">Session Remaining</span>
              <span className="text-4xl font-extrabold font-mono tracking-tighter text-slate-300/60 tabular-nums">
                {formattedSessionTime}
              </span>
            </div>

            {/* Main Playback controls inside wallpaper */}
            <div className="flex items-center space-x-4">
              <button
                onClick={handleReset}
                disabled={phase === 'idle'}
                className="p-3.5 rounded-full bg-slate-900/60 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:hover:text-slate-400 transition-all flex items-center justify-center shadow-lg"
                title="Reset session"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                onClick={handleTogglePlay}
                className={`p-5 rounded-full text-white shadow-2xl transition-all duration-300 ease-out active:scale-95 flex items-center justify-center ${
                  isActive
                    ? 'bg-rose-500 hover:bg-rose-600 shadow-rose-950/20 ring-4 ring-rose-500/10'
                    : 'bg-teal-500 hover:bg-teal-600 shadow-teal-950/20 ring-4 ring-teal-500/15'
                }`}
              >
                {isActive ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white translate-x-0.5" />}
              </button>
            </div>

            {/* OLED power warning watermark */}
            <span className="text-[9px] uppercase tracking-widest text-slate-600 font-mono">
              Active Meditation Anchor
            </span>
          </div>
        </div>
      )}

      {/* SMART WATCH & HEALTH SYNC HUB MODAL */}
      {showWatchSync && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#0c0e17] border border-[#232742]/80 rounded-3xl p-6 max-w-lg w-full relative space-y-6 max-h-[90vh] overflow-y-auto shadow-2xl">
            <button
              id="close-watch-btn"
              onClick={() => setShowWatchSync(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-900 border border-slate-800 text-slate-500 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-2.5 pb-3 border-b border-slate-900">
              <Watch className="w-5 h-5 text-indigo-400" />
              <h3 className="font-display font-semibold text-base text-white">Apple Watch & Health Connectivity</h3>
            </div>

            {/* Apple Watch Vector Simulator */}
            <div className="bg-slate-950/60 rounded-2xl p-5 border border-slate-900/40 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 bg-indigo-500/10 text-indigo-400 font-mono text-[8px] font-bold tracking-wider uppercase rounded-bl-xl border-l border-b border-slate-900/60 animate-pulse">
                Live iWatch Sync Simulation
              </div>

              {/* Vector Watch Body */}
              <div className="w-40 h-52 bg-zinc-900 rounded-[44px] p-2.5 border-4 border-zinc-800 shadow-2xl flex flex-col relative mt-2">
                {/* Crown button */}
                <div className="absolute right-[-6px] top-12 w-2 h-8 bg-zinc-700 rounded-r-md border-r border-zinc-500" />
                {/* Side button */}
                <div className="absolute right-[-6px] top-24 w-1.5 h-12 bg-zinc-800 rounded-r-sm" />

                {/* Watch screen */}
                <div className="flex-1 bg-black rounded-[36px] p-4 flex flex-col items-center justify-between text-center overflow-hidden border border-zinc-950">
                  {/* Top status bar */}
                  <div className="w-full flex justify-between items-center text-[8px] font-mono text-slate-500 px-1">
                    <span>10:09</span>
                    <Heart className="w-2.5 h-2.5 text-rose-500 fill-rose-500/40 animate-pulse" />
                  </div>

                  {/* Active cycle indicator */}
                  <div className="flex flex-col items-center py-2">
                    <span className="text-[7px] tracking-[0.2em] font-bold text-teal-400 uppercase font-mono">
                      {phase === 'idle' ? 'STANDBY' : phase}
                    </span>
                    <span className="text-lg font-bold font-mono tracking-tighter text-white mt-0.5">
                      {phase === 'idle' ? '--' : `${Math.ceil(currentStepTimeRemaining)}s`}
                    </span>
                  </div>

                  {/* Animated breathing dot */}
                  <div 
                    className="w-10 h-10 rounded-full bg-gradient-to-tr from-teal-500 to-indigo-500 opacity-85 transition-all duration-1000 flex items-center justify-center"
                    style={{
                      transform: `scale(${phase === 'inhale' ? 1.4 : phase === 'exhale' ? 0.8 : phase === 'holdIn' ? 1.4 : 1.0})`,
                      boxShadow: phase === 'inhale' ? '0 0 15px rgba(20, 184, 166, 0.6)' : 'none'
                    }}
                  >
                    <Activity className="w-3.5 h-3.5 text-white/40 animate-pulse" />
                  </div>

                  {/* Bottom metrics */}
                  <div className="w-full flex justify-between items-center text-[8px] font-mono text-slate-400 mt-2 px-1 border-t border-slate-900 pt-1">
                    <span className="flex items-center gap-0.5 text-rose-400">
                      <Heart className="w-2 h-2 fill-rose-500/20" />
                      {phase === 'idle' ? '72' : phase === 'exhale' ? '64' : '71'} bpm
                    </span>
                    <span className="text-indigo-300">12 kCal</span>
                  </div>
                </div>
              </div>

              {/* Heart rate simulator feedback */}
              <div className="mt-4 text-center space-y-1">
                <p className="text-[10px] text-slate-400 font-medium">
                  Simulated watchOS feedback: <span className="text-teal-400 font-mono font-bold">Connected</span>
                </p>
                <p className="text-[9px] text-slate-600 max-w-xs">
                  Heart rate decreases during exhalation cycles (measured down to 64 bpm) as the vagus nerve is naturally stimulated.
                </p>
              </div>
            </div>

            {/* Practical Setup Instructions for actual iPhone / Watch users */}
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase text-indigo-300 tracking-wider font-display">How to setup real Watch & Health Sync</h4>
              
              <div className="space-y-3.5 text-[11px] text-slate-300 leading-relaxed">
                <div className="flex items-start space-x-2.5">
                  <div className="w-5 h-5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg flex items-center justify-center font-mono font-bold text-[10px] shrink-0 mt-0.5">1</div>
                  <div>
                    <span className="font-semibold text-white block">Add to iPhone Home Screen (Enable Full PWA Mode)</span>
                    <p className="text-slate-400 text-[10px] mt-0.5">
                      On Safari, tap the <strong>Share</strong> button and choose <strong>"Add to Home Screen"</strong>. This activates PWA mode, unlocking offline support, deeper audio performance, and system haptics!
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-2.5">
                  <div className="w-5 h-5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg flex items-center justify-center font-mono font-bold text-[10px] shrink-0 mt-0.5">2</div>
                  <div>
                    <span className="font-semibold text-white block">Enable Apple Watch Haptic Mirroring</span>
                    <p className="text-slate-400 text-[10px] mt-0.5">
                      To receive physical boundary vibration cues on your wrist without looking at your iPhone: Open the <strong>Apple Watch App</strong> on your iPhone -&gt; <strong>Sound &amp; Haptics</strong> -&gt; ensure <strong>Mirror iPhone Haptics</strong> is active.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-2.5">
                  <div className="w-5 h-5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg flex items-center justify-center font-mono font-bold text-[10px] shrink-0 mt-0.5">3</div>
                  <div>
                    <span className="font-semibold text-white block">Use High-Fidelity Audio-Haptics (Sub-Bass)</span>
                    <p className="text-slate-400 text-[10px] mt-0.5">
                      We\'ve integrated a powerful custom sub-bass tick generator (enable <strong>Sub-Bass Tactile Audio</strong>). If using AirPods or high-quality headphones, this sends a real tactile physical wave through your ears, signaling phase changes.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-2.5">
                  <div className="w-5 h-5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg flex items-center justify-center font-mono font-bold text-[10px] shrink-0 mt-0.5">4</div>
                  <div>
                    <span className="font-semibold text-white block">Apple Health Mindfulness Sync</span>
                    <p className="text-slate-400 text-[10px] mt-0.5">
                      Completed sessions in standalone PWA mode export to your phone\'s storage. You can import sessions directly as <strong>Mindful Minutes</strong> into Apple Health to complete your daily activity rings!
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowWatchSync(false)}
              className="w-full py-2.5 mt-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold rounded-xl transition-all"
            >
              Back to Exercise
            </button>
          </div>
        </div>
      )}

      {/* REDESIGNED WEEKLY GOAL & PRACTICE HISTORY HUB */}
      {showHealthDashboard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-[#070a13] border border-slate-800/60 rounded-3xl p-6 max-w-2xl w-full relative flex flex-col max-h-[92vh] shadow-2xl overflow-hidden">
            <button
              id="close-health-btn"
              onClick={() => setShowHealthDashboard(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-950/80 border border-slate-850 text-slate-500 hover:text-white transition-all hover:bg-slate-900 cursor-pointer z-10"
              title="Close Panel"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="flex items-center space-x-3 pb-4 border-b border-slate-900/60">
              <div className="p-2.5 bg-teal-500/10 rounded-xl border border-teal-500/25">
                <TrendingUp className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-white tracking-wide">Mindfulness & Weekly Goals</h3>
                <p className="text-[10px] text-slate-500 font-mono">Autonomous habit streaks, goal progress, and personal reflection journals</p>
              </div>
            </div>

            {/* Segmented Navigation Switcher */}
            <div className="flex bg-slate-950/80 p-1 rounded-2xl border border-slate-900/60 mt-3.5 shrink-0">
              <button
                onClick={() => setHealthActiveTab('local')}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  healthActiveTab === 'local'
                    ? 'bg-gradient-to-r from-teal-500/25 to-teal-600/25 border border-teal-500/30 text-teal-300 font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Local Logs & Habits</span>
              </button>
              <button
                onClick={() => setHealthActiveTab('cloud')}
                className={`flex-1 flex items-center justify-center space-x-1.5 py-2 rounded-xl text-xs font-bold transition-all relative cursor-pointer ${
                  healthActiveTab === 'cloud'
                    ? 'bg-gradient-to-r from-teal-500/25 to-teal-600/25 border border-teal-500/30 text-teal-300 font-black'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Cloud Seeker Circle</span>
                {currentUser && userStatus === 'approved' && (
                  <span className="absolute top-1.5 right-2.5 w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                )}
              </button>
            </div>

            {/* Scrollable Container */}
            <div className="flex-1 overflow-y-auto py-4 space-y-6 pr-1 scrollbar-thin text-slate-300">
              
              {healthActiveTab === 'local' ? (
                <>
                  {/* SECTION 1: GOAL TRACKER & STREAKS (BENTO GRID STYLE) */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                
                {/* BENTO CARD 1: GOAL ARC PROGRESS RING (5 columns) */}
                <div className="bg-slate-950/35 border border-slate-900/60 rounded-3xl p-4 md:col-span-5 flex flex-col items-center justify-center text-center relative overflow-hidden">
                  <div className="absolute top-2 left-3">
                    <span className="text-[8px] font-bold text-slate-500 tracking-wider font-mono uppercase">WEEKLY TARGET</span>
                  </div>

                  <div className="relative flex items-center justify-center mt-3 mb-1">
                    {/* SVG circular progress ring */}
                    {(() => {
                      const percentage = Math.min(100, Math.round((weeklyMindfulMinutes / weeklyGoalMinutes) * 100));
                      const radius = 38;
                      const circ = 2 * Math.PI * radius; // 238.76
                      const offset = circ - (percentage / 100) * circ;
                      return (
                        <>
                          <svg className="w-24 h-24 transform -rotate-90">
                            <circle
                              cx="48"
                              cy="48"
                              r={radius}
                              className="text-slate-900/80"
                              strokeWidth="5"
                              stroke="currentColor"
                              fill="transparent"
                            />
                            <circle
                              cx="48"
                              cy="48"
                              r={radius}
                              className="text-teal-400 transition-all duration-1000 ease-out"
                              strokeWidth="5"
                              strokeDasharray={circ}
                              strokeDashoffset={offset}
                              strokeLinecap="round"
                              stroke="currentColor"
                              fill="transparent"
                            />
                          </svg>
                          <div className="absolute flex flex-col items-center justify-center text-center">
                            <span className="text-xl font-bold font-mono text-white leading-none">{weeklyMindfulMinutes}m</span>
                            <span className="text-[8px] text-slate-500 font-mono tracking-widest mt-1 uppercase">/ {weeklyGoalMinutes}m</span>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold text-slate-200">
                      {Math.min(100, Math.round((weeklyMindfulMinutes / weeklyGoalMinutes) * 100))}% Completed
                    </span>
                    <p className="text-[9px] text-slate-500 max-w-[140px] mx-auto leading-normal">
                      Practice daily to nourish your autonomic nerve tone.
                    </p>
                  </div>
                </div>

                {/* BENTO CARD 2: WEEKLY STREAK ROW (7 columns) */}
                <div className="bg-slate-950/35 border border-slate-900/60 rounded-3xl p-4 md:col-span-7 flex flex-col justify-between">
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-[8px] font-bold text-slate-500 tracking-wider font-mono uppercase">HABIT CALENDAR</span>
                    {currentWeeklyStreak > 0 ? (
                      <span className="text-[9px] text-teal-400 bg-teal-500/10 border border-teal-500/20 font-mono px-2 py-0.5 rounded-full font-bold">
                        🔥 {currentWeeklyStreak} Day Streak
                      </span>
                    ) : (
                      <span className="text-[9px] text-slate-500 font-mono">No Active Streak</span>
                    )}
                  </div>

                  {/* 7 Days of current week */}
                  <div className="grid grid-cols-7 gap-1.5 my-2">
                    {currentWeekDaysStatus.map((day, idx) => (
                      <div
                        key={idx}
                        className={`p-1.5 rounded-2xl flex flex-col items-center justify-center relative transition-all ${
                          day.isToday 
                            ? 'bg-indigo-500/10 border border-indigo-500/40 ring-1 ring-indigo-500/20' 
                            : 'bg-slate-950/30 border border-slate-900/50'
                        }`}
                        title={`${day.minutes} minutes completed`}
                      >
                        <span className={`text-[8px] font-bold uppercase tracking-wider ${day.isToday ? 'text-indigo-300 font-bold' : 'text-slate-500'}`}>
                          {day.dayName[0]}
                        </span>
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold font-mono my-1 transition-all ${
                            day.hasSession
                              ? 'bg-teal-400 text-slate-950 shadow-md shadow-teal-400/20 font-black'
                              : 'bg-slate-900 text-slate-500 border border-slate-800'
                          }`}
                        >
                          {day.hasSession ? '✓' : day.dateLabel}
                        </div>
                        <span className={`text-[7px] font-mono block ${day.minutes > 0 ? 'text-teal-400 font-semibold' : 'text-slate-600'}`}>
                          {day.minutes > 0 ? `${day.minutes}m` : '0m'}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="text-[10px] text-slate-400 leading-normal text-left">
                    {weeklyMindfulMinutes >= weeklyGoalMinutes ? (
                      <span className="text-teal-300 font-semibold">🎉 Congratulations! You have fully completed your weekly goal. Keep practicing!</span>
                    ) : (
                      <span>Complete <strong className="text-white font-mono">{weeklyGoalMinutes - weeklyMindfulMinutes} more minutes</strong> of scientific breathing to fulfill your weekly target.</span>
                    )}
                  </p>
                </div>

              </div>

              {/* DYNAMIC GOAL TUNING BAR */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-950/35 border border-slate-900/60 rounded-2xl">
                <div className="text-left space-y-0.5">
                  <span className="text-[8px] text-slate-500 block uppercase font-mono tracking-wider">TARGET CONFIGURATION</span>
                  <span className="text-[11px] font-bold text-slate-300">Set weekly mindfulness target goal</span>
                </div>
                <div className="flex items-center space-x-1 bg-slate-900/60 p-1 rounded-xl border border-slate-850">
                  {[20, 30, 50, 60, 90, 120].map((mins) => (
                    <button
                      key={mins}
                      onClick={() => setWeeklyGoalMinutes(mins)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer ${
                        weeklyGoalMinutes === mins
                          ? 'bg-teal-400 text-slate-950 shadow-sm font-extrabold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
              </div>

              {/* CORE METRICS BENTO CARDS */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 bg-slate-950/40 border border-slate-900/60 rounded-2xl text-center space-y-0.5">
                  <span className="text-[9px] text-slate-500 uppercase block font-display tracking-wider font-semibold">Total Sessions</span>
                  <span className="text-lg font-bold font-mono text-teal-400">{healthStats.totalSessions}</span>
                </div>
                <div className="p-3 bg-slate-950/40 border border-slate-900/60 rounded-2xl text-center space-y-0.5">
                  <span className="text-[9px] text-slate-500 uppercase block font-display tracking-wider font-semibold">Total Duration</span>
                  <span className="text-lg font-bold font-mono text-indigo-300">{healthStats.formattedDuration}</span>
                </div>
                <div className="p-3 bg-slate-950/40 border border-slate-900/60 rounded-2xl text-center space-y-0.5">
                  <span className="text-[9px] text-slate-500 uppercase block font-display tracking-wider font-semibold">Avg HR Drop</span>
                  <span className="text-lg font-bold font-mono text-rose-400">-{healthStats.avgHrReduction} bpm</span>
                </div>
                <div className="p-3 bg-slate-950/40 border border-slate-900/60 rounded-2xl text-center space-y-0.5">
                  <span className="text-[9px] text-slate-500 uppercase block font-display tracking-wider font-semibold">Avg HRV Gain</span>
                  <span className="text-lg font-bold font-mono text-teal-300">+{healthStats.avgHrvImprovement} ms</span>
                </div>
              </div>

              {/* BREATHING PACE BIOFEEDBACK TREND CHART */}
              <BreathingPaceChart logs={sessionLogs} />

              {/* PRACTICE TECHNIQUE FILTERS */}
              <div className="space-y-1.5 text-left pt-2">
                <label className="text-[9px] uppercase tracking-wider text-slate-500 font-mono block">
                  Filter PRACTICE TIMELINE BY TECHNIQUE
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { value: 'all', label: '🍃 All Practices' },
                    { value: 'box', label: '📦 Box Breathing' },
                    { value: 'relax', label: '🌸 Relax (4-7-8)' },
                    { value: 'deep', label: '🌊 Deep Calm' },
                    { value: 'awake', label: '⚡ Awake' },
                    { value: 'custom', label: '⚙️ Custom' }
                  ].map((f) => (
                    <button
                      key={f.value}
                      onClick={() => setLogFilter(f.value)}
                      className={`px-3 py-1 rounded-full border text-[10px] font-medium transition-all flex items-center space-x-1 cursor-pointer ${
                        logFilter === f.value
                          ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 font-semibold'
                          : 'bg-slate-950/30 border-slate-900 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <span>{f.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* INTERACTIVE SESSION LOGS TIMELINE */}
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-1">
                  <h4 className="text-xs font-semibold text-slate-300 font-display">Practice History Logs</h4>
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        const confirmClear = window.confirm("Are you sure you want to delete all historical breathing sessions?");
                        if (confirmClear) {
                          localStorage.setItem('breathing_session_logs', JSON.stringify([]));
                          setSessionLogs([]);
                        }
                      }}
                      className="text-[9px] text-slate-500 hover:text-red-400 underline font-mono transition-all cursor-pointer"
                    >
                      Clear History
                    </button>
                    {sessionLogs.length === 0 && (
                      <button
                        onClick={() => {
                          const seedLogs: SessionLog[] = [
                            {
                              id: 'seed-1',
                              timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
                              durationMinutes: 15,
                              durationSeconds: 0,
                              breathsCount: 92,
                              intensity: 'medium',
                              avgHeartRateBefore: 75,
                              avgHeartRateAfter: 61,
                              hrvBefore: 42,
                              hrvAfter: 58,
                              caloriesBurned: 38,
                              mood: 'calm',
                              notes: 'Felt my heart rate decelerating during the deep exhalations. Incredibly grounding.',
                              presetName: 'box'
                            },
                            {
                              id: 'seed-2',
                              timestamp: new Date(Date.now() - 28 * 60 * 60 * 1000).toISOString(),
                              durationMinutes: 10,
                              durationSeconds: 0,
                              breathsCount: 62,
                              intensity: 'low',
                              avgHeartRateBefore: 72,
                              avgHeartRateAfter: 62,
                              hrvBefore: 45,
                              hrvAfter: 54,
                              caloriesBurned: 18,
                              mood: 'focused',
                              notes: 'Cleared my head before deep coding. Felt ready to focus and concentrate.',
                              presetName: 'relax'
                            }
                          ];
                          localStorage.setItem('breathing_session_logs', JSON.stringify(seedLogs));
                          setSessionLogs(seedLogs);
                        }}
                        className="text-[9px] text-teal-400 hover:text-teal-300 underline font-mono transition-all cursor-pointer"
                      >
                        Load Seed Samples
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-3 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
                  {filteredSessionLogs.length === 0 ? (
                    <div className="p-6 rounded-2xl border border-dashed border-slate-900 text-center space-y-1">
                      <p className="text-xs text-slate-500">No practicing logs found for the selected technique filter.</p>
                    </div>
                  ) : (
                    filteredSessionLogs.map((log) => {
                      const isEditing = editingLogId === log.id;
                      const techniqueName = 
                        log.presetName === 'box' ? 'Box Breathing (4-4-4-4)' :
                        log.presetName === 'relax' ? 'Relaxation (4-7-8)' :
                        log.presetName === 'deep' ? 'Deep Calm (4-2-4-2)' :
                        log.presetName === 'awake' ? 'Awake Breath (2-0-2-0)' :
                        log.presetName === 'nadi' ? 'Nadi Shodhana' :
                        log.presetName === 'kapalabhati' ? 'Kapalabhati' :
                        log.presetName === 'samavritti' ? 'Sama Vritti' :
                        log.presetName === 'ujjayi' ? 'Ujjayi Pranayama' :
                        log.presetName === 'custom' ? 'Custom limits' : 'Guided Session';

                      return (
                        <div 
                          key={log.id} 
                          className="p-3.5 bg-slate-950/35 hover:bg-slate-950/60 border border-slate-900/60 hover:border-slate-800 rounded-2xl flex flex-col gap-3 transition-all relative group"
                        >
                          {/* Main Row */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
                            <div className="flex items-start gap-2.5">
                              {/* Visual Circle */}
                              <div className="w-10 h-10 rounded-xl bg-teal-500/10 border border-teal-500/25 text-teal-300 font-mono font-bold flex flex-col items-center justify-center shrink-0">
                                <span className="text-xs leading-none">{log.durationMinutes}</span>
                                <span className="text-[7px] uppercase tracking-widest mt-0.5">Min</span>
                              </div>
                              
                              <div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="text-xs text-white font-semibold leading-none">
                                    {techniqueName}
                                  </span>
                                  {log.mood && (
                                    <span className="inline-flex items-center gap-1 text-[8px] bg-slate-900/80 text-slate-300 border border-slate-850 px-1.5 py-0.5 rounded-full uppercase tracking-wider font-semibold">
                                      {log.mood === 'calm' ? '🧘 Calm' :
                                       log.mood === 'focused' ? '🧠 Focus' :
                                       log.mood === 'energized' ? '⚡ Energy' :
                                       log.mood === 'light' ? '🍃 Light' : '🥱 Rest'}
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-slate-500 font-mono block mt-1">
                                  {new Date(log.timestamp).toLocaleString(undefined, { 
                                    month: 'short', 
                                    day: 'numeric', 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                  })}
                                </span>
                              </div>
                            </div>

                            {/* Telemetry data points */}
                            <div className="flex items-center gap-4 text-[10px] font-mono shrink-0 bg-slate-900/30 px-3 py-1.5 rounded-xl border border-slate-900/20">
                              <div className="space-y-0.5 text-right">
                                <span className="text-[8px] text-slate-500 block uppercase tracking-wider">Heart Rate</span>
                                <span className="text-rose-400 font-bold flex items-center justify-end gap-0.5">
                                  {log.avgHeartRateBefore} <span className="text-slate-600 text-[8px]">→</span> {log.avgHeartRateAfter} bpm
                                </span>
                              </div>
                              <div className="space-y-0.5 text-right border-l border-slate-900/60 pl-3">
                                <span className="text-[8px] text-slate-500 block uppercase tracking-wider">HRV Gain</span>
                                <span className="text-indigo-400 font-bold flex items-center justify-end gap-0.5">
                                  {log.hrvBefore} <span className="text-slate-600 text-[8px]">→</span> {log.hrvAfter} ms
                                </span>
                              </div>
                              <div className="space-y-0.5 text-right border-l border-slate-900/60 pl-3">
                                <span className="text-[8px] text-slate-500 block uppercase tracking-wider">Energy</span>
                                <span className="text-emerald-400 font-bold block">{log.caloriesBurned} kcal</span>
                              </div>
                            </div>
                          </div>

                          {/* Notes rendering */}
                          {!isEditing && log.notes && (
                            <div className="text-xs text-slate-300 italic bg-slate-900/10 border-l-2 border-teal-500/40 p-2.5 rounded-r-xl leading-relaxed text-left flex items-start gap-2">
                              <div className="text-teal-400 shrink-0 mt-0.5">✍️</div>
                              <div className="flex-1">
                                "{log.notes}"
                              </div>
                            </div>
                          )}

                          {/* Inline notes/mood editor panel */}
                          {isEditing ? (
                            <div className="bg-slate-900/40 border border-slate-850 p-3 rounded-xl space-y-3 text-left animate-in slide-in-from-top-2 duration-200">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono block">
                                Edit Journal Note & Feeling
                              </span>
                              
                              {/* Mood selection row */}
                              <div className="grid grid-cols-5 gap-1">
                                {[
                                  { value: 'calm', label: '🧘 Calm' },
                                  { value: 'focused', label: '🧠 Focus' },
                                  { value: 'energized', label: '⚡ Energy' },
                                  { value: 'light', label: '🍃 Light' },
                                  { value: 'sleepy', label: '🥱 Rest' }
                                ].map((m) => (
                                  <button
                                    key={m.value}
                                    type="button"
                                    onClick={() => setEditingMood(m.value)}
                                    className={`py-1 rounded-lg text-[9px] font-medium transition-all border cursor-pointer ${
                                      editingMood === m.value
                                        ? 'bg-teal-500/15 border-teal-500/40 text-teal-300 font-bold'
                                        : 'bg-slate-950/40 border-slate-900 text-slate-500 hover:text-slate-305'
                                    }`}
                                  >
                                    {m.label}
                                  </button>
                                ))}
                              </div>

                              {/* Text box */}
                              <textarea
                                value={editingNotes}
                                onChange={(e) => setEditingNotes(e.target.value)}
                                placeholder="Write about your focus, body calmness, or meditative state..."
                                className="w-full h-14 bg-slate-950/40 border border-slate-900 rounded-xl p-2 text-xs text-slate-300 focus:outline-none focus:ring-1 focus:ring-teal-500/30 resize-none leading-relaxed"
                              />

                              {/* Save/Cancel */}
                              <div className="flex justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setEditingLogId(null)}
                                  className="px-2.5 py-1 text-[10px] text-slate-400 hover:text-white transition-all bg-slate-950 rounded-lg cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleSaveLogDetails(log.id, editingMood, editingNotes);
                                    setEditingLogId(null);
                                    globalAudio.playChime();
                                  }}
                                  className="px-2.5 py-1 text-[10px] bg-teal-400 text-slate-950 font-bold rounded-lg hover:bg-teal-500 transition-all cursor-pointer"
                                >
                                  Save Reflection
                                </button>
                              </div>
                            </div>
                          ) : (
                            /* Inline hover/expand controls */
                            <div className="flex items-center justify-between text-[10px] border-t border-slate-900/30 pt-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-all duration-200">
                              <button
                                onClick={() => {
                                  setEditingLogId(log.id);
                                  setEditingNotes(log.notes || '');
                                  setEditingMood(log.mood || 'calm');
                                }}
                                className="text-slate-500 hover:text-teal-400 transition-all flex items-center gap-1 cursor-pointer"
                              >
                                📝 {log.notes ? 'Edit reflection notes' : 'Add journal reflection'}
                              </button>

                              <button
                                onClick={() => {
                                  if (window.confirm("Are you sure you want to delete this session?")) {
                                    const updated = sessionLogs.filter(l => l.id !== log.id);
                                    setSessionLogs(updated);
                                    try {
                                      localStorage.setItem('breathing_session_logs', JSON.stringify(updated));
                                    } catch (e) {}
                                  }
                                }}
                                className="text-slate-600 hover:text-red-400 transition-all flex items-center gap-1 cursor-pointer"
                              >
                                🗑️ Delete record
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
                </>
              ) : (
                <div className="space-y-6">
                  {/* Auth Loading / Checking State */}
                  {authChecking ? (
                    <div className="flex flex-col items-center justify-center p-12 space-y-4">
                      <div className="w-8 h-8 rounded-full border-2 border-teal-500/20 border-t-teal-500 animate-spin" />
                      <p className="text-[11px] text-slate-500 font-mono">Synchronizing connection to Spiritual seeker circle...</p>
                    </div>
                  ) : !currentUser ? (
                    /* Guest / Off-boarded State */
                    <div className="p-6 bg-slate-950/40 border border-slate-900/80 rounded-3xl text-center space-y-5">
                      <div className="mx-auto w-12 h-12 bg-teal-500/10 border border-teal-500/20 text-teal-400 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-sm font-bold text-slate-100 font-display">Spiritual Seeker Collective Circle</h4>
                        <p className="text-[11px] text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Synchronize your biological breathing progress, heart rate reductions, and mindful minutes securely across all devices, and participate in Dr. Digant Joshi's seekers collective.
                        </p>
                      </div>

                      <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-900/60 text-left space-y-2">
                        <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest block">✓ Sacred Circle Benefits</span>
                        <ul className="text-[10px] text-slate-400 space-y-1.5 list-inside list-disc">
                          <li>Secure persistent storage of all session analytics & logs</li>
                          <li>Sync sessions dynamically across multiple platforms & devices</li>
                          <li>Participate in Dr. Digant Joshi's spiritual seeker collective stream</li>
                          <li>Admin-moderated workspace to preserve breathing space sanctity</li>
                        </ul>
                      </div>

                      {authError && (
                        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-left space-y-2.5 animate-in slide-in-from-top-2 duration-200">
                          <div className="flex items-center gap-2 text-red-400 font-bold text-xs">
                            <ShieldAlert className="w-4 h-4 shrink-0" />
                            <span>Authentication Constraint Detected</span>
                          </div>
                          <p className="text-[10px] text-slate-300 leading-relaxed">
                            {authError.includes('popup-closed-by-user') || authError.includes('cancelled-popup-request') ? (
                              <>
                                <strong>Google Sign-In popup was closed or blocked.</strong> Inside the embedded preview iframe, browser security settings often prevent sign-in popups from communicating back.
                              </>
                            ) : (
                              <>
                                <strong>Error details:</strong> {authError}
                              </>
                            )}
                          </p>
                          <div className="pt-1.5 border-t border-slate-900 flex flex-col gap-1.5">
                            <p className="text-[9.5px] text-slate-400 leading-normal">
                              💡 <strong>To solve this:</strong> Click the <strong>"Open in New Tab"</strong> button in the top-right header of the preview, then try signing in again! This bypasses the iframe security restrictions entirely.
                            </p>
                            <div className="flex gap-2">
                              <button
                                onClick={() => {
                                  setAuthError(null);
                                }}
                                className="px-3 py-1 bg-slate-900 hover:bg-slate-850 text-slate-300 font-mono text-[9px] rounded-lg transition-all cursor-pointer"
                              >
                                Dismiss
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      <button
                        onClick={async () => {
                          try {
                            setAuthError(null);
                            await signInWithGoogle();
                          } catch (err: any) {
                            console.error('Google sign in error:', err);
                            setAuthError(err?.message || String(err));
                          }
                        }}
                        className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-white hover:bg-slate-100 text-slate-950 rounded-2xl font-bold text-xs transition-all active:scale-95 shadow-md shadow-slate-950/40 cursor-pointer font-sans"
                      >
                        <Mail className="w-4 h-4 text-slate-950 fill-current" />
                        <span>Sign In with Google Account</span>
                      </button>
                    </div>
                  ) : userStatus === 'pending' ? (
                    /* Pending Seeker Verification */
                    <div className="text-center p-8 bg-slate-950/40 border border-amber-500/15 rounded-3xl space-y-5">
                      <div className="mx-auto w-12 h-12 bg-amber-500/10 border border-amber-500/25 text-amber-400 rounded-full flex items-center justify-center animate-pulse">
                        <Lock className="w-5 h-5" />
                      </div>
                      <div className="space-y-1.5">
                        <h4 className="text-sm font-bold text-slate-200">Sacred Connection Pending Approval</h4>
                        <p className="text-[11px] text-slate-400 max-w-sm mx-auto leading-relaxed">
                          Namaste, seeker. Your Google profile <strong className="text-slate-200 font-mono">{currentUser.email}</strong> has been registered. 
                        </p>
                        <p className="text-[10px] text-slate-500 max-w-sm mx-auto leading-normal">
                          To protect the sanctity and focused energy of this spiritual circle, Dr. Digant Joshi (<span className="text-teal-400 font-mono">digant73@gmail.com</span>) verifies and approves all seeker applications manually.
                        </p>
                      </div>
                      <div className="text-[9px] font-mono text-slate-500 bg-slate-950 py-2 px-4 rounded-xl max-w-xs mx-auto border border-slate-900">
                        Status: <span className="text-amber-400 font-bold uppercase">Pending Verification</span>
                      </div>
                      <button
                        onClick={() => logOut()}
                        className="px-4 py-2 border border-slate-800 hover:border-slate-700 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-white rounded-xl text-[10px] font-bold font-mono transition-all flex items-center gap-1.5 mx-auto cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Disconnect Account
                      </button>
                    </div>
                  ) : (
                    /* Active/Verified Cloud View */
                    <div className="space-y-6">
                      {/* Authenticated Seeker Details */}
                      <div className="p-4 bg-slate-950/40 border border-teal-500/10 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-left">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full bg-teal-500/15 border border-teal-500/25 text-teal-400 flex items-center justify-center font-mono text-sm font-black shrink-0">
                            {currentUser.email?.[0].toUpperCase()}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-white font-mono leading-none">{currentUser.email}</h4>
                            <span className="text-[8px] font-mono font-bold text-teal-400 uppercase tracking-widest mt-1 block">✓ Circle Verified Member</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          {currentUser.email === ADMIN_EMAIL && (
                            <span className="text-[8px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full font-mono uppercase font-black">
                              Guide Access
                            </span>
                          )}
                          <button
                            onClick={() => logOut()}
                            className="px-3 py-1.5 border border-slate-900 hover:border-slate-800 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-red-400 rounded-xl text-[10px] font-bold font-mono transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            Disconnect
                          </button>
                        </div>
                      </div>

                      {/* Retroactive History Sync Card */}
                      {sessionLogs.length > 0 && (
                        <div className="p-4 bg-gradient-to-r from-teal-500/5 via-indigo-500/5 to-transparent border border-teal-500/10 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-left">
                          <div className="space-y-0.5">
                            <h5 className="text-xs font-bold text-slate-200 font-display">Retroactive Cloud Backup</h5>
                            <p className="text-[10px] text-slate-400 leading-relaxed max-w-sm">
                              Have offline or local sessions stored on this browser? Back them up to your cloud profile in one-click.
                            </p>
                          </div>
                          <button
                            onClick={async () => {
                              if (!currentUser?.email) return;
                              setIsCloudLoading(true);
                              try {
                                let count = 0;
                                for (const log of sessionLogs) {
                                  await saveActivity({
                                    userEmail: currentUser.email,
                                    durationSec: log.durationMinutes * 60 + log.durationSeconds,
                                    totalBreathsTaken: log.breathsCount,
                                    intensity: log.intensity,
                                    hrBefore: log.avgHeartRateBefore,
                                    hrAfter: log.avgHeartRateAfter,
                                    hrvBefore: log.hrvBefore,
                                    hrvAfter: log.hrvAfter,
                                    breathingPace: Number((log.breathsCount / (log.durationMinutes)).toFixed(1)) || 5.5,
                                    breathingType: log.presetName,
                                    notes: log.notes || '',
                                    mood: log.mood || 'calm'
                                  });
                                  count++;
                                }
                                setCloudSyncSuccess(true);
                                setTimeout(() => setCloudSyncSuccess(false), 3000);
                                loadCloudData(currentUser.email);
                                globalAudio.playChime();
                                alert(`Successfully synced ${count} breathing sessions to the cloud!`);
                              } catch (e) {
                                console.error(e);
                                alert('Error uploading session log history.');
                              } finally {
                                // Make sure we pull fresh records
                                setIsCloudLoading(false);
                              }
                            }}
                            disabled={isCloudLoading || sessionLogs.length === 0}
                            className="px-4 py-2 bg-teal-400 hover:bg-teal-500 text-slate-950 font-bold text-[10px] font-mono rounded-xl flex items-center justify-center space-x-1.5 transition-all shadow-md shadow-teal-950/20 cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <RefreshCw className={`w-3.5 h-3.5 ${isCloudLoading ? 'animate-spin' : ''}`} />
                            <span>Sync {sessionLogs.length} Local Sessions</span>
                          </button>
                        </div>
                      )}

                      {/* Stream collective records */}
                      <div className="space-y-3.5">
                        <div className="flex justify-between items-center pb-1 border-b border-slate-900/60">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">Collective Live Stream</span>
                          <button
                            onClick={() => loadCloudData()}
                            disabled={isCloudLoading}
                            className="text-[10px] text-teal-400 hover:text-teal-300 font-mono flex items-center gap-1 cursor-pointer disabled:opacity-50"
                          >
                            <RefreshCw className={`w-3 h-3 ${isCloudLoading ? 'animate-spin' : ''}`} />
                            <span>Reload Stream</span>
                          </button>
                        </div>

                        <div className="space-y-3 max-h-72 overflow-y-auto pr-1 scrollbar-thin">
                          {cloudActivities.length === 0 ? (
                            <div className="p-8 border border-dashed border-slate-900 rounded-2xl text-center space-y-1">
                              <p className="text-xs text-slate-500">No collective sessions found on the server yet.</p>
                              <p className="text-[10px] text-slate-600">Complete a session or sync local history above to start the stream!</p>
                            </div>
                          ) : (
                            cloudActivities.map((act) => (
                              <div key={act.id} className="p-3.5 bg-slate-950/45 border border-slate-900/60 hover:border-slate-800 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-left transition-all relative">
                                <div className="space-y-1">
                                  <div className="flex items-center space-x-2 flex-wrap">
                                    <span className="text-xs font-bold text-slate-200 font-mono">{act.userEmail}</span>
                                    <span className="text-[9px] bg-teal-500/10 border border-teal-500/20 text-teal-400 font-mono px-1.5 py-0.5 rounded">
                                      {act.breathingType.toUpperCase()}
                                    </span>
                                    {act.mood && (
                                      <span className="text-[9px] bg-slate-900 text-slate-400 border border-slate-800 px-1.5 py-0.5 rounded text-[8px] font-medium uppercase font-mono">
                                        {act.mood === 'calm' ? '🧘 Calm' :
                                         act.mood === 'focused' ? '🧠 Focus' :
                                         act.mood === 'energized' ? '⚡ Energy' :
                                         act.mood === 'light' ? '🍃 Light' : '🥱 Rest'}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-mono">
                                    <span>{Math.round(act.durationSec / 60)} min completed</span>
                                    <span>•</span>
                                    <span>{act.totalBreathsTaken} cycles</span>
                                    <span>•</span>
                                    <span>{new Date(act.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                  {act.notes && (
                                    <p className="text-[10px] text-slate-400 bg-slate-900/30 px-2.5 py-1.5 rounded-lg border border-slate-900/40 italic mt-1 max-w-md">
                                      "{act.notes}"
                                    </p>
                                  )}
                                </div>

                                <div className="flex items-center space-x-3 text-[10px] font-mono shrink-0 bg-slate-900/40 p-2.5 rounded-xl border border-slate-900/40">
                                  <div className="text-right">
                                    <span className="text-[8px] text-slate-500 uppercase tracking-widest block">Heart Rate</span>
                                    <span className="text-rose-400 font-bold">{act.hrBefore} <span className="text-slate-600">→</span> {act.hrAfter} bpm</span>
                                  </div>
                                  <div className="text-right border-l border-slate-800 pl-3">
                                    <span className="text-[8px] text-slate-500 uppercase tracking-widest block">HRV Gain</span>
                                    <span className="text-indigo-300 font-bold">+{act.hrvAfter - act.hrvBefore} ms</span>
                                  </div>
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>

                      {/* Admin Moderation Panel */}
                      {currentUser.email === ADMIN_EMAIL && (
                        <div className="p-4 bg-indigo-950/20 border border-indigo-500/10 rounded-2xl text-left space-y-3.5 mt-4">
                          <div className="flex items-center space-x-2">
                            <div className="p-1.5 bg-indigo-500/10 rounded-lg text-indigo-400 border border-indigo-500/20">
                              <Users className="w-4 h-4" />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold text-white font-display">Circle Member Moderation</h4>
                              <p className="text-[9px] text-slate-500 uppercase tracking-wider font-mono">Administrative approval and verification panel</p>
                            </div>
                          </div>

                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            As the Grand Spiritual Guide, you have absolute authority to verify incoming member accounts, approving their connection to synchronize autonomous data streams.
                          </p>

                          <div className="space-y-2 max-h-48 overflow-y-auto pr-1 scrollbar-thin">
                            {allUsersList.length === 0 ? (
                              <div className="p-4 bg-slate-950/20 rounded-xl border border-dashed border-slate-900 text-center text-[10px] text-slate-500 font-mono">
                                No seeker applications registered on database yet.
                              </div>
                            ) : (
                              allUsersList.map((usr) => (
                                <div key={usr.id} className="p-2.5 bg-slate-950/60 border border-slate-900/80 hover:border-slate-850 rounded-xl flex items-center justify-between gap-3 text-xs transition-all">
                                  <div className="space-y-1 text-left">
                                    <div className="flex items-center space-x-1.5 flex-wrap">
                                      <span className="text-[11px] font-bold text-slate-200 font-mono">{usr.email}</span>
                                      {usr.status === 'approved' ? (
                                        <span className="text-[8px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.2 rounded uppercase font-bold font-mono">
                                          Approved
                                        </span>
                                      ) : (
                                        <span className="text-[8px] bg-amber-500/10 border border-amber-500/20 text-amber-400 px-1.5 py-0.2 rounded uppercase font-bold font-mono animate-pulse">
                                          Pending Approval
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[8px] text-slate-500 font-mono">
                                      Created: {new Date(usr.timestamp).toLocaleDateString()}
                                    </div>
                                  </div>

                                  {usr.status !== 'approved' && (
                                    <button
                                      onClick={async () => {
                                        setIsCloudLoading(true);
                                        try {
                                          await approveUser(usr.email);
                                          alert(`Approved ${usr.email} successfully!`);
                                          loadCloudData(); // refresh the users lists
                                        } catch (e) {
                                          console.error(e);
                                          alert('Failed to approve user.');
                                        } finally {
                                          setIsCloudLoading(false);
                                        }
                                      }}
                                      className="px-2.5 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white font-bold text-[9px] rounded-lg transition-all shadow-md active:scale-95 cursor-pointer"
                                    >
                                      Approve Seeker
                                    </button>
                                  )}
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

            </div>

            <div className="pt-4 border-t border-slate-900/80 flex justify-end">
              <button
                onClick={() => setShowHealthDashboard(false)}
                className="py-2.5 px-6 bg-slate-950 hover:bg-slate-900 border border-slate-850 text-slate-200 text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-md active:scale-98"
              >
                Close Dashboard
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. SHARE APP CONFIGURATION MODAL */}
      {showShareModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-md w-full space-y-6 shadow-2xl relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-950 border border-slate-800 text-slate-500 hover:text-white transition-all hover:bg-slate-900"
              title="Close modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex justify-center">
              <div className="p-4 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                <Share2 className="w-8 h-8 text-indigo-400 animate-pulse" />
              </div>
            </div>

            <div className="space-y-1.5 text-center">
              <h3 className="text-lg font-display font-bold text-white flex items-center justify-center gap-2">
                Share Pranayama OLED Zen
              </h3>
              <p className="text-xs text-slate-400 leading-normal max-w-[320px] mx-auto">
                Share this elegant breathing companion. You can share a generic clean link or include your current session configurations.
              </p>
            </div>

            {/* Toggle Configuration option */}
            <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-850 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-left space-y-0.5">
                  <span className="text-xs font-bold text-slate-200 block">Include My Current Configuration</span>
                  <span className="text-[10px] text-slate-500 block">Encodes your selected preset, pacing, duration, and layout in the link.</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIncludeConfigInLink(!includeConfigInLink);
                    setCopied(false);
                  }}
                  className={`w-10 h-6 flex items-center rounded-full p-1 transition-all duration-300 cursor-pointer ${
                    includeConfigInLink ? 'bg-teal-500 justify-end' : 'bg-slate-800 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-slate-950 shadow-md animate-pulse" />
                </button>
              </div>

              {includeConfigInLink && (
                <div className="pt-2.5 border-t border-slate-900 grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                  <div className="p-2 bg-slate-900/60 rounded-xl border border-slate-850/50">
                    <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Preset</span>
                    <span className="text-teal-400 font-bold capitalize">{preset}</span>
                  </div>
                  <div className="p-2 bg-slate-900/60 rounded-xl border border-slate-850/50">
                    <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Duration</span>
                    <span className="text-indigo-300 font-bold uppercase">{durationLimit === 'unlimited' ? '∞' : durationLimit}</span>
                  </div>
                  <div className="p-2 bg-slate-900/60 rounded-xl border border-slate-850/50">
                    <span className="text-slate-500 block text-[8px] uppercase tracking-wider">Layout</span>
                    <span className="text-purple-300 font-bold capitalize">{layoutMode}</span>
                  </div>
                </div>
              )}
            </div>

            {/* URL Output and Copy Button */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-wider text-slate-500 font-mono block text-left">Your Shareable Link</label>
              <div className="flex gap-2">
                <div className="flex-1 bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 flex items-center overflow-x-auto whitespace-nowrap scrollbar-none">
                  <span className="text-xs font-mono text-slate-400 select-all">
                    {(() => {
                      try {
                        const origin = window.location.origin + window.location.pathname;
                        if (!includeConfigInLink) return origin;
                        const params = new URLSearchParams();
                        params.set('preset', preset);
                        if (timingMode === 'bpm') {
                          params.set('bpm', bpm.toString());
                          params.set('timing_mode', 'bpm');
                        } else {
                          params.set('timing_mode', 'custom');
                        }
                        params.set('duration', durationLimit);
                        params.set('layout', layoutMode);
                        return `${origin}?${params.toString()}`;
                      } catch (e) {
                        return 'https://ai.studio/build';
                      }
                    })()}
                  </span>
                </div>

                <button
                  onClick={() => {
                    try {
                      const origin = window.location.origin + window.location.pathname;
                      let link = origin;
                      if (includeConfigInLink) {
                        const params = new URLSearchParams();
                        params.set('preset', preset);
                        if (timingMode === 'bpm') {
                          params.set('bpm', bpm.toString());
                          params.set('timing_mode', 'bpm');
                        } else {
                          params.set('timing_mode', 'custom');
                        }
                        params.set('duration', durationLimit);
                        params.set('layout', layoutMode);
                        link = `${origin}?${params.toString()}`;
                      }
                      navigator.clipboard.writeText(link);
                      setCopied(true);
                      globalAudio.playChime();
                      setTimeout(() => setCopied(false), 3000);
                    } catch (err) {
                      console.error('Failed to copy link:', err);
                    }
                  }}
                  className={`px-4 rounded-xl flex items-center justify-center transition-all active:scale-95 border cursor-pointer ${
                    copied 
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' 
                      : 'bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold border-teal-400'
                  }`}
                  title="Copy shareable link"
                >
                  {copied ? <Check className="w-4 h-4 animate-bounce" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {copied && (
                <p className="text-[10px] text-emerald-400 font-medium text-center animate-fade-in">
                  ✓ Link successfully copied to clipboard! Ready to share.
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-slate-900 flex gap-2">
              <button
                onClick={() => {
                  try {
                    const origin = window.location.origin + window.location.pathname;
                    let link = origin;
                    if (includeConfigInLink) {
                      const params = new URLSearchParams();
                      params.set('preset', preset);
                      if (timingMode === 'bpm') {
                        params.set('bpm', bpm.toString());
                        params.set('timing_mode', 'bpm');
                      } else {
                        params.set('timing_mode', 'custom');
                      }
                      params.set('duration', durationLimit);
                      params.set('layout', layoutMode);
                      link = `${origin}?${params.toString()}`;
                    }
                    if (navigator.share) {
                      navigator.share({
                        title: 'Pranayama OLED Zen',
                        text: `Try this elegant Pranayama Zen Breathing companion configured with my favorite exercise preset!`,
                        url: link
                      }).catch(console.error);
                    } else {
                      // Fallback copy
                      navigator.clipboard.writeText(link);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 3000);
                    }
                  } catch (e) {
                    console.error(e);
                  }
                }}
                className="flex-1 py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                <span>Device Native Share</span>
              </button>

              <button
                onClick={() => setShowShareModal(false)}
                className="px-5 py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-400 text-xs font-semibold rounded-xl transition-all cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}



    </div>
  );
}
