import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Database,
  FolderPlus,
  Inbox,
  Pencil,
  Sun,
  X,
} from 'lucide-react';
import type { Category, Language, SmartView } from '../types/todo';
import { formatNumber, TRANSLATIONS } from '../i18n/translations';

export type ActiveNav =
  | { type: 'smart'; view: SmartView }
  | { type: 'category'; categoryId: string };

interface SidebarProps {
  lang: Language;
  activeNav: ActiveNav;
  onSelectNav: (nav: ActiveNav) => void;
  categories: Category[];
  counts: {
    inbox: number;
    today: number;
    upcoming: number;
    completed: number;
    byCategory: Record<string, number>;
  };
  onNewCategory: () => void;
  onEditCategory: (category: Category) => void;
  onOpenBackup: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  lang,
  activeNav,
  onSelectNav,
  categories,
  counts,
  onNewCategory,
  onEditCategory,
  onOpenBackup,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const t = TRANSLATIONS[lang];

  const smartItems: Array<{
    view: SmartView;
    label: string;
    count?: number;
    icon: typeof Inbox;
    iconColor: string;
  }> = [
    {
      view: 'inbox',
      label: t.views.inbox,
      count: counts.inbox,
      icon: Inbox,
      iconColor: 'text-sky-600',
    },
    {
      view: 'today',
      label: t.views.today,
      count: counts.today,
      icon: Sun,
      iconColor: 'text-amber-500',
    },
    {
      view: 'upcoming',
      label: t.views.upcoming,
      count: counts.upcoming,
      icon: CalendarClock,
      iconColor: 'text-rose-500',
    },
    {
      view: 'completed',
      label: t.views.completed,
      count: counts.completed,
      icon: CheckCircle2,
      iconColor: 'text-emerald-600',
    },
    {
      view: 'insights',
      label: t.views.insights,
      icon: BarChart3,
      iconColor: 'text-blue-600',
    },
  ];

  const handleNavClick = (nav: ActiveNav) => {
    onSelectNav(nav);
    onCloseMobile();
  };

  const sidebarContent = (
    <aside className="flex h-full w-[260px] flex-col border-e border-[#E5E7EB] bg-[#FFFFFF] select-none">
      {/* Brand Zone */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold tracking-tight text-[#0F172A] whitespace-nowrap">
              {t.brand}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[#64748B] truncate">{t.brandSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F4F9] hover:text-[#0F172A] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Lists */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-6">
        <div>
          <div className="px-2.5 pb-1.5 text-xs font-medium text-[#64748B]">
            {t.sidebar.smartLists}
          </div>
          <div className="space-y-0.5">
            {smartItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                activeNav.type === 'smart' && activeNav.view === item.view;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNavClick({ type: 'smart', view: item.view })}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm font-medium transition-colors min-h-[40px] ${
                    isActive
                      ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                      : 'text-[#0F172A] hover:bg-[#F7F8FA]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#2563EB]' : item.iconColor
                      }`}
                    />
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && item.count > 0 && (
                    <span
                      className={`font-mono text-xs tabular-nums shrink-0 ${
                        isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
                      }`}
                    >
                      {formatNumber(item.count, lang)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Categories */}
        <div>
          <div className="flex items-center justify-between px-2.5 pb-1.5">
            <span className="text-xs font-medium text-[#64748B]">
              {t.sidebar.categories}
            </span>
            <button
              type="button"
              onClick={onNewCategory}
              title={t.sidebar.newCategory}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#64748B] hover:bg-[#F1F4F9] hover:text-[#0F172A] transition-colors"
            >
              <FolderPlus className="h-3.5 w-3.5" />
            </button>
          </div>

          {categories.length === 0 ? (
            <p className="px-2.5 py-2 text-xs text-[#64748B]">
              {t.sidebar.noCategories}
            </p>
          ) : (
            <div className="space-y-0.5">
              {categories.map((cat) => {
                const isActive =
                  activeNav.type === 'category' && activeNav.categoryId === cat.id;
                const catName =
                  lang === 'fa' ? cat.nameFa || cat.nameEn : cat.nameEn || cat.nameFa;
                const count = counts.byCategory[cat.id] ?? 0;

                return (
                  <div
                    key={cat.id}
                    className={`group flex items-center justify-between rounded-lg transition-colors min-h-[40px] ${
                      isActive
                        ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                        : 'text-[#0F172A] hover:bg-[#F7F8FA]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        handleNavClick({ type: 'category', categoryId: cat.id })
                      }
                      className="flex flex-1 items-center gap-2.5 px-2.5 py-2 text-sm font-medium min-w-0 text-start"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-[3px] shrink-0"
                        style={{ backgroundColor: cat.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{catName}</span>
                    </button>

                    <div className="flex items-center gap-1 pe-2 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditCategory(cat);
                        }}
                        aria-label={`Edit ${catName}`}
                        className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 flex h-7 w-7 items-center justify-center rounded text-[#64748B] hover:bg-[#E5E7EB]/60 hover:text-[#0F172A] transition-opacity"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>
                      {count > 0 && (
                        <span
                          className={`font-mono text-xs tabular-nums ${
                            isActive ? 'text-[#2563EB]' : 'text-[#64748B]'
                          }`}
                        >
                          {formatNumber(count, lang)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={onNewCategory}
            className="mt-1.5 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-[#64748B] hover:bg-[#F7F8FA] hover:text-[#0F172A] transition-colors whitespace-nowrap"
          >
            <FolderPlus className="h-3.5 w-3.5 shrink-0" />
            <span>{t.sidebar.newCategory}</span>
          </button>
        </div>
      </nav>

      {/* Bottom Data & Settings Action */}
      <div className="border-t border-[#E5E7EB] p-3">
        <button
          type="button"
          onClick={() => {
            onOpenBackup();
            onCloseMobile();
          }}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#475569] hover:bg-[#F7F8FA] hover:text-[#0F172A] transition-colors min-h-[40px] whitespace-nowrap"
        >
          <Database className="h-4 w-4 shrink-0 text-[#64748B]" />
          <span className="truncate">{t.sidebar.backupAndData}</span>
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block h-full shrink-0">{sidebarContent}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0F172A]/25 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-50 h-full shadow-xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
