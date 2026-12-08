import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookPlus,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Megaphone,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { AdminSettings, Announcement, CourseModule, UserProgress } from '../../types';
import {
  isWhatsAppConfigured,
  sanitizeWhatsAppNumber,
  WHATSAPP_PASTOR_NUMBER,
} from '../../config/whatsapp';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface AdminViewProps {
  modules: CourseModule[];
  announcements: Announcement[];
  adminSettings: AdminSettings;
  progress: UserProgress;
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  onAddAnnouncement: (ann: Omit<Announcement, 'id' | 'date'>) => Announcement[];
  onDeleteAnnouncement: (id: string) => Announcement[];
  onUpdateAdminSettings: (settings: AdminSettings) => AdminSettings;
  onSaveCustomModule: (mod: CourseModule) => CourseModule[];
}

interface AdminAuthStatus {
  loading: boolean;
  backendAvailable: boolean;
  configured: boolean;
  viaEnv: boolean;
  authenticated: boolean;
}

export const AdminView: React.FC<AdminViewProps> = ({
  modules,
  announcements,
  adminSettings,
  progress,
  adminToken,
  onAdminTokenChange,
  onAddAnnouncement,
  onDeleteAnnouncement,
  onUpdateAdminSettings,
  onSaveCustomModule,
}) => {
  const [authStatus, setAuthStatus] = useState<AdminAuthStatus>({
    loading: true,
    backendAvailable: false,
    configured: false,
    viaEnv: false,
    authenticated: false,
  });

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [adminTab, setAdminTab] = useState<'cursos' | 'anuncios' | 'certificados' | 'estadisticas'>('cursos');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [confirmDeleteAnnId, setConfirmDeleteAnnId] = useState<string | null>(null);

  // Add lesson / quiz to existing module or create new module
  const [selectedModId, setSelectedModId] = useState<string>(modules[0]?.id || '');
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonSummary, setNewLessonSummary] = useState('');
  const [newLessonContent, setNewLessonContent] = useState('');
  const [newLessonPrinciple, setNewLessonPrinciple] = useState('');

  // New Quiz Question form
  const [newQuizQ, setNewQuizQ] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [quizExplanation, setQuizExplanation] = useState('');

  // New Course Module form
  const [newModTitle, setNewModTitle] = useState('');
  const [newModSubtitle, setNewModSubtitle] = useState('');
  const [newModCategory, setNewModCategory] = useState('Formación Complementaria');
  const [adminFeedback, setAdminFeedback] = useState<string | null>(null);

  const notify = (msg: string) => {
    setAdminFeedback(msg);
    setTimeout(() => setAdminFeedback(null), 4000);
  };

  const fetchAuthStatus = async (tokenOverride?: string | null) => {
    const activeToken = tokenOverride !== undefined ? tokenOverride : adminToken;
    try {
      const res = await fetch('/api/admin/status', {
        headers: activeToken ? { Authorization: `Bearer ${activeToken}` } : {},
      });
      if (!res.ok) {
        setAuthStatus({
          loading: false,
          backendAvailable: false,
          configured: false,
          viaEnv: false,
          authenticated: false,
        });
        return;
      }
      const data = (await res.json()) as {
        backendAvailable?: boolean;
        configured?: boolean;
        viaEnv?: boolean;
        authenticated?: boolean;
      };
      if (!data.authenticated && activeToken) {
        onAdminTokenChange(null);
      }
      setAuthStatus({
        loading: false,
        backendAvailable: Boolean(data.backendAvailable),
        configured: Boolean(data.configured),
        viaEnv: Boolean(data.viaEnv),
        authenticated: Boolean(data.authenticated),
      });
    } catch {
      setAuthStatus({
        loading: false,
        backendAvailable: false,
        configured: false,
        viaEnv: false,
        authenticated: false,
      });
    }
  };

  useEffect(() => {
    fetchAuthStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [adminToken]);

  const syncInstitutionalConfigToServer = async (payload: {
    announcements?: Announcement[];
    customModules?: CourseModule[];
    adminSettings?: AdminSettings;
  }) => {
    if (!adminToken) return;
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.status === 401) {
        onAdminTokenChange(null);
        setAuthError('Tu sesión administrativa expiró. Inicia sesión nuevamente.');
      }
    } catch {
      notify('Guardado localmente; no se pudo sincronizar con el servidor en este momento.');
    }
  };

  const handleClaimAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcodeInput.trim().length < 8) {
      setAuthError('La clave inicial debe tener al menos 8 caracteres.');
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError('Las claves ingresadas no coinciden.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'No se pudo registrar la clave administrativa.');
      } else {
        setPasscodeInput('');
        setConfirmPasscodeInput('');
        onAdminTokenChange(data.token);
        await fetchAuthStatus(data.token);
      }
    } catch {
      setAuthError('No fue posible conectar con el servidor de autenticación.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcodeInput.trim()) {
      setAuthError('Ingresa la clave administrativa.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Clave administrativa incorrecta.');
      } else {
        setPasscodeInput('');
        onAdminTokenChange(data.token);
        await fetchAuthStatus(data.token);
      }
    } catch {
      setAuthError('No fue posible verificar las credenciales en el servidor.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogoutAdmin = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    onAdminTokenChange(null);
    setAuthStatus((prev) => ({ ...prev, authenticated: false }));
  };

  // --- Unauthenticated / Loading / Static Guard ---
  if (authStatus.loading) {
    return (
      <div className="max-w-lg mx-auto my-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
        Verificando estado de autenticación administrativa...
      </div>
    );
  }

  if (!authStatus.backendAvailable) {
    return (
      <section className="max-w-xl mx-auto my-8 rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400">
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              Panel Administrativo protegido
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Por seguridad, el Panel Administrativo requiere verificación de credenciales en el servidor. Actualmente la
              aplicación está sin conexión o ejecutándose en un alojamiento estático sin servidor de autenticación
              activo, por lo que el acceso administrativo permanece bloqueado para visitantes.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pt-1">
              Los cursos, herramientas familiares, árbol genealógico, respaldo JSON y orientación local siguen
              funcionando normalmente sin ingresar al panel administrativo.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!authStatus.authenticated || !adminToken) {
    return (
      <section className="max-w-md mx-auto my-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-400">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
              Acceso restringido · Dirección Académica
            </p>
            <h1 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {authStatus.configured ? 'Iniciar sesión administrativa' : 'Configurar clave administrativa inicial'}
            </h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {authStatus.configured
            ? 'Ingresa la clave administrativa de JAIRRESTAURA para gestionar módulos, anuncios y certificados. Los visitantes no tienen acceso a estas funciones ni a datos privados de otras familias.'
            : 'Es la primera vez que se accede al Panel Administrativo sin una clave definida en variables de entorno (ADMIN_PASSCODE). Crea una clave inicial segura (mínimo 8 caracteres) que se cifrará en el servidor.'}
        </p>

        {authError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:text-red-200 flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={authStatus.configured ? handleLoginAdmin : handleClaimAdmin} className="space-y-4">
          <div>
            <label
              htmlFor="admin-passcode"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              {authStatus.configured ? 'Clave administrativa *' : 'Nueva clave administrativa (mín. 8 caracteres) *'}
            </label>
            <div className="relative">
              <input
                id="admin-passcode"
                type={showPasscode ? 'text' : 'password'}
                required
                minLength={authStatus.configured ? 1 : 8}
                maxLength={128}
                autoComplete={authStatus.configured ? 'current-password' : 'new-password'}
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-3.5 pr-10 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
              <button
                type="button"
                onClick={() => setShowPasscode((v) => !v)}
                aria-label={showPasscode ? 'Ocultar clave' : 'Mostrar clave'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer"
              >
                {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {!authStatus.configured && (
            <div>
              <label
                htmlFor="admin-passcode-confirm"
                className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Confirmar clave administrativa *
              </label>
              <input
                id="admin-passcode-confirm"
                type={showPasscode ? 'text' : 'password'}
                required
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                value={confirmPasscodeInput}
                onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={authSubmitting}
            className="w-full rounded-lg bg-emerald-800 disabled:opacity-50 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer"
          >
            {authSubmitting
              ? 'Verificando...'
              : authStatus.configured
                ? 'Ingresar al Panel Administrativo'
                : 'Guardar clave e ingresar'}
          </button>
        </form>
      </section>
    );
  }

  // --- Authenticated Admin Panel ---
  const targetModule = modules.find((m) => m.id === selectedModId) || modules[0];

  const handleAddLessonToModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetModule || !newLessonTitle.trim() || !newLessonContent.trim()) return;
    const updated: CourseModule = {
      ...targetModule,
      lessons: [
        ...targetModule.lessons,
        {
          id: `${targetModule.id}-l-${Date.now()}`,
          title: newLessonTitle.trim(),
          durationMinutes: 10,
          summary: newLessonSummary.trim() || 'Recurso formativo añadido por Dirección Académica.',
          content: newLessonContent
            .split('\n')
            .map((p) => p.trim())
            .filter(Boolean),
          keyPrinciple: newLessonPrinciple.trim() || 'La constancia amorosa fortalece el hogar.',
        },
      ],
    };
    const nextCustomModules = onSaveCustomModule(updated);
    syncInstitutionalConfigToServer({ customModules: nextCustomModules });
    setNewLessonTitle('');
    setNewLessonSummary('');
    setNewLessonContent('');
    setNewLessonPrinciple('');
    notify(`Lección añadida a "${targetModule.title}".`);
  };

  const handleAddQuizQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetModule || !newQuizQ.trim() || !optA.trim() || !optB.trim()) return;
    const options = [optA.trim(), optB.trim(), ...(optC.trim() ? [optC.trim()] : [])];
    const updated: CourseModule = {
      ...targetModule,
      quiz: [
        ...targetModule.quiz,
        {
          id: `${targetModule.id}-q-${Date.now()}`,
          question: newQuizQ.trim(),
          options,
          correctIndex: Math.min(correctIdx, options.length - 1),
          explanation: quizExplanation.trim() || 'Principio formativo de la Escuela para Padres – JAIRRESTAURA.',
        },
      ],
    };
    const nextCustomModules = onSaveCustomModule(updated);
    syncInstitutionalConfigToServer({ customModules: nextCustomModules });
    setNewQuizQ('');
    setOptA('');
    setOptB('');
    setOptC('');
    setQuizExplanation('');
    notify(`Pregunta añadida al cuestionario de "${targetModule.title}".`);
  };

  const handleCreateModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModTitle.trim()) return;
    const nextNum = modules.reduce((max, m) => Math.max(max, m.number), 0) + 1;
    const newMod: CourseModule = {
      id: `mod-custom-${Date.now()}`,
      number: nextNum,
      title: newModTitle.trim(),
      subtitle: newModSubtitle.trim() || 'Módulo formativo complementario.',
      category: newModCategory.trim() || 'Formación Complementaria',
      objectives: ['Aplicar herramientas prácticas para el fortalecimiento familiar.'],
      lessons: [
        {
          id: `custom-l-${Date.now()}`,
          title: 'Introducción al módulo',
          durationMinutes: 10,
          summary: 'Presentación de contenidos y principios base.',
          content: ['Contenido inicial preparado por la Dirección Académica de JAIRRESTAURA.'],
          keyPrinciple: 'Formar padres es transformar generaciones.',
        },
      ],
      caseExample: {
        title: 'Situación de estudio',
        disclaimer: 'Ejemplo ilustrativo pedagógico.',
        scenario: 'Escenario familiar cotidiano para analizar en grupo o en pareja.',
        analysis: 'Espacio de diálogo, escucha y establecimiento de acuerdos claros.',
      },
      practicalExercises: ['Conversar en familia sobre el tema central del módulo esta semana.'],
      reflectionQuestions: ['¿Qué cambio práctico puedo aplicar hoy en mi hogar?'],
      quiz: [
        {
          id: `custom-q-${Date.now()}`,
          question: '¿Cuál es el propósito principal de este módulo formativo?',
          options: [
            'Fortalecer la comunicación y los vínculos saludables en casa.',
            'Imponer normas sin diálogo.',
          ],
          correctIndex: 0,
          explanation: 'Cada módulo busca fortalecer el hogar con respeto, amor y límites sanos.',
        },
      ],
      readingRecommendations: [
        { title: 'Guía Práctica Familiar JAIRRESTAURA', author: 'Pastor Psicólogo Jair Hernández', note: 'Recurso de apoyo.' },
      ],
      familyActivity: {
        title: 'Conversatorio familiar',
        description: 'Compartir una enseñanza del módulo alrededor de la mesa.',
        steps: ['Elegir un día tranquilo.', 'Escucharse con respeto.'],
      },
    };
    const nextCustomModules = onSaveCustomModule(newMod);
    syncInstitutionalConfigToServer({ customModules: nextCustomModules });
    setSelectedModId(newMod.id);
    setNewModTitle('');
    setNewModSubtitle('');
    notify(`Módulo "${newMod.title}" creado.`);
  };

  const totalLessons = modules.reduce((acc, m) => acc + m.lessons.length, 0);
  const totalQuizQuestions = modules.reduce((acc, m) => acc + m.quiz.length, 0);

  return (
    <div className="space-y-8 pb-12">
      {/* Admin Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
              Dirección Académica · {adminSettings.directorName}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
              Panel Administrativo de la Escuela
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg px-3.5 py-2">
              <ShieldCheck className="w-4 h-4 text-emerald-800 dark:text-emerald-400 shrink-0" />
              <span>Sesión verificada · Sin acceso a datos privados de otras familias</span>
            </div>
            <button
              type="button"
              onClick={handleLogoutAdmin}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Cerrar sesión
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-2" role="tablist" aria-label="Secciones del panel administrativo">
          {(
            [
              { id: 'cursos', label: 'Cursos, lecciones y cuestionarios' },
              { id: 'anuncios', label: 'Anuncios académicos' },
              { id: 'certificados', label: 'Gestión de certificados' },
              { id: 'estadisticas', label: 'Estadísticas generales' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={adminTab === t.id}
              onClick={() => setAdminTab(t.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                adminTab === t.id
                  ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {adminFeedback && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 text-xs font-medium text-emerald-900 dark:text-emerald-200"
          >
            {adminFeedback}
          </div>
        )}
      </section>

      {/* Aviso de configuración WhatsApp Pastoral */}
      <section
        className={`rounded-xl border p-4 sm:p-5 flex items-start gap-3 text-xs sm:text-sm ${
          isWhatsAppConfigured()
            ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-950 dark:text-emerald-200'
            : 'border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200'
        }`}
      >
        {isWhatsAppConfigured() ? (
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700 dark:text-emerald-400" />
        ) : (
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
        )}
        <div className="space-y-1 leading-relaxed">
          {isWhatsAppConfigured() ? (
            <>
              <p className="font-semibold">
                Botón "HABLAR CON EL PASTOR PSICÓLOGO" activo en WhatsApp
              </p>
              <p>
                Número configurado y depurado:{' '}
                <code className="font-mono-num font-semibold">
                  https://wa.me/{sanitizeWhatsAppNumber(WHATSAPP_PASTOR_NUMBER)}
                </code>
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">
                Aviso al administrador: falta configurar WHATSAPP_PASTOR_NUMBER
              </p>
              <p>
                Para activar el enlace directo de WhatsApp del Pastor Psicólogo Jair Hernández, edita la constante{' '}
                <code className="font-mono-num font-semibold">WHATSAPP_PASTOR_NUMBER</code> en{' '}
                <code className="font-mono-num font-semibold">src/config/whatsapp.ts</code> ingresando el número real
                con el indicativo de Colombia <code className="font-mono-num font-semibold">57</code>.
              </p>
            </>
          )}
        </div>
      </section>

      {adminTab === 'cursos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Create new module */}
          <form
            onSubmit={handleCreateModule}
            className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <BookPlus className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Crear nuevo módulo
              </h2>
            </div>
            <div>
              <label htmlFor="admin-mod-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Título del curso o módulo *
              </label>
              <input
                id="admin-mod-title"
                type="text"
                required
                value={newModTitle}
                onChange={(e) => setNewModTitle(e.target.value)}
                placeholder="Ej. Crianza en la primera infancia"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="admin-mod-subtitle" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Subtítulo descriptivo
              </label>
              <input
                id="admin-mod-subtitle"
                type="text"
                value={newModSubtitle}
                onChange={(e) => setNewModSubtitle(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="admin-mod-category" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Área o categoría
              </label>
              <input
                id="admin-mod-category"
                type="text"
                value={newModCategory}
                onChange={(e) => setNewModCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
            >
              Crear módulo
            </button>
          </form>

          {/* Add lesson and quiz question to selected module */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
              <label htmlFor="admin-mod-select" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Seleccionar módulo para añadir lecciones o preguntas de evaluación:
              </label>
              <select
                id="admin-mod-select"
                value={targetModule?.id || ''}
                onChange={(e) => setSelectedModId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100"
              >
                {modules.map((m) => (
                  <option key={m.id} value={m.id}>
                    Módulo {m.number}: {m.title} ({m.lessons.length} lecciones · {m.quiz.length} preguntas)
                  </option>
                ))}
              </select>
            </div>

            <form
              onSubmit={handleAddLessonToModule}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3"
            >
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Añadir lección al módulo seleccionado
              </h3>
              <div>
                <label htmlFor="admin-lesson-title" className="sr-only">
                  Título de la nueva lección
                </label>
                <input
                  id="admin-lesson-title"
                  type="text"
                  required
                  value={newLessonTitle}
                  onChange={(e) => setNewLessonTitle(e.target.value)}
                  placeholder="Título de la nueva lección *"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="admin-lesson-summary" className="sr-only">
                  Resumen breve de la lección
                </label>
                <input
                  id="admin-lesson-summary"
                  type="text"
                  value={newLessonSummary}
                  onChange={(e) => setNewLessonSummary(e.target.value)}
                  placeholder="Resumen breve"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="admin-lesson-content" className="sr-only">
                  Contenido formativo de la lección
                </label>
                <textarea
                  id="admin-lesson-content"
                  rows={3}
                  required
                  value={newLessonContent}
                  onChange={(e) => setNewLessonContent(e.target.value)}
                  placeholder="Contenido formativo de la lección *"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label htmlFor="admin-lesson-principle" className="sr-only">
                  Principio clave final
                </label>
                <input
                  id="admin-lesson-principle"
                  type="text"
                  value={newLessonPrinciple}
                  onChange={(e) => setNewLessonPrinciple(e.target.value)}
                  placeholder="Principio clave final"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Añadir lección
              </button>
            </form>

            <form
              onSubmit={handleAddQuizQuestion}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3"
            >
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Añadir pregunta al cuestionario del módulo
              </h3>
              <div>
                <label htmlFor="admin-quiz-q" className="sr-only">
                  Pregunta de evaluación
                </label>
                <input
                  id="admin-quiz-q"
                  type="text"
                  required
                  value={newQuizQ}
                  onChange={(e) => setNewQuizQ(e.target.value)}
                  placeholder="Pregunta de evaluación *"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  aria-label="Opción 1"
                  required
                  value={optA}
                  onChange={(e) => setOptA(e.target.value)}
                  placeholder="Opción 1 *"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  aria-label="Opción 2"
                  required
                  value={optB}
                  onChange={(e) => setOptB(e.target.value)}
                  placeholder="Opción 2 *"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  aria-label="Opción 3 opcional"
                  value={optC}
                  onChange={(e) => setOptC(e.target.value)}
                  placeholder="Opción 3 (opcional)"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="admin-quiz-correct" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Respuesta correcta
                  </label>
                  <select
                    id="admin-quiz-correct"
                    value={correctIdx}
                    onChange={(e) => setCorrectIdx(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value={0}>Opción 1</option>
                    <option value={1}>Opción 2</option>
                    <option value={2}>Opción 3</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="admin-quiz-exp" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Explicación pedagógica
                  </label>
                  <input
                    id="admin-quiz-exp"
                    type="text"
                    value={quizExplanation}
                    onChange={(e) => setQuizExplanation(e.target.value)}
                    placeholder="Breve retroalimentación al responder"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Agregar pregunta
              </button>
            </form>
          </div>
        </div>
      )}

      {adminTab === 'anuncios' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!annTitle.trim() || !annBody.trim()) return;
              const nextAnnouncements = onAddAnnouncement({
                title: annTitle.trim(),
                body: annBody.trim(),
                author: adminSettings.directorName,
              });
              syncInstitutionalConfigToServer({ announcements: nextAnnouncements });
              setAnnTitle('');
              setAnnBody('');
              notify('Anuncio publicado en la pantalla de Inicio.');
            }}
            className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Publicar anuncio
              </h2>
            </div>
            <div>
              <label htmlFor="admin-ann-title" className="sr-only">
                Título del aviso
              </label>
              <input
                id="admin-ann-title"
                type="text"
                required
                value={annTitle}
                onChange={(e) => setAnnTitle(e.target.value)}
                placeholder="Título del aviso *"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="admin-ann-body" className="sr-only">
                Mensaje para padres, madres y cuidadores
              </label>
              <textarea
                id="admin-ann-body"
                rows={4}
                required
                value={annBody}
                onChange={(e) => setAnnBody(e.target.value)}
                placeholder="Mensaje para padres, madres y cuidadores *"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
            >
              Publicar aviso
            </button>
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Anuncios activos ({announcements.length})
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {announcements.map((a) => (
                <div key={a.id} className="py-3.5 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 font-mono-num">
                      {a.date} · {a.author}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{a.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{a.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAnnId(a.id)}
                    className="p-1.5 text-red-600 hover:text-red-700 cursor-pointer"
                    aria-label={`Eliminar anuncio ${a.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {adminTab === 'certificados' && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 max-w-2xl space-y-5">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              Configuración de certificados de participación
            </h2>
          </div>

          <label className="flex items-center gap-3 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={adminSettings.certificatesEnabled}
              onChange={(e) => {
                const updated = onUpdateAdminSettings({
                  ...adminSettings,
                  certificatesEnabled: e.target.checked,
                });
                syncInstitutionalConfigToServer({ adminSettings: updated });
              }}
              className="rounded border-slate-300"
            />
            <span>Habilitar emisión de certificado imprimible en la sección "Mi Progreso"</span>
          </label>

          <div>
            <label htmlFor="admin-cert-pct" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Porcentaje mínimo de avance requerido:{' '}
              <span className="font-mono-num font-semibold">
                {adminSettings.minCompletionPercentForCertificate}%
              </span>
            </label>
            <input
              id="admin-cert-pct"
              type="range"
              min={10}
              max={100}
              step={10}
              value={adminSettings.minCompletionPercentForCertificate}
              onChange={(e) => {
                const updated = onUpdateAdminSettings({
                  ...adminSettings,
                  minCompletionPercentForCertificate: Number(e.target.value),
                });
                syncInstitutionalConfigToServer({ adminSettings: updated });
              }}
              className="w-full accent-emerald-700"
            />
          </div>

          <div>
            <label htmlFor="admin-director-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Firma de Dirección Académica
            </label>
            <input
              id="admin-director-name"
              type="text"
              value={adminSettings.directorName}
              onChange={(e) => {
                const updated = onUpdateAdminSettings({
                  ...adminSettings,
                  directorName: e.target.value,
                });
                syncInstitutionalConfigToServer({ adminSettings: updated });
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
        </section>
      )}

      {adminTab === 'estadisticas' && (
        <section className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-xs text-slate-600 dark:text-slate-400">Módulos activos</p>
              <p className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {modules.length}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-xs text-slate-600 dark:text-slate-400">Lecciones totales</p>
              <p className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {totalLessons}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-xs text-slate-600 dark:text-slate-400">Preguntas de evaluación</p>
              <p className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {totalQuizQuestions}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <p className="text-xs text-slate-600 dark:text-slate-400">Evaluaciones respondidas (dispositivo)</p>
              <p className="font-mono-num text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                {Object.keys(progress.quizScores).length}
              </p>
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-400">
            Nota de privacidad: este panel administrativo solo gestiona contenido académico institucional. Ningún árbol
            genealógico, historia familiar, fotografía ni carta de legado de los usuarios se almacena o expone en el
            servidor.
          </p>
        </section>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteAnnId)}
        title="¿Eliminar este anuncio?"
        description="El aviso dejará de mostrarse en la portada de la escuela."
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (confirmDeleteAnnId) {
            const nextAnnouncements = onDeleteAnnouncement(confirmDeleteAnnId);
            syncInstitutionalConfigToServer({ announcements: nextAnnouncements });
          }
          setConfirmDeleteAnnId(null);
        }}
        onCancel={() => setConfirmDeleteAnnId(null)}
      />
    </div>
  );
};
