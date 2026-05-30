/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  CheckCircle2, 
  Flame, 
  TrendingUp, 
  Disc,
  Info
} from 'lucide-react';

interface PomodoroTimerProps {
  onEarnXP: (xp: number) => void;
  onIncrementHours: (durationMinutes: number) => void;
  onSessionComplete: (durationMinutes: number) => void;
}

export default function PomodoroTimer({
  onEarnXP,
  onIncrementHours,
  onSessionComplete
}: PomodoroTimerProps) {
  // Config modes
  const modes = [
    { name: 'Pomodoro', duration: 25, label: 'Deep Work' },
    { name: 'Super Learn', duration: 45, label: 'Advanced Cramming' },
    { name: 'Short Break', duration: 5, label: 'Rest & Recover' },
    { name: 'Long Break', duration: 15, label: 'Rejuvenate Mind' }
  ];

  const [activeModeIdx, setActiveModeIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(modes[0].duration * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  
  // Custom audio mock (white-noise ambient generators)
  const [ambientSound, setAmbientSound] = useState<null | 'rain' | 'campfire' | 'waves'>(null);
  const [soundVolume, setSoundVolume] = useState(50);
  const [showBreathingTrainer, setShowBreathingTrainer] = useState(true);

  // Focus Timer interval Ref
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Sync state if active mode changes
  useEffect(() => {
    setIsActive(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSecondsLeft(modes[activeModeIdx].duration * 60);
  }, [activeModeIdx]);

  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            // Complete Focus session!
            setIsActive(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
            handleCompleteSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isActive]);

  const handleCompleteSession = () => {
    const originalDuration = modes[activeModeIdx].duration;
    
    // Earn XP proportional to active duration
    const earnedXP = originalDuration * 2;
    onEarnXP(earnedXP);
    onIncrementHours(originalDuration);
    onSessionComplete(originalDuration);
    setSessionCount(prev => prev + 1);

    // Re-set clock minutes
    setSecondsLeft(originalDuration * 60);

    // Audio confirmation alert
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.setValueAtTime(880, audioCtx.currentTime); // high tone
      gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      console.log("Web Audio beep omitted inside sandbox iframe.");
    }
  };

  const handleToggleTimer = () => {
    setIsActive(!isActive);
  };

  const handleResetTimer = () => {
    setIsActive(false);
    setSecondsLeft(modes[activeModeIdx].duration * 60);
  };

  // Convert seconds helper
  const formatTimeStr = (totalSecs: number) => {
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate percentage loaded for circular widget
  const targetSecs = modes[activeModeIdx].duration * 60;
  const progressPercent = ((targetSecs - secondsLeft) / targetSecs) * 100;

  // Breathing simulation phase
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  useEffect(() => {
    let breathTimer: NodeJS.Timeout;
    if (isActive && showBreathingTrainer) {
      const loop = () => {
        setBreathingPhase('inhale');
        breathTimer = setTimeout(() => {
          setBreathingPhase('hold');
          breathTimer = setTimeout(() => {
            setBreathingPhase('exhale');
            breathTimer = setTimeout(loop, 4000);
          }, 4000);
        }, 4000);
      };
      loop();
    }
    return () => clearTimeout(breathTimer);
  }, [isActive, showBreathingTrainer]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="pomodoro-timer-station">
      
      {/* Immersive Timer Panel */}
      <div className="lg:col-span-2 bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-6 flex flex-col items-center justify-center relative min-h-[480px] glow-card-rose">
        
        {/* Visual study ambience indicator */}
        {ambientSound && (
          <div className="absolute top-4 left-4 text-xs font-mono px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center gap-1.5 animate-pulse">
            <Disc className="w-3.5 h-3.5 animate-spin" />
            AMBIENT SOUND ACTIVE: {ambientSound.toUpperCase()}
          </div>
        )}

        {/* Level up stats mini ticker */}
        <div className="absolute top-4 right-4 text-xs font-mono text-slate-500 flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-500" />
          <span>FOCUSED TODAY: {sessionCount} SESSIONS</span>
        </div>

        {/* Mode Select Tabs */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850/80 mb-8 max-w-sm w-full">
          {modes.map((mode, i) => (
            <button 
              key={mode.name}
              onClick={() => setActiveModeIdx(i)}
              className={`flex-1 text-center py-2 text-xs font-mono font-medium rounded-lg transition-all ${activeModeIdx === i ? 'bg-rose-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {mode.name}
            </button>
          ))}
        </div>

        {/* Circular radial timer wrapper */}
        <div className="relative w-64 h-64 flex items-center justify-center" id="circular-timer-wrapper">
          
          {/* Subtle Outer pulsing track */}
          <div className={`absolute inset-0 rounded-full border border-slate-800 transition-all duration-1000 ${isActive ? 'scale-105 border-indigo-500/15' : 'scale-100'}`} />

          {/* SVG Progress Circle wrapper */}
          <svg className="w-full h-full transform -rotate-90">
            <circle 
              cx="128" 
              cy="128" 
              r="110" 
              className="stroke-slate-950 fill-transparent stroke-8" 
            />
            <circle 
              cx="128" 
              cy="128" 
              r="110" 
              className="stroke-rose-500 fill-transparent stroke-8 transition-all duration-150" 
              style={{
                strokeDasharray: `${2 * Math.PI * 110}`,
                strokeDashoffset: `${2 * Math.PI * 110 * (1 - progressPercent / 100)}`
              }}
            />
          </svg>

          {/* Core countdown clock labels */}
          <div className="absolute text-center">
            <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">{modes[activeModeIdx].label}</p>
            <h2 className="text-4xl font-extrabold text-white tracking-widest font-mono mt-1">
              {formatTimeStr(secondsLeft)}
            </h2>
            <p className="text-[11px] font-mono text-rose-400 mt-2 flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              +{modes[activeModeIdx].duration * 2} XP Reward
            </p>
          </div>
        </div>

        {/* Action button rows */}
        <div className="flex items-center space-x-4 mt-8" id="timer-action-buttons">
          <button 
            onClick={handleResetTimer}
            className="p-3 bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-850 rounded-2xl transition-all"
            title="Reset active segment"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button 
            onClick={handleToggleTimer}
            className={`px-8 py-3.5 rounded-2xl font-bold font-mono tracking-wider text-sm transition-all shadow-xl flex items-center gap-2 ${isActive ? 'bg-amber-500 hover:bg-amber-600 text-slate-950' : 'bg-rose-500 hover:bg-rose-600 text-white'}`}
          >
            {isActive ? (
              <>
                <Pause className="w-4 h-4 fill-slate-950" /> PAUSE FOCUS
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" /> START STUDY
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Column: Ambience + Breathing visualizer Panel */}
      <div className="space-y-6">
        
        {/* Focus audio ambience station */}
        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-5 glow-card" id="soundscape-panel">
          <h3 className="font-bold text-white tracking-tight text-sm mb-3 flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-rose-400" />
            Focus Soundscape Simulator
          </h3>
          <p className="text-xs text-slate-400 mb-4 leading-relaxed font-mono">
            Elevate cognitive focus index with continuous study background brown/white soundwaves.
          </p>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'rain', label: 'Heavy Rain', color: 'text-cyan-400' },
              { id: 'campfire', label: 'Campfire', color: 'text-orange-400' },
              { id: 'waves', label: 'Ocean Tide', color: 'text-blue-400' }
            ].map(snd => (
              <button 
                key={snd.id}
                onClick={() => setAmbientSound(ambientSound === snd.id ? null : (snd.id as any))}
                className={`p-3 border rounded-xl font-mono text-xs flex flex-col justify-between h-20 text-left transition-all ${ambientSound === snd.id ? 'bg-indigo-500/10 border-indigo-500 text-white shadow-md' : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800'}`}
              >
                <span className={`${snd.color} font-bold text-[10px] uppercase`}>{snd.id}</span>
                <span className="font-semibold block">{snd.label}</span>
              </button>
            ))}

            <button 
              onClick={() => setAmbientSound(null)}
              className="p-3 bg-slate-950 hover:bg-slate-900 border border-slate-850 rounded-xl font-mono text-slate-500 hover:text-slate-300 text-xs flex flex-col justify-between h-20 text-left transition-all"
            >
              <VolumeX className="w-4 h-4 text-rose-500" />
              <span>Disable Audio</span>
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800 flex items-center space-x-3">
            <Volume2 className="w-4 h-4 text-slate-500" />
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={soundVolume}
              onChange={e => setSoundVolume(Number(e.target.value))}
              className="flex-1 accent-rose-500 h-1 bg-slate-950 rounded-lg"
            />
            <span className="text-xs font-mono text-slate-400 w-8 text-right">{soundVolume}%</span>
          </div>
        </div>

        {/* Breathing guide loop anchor */}
        <div className="bg-slate-900/60 backdrop-blur-md border border-slate-800 rounded-3xl p-5 glow-card" id="breathing-trainer-panel">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-white tracking-tight text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-400" />
              Anti-Stress Breathing Lock
            </h3>
            <button 
              onClick={() => setShowBreathingTrainer(!showBreathingTrainer)}
              className="text-xs text-indigo-300 font-mono underline hover:text-indigo-400"
            >
              {showBreathingTrainer ? "Hide" : "Expand"}
            </button>
          </div>

          <p className="text-xs text-slate-400 mb-4 leading-relaxed font-mono">
            Synchronize neural oscillation patterns by executing basic 4-4-4 box breathing cycles.
          </p>

          {showBreathingTrainer && (
            <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col items-center justify-center text-center">
              <div 
                className={`w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-400/40 flex items-center justify-center transition-all duration-[4000ms] ${
                  !isActive ? 'scale-90 opacity-60' : breathingPhase === 'inhale' ? 'scale-110 shadow-[0_0_20px_rgba(99,102,241,0.4)]' : breathingPhase === 'hold' ? 'scale-110 shadow-[0_0_25px_rgba(168,85,247,0.45)]' : 'scale-90 shadow-none'
                }`}
              >
                <span className="text-xs font-bold font-mono text-indigo-300 uppercase tracking-wider animate-pulse">
                  {!isActive ? "IDLE" : breathingPhase}
                </span>
              </div>
              
              <p className="text-[11px] text-slate-400 mt-4 leading-relaxed font-mono min-h-[34px]">
                {isActive ? (
                  breathingPhase === 'inhale' ? "Breath in slowly through your nose..." :
                  breathingPhase === 'hold' ? "Hold the breath, expand your lungs..." :
                  "Exhale steadily through your mouth..."
                ) : (
                  "Press 'Start Study' to initiate sync cues."
                )}
              </p>

              <div className="flex gap-1.5 mt-2">
                {['Inhale (4s)', 'Hold (4s)', 'Exhale (4s)'].map((p, i) => (
                  <span 
                    key={i} 
                    className={`px-2 py-0.5 border text-[9px] font-mono rounded ${
                      !isActive ? 'bg-slate-950 border-slate-850 text-slate-600' :
                      (i === 0 && breathingPhase === 'inhale') || (i === 1 && breathingPhase === 'hold') || (i === 2 && breathingPhase === 'exhale')
                        ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500' : 'bg-slate-950 border-slate-850 text-slate-550'
                    }`}
                  >
                    {p}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
