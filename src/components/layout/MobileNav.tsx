import React from 'react';
import { BookOpen, GraduationCap, Home, MessageSquareHeart, Trees } from 'lucide-react';
import { AppSection } from '../../types';

interface MobileNavProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
}

const MOBILE_ITEMS: { id: AppSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'escuela', label: 'Escuela', icon: BookOpen },
  { id: 'familia', label: 'Familia', icon: Trees },
  { id: 'asistente', label: 'Asistente', icon: MessageSquareHeart },
  { id: 'progreso', label: 'Progreso', icon: GraduationCap },
];

export const MobileNav: React.FC<MobileNavProps> = ({ activeSection, onNavigate }) => {
  return (
    <nav
      aria-label="Navegación móvil"
      className="no-print md:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm"
    >
      <div className="grid grid-cols-5 h-14">
        {MOBILE_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                active
                  ? 'text-emerald-800 dark:text-emerald-400'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
