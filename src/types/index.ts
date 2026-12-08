export type AppSection =
  | 'inicio'
  | 'escuela'
  | 'familia'
  | 'asistente'
  | 'progreso'
  | 'admin';

export type FamilySubTab =
  | 'arbol'
  | 'escudo'
  | 'nombres'
  | 'historia'
  | 'legado';

export interface LessonItem {
  id: string;
  title: string;
  durationMinutes: number;
  summary: string;
  content: string[];
  keyPrinciple: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ModuleCaseExample {
  title: string;
  disclaimer: string;
  scenario: string;
  analysis: string;
}

export interface CourseModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  category: string;
  objectives: string[];
  lessons: LessonItem[];
  caseExample: ModuleCaseExample;
  practicalExercises: string[];
  reflectionQuestions: string[];
  quiz: QuizQuestion[];
  readingRecommendations: { title: string; author: string; note: string }[];
  familyActivity: {
    title: string;
    description: string;
    steps: string[];
  };
}

export type FamilyRelationship =
  | 'Bisabuelo/a'
  | 'Abuelo/a'
  | 'Padre'
  | 'Madre'
  | 'Tío/a'
  | 'Cónyuge'
  | 'Hermano/a'
  | 'Hijo/a'
  | 'Nieto/a';

export interface FamilyMember {
  id: string;
  fullName: string;
  relationship: FamilyRelationship;
  generation: 1 | 2 | 3 | 4 | 5; // 1=Bisabuelos, 2=Abuelos, 3=Padres/Tíos/Cónyuge, 4=Hijos/Hermanos, 5=Nietos
  birthDate: string;
  importantEvents: string;
  notes: string;
  photoDataUrl?: string;
  isMinor?: boolean;
  createdAt: string;
}

export type ShieldShape = 'espanol' | 'frances' | 'suizo' | 'circular' | 'ojival';
export type ShieldDivision = 'liso' | 'partido' | 'cortado' | 'cuartelado' | 'chevron';
export type HeraldrySymbol =
  | 'arbol'
  | 'libro'
  | 'paloma'
  | 'estrella'
  | 'union'
  | 'fe'
  | 'olivo'
  | 'corona';

export interface FamilyShield {
  id: string;
  familyName: string;
  motto: string;
  shape: ShieldShape;
  division: ShieldDivision;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  centralSymbol: HeraldrySymbol;
  secondarySymbol: HeraldrySymbol | 'ninguno';
  createdAt: string;
}

export interface NameCatalogEntry {
  key: string;
  display: string;
  type: 'Nombre' | 'Apellido';
  etymology: string;
  linguisticMeaning: string;
  variants: string[];
  geographicOrigin: string;
  culturalReferences: string;
  historicalFigures: string[];
  sources: string[];
}

export type HistoryCategory =
  | 'Abuelos'
  | 'Infancia'
  | 'Tradición'
  | 'Enseñanza'
  | 'Acontecimiento';

export interface FamilyHistoryEntry {
  id: string;
  year: string;
  title: string;
  category: HistoryCategory;
  story: string;
  lessonLearned: string;
  photoDataUrl?: string;
  createdAt: string;
}

export interface LegacyLetter {
  id: string;
  recipient: string;
  title: string;
  learnedFromParents: string;
  teachChildren: string;
  valuesToKeep: string;
  mistakesToAvoid: string;
  lifeTestimony: string;
  faithAndHope: string;
  updatedAt: string;
}

export interface ReflectionJournalEntry {
  id: string;
  moduleId?: string;
  prompt: string;
  response: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  author: string;
  date: string;
}

export interface FamilyAgreement {
  id: string;
  topic: string;
  commitment: string;
  participants: string;
  createdAt: string;
}

export interface UserProgress {
  completedLessonIds: string[];
  completedExerciseKeys: string[];
  quizScores: Record<string, { score: number; total: number; completedAt: string }>;
  completedChallengeIds: string[];
  parentingQuizResult?: {
    profileTitle: string;
    summary: string;
    completedAt: string;
  };
}

export interface AdminSettings {
  certificatesEnabled: boolean;
  minCompletionPercentForCertificate: number;
  directorName: string;
  institutionName: string;
}

export interface AppState {
  theme: 'light' | 'dark';
  privacyConsentAccepted: boolean;
  privacyConsentDate: string | null;
  participantName: string;
  familyMembers: FamilyMember[];
  shields: FamilyShield[];
  historyEntries: FamilyHistoryEntry[];
  legacyLetters: LegacyLetter[];
  reflections: ReflectionJournalEntry[];
  agreements: FamilyAgreement[];
  progress: UserProgress;
  customModules: CourseModule[];
  announcements: Announcement[];
  adminSettings: AdminSettings;
}
