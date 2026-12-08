import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface ThemeToggleButtonProps {
  theme: 'light' | 'dark';
  onToggle: () => void;
}

export const ThemeToggleButton: React.FC<ThemeToggleButtonProps> = ({ theme, onToggle }) => {
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Cambiar a Modo Día' : 'Cambiar a Modo Noche'}
      title={isDark ? 'Cambiar a Modo Día' : 'Cambiar a Modo Noche'}
      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700"
    >
      {isDark ? (
        <>
          <Moon className="w-4 h-4 text-amber-300 shrink-0" />
          <span>Modo Noche</span>
        </>
      ) : (
        <>
          <Sun className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Modo Día</span>
        </>
      )}
    </button>
  );
};
