/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  Plus, 
  Sparkles, 
  CheckCircle2, 
  Trash2, 
  Send, 
  Link, 
  FileText, 
  ShieldAlert, 
  Copy, 
  UserPlus, 
  Lock, 
  Unlock, 
  ChevronRight, 
  MessageSquare, 
  ListTodo, 
  FolderOpen, 
  Settings,
  X,
  Volume2
} from 'lucide-react';
import { StudyGroup, GroupMessage, GroupTask, GroupResource } from '../types';

interface StudyGroupsProps {
  userName: string;
  onEarnXP: (xp: number) => void;
}

export default function StudyGroups({
  userName,
  onEarnXP
}: StudyGroupsProps) {
  // Navigation inside groups
  const [activeGroup, setActiveGroup] = useState<StudyGroup | null>(null);
  const [groupList, setGroupList] = useState<StudyGroup[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'chat' | 'tasks' | 'resources' | 'settings'>('chat');

  // Input states
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [newGroupSubject, setNewGroupSubject] = useState('');
  const [newGroupPrivate, setNewGroupPrivate] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [chatMessageText, setChatMessageText] = useState('');

  // Task creators
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskAssigned, setNewTaskAssigned] = useState('');
  const [newTaskDue, setNewTaskDue] = useState('');

  // Resource creators
  const [newResTitle, setNewResTitle] = useState('');
  const [newResType, setNewResType] = useState<'note' | 'link'>('note');
  const [newResContent, setNewResContent] = useState('');

  // UI state overlays
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [messageToast, setMessageToast] = useState<string | null>(null);
  const [simulatedInvitesActive, setSimulatedInvitesActive] = useState(false);

  // WebSocket Ref
  const wsRef = useRef<WebSocket | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Simulated peer helper (Product specs mandate simulated/managed cohort tests safely)
  const peerNames = ["Ria Science", "Alex Math", "Devin Chem", "Elena AI"];

  // Fetch group lists
  const refreshGroupsList = async () => {
    try {
      const res = await fetch("/api/study-planner/groups");
      const data = await res.json();
      if (data.success) {
        setGroupList(data.groups);
        // Sync active group if any
        if (activeGroup) {
          const matched = data.groups.find((g: any) => g.id === activeGroup.id);
          if (matched) setActiveGroup(matched);
        }
      }
    } catch (e) {
      console.warn("REST fallback fetch of groups failed. Retrying.", e);
    }
  };

  // Connect WebSockets
  useEffect(() => {
    refreshGroupsList();

    // Setup active WebSocket channel
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socketHost = window.location.host;
    const wsUrl = `${protocol}//${socketHost}/ws`;

    const connectWS = () => {
      try {
        const socket = new WebSocket(wsUrl);
        wsRef.current = socket;

        socket.onopen = () => {
          console.log("WebSocket linked smoothly into real-time backend.");
          // If activeGroup is currently loaded, let's auto-join the sync room
          if (activeGroup) {
            socket.send(JSON.stringify({
              type: "join_room",
              payload: { groupId: activeGroup.id, userName }
            }));
          }
        };

        socket.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === "group_sync") {
              setActiveGroup(data.group);
              // Also update in list
              setGroupList(prevList => prevList.map(g => g.id === data.group.id ? data.group : g));
            } else if (data.type === "discovery_sync") {
              setGroupList(data.groups);
              if (activeGroup) {
                const refreshed = data.groups.find((g: any) => g.id === activeGroup.id);
                if (refreshed) setActiveGroup(refreshed);
              }
            }
          } catch (r) {
            console.error("Failed parsing message payloard:", r);
          }
        };

        socket.onerror = (e) => {
          console.warn("WebSocket channel error:", e);
        };

        socket.onclose = () => {
          console.log("Websocket severed. Attempting reconnect in 4 seconds.");
          setTimeout(connectWS, 4000);
        };
      } catch (err) {
        console.error("Socket error on initialization:", err);
      }
    };

    connectWS();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // Sync rooms on actual click selection
  useEffect(() => {
    if (activeGroup && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({
        type: "join_room",
        payload: { groupId: activeGroup.id, userName }
      }));
    }
    scrollToBottom();
  }, [activeGroup?.id]);

  // Always scroll chat to bottom when messages list updates
  useEffect(() => {
    scrollToBottom();
  }, [activeGroup?.messages?.length]);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (chatBottomRef.current) {
        chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const showToast = (msg: string) => {
    setMessageToast(msg);
    setTimeout(() => setMessageToast(null), 3000);
  };

  const handleCreateGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    try {
      const res = await fetch("/api/study-planner/groups/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newGroupName.trim(),
          description: newGroupDesc.trim(),
          subject: newGroupSubject.trim(),
          isPrivate: newGroupPrivate,
          creatorName: userName
        })
      });

      const data = await res.json();
      if (data.success) {
        setGroupList(prev => [...prev, data.group]);
        setActiveGroup(data.group);
        setIsCreatingGroup(false);
        // Reset Inputs
        setNewGroupName('');
        setNewGroupDesc('');
        setNewGroupSubject('');
        setNewGroupPrivate(false);
        onEarnXP(50); // Bonus XP for creating a collaborative workspace
        showToast("Study Group successfully hosted!");
      }
    } catch (err) {
      console.error("Group creation fail:", err);
    }
  };

  const handleJoinByCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;

    try {
      const res = await fetch("/api/study-planner/groups/join-by-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          joinCode: joinCodeInput.trim().toUpperCase(),
          userName
        })
      });

      const data = await res.json();
      if (data.success) {
        setActiveGroup(data.group);
        setJoinCodeInput('');
        onEarnXP(30); // XP for joining collective forces
        showToast(`Entered ${data.group.name}!`);
      } else {
        showToast(data.error || "Could not find matching registration code.");
      }
    } catch (err) {
      showToast("Verification failed. Try again.");
    }
  };

  // Broadcast handlers via unified WebSockets
  const sendSocketMessage = (type: string, payload: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type, payload }));
    } else {
      // Fallback update warning
      showToast("Connection fluctuating. Direct sync pending.");
    }
  };

  const handlePostChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessageText.trim() || !activeGroup) return;

    sendSocketMessage("chat", {
      groupId: activeGroup.id,
      text: chatMessageText.trim(),
      senderName: userName
    });

    setChatMessageText('');
    onEarnXP(5); // Active communication ticks
  };

  const handleAddCollaborativeTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !activeGroup) return;

    sendSocketMessage("add_task", {
      groupId: activeGroup.id,
      title: newTaskTitle.trim(),
      assignedToName: newTaskAssigned.trim() || undefined,
      dueDate: newTaskDue || undefined
    });

    setNewTaskTitle('');
    setNewTaskAssigned('');
    setNewTaskDue('');
    onEarnXP(10);
    showToast("Task posted to boards!");
  };

  const handleToggleCollaborativeTask = (taskId: string) => {
    if (!activeGroup) return;

    sendSocketMessage("toggle_task", {
      groupId: activeGroup.id,
      taskId
    });
    onEarnXP(15);
  };

  const handlePostResource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newResTitle.trim() || !newResContent.trim() || !activeGroup) return;

    sendSocketMessage("share_resource", {
      groupId: activeGroup.id,
      title: newResTitle.trim(),
      resType: newResType,
      content: newResContent.trim(),
      sharedByName: userName
    });

    setNewResTitle('');
    setNewResContent('');
    onEarnXP(20);
    showToast("Resource shared to materials channel.");
  };

  const handleSaveSettings = () => {
    if (!activeGroup) return;
    sendSocketMessage("update_settings", {
      groupId: activeGroup.id,
      description: activeGroup.description,
      isPrivate: activeGroup.isPrivate
    });
    showToast("Settings updated!");
  };

  // Simulated peer behavior - for the single user to experience real-time sync in mock demo cases
  const triggerSimulatedPartnerAction = () => {
    if (!activeGroup) return;
    const randomName = peerNames[Math.floor(Math.random() * peerNames.length)];

    // Send mock helper join / message / or add task
    const mockActions = [
      () => {
        sendSocketMessage("chat", {
          groupId: activeGroup.id,
          text: `Hey peers! I just formulated cards on this topic. Let's study tonight!`,
          senderName: randomName
        });
      },
      () => {
        sendSocketMessage("add_task", {
          groupId: activeGroup.id,
          title: `Flashcard active recall testing (${activeGroup.subject})`,
          assignedToName: randomName,
          dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
        });
      },
      () => {
        sendSocketMessage("chat", {
          groupId: activeGroup.id,
          text: `Can someone explain this weak topic details? I am struggling on formulas.`,
          senderName: randomName
        });
      }
    ];

    const chosenAction = mockActions[Math.floor(Math.random() * mockActions.length)];
    chosenAction();
    showToast(`${randomName} completed a real-time event!`);
  };

  // Administrative actions
  const handleKickMember = (member: string) => {
    if (!activeGroup) return;
    sendSocketMessage("kick_member", {
      groupId: activeGroup.id,
      memberName: member
    });
    showToast(`${member} kick broadcast submitted.`);
  };

  return (
    <div className="space-y-6" id="study-groups-view">
      
      {/* Toast Alert Banner */}
      {messageToast && (
        <div className="fixed top-4 right-4 bg-slate-900 border border-indigo-505/20 px-4 py-2 text-xs font-mono text-indigo-300 rounded-xl shadow-2xl z-50 animate-bounce">
          {messageToast}
        </div>
      )}

      {/* Main Multi-user Area Router */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Left Column: Group directory / Inviter */}
        <div className="lg:col-span-1 space-y-4" id="groups-sidebar-panel">
          
          {/* Quick Stats overview panel */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5" id="groups-creation-hub">
            <h3 className="font-bold text-white tracking-tight text-sm flex items-center gap-2 mb-3">
              <Users className="w-5 h-5 text-indigo-400" />
              Cohorts Directory
            </h3>
            
            <button 
              onClick={() => setIsCreatingGroup(true)}
              className="w-full py-2 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white font-mono font-bold text-xs rounded-xl tracking-wider transition-all flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> HOST NEW GROUP
            </button>

            {/* Join Code input form */}
            <form onSubmit={handleJoinByCodeSubmit} className="mt-3 pt-3 border-t border-slate-800/60 flex items-center space-x-1.5">
              <input 
                type="text"
                placeholder="ENTER JOIN CODE"
                value={joinCodeInput}
                onChange={e => setJoinCodeInput(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 px-2.5 py-1.5 text-xs text-center text-indigo-200 rounded-lg focus:outline-none focus:border-indigo-500 font-mono tracking-widest uppercase"
                required
              />
              <button 
                type="submit"
                className="p-1.5 bg-slate-800 border border-slate-700 rounded-lg hover:bg-slate-705 text-indigo-300 font-mono text-xs transition-colors shrink-0"
              >
                JOIN
              </button>
            </form>
          </div>

          {/* Connected Rooms lists */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col max-h-[420px]" id="my-study-rooms">
            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-2 px-1">ACTIVE CHANNELS</span>
            
            <div className="space-y-2 overflow-y-auto flex-1 pr-0.5">
              {groupList.length === 0 ? (
                <div className="p-4 text-center">
                  <span className="text-[10px] text-slate-500 font-mono italic">No channels listed yet. Click host above.</span>
                </div>
              ) : (
                groupList.map(group => {
                  const isActive = activeGroup?.id === group.id;

                  return (
                    <button
                      key={group.id}
                      onClick={() => setActiveGroup(group)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center justify-between ${isActive ? 'bg-indigo-500/10 border-indigo-500 text-white shadow-md' : 'bg-slate-950 border-slate-850/80 text-slate-300 hover:border-slate-800'}`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-1.5">
                          {group.isPrivate ? (
                            <Lock className="w-3 h-3 text-amber-500 shrink-0" />
                          ) : (
                            <Unlock className="w-3 h-3 text-emerald-400 shrink-0" />
                          )}
                          <h4 className="font-semibold text-xs truncate">{group.name}</h4>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-1 font-mono truncate">{group.subject}</p>
                      </div>
                      
                      <div className="shrink-0 text-right font-mono flex items-center gap-1 text-[10px] text-purple-300">
                        <Users className="w-3 h-3 text-slate-500" />
                        <span>{group.members.length}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

        </div>

        {/* Right Area: Inside Active study workspace pane */}
        <div className="lg:col-span-3 min-h-[500px] flex flex-col" id="cohort-workspace-main">
          {activeGroup ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl flex-1 flex flex-col overflow-hidden" id="active-cohort-view">
              
              {/* Header block with metadata, invite code, invite button */}
              <div className="p-4 bg-slate-950 border-b border-slate-850 flex flex-col md:flex-row md:items-center md:justify-between gap-4" id="active-group-header">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded font-mono text-[9px] uppercase font-bold tracking-wider">
                      {activeGroup.subject}
                    </span>
                    <h2 className="text-base font-extrabold text-white tracking-tight">{activeGroup.name}</h2>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5 font-sans leading-relaxed">{activeGroup.description}</p>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  {/* Join Link wrapper */}
                  <div className="bg-slate-900 px-3 py-1.5 border border-slate-800 rounded-xl flex items-center space-x-2 font-mono">
                    <span className="text-[10px] text-slate-500">CODE:</span>
                    <span className="text-xs font-bold text-indigo-300 tracking-wider font-mono">{activeGroup.joinCode}</span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(activeGroup.joinCode);
                        showToast("Join code copied to clipboard!");
                      }}
                      className="text-slate-500 hover:text-indigo-300 p-0.5 transition-colors"
                      title="Copy Join Code"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Simulated member ping trigger (demostrates full WebSocket instant chat triggers nicely) */}
                  <button 
                    onClick={triggerSimulatedPartnerAction}
                    className="p-1.5 px-3 bg-purple-500/10 border border-purple-500/30 hover:bg-purple-500/20 text-purple-300 font-mono text-[11px] font-bold rounded-xl flex items-center gap-1.5 transition-all"
                    title="Simulate peer activity to check full syncreceive flows"
                  >
                    <UserPlus className="w-4 h-4 animate-pulse text-purple-400" />
                    SIMULATE PEER ACT
                  </button>
                </div>
              </div>

              {/* In-Group Sub tabs (Chat, Collaborative Milestones, shared index, settings) */}
              <div className="flex bg-slate-950/80 px-2 border-b border-slate-850/60" id="in-group-tabs">
                {[
                  { id: 'chat', label: 'Group Discussion', icon: MessageSquare },
                  { id: 'tasks', label: 'Co-op Task Board', icon: ListTodo },
                  { id: 'resources', label: 'Study Material Chest', icon: FolderOpen },
                  { id: 'settings', label: 'Controls & Privacy', icon: Settings }
                ].map(tab => {
                  const Icon = tab.icon;
                  const isCur = activeSubTab === tab.id;

                  return (
                    <button 
                      key={tab.id}
                      onClick={() => setActiveSubTab(tab.id as any)}
                      className={`flex items-center space-x-1.5 px-4 py-2.5 text-xs font-medium font-mono border-b-2 transition-all ${isCur ? 'border-indigo-500 text-indigo-300 bg-indigo-500/5' : 'border-transparent text-slate-400 hover:text-slate-200'}`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Workspace dynamic pane loader */}
              <div className="flex-1 overflow-y-auto p-5" id="active-cohort-subtab-content">
                
                {activeSubTab === 'chat' && (
                  <div className="h-[360px] flex flex-col justify-between" id="subtab-chat">
                    {/* Chat Bubble Flow scroll pane */}
                    <div className="flex-1 overflow-y-auto space-y-3.5 pr-1 mb-4 scrollbar-thin scrollbar-thumb-slate-805">
                      {activeGroup.messages.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-center">
                          <MessageSquare className="w-8 h-8 text-slate-600 mb-1.5" />
                          <p className="text-xs text-slate-500 font-mono">End of conversational stream.</p>
                          <span className="text-[10px] text-slate-650 font-mono block">Type below to engage active recall checks.</span>
                        </div>
                      ) : (
                        activeGroup.messages.map((msg) => {
                          const isSystem = msg.senderName === 'System';
                          const isMe = msg.senderName === userName;

                          if (isSystem) {
                            return (
                              <div key={msg.id} className="flex justify-center p-1">
                                <span className="px-3 py-1 bg-slate-950 border border-slate-850/80 rounded-xl text-[10px] font-mono text-purple-400/90 text-center uppercase tracking-wide">
                                  {msg.text}
                                </span>
                              </div>
                            );
                          }

                          return (
                            <div 
                              key={msg.id} 
                              className={`flex flex-col max-w-[80%] ${isMe ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                            >
                              <div className="flex items-center space-x-1.5 mb-1 bg-slate-950/15">
                                <span className="text-[10px] font-bold font-mono text-slate-300">{msg.senderName}</span>
                                <span className="text-[9px] font-mono text-slate-500">
                                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>

                              <div 
                                className={`p-3 rounded-2xl text-xs font-sans leading-relaxed tracking-wide shadow-md ${isMe ? 'bg-indigo-500 text-white rounded-tr-none' : 'bg-slate-950 border border-slate-800 text-slate-200 rounded-tl-none'}`}
                              >
                                {msg.text}
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={chatBottomRef} />
                    </div>

                    {/* Chat submit row */}
                    <form onSubmit={handlePostChatMessage} className="flex gap-2 bg-slate-950 p-2 border border-slate-850/80 rounded-xl">
                      <input 
                        type="text"
                        placeholder={`Message ${activeGroup.name}...`}
                        value={chatMessageText}
                        onChange={e => setChatMessageText(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                        required
                      />
                      <button 
                        type="submit"
                        className="p-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg transition-colors flex items-center justify-center shrink-0"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                )}

                {activeSubTab === 'tasks' && (
                  <div className="space-y-5" id="subtab-tasks">
                    {/* Multi-user Task Creator Form */}
                    <form onSubmit={handleAddCollaborativeTask} className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
                      <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wide flex items-center gap-1">
                        <ListTodo className="w-4 h-4 text-indigo-400" />
                        Host Collaborative Goal
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="md:col-span-1.5">
                          <label className="block text-[10px] font-mono text-slate-400 mb-1">TASK TITLE / TARGET GOAL</label>
                          <input 
                            type="text"
                            placeholder="e.g. Draw out functional groupings notes"
                            value={newTaskTitle}
                            onChange={e => setNewTaskTitle(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white uppercase font-mono focus:outline-none"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 mb-1">ASSIGNED MEMBER</label>
                          <input 
                            type="text"
                            placeholder="e.g. Ria Science"
                            value={newTaskAssigned}
                            onChange={e => setNewTaskAssigned(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white font-mono focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 mb-1">DUE DATE</label>
                          <input 
                            type="date"
                            value={newTaskDue}
                            onChange={e => setNewTaskDue(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 font-mono focus:outline-none"
                          />
                        </div>
                      </div>

                      <button 
                        type="submit"
                        className="w-full py-1.5 bg-indigo-500 hover:bg-indigo-600 font-bold font-mono text-[10px] text-white rounded-lg transition-colors"
                      >
                        ADD SHARED TASK
                      </button>
                    </form>

                    {/* Shared Tasks Checklist */}
                    <div className="space-y-2">
                      <span className="text-[10px] font-mono text-slate-500 uppercase block tracking-wider px-1">COORDINATION CHECKLIST</span>
                      
                      {activeGroup.tasks.length === 0 ? (
                        <div className="text-center p-6 bg-slate-950 border border-slate-850/80 rounded-xl">
                          <CheckCircle2 className="w-8 h-8 text-slate-600 mx-auto mb-1.5" />
                          <p className="text-xs text-slate-500 font-mono">No tasks listed yet.</p>
                        </div>
                      ) : (
                        activeGroup.tasks.map((task) => (
                          <div 
                            key={task.id}
                            className={`p-3 bg-slate-950 rounded-xl border border-slate-850 hover:border-slate-800 transition-all flex items-center justify-between ${task.completed ? 'opacity-65' : ''}`}
                            id={`collab-task-item-${task.id}`}
                          >
                            <div className="flex items-center space-x-3 min-w-0 pr-3">
                              <button 
                                onClick={() => handleToggleCollaborativeTask(task.id)}
                                className={`p-0.5 rounded border transition-colors ${task.completed ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'border-slate-700 text-transparent hover:border-indigo-400'}`}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              
                              <div className="min-w-0">
                                <h5 className={`text-xs font-semibold text-white ${task.completed ? 'line-through text-slate-500 font-normal' : ''}`}>
                                  {task.title}
                                </h5>
                                <div className="flex flex-wrap gap-2 mt-1">
                                  {task.assignedToName && (
                                    <span className="text-[9px] font-mono text-indigo-400 bg-indigo-500/5 px-1.5 py-0.5 rounded border border-indigo-505/10">
                                      👤 {task.assignedToName}
                                    </span>
                                  )}
                                  {task.dueDate && (
                                    <span className="text-[9px] font-mono text-amber-500 bg-amber-500/5 px-1.5 py-0.5 rounded border border-amber-505/10">
                                      ⏱ DUE: {task.dueDate}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <span className={`text-[10px] font-mono font-bold uppercase ${task.completed ? 'text-emerald-400' : 'text-slate-500'}`}>
                              {task.completed ? "COMPLETED" : "ACTIVE"}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}

                {activeSubTab === 'resources' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-5" id="subtab-resources">
                    
                    {/* Left form part */}
                    <div className="lg:col-span-1 space-y-4">
                      <form onSubmit={handlePostResource} className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3 flex flex-col h-full">
                        <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wide flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-indigo-400" />
                          Publish Study Asset
                        </h4>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 mb-1">DOC TITLE</label>
                          <input 
                            type="text"
                            placeholder="e.g. Oxidation Pathways Note"
                            value={newResTitle}
                            onChange={e => setNewResTitle(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 mb-1">ASSET CLASSIFICATION</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button 
                              type="button"
                              onClick={() => setNewResType('note')}
                              className={`py-1.5 font-mono text-xs text-center border rounded-lg ${newResType === 'note' ? 'bg-indigo-500/10 border-indigo-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'}`}
                            >
                              Text Note
                            </button>
                            <button 
                              type="button"
                              onClick={() => setNewResType('link')}
                              className={`py-1.5 font-mono text-xs text-center border rounded-lg ${newResType === 'link' ? 'bg-indigo-500/10 border-indigo-500 text-white' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'}`}
                            >
                              Web Link
                            </button>
                          </div>
                        </div>

                        <div className="flex-1">
                          <label className="block text-[10px] font-mono text-slate-400 mb-1">CONTENT / LINK URL</label>
                          <textarea 
                            rows={3}
                            placeholder={newResType === 'note' ? 'Add quick textbook formulas, study notes summaries, or revision hacks.' : 'https://example-resource-link.com'}
                            value={newResContent}
                            onChange={e => setNewResContent(e.target.value)}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none h-24"
                            required
                          />
                        </div>

                        <button 
                          type="submit"
                          className="w-full py-1.5 bg-indigo-500 hover:bg-indigo-600 font-bold font-mono text-[10px] text-white rounded-lg transition-colors"
                        >
                          PUBLISH TO CHEST
                        </button>
                      </form>
                    </div>

                    {/* Shared assets vault */}
                    <div className="lg:col-span-2 space-y-3">
                      <span className="text-[10px] font-mono text-slate-500 uppercase block tracking-wider px-1">COHORT MATERIALS CHEST</span>
                      
                      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-0.5">
                        {activeGroup.resources.length === 0 ? (
                          <div className="text-center p-8 bg-slate-950 border border-slate-850/80 rounded-xl">
                            <FolderOpen className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                            <p className="text-xs text-slate-500 font-mono">Vault is currently empty.</p>
                            <span className="text-[10px] text-slate-650 font-mono block mt-0.5">Share notes or helpful references to start index mapping!</span>
                          </div>
                        ) : (
                          activeGroup.resources.map((res) => (
                            <div 
                              key={res.id}
                              className="p-3 bg-slate-950 border border-slate-850 rounded-xl hover:border-slate-800 transition-all space-y-2"
                              id={`material-asset-${res.id}`}
                            >
                              <div className="flex justify-between items-center">
                                <h5 className="text-xs font-bold text-white flex items-center space-x-1.5">
                                  {res.type === 'note' ? (
                                    <FileText className="w-3.5 h-3.5 text-indigo-400" />
                                  ) : (
                                    <Link className="w-3.5 h-3.5 text-sky-400" />
                                  )}
                                  <span>{res.title}</span>
                                </h5>
                                <span className="text-[9px] font-mono text-slate-550">
                                  SHARED BY: {res.sharedByName}
                                </span>
                              </div>

                              <div className="bg-slate-900 border border-slate-800 px-3 py-2 rounded-lg text-xs font-mono text-slate-300">
                                {res.type === 'link' ? (
                                  <a 
                                    href={res.content.startsWith('http') ? res.content : `https://${res.content}`}
                                    className="text-sky-400 hover:underline truncate block"
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    {res.content}
                                  </a>
                                ) : (
                                  <p className="whitespace-pre-wrap leading-relaxed">{res.content}</p>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                  </div>
                )}

                {activeSubTab === 'settings' && (
                  <div className="space-y-6" id="subtab-settings">
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      
                      {/* Left: General configuration fields */}
                      <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-4">
                        <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wide flex items-center gap-1.5">
                          <Settings className="w-4 h-4 text-indigo-400 animate-spin-slow" />
                          Cohort settings
                        </h4>

                        <div>
                          <label className="block text-xs font-mono text-slate-400 mb-1">COHORT REVISION SUMMARY</label>
                          <textarea 
                            rows={3}
                            value={activeGroup.description}
                            onChange={e => {
                              const desc = e.target.value;
                              setActiveGroup(prev => prev ? { ...prev, description: desc } : null);
                            }}
                            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-mono text-slate-400 mb-1">ACCESSTIME PRIVACY LEVEL</label>
                          <div className="flex items-center space-x-4 mt-1 bg-slate-900 p-2.5 border border-slate-800 rounded-lg">
                            <button 
                              type="button"
                              onClick={() => {
                                setActiveGroup(prev => prev ? { ...prev, isPrivate: false } : null);
                              }}
                              className={`flex-1 py-1.5 font-mono text-xs text-center border rounded-lg transition-colors flex items-center justify-center gap-1.5 ${!activeGroup.isPrivate ? 'bg-emerald-500/10 border-emerald-500 text-white' : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'}`}
                            >
                              <Unlock className="w-3.5 h-3.5" /> Public Access
                            </button>
                            <button 
                              type="button"
                              onClick={() => {
                                setActiveGroup(prev => prev ? { ...prev, isPrivate: true } : null);
                              }}
                              className={`flex-1 py-1.5 font-mono text-xs text-center border rounded-lg transition-colors flex items-center justify-center gap-1.5 ${activeGroup.isPrivate ? 'bg-amber-500/10 border-amber-500 text-white' : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-200'}`}
                            >
                              <Lock className="w-3.5 h-3.5" /> Invite Only
                            </button>
                          </div>
                        </div>

                        <button 
                          onClick={handleSaveSettings}
                          className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-mono font-bold text-xs rounded-lg transition-colors"
                        >
                          BROADCAST SETTINGS UPDATE
                        </button>
                      </div>

                      {/* Right: roster list and expulsion control */}
                      <div className="p-4 bg-slate-950 border border-slate-850 rounded-xl space-y-3">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block header-border">PARTICIPATING MEMBERS: {activeGroup.members.length} Active</span>
                        
                        <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-0.5">
                          {activeGroup.members.map((member, i) => {
                            const isMe = member.toLowerCase() === userName.toLowerCase() || member.includes('(You)');

                            return (
                              <div key={i} className="p-2.5 bg-slate-900 border border-slate-800/80 rounded-lg flex items-center justify-between">
                                <span className={`text-xs font-mono font-medium ${isMe ? 'text-indigo-300 font-bold' : 'text-slate-350'}`}>
                                  {member}
                                </span>
                                
                                {!isMe && (
                                  <button 
                                    onClick={() => handleKickMember(member)}
                                    className="text-slate-500 hover:text-rose-400 p-0.5 transition-colors"
                                    title="Revoke access"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="p-3 bg-indigo-950/20 border border-indigo-505/20 rounded-xl flex gap-2 mt-4">
                          <ShieldAlert className="w-4.5 h-4.5 col-text text-indigo-400 shrink-0 mt-0.5" />
                          <div>
                            <h4 className="text-[10px] font-bold text-indigo-300 font-mono uppercase">Privilege warning</h4>
                            <p className="text-[10px] text-slate-400 font-mono leading-relaxed mt-0.5">
                              As creator, you possess full administrative permissions over expulsion, invitation gates, privacy overrides, and roster pruning.
                            </p>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </div>
            </div>
          ) : (
            // Workspace Placeholder state
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[480px]" id="groups-workspace-placeholder">
              <Users className="w-16 h-16 text-indigo-400 animate-pulse mb-3" />
              <h2 className="text-lg font-bold text-white tracking-tight">Active Group Session</h2>
              <p className="text-xs text-slate-400 max-w-sm mt-1 leading-relaxed">
                Connect and sync study logs with teammates! Choose a study channel from the directory, or enter code invitation credentials at the panel header.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md w-full mt-8">
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl text-left">
                  <h4 className="text-xs font-bold text-indigo-300 font-mono mb-1 uppercase">Class 9-12 Science Cohort</h4>
                  <p className="text-[11px] text-slate-400 font-sans leading-relaxed">Review Laws of Motion and chemical equations with Bob and Alice.</p>
                  <button 
                    onClick={() => {
                      const ast = groupList.find(g => g.id === "g-physics-1");
                      if (ast) setActiveGroup(ast);
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold mt-3 flex items-center gap-1 font-mono transition-colors"
                  >
                    Enter Open Channel <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl text-left">
                  <h4 className="text-xs font-bold text-purple-300 font-mono mb-1 uppercase">Instant Setup</h4>
                  <p className="text-[11px] text-slate-400 font-sans leading-relaxed">Instantly spawn a custom study lobby and receive credentials keys.</p>
                  <button 
                    onClick={() => setIsCreatingGroup(true)}
                    className="text-xs text-purple-400 hover:text-purple-300 font-semibold mt-3 flex items-center gap-1 font-mono transition-colors"
                  >
                    Create Channel Now <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Host New Group overlay slide out dialog */}
      {isCreatingGroup && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 z-40 animate-fade-in" id="host-channel-overlay">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 animate-scale-up space-y-4">
            
            <div className="flex justify-between items-center header-border border-b border-slate-800 pb-3">
              <h3 className="font-extrabold text-white tracking-tight flex items-center gap-1.5 text-base">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                Host Study Workspace
              </h3>
              <button 
                onClick={() => setIsCreatingGroup(false)}
                className="text-slate-500 hover:text-white p-1 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGroupSubmit} className="space-y-4 text-left">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">GROUP DESCRIPTIVE NAME</label>
                <input 
                  type="text"
                  placeholder="e.g., MCAT Prep Cohort 2026"
                  value={newGroupName}
                  onChange={e => setNewGroupName(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 px-3 py-2 text-sm text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">PRIMARY SUBJECT AREA</label>
                <input 
                  type="text"
                  placeholder="e.g., Biology & Physiology"
                  value={newGroupSubject}
                  onChange={e => setNewGroupSubject(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 px-3 py-2 text-sm text-white rounded-xl focus:outline-none focus:border-indigo-500"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">LOBBY REVISION OUTLINE</label>
                <textarea 
                  rows={2}
                  placeholder="Describe focus areas, target exams, or revision guidelines."
                  value={newGroupDesc}
                  onChange={e => setNewGroupDesc(e.target.value)}
                  className="w-full bg-slate-955 border border-slate-800 px-3 py-2 text-xs text-white rounded-xl focus:outline-none focus:border-indigo-500 h-16"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1.5">INITIAL ACCESS STATUS</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    type="button"
                    onClick={() => setNewGroupPrivate(false)}
                    className={`py-2 border font-mono text-xs text-center rounded-xl transition-all ${!newGroupPrivate ? 'bg-indigo-505/10 border-indigo-500 text-white font-bold' : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-205'}`}
                  >
                    🔓 Public Roster
                  </button>
                  <button 
                    type="button"
                    onClick={() => setNewGroupPrivate(true)}
                    className={`py-2 border font-mono text-xs text-center rounded-xl transition-all ${newGroupPrivate ? 'bg-indigo-505/10 border-indigo-500 text-white font-bold' : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-slate-205'}`}
                  >
                    🔒 Invite Only
                  </button>
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-mono font-bold text-xs tracking-widest rounded-xl transition-all shadow-lg flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4.5 h-4.5" /> DEPLOY REAL-TIME ROOM
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
