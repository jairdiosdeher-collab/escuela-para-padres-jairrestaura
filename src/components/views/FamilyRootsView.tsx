import React from 'react';
import { AppState, FamilyHistoryEntry, FamilyMember, FamilyShield, FamilySubTab, LegacyLetter } from '../../types';
import { FamilyTreeBuilder } from '../family/FamilyTreeBuilder';
import { HeraldryWorkshop } from '../family/HeraldryWorkshop';
import { NameExplorer } from '../family/NameExplorer';
import { FamilyHistoryView } from '../family/FamilyHistoryView';
import { LegacyLettersView } from '../family/LegacyLettersView';

interface FamilyRootsViewProps {
  state: AppState;
  activeTab: FamilySubTab;
  onChangeTab: (tab: FamilySubTab) => void;
  onAddMember: (member: Omit<FamilyMember, 'id' | 'createdAt'>) => void;
  onUpdateMember: (member: FamilyMember) => void;
  onDeleteMember: (id: string) => void;
  onLoadSampleTree: () => void;
  onSaveShield: (shield: FamilyShield) => void;
  onDeleteShield: (id: string) => void;
  onSaveHistory: (entry: FamilyHistoryEntry) => void;
  onDeleteHistory: (id: string) => void;
  onSaveLetter: (letter: LegacyLetter) => void;
  onDeleteLetter: (id: string) => void;
}

const SUB_TABS: { id: FamilySubTab; label: string }[] = [
  { id: 'arbol', label: 'Árbol Genealógico' },
  { id: 'escudo', label: 'Escudo Familiar' },
  { id: 'nombres', label: 'Nombres y Apellidos' },
  { id: 'historia', label: 'Historia Familiar' },
  { id: 'legado', label: 'Mi Legado' },
];

export const FamilyRootsView: React.FC<FamilyRootsViewProps> = ({
  state,
  activeTab,
  onChangeTab,
  onAddMember,
  onUpdateMember,
  onDeleteMember,
  onLoadSampleTree,
  onSaveShield,
  onDeleteShield,
  onSaveHistory,
  onDeleteHistory,
  onSaveLetter,
  onDeleteLetter,
}) => {
  return (
    <div className="space-y-8 pb-12">
      <section className="no-print rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
              Archivo Familiar Privado · Almacenamiento local exclusivo
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
              Mi Familia, Mis Raíces y Mi Legado
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Conoce tus orígenes, honra la historia de tus mayores, diseña un escudo simbólico de valores y deja cartas
              vivas para las próximas generaciones.
            </p>

            <div className="flex flex-wrap gap-1.5 pt-2">
              {SUB_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeTab(t.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeTab === t.id
                      ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 h-44 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src="/src/assets/images/heritage_family_tree_book_1796688863009.jpg"
              alt="Álbum familiar antiguo abierto sobre mesa de madera con brújula y hoja botánica"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {activeTab === 'arbol' && (
        <FamilyTreeBuilder
          members={state.familyMembers}
          privacyAccepted={state.privacyConsentAccepted}
          onAddMember={onAddMember}
          onUpdateMember={onUpdateMember}
          onDeleteMember={onDeleteMember}
          onLoadSampleTree={onLoadSampleTree}
        />
      )}

      {activeTab === 'escudo' && (
        <HeraldryWorkshop
          shields={state.shields}
          onSaveShield={onSaveShield}
          onDeleteShield={onDeleteShield}
        />
      )}

      {activeTab === 'nombres' && <NameExplorer />}

      {activeTab === 'historia' && (
        <FamilyHistoryView
          entries={state.historyEntries}
          onSaveEntry={onSaveHistory}
          onDeleteEntry={onDeleteHistory}
        />
      )}

      {activeTab === 'legado' && (
        <LegacyLettersView
          letters={state.legacyLetters}
          onSaveLetter={onSaveLetter}
          onDeleteLetter={onDeleteLetter}
        />
      )}
    </div>
  );
};
