import React from 'react';
import { ShieldCheck } from 'lucide-react';

interface ConsentBannerProps {
  accepted: boolean;
  consentDate: string | null;
  onAccept: () => void;
}

export const ConsentBanner: React.FC<ConsentBannerProps> = ({
  accepted,
  consentDate,
  onAccept,
}) => {
  if (accepted) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/60 dark:bg-emerald-950/30 px-4 py-3 text-xs text-emerald-900 dark:text-emerald-200">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
          <span>
            Almacenamiento privado activo en este dispositivo. Consentimiento registrado
            {consentDate ? ` el ${new Date(consentDate).toLocaleDateString('es-ES')}` : ''}.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Privacidad y protección especial de datos familiares y de menores
            </h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              En JAIRRESTAURA tu información familiar, fotografías, árbol genealógico y cartas de legado se almacenan
              exclusivamente de forma privada en tu navegador. No compartimos datos con terceros ni publicamos información
              de menores. Puedes exportar o borrar todos tus registros en cualquier momento.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onAccept}
          className="rounded-lg bg-emerald-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Aceptar y habilitar registro privado
        </button>
      </div>
    </div>
  );
};
