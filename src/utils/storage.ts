import { AppState, CourseModule } from '../types';
import { INITIAL_MODULES } from '../data/modulesData';

const STORAGE_KEY = 'jairrestaura_escuela_padres_v1';

export const DEFAULT_APP_STATE: AppState = {
  theme: 'light',
  privacyConsentAccepted: false,
  privacyConsentDate: null,
  participantName: '',
  familyMembers: [],
  shields: [],
  historyEntries: [],
  legacyLetters: [],
  reflections: [],
  agreements: [],
  progress: {
    completedLessonIds: [],
    completedExerciseKeys: [],
    quizScores: {},
    completedChallengeIds: [],
  },
  customModules: [],
  announcements: [
    {
      id: 'ann-1',
      title: 'Bienvenidos a la Escuela para Padres – JAIRRESTAURA',
      body: 'Te invitamos a recorrer los 10 módulos formativos a tu propio ritmo, practicar los ejercicios en casa y construir el archivo privado de raíces y legado de tu familia.',
      author: 'Pastor Psicólogo Jair Hernández',
      date: '2026-12-01',
    },
    {
      id: 'ann-2',
      title: 'Privacidad y resguardo de datos familiares',
      body: 'Toda la información de tu árbol genealógico, relatos y cartas se guarda únicamente de forma privada en tu dispositivo. Puedes exportar una copia de respaldo cuando desees.',
      author: 'Dirección Académica JAIRRESTAURA',
      date: '2026-12-05',
    },
  ],
  adminSettings: {
    certificatesEnabled: true,
    minCompletionPercentForCertificate: 60,
    directorName: 'Pastor Psicólogo Jair Hernández',
    institutionName: 'ESCUELA PARA PADRES – JAIRRESTAURA',
  },
};

const THEME_PREF_KEY = 'jairrestaura_theme_pref';

export function getSystemPreferredTheme(): 'light' | 'dark' {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return DEFAULT_APP_STATE;
  const systemTheme = getSystemPreferredTheme();
  const explicitTheme = window.localStorage.getItem(THEME_PREF_KEY);
  const resolvedFallbackTheme: 'light' | 'dark' =
    explicitTheme === 'light' || explicitTheme === 'dark' ? explicitTheme : systemTheme;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_APP_STATE,
        theme: resolvedFallbackTheme,
      };
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const savedTheme: 'light' | 'dark' =
      explicitTheme === 'light' || explicitTheme === 'dark'
        ? explicitTheme
        : parsed.theme === 'light' || parsed.theme === 'dark'
          ? parsed.theme
          : systemTheme;

    return {
      ...DEFAULT_APP_STATE,
      ...parsed,
      theme: savedTheme,
      progress: {
        ...DEFAULT_APP_STATE.progress,
        ...(parsed.progress || {}),
      },
      adminSettings: {
        ...DEFAULT_APP_STATE.adminSettings,
        ...(parsed.adminSettings || {}),
      },
    };
  } catch {
    return {
      ...DEFAULT_APP_STATE,
      theme: resolvedFallbackTheme,
    };
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(THEME_PREF_KEY, theme);
  } catch {
    // Ignore storage quota errors
  }
}

export function saveAppState(state: AppState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('No se pudo guardar en almacenamiento local:', err);
  }
}

export function clearAllPersonalData(): AppState {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(THEME_PREF_KEY);
  }
  return {
    ...DEFAULT_APP_STATE,
    theme: getSystemPreferredTheme(),
  };
}

export function getAllModules(customModules: CourseModule[]): CourseModule[] {
  const map = new Map<string, CourseModule>();
  for (const mod of INITIAL_MODULES) {
    map.set(mod.id, mod);
  }
  for (const mod of customModules) {
    map.set(mod.id, mod);
  }
  return Array.from(map.values()).sort((a, b) => a.number - b.number);
}

export function exportPersonalDataAsJson(state: AppState): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    application: 'ESCUELA PARA PADRES - JAIRRESTAURA',
    data: state,
  };
  return JSON.stringify(payload, null, 2);
}

export function downloadTextFile(filename: string, content: string, mimeType = 'application/json') {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
