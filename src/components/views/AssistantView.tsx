import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  HeartHandshake,
  Info,
  Printer,
  Send,
  Shield,
  Trash2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { FamilyAgreement } from '../../types';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import {
  AssistantRecommendation,
  generateLocalAssistantReply,
} from '../../utils/localAssistantEngine';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  modeLabel?: string;
  isExternalAi?: boolean;
  recommendedModules?: AssistantRecommendation[];
  reflectionExercise?: string;
}

interface AssistantViewProps {
  agreements: FamilyAgreement[];
  onSaveAgreement: (agreement: Omit<FamilyAgreement, 'id' | 'createdAt'>) => void;
  onDeleteAgreement: (id: string) => void;
  onOpenModule: (moduleId: string) => void;
}

const QUICK_PROMPTS = [
  '¿Cómo establecer límites firmes sin gritar cuando hay rabietas?',
  'Mi hijo adolescente se encierra y responde con monosílabos, ¿qué hago?',
  '¿Cómo acordar horarios saludables para celulares y videojuegos?',
  '¿Cómo dialogar en pareja cuando no coincidimos en las reglas?',
];

export const AssistantView: React.FC<AssistantViewProps> = ({
  agreements,
  onSaveAgreement,
  onDeleteAgreement,
  onOpenModule,
}) => {
  const isOnline = useOnlineStatus();
  const [serverAiAvailable, setServerAiAvailable] = useState(false);
  const [localOnlyMode, setLocalOnlyMode] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        'Bienvenido/a al Asistente Familiar JAIRRESTAURA. Estoy aquí para acompañarte con calidez y respeto en dudas sobre crianza, comunicación, límites, emociones, adolescencia o vida familiar.\n\n' +
        'Cuéntame qué situación estás viviendo en casa y te propondré orientación práctica, un ejercicio de reflexión y los módulos recomendados de nuestra escuela.',
      modeLabel: 'Motor educativo local (en tu dispositivo)',
      isExternalAi: false,
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  // Family Agreement Builder state
  const [topic, setTopic] = useState('');
  const [commitment, setCommitment] = useState('');
  const [participants, setParticipants] = useState('Toda la familia');

  useEffect(() => {
    let active = true;
    if (!isOnline) {
      setServerAiAvailable(false);
      return;
    }

    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { aiConfigured?: boolean } | null) => {
        if (active) {
          setServerAiAvailable(Boolean(data?.aiConfigured));
        }
      })
      .catch(() => {
        if (active) setServerAiAvailable(false);
      });

    return () => {
      active = false;
    };
  }, [isOnline]);

  const willUseExternalAi = isOnline && serverAiAvailable && !localOnlyMode;

  const sendMessage = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || isSending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setIsSending(true);

    if (willUseExternalAi) {
      try {
        const res = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: clean,
            history: nextHistory.slice(-6).map((m) => ({ role: m.role, text: m.text })),
          }),
        });

        if (res.ok) {
          const data = (await res.json()) as { fallback?: boolean; reply?: string };
          if (!data.fallback && data.reply) {
            const localHints = generateLocalAssistantReply(clean);
            setMessages((prev) => [
              ...prev,
              {
                id: `a-${Date.now()}`,
                role: 'assistant',
                text: data.reply || localHints.text,
                modeLabel: 'IA educativa en línea (servicio externo)',
                isExternalAi: true,
                recommendedModules: localHints.recommendedModules,
              },
            ]);
            setIsSending(false);
            return;
          }
        }
      } catch {
        // Fallback to local engine if request fails
      }
    }

    const localReply = generateLocalAssistantReply(clean);
    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: localReply.text,
        modeLabel: 'Motor educativo local (sin conexión externa)',
        isExternalAi: false,
        recommendedModules: localReply.recommendedModules,
        reflectionExercise: localReply.reflectionExercise,
      },
    ]);
    setIsSending(false);
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Ethical & Transparency Notice */}
      <div className="no-print rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
        <Info className="w-5 h-5 shrink-0 mt-0.5 text-emerald-800 dark:text-emerald-400" />
        <div className="space-y-1.5">
          <p className="font-semibold text-slate-900 dark:text-slate-100">
            Asistente Familiar JAIRRESTAURA · Alcance educativo, pastoral y privacidad
          </p>
          <p className="leading-relaxed">
            Este espacio brinda <strong>educación familiar y orientación pastoral respetuosa</strong>. No realiza
            diagnósticos clínicos ni reemplaza la psicoterapia o atención médica presencial. Distingue dos modos:
            cuando el <strong>motor local</strong> está activo, toda la guía se genera dentro de tu navegador sin enviar
            mensajes fuera del dispositivo; cuando usas la <strong>IA educativa en línea</strong>, el texto de tu
            consulta se envía al servidor de la escuela para responder con IA.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Chat Interface */}
        <section className="no-print lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
          <div className="border-b border-slate-200 dark:border-slate-800 px-6 py-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <HeartHandshake className="w-5 h-5 text-emerald-800 dark:text-emerald-400 shrink-0" />
                <div>
                  <h1 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    Conversación de orientación familiar
                  </h1>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Respuestas respetuosas en español, con recomendaciones de lecciones y acuerdos
                  </p>
                </div>
              </div>

              <button
                type="button"
                aria-pressed={localOnlyMode}
                onClick={() => setLocalOnlyMode((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                  localOnlyMode
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Shield className="w-3.5 h-3.5 shrink-0" />
                {localOnlyMode ? 'Modo 100% local activo' : 'Solo modo local'}
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              {willUseExternalAi ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                  <span>
                    Modo actual: <strong>IA educativa en línea</strong> (tu consulta se envía al servicio externo de IA;
                    si se pierde la conexión cambia automáticamente al motor local).
                  </span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400 shrink-0" />
                  <span>
                    Modo actual: <strong>Motor educativo local</strong> (sin envío de consultas fuera de tu dispositivo).
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="p-5 space-y-4 max-h-[480px] overflow-y-auto" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                    msg.role === 'user'
                      ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                      : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                  }`}
                >
                  {msg.modeLabel && (
                    <div
                      className={`text-[11px] font-semibold mb-1 ${
                        msg.isExternalAi
                          ? 'text-sky-800 dark:text-sky-300'
                          : 'text-emerald-800 dark:text-emerald-400'
                      }`}
                    >
                      {msg.modeLabel}
                    </div>
                  )}
                  <p>{msg.text}</p>

                  {msg.reflectionExercise && (
                    <div className="mt-3 rounded-lg bg-white/80 dark:bg-slate-900/70 p-3 text-xs text-slate-700 dark:text-slate-300">
                      <strong>Ejercicio sugerido:</strong> {msg.reflectionExercise}
                    </div>
                  )}

                  {msg.recommendedModules && msg.recommendedModules.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-200/80 dark:border-slate-700/80 space-y-1.5">
                      <span className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        Lecciones recomendadas en la escuela:
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {msg.recommendedModules.map((mod) => (
                          <button
                            key={mod.moduleId}
                            type="button"
                            onClick={() => onOpenModule(mod.moduleId)}
                            className="inline-flex items-center gap-1 rounded-md bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-emerald-800 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-slate-800 cursor-pointer"
                          >
                            {mod.moduleTitle}
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isSending && (
              <div className="text-xs text-slate-600 dark:text-slate-400 px-2" role="status">
                Preparando orientación familiar...
              </div>
            )}
          </div>

          {/* Starter Prompts */}
          <div className="px-5 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40">
            <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-2">
              Consultas frecuentes para comenzar:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-300 hover:border-emerald-700 cursor-pointer text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5"
          >
            <label htmlFor="assistant-chat-input" className="sr-only">
              Escribe tu consulta para el asistente familiar
            </label>
            <input
              id="assistant-chat-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe una situación cotidiana en casa o haz una pregunta..."
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-700"
            />
            <button
              type="submit"
              disabled={!input.trim() || isSending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 disabled:opacity-40 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Enviar
            </button>
          </form>
        </section>

        {/* Family Agreements Builder */}
        <section className="print-area lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                Constructor de acuerdos familiares
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                Convierte lo aprendido en compromisos claros, amables y visibles para todos en el hogar.
              </p>
            </div>
            {agreements.length > 0 && (
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir
              </button>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!topic.trim() || !commitment.trim()) return;
              onSaveAgreement({
                topic: topic.trim(),
                commitment: commitment.trim(),
                participants: participants.trim() || 'Toda la familia',
              });
              setTopic('');
              setCommitment('');
            }}
            className="no-print space-y-3"
          >
            <div>
              <label htmlFor="agreement-topic" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Área del acuerdo
              </label>
              <input
                id="agreement-topic"
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Ej. Uso de celulares en la cena"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="agreement-commitment" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Compromiso positivo acordado
              </label>
              <textarea
                id="agreement-commitment"
                rows={2}
                required
                value={commitment}
                onChange={(e) => setCommitment(e.target.value)}
                placeholder="Ej. Guardamos los teléfonos en la cesta antes de cenar para escucharnos con calma."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="agreement-participants" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Participantes
              </label>
              <input
                id="agreement-participants"
                type="text"
                value={participants}
                onChange={(e) => setParticipants(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-emerald-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
            >
              Guardar acuerdo familiar
            </button>
          </form>

          <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              Acuerdos vigentes en casa ({agreements.length})
            </h3>
            {agreements.length === 0 ? (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Aún no hay acuerdos guardados. Redacta el primero con tu familia.
              </p>
            ) : (
              <div className="space-y-2.5">
                {agreements.map((ag) => (
                  <div
                    key={ag.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 flex items-start justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{ag.topic}</span>
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-200">{ag.commitment}</p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        {ag.participants} · {new Date(ag.createdAt).toLocaleDateString('es-ES')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteAgreement(ag.id)}
                      className="no-print text-red-600 hover:text-red-700 p-1 cursor-pointer"
                      aria-label={`Eliminar acuerdo ${ag.topic}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
