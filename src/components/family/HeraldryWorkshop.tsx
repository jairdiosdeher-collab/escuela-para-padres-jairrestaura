import React, { useState } from 'react';
import { Download, Info, Printer, Save, Trash2 } from 'lucide-react';
import {
  FamilyShield,
  HeraldrySymbol,
  ShieldDivision,
  ShieldShape,
} from '../../types';
import { downloadTextFile } from '../../utils/storage';
import { ConfirmDialog } from '../common/ConfirmDialog';

interface HeraldryWorkshopProps {
  shields: FamilyShield[];
  onSaveShield: (shield: FamilyShield) => void;
  onDeleteShield: (id: string) => void;
}

const HERALDRY_COLORS = [
  { name: 'Sinople (Verde)', hex: '#1B5E4A', meaning: 'Esperanza, servicio, fe viva y renovación familiar.' },
  { name: 'Azur (Azul)', hex: '#1E40AF', meaning: 'Verdad, lealtad, serenidad y justicia en el hogar.' },
  { name: 'Gules (Rojo)', hex: '#991B1B', meaning: 'Fortaleza, amor valiente y entrega generosa.' },
  { name: 'Oro (Dorado)', hex: '#D97706', meaning: 'Sabiduría, nobleza de espíritu y generosidad.' },
  { name: 'Plata (Marfil)', hex: '#F1F5F9', meaning: 'Paz, sinceridad, integridad y propósito claro.' },
  { name: 'Púrpura', hex: '#5B21B6', meaning: 'Templanza, dignidad y respeto generacional.' },
];

const SHAPES: { id: ShieldShape; label: string }[] = [
  { id: 'espanol', label: 'Clásico Español' },
  { id: 'frances', label: 'Francés Antiguo' },
  { id: 'suizo', label: 'Suizo' },
  { id: 'ojival', label: 'Ojival' },
  { id: 'circular', label: 'Sello Circular' },
];

const DIVISIONS: { id: ShieldDivision; label: string }[] = [
  { id: 'liso', label: 'Campo Liso' },
  { id: 'partido', label: 'Partido Vertical' },
  { id: 'cortado', label: 'Cortado Horizontal' },
  { id: 'cuartelado', label: 'Cuartelado' },
  { id: 'chevron', label: 'Con Chevrón' },
];

const SYMBOLS: { id: HeraldrySymbol; label: string }[] = [
  { id: 'arbol', label: 'Árbol de la vida' },
  { id: 'libro', label: 'Libro del conocimiento' },
  { id: 'paloma', label: 'Paloma de la paz' },
  { id: 'estrella', label: 'Estrella de esperanza' },
  { id: 'union', label: 'Unión familiar' },
  { id: 'fe', label: 'Cruz de fe' },
  { id: 'olivo', label: 'Rama de olivo' },
  { id: 'corona', label: 'Corona de servicio' },
];

function getShieldPath(shape: ShieldShape): string {
  switch (shape) {
    case 'frances':
      return 'M 40 30 H 220 V 185 C 220 245 155 275 130 295 C 105 275 40 245 40 185 Z';
    case 'suizo':
      return 'M 40 30 Q 130 48 220 30 L 210 190 Q 130 275 130 295 Q 130 275 50 190 Z';
    case 'ojival':
      return 'M 45 30 H 215 Q 215 190 130 295 Q 45 190 45 30 Z';
    case 'circular':
      return 'M 130 35 A 120 120 0 1 1 129.9 35 Z';
    case 'espanol':
    default:
      return 'M 40 30 H 220 V 185 A 90 90 0 0 1 40 185 Z';
  }
}

