import { useState, type KeyboardEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { Category, Language, Priority, Task } from '../types/todo';
import { getLocalDateString } from '../db/seedData';
import {
  formatDisplayDate,
  formatNumber,
  formatTimestampDate,
  getPriorityLabel,
  TRANSLATIONS,
} from '../i18n/translations';

interface TaskRowProps {
  task: Task;
  category: Category | undefined;
  categories: Category[];
  lang: Language;
  isExpanded: boolean;
  isFocusing: boolean;
  onToggleExpand: () => void;
  onToggleStatus: (task: Task) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (taskId: string) => void;
  onStartFocus: (task: Task) => void;
}

const PRIORITY_TEXT_CLASS: Record<Priority, string> = {
  urgent: 'text-[#DC2626]',
  high: 'text-[#D97706]',
  medium: 'text-[#475569]',
  low: 'text-[#64748B]',
};

export function TaskRow({
  task,
  category,
  categories,
  lang,
  isExpanded,
  isFocusing,
  onToggleExpand,
  onToggleStatus,
  onUpdateTask,
  onDeleteTask,
  onStartFocus,
}: TaskRowProps) {
  const t = TRANSLATIONS[lang];
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const isCompleted = task.status === 'completed';
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;
  const totalSubtasks = task.subtasks.length;
  const dateInfo = formatDisplayDate(task.dueDate, lang);
  const categoryName = category
    ? lang === 'fa'
      ? category.nameFa || category.nameEn
      : category.nameEn || category.nameFa
    : t.task.inboxName;

  const today = getLocalDateString(0);
  const tomorrow = getLocalDateString(1);

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    const nextSubtasks = [
      ...task.subtasks,
      {
        id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: trimmed,
        completed: false,
      },
    ];
    onUpdateTask({ ...task, subtasks: nextSubtasks, updatedAt: Date.now() });
    setNewSubtaskTitle('');
  };

  const handleSubtaskKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSubtask();
    }
  };

  const handleToggleSubtask = (subId: string) => {
    const nextSubtasks = task.subtasks.map((sub) =>
      sub.id === subId ? { ...sub, completed: !sub.completed } : sub,
    );
    onUpdateTask({ ...task, subtasks: nextSubtasks, updatedAt: Date.now() });
  };

  const handleDeleteSubtask = (subId: string) => {
    const nextSubtasks = task.subtasks.filter((sub) => sub.id !== subId);
    onUpdateTask({ ...task, subtasks: nextSubtasks, updatedAt: Date.now() });
  };

  return (
    <div
      className={`rounded-xl border bg-[#FFFFFF] transition-colors ${
        isExpanded
          ? 'border-[#CBD5E1] shadow-xs'
          : isFocusing
            ? 'border-[#2563EB]/50'
            : 'border-[#E5E7EB] hover:border-[#CBD5E1]'
      }`}
    >
      <div className="flex items-start gap-3 px-4 py-3.5">
        <button
          type="button"
          onClick={() => onToggleStatus(task)}
          aria-label={isCompleted ? 'Mark task active' : 'Complete task'}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
            isCompleted
              ? 'border-[#16A34A] bg-[#16A34A] text-white'
              : 'border-[#CBD5E1] bg-white hover:border-[#2563EB]'
          }`}
        >
          {isCompleted && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
        </button>

        <button
          type="button"
          onClick={onToggleExpand}
          className="flex-1 min-w-0 text-start focus:outline-none"
        >
          <div
            className={`text-[15px] font-medium leading-snug ${
              isCompleted ? 'line-through text-[#94A3B8]' : 'text-[#0F172A]'
            }`}
          >
            {task.title}
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-[2px] shrink-0"
                style={{ backgroundColor: category?.color ?? '#94A3B8' }}
                aria-hidden="true"
              />
              <span>{categoryName}</span>
            </span>

            {task.dueDate && (
              <>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    isCompleted
                      ? 'text-[#94A3B8]'
                      : dateInfo.isOverdue
                        ? 'font-medium text-[#DC2626]'
                        : dateInfo.isToday
                          ? 'font-medium text-[#2563EB]'
                          : ''
                  }
                >
                  {dateInfo.label}
                </span>
              </>
            )}

            {!isCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className={PRIORITY_TEXT_CLASS[task.priority]}>
                  {getPriorityLabel(task.priority, lang)}
                </span>
              </>
            )}

            {totalSubtasks > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {formatNumber(completedSubtasks, lang)}/{formatNumber(totalSubtasks, lang)}{' '}
                  {t.task.subtasks}
                </span>
              </>
            )}

            {(task.completedPomodoros > 0 || task.estimatedPomodoros > 0) && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {formatNumber(task.completedPomodoros, lang)}/
                  {formatNumber(task.estimatedPomodoros, lang)} {t.task.pomodoroUnit}
                </span>
              </>
            )}

            {isCompleted && task.completedAt && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {t.task.completedOn} {formatTimestampDate(task.completedAt, lang)}
                </span>
              </>
            )}
          </div>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          {!isCompleted && (
            <button
              type="button"
              onClick={() => onStartFocus(task)}
              title={t.task.startFocus}
              className={`flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors whitespace-nowrap ${
                isFocusing
                  ? 'bg-[#EFF6FF] text-[#2563EB]'
                  : 'text-[#64748B] hover:bg-[#F1F4F9] hover:text-[#0F172A]'
              }`}
            >
              <Play className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {isFocusing ? t.task.focusing : t.task.startFocus}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={isExpanded ? 'Collapse task' : 'Expand task'}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F4F9] hover:text-[#0F172A] transition-colors"
          >
            {isExpanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="border-t border-[#E5E7EB] px-4 pb-4 pt-3.5 space-y-4">
          <div className="space-y-2">
            <input
              type="text"
              value={task.title}
              onChange={(e) =>
                onUpdateTask({ ...task, title: e.target.value, updatedAt: Date.now() })
              }
              className="w-full bg-transparent text-sm font-semibold text-[#0F172A] focus:outline-none border-b border-transparent focus:border-[#CBD5E1] pb-1"
            />
            <textarea
              rows={2}
              value={task.notes}
              onChange={(e) =>
                onUpdateTask({ ...task, notes: e.target.value, updatedAt: Date.now() })
              }
              placeholder={t.task.notesEmptyPlaceholder}
              className="w-full resize-none bg-transparent text-sm text-[#475569] placeholder:text-[#94A3B8] focus:outline-none"
            />
          </div>

          <div className="border-t border-[#E5E7EB]/70 pt-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-medium text-[#64748B]">
                {t.task.subtasks}
              </span>
              {totalSubtasks > 0 && (
                <span className="font-mono text-xs tabular-nums text-[#64748B]">
                  {formatNumber(completedSubtasks, lang)}/{formatNumber(totalSubtasks, lang)}
                </span>
              )}
            </div>

            {task.subtasks.length > 0 && (
              <div className="mb-2.5 space-y-1.5">
                {task.subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="group flex items-center justify-between gap-2 rounded-md py-1 px-1 hover:bg-[#F7F8FA]"
                  >
                    <button
                      type="button"
                      onClick={() => handleToggleSubtask(sub.id)}
                      className="flex flex-1 items-center gap-2.5 text-start min-w-0"
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          sub.completed
                            ? 'border-[#16A34A] bg-[#16A34A] text-white'
                            : 'border-[#CBD5E1] bg-white'
                        }`}
                      >
                        {sub.completed && <Check className="h-3 w-3 stroke-[2.5]" />}
                      </span>
                      <span
                        className={`text-sm truncate ${
                          sub.completed ? 'line-through text-[#94A3B8]' : 'text-[#334155]'
                        }`}
                      >
                        {sub.title}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSubtask(sub.id)}
                      aria-label="Remove subtask"
                      className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 flex h-6 w-6 items-center justify-center rounded text-[#94A3B8] hover:text-[#DC2626] transition-opacity"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                onKeyDown={handleSubtaskKeyDown}
                placeholder={t.task.addSubtaskPlaceholder}
                className="flex-1 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-1.5 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                disabled={!newSubtaskTitle.trim()}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] text-[#475569] hover:bg-[#F1F4F9] disabled:opacity-40 transition-colors"
                aria-label="Add subtask"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB]/70 pt-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={task.categoryId ?? ''}
                onChange={(e) =>
                  onUpdateTask({
                    ...task,
                    categoryId: e.target.value || null,
                    updatedAt: Date.now(),
                  })
                }
                className="rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1.5 text-[#334155] focus:outline-none cursor-pointer"
                aria-label={t.quickAdd.category}
              >
                <option value="">{t.quickAdd.noCategory}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {lang === 'fa' ? cat.nameFa || cat.nameEn : cat.nameEn || cat.nameFa}
                  </option>
                ))}
              </select>

              <select
                value={task.priority}
                onChange={(e) =>
                  onUpdateTask({
                    ...task,
                    priority: e.target.value as Priority,
                    updatedAt: Date.now(),
                  })
                }
                className="rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1.5 text-[#334155] focus:outline-none cursor-pointer"
                aria-label={t.quickAdd.priority}
              >
                {(['urgent', 'high', 'medium', 'low'] as Priority[]).map((p) => (
                  <option key={p} value={p}>
                    {getPriorityLabel(p, lang)}
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2 py-1">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateTask({ ...task, dueDate: today, updatedAt: Date.now() })
                  }
                  className={`rounded px-2 py-0.5 transition-colors ${
                    task.dueDate === today
                      ? 'bg-[#FFFFFF] text-[#2563EB] font-medium'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {t.quickAdd.todayBtn}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateTask({ ...task, dueDate: tomorrow, updatedAt: Date.now() })
                  }
                  className={`rounded px-2 py-0.5 transition-colors ${
                    task.dueDate === tomorrow
                      ? 'bg-[#FFFFFF] text-[#2563EB] font-medium'
                      : 'text-[#64748B] hover:text-[#0F172A]'
                  }`}
                >
                  {t.quickAdd.tomorrowBtn}
                </button>
                <input
                  type="date"
                  value={task.dueDate ?? ''}
                  onChange={(e) =>
                    onUpdateTask({
                      ...task,
                      dueDate: e.target.value || null,
                      updatedAt: Date.now(),
                    })
                  }
                  className="bg-transparent text-xs text-[#334155] focus:outline-none cursor-pointer tabular-nums"
                  aria-label={t.quickAdd.dueDate}
                />
                {task.dueDate && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateTask({ ...task, dueDate: null, updatedAt: Date.now() })
                    }
                    className="text-[#94A3B8] hover:text-[#0F172A] px-1"
                    title={t.quickAdd.clearDate}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDeleteTask(task.id)}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.task.delete}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
