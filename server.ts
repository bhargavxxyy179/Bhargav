/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from "express";
import http from "http";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import dotenv from "dotenv";
import { StudyGroup, GroupMessage, GroupTask, GroupResource } from "./src/types";

dotenv.config();

const app = express();
const PORT = 3000;
const server = http.createServer(app);

// Initialize secure Google Gemini API Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Middleware
app.use(express.json());

// IN-MEMORY STUDY GROUPS STATE STORE (Source of Truth)
const studyGroupsStore: StudyGroup[] = [
  {
    id: "g-physics-1",
    name: "Class 9-12 Science Guide",
    description: "Reviewing Laws of Motion, chemical reaction equations, and cell organelle functions.",
    subject: "Class 9 - 12 Science Guide",
    joinCode: "SCI101",
    isPrivate: false,
    creatorId: "mentor-bob",
    createdAt: new Date().toISOString(),
    members: ["Bob (Admin)", "Alice", "Charlie"],
    tasks: [
      { id: "t-1", title: "Complete force and acceleration numericals", completed: false, assignedToName: "Charlie" },
      { id: "t-2", title: "Write chemical equations balancing notebook", completed: true, assignedToName: "Alice" }
    ],
    resources: [
      { id: "r-1", title: "Newton Laws Cheatsheet", type: "note", content: "Formula: F = ma (Force in Newtons, m in kg, a in m/s²).", sharedByName: "Bob (Admin)", createdAt: new Date().toISOString() },
      { id: "r-2", title: "Standard Periodic Table Resource", type: "link", content: "https://ptable.com/", sharedByName: "Alice", createdAt: new Date().toISOString() }
    ],
    messages: [
      { id: "m-1", groupId: "g-physics-1", senderName: "Bob (Admin)", text: "Hey science students! Let's complete the target assignments before Sunday.", timestamp: new Date().toISOString() },
      { id: "m-2", groupId: "g-physics-1", senderName: "Alice", text: "Got it! I added standard notes for force formulas.", timestamp: new Date().toISOString() }
    ]
  },
  {
    id: "g-chem-1",
    name: "Organic Compounds Study Lab",
    description: "Preparing for functional group testing, isomerizations, and aromatic reactions.",
    subject: "Organic Chemistry",
    joinCode: "CHM102",
    isPrivate: true,
    creatorId: "user-1",
    createdAt: new Date().toISOString(),
    members: ["Pegubhargav (You)", "Dr. Simmons", "Ria"],
    tasks: [
      { id: "t-3", title: "Illustrate ortho-para ring directors", completed: false, assignedToName: "Ria" }
    ],
    resources: [
      { id: "r-3", title: "Benzene Reactions Note", type: "note", content: "EAS: Electrophilic Aromatic Substitution mechanism. FeBr3 acts as catalyst.", sharedByName: "Dr. Simmons", createdAt: new Date().toISOString() }
    ],
    messages: [
      { id: "m-3", groupId: "g-chem-1", senderName: "Dr. Simmons", text: "Welcome forward. Make sure to review the benzene pathways.", timestamp: new Date().toISOString() }
    ]
  }
];

// Helper: generate 6 char code
function generateCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// REST API Routes
app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Get Groups HTTP fallback list
app.get("/api/study-planner/groups", (req: Request, res: Response) => {
  res.json({ success: true, groups: studyGroupsStore });
});