function renderSymbolSvg(symbol: HeraldrySymbol, color: string, cx: number, cy: number, scale = 1) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`} stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
      {symbol === 'arbol' && (
        <>
          <path d="M 0 42 V -6" />
          <path d="M -26 42 H 26" />
          <path d="M 0 14 C -16 12 -22 2 -26 -8" />
          <path d="M 0 6 C 16 4 22 -6 26 -14" />
          <circle cx="0" cy="-26" r="20" fill={color} fillOpacity="0.22" />
          <circle cx="-24" cy="-12" r="13" fill={color} fillOpacity="0.22" />
          <circle cx="24" cy="-16" r="13" fill={color} fillOpacity="0.22" />
        </>
      )}
      {symbol === 'libro' && (
        <>
          <path d="M 0 -22 C -14 -30 -32 -28 -40 -20 V 26 C -30 18 -14 18 0 26 C 14 18 30 18 40 26 V -20 C 32 -28 14 -30 0 -22 Z" fill={color} fillOpacity="0.16" />
          <path d="M 0 -22 V 26" />
        </>
      )}
      {symbol === 'paloma' && (
        <>
          <path d="M -32 10 C -18 -16 8 -26 28 -12 C 18 -4 14 4 28 16 C 8 22 -14 26 -32 10 Z" fill={color} fillOpacity="0.22" />
          <path d="M -8 -6 C -16 -28 -36 -30 -40 -14 C -26 -10 -18 -4 -8 -6 Z" />
          <circle cx="22" cy="-12" r="2.5" fill={color} />
        </>
      )}
      {symbol === 'estrella' && (
        <polygon
          points="0,-40 11,-12 40,-12 17,6 25,35 0,18 -25,35 -17,6 -40,-12 -11,-12"
          fill={color}
          fillOpacity="0.25"
        />
      )}
      {symbol === 'union' && (
        <>
          <circle cx="-18" cy="-18" r="11" fill={color} fillOpacity="0.2" />
          <circle cx="18" cy="-18" r="11" fill={color} fillOpacity="0.2" />
          <circle cx="0" cy="-6" r="9" fill={color} fillOpacity="0.3" />
          <path d="M -36 28 C -36 8 -14 4 -4 14" />
          <path d="M 36 28 C 36 8 14 4 4 14" />
          <path d="M -16 32 C -14 16 14 16 16 32" />
        </>
      )}
      {symbol === 'fe' && (
        <>
          <path d="M 0 -38 V 38" strokeWidth="8" />
          <path d="M -26 -10 H 26" strokeWidth="8" />
        </>
      )}
      {symbol === 'olivo' && (
        <>
          <path d="M -26 32 Q 0 0 26 -32" />
          <ellipse cx="-12" cy="8" rx="10" ry="5" transform="rotate(-35 -12 8)" fill={color} fillOpacity="0.25" />
          <ellipse cx="10" cy="-10" rx="10" ry="5" transform="rotate(35 10 -10)" fill={color} fillOpacity="0.25" />
          <ellipse cx="2" cy="-24" rx="9" ry="4.5" transform="rotate(-25 2 -24)" fill={color} fillOpacity="0.25" />
        </>
      )}
      {symbol === 'corona' && (
        <path
          d="M -34 22 L -40 -14 L -16 4 L 0 -22 L 16 4 L 40 -14 L 34 22 Z"
          fill={color}
          fillOpacity="0.24"
        />
      )}
    </g>
  );
}

export const HeraldryWorkshop: React.FC<HeraldryWorkshopProps> = ({
  shields,
  onSaveShield,
  onDeleteShield,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [familyName, setFamilyName] = useState('Familia Hernández');
  const [motto, setMotto] = useState('Fe, amor y legado');
  const [shape, setShape] = useState<ShieldShape>('espanol');
  const [division, setDivision] = useState<ShieldDivision>('partido');
  const [primaryColor, setPrimaryColor] = useState('#1B5E4A');
  const [secondaryColor, setSecondaryColor] = useState('#1E40AF');
  const [accentColor, setAccentColor] = useState('#D97706');
  const [centralSymbol, setCentralSymbol] = useState<HeraldrySymbol>('arbol');
  const [secondarySymbol, setSecondarySymbol] = useState<HeraldrySymbol | 'ninguno'>('estrella');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const svgRef = React.useRef<SVGSVGElement | null>(null);
  const shieldPath = getShieldPath(shape);

  const handleSave = () => {
    const shield: FamilyShield = {
      id: editingId || `shield-${Date.now()}`,
      familyName: familyName.trim() || 'Mi Familia',
      motto: motto.trim() || 'Amor y verdad',
      shape,
      division,
      primaryColor,
      secondaryColor,
      accentColor,
      centralSymbol,
      secondarySymbol,
      createdAt: new Date().toISOString(),
    };
    onSaveShield(shield);
    setEditingId(shield.id);
  };

  const handleLoadShield = (s: FamilyShield) => {
    setEditingId(s.id);
    setFamilyName(s.familyName);
    setMotto(s.motto);
    setShape(s.shape);
    setDivision(s.division);
    setPrimaryColor(s.primaryColor);
    setSecondaryColor(s.secondaryColor);
    setAccentColor(s.accentColor);
    setCentralSymbol(s.centralSymbol);
    setSecondarySymbol(s.secondarySymbol);
  };

  const handleDownloadSvg = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    downloadTextFile(
      `escudo_${familyName.toLowerCase().replace(/\s+/g, '_')}.svg`,
      source,
      'image/svg+xml'
    );
  };

  return (
    <div className="space-y-6">
      {/* Historical Rigor Notice */}
      <div className="no-print rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-xs sm:text-sm text-amber-950 dark:text-amber-200">
        <Info className="w-5 h-5 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" />
        <div className="space-y-1">
          <p className="font-semibold">
            Diferencia entre escudos históricos documentados y escudos simbólicos familiares
          </p>
          <p className="leading-relaxed">
            Este taller diseña un <strong>escudo simbólico contemporáneo</strong> que expresa los valores de tu hogar.
            Compartir un apellido no demuestra pertenencia a un linaje histórico ni otorga derecho heráldico sobre
            escudos nobiliarios documentados del pasado.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Live Coat of Arms Stage */}
        <div className="print-area lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col items-center gap-4">
          <div className="text-center">
            <p className="text-xs text-slate-500 dark:text-slate-400">Escudo simbólico familiar</p>
            <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              {familyName || 'Mi Familia'}
            </h3>
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 260 360"
            className="w-64 h-88 max-w-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <clipPath id="shield-clip">
                <path d={shieldPath} />
              </clipPath>
            </defs>

            <g clipPath="url(#shield-clip)">
              <rect x="0" y="0" width="260" height="310" fill={primaryColor} />
              {division === 'partido' && (
                <rect x="130" y="0" width="130" height="310" fill={secondaryColor} />
              )}
              {division === 'cortado' && (
                <rect x="0" y="155" width="260" height="160" fill={secondaryColor} />
              )}
              {division === 'cuartelado' && (
                <>
                  <rect x="130" y="0" width="130" height="155" fill={secondaryColor} />
                  <rect x="0" y="155" width="130" height="155" fill={secondaryColor} />
                </>
              )}
              {division === 'chevron' && (
                <path d="M 20 220 L 130 120 L 240 220 L 240 265 L 130 165 L 20 265 Z" fill={secondaryColor} />
              )}
            </g>

            {/* Shield Outline */}
            <path d={shieldPath} fill="none" stroke={accentColor} strokeWidth="7" />

            {/* Symbols */}
            {secondarySymbol !== 'ninguno' ? (
              <>
                {renderSymbolSvg(centralSymbol, accentColor, 130, 175, 0.9)}
                {renderSymbolSvg(secondarySymbol, '#FFFFFF', 130, 88, 0.48)}
              </>
            ) : (
              renderSymbolSvg(centralSymbol, accentColor, 130, 155, 1.05)
            )}

            {/* Motto Ribbon */}
            <path d="M 22 310 Q 130 296 238 310 L 228 344 Q 130 330 32 344 Z" fill="#0F172A" stroke={accentColor} strokeWidth="2.5" />
            <text
              x="130"
              y="328"
              textAnchor="middle"
              fill="#F8FAFC"
              fontSize="12.5"
              fontFamily="Georgia, serif"
              fontWeight="600"
            >
              {(motto || 'Fe, amor y legado').slice(0, 28)}
            </text>
          </svg>

          <div className="no-print flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-600 dark:hover:bg-emerald-500 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              {editingId ? 'Actualizar escudo' : 'Guardar escudo'}
            </button>
            <button
              type="button"
              onClick={handleDownloadSvg}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Descargar SVG
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Imprimir
            </button>
          </div>
        </div>

        {/* Customization Controls */}
        <div className="no-print lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Personalizar elementos simbólicos
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="shield-family-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Nombre de la familia
              </label>
              <input
                id="shield-family-name"
                type="text"
                value={familyName}
                onChange={(e) => setFamilyName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="shield-motto" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Lema o frase familiar (máx. 28 caract.)
              </label>
              <input
                id="shield-motto"
                type="text"
                maxLength={28}
                value={motto}
                onChange={(e) => setMotto(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="shield-shape" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Forma del escudo
              </label>
              <select
                id="shield-shape"
                value={shape}
                onChange={(e) => setShape(e.target.value as ShieldShape)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {SHAPES.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="shield-division" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                División del campo
              </label>
              <select
                id="shield-division"
                value={division}
                onChange={(e) => setDivision(e.target.value as ShieldDivision)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {DIVISIONS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="shield-central-symbol" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Símbolo principal
              </label>
              <select
                id="shield-central-symbol"
                value={centralSymbol}
                onChange={(e) => setCentralSymbol(e.target.value as HeraldrySymbol)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {SYMBOLS.map((sym) => (
                  <option key={sym.id} value={sym.id}>
                    {sym.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="shield-secondary-symbol" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Símbolo superior complementario
              </label>
              <select
                id="shield-secondary-symbol"
                value={secondarySymbol}
                onChange={(e) => setSecondarySymbol(e.target.value as HeraldrySymbol | 'ninguno')}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="ninguno">Solo símbolo principal</option>
                {SYMBOLS.map((sym) => (
                  <option key={sym.id} value={sym.id}>
                    {sym.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Colors & Meanings */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Color principal
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {HERALDRY_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      aria-label={`Color principal ${c.name}`}
                      aria-pressed={primaryColor === c.hex}
                      title={`${c.name}: ${c.meaning}`}
                      onClick={() => setPrimaryColor(c.hex)}
                      className={`h-7 w-7 rounded-md border-2 cursor-pointer ${
                        primaryColor === c.hex ? 'border-slate-900 dark:border-white scale-110' : 'border-slate-300 dark:border-slate-700'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Color secundario
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {HERALDRY_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      aria-label={`Color secundario ${c.name}`}
                      aria-pressed={secondaryColor === c.hex}
                      title={`${c.name}: ${c.meaning}`}
                      onClick={() => setSecondaryColor(c.hex)}
                      className={`h-7 w-7 rounded-md border-2 cursor-pointer ${
                        secondaryColor === c.hex ? 'border-slate-900 dark:border-white scale-110' : 'border-slate-300 dark:border-slate-700'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Color de borde y emblema
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {HERALDRY_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      aria-label={`Color de borde y emblema ${c.name}`}
                      aria-pressed={accentColor === c.hex}
                      title={`${c.name}: ${c.meaning}`}
                      onClick={() => setAccentColor(c.hex)}
                      className={`h-7 w-7 rounded-md border-2 cursor-pointer ${
                        accentColor === c.hex ? 'border-slate-900 dark:border-white scale-110' : 'border-slate-300 dark:border-slate-700'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <strong className="text-slate-800 dark:text-slate-100">Significado tradicional de los esmaltes elegidos:</strong>
              {HERALDRY_COLORS.filter((c) => c.hex === primaryColor || c.hex === secondaryColor).map((c) => (
                <p key={c.hex}>
                  <strong>{c.name}:</strong> {c.meaning}
                </p>
              ))}
            </div>
          </div>

          {/* Saved Shields */}
          {shields.length > 0 && (
            <div className="space-y-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Escudos guardados ({shields.length})
              </h4>
              <div className="space-y-2">
                {shields.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{s.familyName}</span>
                      <span className="text-slate-500 dark:text-slate-400"> · "{s.motto}"</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleLoadShield(s)}
                        className="font-medium text-emerald-800 dark:text-emerald-400 hover:underline cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(s.id)}
                        className="text-red-600 hover:text-red-700 cursor-pointer"
                        aria-label="Eliminar escudo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="¿Eliminar escudo guardado?"
        description="Se quitará este escudo simbólico de tu galería local."
        confirmLabel="Eliminar"
        destructive
        onConfirm={() => {
          if (confirmDeleteId) {
            onDeleteShield(confirmDeleteId);
            if (editingId === confirmDeleteId) setEditingId(null);
          }
          setConfirmDeleteId(null);
        }}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
};
