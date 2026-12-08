import React from 'react';
import { AppSection } from '../../types';

interface TopNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'inicio', label: 'Inicio' },
  { id: 'escuela', label: 'Escuela' },
  { id: 'familia', label: 'Mi Familia' },
  { id: 'asistente', label: 'Asistente' },
  { id: 'progreso', label: 'Progreso' },
];

export const TopNav: React.FC<TopNavProps> = ({ activeSection, onNavigate }) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8 h-16">
        <button
          type="button"
          onClick={() => onNavigate('inicio')}
          className="font-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
        >
          JAIRRESTAURA
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Navegación principal">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                  isActive
                    ? 'text-emerald-800 dark:text-emerald-400 underline decoration-2 underline-offset-8'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:underline hover:underline-offset-8'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => onNavigate(activeSection === 'admin' ? 'inicio' : 'admin')}
            className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
          >
            {activeSection === 'admin' ? 'Salir de Admin' : 'Panel Admin'}
          </button>
        </div>
      </div>
    </header>
  );
};
