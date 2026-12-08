/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import {
  AdminSettings,
  Announcement,
  AppSection,
  AppState,
  CourseModule,
  FamilyHistoryEntry,
  FamilyMember,
  FamilyShield,
  FamilySubTab,
  LegacyLetter,
} from './types';
import {
  BackupSummary,
  clearAllPersonalData,
  downloadTextFile,
  exportPersonalDataAsJson,
  getAllModules,
  loadAppState,
  parseAndValidateBackup,
  saveAppState,
  saveThemePreference,
} from './utils/storage';
import { applyPWAUpdate, dismissPWAStatus, subscribePWAStatus } from './utils/pwaRegistration';
import { TopNav } from './components/layout/TopNav';
import { MobileNav } from './components/layout/MobileNav';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { PWAInstallButton } from './components/common/PWAInstallButton';
import { ThemeToggleButton } from './components/common/ThemeToggleButton';
import { WhatsAppPastorButton } from './components/common/WhatsAppPastorButton';
import { ConfirmDialog } from './components/common/ConfirmDialog';
import { HomeView } from './components/views/HomeView';
import { SchoolView } from './components/views/SchoolView';
import { FamilyRootsView } from './components/views/FamilyRootsView';
import { AssistantView } from './components/views/AssistantView';
import { ProgressView } from './components/views/ProgressView';
import { AdminView } from './components/views/AdminView';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeSection, setActiveSection] = useState<AppSection>('inicio');
  const [familyTab, setFamilyTab] = useState<FamilySubTab>('arbol');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);

  // Server-verified admin session token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Backup import confirmation & feedback
  const [pendingBackup, setPendingBackup] = useState<{ data: AppState; summary: BackupSummary } | null>(null);
  const [importNotice, setImportNotice] = useState<{ text: string; isError: boolean } | null>(null);

  // PWA Service Worker update status
  const [pwaStatus, setPwaStatus] = useState({ needRefresh: false, offlineReady: false });

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    return subscribePWAStatus(setPwaStatus);
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/public-config')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            announcements?: Announcement[] | null;
            customModules?: CourseModule[] | null;
            adminSettings?: AdminSettings | null;
          } | null
        ) => {
          if (!active || !data) return;
          if (!data.announcements && !data.customModules && !data.adminSettings) return;
          setState((prev) => ({
            ...prev,
            announcements: Array.isArray(data.announcements) ? data.announcements : prev.announcements,
            customModules: Array.isArray(data.customModules) ? data.customModules : prev.customModules,
            adminSettings: data.adminSettings ? { ...prev.adminSettings, ...data.adminSettings } : prev.adminSettings,
          }));
        }
      )
      .catch(() => {
        // Offline or static mode: continue seamlessly with localStorage data
      });
    return () => {
      active = false;
    };
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = (e: MediaQueryListEvent) => {
      const hasExplicitPref = window.localStorage.getItem('jairrestaura_theme_pref');
      if (!hasExplicitPref) {
        setState((prev) => ({ ...prev, theme: e.matches ? 'dark' : 'light' }));
      }
    };
    media.addEventListener('change', handleSystemChange);
    return () => media.removeEventListener('change', handleSystemChange);
  }, []);

  const handleToggleTheme = () => {
    setState((prev) => {
      const nextTheme = prev.theme === 'dark' ? 'light' : 'dark';
      saveThemePreference(nextTheme);
      return { ...prev, theme: nextTheme };
    });
  };

  const SECTION_TITLES: Record<AppSection, string> = {
    inicio: 'Inicio',
    escuela: 'Escuela para Padres',
    familia: 'Mi Familia, Mis Raíces y Mi Legado',
    asistente: 'Asistente Familiar',
    progreso: 'Mi Progreso',
    admin: 'Panel Administrativo',
  };

  const modules = useMemo(() => getAllModules(state.customModules), [state.customModules]);

  const completionPercent = useMemo(() => {
    const total = modules.reduce((acc, m) => acc + m.lessons.length, 0);
    if (total === 0) return 0;
    return Math.round((state.progress.completedLessonIds.length / total) * 100);
  }, [modules, state.progress.completedLessonIds]);

  const showImportNotice = (text: string, isError = false) => {
    setImportNotice({ text, isError });
    setTimeout(() => setImportNotice(null), 5000);
  };

  const handleNavigate = (section: AppSection, subTab?: FamilySubTab) => {
    setActiveSection(section);
    if (subTab) setFamilyTab(subTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModule = (moduleId: string) => {
    setSelectedModuleId(moduleId);
    setActiveSection('escuela');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImportData = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = parseAndValidateBackup(text, state.theme);
      if (parsed.ok === false) {
        showImportNotice(parsed.error, true);
        return;
      }
      setPendingBackup({ data: parsed.data, summary: parsed.summary });
    } catch {
      showImportNotice('No se pudo leer el archivo JSON de respaldo.', true);
    }
  };

  const confirmRestoreBackup = () => {
    if (!pendingBackup) return;
    setState(pendingBackup.data);
    saveThemePreference(pendingBackup.data.theme);
    setPendingBackup(null);
    showImportNotice('Respaldo validado y restaurado correctamente en este dispositivo.', false);
  };

  const handleLoadSampleTree = () => {
    const sample: FamilyMember[] = [
      {
        id: 'sample-1',
        fullName: 'Aurelio Hernández (Ejemplo)',
        relationship: 'Abuelo/a',
        generation: 2,
        birthDate: '1948-04-12',
        importantEvents: 'Fundador del taller familiar de carpintería.',
        notes: 'Ejemplo ilustrativo editable: la palabra cumplida y el servicio al vecino.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'sample-2',
        fullName: 'Carmen Morales (Ejemplo)',
        relationship: 'Abuelo/a',
        generation: 2,
        birthDate: '1951-09-20',
        importantEvents: 'Maestra de primaria durante 32 años.',
        notes: 'Ejemplo ilustrativo editable: amor por la lectura y la mesa compartida.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'sample-3',
        fullName: 'Jair Hernández (Ejemplo)',
        relationship: 'Padre',
        generation: 3,
        birthDate: '1980-06-15',
        importantEvents: 'Psicólogo y orientador familiar.',
        notes: 'Ejemplo ilustrativo editable.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'sample-4',
        fullName: 'Sofía Hernández (Ejemplo)',
        relationship: 'Hijo/a',
        generation: 4,
        birthDate: '2014-03-08',
        importantEvents: 'Disfruta la música y el dibujo.',
        notes: 'Ejemplo ilustrativo editable.',
        isMinor: true,
        createdAt: new Date().toISOString(),
      },
    ];
    setState((prev) => ({ ...prev, familyMembers: sample }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors">
      <a
        href="#contenido-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-emerald-800 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Ir al contenido principal
      </a>

      <TopNav activeSection={activeSection} onNavigate={(s) => handleNavigate(s)} />

      <main
        id="contenido-principal"
        className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-24 md:pb-12"
      >
        {/* Barra global visible en todas las secciones: Modo Día/Noche, PWA y WhatsApp móvil */}
        <div className="no-print mb-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              ESCUELA PARA PADRES – JAIRRESTAURA · {SECTION_TITLES[activeSection]}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <ThemeToggleButton theme={state.theme} onToggle={handleToggleTheme} />
              <PWAInstallButton />
            </div>
          </div>

          <WhatsAppPastorButton
            variant="inline"
            onOpenAdmin={() => handleNavigate('admin')}
            onOpenAssistant={() => handleNavigate('asistente')}
          />
        </div>

        {(pwaStatus.needRefresh || pwaStatus.offlineReady) && (
          <div
            role="status"
            aria-live="polite"
            className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-xs text-emerald-950 dark:text-emerald-200"
          >
            <span>
              {pwaStatus.needRefresh
                ? 'Hay una nueva versión disponible de la Escuela para Padres – JAIRRESTAURA.'
                : 'Aplicación almacenada en caché y lista para consultarse incluso sin conexión.'}
            </span>
            <div className="flex items-center gap-2">
              {pwaStatus.needRefresh && (
                <button
                  type="button"
                  onClick={() => applyPWAUpdate()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Actualizar ahora
                </button>
              )}
              <button
                type="button"
                onClick={dismissPWAStatus}
                aria-label="Cerrar aviso de aplicación"
                className="p-1 text-emerald-800 dark:text-emerald-300 hover:opacity-75 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {importNotice && (
          <div
            role={importNotice.isError ? 'alert' : 'status'}
            aria-live="polite"
            className={`mb-6 rounded-xl border px-4 py-3 text-xs font-medium ${
              importNotice.isError
                ? 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200'
                : 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
            }`}
          >
            {importNotice.text}
          </div>
        )}

        {activeSection === 'inicio' && (
          <HomeView
            state={state}
            totalModules={modules.length}
            completionPercent={completionPercent}
            announcements={state.announcements}
            onNavigate={handleNavigate}
            onAcceptConsent={() =>
              setState((prev) => ({
                ...prev,
                privacyConsentAccepted: true,
                privacyConsentDate: new Date().toISOString(),
              }))
            }
            onExportData={() =>
              downloadTextFile(
                `respaldo_jairrestaura_${new Date().toISOString().slice(0, 10)}.json`,
                exportPersonalDataAsJson(state)
              )
            }
            onImportData={handleImportData}
            onClearAllData={() => setState(clearAllPersonalData())}
          />
        )}

        {activeSection === 'escuela' && (
          <SchoolView
            modules={modules}
            progress={state.progress}
            selectedModuleId={selectedModuleId}
            onSelectModule={setSelectedModuleId}
            onToggleLesson={(lessonId) =>
              setState((prev) => {
                const exists = prev.progress.completedLessonIds.includes(lessonId);
                return {
                  ...prev,
                  progress: {
                    ...prev.progress,
                    completedLessonIds: exists
                      ? prev.progress.completedLessonIds.filter((id) => id !== lessonId)
                      : [...prev.progress.completedLessonIds, lessonId],
                  },
                };
              })
            }
            onToggleExercise={(key) =>
              setState((prev) => {
                const exists = prev.progress.completedExerciseKeys.includes(key);
                return {
                  ...prev,
                  progress: {
                    ...prev.progress,
                    completedExerciseKeys: exists
                      ? prev.progress.completedExerciseKeys.filter((k) => k !== key)
                      : [...prev.progress.completedExerciseKeys, key],
                  },
                };
              })
            }
            onSaveQuizScore={(moduleId, score, total) =>
              setState((prev) => ({
                ...prev,
                progress: {
                  ...prev.progress,
                  quizScores: {
                    ...prev.progress.quizScores,
                    [moduleId]: { score, total, completedAt: new Date().toISOString() },
                  },
                },
              }))
            }
            onSaveReflection={(moduleId, prompt, response) =>
              setState((prev) => ({
                ...prev,
                reflections: [
                  {
                    id: `ref-${Date.now()}`,
                    moduleId,
                    prompt,
                    response,
                    createdAt: new Date().toISOString(),
                  },
                  ...prev.reflections,
                ],
              }))
            }
            onToggleChallenge={(challengeId) =>
              setState((prev) => {
                const exists = prev.progress.completedChallengeIds.includes(challengeId);
                return {
                  ...prev,
                  progress: {
                    ...prev.progress,
                    completedChallengeIds: exists
                      ? prev.progress.completedChallengeIds.filter((id) => id !== challengeId)
                      : [...prev.progress.completedChallengeIds, challengeId],
                  },
                };
              })
            }
            onSaveParentingQuiz={(profileTitle, summary) =>
              setState((prev) => ({
                ...prev,
                progress: {
                  ...prev.progress,
                  parentingQuizResult: {
                    profileTitle,
                    summary,
                    completedAt: new Date().toISOString(),
                  },
                },
              }))
            }
          />
        )}

        {activeSection === 'familia' && (
          <FamilyRootsView
            state={state}
            activeTab={familyTab}
            onChangeTab={setFamilyTab}
            onAddMember={(memberData) =>
              setState((prev) => ({
                ...prev,
                familyMembers: [
                  ...prev.familyMembers,
                  {
                    ...memberData,
                    id: `fam-${Date.now()}`,
                    createdAt: new Date().toISOString(),
                  },
                ],
              }))
            }
            onUpdateMember={(updated: FamilyMember) =>
              setState((prev) => ({
                ...prev,
                familyMembers: prev.familyMembers.map((m) => (m.id === updated.id ? updated : m)),
              }))
            }
            onDeleteMember={(id) =>
              setState((prev) => ({
                ...prev,
                familyMembers: prev.familyMembers.filter((m) => m.id !== id),
              }))
            }
            onLoadSampleTree={handleLoadSampleTree}
            onSaveShield={(shield: FamilyShield) =>
              setState((prev) => {
                const exists = prev.shields.some((s) => s.id === shield.id);
                return {
                  ...prev,
                  shields: exists
                    ? prev.shields.map((s) => (s.id === shield.id ? shield : s))
                    : [shield, ...prev.shields],
                };
              })
            }
            onDeleteShield={(id) =>
              setState((prev) => ({
                ...prev,
                shields: prev.shields.filter((s) => s.id !== id),
              }))
            }
            onSaveHistory={(entry: FamilyHistoryEntry) =>
              setState((prev) => {
                const exists = prev.historyEntries.some((h) => h.id === entry.id);
                return {
                  ...prev,
                  historyEntries: exists
                    ? prev.historyEntries.map((h) => (h.id === entry.id ? entry : h))
                    : [entry, ...prev.historyEntries],
                };
              })
            }
            onDeleteHistory={(id) =>
              setState((prev) => ({
                ...prev,
                historyEntries: prev.historyEntries.filter((h) => h.id !== id),
              }))
            }
            onSaveLetter={(letter: LegacyLetter) =>
              setState((prev) => {
                const exists = prev.legacyLetters.some((l) => l.id === letter.id);
                return {
                  ...prev,
                  legacyLetters: exists
                    ? prev.legacyLetters.map((l) => (l.id === letter.id ? letter : l))
                    : [letter, ...prev.legacyLetters],
                };
              })
            }
            onDeleteLetter={(id) =>
              setState((prev) => ({
                ...prev,
                legacyLetters: prev.legacyLetters.filter((l) => l.id !== id),
              }))
            }
          />
        )}

        {activeSection === 'asistente' && (
          <AssistantView
            agreements={state.agreements}
            onSaveAgreement={(ag) =>
              setState((prev) => ({
                ...prev,
                agreements: [
                  {
                    ...ag,
                    id: `agr-${Date.now()}`,
                    createdAt: new Date().toISOString(),
                  },
                  ...prev.agreements,
                ],
              }))
            }
            onDeleteAgreement={(id) =>
              setState((prev) => ({
                ...prev,
                agreements: prev.agreements.filter((a) => a.id !== id),
              }))
            }
            onOpenModule={handleOpenModule}
          />
        )}

        {activeSection === 'progreso' && (
          <ProgressView
            modules={modules}
            progress={state.progress}
            reflections={state.reflections}
            participantName={state.participantName}
            adminSettings={state.adminSettings}
            onUpdateParticipantName={(name) =>
              setState((prev) => ({ ...prev, participantName: name }))
            }
            onSaveReflection={(moduleId, prompt, response) =>
              setState((prev) => ({
                ...prev,
                reflections: [
                  {
                    id: `ref-${Date.now()}`,
                    moduleId,
                    prompt,
                    response,
                    createdAt: new Date().toISOString(),
                  },
                  ...prev.reflections,
                ],
              }))
            }
            onDeleteReflection={(id) =>
              setState((prev) => ({
                ...prev,
                reflections: prev.reflections.filter((r) => r.id !== id),
              }))
            }
            onOpenModule={handleOpenModule}
          />
        )}

        {activeSection === 'admin' && (
          <AdminView
            modules={modules}
            announcements={state.announcements}
            adminSettings={state.adminSettings}
            progress={state.progress}
            adminToken={adminToken}
            onAdminTokenChange={setAdminToken}
            onAddAnnouncement={(ann) => {
              const created: Announcement = {
                ...ann,
                id: `ann-${Date.now()}`,
                date: new Date().toISOString().slice(0, 10),
              };
              const nextAnnouncements = [created, ...state.announcements];
              setState((prev) => ({
                ...prev,
                announcements: [created, ...prev.announcements],
              }));
              return nextAnnouncements;
            }}
            onDeleteAnnouncement={(id) => {
              const nextAnnouncements = state.announcements.filter((a) => a.id !== id);
              setState((prev) => ({
                ...prev,
                announcements: prev.announcements.filter((a) => a.id !== id),
              }));
              return nextAnnouncements;
            }}
            onUpdateAdminSettings={(adminSettings) => {
              setState((prev) => ({ ...prev, adminSettings }));
              return adminSettings;
            }}
            onSaveCustomModule={(mod: CourseModule) => {
              const exists = state.customModules.some((m) => m.id === mod.id);
              const nextCustomModules = exists
                ? state.customModules.map((m) => (m.id === mod.id ? mod : m))
                : [...state.customModules, mod];
              setState((prev) => ({
                ...prev,
                customModules: exists
                  ? prev.customModules.map((m) => (m.id === mod.id ? mod : m))
                  : [...prev.customModules, mod],
              }));
              return nextCustomModules;
            }}
          />
        )}
      </main>

      <footer className="no-print border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6 mb-14 md:mb-0">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <p>
            ESCUELA PARA PADRES – JAIRRESTAURA · Dirección académica: Pastor Psicólogo Jair Hernández
          </p>
          <p>Formar padres, fortalecer familias y transformar generaciones.</p>
        </div>
      </footer>

      <MobileNav activeSection={activeSection} onNavigate={(s) => handleNavigate(s)} />
      <WhatsAppPastorButton
        variant="floating"
        onOpenAdmin={() => handleNavigate('admin')}
        onOpenAssistant={() => handleNavigate('asistente')}
      />
      <OfflineIndicator />

      <ConfirmDialog
        open={Boolean(pendingBackup)}
        title="¿Reemplazar los datos actuales con este respaldo?"
        description={
          pendingBackup
            ? `El archivo fue validado y contiene: ${pendingBackup.summary.familyMembers} familiares, ${pendingBackup.summary.shields} escudos, ${pendingBackup.summary.historyEntries} relatos, ${pendingBackup.summary.legacyLetters} cartas, ${pendingBackup.summary.reflections} reflexiones, ${pendingBackup.summary.agreements} acuerdos y ${pendingBackup.summary.completedLessons} lecciones completadas. Al restaurar, se sobrescribirá la información actual de este navegador.`
            : ''
        }
        confirmLabel="Sí, restaurar respaldo"
        cancelLabel="Cancelar"
        destructive
        onConfirm={confirmRestoreBackup}
        onCancel={() => setPendingBackup(null)}
      />
    </div>
  );
}
