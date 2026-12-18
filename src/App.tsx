import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Languages,
  Menu,
  Plus,
  Search,
  Timer,
  X,
} from 'lucide-react';
import type {
  AppPreferences,
  Category,
  DatabaseSnapshot,
  FocusSession,
  Language,
  Priority,
  SortMode,
  Task,
  TimerMode,
} from './types/todo';
import {
  initAndLoadDb,
  removeCategoryAndUnassignTasks,
  removeTask,
  reseedSampleWorkspace,
  resetToEmptyWorkspace,
  saveCategory,
  saveFocusSession,
  savePreferences,
  saveTask,
} from './db/indexedDb';
import { DEFAULT_PREFERENCES, getLocalDateString } from './db/seedData';
import { formatNumber, TRANSLATIONS } from './i18n/translations';
import { sortTasks } from './utils/smartPriority';
import { playTaskCompleteChime } from './utils/sound';
import { Sidebar, type ActiveNav } from './components/Sidebar';
import { QuickAddTask } from './components/QuickAddTask';
import { TaskRow } from './components/TaskRow';
import { PomodoroBar } from './components/PomodoroBar';
import { WeeklyInsightsView } from './components/WeeklyInsightsView';
import { CategoryModal } from './components/CategoryModal';
import { BackupSettingsModal } from './components/BackupSettingsModal';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [focusSessions, setFocusSessions] = useState<FocusSession[]>([]);
  const [preferences, setPreferences] = useState<AppPreferences>(DEFAULT_PREFERENCES);

  const [activeNav, setActiveNav] = useState<ActiveNav>({ type: 'smart', view: 'today' });
  const [sortMode, setSortMode] = useState<SortMode>('smart');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);

  const [pomodoroOpen, setPomodoroOpen] = useState(false);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [categoryModalState, setCategoryModalState] = useState<{
    open: boolean;
    category: Category | null;
  }>({ open: false, category: null });
  const [backupModalOpen, setBackupModalOpen] = useState(false);

  const [toast, setToast] = useState<{
    message: string;
    undoTask?: Task;
  } | null>(null);

  const lang: Language = preferences.language;
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    let mounted = true;
    initAndLoadDb()
      .then((snapshot) => {
        if (!mounted) return;
        setCategories(snapshot.categories);
        setTasks(snapshot.tasks);
        setFocusSessions(snapshot.focusSessions);
        setPreferences(snapshot.preferences);
        setLoading(false);
      })
      .catch(() => {
        if (!mounted) return;
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const today = getLocalDateString(0);

  const counts = useMemo(() => {
    let inbox = 0;
    let todayCount = 0;
    let upcoming = 0;
    let completed = 0;
    const byCategory: Record<string, number> = {};

    for (const task of tasks) {
      if (task.status === 'completed') {
        completed += 1;
        continue;
      }
      if (task.categoryId === null) {
        inbox += 1;
      } else {
        byCategory[task.categoryId] = (byCategory[task.categoryId] ?? 0) + 1;
      }
      if (task.dueDate && task.dueDate <= today) {
        todayCount += 1;
      }
      if (task.dueDate && task.dueDate > today) {
        upcoming += 1;
      }
    }
    return { inbox, today: todayCount, upcoming, completed, byCategory };
  }, [tasks, today]);

  const categoryMap = useMemo(() => {
    const map = new Map<string, Category>();
    for (const c of categories) map.set(c.id, c);
    return map;
  }, [categories]);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const base = tasks.filter((task) => {
      if (q) {
        const hay = `${task.title} ${task.notes} ${task.subtasks.map((s) => s.title).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (activeNav.type === 'category') {
        return task.status === 'active' && task.categoryId === activeNav.categoryId;
      }

      switch (activeNav.view) {
        case 'inbox':
          return task.status === 'active' && task.categoryId === null;
        case 'today':
          return task.status === 'active' && task.dueDate !== null && task.dueDate <= today;
        case 'upcoming':
          return task.status === 'active' && task.dueDate !== null && task.dueDate > today;
        case 'completed':
          return task.status === 'completed';
        case 'insights':
          return false;
      }
    });

    if (activeNav.type === 'smart' && activeNav.view === 'completed') {
      return [...base].sort((a, b) => (b.completedAt ?? 0) - (a.completedAt ?? 0));
    }

    return sortTasks(base, sortMode);
  }, [tasks, searchQuery, activeNav, today, sortMode]);

  const viewTitle = useMemo(() => {
    if (activeNav.type === 'category') {
      const cat = categoryMap.get(activeNav.categoryId);
      if (!cat) return t.views.inbox;
      return lang === 'fa' ? cat.nameFa || cat.nameEn : cat.nameEn || cat.nameFa;
    }
    return t.views[activeNav.view];
  }, [activeNav, categoryMap, lang, t.views]);

  const activeFocusTask = useMemo(
    () => tasks.find((tk) => tk.id === focusTaskId) ?? null,
    [tasks, focusTaskId],
  );

  const handleToggleLanguage = async () => {
    const nextPrefs: AppPreferences = {
      ...preferences,
      language: lang === 'fa' ? 'en' : 'fa',
    };
    setPreferences(nextPrefs);
    await savePreferences(nextPrefs);
  };

  const handleUpdatePreferences = async (next: AppPreferences) => {
    setPreferences(next);
    await savePreferences(next);
  };

  const handleAddTask = async (payload: {
    title: string;
    notes: string;
    categoryId: string | null;
    priority: Priority;
    dueDate: string | null;
    estimatedPomodoros: number;
  }) => {
    const now = Date.now();
    const newTask: Task = {
      id: `task_${now}_${Math.random().toString(36).slice(2, 6)}`,
      title: payload.title,
      notes: payload.notes,
      categoryId: payload.categoryId,
      status: 'active',
      priority: payload.priority,
      dueDate: payload.dueDate,
      subtasks: [],
      estimatedPomodoros: payload.estimatedPomodoros,
      completedPomodoros: 0,
      createdAt: now,
      updatedAt: now,
      completedAt: null,
    };
    setTasks((prev) => [newTask, ...prev]);
    setShowQuickAdd(false);
    await saveTask(newTask);
  };

  const handleToggleTaskStatus = async (task: Task) => {
    const nextStatus = task.status === 'active' ? 'completed' : 'active';
    if (nextStatus === 'completed') {
      playTaskCompleteChime(preferences.soundEnabled);
    }
    const updated: Task = {
      ...task,
      status: nextStatus,
      completedAt: nextStatus === 'completed' ? Date.now() : null,
      updatedAt: Date.now(),
    };
    setTasks((prev) => prev.map((item) => (item.id === task.id ? updated : item)));
    await saveTask(updated);
  };

  const handleUpdateTask = async (updated: Task) => {
    setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    await saveTask(updated);
  };

  const handleDeleteTask = async (taskId: string) => {
    const removed = tasks.find((tk) => tk.id === taskId);
    setTasks((prev) => prev.filter((tk) => tk.id !== taskId));
    if (expandedTaskId === taskId) setExpandedTaskId(null);
    if (focusTaskId === taskId) setFocusTaskId(null);
    await removeTask(taskId);
    if (removed) {
      setToast({ message: t.task.undoDelete, undoTask: removed });
    }
  };

  const handleUndoDelete = async () => {
    if (!toast?.undoTask) return;
    const restored = toast.undoTask;
    setToast(null);
    setTasks((prev) => [restored, ...prev]);
    await saveTask(restored);
  };

  const handleSaveCategory = async (payload: {
    id?: string;
    nameFa: string;
    nameEn: string;
    color: string;
  }) => {
    if (payload.id) {
      const existing = categoryMap.get(payload.id);
      if (!existing) return;
      const updated: Category = {
        ...existing,
        nameFa: payload.nameFa,
        nameEn: payload.nameEn,
        color: payload.color,
      };
      setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      await saveCategory(updated);
    } else {
      const newCat: Category = {
        id: `cat_${Date.now()}`,
        nameFa: payload.nameFa,
        nameEn: payload.nameEn,
        color: payload.color,
        order: categories.length,
        createdAt: Date.now(),
      };
      setCategories((prev) => [...prev, newCat]);
      await saveCategory(newCat);
    }
    setCategoryModalState({ open: false, category: null });
  };

  const handleDeleteCategory = async (categoryId: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    setTasks((prev) =>
      prev.map((tk) =>
        tk.categoryId === categoryId ? { ...tk, categoryId: null } : tk,
      ),
    );
    if (activeNav.type === 'category' && activeNav.categoryId === categoryId) {
      setActiveNav({ type: 'smart', view: 'inbox' });
    }
    setCategoryModalState({ open: false, category: null });
    await removeCategoryAndUnassignTasks(categoryId);
  };

  const handleStartFocus = (task: Task) => {
    setFocusTaskId(task.id);
    setFocusTrigger((c) => c + 1);
    setPomodoroOpen(true);
  };

  const handleCompletePomodoroSession = async (payload: {
    taskId: string | null;
    categoryId: string | null;
    durationMinutes: number;
    mode: TimerMode;
  }) => {
    const session: FocusSession = {
      id: `fs_${Date.now()}`,
      taskId: payload.taskId,
      categoryId: payload.categoryId,
      durationMinutes: payload.durationMinutes,
      mode: payload.mode,
      endedAt: Date.now(),
    };
    setFocusSessions((prev) => [...prev, session]);
    await saveFocusSession(session);

    if (payload.mode === 'focus' && payload.taskId) {
      const targetTask = tasks.find((tk) => tk.id === payload.taskId);
      if (targetTask) {
        const updated: Task = {
          ...targetTask,
          completedPomodoros: targetTask.completedPomodoros + 1,
          updatedAt: Date.now(),
        };
        setTasks((prev) => prev.map((tk) => (tk.id === updated.id ? updated : tk)));
        await saveTask(updated);
      }
    }

    setToast({ message: t.pomodoro.sessionLogged });
  };

  const handleRestoreSnapshot = (snapshot: DatabaseSnapshot) => {
    setCategories(snapshot.categories);
    setTasks(snapshot.tasks);
    setFocusSessions(snapshot.focusSessions);
    setPreferences(snapshot.preferences);
  };

  const handleReseed = async () => {
    const snapshot = await reseedSampleWorkspace(preferences);
    handleRestoreSnapshot(snapshot);
  };

  const handleClearAll = async () => {
    const snapshot = await resetToEmptyWorkspace(preferences);
    handleRestoreSnapshot(snapshot);
  };

  const getEmptyMessage = () => {
    if (searchQuery.trim()) {
      return { title: t.empty.searchTitle, desc: t.empty.searchDesc };
    }
    if (activeNav.type === 'category') {
      return { title: t.empty.categoryTitle, desc: t.empty.categoryDesc };
    }
    switch (activeNav.view) {
      case 'inbox':
        return { title: t.empty.inboxTitle, desc: t.empty.inboxDesc };
      case 'today':
        return { title: t.empty.todayTitle, desc: t.empty.todayDesc };
      case 'upcoming':
        return { title: t.empty.upcomingTitle, desc: t.empty.upcomingDesc };
      case 'completed':
        return { title: t.empty.completedTitle, desc: t.empty.completedDesc };
      default:
        return { title: t.empty.inboxTitle, desc: t.empty.inboxDesc };
    }
  };

  const isInsightsView =
    activeNav.type === 'smart' && activeNav.view === 'insights';
  const defaultAddCategoryId =
    activeNav.type === 'category' ? activeNav.categoryId : null;
  const defaultAddDueDate =
    activeNav.type === 'smart' && activeNav.view === 'today' ? today : null;

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#F7F8FA] text-[#0F172A]">
      <Sidebar
        lang={lang}
        activeNav={activeNav}
        onSelectNav={(nav) => {
          setActiveNav(nav);
          setExpandedTaskId(null);
        }}
        categories={categories}
        counts={counts}
        onNewCategory={() =>
          setCategoryModalState({ open: true, category: null })
        }
        onEditCategory={(cat) =>
          setCategoryModalState({ open: true, category: cat })
        }
        onOpenBackup={() => setBackupModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <header className="flex items-center justify-between gap-4 border-b border-[#E5E7EB] bg-[#FFFFFF] px-4 sm:px-8 py-3.5 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={t.header.openMenu}
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#475569] hover:bg-[#F7F8FA]"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-baseline gap-2.5 min-w-0">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[#0F172A] truncate">
                {viewTitle}
              </h1>
              {!isInsightsView && !loading && (
                <span className="font-mono text-xs text-[#64748B] tabular-nums shrink-0">
                  {formatNumber(filteredTasks.length, lang)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {!isInsightsView && (
              <div className="relative hidden md:flex items-center">
                <Search className="pointer-events-none absolute start-3 h-3.5 w-3.5 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.header.searchPlaceholder}
                  className="h-9 w-48 lg:w-56 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] ps-8 pe-3 text-xs text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none transition-colors"
                />
              </div>
            )}

            {!isInsightsView &&
              !(activeNav.type === 'smart' && activeNav.view === 'completed') && (
                <label className="hidden sm:flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 text-xs text-[#475569] hover:bg-[#F7F8FA] cursor-pointer">
                  <ArrowUpDown className="h-3.5 w-3.5 text-[#64748B] shrink-0" />
                  <select
                    value={sortMode}
                    onChange={(e) => setSortMode(e.target.value as SortMode)}
                    aria-label={t.header.sortBy}
                    className="bg-transparent font-medium text-[#0F172A] focus:outline-none cursor-pointer"
                  >
                    <option value="smart">{t.header.sortSmart}</option>
                    <option value="dueDate">{t.header.sortDueDate}</option>
                    <option value="priority">{t.header.sortPriority}</option>
                    <option value="newest">{t.header.sortNewest}</option>
                  </select>
                </label>
              )}

            <button
              type="button"
              onClick={() => setPomodoroOpen((prev) => !prev)}
              title={t.pomodoro.focus}
              className={`flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                pomodoroOpen
                  ? 'border-[#2563EB]/40 bg-[#EFF6FF] text-[#2563EB]'
                  : 'border-[#E5E7EB] bg-[#FFFFFF] text-[#475569] hover:bg-[#F7F8FA]'
              }`}
            >
              <Timer className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleToggleLanguage}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-2.5 text-xs font-semibold text-[#334155] hover:bg-[#F7F8FA] transition-colors whitespace-nowrap shrink-0"
              aria-label="Toggle language"
            >
              <Languages className="h-3.5 w-3.5 text-[#64748B]" />
              <span>{t.header.toggleLang}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isInsightsView) {
                  setActiveNav({ type: 'smart', view: 'today' });
                }
                setShowQuickAdd(true);
              }}
              className="flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>{t.header.addTask}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-6">
          <div className="mx-auto w-full max-w-[920px] space-y-4">
            {!isInsightsView && (
              <div className="relative md:hidden">
                <Search className="pointer-events-none absolute start-3 top-2.5 h-4 w-4 text-[#94A3B8]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.header.searchPlaceholder}
                  className="h-9 w-full rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] ps-9 pe-3 text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none"
                />
              </div>
            )}

            {showQuickAdd && !isInsightsView && (
              <QuickAddTask
                lang={lang}
                categories={categories}
                defaultCategoryId={defaultAddCategoryId}
                defaultDueDate={defaultAddDueDate}
                onAddTask={handleAddTask}
                onCancel={() => setShowQuickAdd(false)}
              />
            )}

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((row) => (
                  <div
                    key={row}
                    className="h-[68px] animate-pulse rounded-xl border border-[#E5E7EB] bg-[#FFFFFF]"
                  />
                ))}
              </div>
            ) : isInsightsView ? (
              <WeeklyInsightsView
                lang={lang}
                tasks={tasks}
                categories={categories}
                focusSessions={focusSessions}
              />
            ) : filteredTasks.length === 0 ? (
              <div className="rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] px-6 py-14 text-center">
                <h2 className="text-base font-semibold text-[#0F172A]">
                  {getEmptyMessage().title}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-[#64748B]">
                  {getEmptyMessage().desc}
                </p>
                {!(activeNav.type === 'smart' && activeNav.view === 'completed') &&
                  !searchQuery.trim() && (
                    <button
                      type="button"
                      onClick={() => setShowQuickAdd(true)}
                      className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      <span>{t.empty.addFirstTask}</span>
                    </button>
                  )}
              </div>
            ) : (
              <div className="space-y-2.5 pb-16">
                {filteredTasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    category={
                      task.categoryId ? categoryMap.get(task.categoryId) : undefined
                    }
                    categories={categories}
                    lang={lang}
                    isExpanded={expandedTaskId === task.id}
                    isFocusing={pomodoroOpen && focusTaskId === task.id}
                    onToggleExpand={() =>
                      setExpandedTaskId((prev) => (prev === task.id ? null : task.id))
                    }
                    onToggleStatus={handleToggleTaskStatus}
                    onUpdateTask={handleUpdateTask}
                    onDeleteTask={handleDeleteTask}
                    onStartFocus={handleStartFocus}
                  />
                ))}
              </div>
            )}
          </div>
        </main>

        <PomodoroBar
          lang={lang}
          preferences={preferences}
          activeTask={activeFocusTask}
          focusTrigger={focusTrigger}
          isOpen={pomodoroOpen}
          onClose={() => setPomodoroOpen(false)}
          onToggleSound={() =>
            handleUpdatePreferences({
              ...preferences,
              soundEnabled: !preferences.soundEnabled,
            })
          }
          onCompleteSession={handleCompletePomodoroSession}
        />
      </div>

      {categoryModalState.open && (
        <CategoryModal
          lang={lang}
          category={categoryModalState.category}
          onSave={handleSaveCategory}
          onDelete={handleDeleteCategory}
          onClose={() => setCategoryModalState({ open: false, category: null })}
        />
      )}

      {backupModalOpen && (
        <BackupSettingsModal
          lang={lang}
          preferences={preferences}
          onUpdatePreferences={handleUpdatePreferences}
          onRestoreSnapshot={handleRestoreSnapshot}
          onReseedSample={handleReseed}
          onClearAll={handleClearAll}
          onClose={() => setBackupModalOpen(false)}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 end-6 z-50 flex items-center gap-3 rounded-xl border border-[#CBD5E1] bg-[#0F172A] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <span>{toast.message}</span>
          {toast.undoTask && (
            <button
              type="button"
              onClick={handleUndoDelete}
              className="rounded-md bg-[#2563EB] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#1D4ED8] whitespace-nowrap"
            >
              {t.task.undoBtn}
            </button>
          )}
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#94A3B8] hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
