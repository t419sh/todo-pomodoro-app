import { useRef, useState, type ChangeEvent } from 'react';
import { Download, RefreshCw, Trash2, Upload, X } from 'lucide-react';
import type { AppPreferences, DatabaseSnapshot, Language } from '../types/todo';
import { TRANSLATIONS } from '../i18n/translations';
import { exportDatabaseBackup, importDatabaseBackup } from '../db/indexedDb';
import { getLocalDateString } from '../db/seedData';

interface BackupSettingsModalProps {
  lang: Language;
  preferences: AppPreferences;
  onUpdatePreferences: (next: AppPreferences) => void;
  onRestoreSnapshot: (snapshot: DatabaseSnapshot) => void;
  onReseedSample: () => Promise<void>;
  onClearAll: () => Promise<void>;
  onClose: () => void;
}

export function BackupSettingsModal({
  lang,
  preferences,
  onUpdatePreferences,
  onRestoreSnapshot,
  onReseedSample,
  onClearAll,
  onClose,
}: BackupSettingsModalProps) {
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const handleExport = async () => {
    const backup = await exportDatabaseBackup();
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `raval-backup-${getLocalDateString(0)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', text: t.backupModal.exportSuccess });
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as unknown;
      const snapshot = await importDatabaseBackup(parsed);
      onRestoreSnapshot(snapshot);
      setFeedback({ type: 'ok', text: t.backupModal.importSuccess });
    } catch {
      setFeedback({ type: 'err', text: t.backupModal.importError });
    } finally {
      e.target.value = '';
    }
  };

  const handleReseed = async () => {
    await onReseedSample();
    setFeedback({ type: 'ok', text: t.backupModal.reseedSuccess });
  };

  const handleClear = async () => {
    await onClearAll();
    setFeedback({ type: 'ok', text: t.backupModal.clearSuccess });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/30 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-lg rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-5 shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] pb-3.5">
          <div>
            <h2 className="text-base font-semibold text-[#0F172A]">
              {t.backupModal.title}
            </h2>
            <p className="mt-1 text-xs text-[#64748B]">{t.backupModal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F4F9] hover:text-[#0F172A]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-5">
          {feedback && (
            <div
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                feedback.type === 'ok'
                  ? 'border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]'
                  : 'border-[#FECACA] bg-[#FEF2F2] text-[#DC2626]'
              }`}
            >
              {feedback.text}
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#0F172A]">
              {t.backupModal.timerSettings}
            </h3>
            <div className="grid grid-cols-3 gap-2.5">
              <label className="block">
                <span className="mb-1 block text-xs text-[#64748B]">
                  {t.backupModal.focusDuration}
                </span>
                <input
                  type="number"
                  min={5}
                  max={90}
                  value={preferences.focusMinutes}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...preferences,
                      focusMinutes: Math.max(5, Math.min(90, Number(e.target.value) || 25)),
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs text-[#64748B]">
                  {t.backupModal.shortBreakDuration}
                </span>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={preferences.shortBreakMinutes}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...preferences,
                      shortBreakMinutes: Math.max(
                        1,
                        Math.min(30, Number(e.target.value) || 5),
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs text-[#64748B]">
                  {t.backupModal.longBreakDuration}
                </span>
                <input
                  type="number"
                  min={5}
                  max={60}
                  value={preferences.longBreakMinutes}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...preferences,
                      longBreakMinutes: Math.max(
                        5,
                        Math.min(60, Number(e.target.value) || 15),
                      ),
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 font-mono text-sm text-[#0F172A] tabular-nums focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </label>
            </div>

            <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={preferences.soundEnabled}
                onChange={(e) =>
                  onUpdatePreferences({
                    ...preferences,
                    soundEnabled: e.target.checked,
                  })
                }
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
              />
              <span className="text-xs text-[#334155]">
                {t.backupModal.soundLabel}
              </span>
            </label>
          </div>

          <div className="border-t border-[#E5E7EB] pt-4 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#0F172A]">
              {t.backupModal.backupSection}
            </h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExport}
                className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F7F8FA] transition-colors whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-[#2563EB]" />
                <span>{t.backupModal.exportBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-2 text-xs font-medium text-[#0F172A] hover:bg-[#F7F8FA] transition-colors whitespace-nowrap"
              >
                <Upload className="h-3.5 w-3.5 text-[#0D9488]" />
                <span>{t.backupModal.importBtn}</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          <div className="border-t border-[#E5E7EB] pt-4 space-y-2.5">
            <h3 className="text-xs font-semibold text-[#0F172A]">
              {t.backupModal.dangerSection}
            </h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleReseed}
                className="flex items-center gap-2 rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3.5 py-2 text-xs font-medium text-[#334155] hover:bg-[#F1F4F9] transition-colors whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>{t.backupModal.reseedBtn}</span>
              </button>

              <button
                type="button"
                onClick={handleClear}
                className="flex items-center gap-2 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2 text-xs font-medium text-[#DC2626] hover:bg-[#FEE2E2] transition-colors whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{t.backupModal.clearAllBtn}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex justify-end border-t border-[#E5E7EB] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-medium text-white hover:bg-[#1E293B] whitespace-nowrap"
          >
            {t.backupModal.close}
          </button>
        </div>
      </div>
    </div>
  );
}
