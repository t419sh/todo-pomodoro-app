export type Language = 'fa' | 'en';

export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export type TaskStatus = 'active' | 'completed';

export type SmartView = 'inbox' | 'today' | 'upcoming' | 'completed' | 'insights';

export type SortMode = 'smart' | 'dueDate' | 'priority' | 'newest';

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Category {
  id: string;
  nameFa: string;
  nameEn: string;
  color: string;
  order: number;
  createdAt: number;
}

export interface Task {
  id: string;
  title: string;
  notes: string;
  categoryId: string | null;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null; // YYYY-MM-DD in local time
  subtasks: Subtask[];
  estimatedPomodoros: number;
  completedPomodoros: number;
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
}

export interface FocusSession {
  id: string;
  taskId: string | null;
  categoryId: string | null;
  durationMinutes: number;
  mode: TimerMode;
  endedAt: number;
}

export interface AppPreferences {
  id: 'user_prefs';
  language: Language;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  soundEnabled: boolean;
  seeded: boolean;
}

export interface DatabaseSnapshot {
  categories: Category[];
  tasks: Task[];
  focusSessions: FocusSession[];
  preferences: AppPreferences;
}

export interface DatabaseBackup extends DatabaseSnapshot {
  schemaVersion: number;
  exportedAt: number;
}
