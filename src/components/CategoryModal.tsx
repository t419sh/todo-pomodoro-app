import { useState, type FormEvent } from 'react';
import { Trash2, X } from 'lucide-react';
import type { Category, Language } from '../types/todo';
import { TRANSLATIONS } from '../i18n/translations';

const COLOR_SWATCHES = [
  '#2563EB',
  '#0D9488',
  '#16A34A',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#0284C7',
  '#475569',
];

interface CategoryModalProps {
  lang: Language;
  category: Category | null;
  onSave: (payload: {
    id?: string;
    nameFa: string;
    nameEn: string;
    color: string;
  }) => void;
  onDelete?: (categoryId: string) => void;
  onClose: () => void;
}

export function CategoryModal({
  lang,
  category,
  onSave,
  onDelete,
  onClose,
}: CategoryModalProps) {
  const t = TRANSLATIONS[lang];
  const [nameFa, setNameFa] = useState(category?.nameFa ?? '');
  const [nameEn, setNameEn] = useState(category?.nameEn ?? '');
  const [color, setColor] = useState(category?.color ?? COLOR_SWATCHES[0]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const fa = nameFa.trim();
    const en = nameEn.trim();
    if (!fa && !en) return;
    onSave({
      id: category?.id,
      nameFa: fa || en,
      nameEn: en || fa,
      color,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/30 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-2xl border border-[#E5E7EB] bg-[#FFFFFF] p-5 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
          <h2 className="text-base font-semibold text-[#0F172A]">
            {category ? t.categoryModal.editTitle : t.categoryModal.createTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] hover:bg-[#F1F4F9] hover:text-[#0F172A]"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {lang === 'fa' ? (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                  {t.categoryModal.nameFaLabel}
                </label>
                <input
                  type="text"
                  autoFocus
                  value={nameFa}
                  onChange={(e) => setNameFa(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                  {t.categoryModal.nameEnLabel}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                  {t.categoryModal.nameEnLabel}
                </label>
                <input
                  type="text"
                  autoFocus
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#475569]">
                  {t.categoryModal.nameFaLabel}
                </label>
                <input
                  type="text"
                  dir="rtl"
                  value={nameFa}
                  onChange={(e) => setNameFa(e.target.value)}
                  className="w-full rounded-lg border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-sm text-[#0F172A] focus:border-[#2563EB] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-2 block text-xs font-medium text-[#475569]">
              {t.categoryModal.colorLabel}
            </label>
            <div className="flex flex-wrap gap-2.5">
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  className={`h-7 w-7 rounded-lg transition-transform ${
                    color === swatch
                      ? 'ring-2 ring-[#0F172A] ring-offset-2 scale-105'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: swatch }}
                  aria-label={`Select color ${swatch}`}
                />
              ))}
            </div>
          </div>

          {category && onDelete && (
            <div className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[#991B1B]">{t.categoryModal.deleteHint}</p>
                <button
                  type="button"
                  onClick={() => onDelete(category.id)}
                  className="flex shrink-0 items-center gap-1 rounded-md bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-medium text-[#DC2626] border border-[#FECACA] hover:bg-[#FEE2E2] whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{t.categoryModal.delete}</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-[#E5E7EB] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-xs font-medium text-[#64748B] hover:bg-[#F1F4F9] hover:text-[#0F172A] whitespace-nowrap"
            >
              {t.categoryModal.cancel}
            </button>
            <button
              type="submit"
              disabled={!nameFa.trim() && !nameEn.trim()}
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-40 whitespace-nowrap"
            >
              {t.categoryModal.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
