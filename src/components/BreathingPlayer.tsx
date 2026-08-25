import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Wind, RotateCcw, Sparkles, Clock, Award, Activity } from 'lucide-react';

interface BreathingPattern {
  name: string;
  description: string;
  inhale: number;
  holdIn: number;
  exhale: number;
  holdOut: number;
}

const PATTERNS: Record<string, BreathingPattern> = {
  box: {
    name: 'Box Breathing (4-4-4-4)',
    description: 'Relieves intense anxiety, resets the nervous system, and calms racing thoughts.',
    inhale: 4,
    holdIn: 4,
    exhale: 4,
    holdOut: 4,
  },
  relax: {
    name: '4-7-8 Relaxing Breath',
    description: 'A natural tranquilizer for the nervous system to ease prep stress and assist sleep.',
    inhale: 4,
    holdIn: 7,
    exhale: 8,
    holdOut: 0,
  },
};

type SessionState = 'idle' | 'breathing' | 'paused' | 'finished';
type BreathPhase = 'inhale' | 'holdIn' | 'exhale' | 'holdOut';

export default function BreathingPlayer() {
  const [patternKey, setPatternKey] = useState<'box' | 'relax'>('box');
  const [sessionState, setSessionState] = useState<SessionState>('idle');
  const [phase, setPhase] = useState<BreathPhase>('inhale');
  const [phaseTimeLeft, setPhaseTimeLeft] = useState(PATTERNS.box.inhale);
  const [totalTimeLeft, setTotalTimeLeft] = useState(180); // 3 minutes = 180s
  const [isMuted, setIsMuted] = useState(false);

  const selectedPattern = PATTERNS[patternKey];

  // Web Audio Context refs for real-time ambient synth
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const filterNodeRef = useRef<BiquadFilterNode | null>(null);

  // Initialize Audio Context on interaction
  const initAudio = () => {
    if (audioCtxRef.current) return;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtxClass();
      
      // Lowpass filter for warm, relaxing, non-harsh tones
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, ctx.currentTime);

      // Gain node for smoothing transitions & handling volume
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(0, ctx.currentTime);

      // Create oscillator (warm triangle wave)
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(110, ctx.currentTime); // Low A note

      // Chain: Osc -> Filter -> Gain -> Destination
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.start(0);

      audioCtxRef.current = ctx;
      oscillatorRef.current = osc;
      gainNodeRef.current = gainNode;
      filterNodeRef.current = filter;
    } catch (err) {
      console.warn('Web Audio API not supported or blocked:', err);
    }
  };

  // Adjust Synthesizer Sound based on phase and volume toggles
  useEffect(() => {
    if (!gainNodeRef.current || !audioCtxRef.current) return;
    const ctx = audioCtxRef.current;
    const now = ctx.currentTime;

    if (sessionState !== 'breathing' || isMuted) {
      // Fade out audio smoothly
      gainNodeRef.current.gain.linearRampToValueAtTime(0, now + 0.3);
      return;
    }

    // Adapt frequency and target volume dynamically based on breathing phase
    if (phase === 'inhale') {
      // Sweeping frequency upwards slightly + smooth volume swell
      if (oscillatorRef.current) {
        oscillatorRef.current.frequency.exponentialRampToValueAtTime(130, now + selectedPattern.inhale);
      }
      gainNodeRef.current.gain.linearRampToValueAtTime(0.15, now + 1.0);
    } else if (phase === 'holdIn') {
      // Steady soft comforting hum
      gainNodeRef.current.gain.linearRampToValueAtTime(0.12, now + 0.5);
    } else if (phase === 'exhale') {
      // Sweeping frequency downwards + fading volume
      if (oscillatorRef.current) {
        oscillatorRef.current.frequency.exponentialRampToValueAtTime(110, now + selectedPattern.exhale);
      }
      gainNodeRef.current.gain.linearRampToValueAtTime(0.02, now + selectedPattern.exhale);
    } else if (phase === 'holdOut') {
      // Complete silence during out-breath suspension
      gainNodeRef.current.gain.linearRampToValueAtTime(0, now + 0.5);
    }
  }, [phase, sessionState, isMuted, selectedPattern, patternKey]);

  // Main interactive cycle effect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (sessionState === 'breathing') {
      interval = setInterval(() => {
        // 1. Decrement overall 3-minute session timer
        setTotalTimeLeft((prev) => {
          if (prev <= 1) {
            setSessionState('finished');
            cleanupAudio();
            return 0;
          }
          return prev - 1;
        });

        // 2. Decrement active phase countdown
        setPhaseTimeLeft((prevPhaseTime) => {
          if (prevPhaseTime <= 1) {
            // Determine next phase transitions
            let nextPhase: BreathPhase = 'inhale';
            let nextDuration = selectedPattern.inhale;

            if (phase === 'inhale') {
              if (selectedPattern.holdIn > 0) {
                nextPhase = 'holdIn';
                nextDuration = selectedPattern.holdIn;
              } else {
                nextPhase = 'exhale';
                nextDuration = selectedPattern.exhale;
              }
            } else if (phase === 'holdIn') {
              nextPhase = 'exhale';
              nextDuration = selectedPattern.exhale;
            } else if (phase === 'exhale') {
              if (selectedPattern.holdOut > 0) {
                nextPhase = 'holdOut';
                nextDuration = selectedPattern.holdOut;
              } else {
                nextPhase = 'inhale';
                nextDuration = selectedPattern.inhale;
              }
            } else if (phase === 'holdOut') {
              nextPhase = 'inhale';
              nextDuration = selectedPattern.inhale;
            }

            setPhase(nextPhase);
            return nextDuration;
          }
          return prevPhaseTime - 1;
        });
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [sessionState, phase, selectedPattern]);

  const handleStart = () => {
    initAudio();
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume();
    }
    setSessionState('breathing');
  };

  const handlePause = () => {
    setSessionState('paused');
  };

  const handleReset = () => {
    cleanupAudio();
    setSessionState('idle');
    setPhase('inhale');
    setPhaseTimeLeft(selectedPattern.inhale);
    setTotalTimeLeft(180);
  };

  const cleanupAudio = () => {
    try {
      if (gainNodeRef.current) {
        gainNodeRef.current.gain.setValueAtTime(0, audioCtxRef.current?.currentTime || 0);
      }
      if (oscillatorRef.current) {
        oscillatorRef.current.stop();
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
    } catch (e) {
      // safe fallback
    }
    audioCtxRef.current = null;
    oscillatorRef.current = null;
    gainNodeRef.current = null;
    filterNodeRef.current = null;
  };

  useEffect(() => {
    // Reset phase values whenever the selected pattern changes while idle
    if (sessionState === 'idle') {
      setPhase('inhale');
      setPhaseTimeLeft(selectedPattern.inhale);
    }
  }, [patternKey, selectedPattern, sessionState]);

  useEffect(() => {
    return () => {
      cleanupAudio();
    };
  }, []);

  // Helper formats
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins}:${remainingSecs < 10 ? '0' : ''}${remainingSecs}`;
  };

  const getPhaseInstruction = () => {
    switch (phase) {
      case 'inhale':
        return 'Breathe In... Fill your lungs 🌸';
      case 'holdIn':
        return 'Hold... Relax into the stillness 🧘';
      case 'exhale':
        return 'Breathe Out... Let stress dissolve 🍃';
      case 'holdOut':
        return 'Hold... Gently rest here 🌊';
    }
  };

  // Compute CSS scale factor dynamically for the breathing bubble
  const getBubbleScaleClass = () => {
    if (sessionState !== 'breathing') return 'scale-90';
    if (phase === 'inhale') return 'scale-135 duration-1000 ease-out';
    if (phase === 'holdIn') return 'scale-135 duration-[4000ms] ease-in-out';
    if (phase === 'exhale') return 'scale-75 duration-1000 ease-in';
    return 'scale-75 duration-[4000ms] ease-in-out';
  };

  const getBubbleColorClass = () => {
    if (sessionState !== 'breathing') return 'from-teal-500/20 to-cyan-500/30 border-teal-500/30';
    switch (phase) {
      case 'inhale':
        return 'from-teal-500 to-cyan-400 border-teal-400 shadow-[0_0_30px_rgba(20,184,166,0.4)]';
      case 'holdIn':
        return 'from-sky-500 to-indigo-500 border-sky-400 shadow-[0_0_30px_rgba(14,165,233,0.4)]';
      case 'exhale':
        return 'from-cyan-500 to-emerald-400 border-cyan-400 shadow-[0_0_30px_rgba(6,182,212,0.4)]';
      case 'holdOut':
        return 'from-slate-700 to-slate-850 border-slate-600 shadow-inner';
    }
  };

  return (
    <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 rounded-3xl border border-slate-850 shadow-md p-6 relative overflow-hidden transition-all animate-fade-in">
      {/* Decorative ambient background element */}
      <div className="absolute -left-16 -bottom-16 w-36 h-36 rounded-full bg-teal-500/[0.02] blur-3xl pointer-events-none"></div>

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-850/80 pb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <Wind className="w-4.5 h-4.5 text-teal-400 animate-pulse" />
            3-Min Mindful Breathing Guard
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Reset study-induced panic, exam brain-fog, or heart palpitations within seconds.
          </p>
        </div>

        {/* Pattern Picker */}
        {sessionState === 'idle' && (
          <div className="flex bg-slate-950/60 p-1 border border-slate-850 rounded-xl">
            {(Object.keys(PATTERNS) as Array<'box' | 'relax'>).map((key) => (
              <button
                key={key}
                onClick={() => setPatternKey(key)}
                className={`px-3 py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  patternKey === key
                    ? 'bg-teal-500/15 text-teal-400 border border-teal-500/20'
                    : 'text-slate-500 hover:text-slate-300 border border-transparent'
                }`}
              >
                {key === 'box' ? 'Box Breathing' : '4-7-8 Calm'}
              </button>
            ))}
          </div>
        )}
      </div>

      {sessionState === 'finished' ? (
        <div className="py-8 text-center space-y-4 animate-fade-in">
          <div className="w-16 h-16 bg-teal-500/10 border border-teal-500/20 rounded-full flex items-center justify-center mx-auto text-teal-400">
            <Award className="w-8 h-8 animate-bounce" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-100">Superb job, Champion! 🌸</h4>
            <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
              Your 3-minute emergency breathing ritual is complete. Your blood oxygen has stabilized, and your cortisol levels are lower. You are ready to refocus on your targets with high-grade clarity.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black rounded-xl transition-all shadow cursor-pointer inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Start New Session
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 pt-5 items-center">
          {/* Visual Bubble Animation Area */}
          <div className="md:col-span-5 flex flex-col items-center justify-center py-4 relative min-h-[180px]">
            {/* Pulsing ring system */}
            {sessionState === 'breathing' && (phase === 'inhale' || phase === 'holdIn') && (
              <div className="absolute w-36 h-36 rounded-full border border-teal-500/20 animate-ping opacity-40 pointer-events-none"></div>
            )}
            
            <div
              className={`w-28 h-28 rounded-full bg-gradient-to-tr border-4 flex flex-col items-center justify-center transition-transform transform duration-1000 ${getBubbleScaleClass()} ${getBubbleColorClass()}`}
            >
              {sessionState === 'breathing' ? (
                <div className="text-center text-slate-950 font-black">
                  <div className="text-2xl filter drop-shadow-sm">{phaseTimeLeft}</div>
                  <div className="text-[8px] tracking-wider uppercase opacity-80 mt-0.5">{phase}</div>
                </div>
              ) : (
                <Wind className="w-10 h-10 text-teal-400" />
              )}
            </div>
          </div>

          {/* Interactive controls and info column */}
          <div className="md:col-span-7 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black uppercase text-teal-400 tracking-wider">
                  Active Preset
                </span>
                <span className="text-[9px] font-bold uppercase text-slate-500 bg-slate-950/60 border border-slate-850 px-1.5 py-0.5 rounded-md">
                  {patternKey === 'box' ? 'Box Mode' : 'Tranquil Mode'}
                </span>
              </div>
              <h4 className="text-xs font-bold text-slate-200">{selectedPattern.name}</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {sessionState === 'breathing' ? getPhaseInstruction() : selectedPattern.description}
              </p>
            </div>

            {/* Session stats indicator */}
            {sessionState !== 'idle' && (
              <div className="grid grid-cols-2 gap-3 bg-slate-950/50 p-3 rounded-2xl border border-slate-850/60">
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Session Timer</span>
                  <span className="text-xs font-black text-slate-200 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-teal-400" />
                    {formatTime(totalTimeLeft)}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[9px] text-slate-500 uppercase font-bold block">Current Rhythm</span>
                  <span className="text-xs font-bold text-slate-300 uppercase flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5 text-teal-400" />
                    {phase}
                  </span>
                </div>
              </div>
            )}

            {/* Core Action Button Group */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {sessionState === 'idle' ? (
                <button
                  onClick={handleStart}
                  className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-slate-950" />
                  Begin Study Pause
                </button>
              ) : sessionState === 'breathing' ? (
                <button
                  onClick={handlePause}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-black rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                >
                  <Pause className="w-3.5 h-3.5 fill-slate-950" />
                  Pause Exercise
                </button>
              ) : (
                <button
                  onClick={handleStart}
                  className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black rounded-xl transition-all shadow cursor-pointer flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-slate-950" />
                  Resume Exercise
                </button>
              )}

              {sessionState !== 'idle' && (
                <button
                  onClick={handleReset}
                  className="p-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-850 hover:border-slate-800 text-slate-400 hover:text-slate-200 rounded-xl transition-all cursor-pointer"
                  title="Reset Exercise"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}

              {/* Sound Synthesizer Mute Button */}
              {sessionState !== 'idle' && (
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  className={`p-2.5 border rounded-xl transition-all cursor-pointer ${
                    isMuted
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'
                      : 'bg-slate-950 border-slate-850 text-teal-400 hover:text-teal-300'
                  }`}
                  title={isMuted ? 'Unmute Zen Hum Sound' : 'Mute Sound'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
