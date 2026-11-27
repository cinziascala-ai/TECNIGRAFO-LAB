import {
  Circle,
  Compass,
  Copy,
  Crosshair,
  Download,
  Eraser,
  Maximize2,
  Minus,
  MousePointer,
  PenTool,
  RotateCcw,
  Ruler,
  Square,
  Trash2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { AssistedTool, LineStyle, SnapSettings } from '../geometry/types';

interface WorkspaceToolbarProps {
  mode: 'guided' | 'assisted';
  onModeChange: (mode: 'guided' | 'assisted') => void;
  activeTool: AssistedTool;
  onToolChange: (tool: AssistedTool) => void;
  activeLineStyle: LineStyle;
  onLineStyleChange: (style: LineStyle) => void;
  snap: SnapSettings;
  onToggleSnap: (key: keyof Omit<SnapSettings, 'gridStep'>) => void;
  userEntityCount: number;
  onUndo: () => void;
  onClearUser: () => void;
  onCopyToAssisted: () => void;
  onExportSvg: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetView: () => void;
}

const ASSISTED_TOOLS: Array<{ id: AssistedTool; label: string; icon: typeof MousePointer }> = [
  { id: 'select', label: 'Sposta', icon: MousePointer },
  { id: 'point', label: 'Punto', icon: Crosshair },
  { id: 'line', label: 'Linea', icon: Minus },
  { id: 'circle', label: 'Compasso', icon: Circle },
  { id: 'arc', label: 'Arco', icon: Compass },
  { id: 'rect', label: 'Rettangolo', icon: Square },
  { id: 'measure', label: 'Misura', icon: Ruler },
  { id: 'erase', label: 'Gomma', icon: Eraser },
];

const LINE_STYLES: Array<{ id: LineStyle; label: string; swatchClass: string }> = [
  { id: 'construction', label: '2H', swatchClass: 'border-sky-600 border-t-[1.5px]' },
  { id: 'final', label: 'HB', swatchClass: 'border-slate-900 border-t-[3px]' },
  { id: 'hidden', label: 'Tratt.', swatchClass: 'border-slate-700 border-t-2 border-dashed' },
  { id: 'axis', label: 'Asse', swatchClass: 'border-slate-500 border-t-[1.5px] border-dotted' },
];

export function WorkspaceToolbar({
  mode,
  onModeChange,
  activeTool,
  onToolChange,
  activeLineStyle,
  onLineStyleChange,
  snap,
  onToggleSnap,
  userEntityCount,
  onUndo,
  onClearUser,
  onCopyToAssisted,
  onExportSvg,
  onZoomIn,
  onZoomOut,
  onResetView,
}: WorkspaceToolbarProps) {
  return (
    <div className="bg-white border-b border-slate-200 shrink-0">
      {/* Row 1: Mode Switcher + Global Stage Actions */}
      <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Modalità di lavoro"
          className="flex items-center p-1 bg-slate-100 rounded-lg shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'guided'}
            onClick={() => onModeChange('guided')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'guided'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Costruzione guidata
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'assisted'}
            onClick={() => onModeChange('assisted')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'assisted'
                ? 'bg-white text-slate-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <PenTool aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Disegno assistito</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {mode === 'guided' ? (
            <button
              type="button"
              onClick={onCopyToAssisted}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Copy aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Ricalca in Disegno assistito</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onUndo}
                disabled={userEntityCount === 0}
                aria-label="Annulla ultimo elemento"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Annulla</span>
              </button>
              <button
                type="button"
                onClick={onClearUser}
                disabled={userEntityCount === 0}
                aria-label="Pulisci elementi disegnati"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:text-red-700 hover:bg-red-50 border border-slate-200 rounded-lg disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <Trash2 aria-hidden="true" className="w-3.5 h-3.5" />
                <span>Pulisci</span>
              </button>
            </>
          )}

          <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={onZoomOut}
              aria-label="Riduci zoom"
              className="p-1.5 text-slate-600 hover:text-slate-950 rounded cursor-pointer"
            >
              <ZoomOut aria-hidden="true" className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onResetView}
              aria-label="Centra e ripristina vista"
              className="p-1.5 text-slate-600 hover:text-slate-950 rounded cursor-pointer"
            >
              <Maximize2 aria-hidden="true" className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onZoomIn}
              aria-label="Aumenta zoom"
              className="p-1.5 text-slate-600 hover:text-slate-950 rounded cursor-pointer"
            >
              <ZoomIn aria-hidden="true" className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onExportSvg}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Esporta SVG</span>
          </button>
        </div>
      </div>

      {/* Row 2: Dedicated CAD Tools, Line Weights & Snaps when in Assisted Mode */}
      {mode === 'assisted' && (
        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50/60 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Strumenti tecnigrafo"
            className="flex flex-wrap items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5"
          >
            {ASSISTED_TOOLS.map((t) => {
              const Icon = t.icon;
              const active = activeTool === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onToolChange(t.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Tipo di tratto UNI"
            className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-0.5"
          >
            {LINE_STYLES.map((ls) => {
              const active = activeLineStyle === ls.id;
              return (
                <button
                  key={ls.id}
                  type="button"
                  onClick={() => onLineStyleChange(ls.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-sky-50 text-sky-950 ring-1 ring-sky-300'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span aria-hidden="true" className={`w-3.5 h-0 ${ls.swatchClass}`} />
                  <span>{ls.label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Agganci intelligenti (Snap)"
            className="flex flex-wrap items-center gap-1"
          >
            {(
              [
                ['intersections', 'Intersezioni'],
                ['vertices', 'Vertici'],
                ['midpoints', 'Medi'],
                ['angles', 'Angoli 15°'],
                ['grid', 'Griglia'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => onToggleSnap(key)}
                aria-pressed={snap[key]}
                className={`px-2 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  snap[key]
                    ? 'bg-sky-50 border-sky-200 text-sky-900'
                    : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
