import React, { useState } from 'react';
import { Download, Edit3, Printer, Save, ScrollText, Trash2 } from 'lucide-react';
import { LegacyLetter } from '../../types';
import { downloadTextFile } from '../../utils/storage';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface LegacyLettersViewProps {
  letters: LegacyLetter[];
  onSaveLetter: (letter: LegacyLetter) => void;
  onDeleteLetter: (id: string) => void;
}

export const LegacyLettersView: React.FC<LegacyLettersViewProps> = ({
  letters,
  onSaveLetter,
  onDeleteLetter,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [recipient, setRecipient] = useState('');
  const [title, setTitle] = useState('');
  const [learnedFromParents, setLearnedFromParents] = useState('');
  const [teachChildren, setTeachChildren] = useState('');
  const [valuesToKeep, setValuesToKeep] = useState('');
  const [mistakesToAvoid, setMistakesToAvoid] = useState('');
  const [lifeTestimony, setLifeTestimony] = useState('');
  const [faithAndHope, setFaithAndHope] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [previewLetter, setPreviewLetter] = useState<LegacyLetter | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setRecipient('');
    setTitle('');
    setLearnedFromParents('');
    setTeachChildren('');
    setValuesToKeep('');
    setMistakesToAvoid('');
    setLifeTestimony('');
    setFaithAndHope('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient.trim() || !title.trim()) return;
    const saved: LegacyLetter = {
      id: editingId || `letter-${Date.now()}`,
      recipient: recipient.trim(),
      title: title.trim(),
      learnedFromParents: learnedFromParents.trim(),
      teachChildren: teachChildren.trim(),
      valuesToKeep: valuesToKeep.trim(),
      mistakesToAvoid: mistakesToAvoid.trim(),
      lifeTestimony: lifeTestimony.trim(),
      faithAndHope: faithAndHope.trim(),
      updatedAt: new Date().toISOString(),
    };
    onSaveLetter(saved);
    setPreviewLetter(saved);
    resetForm();
  };

  const exportLetterTxt = (letter: LegacyLetter) => {
    const content = [
      `CARTA DE LEGADO FAMILIAR - JAIRRESTAURA`,
      `Título: ${letter.title}`,
      `Para: ${letter.recipient}`,
      `Fecha: ${new Date(letter.updatedAt).toLocaleDateString('es-ES')}`,
      ``,
      `1. Lo que aprendí de mis padres:\n${letter.learnedFromParents || '-'}`,
      ``,
      `2. Lo que deseo enseñar a mis hijos:\n${letter.teachChildren || '-'}`,
      ``,
      `3. Los valores que quiero conservar:\n${letter.valuesToKeep || '-'}`,
      ``,
      `4. Errores que deseo que no se repitan:\n${letter.mistakesToAvoid || '-'}`,
      ``,
      `5. Mi testimonio de vida:\n${letter.lifeTestimony || '-'}`,
      ``,
      `6. Mi mensaje de fe y esperanza:\n${letter.faithAndHope || '-'}`,
    ].join('\n');
    downloadTextFile(
      `carta_legado_${letter.recipient.toLowerCase().replace(/\s+/g, '_')}.txt`,
      content,
      'text/plain'
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="no-print lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          {editingId ? 'Editar carta de legado' : 'Escribir carta para las próximas generaciones'}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor="legacy-recipient" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Dirigida a *
            </label>
            <input
              id="legacy-recipient"
              type="text"
              required
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="Ej. A mis hijos y nietos"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <div>
            <label htmlFor="legacy-title" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              Título de la carta *
            </label>
            <input
              id="legacy-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Lo que quiero que nunca olviden"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {[
          { id: 'legacy-learned', label: 'Lo que aprendí de mis padres', val: learnedFromParents, set: setLearnedFromParents },
          { id: 'legacy-teach', label: 'Lo que deseo enseñar a mis hijos', val: teachChildren, set: setTeachChildren },
          { id: 'legacy-values', label: 'Los valores que quiero conservar en nuestra familia', val: valuesToKeep, set: setValuesToKeep },
          { id: 'legacy-mistakes', label: 'Los errores que deseo que las próximas generaciones no repitan', val: mistakesToAvoid, set: setMistakesToAvoid },
          { id: 'legacy-testimony', label: 'Mi testimonio de vida', val: lifeTestimony, set: setLifeTestimony },
          { id: 'legacy-faith', label: 'Mi mensaje de fe y esperanza', val: faithAndHope, set: setFaithAndHope },
        ].map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {field.label}
            </label>
            <textarea
              id={field.id}
              rows={2}
              value={field.val}
              onChange={(e) => field.set(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
        ))}

        <div className="flex items-center gap-2 pt-2">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {editingId ? 'Guardar cambios' : 'Guardar carta'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>

      {/* Saved Letters & Printable Preview */}
      <div className="lg:col-span-6 space-y-5">
        <div className="no-print rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-3">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Mis cartas guardadas ({letters.length})
          </h3>
          {letters.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Aún no has redactado cartas de legado. Completa el formulario para crear un tesoro escrito para tus hijos
              y nietos.
            </p>
          ) : (
            <div className="space-y-2.5">
              {letters.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewLetter(l)}
                    className="text-left cursor-pointer"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-emerald-800 dark:hover:text-emerald-400">
                      {l.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Para: {l.recipient} · {new Date(l.updatedAt).toLocaleDateString('es-ES')}
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(l.id);
                        setRecipient(l.recipient);
                        setTitle(l.title);
                        setLearnedFromParents(l.learnedFromParents);
                        setTeachChildren(l.teachChildren);
                        setValuesToKeep(l.valuesToKeep);
                        setMistakesToAvoid(l.mistakesToAvoid);
                        setLifeTestimony(l.lifeTestimony);
                        setFaithAndHope(l.faithAndHope);
                      }}
                      className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      aria-label="Editar carta"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => exportLetterTxt(l)}
                      className="p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      aria-label="Exportar carta"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(l.id)}
                      className="p-1.5 text-red-600 hover:text-red-700 cursor-pointer"
                      aria-label="Eliminar carta"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {previewLetter && (
          <article className="print-area rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Carta de Legado · Para {previewLetter.recipient}
                </p>
                <h4 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {previewLetter.title}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Imprimir
              </button>
            </div>

            {[
              { heading: 'Lo que aprendí de mis padres', body: previewLetter.learnedFromParents },
              { heading: 'Lo que deseo enseñar a mis hijos', body: previewLetter.teachChildren },
              { heading: 'Valores que deseo conservar', body: previewLetter.valuesToKeep },
              { heading: 'Errores que deseo que no se repitan', body: previewLetter.mistakesToAvoid },
              { heading: 'Mi testimonio de vida', body: previewLetter.lifeTestimony },
              { heading: 'Mi mensaje de fe y esperanza', body: previewLetter.faithAndHope },
            ]
              .filter((s) => s.body)
              .map((sec) => (
                <div key={sec.heading} className="space-y-1">
                  <h5 className="text-xs font-semibold text-emerald-800 dark:text-emerald-400">{sec.heading}</h5>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                    {sec.body}
                  </p>
                </div>
              ))}
          </article>
        )}

        {!previewLetter && letters.length === 0 && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
            <ScrollText className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Las palabras escritas con amor trascienden generaciones. Aquí podrás previsualizar e imprimir tus cartas.
            </p>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="¿Eliminar esta carta de legado?"
        description="Esta carta se eliminará de forma permanente de tu almacenamiento local."
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (confirmDeleteId) {
            onDeleteLetter(confirmDeleteId);
            if (previewLetter?.id === confirmDeleteId) setPreviewLetter(null);
          }
          setConfirmDeleteId(null);
        }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
};
