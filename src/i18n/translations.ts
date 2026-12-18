import type { Language, Priority, TimerMode } from '../types/todo';
import { getLocalDateString } from '../db/seedData';

export const TRANSLATIONS = {
  fa: {
    brand: 'روال',
    brandSubtitle: 'فضای شخصی کار و تمرکز',
    views: {
      inbox: 'ورودی',
      today: 'امروز',
      upcoming: 'پیش‌رو',
      completed: 'تکمیل‌شده‌ها',
      insights: 'گزارش هفتگی',
    },
    sidebar: {
      smartLists: 'فهرست‌های هوشمند',
      categories: 'دسته‌بندی‌ها',
      newCategory: 'دسته‌بندی جدید',
      backupAndData: 'پشتیبان‌گیری و تنظیمات',
      allTasksCount: 'کار فعال',
      noCategories: 'هنوز دسته‌بندی ساخته نشده است',
    },
    header: {
      searchPlaceholder: 'جستجو در کارها و یادداشت‌ها...',
      sortBy: 'مرتب‌سازی',
      sortSmart: 'اولویت هوشمند',
      sortDueDate: 'تاریخ سررسید',
      sortPriority: 'سطح اولویت',
      sortNewest: 'جدیدترین',
      addTask: 'کار جدید',
      toggleLang: 'EN',
      openMenu: 'منو',
    },
    quickAdd: {
      placeholder: 'چه کاری را می‌خواهید انجام دهید؟ (Enter برای ثبت سریع)',
      notesPlaceholder: 'توضیحات یا نکات تکمیلی...',
      category: 'دسته‌بندی',
      noCategory: 'بدون دسته‌بندی (ورودی)',
      priority: 'اولویت',
      dueDate: 'سررسید',
      todayBtn: 'امروز',
      tomorrowBtn: 'فردا',
      clearDate: 'بدون تاریخ',
      pomodoros: 'تخمین پومودورو',
      save: 'افزودن کار',
      cancel: 'انصراف',
    },
    priorities: {
      urgent: 'فوری',
      high: 'بالا',
      medium: 'متوسط',
      low: 'عادی',
    },
    task: {
      subtasks: 'زیروظایف',
      addSubtaskPlaceholder: 'افزودن زیروظیفه جدید و فشردن Enter...',
      notesLabel: 'یادداشت',
      notesEmptyPlaceholder: 'یادداشتی اضافه کنید...',
      startFocus: 'شروع تمرکز',
      focusing: 'در حال تمرکز',
      delete: 'حذف کار',
      overdue: 'گذشته از موعد',
      today: 'امروز',
      tomorrow: 'فردا',
      noDate: 'بدون تاریخ',
      inboxName: 'ورودی',
      pomodoroUnit: 'پومودورو',
      completedOn: 'تکمیل در',
      smartScoreHint: 'امتیاز هوشمند',
      undoDelete: 'کار حذف شد',
      undoBtn: 'بازگردانی',
    },
    empty: {
      inboxTitle: 'صندوق ورودی تمیز و خالی است',
      inboxDesc: 'کارهای جدید بدون دسته‌بندی اینجا جمع می‌شوند تا برای آن‌ها برنامه‌ریزی کنید.',
      todayTitle: 'برای امروز کاری باقی نمانده',
      todayDesc: 'کارهای با سررسید امروز یا کارهای عقب‌افتاده اینجا نمایش داده می‌شوند.',
      upcomingTitle: 'برنامه آینده خلوت است',
      upcomingDesc: 'برای کارها تاریخ سررسید تعیین کنید تا در نمای پیش‌رو مرتب شوند.',
      completedTitle: 'هنوز کار تکمیل‌شده‌ای ثبت نشده',
      completedDesc: 'با تیک زدن کارها، سابقه دستاوردهای شما اینجا و در نمودار هفتگی ذخیره می‌شود.',
      categoryTitle: 'این دسته‌بندی هنوز کاری ندارد',
      categoryDesc: 'اولین کار این بخش را با دکمه بالا اضافه کنید.',
      searchTitle: 'نتیجه‌ای پیدا نشد',
      searchDesc: 'عبارت جستجو را تغییر دهید یا فیلتر را بررسی کنید.',
      addFirstTask: 'ثبت اولین کار',
    },
    pomodoro: {
      focus: 'تمرکز عمیق',
      shortBreak: 'استراحت کوتاه',
      longBreak: 'استراحت بلند',
      noTaskSelected: 'تمرکز آزاد (بدون کار متصل)',
      start: 'شروع',
      pause: 'توقف',
      reset: 'بازنشانی',
      completeEarly: 'ثبت جلسه',
      close: 'بستن نوار',
      minutes: 'دقیقه',
      sessionLogged: 'جلسه تمرکز در دیتابیس ثبت شد',
      soundOn: 'صدا روشن',
      soundOff: 'صدا خاموش',
    },
    insights: {
      title: 'گزارش پیشرفت هفتگی',
      subtitle: 'تحلیل عملکرد ۷ روز گذشته بر اساس داده‌های ذخیره شده در مرورگر',
      completedTasksMetric: 'کار تکمیل‌شده (۷ روز)',
      focusMinutesMetric: 'مجموع زمان تمرکز',
      completionRateMetric: 'نرخ تکمیل کل',
      activeTasksMetric: 'کارهای فعال فعلی',
      dailyTrendTitle: 'روند روزانه تکمیل کارها و تمرکز',
      tasksLegend: 'کارهای تکمیل‌شده',
      focusLegend: 'دقایق تمرکز',
      categoryBreakdownTitle: 'عملکرد به تفکیک دسته‌بندی',
      activeLabel: 'فعال',
      completedLabel: 'تکمیل‌شده',
      minutesUnit: 'دقیقه',
      tasksUnit: 'کار',
      noInsightsYet: 'با تکمیل کارها یا اجرای تایمر پومودورو، آمار این بخش به‌صورت زنده پر می‌شود.',
    },
    categoryModal: {
      createTitle: 'ساخت دسته‌بندی جدید',
      editTitle: 'ویرایش دسته‌بندی',
      nameFaLabel: 'نام دسته‌بندی (فارسی)',
      nameEnLabel: 'نام انگلیسی (اختیاری)',
      colorLabel: 'رنگ شاخص',
      save: 'ذخیره دسته‌بندی',
      delete: 'حذف دسته‌بندی',
      deleteHint: 'کارهای این دسته‌بندی حذف نمی‌شوند و به بخش ورودی منتقل خواهند شد.',
      cancel: 'انصراف',
    },
    backupModal: {
      title: 'مدیریت دیتابیس محلی و تنظیمات',
      subtitle: 'تمامی اطلاعات شما به‌صورت آفلاین در IndexedDB همین مرورگر نگهداری می‌شود.',
      timerSettings: 'تنظیمات تایمر پومودورو',
      focusDuration: 'مدت تمرکز (دقیقه)',
      shortBreakDuration: 'استراحت کوتاه (دقیقه)',
      longBreakDuration: 'استراحت بلند (دقیقه)',
      soundLabel: 'پخش صدای ملایم هنگام اتمام کار و تایمر',
      backupSection: 'پشتیبان‌گیری و بازیابی (JSON)',
      exportBtn: 'دریافت فایل پشتیبان (Export)',
      importBtn: 'بازیابی از فایل (Import)',
      dangerSection: 'مدیریت داده‌های نمونه',
      reseedBtn: 'بازنشانی به داده‌های نمونه',
      clearAllBtn: 'پاک‌سازی کامل فضای کاری',
      exportSuccess: 'فایل پشتیبان با موفقیت دانلود شد.',
      importSuccess: 'داده‌ها با موفقیت از فایل بازیابی شدند.',
      importError: 'ساختار فایل پشتیبان معتبر نیست.',
      reseedSuccess: 'داده‌های نمونه با موفقیت بارگذاری شدند.',
      clearSuccess: 'تمامی کارها و دسته‌بندی‌ها پاک شدند.',
      close: 'بستن',
    },
  },
  en: {
    brand: 'Raval',
    brandSubtitle: 'Personal Tasks & Deep Focus',
    views: {
      inbox: 'Inbox',
      today: 'Today',
      upcoming: 'Upcoming',
      completed: 'Logbook',
      insights: 'Weekly Insights',
    },
    sidebar: {
      smartLists: 'Smart Lists',
      categories: 'Categories',
      newCategory: 'New Category',
      backupAndData: 'Backup & Settings',
      allTasksCount: 'active tasks',
      noCategories: 'No categories created yet',
    },
    header: {
      searchPlaceholder: 'Search tasks and notes...',
      sortBy: 'Sort',
      sortSmart: 'Smart Priority',
      sortDueDate: 'Due Date',
      sortPriority: 'Priority Level',
      sortNewest: 'Newest First',
      addTask: 'New Task',
      toggleLang: 'فا',
      openMenu: 'Menu',
    },
    quickAdd: {
      placeholder: 'What needs to be done? (Press Enter to add)',
      notesPlaceholder: 'Notes or context...',
      category: 'Category',
      noCategory: 'No category (Inbox)',
      priority: 'Priority',
      dueDate: 'Due Date',
      todayBtn: 'Today',
      tomorrowBtn: 'Tomorrow',
      clearDate: 'No date',
      pomodoros: 'Est. Pomodoros',
      save: 'Add Task',
      cancel: 'Cancel',
    },
    priorities: {
      urgent: 'Urgent',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    task: {
      subtasks: 'Subtasks',
      addSubtaskPlaceholder: 'Add a subtask and press Enter...',
      notesLabel: 'Notes',
      notesEmptyPlaceholder: 'Add notes...',
      startFocus: 'Focus',
      focusing: 'Focusing',
      delete: 'Delete task',
      overdue: 'Overdue',
      today: 'Today',
      tomorrow: 'Tomorrow',
      noDate: 'No date',
      inboxName: 'Inbox',
      pomodoroUnit: 'Pomodoro',
      completedOn: 'Completed',
      smartScoreHint: 'Smart score',
      undoDelete: 'Task deleted',
      undoBtn: 'Undo',
    },
    empty: {
      inboxTitle: 'Your Inbox is clear',
      inboxDesc: 'Tasks without a category land here until you organize them.',
      todayTitle: 'Nothing left for today',
      todayDesc: 'Tasks scheduled for today or overdue items appear here.',
      upcomingTitle: 'Your upcoming schedule is open',
      upcomingDesc: 'Assign due dates to tasks to plan your upcoming days.',
      completedTitle: 'No completed tasks yet',
      completedDesc: 'Checked tasks appear in your Logbook and feed your weekly insights.',
      categoryTitle: 'This category has no active tasks',
      categoryDesc: 'Create the first task for this category using the button above.',
      searchTitle: 'No matching tasks found',
      searchDesc: 'Try adjusting your search query or switching views.',
      addFirstTask: 'Add First Task',
    },
    pomodoro: {
      focus: 'Deep Focus',
      shortBreak: 'Short Break',
      longBreak: 'Long Break',
      noTaskSelected: 'Free Focus (Unlinked)',
      start: 'Start',
      pause: 'Pause',
      reset: 'Reset',
      completeEarly: 'Log Session',
      close: 'Close Bar',
      minutes: 'min',
      sessionLogged: 'Focus session saved to IndexedDB',
      soundOn: 'Sound On',
      soundOff: 'Sound Off',
    },
    insights: {
      title: 'Weekly Progress Insights',
      subtitle: '7-day productivity analysis powered by your local IndexedDB records',
      completedTasksMetric: 'Completed (7 Days)',
      focusMinutesMetric: 'Total Focus Time',
      completionRateMetric: 'Overall Completion',
      activeTasksMetric: 'Current Active Tasks',
      dailyTrendTitle: 'Daily Completion & Focus Trend',
      tasksLegend: 'Completed Tasks',
      focusLegend: 'Focus Minutes',
      categoryBreakdownTitle: 'Progress by Category',
      activeLabel: 'Active',
      completedLabel: 'Completed',
      minutesUnit: 'min',
      tasksUnit: 'tasks',
      noInsightsYet: 'Complete tasks or run Pomodoro focus sessions to populate your weekly trends.',
    },
    categoryModal: {
      createTitle: 'Create Category',
      editTitle: 'Edit Category',
      nameFaLabel: 'Persian Name (Optional)',
      nameEnLabel: 'Category Name (English)',
      colorLabel: 'Accent Color',
      save: 'Save Category',
      delete: 'Delete Category',
      deleteHint: 'Tasks in this category will be safely moved to Inbox.',
      cancel: 'Cancel',
    },
    backupModal: {
      title: 'Local Database & Preferences',
      subtitle: 'All tasks, categories, and focus history are stored offline in browser IndexedDB.',
      timerSettings: 'Pomodoro Timer Durations',
      focusDuration: 'Focus (min)',
      shortBreakDuration: 'Short Break (min)',
      longBreakDuration: 'Long Break (min)',
      soundLabel: 'Play gentle audio chime on task and timer completion',
      backupSection: 'Backup & Restore (JSON)',
      exportBtn: 'Export Backup (.json)',
      importBtn: 'Import Backup',
      dangerSection: 'Workspace Data Controls',
      reseedBtn: 'Load Sample Data',
      clearAllBtn: 'Clear All Workspace Data',
      exportSuccess: 'Backup file downloaded.',
      importSuccess: 'Workspace restored from backup.',
      importError: 'Invalid backup JSON file.',
      reseedSuccess: 'Sample data loaded.',
      clearSuccess: 'Workspace cleared.',
      close: 'Close',
    },
  },
} as const;

export function getPriorityLabel(priority: Priority, lang: Language): string {
  return TRANSLATIONS[lang].priorities[priority];
}

export function getTimerModeLabel(mode: TimerMode, lang: Language): string {
  return TRANSLATIONS[lang].pomodoro[mode];
}

export function formatDisplayDate(
  dateStr: string | null,
  lang: Language,
): { label: string; isOverdue: boolean; isToday: boolean } {
  if (!dateStr) {
    return { label: TRANSLATIONS[lang].task.noDate, isOverdue: false, isToday: false };
  }

  const today = getLocalDateString(0);
  const tomorrow = getLocalDateString(1);

  if (dateStr === today) {
    return { label: TRANSLATIONS[lang].task.today, isOverdue: false, isToday: true };
  }
  if (dateStr === tomorrow) {
    return { label: TRANSLATIONS[lang].task.tomorrow, isOverdue: false, isToday: false };
  }

  const isOverdue = dateStr < today;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dateObj = new Date(y, (m || 1) - 1, d || 1);

  const formatted = new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', {
    month: 'short',
    day: 'numeric',
  }).format(dateObj);

  return {
    label: isOverdue ? `${TRANSLATIONS[lang].task.overdue} · ${formatted}` : formatted,
    isOverdue,
    isToday: false,
  };
}

export function formatTimestampDate(timestamp: number, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export function formatWeekdayShort(date: Date, lang: Language): string {
  return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', {
    weekday: 'short',
  }).format(date);
}

export function formatNumber(value: number, lang: Language): string {
  return new Intl.NumberFormat(lang === 'fa' ? 'fa-IR' : 'en-US').format(value);
}
