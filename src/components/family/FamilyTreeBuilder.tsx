import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Edit3,
  Maximize2,
  Plus,
  Printer,
  ShieldAlert,
  Trash2,
  User,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { FamilyMember, FamilyRelationship } from '../../types';
import { compressImageFile } from '../../utils/imageCompress';
import { downloadTextFile } from '../../utils/storage';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface FamilyTreeBuilderProps {
  members: FamilyMember[];
  privacyAccepted: boolean;
  onAddMember: (member: Omit<FamilyMember, 'id' | 'createdAt'>) => void;
  onUpdateMember: (member: FamilyMember) => void;
  onDeleteMember: (id: string) => void;
  onLoadSampleTree: () => void;
}

const RELATIONSHIP_TO_GEN: Record<FamilyRelationship, 1 | 2 | 3 | 4 | 5> = {
  'Bisabuelo/a': 1,
  'Abuelo/a': 2,
  'Padre': 3,
  'Madre': 3,
  'Tío/a': 3,
  'Cónyuge': 3,
  'Hermano/a': 4,
  'Hijo/a': 4,
  'Nieto/a': 5,
};

const GEN_LABELS: Record<number, string> = {
  1: '1.ª Generación · Bisabuelos',
  2: '2.ª Generación · Abuelos',
  3: '3.ª Generación · Padres, Cónyuge y Tíos',
  4: '4.ª Generación · Hijos y Hermanos',
  5: '5.ª Generación · Nietos',
};

const RELATIONSHIPS: FamilyRelationship[] = [
  'Bisabuelo/a',
  'Abuelo/a',
  'Padre',
  'Madre',
  'Cónyuge',
  'Tío/a',
  'Hermano/a',
  'Hijo/a',
  'Nieto/a',
];

