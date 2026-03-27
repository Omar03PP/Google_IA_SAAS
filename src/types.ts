export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  createdAt: string;
  preferences: {
    focusDuration: number;
    breakDuration: number;
  };
}

export interface Task {
  id: string;
  uid: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  aiPriority: number;
  aiReasoning: string;
  createdAt: string;
  dueDate: string;
}

export interface FocusSession {
  id: string;
  uid: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  taskIds: string[];
  notes: string;
}

export interface Reflection {
  id: string;
  uid: string;
  date: string;
  summary: string;
  achievements: string[];
  tomorrowPlan: string;
  createdAt: string;
}
