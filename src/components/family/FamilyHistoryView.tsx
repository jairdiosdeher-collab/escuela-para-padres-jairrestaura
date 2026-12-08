import React, { useMemo, useState } from 'react';
import { Calendar, Edit3, Plus, Printer, Trash2 } from 'lucide-react';
import { FamilyHistoryEntry, HistoryCategory } from '../../types';
import { compressImageFile } from '../../utils/imageCompress';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface FamilyHistoryViewProps {
  entries: FamilyHistoryEntry[];
  onSaveEntry: (entry: FamilyHistoryEntry) => void;
  onDeleteEntry: (id: string) => void;
}

const CATEGORIES: HistoryCategory[] = [
  'Abuelos',
  'Infancia',
  'Tradición',
  'Enseñanza',
  'Acontecimiento',
];

export const FamilyHistoryView: React.FC<FamilyHistoryViewProps> = ({
  entries,
  onSaveEntry,
  onDeleteEntry,
}) => {
  const [filterCat, setFilterCat] = useState<'Todas' | HistoryCategory>('Todas');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [year, setYear] = useState('1985');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<HistoryCategory>('Abuelos');
  const [story, setStory] = useState('');
  const [lessonLearned, setLessonLearned] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sortedEntries = useMemo(() => {
    const base = filterCat === 'Todas' ? entries : entries.filter((e) => e.category === filterCat);
    return [...base].sort((a, b) => a.year.localeCompare(b.year));
  }, [entries, filterCat]);

  const resetForm = () => {
    setEditingId(null);
    setYear('1990');
    setTitle('');
    setCategory('Abuelos');
    setStory('');
    setLessonLearned('');
    setPhotoDataUrl(undefined);
    setPhotoError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !story.trim()) return;
    onSaveEntry({
      id: editingId || `hist-${Date.now()}`,
      year: year.trim() || 'Sin año',
      title: title.trim(),
      category,
      story: story.trim(),
      lessonLearned: lessonLearned.trim(),
      photoDataUrl,
      createdAt: new Date().toISOString(),
    });
    resetForm();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="no-print lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          {editingId ? 'Editar relato familiar' : 'Guardar relato o recuerdo familiar'}
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="hist-year" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Año o década
            </label>
            <input
              id="hist-year"
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              placeholder="Ej. 1968"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="hist-category" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Categoría
            </label>
            <select
              id="hist-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as HistoryCategory)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="hist-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Título del recuerdo *
          </label>
          <input
            id="hist-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Los domingos en casa de los abuelos"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>

        <div>
          <label htmlFor="hist-story" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Historia o tradición *
          </label>
          <textarea
            id="hist-story"
            rows={4}
            required
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder="Describe qué ocurrió, quiénes estaban y por qué marcó a tu familia..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>

        <div>
          <label htmlFor="hist-lesson" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Enseñanza que dejó en las generaciones
          </label>
          <input
            id="hist-lesson"
            type="text"
            value={lessonLearned}
            onChange={(e) => setLessonLearned(e.target.value)}
            placeholder="Ej. La hospitalidad y el valor del trabajo honesto"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="hist-photo" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            Fotografía opcional
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <input
              id="hist-photo"
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  setPhotoError(null);
                  const compressed = await compressImageFile(f, 360, 0.78);
                  setPhotoDataUrl(compressed);
                } catch (err) {
                  setPhotoError(err instanceof Error ? err.message : 'No se pudo procesar la fotografía.');
                }
              }}
              className="text-xs text-slate-600 dark:text-slate-300"
            />
            {photoDataUrl && (
              <button
                type="button"
                onClick={() => setPhotoDataUrl(undefined)}
                className="text-xs text-red-600 hover:underline cursor-pointer"
              >
                Quitar foto
              </button>
            )}
          </div>
          {photoError && <p role="alert" className="text-xs text-red-600">{photoError}</p>}
        </div>

        <div className="flex items-center gap-2 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editingId ? 'Actualizar relato' : 'Añadir a la línea de tiempo'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {/* Chronological Timeline */}
      <div className="print-area lg:col-span-7 space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(['Todas', ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCat(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  filterCat === cat
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          {sortedEntries.length > 0 && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir
            </button>
          )}
        </div>

        {sortedEntries.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
            <Calendar className="w-8 h-8 text-slate-400 mx-auto" />
            <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Línea de tiempo familiar
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Registra recuerdos de los abuelos, tradiciones del hogar y acontecimientos importantes para ordenarlos
              cronológicamente.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedEntries.map((item) => (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono-num font-semibold text-emerald-800 dark:text-emerald-400">
                        {item.year}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span>{item.category}</span>
                    </div>
                    <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {item.title}
                    </h4>
                  </div>
                  <div className="no-print flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setYear(item.year);
                        setTitle(item.title);
                        setCategory(item.category);
                        setStory(item.story);
                        setLessonLearned(item.lessonLearned);
                        setPhotoDataUrl(item.photoDataUrl);
                      }}
                      className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      aria-label="Editar relato"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(item.id)}
                      className="p-1.5 text-red-600 hover:text-red-700 cursor-pointer"
                      aria-label="Eliminar relato"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {item.photoDataUrl && (
                  <img
                    src={item.photoDataUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="max-h-56 rounded-lg object-cover"
                  />
                )}

                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {item.story}
                </p>

                {item.lessonLearned && (
                  <p className="text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3.5 py-2">
                    <strong>Enseñanza:</strong> {item.lessonLearned}
                  </p>
                )}
              </article>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="¿Eliminar este relato familiar?"
        description="Se eliminará permanentemente de tu línea de tiempo local."
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (confirmDeleteId) onDeleteEntry(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
};
