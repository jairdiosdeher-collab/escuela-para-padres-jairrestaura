import {
  Announcement,
  AppState,
  CourseModule,
  FamilyAgreement,
  FamilyHistoryEntry,
  FamilyMember,
  FamilyRelationship,
  FamilyShield,
  HeraldrySymbol,
  HistoryCategory,
  LegacyLetter,
  ReflectionJournalEntry,
  ShieldDivision,
  ShieldShape,
} from '../types';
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
      title: 'Privacidad real y control de tus datos familiares',
      body: 'Tu árbol genealógico, fotografías, escudos, relatos y cartas se guardan únicamente en este navegador. Solo si usas el Asistente Familiar en modo en línea se envía tu consulta al servicio de IA; también puedes elegir modo local sin conexión en cualquier momento.',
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

const VALID_RELATIONSHIPS: FamilyRelationship[] = [
  'Bisabuelo/a',
  'Abuelo/a',
  'Padre',
  'Madre',
  'Tío/a',
  'Cónyuge',
  'Hermano/a',
  'Hijo/a',
  'Nieto/a',
];

const VALID_SHIELD_SHAPES: ShieldShape[] = ['espanol', 'frances', 'suizo', 'circular', 'ojival'];
const VALID_SHIELD_DIVISIONS: ShieldDivision[] = ['liso', 'partido', 'cortado', 'cuartelado', 'chevron'];
const VALID_HERALDRY_SYMBOLS: HeraldrySymbol[] = [
  'arbol',
  'libro',
  'paloma',
  'estrella',
  'union',
  'fe',
  'olivo',
  'corona',
];
const VALID_HISTORY_CATEGORIES: HistoryCategory[] = [
  'Abuelos',
  'Infancia',
  'Tradición',
  'Enseñanza',
  'Acontecimiento',
];

export function isSafeImageDataUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(value.trim());
}

function asString(value: unknown, fallback = '', maxLen = 5000): string {
  return typeof value === 'string' ? value.slice(0, maxLen) : fallback;
}

function asStringArray(value: unknown, maxItems = 500): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === 'string')
    .slice(0, maxItems)
    .map((v) => v.slice(0, 300));
}

function sanitizeFamilyMembers(raw: unknown): FamilyMember[] {
  if (!Array.isArray(raw)) return [];
  const valid: FamilyMember[] = [];
  for (const item of raw.slice(0, 300)) {
    if (!item || typeof item !== 'object') continue;
    const m = item as Record<string, unknown>;
    const fullName = asString(m.fullName, '', 160).trim();
    if (!fullName) continue;
    const rel = VALID_RELATIONSHIPS.includes(m.relationship as FamilyRelationship)
      ? (m.relationship as FamilyRelationship)
      : 'Padre';
    const genNum = Number(m.generation);
    const generation: 1 | 2 | 3 | 4 | 5 =
      genNum === 1 || genNum === 2 || genNum === 3 || genNum === 4 || genNum === 5 ? genNum : 3;
    valid.push({
      id: asString(m.id, `fam-${Date.now()}-${valid.length}`, 80),
      fullName,
      relationship: rel,
      generation,
      birthDate: asString(m.birthDate, '', 40),
      importantEvents: asString(m.importantEvents, '', 600),
      notes: asString(m.notes, '', 1000),
      photoDataUrl: isSafeImageDataUrl(m.photoDataUrl) ? m.photoDataUrl : undefined,
      isMinor: Boolean(m.isMinor),
      createdAt: asString(m.createdAt, new Date().toISOString(), 60),
    });
  }
  return valid;
}

