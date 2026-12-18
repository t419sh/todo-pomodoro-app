import { useMemo } from 'react';
import type { Category, FocusSession, Language, Task } from '../types/todo';
import { formatNumber, TRANSLATIONS } from '../i18n/translations';
import { computeWeeklyInsights } from '../utils/smartPriority';

interface WeeklyInsightsViewProps {
  lang: Language;
  tasks: Task[];
  categories: Category[];
  focusSessions: FocusSession[];
}

export function WeeklyInsightsView({
  lang,
  tasks,
  categories,
  focusSessions,
}: WeeklyInsightsViewProps) {
  const t = TRANSLATIONS[lang];

  const insights = useMemo(
    () => computeWeeklyInsights(tasks, categories, focusSessions, lang),
    [tasks, categories, focusSessions, lang],
  );

  const maxTasks = Math.max(1, ...insights.days.map((d) => d.completedCount));
  const maxMinutes = Math.max(15, ...insights.days.map((d) => d.focusMinutes));

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h2 className="text-lg font-semibold text-[#0F172A]">{t.insights.title}</h2>
        <p className="mt-0.5 text-sm text-[#64748B]">{t.insights.subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4">
          <div className="text-xs font-medium text-[#64748B]">
            {t.insights.completedTasksMetric}
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {formatNumber(insights.completedLast7Days, lang)}
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4">
          <div className="text-xs font-medium text-[#64748B]">
            {t.insights.focusMinutesMetric}
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="font-mono text-2xl font-semibold text-[#2563EB] tabular-nums">
              {formatNumber(insights.focusMinutesLast7Days, lang)}
            </span>
            <span className="text-xs text-[#64748B]">{t.insights.minutesUnit}</span>
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4">
          <div className="text-xs font-medium text-[#64748B]">
            {t.insights.completionRateMetric}
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#16A34A] tabular-nums">
            {formatNumber(insights.overallCompletionRate, lang)}%
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-4">
          <div className="text-xs font-medium text-[#64748B]">
            {t.insights.activeTasksMetric}
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-[#0F172A] tabular-nums">
            {formatNumber(insights.activeTasksCount, lang)}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h3 className="text-sm font-semibold text-[#0F172A]">
            {t.insights.dailyTrendTitle}
          </h3>
          <div className="flex items-center gap-4 text-xs text-[#64748B]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[#2563EB]" />
              <span>{t.insights.tasksLegend}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[#0D9488]" />
              <span>{t.insights.focusLegend}</span>
            </span>
          </div>
        </div>

        {insights.completedLast7Days === 0 && insights.focusMinutesLast7Days === 0 ? (
          <div className="py-12 text-center text-sm text-[#64748B]">
            {t.insights.noInsightsYet}
          </div>
        ) : (
          <div className="grid grid-cols-7 gap-2 sm:gap-4 pt-2">
            {insights.days.map((day) => {
              const taskBarHeight = Math.max(
                day.completedCount > 0 ? 12 : 3,
                Math.round((day.completedCount / maxTasks) * 120),
              );
              const focusBarHeight = Math.max(
                day.focusMinutes > 0 ? 12 : 3,
                Math.round((day.focusMinutes / maxMinutes) * 120),
              );

              return (
                <div
                  key={day.dateKey}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="flex h-[132px] items-end gap-1.5">
                    <div className="flex flex-col items-center gap-1">
                      {day.completedCount > 0 && (
                        <span className="font-mono text-[11px] text-[#2563EB] tabular-nums">
                          {formatNumber(day.completedCount, lang)}
                        </span>
                      )}
                      <div
                        className="w-3.5 sm:w-4 rounded-t-md bg-[#2563EB] transition-all duration-300"
                        style={{
                          height: `${taskBarHeight}px`,
                          opacity: day.completedCount > 0 ? 1 : 0.14,
                        }}
                        title={`${day.label}: ${day.completedCount} ${t.insights.tasksUnit}`}
                      />
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      {day.focusMinutes > 0 && (
                        <span className="font-mono text-[11px] text-[#0D9488] tabular-nums">
                          {formatNumber(day.focusMinutes, lang)}
                        </span>
                      )}
                      <div
                        className="w-3.5 sm:w-4 rounded-t-md bg-[#0D9488] transition-all duration-300"
                        style={{
                          height: `${focusBarHeight}px`,
                          opacity: day.focusMinutes > 0 ? 1 : 0.14,
                        }}
                        title={`${day.label}: ${day.focusMinutes} ${t.insights.minutesUnit}`}
                      />
                    </div>
                  </div>

                  <span className="text-xs font-medium text-[#64748B] whitespace-nowrap">
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] p-5">
        <h3 className="mb-4 text-sm font-semibold text-[#0F172A]">
          {t.insights.categoryBreakdownTitle}
        </h3>

        {insights.categoryStats.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#64748B]">
            {t.insights.noInsightsYet}
          </p>
        ) : (
          <div className="divide-y divide-[#E5E7EB]">
            {insights.categoryStats.map((cat) => {
              const total = cat.activeCount + cat.completedCount;
              const pct = total > 0 ? Math.round((cat.completedCount / total) * 100) : 0;

              return (
                <div
                  key={cat.categoryId ?? 'inbox'}
                  className="py-3.5 first:pt-0 last:pb-0 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-2.5 w-2.5 rounded-[3px] shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-sm font-medium text-[#0F172A] truncate">
                        {cat.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-[#64748B] font-mono tabular-nums">
                      <span>
                        {formatNumber(cat.completedCount, lang)}/{formatNumber(total, lang)}{' '}
                        {t.insights.completedLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#0D9488]">
                        {formatNumber(cat.focusMinutes, lang)} {t.insights.minutesUnit}
                      </span>
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F1F4F9]">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
