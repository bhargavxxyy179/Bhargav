/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  Trash2, 
  Plus, 
  Sparkles, 
  Calendar, 
  Clock, 
  Target, 
  AlertCircle,
  CheckCircle2,
  ListRestart
} from 'lucide-react';
import { Subject, TimetableSlot, Exam } from '../types';

interface TimetableEditorProps {
  subjects: Subject[];
  timetable: TimetableSlot[];
  exams: Exam[];
  onAddSubject: (subject: Omit<Subject, 'id' | 'completedHours'>) => void;
  onDeleteSubject: (id: string) => void;
  onGenerateAITimetable: () => Promise<void>;
  onClearTimetable: () => void;
  onToggleSlotCompleted: (id: string) => void;
  isGenerating: boolean;
}

export default function TimetableEditor({
  subjects,
  timetable,
  exams,
  onAddSubject,
  onDeleteSubject,
  onGenerateAITimetable,
  onClearTimetable,
  onToggleSlotCompleted,
  isGenerating
}: TimetableEditorProps) {
  // New subject state Form
  const [newSubName, setNewSubName] = useState('');
  const [newSubColor, setNewSubColor] = useState('#6366f1');
  const [newSubTarget, setNewSubTarget] = useState(10);
  const [newSubWeakTopicText, setNewSubWeakTopicText] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const colors = [
    '#6366f1', // Indigo
    '#a855f7', // Purple
    '#ec4899', // Pink
    '#f43f5e', // Rose
    '#ef4444', // Red
    '#f97316', // Orange
    '#eab308', // Yellow
    '#22c55e', // Green
    '#06b6d4', // Cyan
    '#3b82f6'  // Blue
  ];

  const handleSubmitSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName.trim()) return;

    const weakTopics = newSubWeakTopicText
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    onAddSubject({
      name: newSubName.trim(),
      color: newSubColor,
      targetHours: Number(newSubTarget),
      weakTopics
    });

    // Reset Form
    setNewSubName('');
    setNewSubWeakTopicText('');
    setNewSubTarget(10);
    setShowAddForm(false);
  };

  // Group timetable slots by day
  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  
  const getSlotsForDay = (day: string) => {
    return timetable
      .filter(slot => slot.dayOfWeek.toLowerCase() === day.toLowerCase())
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  return (
    <div className="space-y-6" id="timetable-editor-tab">
      
      {/* Overview Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Subjects & Targets Tracker card */}
        <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-5" id="subjects-column">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-white tracking-tight text-base flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-400" />
              Subjects & Weak Areas
            </h3>
            <button 
              onClick={() => setShowAddForm(!showAddForm)}
              className="p-1 px-2 text-xs font-mono bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 hover:bg-indigo-500/20 rounded-lg flex items-center gap-1 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              {showAddForm ? "Close" : "Register"}
            </button>
          </div>

          {/* Add Subject form slide down */}
          {showAddForm && (
            <form onSubmit={handleSubmitSubject} className="p-4 bg-slate-950 border border-slate-800 rounded-xl space-y-3 mb-4 animate-fade-in" id="add-subject-form">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">SUBJECT NAME</label>
                <input 
                  type="text"
                  placeholder="e.g., Organic Chemistry"
                  value={newSubName}
                  onChange={e => setNewSubName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">
                  WEAK TOPICS & DIFFICULT CHIPS (comma-separated)
                </label>
                <input 
                  type="text"
                  placeholder="e.g., Carbohydrates, Nomenclature, Stereochemistry"
                  value={newSubWeakTopicText}
                  onChange={e => setNewSubWeakTopicText(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
                <p className="text-[10px] text-slate-500 mt-1 font-mono">
                  Used by our diagnostic AI to write focused revision routines.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">TARGET HRS/WEEK</label>
                  <input 
                    type="number"
                    min="1"
                    max="60"
                    value={newSubTarget}
                    onChange={e => setNewSubTarget(Number(e.target.value))}
                    className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">CHOOSE ACCENT</label>
                  <div className="flex flex-wrap gap-1">
                    {colors.map(c => (
                      <button 
                        key={c}
                        type="button"
                        onClick={() => setNewSubColor(c)}
                        className={`w-6 h-6 rounded-full border-2 transition-all ${newSubColor === c ? 'border-white scale-110 shadow-lg' : 'border-transparent'}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-medium text-xs font-mono tracking-wider rounded-lg transition-colors flex justify-center items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> SAVE CURRICULUM
              </button>
            </form>
          )}

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {subjects.length === 0 ? (
              <div className="text-center p-6 bg-slate-950 border border-slate-800/80 rounded-xl">
                <AlertCircle className="w-8 h-8 text-indigo-400/80 mx-auto mb-2" />
                <p className="text-xs text-slate-500 font-mono">No registered subjects.</p>
                <span className="text-[10px] text-slate-600 font-mono block mt-1">Add subjects to start building.</span>
              </div>
            ) : (
              subjects.map(subject => (
                <div key={subject.id} className="p-3.5 bg-slate-950 rounded-xl border border-slate-800/85 hover:border-slate-800 transition-all flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: subject.color }} />
                      <h4 className="font-semibold text-white text-sm">{subject.name}</h4>
                    </div>
                    <button 
                      onClick={() => onDeleteSubject(subject.id)}
                      className="text-slate-500 hover:text-rose-400 p-1 rounded transition-colors"
                      title="Remove Subject"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Hour Target Progress bar */}
                  <div className="mt-3">
                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mb-1">
                      <span>PROGRESS Target</span>
                      <span>{subject.completedHours} / {subject.targetHours} Hrs</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-900 border border-slate-850 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-300" 
                        style={{ 
                          backgroundColor: subject.color,
                          width: `${Math.min(100, Math.floor((subject.completedHours / subject.targetHours) * 100))}%` 
                        }} 
                      />
                    </div>
                  </div>

                  {/* Weak topics chips list */}
                  {subject.weakTopics.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {subject.weakTopics.map((topic, idx) => (
                        <span 
                          key={idx} 
                          className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded-md text-[10px] font-mono text-indigo-300 flex items-center"
                        >
                          <Target className="w-2.5 h-2.5 text-slate-500 mr-1" />
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* AI Generator Control Central card */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between" id="ai-timetable-controller">
          <div className="space-y-4">
            <div className="flex items-center space-x-2 text-purple-400">
              <Sparkles className="w-6 h-6 animate-pulse" />
              <h3 className="font-bold text-white tracking-tight text-base">Study Timetable AI Generator</h3>
            </div>
            
            <p className="text-xs text-slate-300 leading-relaxed">
              Manually typing study plans results in rigidity and failure. Our intelligent routine generator scans your **scheduled exam countdowns**, target study durations, and identified **weak topics** to design an ideal, scientifically partitioned interleaving study routine.
            </p>

            <div className="p-4 bg-purple-950/15 border border-purple-500/20 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-purple-300 font-mono uppercase tracking-wide flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-purple-400" />
                Routine Engine Principles
              </h4>
              <ul className="text-xs text-slate-300 space-y-2 font-mono list-disc list-inside">
                <li><strong className="text-purple-200">Interleaving Practice:</strong> Prevents study block burnout.</li>
                <li><strong className="text-purple-200">Active Recall Padding:</strong> AI inserts self-quiz blocks.</li>
                <li><strong className="text-purple-200">Priority Weighting:</strong> Exams inside 7 days get 2.5x slot occurrence.</li>
              </ul>
            </div>

            {exams.length > 0 && (
              <div className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-center space-x-3">
                <Calendar className="w-5 h-5 text-indigo-400" />
                <div className="text-xs">
                  <p className="text-slate-400 font-mono">EXAMS SYNCED</p>
                  <p className="text-white font-medium">{exams.length} Upcoming dates mapped successfully.</p>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 mt-6">
            <button 
              onClick={onClearTimetable}
              className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs border border-slate-700 rounded-xl transition-all flex justify-center items-center gap-1.5"
            >
              <ListRestart className="w-4 h-4" /> CLEAR ALL SLOTS
            </button>
            <button 
              onClick={onGenerateAITimetable}
              disabled={isGenerating || subjects.length === 0}
              className="py-2.5 px-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-50 text-white font-mono font-bold text-xs rounded-xl transition-all shadow-lg flex justify-center items-center gap-1.5"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              {isGenerating ? "BUILDING ROUTINE..." : "GENERATE AI STUDY ROUTINE"}
            </button>
          </div>
        </div>

      </div>

      {/* Routine Timetable Slot Board */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5" id="timetable-slots-board">
        <h3 className="font-bold text-white tracking-tight text-base mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-indigo-400" />
          Weekly Study Slots
        </h3>

        {timetable.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-950 border border-slate-850 rounded-xl">
            <Clock className="w-10 h-10 text-slate-600 mb-2" />
            <p className="text-xs text-slate-400 font-mono">No slots scheduled yet.</p>
            <p className="text-[11px] text-slate-550 max-w-sm mt-1">
              Click the "Generate AI Study Routine" button above to dynamically program your weekly study calendar with personalized subjects!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {daysOfWeek.map(day => {
              const daySlots = getSlotsForDay(day);

              return (
                <div key={day} className="flex flex-col space-y-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800/50">
                  <h4 className="text-xs font-bold text-slate-400 font-mono border-b border-slate-800/60 pb-1.5 text-center uppercase tracking-wider">
                    {day.slice(0,3)}
                  </h4>
                  
                  <div className="flex-1 space-y-2 min-h-[140px]">
                    {daySlots.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-center p-2">
                        <span className="text-[10px] font-mono text-slate-600 italic">Rest Day</span>
                      </div>
                    ) : (
                      daySlots.map(slot => {
                        const sub = subjects.find(s => s.name.toLowerCase() === slot.subjectId.toLowerCase() || s.id === slot.subjectId);
                        const accentColor = sub?.color || '#475569';
                        
                        return (
                          <div 
                            key={slot.id}
                            style={{ borderLeftColor: accentColor }}
                            className={`p-2.5 bg-slate-950 border-l-3 rounded-md hover:border-r border-slate-800 transition-all flex flex-col justify-between ${slot.isCompleted ? 'opacity-50' : ''}`}
                            id={`slot-${slot.id}`}
                          >
                            <div>
                              <div className="flex justify-between items-start">
                                <span className="text-[9px] font-mono font-bold text-slate-400">
                                  {slot.startTime} - {slot.endTime}
                                </span>
                                <button 
                                  onClick={() => onToggleSlotCompleted(slot.id)}
                                  className={`rounded p-0.5 transition-colors ${slot.isCompleted ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-500 hover:text-emerald-400 hover:bg-slate-900'}`}
                                  title={slot.isCompleted ? "Mark Uncompleted" : "Mark Completed"}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <h5 className="text-[11px] font-semibold text-white mt-1.5 truncate">
                                {sub?.name || slot.subjectId}
                              </h5>
                              <p className="text-[10px] text-slate-400 font-medium line-clamp-1 mt-0.5 font-mono">
                                {slot.topic}
                              </p>
                            </div>

                            {slot.strategy && (
                              <p className="text-[9px] text-indigo-300 font-mono mt-2 pt-1 border-t border-slate-900 italic line-clamp-2">
                                {slot.strategy}
                              </p>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