function sanitizeShields(raw: unknown): FamilyShield[] {
  if (!Array.isArray(raw)) return [];
  const valid: FamilyShield[] = [];
  for (const item of raw.slice(0, 100)) {
    if (!item || typeof item !== 'object') continue;
    const s = item as Record<string, unknown>;
    const hexRegex = /^#[0-9a-fA-F]{6}$/;
    valid.push({
      id: asString(s.id, `shield-${Date.now()}-${valid.length}`, 80),
      familyName: asString(s.familyName, 'Mi Familia', 120),
      motto: asString(s.motto, 'Fe, amor y legado', 60),
      shape: VALID_SHIELD_SHAPES.includes(s.shape as ShieldShape) ? (s.shape as ShieldShape) : 'espanol',
      division: VALID_SHIELD_DIVISIONS.includes(s.division as ShieldDivision)
        ? (s.division as ShieldDivision)
        : 'partido',
      primaryColor: typeof s.primaryColor === 'string' && hexRegex.test(s.primaryColor) ? s.primaryColor : '#1B5E4A',
      secondaryColor:
        typeof s.secondaryColor === 'string' && hexRegex.test(s.secondaryColor) ? s.secondaryColor : '#1E40AF',
      accentColor: typeof s.accentColor === 'string' && hexRegex.test(s.accentColor) ? s.accentColor : '#D97706',
      centralSymbol: VALID_HERALDRY_SYMBOLS.includes(s.centralSymbol as HeraldrySymbol)
        ? (s.centralSymbol as HeraldrySymbol)
        : 'arbol',
      secondarySymbol:
        s.secondarySymbol === 'ninguno' || VALID_HERALDRY_SYMBOLS.includes(s.secondarySymbol as HeraldrySymbol)
          ? (s.secondarySymbol as HeraldrySymbol | 'ninguno')
          : 'estrella',
      createdAt: asString(s.createdAt, new Date().toISOString(), 60),
    });
  }
  return valid;
}

function sanitizeHistoryEntries(raw: unknown): FamilyHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const valid: FamilyHistoryEntry[] = [];
  for (const item of raw.slice(0, 200)) {
    if (!item || typeof item !== 'object') continue;
    const h = item as Record<string, unknown>;
    const title = asString(h.title, '', 180).trim();
    const story = asString(h.story, '', 5000).trim();
    if (!title || !story) continue;
    valid.push({
      id: asString(h.id, `hist-${Date.now()}-${valid.length}`, 80),
      year: asString(h.year, 'Sin año', 40),
      title,
      category: VALID_HISTORY_CATEGORIES.includes(h.category as HistoryCategory)
        ? (h.category as HistoryCategory)
        : 'Abuelos',
      story,
      lessonLearned: asString(h.lessonLearned, '', 600),
      photoDataUrl: isSafeImageDataUrl(h.photoDataUrl) ? h.photoDataUrl : undefined,
      createdAt: asString(h.createdAt, new Date().toISOString(), 60),
    });
  }
  return valid;
}

function sanitizeLegacyLetters(raw: unknown): LegacyLetter[] {
  if (!Array.isArray(raw)) return [];
  const valid: LegacyLetter[] = [];
  for (const item of raw.slice(0, 150)) {
    if (!item || typeof item !== 'object') continue;
    const l = item as Record<string, unknown>;
    const recipient = asString(l.recipient, '', 140).trim();
    const title = asString(l.title, '', 180).trim();
    if (!recipient || !title) continue;
    valid.push({
      id: asString(l.id, `letter-${Date.now()}-${valid.length}`, 80),
      recipient,
      title,
      learnedFromParents: asString(l.learnedFromParents, '', 3000),
      teachChildren: asString(l.teachChildren, '', 3000),
      valuesToKeep: asString(l.valuesToKeep, '', 3000),
      mistakesToAvoid: asString(l.mistakesToAvoid, '', 3000),
      lifeTestimony: asString(l.lifeTestimony, '', 4000),
      faithAndHope: asString(l.faithAndHope, '', 3000),
      updatedAt: asString(l.updatedAt, new Date().toISOString(), 60),
    });
  }
  return valid;
}

function sanitizeReflections(raw: unknown): ReflectionJournalEntry[] {
  if (!Array.isArray(raw)) return [];
  const valid: ReflectionJournalEntry[] = [];
  for (const item of raw.slice(0, 400)) {
    if (!item || typeof item !== 'object') continue;
    const r = item as Record<string, unknown>;
    const response = asString(r.response, '', 4000).trim();
    if (!response) continue;
    valid.push({
      id: asString(r.id, `ref-${Date.now()}-${valid.length}`, 80),
      moduleId: typeof r.moduleId === 'string' ? r.moduleId.slice(0, 80) : undefined,
      prompt: asString(r.prompt, 'Reflexión familiar', 300),
      response,
      createdAt: asString(r.createdAt, new Date().toISOString(), 60),
    });
  }
  return valid;
}

