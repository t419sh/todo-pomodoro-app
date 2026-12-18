import type { Category, FocusSession, Language, Priority, SortMode, Task } from '../types/todo';
import { getLocalDateString } from '../db/seedData';
import { formatWeekdayShort } from '../i18n/translations';

const PRIORITY_WEIGHT: Record<Priority, number> = {
  urgent: 100,
  high: 70,
  medium: 40,
  low: 15,
};

export function computeSmartScore(task: Task): number {
  let score = PRIORITY_WEIGHT[task.priority] ?? 15;

  const today = getLocalDateString(0);
  const tomorrow = getLocalDateString(1);

  if (task.dueDate) {
    if (task.dueDate < today) {
      score += 65;
    } else if (task.dueDate === today) {
      score += 45;
    } else if (task.dueDate === tomorrow) {
      score += 20;
    } else {
      score += 5;
    }
  }

  if (task.subtasks.length > 0) {
    const completed = task.subtasks.filter((s) => s.completed).length;
    if (completed > 0 && completed < task.subtasks.length) {
      score += 10;
    }
  }

  return score;
}

export function sortTasks(tasks: Task[], mode: SortMode): Task[] {
  const list = [...tasks];
  switch (mode) {
    case 'smart':
      return list.sort((a, b) => {
        const diff = computeSmartScore(b) - computeSmartScore(a);
        if (diff !== 0) return diff;
        return b.createdAt - a.createdAt;
      });
    case 'dueDate':
      return list.sort((a, b) => {
        if (a.dueDate && b.dueDate) {
          if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        } else if (a.dueDate) {
          return -1;
        } else if (b.dueDate) {
          return 1;
        }
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      });
    case 'priority':
      return list.sort((a, b) => {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return diff;
        return b.createdAt - a.createdAt;
      });
    case 'newest':
      return list.sort((a, b) => b.createdAt - a.createdAt);
    default:
      return list;
  }
}

export interface DailyPoint {
  dateKey: string;
  label: string;
  completedCount: number;
  focusMinutes: number;
}

export interface CategoryStat {
  categoryId: string | null;
  name: string;
  color: string;
  activeCount: number;
  completedCount: number;
  focusMinutes: number;
}

export interface WeeklyInsights {
  days: DailyPoint[];
  completedLast7Days: number;
  focusMinutesLast7Days: number;
  overallCompletionRate: number;
  activeTasksCount: number;
  categoryStats: CategoryStat[];
}

function toLocalDateKey(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeWeeklyInsights(
  tasks: Task[],
  categories: Category[],
  focusSessions: FocusSession[],
  lang: Language,
): WeeklyInsights {
  const days: DailyPoint[] = [];
  const dayMap = new Map<string, DailyPoint>();

  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = toLocalDateKey(date.getTime());
    const point: DailyPoint = {
      dateKey: key,
      label: formatWeekdayShort(date, lang),
      completedCount: 0,
      focusMinutes: 0,
    };
    days.push(point);
    dayMap.set(key, point);
  }

  let completedLast7Days = 0;
  for (const task of tasks) {
    if (task.status === 'completed' && task.completedAt) {
      const key = toLocalDateKey(task.completedAt);
      const bucket = dayMap.get(key);
      if (bucket) {
        bucket.completedCount += 1;
        completedLast7Days += 1;
      }
    }
  }

  let focusMinutesLast7Days = 0;
  for (const session of focusSessions) {
    if (session.mode !== 'focus') continue;
    const key = toLocalDateKey(session.endedAt);
    const bucket = dayMap.get(key);
    if (bucket) {
      bucket.focusMinutes += session.durationMinutes;
      focusMinutesLast7Days += session.durationMinutes;
    }
  }

  const totalTasks = tasks.length;
  const totalCompleted = tasks.filter((t) => t.status === 'completed').length;
  const activeTasksCount = totalTasks - totalCompleted;
  const overallCompletionRate =
    totalTasks > 0 ? Math.round((totalCompleted / totalTasks) * 100) : 0;

  const categoryStats: CategoryStat[] = categories.map((cat) => {
    const catTasks = tasks.filter((t) => t.categoryId === cat.id);
    const activeCount = catTasks.filter((t) => t.status === 'active').length;
    const completedCount = catTasks.filter((t) => t.status === 'completed').length;
    const focusMinutes = focusSessions
      .filter((s) => s.mode === 'focus' && s.categoryId === cat.id)
      .reduce((acc, s) => acc + s.durationMinutes, 0);

    return {
      categoryId: cat.id,
      name: lang === 'fa' ? cat.nameFa || cat.nameEn : cat.nameEn || cat.nameFa,
      color: cat.color,
      activeCount,
      completedCount,
      focusMinutes,
    };
  });

  const inboxTasks = tasks.filter((t) => t.categoryId === null);
  const inboxFocus = focusSessions
    .filter((s) => s.mode === 'focus' && s.categoryId === null)
    .reduce((acc, s) => acc + s.durationMinutes, 0);

  if (inboxTasks.length > 0 || inboxFocus > 0) {
    categoryStats.push({
      categoryId: null,
      name: lang === 'fa' ? 'ورودی' : 'Inbox',
      color: '#64748B',
      activeCount: inboxTasks.filter((t) => t.status === 'active').length,
      completedCount: inboxTasks.filter((t) => t.status === 'completed').length,
      focusMinutes: inboxFocus,
    });
  }

  return {
    days,
    completedLast7Days,
    focusMinutesLast7Days,
    overallCompletionRate,
    activeTasksCount,
    categoryStats,
  };
}
