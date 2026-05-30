/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Award, 
  Flame, 
  Clock, 
  BookOpen, 
  Terminal, 
  Calendar, 
  Plus, 
  TrendingUp, 
  Sparkles,
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { Subject, Exam, StudySessionLog } from '../types';

interface DashboardProps {
  xp: number;
  level: number;
  streak: number;
  subjects: Subject[];
  exams: Exam[];
  onAddExam: () => void;
  aiSuggestions: any[];
  isLoadingSuggestions: boolean;
  onRefreshSuggestions: () => void;
  onSelectTab: (tab: string) => void;
}

export default function Dashboard({
  xp,
  level,
  streak,
  subjects,
  exams,
  onAddExam,
  aiSuggestions,
  isLoadingSuggestions,
  onRefreshSuggestions,
  onSelectTab
}: DashboardProps) {
  const xpNeededForNextLevel = level * 300;
  const xpProgressPercent = Math.min(100, Math.floor((xp / xpNeededForNextLevel) * 100));

  // Compute countdown helpers
  const getDaysLeft = (dateString: string) => {
    const examDate = new Date(dateString);
    const today = new Date();
    const diffTime = examDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  return (
    <div className="space-y-6" id="dashboard-tab-content">
      {/* Gamification Core Hero */}
      <div 
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-850 to-indigo-950 p-6 border border-slate-800/80 shadow-2xl"
        id="gamification-hero"
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Award className="w-48 h-48 text-indigo-400" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
          {/* Level Tracker */}
          <div className="flex items-center space-x-4 border-r border-slate-800/50 pr-4 last:border-0 md:border-r" id="hero-level-sec">
            <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Award className="w-8 h-8" />
              <span className="absolute -bottom-1 -right-1 bg-indigo-500 text-white text-xs font-bold px-1.5 py-0.5 rounded-full border border-slate-900">
                {level}
              </span>
            </div>
            <div>
              <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">RANKING</p>
              <h3 className="text-xl font-bold text-white font-sans mt-0.5">Master Mind Level</h3>
              <p className="text-xs text-indigo-300 mt-1 font-mono">{xp} / {xpNeededForNextLevel} XP</p>
            </div>
          </div>

          {/* Daily Streak */}
          <div className="flex items-center space-x-4 border-r border-slate-800/50 pr-4 last:border-0 md:border-r" id="hero-streak-sec">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20">
              <Flame className="w-8 h-8 animate-pulse" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">STREAK</p>
              <h3 className="text-2xl font-bold text-white tracking-tight mt-0.5">{streak} Days Ready</h3>
              <p className="text-xs text-amber-400 font-mono mt-0.5">Streaks double active XP gains</p>
            </div>
          </div>

          {/* Productivity metrics */}
          <div className="flex items-center space-x-4" id="hero-overall-sec">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-8 h-8" />
            </div>
            <div className="w-full">
              <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">SYLLABUS TOTAL</p>
              <h3 className="text-2xl font-bold text-white mt-0.5">
                {subjects.length} Subjects
              </h3>
              <p className="text-xs text-emerald-400 font-mono mt-0.5">
                {subjects.reduce((acc, sub) => acc + sub.completedHours, 0)} hrs studied this week
              </p>
            </div>
          </div>
        </div>

        {/* Level Progress Bar */}
        <div className="mt-6 pt-4 border-t border-slate-800/40" id="level-progress-bar">
          <div className="flex justify-between items-center text-xs text-slate-400 mb-2">
            <span className="font-mono">LEVEL {level}</span>
            <span className="font-mono">{xpProgressPercent}% PROGRESS TO LVL {level + 1}</span>
            <span className="font-mono">LEVEL {level + 1}</span>
          </div>
          <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
            <div 
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-500 ease-out"
              style={{ width: `${xpProgressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Grid: Counts & AI Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Exam Countdowns Card */}
        <div className="lg:col-span-1 bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-slate-800 flex flex-col h-[400px] glow-card" id="exam-countdown-card">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <Calendar className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-white tracking-tight">Exam Countdown</h3>
            </div>
            <button 
              onClick={onAddExam}
              className="p-1 px-2.5 bg-slate-805 hover:bg-slate-700 text-xs font-mono text-indigo-300 rounded-lg border border-slate-850 flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> ADD
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            {exams.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-4">
                <p className="text-xs text-slate-500 font-mono">No forthcoming exams declared</p>
                <button 
                  onClick={onAddExam} 
                  className="mt-3 text-xs font-medium text-indigo-400 underline hover:text-indigo-300"
                >
                  Schedule Your First Exam
                </button>
              </div>
            ) : (
              exams.map((exam) => {
                const daysLeft = getDaysLeft(exam.date);
                const subColor = subjects.find(s => s.id === exam.subjectId)?.color || 'indigo';
                
                return (
                  <div 
                    key={exam.id} 
                    className="p-3 bg-slate-950/70 rounded-xl border border-slate-850 hover:border-indigo-500/30 transition-all flex justify-between items-center"
                    id={`exam-item-${exam.id}`}
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center space-x-2">
                        <span className={`w-2.5 h-2.5 rounded-full`} style={{ backgroundColor: subColor }} />
                        <h4 className="font-medium text-white text-sm truncate font-display">{exam.title}</h4>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 font-mono flex items-center">
                        <Clock className="w-3 h-3 mr-1 text-slate-500" />
                        {new Date(exam.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {exam.topicsCovered.map((topic, i) => (
                          <span key={i} className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-[10px] font-mono text-slate-400">
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className={`text-xl font-black font-mono tracking-tight ${daysLeft <= 7 ? 'text-rose-500 animate-pulse' : daysLeft <= 20 ? 'text-amber-500' : 'text-emerald-400'}`}>
                        {daysLeft}
                      </p>
                      <p className="text-[10px] font-mono text-slate-500 uppercase">DAYS LEFT</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* AI Diagnostics Study suggestions */}
        <div className="lg:col-span-2 bg-slate-900/60 backdrop-blur-md rounded-2xl p-5 border border-slate-800 flex flex-col h-[400px] glow-card" id="ai-suggestions-card">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-purple-400" />
              <h3 className="font-bold text-white tracking-tight">AI Diagnostic Study Advisor</h3>
            </div>
            
            <button 
              onClick={onRefreshSuggestions}
              disabled={isLoadingSuggestions}
              className="p-1 px-2.5 bg-slate-805 hover:bg-slate-700 disabled:opacity-50 text-xs font-mono text-slate-300 rounded-lg border border-slate-850 flex items-center gap-1 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingSuggestions ? 'animate-spin' : ''}`} />
              {isLoadingSuggestions ? "ANALYZING..." : "RE-ANALYZE STUDY PATTERNS"}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
            {isLoadingSuggestions ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
                <div className="relative w-12 h-12">
                  <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-t-indigo-500 animate-spin" />
                </div>
                <p className="text-xs text-slate-400 font-mono">Running diagnostic scan on active weak areas...</p>
                <p className="text-[10px] text-slate-500 font-mono italic">"Analyzing recall efficiency metrics under spaced interval curves."</p>
              </div>
            ) : aiSuggestions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6">
                <AlertCircle className="w-10 h-10 text-indigo-400/85 mb-3" />
                <p className="text-xs text-slate-400 font-mono">No topics registered yet.</p>
                <p className="text-xs text-slate-550 max-w-sm mt-1">
                  Add custom subjects, exams, or specify weak topics inside the timetabling editor to bootstrap diagnostic recommendations.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-xl flex gap-3 items-start">
                  <Sparkles className="w-5 h-5 col-text text-indigo-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-indigo-300 font-mono uppercase tracking-wider">AI Diagnostic Report</h4>
                    <p className="text-xs text-slate-300 mt-1">
                      Our system noticed high fatigue indexes in several topics. We recommend applying the **Leitner box flashcard drills** and executing a Pomodoro focus loop today.
                    </p>
                  </div>
                </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {aiSuggestions.map((rec, i) => (
                    <div 
                      key={i} 
                      className="p-4 bg-slate-950/70 border border-slate-850 rounded-xl transition-all flex flex-col justify-between glow-card"
                      id={`rec-item-${i}`}
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded text-[10px] font-mono font-bold uppercase">
                            {rec.subjectName}
                          </span>
                          <span className="text-xs text-emerald-400 font-mono font-semibold flex items-center gap-0.5">
                            +{rec.xpBonus} XP
                          </span>
                        </div>
                        <h4 className="text-sm font-semibold text-white mt-2 font-display">{rec.topic}</h4>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{rec.reason}</p>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-850 text-xs font-mono text-purple-300 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{rec.technique}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Quick Action Navigation Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="dashboard-quick-actions">
        <button 
          onClick={() => onSelectTab('pomodoro')}
          className="p-4 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl flex flex-col items-center justify-center text-center group transition-all"
        >
          <div className="w-10 h-10 rounded-lg bg-rose-500/15 text-rose-400 group-hover:bg-rose-500/25 flex items-center justify-center mb-2 transition-all">
            <Clock className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-white group-hover:text-rose-300">Pomodoro Studio</span>
          <span className="text-[10px] text-slate-500 font-mono mt-1">Deep focus station</span>
        </button>

        <button 
          onClick={() => onSelectTab('timetable')}
          className="p-4 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl flex flex-col items-center justify-center text-center group transition-all"
        >
          <div className="w-10 h-10 rounded-lg bg-indigo-500/15 text-indigo-400 group-hover:bg-indigo-500/25 flex items-center justify-center mb-2 transition-all">
            <BookOpen className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-white group-hover:text-indigo-300">Routine Engine</span>
          <span className="text-[10px] text-slate-500 font-mono mt-1">AI timetable builder</span>
        </button>

        <button 
          onClick={() => onSelectTab('chat')}
          className="p-4 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl flex flex-col items-center justify-center text-center group transition-all"
        >
          <div className="w-10 h-10 rounded-lg bg-purple-500/15 text-purple-400 group-hover:bg-purple-500/25 flex items-center justify-center mb-2 transition-all">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <span className="text-sm font-medium text-white group-hover:text-purple-300">AI Tutor Chat</span>
          <span className="text-[10px] text-slate-500 font-mono mt-1">Ask doubt solvers</span>
        </button>

        <button 
          onClick={() => onSelectTab('tasks')}
          className="p-4 bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-xl flex flex-col items-center justify-center text-center group transition-all"
        >
          <div className="w-10 h-10 rounded-lg bg-emerald-500/15 text-emerald-400 group-hover:bg-emerald-500/25 flex items-center justify-center mb-2 transition-all">
            <TrendingUp className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-white group-hover:text-emerald-300">Milestone Board</span>
          <span className="text-[10px] text-slate-500 font-mono mt-1">Tasks & Revision</span>
        </button>
      </div>

    </div>
  );
}