function sanitizeAgreements(raw: unknown): FamilyAgreement[] {
  if (!Array.isArray(raw)) return [];
  const valid: FamilyAgreement[] = [];
  for (const item of raw.slice(0, 200)) {
    if (!item || typeof item !== 'object') continue;
    const a = item as Record<string, unknown>;
    const topic = asString(a.topic, '', 180).trim();
    const commitment = asString(a.commitment, '', 1000).trim();
    if (!topic || !commitment) continue;
    valid.push({
      id: asString(a.id, `agr-${Date.now()}-${valid.length}`, 80),
      topic,
      commitment,
      participants: asString(a.participants, 'Toda la familia', 160),
      createdAt: asString(a.createdAt, new Date().toISOString(), 60),
    });
  }
  return valid;
}

function sanitizeAnnouncements(raw: unknown): Announcement[] {
  if (!Array.isArray(raw)) return DEFAULT_APP_STATE.announcements;
  const valid: Announcement[] = [];
  for (const item of raw.slice(0, 60)) {
    if (!item || typeof item !== 'object') continue;
    const a = item as Record<string, unknown>;
    const title = asString(a.title, '', 200).trim();
    const body = asString(a.body, '', 2000).trim();
    if (!title || !body) continue;
    valid.push({
      id: asString(a.id, `ann-${Date.now()}-${valid.length}`, 80),
      title,
      body,
      author: asString(a.author, 'Dirección Académica', 120),
      date: asString(a.date, new Date().toISOString().slice(0, 10), 40),
    });
  }
  return valid;
}

function sanitizeCustomModules(raw: unknown): CourseModule[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 40).filter(
    (m): m is CourseModule =>
      Boolean(
        m &&
          typeof m === 'object' &&
          typeof (m as CourseModule).id === 'string' &&
          typeof (m as CourseModule).title === 'string' &&
          Array.isArray((m as CourseModule).lessons) &&
          Array.isArray((m as CourseModule).quiz)
      )
  );
}

export interface BackupSummary {
  familyMembers: number;
  shields: number;
  historyEntries: number;
  legacyLetters: number;
  reflections: number;
  agreements: number;
  completedLessons: number;
}

export type BackupParseResult =
  | { ok: true; data: AppState; summary: BackupSummary }
  | { ok: false; error: string };