// Create Study Group HTTP
app.post("/api/study-planner/groups/create", (req: Request, res: Response) => {
  try {
    const { name, description, subject, isPrivate, creatorName } = req.body;
    if (!name) return res.status(400).json({ error: "Group name is required." });

    const newGroup: StudyGroup = {
      id: `g-${Math.random().toString(36).substring(2, 9)}`,
      name,
      description: description || "Collaborative study forum.",
      subject: subject || "General Study",
      joinCode: generateCode(),
      isPrivate: !!isPrivate,
      creatorId: "user-client",
      createdAt: new Date().toISOString(),
      members: [creatorName || "Anonymous Creator"],
      tasks: [],
      resources: [],
      messages: [
        {
          id: `m-init-${Date.now()}`,
          groupId: "",
          senderName: "System",
          text: `Welcome to the newly formed ${name} study channel!`,
          timestamp: new Date().toISOString()
        }
      ]
    };
    newGroup.messages[0].groupId = newGroup.id;
    studyGroupsStore.push(newGroup);
    res.json({ success: true, group: newGroup });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Join Group by unique joinCode
app.post("/api/study-planner/groups/join-by-code", (req: Request, res: Response) => {
  const { joinCode, userName } = req.body;
  if (!joinCode || !userName) {
    return res.status(400).json({ error: "Provide both code and username." });
  }

  const group = studyGroupsStore.find(g => g.joinCode.toLowerCase() === joinCode.trim().toLowerCase());
  if (!group) {
    return res.status(404).json({ error: "Invalid study group invite code." });
  }

  // Add user to member roster if not present
  if (!group.members.includes(userName)) {
    group.members.push(userName);
    // Push system message
    group.messages.push({
      id: `m-join-${Date.now()}`,
      groupId: group.id,
      senderName: "System",
      text: `${userName} joined the study cohort!`,
      timestamp: new Date().toISOString()
    });
  }

  res.json({ success: true, group });
});

// AI endpoints (from original code)
app.post("/api/study-planner/generate-timetable", async (req: Request, res: Response) => {
  try {
    const { subjects, exams } = req.body;

    const promptText = `
      You are an elite study strategist and productivity coach. 
      Help a student build an optimized weekly timetable based on the following:
      
      Subjects:
      ${JSON.stringify(subjects, null, 2)}
      
      Scheduled Exams:
      ${JSON.stringify(exams, null, 2)}
      
      Guidelines:
      - Integrate specific sub-topics/weak topics in the "topic" field for subjects that need focus.
      - Ensure study blocks are productive (usually 60 to 120 minutes per slot).
      - Ensure standard slot structures (e.g., Mon 09:00 - 10:30).
      - Distribute topics logically to avoid cognitive fatigue (interleaving practice).
      - Provide a motivational strategy explaining why this slot design helps master the content.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          description: "List of scheduled study slots.",
          items: {
            type: Type.OBJECT,
            properties: {
              dayOfWeek: { type: Type.STRING, description: "e.g., Monday, Tuesday, etc." },
              startTime: { type: Type.STRING, description: "e.g., 09:00" },
              endTime: { type: Type.STRING, description: "e.g., 10:30" },
              subjectName: { type: Type.STRING, description: "The name of the subject matched exactly." },
              topic: { type: Type.STRING, description: "Specific weak topic or topic to cover." },
              strategy: { type: Type.STRING, description: "Strategic tip for studying this now." }
            },
            required: ["dayOfWeek", "startTime", "endTime", "subjectName", "topic", "strategy"]
          }
        },
        systemInstruction: "You are an AI study routine optimizer. Only return compliant JSON structures that fit the study timetable schema."
      }
    });

    const slots = JSON.parse(response.text || "[]");
    res.json({ success: true, slots });
  } catch (error: any) {
    console.error("Timetable generation failed:", error);
    res.status(500).json({ error: error.message || "Failed to generate timetable slots." });
  }
});

app.post("/api/study-planner/chat", async (req: Request, res: Response) => {
  try {
    const { messages, userMessage, subjectContext } = req.body;

    const systemInstruction = `
      You are "MindSpark AI", an ultra-supportive, senior academic advisor and subject-matter tutor.
      The student was working on the subject context: "${subjectContext || 'General Study Prep'}".
      
      Your goal:
      1. Answer questions clearly using the Feynman Technique (explain simply, then build depth).
      2. Keep responses highly organized with headers, small bullet points, and code blocks if relevant.
      3. Encourage active recall: end your response with a quick, single multiple-choice or short-answer review question to check their understanding!
      4. Support student wellness - be extremely encouraging, acknowledge high work streaks, and keep them focused on progress.
    `;

    const geminiHistory = messages.map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    }));

    geminiHistory.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiHistory.map((h: any) => h.parts[0].text).join("\n"),
      config: {
        systemInstruction
      }
    });

    res.json({
      success: true,
      text: response.text || "I'm having trouble thinking of a solution right now. Let's try rephrasing!"
    });
  } catch (error: any) {
    console.error("AI Doubt Solver failed:", error);
    res.status(500).json({ error: error.message || "Tutor server error." });
  }
});

app.post("/api/study-planner/revision-suggestions", async (req: Request, res: Response) => {
  try {
    const { subjects, streakCount } = req.body;

    const promptText = `
      Analyze the student's learning profile:
      Streaks: ${streakCount} days active
      Subjects & Weak Topics list: ${JSON.stringify(subjects, null, 2)}
      
      Generate a set of 3 daily study suggestions targeting these weak topics.
      Each suggestion must include:
      - Subject name
      - Topic to review
      - Specific active recall technique (flashcards, Feynman, etc.)
      - Motivational XP reward estimate
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              subjectName: { type: Type.STRING },
              topic: { type: Type.STRING },
              technique: { type: Type.STRING },
              reason: { type: Type.STRING },
              xpBonus: { type: Type.NUMBER }
            },
            required: ["subjectName", "topic", "technique", "reason", "xpBonus"]
          }
        },
        systemInstruction: "You are an AI learning diagnostics advisor."
      }
    });

    const recommendations = JSON.parse(response.text || "[]");
    res.json({ success: true, recommendations });
  } catch (error: any) {
    console.error("Diagnostics generation failed:", error);
    res.status(500).json({ error: error.message || "Failed to generate revision diagnostics." });
  }
});

