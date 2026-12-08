import React, { useEffect, useState } from 'react';
import { AlertCircle, ExternalLink, X } from 'lucide-react';
import {
  buildPastorWhatsAppUrl,
  WHATSAPP_INITIAL_MESSAGE,
  WHATSAPP_PRESENTATION_TEXT,
} from '../../config/whatsapp';

interface WhatsAppPastorButtonProps {
  variant: 'floating' | 'inline';
  onOpenAdmin: () => void;
  onOpenAssistant: () => void;
}

const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12.03 2C6.5 2 2 6.46 2 11.96c0 1.94.56 3.76 1.53 5.3L2 22l4.88-1.49a10.03 10.03 0 0 0 5.15 1.41h.01c5.52 0 10.02-4.46 10.02-9.96C22.06 6.46 17.56 2 12.03 2Zm5.82 14.11c-.25.7-1.45 1.34-2.01 1.42-.51.08-1.17.11-1.89-.12-.44-.14-1-.33-1.72-.64-3.03-1.31-5-4.38-5.15-4.58-.15-.2-1.23-1.63-1.23-3.11 0-1.48.77-2.21 1.05-2.51.28-.3.61-.38.81-.38.2 0 .4 0 .58.01.19.01.44-.07.69.53.25.6.85 2.08.93 2.23.08.15.13.33.03.53-.1.2-.15.33-.3.51-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.8 1.31 1.72 2.13 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.23.58.35.08.13.08.73-.17 1.43Z" />
  </svg>
);

export const WhatsAppPastorButton: React.FC<WhatsAppPastorButtonProps> = ({
  variant,
  onOpenAdmin,
  onOpenAssistant,
}) => {
  const [showUnconfiguredModal, setShowUnconfiguredModal] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const whatsappUrl = buildPastorWhatsAppUrl();

  useEffect(() => {
    if (!showUnconfiguredModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowUnconfiguredModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showUnconfiguredModal]);

  const handleUnconfiguredClick = () => {
    setShowUnconfiguredModal(true);
  };

  return (
    <>
      {variant === 'floating' ? (
        <div
          className="no-print hidden md:flex fixed bottom-6 right-6 z-40 flex-col items-end gap-2.5"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Identity popover shown smoothly on hover/focus */}
          {isHovered && (
            <div className="w-80 rounded-xl border border-emerald-700/30 dark:border-emerald-500/30 bg-white dark:bg-slate-900 p-4 shadow-xl text-left transition-opacity duration-200">
              <p className="text-xs font-semibold text-[#128C7E] dark:text-emerald-400">
                Orientación pastoral y acompañamiento familiar
              </p>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {WHATSAPP_PRESENTATION_TEXT}
              </p>
              <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                Canal de orientación familiar · No es un servicio de emergencias.
              </p>
            </div>
          )}

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="HABLAR CON EL PASTOR PSICÓLOGO — Orientación pastoral y acompañamiento familiar"
              className="group inline-flex items-center gap-3 rounded-2xl bg-[#128C7E] hover:bg-[#0E7266] text-white px-4 py-3 shadow-lg transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-slate-950">
                <WhatsAppIcon className="w-5 h-5" />
              </span>
              <span className="flex flex-col text-left">
                <span className="text-xs font-bold tracking-wide whitespace-nowrap">
                  HABLAR CON EL PASTOR PSICÓLOGO
                </span>
                <span className="text-[11px] text-emerald-50/95 whitespace-nowrap">
                  Orientación pastoral y acompañamiento familiar.
                </span>
              </span>
            </a>
          ) : (
            <button
              type="button"
              onClick={handleUnconfiguredClick}
              title="HABLAR CON EL PASTOR PSICÓLOGO — Orientación pastoral y acompañamiento familiar"
              className="group inline-flex items-center gap-3 rounded-2xl bg-[#128C7E] hover:bg-[#0E7266] text-white px-4 py-3 shadow-lg transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-slate-950">
                <WhatsAppIcon className="w-5 h-5" />
              </span>
              <span className="flex flex-col text-left">
                <span className="text-xs font-bold tracking-wide whitespace-nowrap">
                  HABLAR CON EL PASTOR PSICÓLOGO
                </span>
                <span className="text-[11px] text-emerald-50/95 whitespace-nowrap">
                  Orientación pastoral y acompañamiento familiar.
                </span>
              </span>
            </button>
          )}
        </div>
      ) : (
        <div className="no-print md:hidden w-full">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-xl bg-[#128C7E] hover:bg-[#0E7266] text-white px-3.5 py-2.5 shadow-sm transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#25D366] text-slate-950">
                  <WhatsAppIcon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">
                    HABLAR CON EL PASTOR PSICÓLOGO
                  </div>
                  <div className="text-[11px] text-emerald-50/90 truncate">
                    Orientación pastoral y acompañamiento familiar.
                  </div>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 shrink-0 text-emerald-50" />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleUnconfiguredClick}
              className="w-full text-left flex items-center justify-between gap-3 rounded-xl bg-[#128C7E] hover:bg-[#0E7266] text-white px-3.5 py-2.5 shadow-sm transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#25D366] text-slate-950">
                  <WhatsAppIcon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">
                    HABLAR CON EL PASTOR PSICÓLOGO
                  </div>
                  <div className="text-[11px] text-emerald-50/90 truncate">
                    Orientación pastoral y acompañamiento familiar.
                  </div>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 shrink-0 text-emerald-50" />
            </button>
          )}
        </div>
      )}

      {/* Respectful notice modal when WHATSAPP_PASTOR_NUMBER is not yet configured */}
      {showUnconfiguredModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="whatsapp-notice-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#25D366]/20 text-[#128C7E] dark:text-emerald-400">
                  <WhatsAppIcon className="w-5 h-5" />
                </span>
                <div>
                  <h3 id="whatsapp-notice-title" className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Acompañamiento Pastoral JAIRRESTAURA
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Orientación pastoral y acompañamiento familiar
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowUnconfiguredModal(false)}
                aria-label="Cerrar aviso"
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {WHATSAPP_PRESENTATION_TEXT}
            </p>

            <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex items-start gap-2.5 text-xs text-amber-950 dark:text-amber-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
              <div className="space-y-1 leading-relaxed">
                <p className="font-semibold">
                  Aviso al administrador: número de WhatsApp pendiente de configuración
                </p>
                <p>
                  Todavía no se ha configurado el número telefónico oficial en la variable central{' '}
                  <code className="font-mono-num font-semibold">WHATSAPP_PASTOR_NUMBER</code> (archivo{' '}
                  <code className="font-mono-num">src/config/whatsapp.ts</code>). No se generan enlaces falsos ni de
                  prueba.
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-slate-800 dark:text-slate-200">
                Mensaje inicial preparado al activarse el enlace:
              </p>
              <p className="italic">"{WHATSAPP_INITIAL_MESSAGE}"</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                Nota: este canal no es un servicio de emergencias ni garantiza respuesta inmediata.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowUnconfiguredModal(false);
                  onOpenAssistant();
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Ir al Asistente Familiar
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUnconfiguredModal(false);
                  onOpenAdmin();
                }}
                className="rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
              >
                Ver aviso en Panel Admin
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
