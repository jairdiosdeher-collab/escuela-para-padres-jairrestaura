import React, { useState } from 'react';
import { Award, BookOpen, CheckCircle2, Plus, Printer, Trash2 } from 'lucide-react';
import { AdminSettings, CourseModule, ReflectionJournalEntry, UserProgress } from '../../types';
import { WEEKLY_CHALLENGES } from '../../data/interactiveToolsData';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface ProgressViewProps {
  modules: CourseModule[];
  progress: UserProgress;
  reflections: ReflectionJournalEntry[];
  participantName: string;
  adminSettings: AdminSettings;
  onUpdateParticipantName: (name: string) => void;
  onSaveReflection: (moduleId: string | undefined, prompt: string, response: string) => void;
  onDeleteReflection: (id: string) => void;
  onOpenModule: (moduleId: string) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({
  modules,
  progress,
  reflections,
  participantName,
  adminSettings,
  onUpdateParticipantName,
  onSaveReflection,
  onDeleteReflection,
  onOpenModule,
}) => {
  const [journalPrompt, setJournalPrompt] = useState('Reflexión libre de mi hogar');
  const [journalResponse, setJournalResponse] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const completedLessons = progress.completedLessonIds.length;
  const completionPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const completedQuizzes = Object.keys(progress.quizScores).length;
  const completedExercises = progress.completedExerciseKeys.length;
  const completedChallenges = progress.completedChallengeIds.length;

  const eligibleForCertificate =
    adminSettings.certificatesEnabled &&
    completionPercent >= adminSettings.minCompletionPercentForCertificate;

  return (
    <div className="space-y-8 pb-12">
      {/* Progress Overview */}
      <section className="no-print rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
              Seguimiento Académico y Diario Familiar
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
              Mi Progreso en la Escuela
            </h1>
          </div>
          <div className="text-left sm:text-right">
            <span className="font-mono-num text-3xl font-bold text-emerald-800 dark:text-emerald-400">
              {completionPercent}%
            </span>
            <p className="text-xs text-slate-500 dark:text-slate-400">avance en lecciones</p>
          </div>
        </div>

        <div
          role="progressbar"
          aria-label="Porcentaje de avance en lecciones"
          aria-valuenow={completionPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
        >
          <div
            className="h-full bg-emerald-700 dark:bg-emerald-500 transition-all duration-300"
            style={{ width: `${completionPercent}%` }}
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Lecciones completadas</p>
            <p className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {completedLessons} / {totalLessons}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Evaluaciones aprobadas</p>
            <p className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {completedQuizzes} / {modules.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Ejercicios en el hogar</p>
            <p className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {completedExercises}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">Retos semanales</p>
            <p className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
              {completedChallenges} / {WEEKLY_CHALLENGES.length}
            </p>
          </div>
        </div>
      </section>

      {/* Module Breakdown + Reflection Diary */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Modules table */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Estado por módulo
          </h2>
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {modules.map((m) => {
              const done = m.lessons.filter((l) => progress.completedLessonIds.includes(l.id)).length;
              const quiz = progress.quizScores[m.id];
              return (
                <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenModule(m.id)}
                      className="text-left text-sm font-medium text-slate-900 dark:text-slate-100 hover:text-emerald-800 dark:hover:text-emerald-400 truncate block cursor-pointer"
                    >
                      {String(m.number).padStart(2, '0')}. {m.title}
                    </button>
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                      Lecciones: {done}/{m.lessons.length}
                      {quiz ? ` · Evaluación: ${quiz.score}/${quiz.total}` : ''}
                    </p>
                  </div>
                  {done === m.lessons.length && m.lessons.length > 0 ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                  ) : (
                    <BookOpen className="w-4 h-4 shrink-0 text-slate-400" />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Family Reflection Diary */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Diario de reflexión familiar
          </h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!journalResponse.trim()) return;
              onSaveReflection(undefined, journalPrompt.trim() || 'Reflexión familiar', journalResponse.trim());
              setJournalResponse('');
            }}
            className="space-y-3"
          >
            <div>
              <label htmlFor="journal-prompt" className="sr-only">
                Tema o pregunta de reflexión
              </label>
              <input
                id="journal-prompt"
                type="text"
                value={journalPrompt}
                onChange={(e) => setJournalPrompt(e.target.value)}
                placeholder="Tema o pregunta de reflexión"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="journal-response" className="sr-only">
                Tu reflexión familiar
              </label>
              <textarea
                id="journal-response"
                rows={3}
                required
                value={journalResponse}
                onChange={(e) => setJournalResponse(e.target.value)}
                placeholder="Anota un aprendizaje, momento valioso en casa o propósito semanal..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Guardar entrada
            </button>
          </form>

          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800 max-h-96 overflow-y-auto">
            {reflections.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tu diario está vacío. Guarda reflexiones desde los módulos o directamente aquí.
              </p>
            ) : (
              reflections.map((r) => (
                <article
                  key={r.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">{r.prompt}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                        {new Date(r.createdAt).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(r.id)}
                      className="text-red-600 hover:text-red-700 p-1 cursor-pointer"
                      aria-label="Eliminar reflexión"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {r.response}
                  </p>
                </article>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Certificate of Participation */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5">
        <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <Award className="w-6 h-6 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                Certificado de participación
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {adminSettings.certificatesEnabled
                  ? `Habilitado por Dirección Académica al alcanzar al menos ${adminSettings.minCompletionPercentForCertificate}% de avance en lecciones.`
                  : 'Actualmente deshabilitado desde el Panel Administrativo.'}
              </p>
            </div>
          </div>

          {eligibleForCertificate && participantName.trim() && (
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimir certificado
            </button>
          )}
        </div>

        {adminSettings.certificatesEnabled && (
          <div className="no-print max-w-md">
            <label htmlFor="certificate-participant-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Nombre completo para el certificado
            </label>
            <input
              id="certificate-participant-name"
              type="text"
              value={participantName}
              onChange={(e) => onUpdateParticipantName(e.target.value)}
              placeholder="Ej. Laura Patricia Mendoza"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
        )}

        {eligibleForCertificate ? (
          <div className="print-area rounded-xl border-2 border-amber-600/40 bg-slate-50 dark:bg-slate-950 p-8 sm:p-12 text-center space-y-5">
            <p className="text-xs font-semibold tracking-widest text-emerald-800 dark:text-emerald-400">
              {adminSettings.institutionName}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-50">
              Certificado de Participación Formativa
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">Se otorga el presente reconocimiento a</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white border-b border-slate-300 dark:border-slate-700 inline-block px-8 pb-2">
              {participantName.trim() || 'Escribe tu nombre arriba'}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
              Por su dedicación y compromiso en el fortalecimiento de la vida familiar, la comunicación afectiva y la
              construcción de legado generacional, completando el{' '}
              <span className="font-mono-num font-semibold">{completionPercent}%</span> del plan de estudios.
            </p>
            <div className="pt-6 flex flex-col sm:flex-row items-center justify-around gap-6 text-xs text-slate-600 dark:text-slate-400">
              <div>
                <div className="border-t border-slate-400 dark:border-slate-600 pt-2 px-6 font-semibold text-slate-800 dark:text-slate-200">
                  {adminSettings.directorName}
                </div>
                <p>Dirección Académica</p>
              </div>
              <div>
                <div className="border-t border-slate-400 dark:border-slate-600 pt-2 px-6 font-mono-num font-semibold text-slate-800 dark:text-slate-200">
                  {new Date().toLocaleDateString('es-ES')}
                </div>
                <p>Fecha de emisión</p>
              </div>
            </div>
          </div>
        ) : adminSettings.certificatesEnabled ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Te falta completar un{' '}
            <span className="font-mono-num font-semibold">
              {Math.max(0, adminSettings.minCompletionPercentForCertificate - completionPercent)}%
            </span>{' '}
            adicional de lecciones para habilitar tu certificado imprimible.
          </p>
        ) : null}
      </section>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="¿Eliminar entrada del diario?"
        description="Se eliminará esta reflexión de tu diario familiar local."
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (confirmDeleteId) onDeleteReflection(confirmDeleteId);
          setConfirmDeleteId(null);
        }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
};