// WEBSOCKET CHANNELS & REAL-TIME BROADCAST ENGINE
const wss = new WebSocketServer({ noServer: true });

// Track connected socket connections mapped to active subscribing room IDs
interface ClientMeta {
  ws: WebSocket;
  groupId: string;
  userName: string;
}
const clients: Set<ClientMeta> = new Set();

// Broadcast study group state changes to all listeners of the same Group ID
function broadcastGroupUpdate(groupId: string) {
  const targetGroup = studyGroupsStore.find(g => g.id === groupId);
  if (!targetGroup) return;

  const payload = JSON.stringify({
    type: "group_sync",
    group: targetGroup
  });

  clients.forEach(c => {
    if (c.groupId === groupId && c.ws.readyState === WebSocket.OPEN) {
      c.ws.send(payload);
    }
  });

  // Also broadcast list of all groups periodically for discoverability in client search tables
  const discoveryPayload = JSON.stringify({
    type: "discovery_sync",
    groups: studyGroupsStore
  });
  clients.forEach(c => {
    if (c.ws.readyState === WebSocket.OPEN) {
      c.ws.send(discoveryPayload);
    }
  });
}

wss.on("connection", (ws: WebSocket) => {
  let selfMeta: ClientMeta = { ws, groupId: "", userName: "" };
  clients.add(selfMeta);

  ws.on("message", (raw: string) => {
    try {
      const data = JSON.parse(raw);
      const { type, payload } = data;

      switch (type) {
        case "join_room": {
          const { groupId, userName } = payload;
          selfMeta.groupId = groupId;
          selfMeta.userName = userName;

          const group = studyGroupsStore.find(g => g.id === groupId);
          if (group) {
            // Join user if not listed
            if (!group.members.includes(userName)) {
              group.members.push(userName);
              group.messages.push({
                id: `m-j-${Date.now()}`,
                groupId,
                senderName: "System",
                text: `${userName} entered the room.`,
                timestamp: new Date().toISOString()
              });
            }
            // Send direct initial callback sync
            ws.send(JSON.stringify({ type: "group_sync", group }));
            broadcastGroupUpdate(groupId);
          }
          break;
        }

        case "chat": {
          const { groupId, text, senderName } = payload;
          const group = studyGroupsStore.find(g => g.id === groupId);
          if (group) {
            const newMsg: GroupMessage = {
              id: `msg-${Date.now()}-${Math.random().toString(36).substring(2,6)}`,
              groupId,
              senderName,
              text,
              timestamp: new Date().toISOString()
            };
            group.messages.push(newMsg);
            broadcastGroupUpdate(groupId);
          }
          break;
        }

        case "add_task": {
          const { groupId, title, assignedToName, dueDate } = payload;
          const group = studyGroupsStore.find(g => g.id === groupId);
          if (group) {
            const newTask: GroupTask = {
              id: `task-${Date.now()}`,
              title,
              completed: false,
              assignedToName,
              dueDate
            };
            group.tasks.push(newTask);
            group.messages.push({
              id: `msg-t-${Date.now()}`,
              groupId,
              senderName: "System",
              text: `${selfMeta.userName || "A member"} added collaborative task: "${title}".`,
              timestamp: new Date().toISOString()
            });
            broadcastGroupUpdate(groupId);
          }
          break;
        }

        case "toggle_task": {
          const { groupId, taskId } = payload;
          const group = studyGroupsStore.find(g => g.id === groupId);
          if (group) {
            const task = group.tasks.find(t => t.id === taskId);
            if (task) {
              task.completed = !task.completed;
              group.messages.push({
                id: `msg-tt-${Date.now()}`,
                groupId,
                senderName: "System",
                text: `${selfMeta.userName || "A member"} marked "${task.title}" as ${task.completed ? "COMPLETED" : "INCOMPLETE"}.`,
                timestamp: new Date().toISOString()
              });
              broadcastGroupUpdate(groupId);
            }
          }
          break;
        }

        case "share_resource": {
          const { groupId, title, resType, content, sharedByName } = payload;
          const group = studyGroupsStore.find(g => g.id === groupId);
          if (group) {
            const newRes: GroupResource = {
              id: `res-${Date.now()}`,
              title,
              type: resType,
              content,
              sharedByName,
              createdAt: new Date().toISOString()
            };
            group.resources.push(newRes);
            group.messages.push({
              id: `msg-r-${Date.now()}`,
              groupId,
              senderName: "System",
              text: `${sharedByName} posted shared material: "${title}".`,
              timestamp: new Date().toISOString()
            });
            broadcastGroupUpdate(groupId);
          }
          break;
        }

        case "update_settings": {
          const { groupId, description, isPrivate } = payload;
          const group = studyGroupsStore.find(g => g.id === groupId);
          if (group) {
            group.description = description;
            group.isPrivate = !!isPrivate;
            group.messages.push({
              id: `msg-s-${Date.now()}`,
              groupId,
              senderName: "System",
              text: "Study settings revised by administrator.",
              timestamp: new Date().toISOString()
            });
            broadcastGroupUpdate(groupId);
          }
          break;
        }

        case "kick_member": {
          const { groupId, memberName } = payload;
          const group = studyGroupsStore.find(g => g.id === groupId);
          if (group) {
            group.members = group.members.filter(m => m !== memberName);
            group.messages.push({
              id: `msg-k-${Date.now()}`,
              groupId,
              senderName: "System",
              text: `${memberName} departed from this forum.`,
              timestamp: new Date().toISOString()
            });
            broadcastGroupUpdate(groupId);
          }
          break;
        }

        default:
          console.warn("Unhandled socket payload operation type:", type);
      }
    } catch (err) {
      console.error("Socket ingestion processing error:", err);
    }
  });

  ws.on("close", () => {
    clients.delete(selfMeta);
  });
});

// Configure Vite integration or serve production bundle
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Hook the Upgrade method in our unified http.Server on the single permissible Port 3000
  server.on("upgrade", (request, sck, head) => {
    if (request.url?.startsWith("/ws") || request.url?.includes("ws")) {
      wss.handleUpgrade(request, sck, head, (socket) => {
        wss.emit("connection", socket, request);
      });
    }
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Study Planner Engine active on http://0.0.0.0:${PORT}`);
  });
};

startServer().catch((err) => {
  console.error("Express / WebSocket server startup error:", err);
});