export const FamilyTreeBuilder: React.FC<FamilyTreeBuilderProps> = ({
  members,
  privacyAccepted,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onLoadSampleTree,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isDragging = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form fields
  const [fullName, setFullName] = useState('');
  const [relationship, setRelationship] = useState<FamilyRelationship>('Padre');
  const [birthDate, setBirthDate] = useState('');
  const [importantEvents, setImportantEvents] = useState('');
  const [notes, setNotes] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [isMinor, setIsMinor] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    if (!showForm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowForm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showForm]);

  const groupedGenerations = useMemo(() => {
    const groups: Record<number, FamilyMember[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    members.forEach((m) => {
      groups[m.generation]?.push(m);
    });
    return groups;
  }, [members]);

  const openCreateForm = () => {
    setEditingId(null);
    setFullName('');
    setRelationship('Padre');
    setBirthDate('');
    setImportantEvents('');
    setNotes('');
    setPhotoDataUrl(undefined);
    setIsMinor(false);
    setPhotoError(null);
    setShowForm(true);
  };

  const openEditForm = (m: FamilyMember) => {
    setEditingId(m.id);
    setFullName(m.fullName);
    setRelationship(m.relationship);
    setBirthDate(m.birthDate);
    setImportantEvents(m.importantEvents);
    setNotes(m.notes);
    setPhotoDataUrl(m.photoDataUrl);
    setIsMinor(Boolean(m.isMinor));
    setPhotoError(null);
    setShowForm(true);
  };

  const handlePhotoUpload = async (file: File) => {
    try {
      setPhotoError(null);
      const dataUrl = await compressImageFile(file, 280, 0.75);
      setPhotoDataUrl(dataUrl);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Error al procesar imagen.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    const generation = RELATIONSHIP_TO_GEN[relationship];
    if (editingId) {
      const existing = members.find((m) => m.id === editingId);
      if (existing) {
        const updated: FamilyMember = {
          ...existing,
          fullName: fullName.trim(),
          relationship,
          generation,
          birthDate: birthDate.trim(),
          importantEvents: importantEvents.trim(),
          notes: notes.trim(),
          photoDataUrl,
          isMinor,
        };
        onUpdateMember(updated);
        setSelectedMember(updated);
      }
    } else {
      onAddMember({
        fullName: fullName.trim(),
        relationship,
        generation,
        birthDate: birthDate.trim(),
        importantEvents: importantEvents.trim(),
        notes: notes.trim(),
        photoDataUrl,
        isMinor,
      });
    }
    setShowForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Agregar familiar
          </button>
          {members.length === 0 && (
            <button
              type="button"
              onClick={onLoadSampleTree}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cargar ejemplo ilustrativo
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
            <button
              type="button"
              aria-label="Alejar árbol"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.15).toFixed(2))))}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2.5 text-xs font-mono-num text-slate-700 dark:text-slate-200">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Acercar árbol"
              onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Restablecer vista"
              onClick={() => {
                setZoom(1);
                setPan({ x: 0, y: 0 });
              }}
              className="p-2 border-l border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                'arbol_genealogico_jairrestaura.json',
                JSON.stringify(members, null, 2)
              )
            }
            disabled={members.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            disabled={members.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 disabled:opacity-40 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir
          </button>
        </div>
      </div>

      {!privacyAccepted && (
        <div className="no-print flex items-start gap-2.5 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Recordatorio de protección a menores: la información y fotografías que registres aquí son estrictamente
            privadas en tu dispositivo. No publiques ni compartas datos personales de menores sin consentimiento.
          </span>
        </div>
      )}

      {/* Interactive Pan/Zoom Tree Stage + Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div
          className="print-area lg:col-span-8 relative min-h-[480px] overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 select-none cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            isDragging.current = true;
            dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
          }}
          onPointerMove={(e) => {
            if (!isDragging.current) return;
            setPan({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
          }}
          onPointerUp={() => {
            isDragging.current = false;
          }}
          onPointerLeave={() => {
            isDragging.current = false;
          }}
        >
          {members.length === 0 ? (
            <div className="flex h-[480px] flex-col items-center justify-center p-8 text-center space-y-3">
              <User className="w-10 h-10 text-slate-400" />
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Tu árbol genealógico está listo para comenzar
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md">
                Agrega a tus abuelos, padres, cónyuge, hijos o nietos. Puedes arrastrar el lienzo para desplazarte y
                hacer clic en cualquier integrante para ver o editar su ficha.
              </p>
            </div>
          ) : (
            <div
              className="p-6 sm:p-8 space-y-8 origin-top-left transition-transform duration-75"
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              }}
            >
              {[1, 2, 3, 4, 5].map((gen) => {
                const list = groupedGenerations[gen];
                if (!list || list.length === 0) return null;
                return (
                  <div key={gen} className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {GEN_LABELS[gen]}
                      </span>
                      <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {list.map((m) => {
                        const isSelected = selectedMember?.id === m.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSelectedMember(m)}
                            className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer min-w-[200px] max-w-[260px] ${
                              isSelected
                                ? 'border-emerald-700 bg-emerald-50/80 dark:border-emerald-500 dark:bg-emerald-950/50'
                                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-emerald-600/50'
                            }`}
                          >
                            {m.photoDataUrl ? (
                              <img
                                src={m.photoDataUrl}
                                alt={m.fullName}
                                referrerPolicy="no-referrer"
                                className="h-10 w-10 rounded-lg object-cover shrink-0"
                              />
                            ) : (
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-emerald-800 dark:text-emerald-400 font-display font-semibold text-sm">
                                {m.fullName.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {m.fullName}
                              </div>
                              <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                                {m.relationship}
                                {m.birthDate ? ` · ${m.birthDate}` : ''}
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Member Detail Card */}
        <aside className="no-print lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          {selectedMember ? (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  {selectedMember.photoDataUrl ? (
                    <img
                      src={selectedMember.photoDataUrl}
                      alt={selectedMember.fullName}
                      referrerPolicy="no-referrer"
                      className="h-14 w-14 rounded-xl object-cover shrink-0"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-emerald-800 dark:text-emerald-400 font-display text-xl font-semibold">
                      {selectedMember.fullName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                      {selectedMember.fullName}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {selectedMember.relationship} · Gen. {selectedMember.generation}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3 text-sm border-t border-slate-200 dark:border-slate-800 pt-4">
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Fecha de nacimiento</span>
                  <span className="font-mono-num text-slate-900 dark:text-slate-100">
                    {selectedMember.birthDate || 'No registrada'}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Acontecimientos importantes</span>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedMember.importantEvents || 'Sin acontecimientos registrados todavía.'}
                  </p>
                </div>
                <div>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">Notas y recuerdo</span>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {selectedMember.notes || 'Sin notas adicionales.'}
                  </p>
                </div>
                {selectedMember.isMinor && (
                  <p className="text-xs text-amber-800 dark:text-amber-300">
                    Registro marcado como menor de edad · Resguardo privado activo.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => openEditForm(selectedMember)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(selectedMember.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Eliminar
                </button>
              </div>
            </>
          ) : (
            <div className="text-sm text-slate-500 dark:text-slate-400 space-y-2 py-8 text-center">
              <p className="font-medium text-slate-700 dark:text-slate-200">Ficha del familiar</p>
              <p>Selecciona cualquier integrante en el árbol para consultar o actualizar su información.</p>
            </div>
          )}
        </aside>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="family-member-modal-title"
        >
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xl my-8"
          >
            <h3 id="family-member-modal-title" className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              {editingId ? 'Editar integrante familiar' : 'Registrar integrante en el árbol'}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label htmlFor="fam-full-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Nombre completo *
                </label>
                <input
                  id="fam-full-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ej. Elena Morales de Hernández"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label htmlFor="fam-relationship" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Parentesco *
                </label>
                <select
                  id="fam-relationship"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value as FamilyRelationship)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                >
                  {RELATIONSHIPS.map((rel) => (
                    <option key={rel} value={rel}>
                      {rel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="fam-birth-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Fecha de nacimiento
                </label>
                <input
                  id="fam-birth-date"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="fam-events" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Acontecimientos importantes
                </label>
                <input
                  id="fam-events"
                  type="text"
                  value={importantEvents}
                  onChange={(e) => setImportantEvents(e.target.value)}
                  placeholder="Ej. Nacimiento en Córdoba, matrimonio en 1988, oficio de carpintería..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="fam-notes" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Notas y enseñanzas que nos dejó
                </label>
                <textarea
                  id="fam-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-2 space-y-2">
                <label htmlFor="fam-photo" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Fotografía opcional (se guarda comprimida localmente)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="fam-photo"
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handlePhotoUpload(f);
                    }}
                    className="text-xs text-slate-600 dark:text-slate-300"
                  />
                  {photoDataUrl && (
                    <button
                      type="button"
                      onClick={() => setPhotoDataUrl(undefined)}
                      className="text-xs text-red-600 hover:underline cursor-pointer"
                    >
                      Quitar foto
                    </button>
                  )}
                </div>
                {photoError && <p role="alert" className="text-xs text-red-600">{photoError}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isMinor}
                    onChange={(e) => setIsMinor(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Es menor de edad (reforzar etiqueta de resguardo privado)</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-800 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
              >
                {editingId ? 'Guardar cambios' : 'Registrar familiar'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="¿Eliminar integrante del árbol?"
        description="Se quitará este registro y su ficha de tu árbol genealógico local."
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (confirmDeleteId) {
            onDeleteMember(confirmDeleteId);
            if (selectedMember?.id === confirmDeleteId) setSelectedMember(null);
          }
          setConfirmDeleteId(null);
        }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
};
