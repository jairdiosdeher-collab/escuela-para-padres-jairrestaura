import React, { useMemo, useState } from 'react';
import { BookMarked, Info, Search } from 'lucide-react';
import { NAMES_CATALOG } from '../../data/namesCatalog';

function normalizeText(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export const NameExplorer: React.FC = () => {
  const [query, setQuery] = useState('Jair');

  const normalizedQuery = normalizeText(query);

  const matchedEntry = useMemo(() => {
    if (!normalizedQuery) return null;
    return (
      NAMES_CATALOG.find(
        (entry) =>
          normalizeText(entry.key) === normalizedQuery ||
          normalizeText(entry.display) === normalizedQuery ||
          entry.variants.some((v) => normalizeText(v) === normalizedQuery)
      ) || null
    );
  }, [normalizedQuery]);

  const partialMatches = useMemo(() => {
    if (!normalizedQuery || matchedEntry) return [];
    return NAMES_CATALOG.filter(
      (entry) =>
        normalizeText(entry.display).includes(normalizedQuery) ||
        entry.variants.some((v) => normalizeText(v).includes(normalizedQuery))
    );
  }, [normalizedQuery, matchedEntry]);

  return (
    <div className="space-y-6">
      {/* Honest Methodological Disclaimer */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-start gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
        <Info className="w-5 h-5 shrink-0 mt-0.5 text-emerald-800 dark:text-emerald-400" />
        <p className="leading-relaxed">
          <strong>Rigor etimológico e histórico:</strong> Consultamos únicamente fuentes lingüísticas e históricas
          verificadas. No inventamos significados ni genealogías, y el significado lingüístico de un nombre nunca define
          ni predice la personalidad o el destino de una persona.
        </p>
      </div>

      {/* Search Box */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
        <label htmlFor="name-search" className="block font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Buscar nombre o apellido
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="name-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Escribe un nombre o apellido (ej. Jair, Hernández, Sofía, García...)"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 pl-10 pr-4 py-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Registros verificados frecuentes:</span>
          {NAMES_CATALOG.slice(0, 10).map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => setQuery(entry.display)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                matchedEntry?.key === entry.key
                  ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
              }`}
            >
              {entry.display}
            </button>
          ))}
        </div>
      </div>

      {/* Result Area */}
      {matchedEntry ? (
        <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5">
          <div className="space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {matchedEntry.type} · Registro etimológico verificado
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
              {matchedEntry.display}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Posible origen etimológico</h4>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{matchedEntry.etymology}</p>
            </div>

            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Significado lingüístico e histórico</h4>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{matchedEntry.linguisticMeaning}</p>
            </div>

            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Origen geográfico documentado</h4>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{matchedEntry.geographicOrigin}</p>
            </div>

            <div className="space-y-1">
              <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Variantes relacionadas</h4>
              <p className="text-sm text-slate-800 dark:text-slate-200">{matchedEntry.variants.join(' · ')}</p>
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Referencias culturales e históricas</h4>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {matchedEntry.culturalReferences}
            </p>
            {matchedEntry.historicalFigures.length > 0 && (
              <p className="text-sm text-slate-700 dark:text-slate-300">
                <strong>Personajes históricos o literarios con este {matchedEntry.type.toLowerCase()}:</strong>{' '}
                {matchedEntry.historicalFigures.join('; ')}.
              </p>
            )}
          </div>

          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-4 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300">
            <BookMarked className="w-4 h-4 shrink-0 mt-0.5 text-emerald-800 dark:text-emerald-400" />
            <div>
              <strong className="text-slate-800 dark:text-slate-100">Fuentes documentales y bibliográficas: </strong>
              {matchedEntry.sources.join(' · ')}
            </div>
          </div>
        </article>
      ) : normalizedQuery ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
          <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
            Sin registro etimológico verificado para "{query.trim()}"
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
            Actualmente no contamos con documentación bibliográfica verificada en nuestra base local para este nombre o
            apellido. Fieles al rigor histórico, preferimos indicarlo con transparencia en lugar de inventar
            etimologías o genealogías.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Para investigar tu apellido con rigor documental, puedes consultar el <em>Diccionario Etimológico Comparado de
            los Apellidos Españoles</em> de Gutierre Tibón, archivos parroquiales locales o registros civiles oficiales.
          </p>
          {partialMatches.length > 0 && (
            <div className="pt-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">Coincidencias cercanas: </span>
              {partialMatches.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setQuery(m.display)}
                  className="ml-2 text-xs font-semibold text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  {m.display}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
