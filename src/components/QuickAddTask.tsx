import { useState, type FormEvent } from 'react';
import { Calendar, Flag, Folder, Plus, Timer } from 'lucide-react';
import type { Category, Language, Priority } from '../types/todo';
import { getLocalDateString } from '../db/seedData';
import { formatNumber, getPriorityLabel, TRANSLATIONS } from '../i18n/translations';

interface QuickAddTaskProps {
  lang: Language;
  categories: Category[];
  defaultCategoryId: string | null;
  defaultDueDate: string | null;
  onAddTask: (payload: {
    title: string;
    notes: string;
    categoryId: string | null;
    priority: Priority;
    dueDate: string | null;
    estimatedPomodoros: number;
  }) => void;
  onCancel: () => void;
}

export function QuickAddTask({
  lang,
  categories,
  defaultCategoryId,
  defaultDueDate,
  onAddTask,
  onCancel,
}: QuickAddTaskProps) {
  const t = TRANSLATIONS[lang];
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(defaultCategoryId);
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string | null>(defaultDueDate);
  const [estimatedPomodoros, setEstimatedPomodoros] = useState(1);

  const today = getLocalDateString(0);
  const tomorrow = getLocalDateString(1);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) return;
    onAddTask({
      title: trimmed,
      notes: notes.trim(),
      categoryId,
      priority,
      dueDate,
      estimatedPomodoros,
    });
    setTitle('');
    setNotes('');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] p-4 shadow-sm transition-all"
    >
      <input
        type="text"
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={t.quickAdd.placeholder}
        className="w-full bg-transparent text-base font-medium text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none"
      />
      <textarea
        rows={2}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder={t.quickAdd.notesPlaceholder}
        className="mt-2 w-full resize-none bg-transparent text-sm text-[#475569] placeholder:text-[#94A3B8] focus:outline-none"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E7EB] pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#334155]">
            <Folder className="h-3.5 w-3.5 text-[#64748B]" />
            <select
              value={categoryId ?? ''}
              onChange={(e) => setCategoryId(e.target.value || null)}
              className="bg-transparent focus:outline-none cursor-pointer"
              aria-label={t.quickAdd.category}
            >
              <option value="">{t.quickAdd.noCategory}</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {lang === 'fa' ? cat.nameFa || cat.nameEn : cat.nameEn || cat.nameFa}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1.5 text-xs text-[#334155]">
            <Flag className="h-3.5 w-3.5 text-[#64748B]" />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="bg-transparent focus:outline-none cursor-pointer"
              aria-label={t.quickAdd.priority}
            >
              {(['urgent', 'high', 'medium', 'low'] as Priority[]).map((p) => (
                <option key={p} value={p}>
                  {getPriorityLabel(p, lang)}
                </option>
              ))}
            </select>
          </label>

          <div className="flex items-center rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setDueDate(today)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                dueDate === today
                  ? 'bg-[#FFFFFF] text-[#2563EB] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {t.quickAdd.todayBtn}
            </button>
            <button
              type="button"
              onClick={() => setDueDate(tomorrow)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                dueDate === tomorrow
                  ? 'bg-[#FFFFFF] text-[#2563EB] shadow-xs'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              {t.quickAdd.tomorrowBtn}
            </button>
            <label className="flex items-center gap-1 px-2 py-1 text-[#64748B] hover:text-[#0F172A] cursor-pointer">
              <Calendar className="h-3.5 w-3.5" />
              <input
                type="date"
                value={dueDate ?? ''}
                onChange={(e) => setDueDate(e.target.value || null)}
                className="w-[108px] bg-transparent text-xs focus:outline-none cursor-pointer tabular-nums"
                aria-label={t.quickAdd.dueDate}
              />
            </label>
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-2.5 py-1 text-xs text-[#334155]">
            <Timer className="h-3.5 w-3.5 text-[#64748B]" />
            <button
              type="button"
              onClick={() => setEstimatedPomodoros((v) => Math.max(1, v - 1))}
              className="px-1 text-[#64748B] hover:text-[#0F172A]"
              aria-label="Decrease pomodoros"
            >
              -
            </button>
            <span className="font-mono tabular-nums min-w-[16px] text-center">
              {formatNumber(estimatedPomodoros, lang)}
            </span>
            <button
              type="button"
              onClick={() => setEstimatedPomodoros((v) => Math.min(12, v + 1))}
              className="px-1 text-[#64748B] hover:text-[#0F172A]"
              aria-label="Increase pomodoros"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#64748B] hover:bg-[#F1F4F9] hover:text-[#0F172A] transition-colors whitespace-nowrap"
          >
            {t.quickAdd.cancel}
          </button>
          <button
            type="submit"
            disabled={!title.trim()}
            className="flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-1.5 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-40 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{t.quickAdd.save}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
