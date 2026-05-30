/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Subject {
  id: string;
  name: string;
  weakTopics: string[];
  color: string;
  targetHours: number;
  completedHours: number;
}

export interface Exam {
  id: string;
  title: string;
  subjectId: string;
  date: string; // ISO String or YYYY-MM-DD
  topicsCovered: string[];
}

export interface Task {
  id: string;
  title: string;
  subjectId: string;
  dueDate: string;
  completed: boolean;
  xpValue: number;
}

export interface TimetableSlot {
  id: string;
  dayOfWeek: string; // e.g., "Monday", "Tuesday", etc.
  startTime: string; // e.g., "09:00"
  endTime: string; // e.g., "10:30"
  subjectId: string;
  topic: string;
  isCompleted: boolean;
  strategy?: string;
}

export interface StudySessionLog {
  id: string;
  subjectId: string;
  durationMinutes: number;
  date: string;
  xpEarned: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  isCode?: boolean;
}

export interface RevisionNote {
  id: string;
  title: string;
  subjectId: string;
  content: string;
  createdAt: string;
  nextRevisionDate: string; // Spaced repetition tracker
  leitnerBox: number; // For review levels 1-5
}

export interface StudyTemplate {
  id: string;
  title: string;
  category: string;
  creatorName: string;
  description: string;
  subjects: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  durationWeeks: number;
  unlocked: boolean;
  priceCoins?: number; // Simulator currency
}

export interface GroupMessage {
  id: string;
  groupId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface GroupTask {
  id: string;
  title: string;
  completed: boolean;
  assignedToName?: string;
  dueDate?: string;
}

export interface GroupResource {
  id: string;
  title: string;
  type: 'note' | 'link';
  content: string;
  sharedByName: string;
  createdAt: string;
}

export interface StudyGroup {
  id: string;
  name: string;
  description: string;
  subject: string;
  joinCode: string;
  isPrivate: boolean;
  creatorId: string;
  createdAt: string;
  members: string[];
  tasks: GroupTask[];
  resources: GroupResource[];
  messages: GroupMessage[];
}

export interface DbCollectionDoc {
  name: string;
  fields: { name: string; type: string; description: string; isOptional?: boolean }[];
  relationships: string[];
}
