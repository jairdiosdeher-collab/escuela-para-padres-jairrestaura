import React, { useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { CourseModule, UserProgress } from '../../types';
import {
  CONVERSATION_SCENARIOS,
  PARENTING_STYLE_QUIZ,
  WEEKLY_CHALLENGES,
} from '../../data/interactiveToolsData';

interface SchoolViewProps {
  modules: CourseModule[];
  progress: UserProgress;
  selectedModuleId: string | null;
  onSelectModule: (id: string | null) => void;
  onToggleLesson: (lessonId: string) => void;
  onToggleExercise: (exerciseKey: string) => void;
  onSaveQuizScore: (moduleId: string, score: number, total: number) => void;
  onSaveReflection: (moduleId: string, prompt: string, response: string) => void;
  onToggleChallenge: (challengeId: string) => void;
  onSaveParentingQuiz: (profileTitle: string, summary: string) => void;
}

export const SchoolView: React.FC<SchoolViewProps> = ({
  modules,
  progress,
  selectedModuleId,
  onSelectModule,
  onToggleLesson,
  onToggleExercise,
  onSaveQuizScore,
  onSaveReflection,
  onToggleChallenge,
  onSaveParentingQuiz,
}) => {
  const [schoolTab, setSchoolTab] = useState<'modulos' | 'simulador' | 'cuestionario' | 'retos'>('modulos');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');

  // Module quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Module reflection draft
  const [reflectionDrafts, setReflectionDrafts] = useState<Record<string, string>>({});
  const [reflectionSavedNotice, setReflectionSavedNotice] = useState<string | null>(null);

  // Conversation simulator state
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);

  // Parenting style quiz state
  const [styleAnswers, setStyleAnswers] = useState<Record<string, 'vinculo' | 'estructura' | 'autonomia'>>({});

  const activeModule = modules.find((m) => m.id === selectedModuleId) || null;

  const categories = ['Todas', ...Array.from(new Set(modules.map((m) => m.category)))];
  const filteredModules =
    categoryFilter === 'Todas' ? modules : modules.filter((m) => m.category === categoryFilter);

  if (activeModule) {
    const completedLessonsInModule = activeModule.lessons.filter((l) =>
      progress.completedLessonIds.includes(l.id)
    ).length;
    const savedQuiz = progress.quizScores[activeModule.id];

    return (
      <div className="space-y-8 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              onSelectModule(null);
              setQuizAnswers({});
              setQuizSubmitted(false);
            }}
            className="inline-flex items-center gap-2 text-sm font-medium text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al plan de estudios
          </button>
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
            Módulo {String(activeModule.number).padStart(2, '0')} · {completedLessonsInModule}/{activeModule.lessons.length} lecciones completadas
          </div>
        </div>

        {/* Module Header */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span>Módulo {activeModule.number}</span>
            <span aria-hidden="true"> · </span>
            <span>{activeModule.category}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            {activeModule.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {activeModule.subtitle}
          </p>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Objetivos de aprendizaje
            </h2>
            <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc list-inside">
              {activeModule.objectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Lessons */}
        <section className="space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Lecciones del módulo
          </h2>
          <div className="space-y-4">
            {activeModule.lessons.map((lesson, idx) => {
              const isDone = progress.completedLessonIds.includes(lesson.id);
              return (
                <article
                  key={lesson.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                        Lección {idx + 1} · {lesson.durationMinutes} min de lectura
                      </div>
                      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                        {lesson.title}
                      </h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{lesson.summary}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleLesson(lesson.id)}
                      className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isDone
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                          : 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {isDone ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                      {isDone ? 'Completada' : 'Marcar lección'}
                    </button>
                  </div>

                  <div className="space-y-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl">
                    {lesson.content.map((p, pIdx) => (
                      <p key={pIdx}>{p}</p>
                    ))}
                  </div>

                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/70 px-4 py-3 text-sm text-slate-800 dark:text-slate-200">
                    <strong className="font-semibold text-emerald-800 dark:text-emerald-400">Principio clave: </strong>
                    {lesson.keyPrinciple}
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Case Example & Family Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Estudio de caso · {activeModule.caseExample.disclaimer}
            </div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              {activeModule.caseExample.title}
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>Situación:</strong> {activeModule.caseExample.scenario}
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              <strong>Mirada formativa:</strong> {activeModule.caseExample.analysis}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
            <div className="text-xs text-slate-500 dark:text-slate-400">Actividad para compartir en casa</div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              {activeModule.familyActivity.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {activeModule.familyActivity.description}
            </p>
            <ol className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
              {activeModule.familyActivity.steps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
        </section>

        {/* Practical Exercises + Reflection Questions */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              Ejercicios prácticos para el hogar
            </h2>
            <div className="space-y-2.5">
              {activeModule.practicalExercises.map((ex, idx) => {
                const key = `${activeModule.id}-ex-${idx}`;
                const checked = progress.completedExerciseKeys.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => onToggleExercise(key)}
                    className="w-full text-left flex items-start gap-3 rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    {checked ? (
                      <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-700 dark:text-emerald-400 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 shrink-0 text-slate-400 mt-0.5" />
                    )}
                    <span className={`text-sm ${checked ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                      {ex}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                Lecturas recomendadas
              </h3>
              <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {activeModule.readingRecommendations.map((book, idx) => (
                  <li key={idx}>
                    <strong>{book.title}</strong> — {book.author}. <span className="text-slate-500 dark:text-slate-400">{book.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              Preguntas de reflexión personal
            </h2>
            {activeModule.reflectionQuestions.map((q, idx) => {
              const draftKey = `${activeModule.id}-q-${idx}`;
              const val = reflectionDrafts[draftKey] ?? '';
              return (
                <div key={draftKey} className="space-y-2">
                  <label htmlFor={draftKey} className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                    {idx + 1}. {q}
                  </label>
                  <textarea
                    id={draftKey}
                    rows={3}
                    value={val}
                    onChange={(e) => setReflectionDrafts((prev) => ({ ...prev, [draftKey]: e.target.value }))}
                    placeholder="Escribe tu reflexión para guardarla en tu diario familiar..."
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-emerald-700 dark:text-emerald-400">
                      {reflectionSavedNotice === draftKey ? 'Guardado en tu diario familiar' : ''}
                    </span>
                    <button
                      type="button"
                      disabled={!val.trim()}
                      onClick={() => {
                        onSaveReflection(activeModule.id, q, val.trim());
                        setReflectionDrafts((prev) => ({ ...prev, [draftKey]: '' }));
                        setReflectionSavedNotice(draftKey);
                        setTimeout(() => setReflectionSavedNotice(null), 3000);
                      }}
                      className="rounded-lg bg-emerald-800 disabled:opacity-40 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer"
                    >
                      Guardar en mi diario
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Knowledge Evaluation Quiz */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                Evaluación de conocimientos del módulo
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Actividad formativa para afianzar los principios aprendidos.
              </p>
            </div>
            {savedQuiz && (
              <span className="text-xs font-mono-num font-medium text-emerald-800 dark:text-emerald-400">
                Último resultado guardado: {savedQuiz.score}/{savedQuiz.total}
              </span>
            )}
          </div>

          <div className="space-y-6">
            {activeModule.quiz.map((item, qIdx) => (
              <div key={item.id} className="space-y-2.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {qIdx + 1}. {item.question}
                </p>
                <div className="space-y-2">
                  {item.options.map((opt, oIdx) => {
                    const selected = quizAnswers[item.id] === oIdx;
                    const isCorrect = oIdx === item.correctIndex;
                    let borderClass = 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50';
                    if (quizSubmitted) {
                      if (isCorrect) {
                        borderClass = 'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40';
                      } else if (selected) {
                        borderClass = 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/40';
                      }
                    } else if (selected) {
                      borderClass = 'border-emerald-700 bg-emerald-50/50 dark:bg-emerald-950/30';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        disabled={quizSubmitted}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [item.id]: oIdx }))}
                        className={`w-full text-left rounded-lg border px-4 py-3 text-sm text-slate-800 dark:text-slate-200 transition-colors cursor-pointer ${borderClass}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-lg px-3.5 py-2">
                    <strong>Explicación:</strong> {item.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {!quizSubmitted ? (
              <button
                type="button"
                disabled={Object.keys(quizAnswers).length < activeModule.quiz.length}
                onClick={() => {
                  const score = activeModule.quiz.reduce(
                    (acc, q) => (quizAnswers[q.id] === q.correctIndex ? acc + 1 : acc),
                    0
                  );
                  setQuizSubmitted(true);
                  onSaveQuizScore(activeModule.id, score, activeModule.quiz.length);
                }}
                className="rounded-lg bg-emerald-800 disabled:opacity-40 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer"
              >
                Evaluar respuestas
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Intentar nuevamente
              </button>
            )}
          </div>
        </section>
      </div>
    );
  }

  // School Overview + Interactive Learning Tools
  const activeScenario = CONVERSATION_SCENARIOS[activeScenarioIdx];
  const allStyleAnswered = Object.keys(styleAnswers).length === PARENTING_STYLE_QUIZ.length;

  const computeStyleProfile = () => {
    const counts = { vinculo: 0, estructura: 0, autonomia: 0 };
    Object.values(styleAnswers).forEach((d) => {
      counts[d] += 1;
    });
    if (counts.vinculo >= counts.estructura && counts.vinculo >= counts.autonomia) {
      return {
        title: 'Crianza enfocada en Vínculo y Contención',
        summary: 'Priorizas la escucha cercana y la calidez afectiva. Complementar ese amor con límites claros y predecibles fortalecerá aún más la seguridad en casa.',
      };
    }
    if (counts.estructura >= counts.vinculo && counts.estructura >= counts.autonomia) {
      return {
        title: 'Crianza enfocada en Estructura y Orden',
        summary: 'Valoras las rutinas claras y el respeto en casa. Acompañar las normas con validación emocional previa hará que tus hijos interioricen los límites con confianza.',
      };
    }
    return {
      title: 'Crianza enfocada en Autonomía y Responsabilidad',
      summary: 'Impulsas que tus hijos piensen, negocien y asuman decisiones acordes a su edad. Mantener momentos diarios de cercanía afectiva equilibrará su crecimiento.',
    };
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Sub-navigation */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
              Formación Integral · 10 Módulos y Talleres Prácticos
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
              Escuela para Padres y Herramientas de Aprendizaje
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Avanza por los diez módulos formativos o entrena habilidades concretas en el simulador de conversaciones,
              el cuestionario reflexivo y los retos semanales.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-2">
              {(
                [
                  { id: 'modulos', label: '10 Módulos Formativos' },
                  { id: 'simulador', label: 'Simulador de Conversaciones' },
                  { id: 'cuestionario', label: 'Cuestionario de Crianza' },
                  { id: 'retos', label: 'Retos Semanales' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSchoolTab(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    schoolTab === tab.id
                      ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 h-44 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src="/src/assets/images/module_parenting_roots_1796688864930.jpg"
              alt="Cuaderno abierto con rama de olivo y taza de té en mesa de madera"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {schoolTab === 'modulos' && (
        <section className="space-y-5">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredModules.map((mod) => {
              const completedCount = mod.lessons.filter((l) =>
                progress.completedLessonIds.includes(l.id)
              ).length;
              const quizDone = progress.quizScores[mod.id];

              return (
                <article
                  key={mod.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span>
                        Módulo {String(mod.number).padStart(2, '0')} · {mod.category}
                      </span>
                      <span className="font-mono-num">
                        {completedCount}/{mod.lessons.length} lecciones
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                      {mod.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {mod.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                    <span className="text-xs text-slate-500 dark:text-slate-400 font-mono-num">
                      {quizDone ? `Evaluación: ${quizDone.score}/${quizDone.total}` : 'Evaluación pendiente'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectModule(mod.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Abrir módulo
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {schoolTab === 'simulador' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-3">
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <img
                src="/src/assets/images/module_communication_dialogue_1796688863925.jpg"
                alt="Padre conversando serenamente con su hija adolescente"
                referrerPolicy="no-referrer"
                className="h-44 w-full object-cover"
              />
              <div className="p-4 space-y-2">
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Escenarios de diálogo
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Elige una escena cotidiana y observa cómo distintas respuestas cambian la reacción emocional del hijo.
                </p>
              </div>
            </div>

            {CONVERSATION_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setActiveScenarioIdx(idx);
                  setSelectedChoiceIdx(null);
                }}
                className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                  idx === activeScenarioIdx
                    ? 'border-emerald-700 bg-emerald-50/50 dark:border-emerald-500 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">{sc.ageGroup}</div>
                <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center justify-between">
                  <span>{sc.title}</span>
                  <ChevronRight className="w-4 h-4 shrink-0" />
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Simulación práctica · {activeScenario.ageGroup}
              </div>
              <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                {activeScenario.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeScenario.context}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-5 space-y-1.5">
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Estado emocional: {activeScenario.node.emotionLabel}</span>
              </div>
              <p className="text-base font-medium text-slate-900 dark:text-slate-100">
                {activeScenario.node.childStatement}
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                ¿Cómo decides responder en este momento?
              </p>
              {activeScenario.node.choices.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedChoiceIdx(idx)}
                  className={`w-full text-left rounded-xl border p-4 text-sm transition-colors cursor-pointer ${
                    selectedChoiceIdx === idx
                      ? 'border-emerald-700 bg-emerald-50/60 dark:border-emerald-500 dark:bg-emerald-950/30 text-slate-900 dark:text-slate-100'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  {ch.label}
                </button>
              ))}
            </div>

            {selectedChoiceIdx !== null && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-5 space-y-3">
                <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                  Estilo observado: {activeScenario.node.choices[selectedChoiceIdx].style}
                </div>
                <p className="text-sm text-slate-800 dark:text-slate-200">
                  <strong>Reacción probable en casa:</strong>{' '}
                  {activeScenario.node.choices[selectedChoiceIdx].childReaction}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <strong>Análisis pedagógico:</strong>{' '}
                  {activeScenario.node.choices[selectedChoiceIdx].pedagogicalFeedback}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  <strong>Sugerencia práctica:</strong>{' '}
                  {activeScenario.node.choices[selectedChoiceIdx].nextTip}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {schoolTab === 'cuestionario' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6 max-w-4xl">
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Cuestionario reflexivo de crianza
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Este ejercicio no busca calificar ni juzgar tu labor, sino ayudarte a identificar tus fortalezas actuales y
              oportunidades de equilibrio.
            </p>
          </div>

          <div className="space-y-6">
            {PARENTING_STYLE_QUIZ.map((item, idx) => (
              <div key={item.id} className="space-y-2.5">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {idx + 1}. {item.question}
                </p>
                <div className="space-y-2">
                  {item.options.map((opt, oIdx) => {
                    const selected = styleAnswers[item.id] === opt.dimension;
                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => setStyleAnswers((prev) => ({ ...prev, [item.id]: opt.dimension }))}
                        className={`w-full text-left rounded-lg border px-4 py-3 text-sm transition-colors cursor-pointer ${
                          selected
                            ? 'border-emerald-700 bg-emerald-50/70 dark:border-emerald-500 dark:bg-emerald-950/30 text-slate-900 dark:text-slate-100'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        {opt.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!allStyleAnswered}
              onClick={() => {
                const res = computeStyleProfile();
                onSaveParentingQuiz(res.title, res.summary);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 disabled:opacity-40 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Ver orientación personalizada
            </button>
          </div>

          {progress.parentingQuizResult && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 p-5 space-y-2">
              <div className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
                Resultado guardado en tu perfil
              </div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {progress.parentingQuizResult.profileTitle}
              </h3>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {progress.parentingQuizResult.summary}
              </p>
            </div>
          )}
        </section>
      )}

      {schoolTab === 'retos' && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Retos semanales para practicar en familia
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Pequeños hábitos sostenidos transforman el ambiente del hogar.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {WEEKLY_CHALLENGES.map((ch) => {
              const done = progress.completedChallengeIds.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{ch.weekLabel}</div>
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {ch.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {ch.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setSchoolTab('modulos');
                        onSelectModule(ch.suggestedModuleId);
                      }}
                      className="text-xs font-medium text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      Ver módulo relacionado
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleChallenge(ch.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        done
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                          : 'bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                      {done ? 'Reto cumplido' : 'Marcar cumplido'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
