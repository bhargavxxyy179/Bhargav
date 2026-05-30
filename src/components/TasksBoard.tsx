/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  CheckCircle2, 
  Plus, 
  Flame, 
  Trophy, 
  Award, 
  Coins, 
  BookOpen, 
  Calendar, 
  RotateCcw, 
  DollarSign, 
  Lock, 
  Unlock, 
  Sparkles,
  Inbox,
  AlertCircle
} from 'lucide-react';
import { Task, RevisionNote, StudyTemplate, Subject } from '../types';

interface TasksBoardProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  revisionNotes: RevisionNote[];
  onAddRevisionNote: (note: Omit<RevisionNote, 'id' | 'createdAt' | 'leitnerBox' | 'nextRevisionDate'>) => void;
  onReviewNote: (id: string, successfullyRecalled: boolean) => void;
  subjects: Subject[];
  coins: number;
  onSpendCoins: (amount: number) => void;
  onEarnCoins: (amount: number) => void;
  onEarnXP: (xp: number) => void;
}

export default function TasksBoard({
  tasks,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  revisionNotes,
  onAddRevisionNote,
  onReviewNote,
  subjects,
  coins,
  onSpendCoins,
  onEarnCoins,
  onEarnXP
}: TasksBoardProps) {
  // Tabs: checklists, revision spaced notes, marketplace templates
  const [activeTab, setActiveTab] = useState<'checklist' | 'spaced' | 'marketplace'>('checklist');

  // Checklists Form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskSubId, setTaskSubId] = useState('');
  const [taskDue, setTaskDue] = useState('');

  // Spaced Notes Form State
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSub, setNoteSub] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [showAddNote, setShowAddNote] = useState(false);

  // Locked study templates default marketplace state
  const [templates, setTemplates] = useState<StudyTemplate[]>([
    { id: 't-b1', title: 'Biology Cramming Blueprint', category: 'Biology', creatorName: 'Prof. Amanda', description: '7-day heavy recall checklist targeting molecular biology mechanisms, lipid bilayers, and cellular respiration diagrams.', subjects: ['Biology'], difficulty: 'Advanced', durationWeeks: 1, unlocked: false, priceCoins: 120 },
    { id: 't-a1', title: 'Class 9 - 12 Science 4-Week Guide', category: 'Science', creatorName: 'Bob (Admin)', description: 'An intensive, interleaved science study plan mapping laws of motion, chemical equations, and basic core biology chapters.', subjects: ['Class 9 - 12 Science Guide'], difficulty: 'Intermediate', durationWeeks: 4, unlocked: false, priceCoins: 200 },
    { id: 't-c1', title: 'Organic Reaction Pathways Diagram', category: 'Chemistry', creatorName: 'Chemistry Global Lab', description: 'Comprehensive pathways and synthesis templates with standard mock sheets covering electrophilic substitutions.', subjects: ['Organic Chemistry'], difficulty: 'Beginner', durationWeeks: 2, unlocked: true, priceCoins: 0 }
  ]);

  const handleTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    onAddTask({
      title: taskTitle.trim(),
      subjectId: taskSubId || 'General',
      dueDate: taskDue || new Date(Date.now() + 86450000).toISOString().split('T')[0],
      xpValue: 20 + Math.floor(Math.random() * 15) // dynamic gamification XP
    });

    setTaskTitle('');
    setTaskDue('');
  };

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;

    onAddRevisionNote({
      title: noteTitle.trim(),
      subjectId: noteSub || 'General',
      content: noteContent.trim()
    });

    setNoteTitle('');
    setNoteContent('');
    setShowAddNote(false);
  };

  const buyTemplate = (id: string, price: number) => {
    if (coins < price) {
      alert("Insufficient study coins! Complete study sessions and pomodoros to gain more coins.");
      return;
    }
    onSpendCoins(price);
    setTemplates(prev => prev.map(t => t.id === id ? { ...t, unlocked: true } : t));
    onEarnXP(100); // Massive XP for obtaining high quality blueprints!
  };

  return (
    <div className="space-y-6" id="tasks-board-system">
      
      {/* Gamfied Top Ribbon dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="tasks-ribbon-dashboard">
        
        {/* Coin inventory counters */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center space-x-3.5 shadow-md">
          <div className="w-12 h-12 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center border border-amber-500/25 shrink-0">
            <Coins className="w-6 h-6 animate-spin-slow" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">COIN WALLET BALANCE</p>
            <h4 className="text-xl font-bold text-white tracking-widest font-mono flex items-center gap-1.5 mt-0.5">
              {coins}
              <span className="text-xs text-amber-400 font-medium">✨ Premium Currency</span>
            </h4>
          </div>
        </div>

        {/* Dynamic Claim Streak Bonus tracker */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between shadow-md group">
          <div className="flex items-center space-x-3.5">
            <div className="w-12 h-12 bg-rose-500/10 text-rose-400 group-hover:bg-rose-500/20 rounded-xl flex items-center justify-center border border-rose-500/25 shrink-0 transition-all">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">ACTIVE ROUTINE STREAKS</p>
              <h4 className="text-lg font-bold text-white font-mono mt-0.5">Consecutive days: 5</h4>
            </div>
          </div>

          <button 
            onClick={() => {
              onEarnCoins(50);
              onEarnXP(40);
              alert("Congratulations! You claimed the Daily Study Streak Reward: +50 Coins & +40 XP!");
            }}
            className="p-1 px-3 bg-gradient-to-r from-rose-500 to-amber-500 text-white font-mono font-bold text-[10px] rounded-lg border border-rose-400/20 flex items-center gap-1 hover:brightness-110 shadow-lg transition-all"
          >
            CLAIM BONUS
          </button>
        </div>

        {/* Spaced repetition review indicators summary */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center space-x-3.5 shadow-md">
          <div className="w-12 h-12 bg-indigo-500/10 text-indigo-400 rounded-xl flex items-center justify-center border border-indigo-500/25 shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider">RECALL DEFLECTION STATUS</p>
            <h4 className="text-sm font-bold text-white font-mono mt-0.5">
              {revisionNotes.length} Spaced Reminders mapped
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">
              Leitner Boxes active: level 1-5 support
            </span>
          </div>
        </div>

      </div>

      {/* Tabs list: checklists, spaced notes tracker, templates index */}
      <div className="flex bg-slate-950 p-1 border border-slate-850/80 rounded-xl max-w-md" id="tasks-tabs-subnav">
        {[
          { id: 'checklist', label: 'Milestone Tasks' },
          { id: 'spaced', label: 'Leitner Spaced Notes' },
          { id: 'marketplace', label: 'Study Marketplace' }
        ].map(t => (
          <button 
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`flex-1 text-center py-2 text-xs font-mono font-medium rounded-lg transition-all ${activeTab === t.id ? 'bg-indigo-505 bg-indigo-500 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Dynamic Pane Router */}
      <div id="tasks-tabs-pane-content">
        
        {activeTab === 'checklist' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="checklist-subtab">
            
            {/* Added Task Side column */}
            <div className="lg:col-span-1">
              <form onSubmit={handleTaskSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-left space-y-4">
                <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wide flex items-center gap-1.5 mb-1">
                  <Plus className="w-4.5 h-4.5 text-indigo-400" />
                  Define milestone task
                </h4>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">TASK GOAL DESCRIPTION</label>
                  <input 
                    type="text"
                    placeholder="e.g. Solve Science laws of motion worksheet"
                    value={taskTitle}
                    onChange={e => setTaskTitle(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-550"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">COURSE DOMAIN CATEGORY</label>
                  <select 
                    value={taskSubId}
                    onChange={e => setTaskSubId(e.target.value)}
                    className="w-full bg-slate-955 bg-slate-950 border border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-slate-400 focus:outline-none"
                  >
                    <option value="">General / Freelance Task</option>
                    {subjects.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">DUE TARGET DATE</label>
                  <input 
                    type="date"
                    value={taskDue}
                    onChange={e => setTaskDue(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-855 px-2.5 py-1.5 text-xs text-slate-300 font-mono focus:outline-none"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 font-mono font-bold text-[10px] tracking-wider text-white rounded-lg transition-colors"
                >
                  SAVE GOAL TO CHANNELS
                </button>
              </form>
            </div>

            {/* Checklist items list */}
            <div className="lg:col-span-2 space-y-3 bg-slate-900 border border-slate-800 rounded-2xl p-5 text-left h-[420px] overflow-y-auto flex flex-col">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block border-b border-slate-800 pb-2 mb-2">ACTIVE MILESTONES TARGETS</span>
              
              <div className="space-y-2 flex-grow overflow-y-auto pr-0.5">
                {tasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center p-12 text-center h-full">
                    <Inbox className="w-10 h-10 text-slate-500 mb-2" />
                    <p className="text-xs text-slate-500 font-mono">My personal checklists is empty.</p>
                  </div>
                ) : (
                  tasks.map((task) => {
                    const subAttr = subjects.find(s => s.id === task.subjectId);
                    
                    return (
                      <div 
                        key={task.id} 
                        className={`p-3 bg-slate-950 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex justify-between items-center ${task.completed ? 'opacity-55' : ''}`}
                        id={`task-item-${task.id}`}
                      >
                        <div className="min-w-0 pr-3">
                          <div className="flex items-center space-x-2">
                            <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: subAttr?.color || '#64748b' }} />
                            <h4 className={`text-xs font-semibold text-white truncate ${task.completed ? 'line-through text-slate-500 font-normal' : ''}`}>{task.title}</h4>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 mt-1.5">
                            <span className="px-1.5 py-0.5 bg-slate-900 border border-slate-850 rounded text-[9px] font-mono text-slate-400">
                              ⏱ DUE: {task.dueDate}
                            </span>
                            <span className="px-1.5 py-0.5 bg-indigo-500/5 border border-indigo-505/10 rounded text-[9px] text-indigo-400 font-bold font-mono">
                              +{task.xpValue} XP
                            </span>
                          </div>
                        </div>

                        {/* Complete action */}
                        <div className="flex items-center space-x-1.5 shrink-0">
                          <button 
                            onClick={() => onToggleTask(task.id)}
                            className={`p-1 font-mono text-[9px] font-bold rounded-lg px-2 border transition-all ${task.completed ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'}`}
                          >
                            {task.completed ? "COMPLETED" : "MARK DONE"}
                          </button>
                          
                          <button 
                            onClick={() => onDeleteTask(task.id)}
                            className="text-slate-500 hover:text-rose-400 p-1"
                            title="Delete Milestone"
                          >
                            <Plus className="w-3.5 h-3.5 transform rotate-45" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        )}

        {/* Leitner Spaced repetition module */}
        {activeTab === 'spaced' && (
          <div className="space-y-5" id="spaced-subtab">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-bold text-white text-base tracking-tight">Leitner System Spaced Repetition Reminders</h3>
                <p className="text-xs text-slate-400 leading-relaxed font-mono">
                  Promote critical memory preservation: advance notes up levels 1-5 for intervals calculations.
                </p>
              </div>

              <button 
                onClick={() => setShowAddNote(!showAddNote)}
                className="p-1 px-3 bg-slate-900 hover:bg-slate-800 text-xs font-mono text-indigo-300 border border-slate-800 rounded-lg transition-colors flex items-center gap-1"
              >
                <Plus className="w-4.5 h-4.5" /> {showAddNote ? "CLOSE EDITOR" : "CREATE RECALL NOTE"}
              </button>
            </div>

            {/* Note adder slide down */}
            {showAddNote && (
              <form onSubmit={handleNoteSubmit} className="p-4 bg-slate-900 border border-slate-800 rounded-2xl max-w-xl mx-auto space-y-3.5 text-left">
                <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wide flex items-center gap-1.5">
                  <Award className="w-4.5 h-4.5 text-indigo-305 text-indigo-400" />
                  Define Active Recall card
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 mb-1">NOTE TITLE</label>
                    <input 
                      type="text"
                      placeholder="e.g. Electrophilic aromatic directors formulas"
                      value={noteTitle}
                      onChange={e => setNoteTitle(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 mb-1">CHOOSE COURSE CATEGORY</label>
                    <select 
                      value={noteSub}
                      onChange={e => setNoteSub(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-slate-400"
                    >
                      <option value="">General Prep</option>
                      {subjects.map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 mb-1">DETAILED ACTIVE RECALL INSIGHTS / ANSWERS</label>
                  <textarea 
                    rows={4}
                    placeholder="Enter key answers or summary details. Ask yourself a prompt question from memory first then use this content card to self-verify!"
                    value={noteContent}
                    onChange={e => setNoteContent(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-white h-24"
                    required
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-mono font-bold text-xs rounded-lg"
                >
                  SAVE CARD TO SYSTEM
                </button>
              </form>
            )}

            {/* In-System Active Notes Roster Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {revisionNotes.length === 0 ? (
                <div className="col-span-full text-center p-12 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col items-center justify-center">
                  <Inbox className="w-10 h-10 text-slate-600 mb-2" />
                  <p className="text-xs text-slate-500 font-mono">Recall decks are empty.</p>
                  <span className="text-[10px] text-slate-655 font-mono">Create notes cards to start physical scheduling cycles.</span>
                </div>
              ) : (
                revisionNotes.map((note) => {
                  const s = subjects.find(sub => sub.id === note.subjectId);
                  
                  return (
                    <div 
                      key={note.id} 
                      className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-left flex flex-col justify-between"
                      id={`spaced-note-${note.id}`}
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <span 
                            className="px-2 py-0.5 rounded font-mono text-[9px] font-bold uppercase shrink-0"
                            style={{ 
                              backgroundColor: s ? `${s.color}20` : '#47556920',
                              color: s ? s.color : '#94a3b8'
                            }}
                          >
                            {s ? s.name : "FREE STUDY"}
                          </span>
                          
                          {/* Box index banner */}
                          <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-mono text-[9px] rounded font-bold">
                            LEITNER BOX: {note.leitnerBox}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-white mt-3 leading-relaxed tracking-tight select-none">
                          {note.title}
                        </h4>

                        {/* Note card body (hidden answers, expandable visually or standard scrolling) */}
                        <details className="mt-3 bg-slate-955 bg-slate-950 border border-slate-850 hover:border-slate-800 transition-all rounded-lg p-2 font-mono text-[10px] text-slate-300">
                          <summary className="cursor-pointer text-indigo-300 font-bold select-none py-0.5 hover:text-indigo-400">
                            VIEW HIDDEN ANSWER (RECALL TEST)
                          </summary>
                          <p className="mt-2 text-slate-350 border-t border-slate-900 pt-1.5 italic whitespace-pre-wrap">{note.content}</p>
                        </details>
                      </div>

                      {/* Repetition controls block */}
                      <div className="mt-4 pt-3 border-t border-slate-800/60 flex flex-col gap-2">
                        <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                          <span>REVIEW: EVERY {Math.pow(2, note.leitnerBox)} DAYS</span>
                          <span className="text-purple-300 font-semibold uppercase">NEXT: {new Date(note.nextRevisionDate).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}</span>
                        </div>

                        <div className="grid grid-cols-2 gap-1.5 mt-1">
                          <button 
                            onClick={() => onReviewNote(note.id, false)}
                            className="py-1 text-[10px] font-mono text-rose-400 hover:text-white hover:bg-rose-500/10 border border-rose-500/10 hover:border-rose-500/30 rounded-lg transition-all"
                          >
                            ❌ FAILED RECALL
                          </button>
                          <button 
                            onClick={() => onReviewNote(note.id, true)}
                            className="py-1 text-[10px] font-mono text-emerald-400 hover:text-white hover:bg-emerald-500/10 border border-emerald-500/10 hover:border-emerald-500/30 rounded-lg transition-all flex items-center justify-center gap-0.5"
                          >
                            ⭐ SUCCESS RECALL
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Marketplace templates monetized simulation */}
        {activeTab === 'marketplace' && (
          <div className="space-y-4 text-left" id="marketplace-subtab">
            <div className="bg-gradient-to-br from-indigo-950/20 via-purple-950/10 to-transparent border border-indigo-500/15 p-4 rounded-xl flex items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-indigo-300 font-mono uppercase tracking-wider flex items-center gap-1">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  TEMPLATES MARKETPLACE (Freemium Model)
                </h4>
                <p className="text-xs text-slate-350 max-w-lg leading-relaxed">
                  Avoid routing manual configurations! Trade your hard-earned focus **Study Coins** to unlock professional curriculums mapped directly into countdowns. Or unlock absolute Premium structures via premium balances.
                </p>
              </div>

              {/* Coins tally widget */}
              <div className="bg-slate-900 border border-slate-800 p-2.5 px-4 rounded-xl flex items-center space-x-2.5 shrink-0">
                <Coins className="w-5 h-5 text-amber-500" />
                <span className="text-sm font-black font-mono text-white select-none">{coins} Coins</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-3">
              {templates.map((temp) => (
                <div 
                  key={temp.id} 
                  className={`bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col justify-between transition-all relative overflow-hidden ${temp.unlocked ? 'border-indigo-500/20 bg-indigo-950/5' : ''}`}
                  id={`temp-marker-${temp.id}`}
                >
                  {/* Category banner */}
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-mono text-purple-400 font-bold uppercase px-2 py-0.5 bg-purple-500/10 border border-purple-505/20 rounded">
                        {temp.category}
                      </span>
                      
                      {temp.unlocked ? (
                        <span className="text-[9px] font-mono text-emerald-400 font-semibold flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          <Unlock className="w-3 h-3" /> UNLOCKED
                        </span>
                      ) : (
                        <span className="text-[9px] font-mono text-amber-400 font-semibold flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 animate-pulse">
                          <Lock className="w-3 h-3" /> PREMIUM
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-extrabold text-white leading-snug tracking-tight">{temp.title}</h4>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed font-sans">{temp.description}</p>

                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {temp.subjects.map((sub, idx) => (
                        <span key={idx} className="px-1.5 py-0.5 bg-slate-950 border border-slate-850 rounded text-[9px] font-mono text-slate-500">
                          {sub}
                        </span>
                      ))}
                      <span className="px-1.5 py-0.5 bg-slate-950 border border-slate-850 rounded text-[9px] font-mono text-slate-550">
                        {temp.difficulty}
                      </span>
                      <span className="px-1.5 py-0.5 bg-slate-950 border border-slate-850 rounded text-[9px] font-mono text-slate-550">
                        {temp.durationWeeks} Weeks
                      </span>
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="mt-6 pt-4 border-t border-slate-800/60">
                    {temp.unlocked ? (
                      <button 
                        onClick={() => {
                          onEarnXP(50);
                          alert(`Imported ${temp.title} parameters into active workspace tracker successfully!`);
                        }}
                        className="w-full py-2 bg-indigo-500/10 text-indigo-305 text-indigo-400 hover:bg-indigo-500/20 border border-indigo-505/20 text-xs font-mono font-bold tracking-wide rounded-xl transition-all flex items-center justify-center gap-1"
                      >
                        <Sparkles className="w-4 h-4 text-indigo-400" /> IMPORT TO STUDY ENGINE
                      </button>
                    ) : (
                      <button 
                        onClick={() => buyTemplate(temp.id, temp.priceCoins || 0)}
                        className="w-full py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-slate-950 text-xs font-mono font-black rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-lg"
                      >
                        <Coins className="w-4.5 h-4.5 text-slate-950 animate-bounce" />
                        UNLOCK WITH {temp.priceCoins} COINS
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
