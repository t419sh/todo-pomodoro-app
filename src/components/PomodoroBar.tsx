import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { AppPreferences, Language, Task, TimerMode } from '../types/todo';
import { getTimerModeLabel, TRANSLATIONS } from '../i18n/translations';
import { playPomodoroBell } from '../utils/sound';

interface PomodoroBarProps {
  lang: Language;
  preferences: AppPreferences;
  activeTask: Task | null;
  focusTrigger: number;
  isOpen: boolean;
  onClose: () => void;
  onToggleSound: () => void;
  onCompleteSession: (payload: {
    taskId: string | null;
    categoryId: string | null;
    durationMinutes: number;
    mode: TimerMode;
  }) => void;
}

export function PomodoroBar({
  lang,
  preferences,
  activeTask,
  focusTrigger,
  isOpen,
  onClose,
  onToggleSound,
  onCompleteSession,
}: PomodoroBarProps) {
  const t = TRANSLATIONS[lang];
  const [mode, setMode] = useState<TimerMode>('focus');
  const [isRunning, setIsRunning] = useState(false);

  const getModeSeconds = (targetMode: TimerMode) => {
    if (targetMode === 'focus') return preferences.focusMinutes * 60;
    if (targetMode === 'shortBreak') return preferences.shortBreakMinutes * 60;
    return preferences.longBreakMinutes * 60;
  };

  const [secondsLeft, setSecondsLeft] = useState(() => getModeSeconds('focus'));
  const targetEndRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning) {
      setSecondsLeft(getModeSeconds(mode));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mode,
    preferences.focusMinutes,
    preferences.shortBreakMinutes,
    preferences.longBreakMinutes,
  ]);

  useEffect(() => {
    if (focusTrigger > 0 && activeTask && isOpen) {
      setMode('focus');
      const total = preferences.focusMinutes * 60;
      setSecondsLeft(total);
      targetEndRef.current = Date.now() + total * 1000;
      setIsRunning(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusTrigger]);

  useEffect(() => {
    if (!isRunning) {
      targetEndRef.current = null;
      return;
    }

    if (!targetEndRef.current) {
      targetEndRef.current = Date.now() + secondsLeft * 1000;
    }

    const interval = window.setInterval(() => {
      if (!targetEndRef.current) return;
      const remaining = Math.max(
        0,
        Math.ceil((targetEndRef.current - Date.now()) / 1000),
      );
      setSecondsLeft(remaining);

      if (remaining <= 0) {
        window.clearInterval(interval);
        setIsRunning(false);
        targetEndRef.current = null;
        playPomodoroBell(preferences.soundEnabled);

        const completedMinutes =
          mode === 'focus'
            ? preferences.focusMinutes
            : mode === 'shortBreak'
              ? preferences.shortBreakMinutes
              : preferences.longBreakMinutes;

        onCompleteSession({
          taskId: activeTask?.id ?? null,
          categoryId: activeTask?.categoryId ?? null,
          durationMinutes: completedMinutes,
          mode,
        });

        const nextMode: TimerMode = mode === 'focus' ? 'shortBreak' : 'focus';
        setMode(nextMode);
        setSecondsLeft(getModeSeconds(nextMode));
      }
    }, 250);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, mode, activeTask?.id, preferences.soundEnabled]);

  if (!isOpen) return null;

  const totalSeconds = Math.max(1, getModeSeconds(mode));
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const progressPct = Math.min(100, Math.round((elapsedSeconds / totalSeconds) * 100));

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleToggleRun = () => {
    if (isRunning) {
      setIsRunning(false);
      targetEndRef.current = null;
    } else {
      targetEndRef.current = Date.now() + secondsLeft * 1000;
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    targetEndRef.current = null;
    setSecondsLeft(getModeSeconds(mode));
  };

  const handleSwitchMode = (nextMode: TimerMode) => {
    setIsRunning(false);
    targetEndRef.current = null;
    setMode(nextMode);
    setSecondsLeft(getModeSeconds(nextMode));
  };

  const handleLogEarly = () => {
    const minutesSpent = Math.max(1, Math.round(elapsedSeconds / 60));
    setIsRunning(false);
    targetEndRef.current = null;
    playPomodoroBell(preferences.soundEnabled);
    onCompleteSession({
      taskId: activeTask?.id ?? null,
      categoryId: activeTask?.categoryId ?? null,
      durationMinutes: minutesSpent,
      mode,
    });
    setSecondsLeft(getModeSeconds(mode));
  };

  return (
    <div className="sticky bottom-4 z-30 mx-auto w-full max-w-[920px] px-4">
      <div className="overflow-hidden rounded-2xl border border-[#CBD5E1] bg-[#FFFFFF] shadow-lg">
        <div className="h-1 w-full bg-[#F1F4F9]">
          <div
            className="h-full bg-[#2563EB] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center rounded-lg bg-[#F1F4F9] p-0.5 text-xs">
                {(['focus', 'shortBreak', 'longBreak'] as TimerMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleSwitchMode(m)}
                    className={`rounded-md px-2.5 py-1 font-medium transition-colors whitespace-nowrap ${
                      mode === m
                        ? 'bg-[#FFFFFF] text-[#0F172A] shadow-xs'
                        : 'text-[#64748B] hover:text-[#0F172A]'
                    }`}
                  >
                    {getTimerModeLabel(m, lang)}
                  </button>
                ))}
              </div>
            </div>
            <p className="truncate text-xs text-[#64748B]">
              {activeTask ? activeTask.title : t.pomodoro.noTaskSelected}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span
              className="font-mono text-2xl font-semibold tracking-tight text-[#0F172A] tabular-nums px-2"
              dir="ltr"
            >
              {mins}:{secs}
            </span>

            <button
              type="button"
              onClick={handleToggleRun}
              className="flex h-10 items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 text-xs font-medium text-white hover:bg-[#1D4ED8] transition-colors whitespace-nowrap"
            >
              {isRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>{t.pomodoro.pause}</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>{t.pomodoro.start}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              title={t.pomodoro.reset}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E7EB] text-[#64748B] hover:bg-[#F7F8FA] hover:text-[#0F172A] transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            {elapsedSeconds >= 30 && mode === 'focus' && (
              <button
                type="button"
                onClick={handleLogEarly}
                title={t.pomodoro.completeEarly}
                className="flex h-10 items-center gap-1 rounded-lg border border-[#E5E7EB] px-3 text-xs font-medium text-[#16A34A] hover:bg-[#F0FDF4] transition-colors whitespace-nowrap"
              >
                <Check className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.pomodoro.completeEarly}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleSound}
              title={preferences.soundEnabled ? t.pomodoro.soundOn : t.pomodoro.soundOff}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F7F8FA] hover:text-[#0F172A] transition-colors"
            >
              {preferences.soundEnabled ? (
                <Volume2 className="h-4 w-4" />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setIsRunning(false);
                targetEndRef.current = null;
                onClose();
              }}
              title={t.pomodoro.close}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F7F8FA] hover:text-[#0F172A] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
