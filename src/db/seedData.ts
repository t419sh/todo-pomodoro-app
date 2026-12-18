import type { AppPreferences, Category, FocusSession, Task } from '../types/todo';

export function getLocalDateString(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTimestampDaysAgo(daysAgo: number, hour = 14): number {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, 15, 0, 0);
  return date.getTime();
}

export const DEFAULT_PREFERENCES: AppPreferences = {
  id: 'user_prefs',
  language: 'fa',
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  soundEnabled: true,
  seeded: true,
};

export function createSeedData(): {
  categories: Category[];
  tasks: Task[];
  focusSessions: FocusSession[];
  preferences: AppPreferences;
} {
  const now = Date.now();
  const today = getLocalDateString(0);
  const tomorrow = getLocalDateString(1);
  const inThreeDays = getLocalDateString(3);
  const yesterday = getLocalDateString(-1);

  const categories: Category[] = [
    {
      id: 'cat_work',
      nameFa: 'کار و پروژه',
      nameEn: 'Work & Projects',
      color: '#2563EB',
      order: 0,
      createdAt: now - 86400000 * 7,
    },
    {
      id: 'cat_learning',
      nameFa: 'یادگیری و مطالعه',
      nameEn: 'Learning & Study',
      color: '#0D9488',
      order: 1,
      createdAt: now - 86400000 * 7,
    },
    {
      id: 'cat_personal',
      nameFa: 'شخصی و زندگی',
      nameEn: 'Personal Life',
      color: '#D97706',
      order: 2,
      createdAt: now - 86400000 * 7,
    },
    {
      id: 'cat_wellness',
      nameFa: 'سلامت و روتین',
      nameEn: 'Health & Routine',
      color: '#16A34A',
      order: 3,
      createdAt: now - 86400000 * 7,
    },
  ];

  const tasks: Task[] = [
    {
      id: 'task_1',
      title: 'بازبینی معماری دیتابیس و تکمیل مستندات API',
      notes: 'بررسی ایندکس‌ها و ساختار ذخیره‌سازی آفلاین برای همگام‌سازی سریع‌تر.',
      categoryId: 'cat_work',
      status: 'active',
      priority: 'urgent',
      dueDate: today,
      subtasks: [
        { id: 'sub_1a', title: 'بررسی اسکیمای جدول کارها', completed: true },
        { id: 'sub_1b', title: 'تست بازیابی فایل پشتیبان JSON', completed: true },
        { id: 'sub_1c', title: 'نوشتن یادداشت‌های نهایی نسخه اول', completed: false },
      ],
      estimatedPomodoros: 3,
      completedPomodoros: 1,
      createdAt: getTimestampDaysAgo(2, 10),
      updatedAt: now - 3600000,
      completedAt: null,
    },
    {
      id: 'task_2',
      title: 'مطالعه فصل چهارم کتاب الگوهای طراحی تمیز',
      notes: 'تمرکز بر الگوی Repository و جداسازی منطق دامنه از لایه UI.',
      categoryId: 'cat_learning',
      status: 'active',
      priority: 'high',
      dueDate: today,
      subtasks: [
        { id: 'sub_2a', title: 'خلاصه‌برداری نکات کلیدی', completed: false },
        { id: 'sub_2b', title: 'پیاده‌سازی یک مثال کوچک عملی', completed: false },
      ],
      estimatedPomodoros: 2,
      completedPomodoros: 0,
      createdAt: getTimestampDaysAgo(1, 11),
      updatedAt: now - 7200000,
      completedAt: null,
    },
    {
      id: 'task_3',
      title: '۳۰ دقیقه پیاده‌روی عصرگاهی بدون موبایل',
      notes: 'تنفس عمیق و فاصله گرفتن از مانیتور بعد از اتمام کار روزانه.',
      categoryId: 'cat_wellness',
      status: 'active',
      priority: 'medium',
      dueDate: today,
      subtasks: [],
      estimatedPomodoros: 1,
      completedPomodoros: 0,
      createdAt: getTimestampDaysAgo(1, 8),
      updatedAt: now - 10800000,
      completedAt: null,
    },
    {
      id: 'task_4',
      title: 'برنامه‌ریزی خریدهای هفتگی خانه',
      notes: 'مرتب کردن لیست میوه، قهوه و اقلام ضروری.',
      categoryId: 'cat_personal',
      status: 'active',
      priority: 'low',
      dueDate: tomorrow,
      subtasks: [
        { id: 'sub_4a', title: 'چک کردن موجودی آشپزخانه', completed: true },
        { id: 'sub_4b', title: 'تکمیل یادداشت خرید', completed: false },
      ],
      estimatedPomodoros: 1,
      completedPomodoros: 0,
      createdAt: getTimestampDaysAgo(1, 17),
      updatedAt: now - 14400000,
      completedAt: null,
    },
    {
      id: 'task_5',
      title: 'آماده‌سازی ارائه هفتگی پیشرفت پروژه',
      notes: 'شامل اسکرین‌شات‌های نهایی و گزارش زمان‌های تمرکز.',
      categoryId: 'cat_work',
      status: 'active',
      priority: 'high',
      dueDate: inThreeDays,
      subtasks: [
        { id: 'sub_5a', title: 'استخراج آمار از گزارش هفتگی', completed: false },
        { id: 'sub_5b', title: 'ساخت اسلاید جمع‌بندی', completed: false },
      ],
      estimatedPomodoros: 2,
      completedPomodoros: 0,
      createdAt: getTimestampDaysAgo(2, 16),
      updatedAt: now - 18000000,
      completedAt: null,
    },
    {
      id: 'task_6',
      title: 'پاسخ به ایمیل‌های معوق و پاک‌سازی صندوق ورودی',
      notes: '',
      categoryId: null,
      status: 'active',
      priority: 'medium',
      dueDate: null,
      subtasks: [],
      estimatedPomodoros: 1,
      completedPomodoros: 0,
      createdAt: getTimestampDaysAgo(0, 9),
      updatedAt: now - 1800000,
      completedAt: null,
    },
    {
      id: 'task_done_1',
      title: 'طراحی ساختار اولیه کامپوننت‌های رابط کاربری',
      notes: '',
      categoryId: 'cat_work',
      status: 'completed',
      priority: 'high',
      dueDate: yesterday,
      subtasks: [
        { id: 'sub_d1', title: 'تنظیم رنگ‌ها و فونت', completed: true },
        { id: 'sub_d2', title: 'چیدمان سایدبار', completed: true },
      ],
      estimatedPomodoros: 2,
      completedPomodoros: 2,
      createdAt: getTimestampDaysAgo(3, 9),
      updatedAt: getTimestampDaysAgo(1, 16),
      completedAt: getTimestampDaysAgo(1, 16),
    },
    {
      id: 'task_done_2',
      title: 'تمرین تایپ‌اسکریپت و الگوهای جنریک',
      notes: '',
      categoryId: 'cat_learning',
      status: 'completed',
      priority: 'medium',
      dueDate: getLocalDateString(-2),
      subtasks: [],
      estimatedPomodoros: 2,
      completedPomodoros: 2,
      createdAt: getTimestampDaysAgo(4, 10),
      updatedAt: getTimestampDaysAgo(2, 18),
      completedAt: getTimestampDaysAgo(2, 18),
    },
    {
      id: 'task_done_3',
      title: 'مدیتیشن صبحگاهی و نوشیدن آب کافی',
      notes: '',
      categoryId: 'cat_wellness',
      status: 'completed',
      priority: 'low',
      dueDate: getLocalDateString(-3),
      subtasks: [],
      estimatedPomodoros: 1,
      completedPomodoros: 1,
      createdAt: getTimestampDaysAgo(4, 7),
      updatedAt: getTimestampDaysAgo(3, 8),
      completedAt: getTimestampDaysAgo(3, 8),
    },
    {
      id: 'task_done_4',
      title: 'تنظیم بودجه ماهانه و پرداخت قبوض',
      notes: '',
      categoryId: 'cat_personal',
      status: 'completed',
      priority: 'high',
      dueDate: getLocalDateString(-4),
      subtasks: [],
      estimatedPomodoros: 1,
      completedPomodoros: 1,
      createdAt: getTimestampDaysAgo(5, 12),
      updatedAt: getTimestampDaysAgo(4, 19),
      completedAt: getTimestampDaysAgo(4, 19),
    },
    {
      id: 'task_done_5',
      title: 'بهینه‌سازی سرعت لود و تست ریسپانسیو',
      notes: '',
      categoryId: 'cat_work',
      status: 'completed',
      priority: 'medium',
      dueDate: getLocalDateString(-5),
      subtasks: [],
      estimatedPomodoros: 2,
      completedPomodoros: 2,
      createdAt: getTimestampDaysAgo(6, 11),
      updatedAt: getTimestampDaysAgo(5, 15),
      completedAt: getTimestampDaysAgo(5, 15),
    },
  ];

  const focusSessions: FocusSession[] = [
    {
      id: 'fs_1',
      taskId: 'task_1',
      categoryId: 'cat_work',
      durationMinutes: 25,
      mode: 'focus',
      endedAt: getTimestampDaysAgo(0, 10),
    },
    {
      id: 'fs_2',
      taskId: 'task_done_1',
      categoryId: 'cat_work',
      durationMinutes: 25,
      mode: 'focus',
      endedAt: getTimestampDaysAgo(1, 14),
    },
    {
      id: 'fs_3',
      taskId: 'task_done_1',
      categoryId: 'cat_work',
      durationMinutes: 25,
      mode: 'focus',
      endedAt: getTimestampDaysAgo(1, 15),
    },
    {
      id: 'fs_4',
      taskId: 'task_done_2',
      categoryId: 'cat_learning',
      durationMinutes: 25,
      mode: 'focus',
      endedAt: getTimestampDaysAgo(2, 17),
    },
    {
      id: 'fs_5',
      taskId: 'task_done_2',
      categoryId: 'cat_learning',
      durationMinutes: 25,
      mode: 'focus',
      endedAt: getTimestampDaysAgo(2, 18),
    },
    {
      id: 'fs_6',
      taskId: 'task_done_3',
      categoryId: 'cat_wellness',
      durationMinutes: 20,
      mode: 'focus',
      endedAt: getTimestampDaysAgo(3, 8),
    },
    {
      id: 'fs_7',
      taskId: 'task_done_4',
      categoryId: 'cat_personal',
      durationMinutes: 25,
      mode: 'focus',
      endedAt: getTimestampDaysAgo(4, 19),
    },
    {
      id: 'fs_8',
      taskId: 'task_done_5',
      categoryId: 'cat_work',
      durationMinutes: 25,
      mode: 'focus',
      endedAt: getTimestampDaysAgo(5, 14),
    },
    {
      id: 'fs_9',
      taskId: 'task_done_5',
      categoryId: 'cat_work',
      durationMinutes: 25,
      mode: 'focus',
      endedAt: getTimestampDaysAgo(5, 15),
    },
  ];

  return {
    categories,
    tasks,
    focusSessions,
    preferences: { ...DEFAULT_PREFERENCES },
  };
}