export function parseAndValidateBackup(rawText: string, currentTheme: 'light' | 'dark'): BackupParseResult {
  if (rawText.length > 8 * 1024 * 1024) {
    return { ok: false, error: 'El archivo excede el tamaño máximo permitido (8 MB).' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'El archivo no contiene un formato JSON válido.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Estructura de respaldo inválida.' };
  }

  const root = parsed as { application?: unknown; data?: unknown };
  if (
    typeof root.application === 'string' &&
    !root.application.toUpperCase().includes('JAIRRESTAURA')
  ) {
    return { ok: false, error: 'El archivo no corresponde a un respaldo de JAIRRESTAURA.' };
  }

  if (!root.data || typeof root.data !== 'object') {
    return { ok: false, error: 'El archivo no contiene la sección de datos ("data") esperada.' };
  }

  const d = root.data as Record<string, unknown>;
  const hasKnownKey =
    'familyMembers' in d ||
    'shields' in d ||
    'historyEntries' in d ||
    'legacyLetters' in d ||
    'progress' in d ||
    'reflections' in d;

  if (!hasKnownKey) {
    return { ok: false, error: 'El archivo JSON no contiene registros reconocibles de la escuela o familia.' };
  }

  const rawProgress = d.progress && typeof d.progress === 'object' ? (d.progress as Record<string, unknown>) : {};
  const rawQuizScores =
    rawProgress.quizScores && typeof rawProgress.quizScores === 'object'
      ? (rawProgress.quizScores as Record<string, unknown>)
      : {};

  const sanitizedQuizScores: AppState['progress']['quizScores'] = {};
  for (const [key, val] of Object.entries(rawQuizScores).slice(0, 100)) {
    if (!val || typeof val !== 'object') continue;
    const q = val as Record<string, unknown>;
    const score = Number(q.score);
    const total = Number(q.total);
    if (Number.isFinite(score) && Number.isFinite(total) && total > 0) {
      sanitizedQuizScores[key.slice(0, 80)] = {
        score: Math.max(0, Math.min(score, total)),
        total,
        completedAt: asString(q.completedAt, new Date().toISOString(), 60),
      };
    }
  }

  const rawParenting =
    rawProgress.parentingQuizResult && typeof rawProgress.parentingQuizResult === 'object'
      ? (rawProgress.parentingQuizResult as Record<string, unknown>)
      : null;

  const rawAdmin =
    d.adminSettings && typeof d.adminSettings === 'object' ? (d.adminSettings as Record<string, unknown>) : {};
  const minPct = Number(rawAdmin.minCompletionPercentForCertificate);

  const sanitizedState: AppState = {
    theme: d.theme === 'light' || d.theme === 'dark' ? d.theme : currentTheme,
    privacyConsentAccepted: Boolean(d.privacyConsentAccepted),
    privacyConsentDate: typeof d.privacyConsentDate === 'string' ? d.privacyConsentDate.slice(0, 60) : null,
    participantName: asString(d.participantName, '', 140),
    familyMembers: sanitizeFamilyMembers(d.familyMembers),
    shields: sanitizeShields(d.shields),
    historyEntries: sanitizeHistoryEntries(d.historyEntries),
    legacyLetters: sanitizeLegacyLetters(d.legacyLetters),
    reflections: sanitizeReflections(d.reflections),
    agreements: sanitizeAgreements(d.agreements),
    progress: {
      completedLessonIds: asStringArray(rawProgress.completedLessonIds, 500),
      completedExerciseKeys: asStringArray(rawProgress.completedExerciseKeys, 500),
      quizScores: sanitizedQuizScores,
      completedChallengeIds: asStringArray(rawProgress.completedChallengeIds, 200),
      parentingQuizResult: rawParenting
        ? {
            profileTitle: asString(rawParenting.profileTitle, '', 180),
            summary: asString(rawParenting.summary, '', 1000),
            completedAt: asString(rawParenting.completedAt, new Date().toISOString(), 60),
          }
        : undefined,
    },
    customModules: sanitizeCustomModules(d.customModules),
    announcements: sanitizeAnnouncements(d.announcements),
    adminSettings: {
      certificatesEnabled:
        typeof rawAdmin.certificatesEnabled === 'boolean'
          ? rawAdmin.certificatesEnabled
          : DEFAULT_APP_STATE.adminSettings.certificatesEnabled,
      minCompletionPercentForCertificate:
        Number.isFinite(minPct) && minPct >= 10 && minPct <= 100
          ? minPct
          : DEFAULT_APP_STATE.adminSettings.minCompletionPercentForCertificate,
      directorName: asString(rawAdmin.directorName, DEFAULT_APP_STATE.adminSettings.directorName, 120),
      institutionName: asString(rawAdmin.institutionName, DEFAULT_APP_STATE.adminSettings.institutionName, 160),
    },
  };

  return {
    ok: true,
    data: sanitizedState,
    summary: {
      familyMembers: sanitizedState.familyMembers.length,
      shields: sanitizedState.shields.length,
      historyEntries: sanitizedState.historyEntries.length,
      legacyLetters: sanitizedState.legacyLetters.length,
      reflections: sanitizedState.reflections.length,
      agreements: sanitizedState.agreements.length,
      completedLessons: sanitizedState.progress.completedLessonIds.length,
    },
  };
}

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
      familyMembers: sanitizeFamilyMembers(parsed.familyMembers),
      shields: sanitizeShields(parsed.shields),
      historyEntries: sanitizeHistoryEntries(parsed.historyEntries),
      legacyLetters: sanitizeLegacyLetters(parsed.legacyLetters),
      reflections: sanitizeReflections(parsed.reflections),
      agreements: sanitizeAgreements(parsed.agreements),
      customModules: sanitizeCustomModules(parsed.customModules),
      announcements: sanitizeAnnouncements(parsed.announcements),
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
    version: 1,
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
