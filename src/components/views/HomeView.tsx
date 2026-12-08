import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Download,
  HeartHandshake,
  History,
  MessageSquareHeart,
  ScrollText,
  Search,
  Shield,
  Trash2,
  Trees,
  Upload,
} from 'lucide-react';
import { Announcement, AppSection, AppState, FamilySubTab } from '../../types';
import { ConsentBanner } from '../common/ConsentBanner';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface HomeViewProps {
  state: AppState;
  totalModules: number;
  completionPercent: number;
  announcements: Announcement[];
  onNavigate: (section: AppSection, familyTab?: FamilySubTab) => void;
  onAcceptConsent: () => void;
  onExportData: () => void;
  onImportData: (file: File) => void;
  onClearAllData: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  totalModules,
  completionPercent,
  announcements,
  onNavigate,
  onAcceptConsent,
  onExportData,
  onImportData,
  onClearAllData,
}) => {
  const [heroImgError, setHeroImgError] = useState(false);
  const [showEraseConfirm, setShowEraseConfirm] = useState(false);
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const quickAccessItems: {
    number: string;
    title: string;
    description: string;
    actionLabel: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }[] = [
    {
      number: '01',
      title: 'Escuela para Padres',
      description: 'Visión formativa, metodología práctica y herramientas de diálogo familiar sin registro obligatorio.',
      actionLabel: 'Explorar escuela',
      icon: HeartHandshake,
      onClick: () => onNavigate('escuela'),
    },
    {
      number: '02',
      title: 'Cursos y lecciones',
      description: `${totalModules} módulos académicos con casos, ejercicios, reflexión y evaluación.`,
      actionLabel: 'Ir a los módulos',
      icon: BookOpen,
      onClick: () => onNavigate('escuela'),
    },
    {
      number: '03',
      title: 'Mi familia y árbol genealógico',
      description: 'Registra generaciones, parentescos, fechas y fichas privadas de tus seres queridos.',
      actionLabel: 'Abrir árbol',
      icon: Trees,
      onClick: () => onNavigate('familia', 'arbol'),
    },
    {
      number: '04',
      title: 'Mi escudo familiar',
      description: 'Taller simbólico de heráldica para diseñar colores, emblemas y lema del hogar.',
      actionLabel: 'Diseñar escudo',
      icon: Shield,
      onClick: () => onNavigate('familia', 'escudo'),
    },
    {
      number: '05',
      title: 'Significado de nombres y apellidos',
      description: 'Consulta etimológica, variantes históricas y fuentes documentales verificadas.',
      actionLabel: 'Consultar catálogo',
      icon: Search,
      onClick: () => onNavigate('familia', 'nombres'),
    },
    {
      number: '06',
      title: 'Mi historia familiar',
      description: 'Relatos de abuelos, tradiciones, aprendizajes y línea de tiempo cronológica.',
      actionLabel: 'Ver línea de tiempo',
      icon: History,
      onClick: () => onNavigate('familia', 'historia'),
    },
    {
      number: '07',
      title: 'Mi legado',
      description: 'Cartas guiadas para hijos, nietos y futuras generaciones con tus valores y fe.',
      actionLabel: 'Escribir carta',
      icon: ScrollText,
      onClick: () => onNavigate('familia', 'legado'),
    },
    {
      number: '08',
      title: 'Asistente Familiar',
      description: 'Orientación educativa y pastoral en español, con modo local sin conexión.',
      actionLabel: 'Conversar ahora',
      icon: MessageSquareHeart,
      onClick: () => onNavigate('asistente'),
    },
    {
      number: '09',
      title: 'Mi progreso',
      description: 'Avance académico, diario de reflexión, retos semanales y certificado.',
      actionLabel: 'Ver avance',
      icon: Award,
      onClick: () => onNavigate('progreso'),
    },
  ];

  return (
    <div className="space-y-10 pb-12">
      {/* Editorial Hero Split */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
                Escuela para Padres – JAIRRESTAURA · Dirección académica: Pastor Psicólogo Jair Hernández
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 leading-tight text-balance">
                Formar padres, fortalecer familias y transformar generaciones.
              </h1>
              <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
                Un espacio formativo e interactivo que integra psicología familiar, pedagogía práctica, inteligencia
                emocional, orientación pastoral cristiana y preservación de tus raíces y legado.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('escuela')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Comenzar formación
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('familia', 'arbol')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Construir mi árbol familiar
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-slate-100 dark:bg-slate-800">
            {!heroImgError ? (
              <img
                src="/src/assets/images/hero_family_school_1796688863039.jpg"
                alt="Familia reunida alrededor de la mesa compartiendo lectura y diálogo en un hogar cálido"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="h-full w-full object-cover lg:h-full"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-emerald-900/10 via-slate-100 to-amber-500/10 dark:from-emerald-900/30 dark:via-slate-900 dark:to-amber-900/20">
                <Trees className="w-12 h-12 text-emerald-800 dark:text-emerald-400 mb-3" />
                <p className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Escuela para Padres – JAIRRESTAURA
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Workspace Summary Strip */}
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-5 py-4">
        <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
          <span className="font-mono-num font-medium text-slate-900 dark:text-slate-100">
            {totalModules} módulos disponibles
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">
            Avance personal: {completionPercent}%
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">
            {state.familyMembers.length} familiares registrados
          </span>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('progreso')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
        >
          Consultar mi progreso y certificado
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* Privacy & Minor Data Consent */}
      <ConsentBanner
        accepted={state.privacyConsentAccepted}
        consentDate={state.privacyConsentDate}
        onAccept={onAcceptConsent}
      />

      {/* 9 Core Quick Access Directory */}
      <section aria-labelledby="accesos-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="accesos-heading" className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Accesos de la Escuela y Legado Familiar
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Selecciona un área para estudiar, practicar en casa o documentar tu historia familiar.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quickAccessItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.number}
                type="button"
                onClick={item.onClick}
                className="group text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 hover:border-emerald-700/60 dark:hover:border-emerald-500/60 transition-colors flex flex-col justify-between gap-5 cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-mono-num font-medium">{item.number}.</span>
                    <Icon className="w-5 h-5 text-emerald-800 dark:text-emerald-400" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 group-hover:text-emerald-800 dark:group-hover:text-emerald-400 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                  {item.actionLabel}
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Academic Announcements & Data Portability */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Avisos de Dirección Académica
          </h2>
          {announcements.length === 0 ? (
            <p className="text-sm text-slate-600 dark:text-slate-400">No hay anuncios publicados actualmente.</p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {announcements.map((ann) => (
                <article key={ann.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                  <div className="text-xs text-slate-600 dark:text-slate-400">
                    <span>{ann.author}</span>
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono-num">{ann.date}</span>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{ann.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{ann.body}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              Respaldo y control de tus datos
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Tus datos familiares y de progreso se almacenan localmente en tu navegador. Exporta una copia JSON
              verificable, restaura un respaldo previo (con validación y confirmación previa) o borra por completo tus
              registros de este dispositivo.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onExportData}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Exportar respaldo
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Importar respaldo
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              aria-label="Seleccionar archivo JSON de respaldo"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImportData(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => setShowEraseConfirm(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-red-200 dark:border-red-900/60 px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Borrar datos personales
            </button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={showEraseConfirm}
        title="¿Borrar todos los datos personales?"
        description="Esta acción eliminará de este dispositivo tu árbol genealógico, escudos guardados, historias familiares, cartas de legado, reflexiones y avance en los módulos. Te recomendamos exportar un respaldo antes si deseas conservarlos."
        confirmLabel="Sí, borrar todo"
        cancelLabel="Cancelar"
        destructive
        onConfirm={() => {
          setShowEraseConfirm(false);
          onClearAllData();
        }}
        onCancel={() => setShowEraseConfirm(false)}
      />
    </div>
  );
};
