/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  BrainCircuit, 
  Terminal, 
  Volume2, 
  VolumeX, 
  Clock, 
  GraduationCap,
  MessageSquare,
  Bookmark,
  Check
} from 'lucide-react';
import { ChatMessage, Subject } from '../types';

interface AiTutorProps {
  userName: string;
  subjects: Subject[];
  onEarnXP: (xp: number) => void;
}

export default function AiTutor({
  userName,
  subjects,
  onEarnXP
}: AiTutorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-tutor-msg",
      sender: 'ai',
      text: `Hello ${userName}! I am **MindSpark AI**, your personal study coach and academic doubts solver. 

I leverage the **Feynman Technique** to deconstruct difficult academic targets into intuitive concepts, concluding each summary with active recall self-checks.

Select a specific course subject category context below, type out your doubt or code snippet, and let's master it together!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [selectedSubject, setSelectedSubject] = useState<string>('General Study Prep');
  const [isAnswering, setIsAnswering] = useState(false);
  const [tutorBookmarks, setTutorBookmarks] = useState<string[]>([]);
  
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isAnswering]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isAnswering) return;

    const userMsgText = inputText.trim();
    setInputText('');

    // Append user message
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      text: userMsgText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsAnswering(true);

    try {
      const res = await fetch("/api/study-planner/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messages.concat(userMsg),
          userMessage: userMsgText,
          subjectContext: selectedSubject
        })
      });

      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, {
          id: `msg-${Date.now()}-ai`,
          sender: 'ai',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);

        onEarnXP(25); // Gain XP for active learning doubt solve
      } else {
        throw new Error(data.error || "General responder error.");
      }
    } catch (err: any) {
      setMessages(prev => [...prev, {
        id: `msg-${Date.now()}-err`,
        sender: 'ai',
        text: `Oh dear, it seems like my cognitive pipeline is running hot: **${err.message || 'Network delay error.'}** Let's try submitting that question again!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsAnswering(false);
    }
  };

  const toggleBookmarkMessage = (text: string) => {
    if (tutorBookmarks.includes(text)) {
      setTutorBookmarks(prev => prev.filter(b => b !== text));
    } else {
      setTutorBookmarks(prev => [...prev, text]);
      onEarnXP(5);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="ai-tutor-solving-station">
      
      {/* Left Column: Context Setup & saved cheat sheets bookmarks */}
      <div className="lg:col-span-1 space-y-4">
        
        {/* Course subjects scope chooser */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-left space-y-3">
          <h3 className="font-bold text-white tracking-tight text-sm flex items-center gap-2">
            <BrainCircuit className="w-4.5 h-4.5 text-purple-400" />
            Study Context Area
          </h3>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Configure the specific subject channel to auto-align my tutoring perspective.
          </p>

          <div className="space-y-1.5 pt-2">
            <button 
              onClick={() => setSelectedSubject('General Study Prep')}
              className={`w-full text-left px-3 py-2 text-xs font-mono rounded-lg border transition-all ${selectedSubject === 'General Study Prep' ? 'bg-purple-500/10 border-purple-500 text-white' : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'}`}
            >
              🎓 Standard General Prep
            </button>

            {subjects.map(sub => (
              <button 
                key={sub.id}
                onClick={() => setSelectedSubject(sub.name)}
                className={`w-full text-left px-3 py-2 text-xs font-mono rounded-lg border transition-all flex items-center justify-between ${selectedSubject === sub.name ? 'bg-purple-500/10 border-purple-500 text-white' : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'}`}
              >
                <span className="truncate">{sub.name}</span>
                <span className="w-2 h-2 rounded-full shrink-0 ml-1.5" style={{ backgroundColor: sub.color }} />
              </button>
            ))}
          </div>
        </div>

        {/* Saved Revision bookmark cards block */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 text-left space-y-3 max-h-[340px] flex flex-col">
          <h3 className="font-bold text-white tracking-tight text-sm flex items-center gap-2 shrink-0">
            <Bookmark className="w-4.5 h-4.5 text-indigo-400" />
            AI Revision Chest ({tutorBookmarks.length})
          </h3>
          <p className="text-xs text-slate-400 font-mono leading-relaxed shrink-0">
            Items saved from tutor results for review later under recall drills.
          </p>

          <div className="flex-1 overflow-y-auto space-y-2 pr-0.5 mt-2">
            {tutorBookmarks.length === 0 ? (
              <span className="text-[10px] text-slate-500 font-mono italic block text-center p-4">No cards bookmarked yet.</span>
            ) : (
              tutorBookmarks.map((b, i) => (
                <div key={i} className="p-2.5 bg-slate-950 border border-slate-850 rounded-xl hover:border-slate-800 relative group transition-all">
                  <p className="text-[11px] font-mono text-slate-300 line-clamp-3 leading-relaxed">{b}</p>
                  <button 
                    onClick={() => setTutorBookmarks(prev => prev.filter(x => x !== b))}
                    className="text-[9px] font-mono text-rose-400 mt-1.5 block hover:underline"
                  >
                    Remove Card
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Right Area: Immersive high-fidelty Chat Terminal */}
      <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col h-[520px]" id="tutor-chat-terminal">
        
        {/* Channel Status Header */}
        <div className="flex justify-between items-center bg-slate-950/40 p-3 rounded-2xl border border-slate-850/60 mb-4 shrink-0">
          <div className="flex items-center space-x-2.5 text-xs text-slate-400 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>ACTIVE CORE CONTEXT:</span>
            <span className="text-white font-bold">{selectedSubject.toUpperCase()}</span>
          </div>

          <div className="text-[11px] text-slate-500 font-mono">
            Powered by MindSpark Tutor Agent
          </div>
        </div>

        {/* Message Thread container */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 scrollbar-thin scrollbar-thumb-slate-800">
          {messages.map((message) => {
            const isMe = message.sender === 'user';

            return (
              <div 
                key={message.id} 
                className={`flex gap-3 items-start max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
              >
                {/* Visual Avatar */}
                <div className={`w-8 h-8 rounded-xl shrink-0 flex items-center justify-center ${isMe ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-505/20' : 'bg-purple-500/10 text-purple-400 border border-purple-505/20'}`}>
                  {isMe ? <GraduationCap className="w-4.5 h-4.5" /> : <BrainCircuit className="w-4.5 h-4.5" />}
                </div>

                <div className="space-y-1">
                  <div className={`flex items-center space-x-2 text-[10px] font-mono text-slate-500 ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <span className="font-bold text-slate-400">{isMe ? "You" : "MindSpark AI"}</span>
                    <span>•</span>
                    <span>{message.timestamp}</span>
                  </div>

                  <div 
                    className={`p-3.5 rounded-2xl text-xs leading-relaxed tracking-wide font-sans ${isMe ? 'bg-indigo-500 text-white rounded-tr-none' : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none whitespace-pre-wrap'}`}
                  >
                    {message.text}

                    {/* Quick Bookmark helper for Model Answers */}
                    {!isMe && (
                      <button 
                        onClick={() => toggleBookmarkMessage(message.text)}
                        className={`mt-3 py-1 px-2.5 bg-slate-900 hover:bg-slate-850 border rounded-lg text-[9px] font-mono tracking-wider text-purple-300 flex items-center gap-1 transition-all ${tutorBookmarks.includes(message.text) ? 'border-purple-500 text-purple-400' : 'border-slate-800 text-slate-400'}`}
                      >
                        <Bookmark className="w-3 h-3" />
                        {tutorBookmarks.includes(message.text) ? "BOOKMARKED" : "BOOKMARK REVISION CARD"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Model Thinking indicator */}
          {isAnswering && (
            <div className="flex gap-3 items-start mr-auto max-w-[85%]">
              <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-505/20 text-purple-400 flex items-center justify-center">
                <BrainCircuit className="w-4.5 h-4.5 animate-spin" />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-500">Deconstructing doubt into basic elements...</span>
                <div className="p-3 bg-slate-950 border border-slate-800 rounded-2xl rounded-tl-none flex items-center space-x-1.5 py-3 w-32">
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce" />
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Text Form */}
        <form onSubmit={handleSendMessage} className="flex gap-2 bg-slate-950 p-2 border border-slate-850 rounded-2xl shrink-0">
          <input 
            type="text"
            placeholder={isAnswering ? "Waiting for AI..." : "Enter textbook query e.g. 'Explain EAS electrophilic aromatic compounds step-by-step'..."}
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            disabled={isAnswering}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-550 focus:outline-none focus:border-purple-500 disabled:opacity-50"
            required
          />
          <button 
            type="submit"
            disabled={isAnswering || !inputText.trim()}
            className="p-3 bg-gradient-to-r from-purple-500 to-indigo-500 hover:from-purple-600 hover:to-indigo-600 font-bold font-mono text-xs text-white rounded-xl disabled:opacity-40 transition-all flex items-center justify-center shrink-0"
          >
            <Send className="w-4.5 h-4.5 fill-white" />
          </button>
        </form>

      </div>

    </div>
  );
}
