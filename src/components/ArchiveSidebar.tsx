import { Search, SlidersHorizontal } from 'lucide-react';
import type {
  ConstructionBlueprint,
  ConstructionCategory,
  ConstructionSummary,
} from '../geometry/types';

interface ArchiveSidebarProps {
  catalog: ConstructionSummary[];
  activeCategory: ConstructionCategory;
  onSelectCategory: (cat: ConstructionCategory) => void;
  activeId: string;
  onSelectConstruction: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  blueprint: ConstructionBlueprint | null;
  params: Record<string, number>;
  onParamChange: (key: string, value: number) => void;
}

const CATEGORY_OPTIONS: Array<{ id: ConstructionCategory; label: string }> = [
  { id: 'poligoni-lato', label: 'Poligoni dato il lato' },
  { id: 'poligoni-circonferenza', label: 'Poligoni data la circonferenza' },
  { id: 'motivi-decorativi', label: 'Motivi decorativi' },
  { id: 'proiezioni-ortogonali', label: 'Proiezioni ortogonali' },
  { id: 'assonometrie', label: 'Assonometrie' },
];

export function ArchiveSidebar({
  catalog,
  activeCategory,
  onSelectCategory,
  activeId,
  onSelectConstruction,
  searchQuery,
  onSearchChange,
  blueprint,
  params,
  onParamChange,
}: ArchiveSidebarProps) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = catalog.filter((item) => {
    if (q) {
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q)
      );
    }
    return item.category === activeCategory;
  });

  return (
    <aside
      aria-label="Archivio costruzioni"
      className="w-full lg:w-[272px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col lg:h-full overflow-hidden"
    >
      <div className="p-4 border-b border-slate-200 space-y-3">
        <div className="md:hidden">
          <label
            htmlFor="mobile-category-select"
            className="block text-xs font-medium text-slate-600 mb-1"
          >
            Categoria
          </label>
          <select
            id="mobile-category-select"
            value={activeCategory}
            onChange={(e) =>
              onSelectCategory(e.target.value as ConstructionCategory)
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:outline-2 focus:outline-sky-600"
          >
            {CATEGORY_OPTIONS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cerca nell'archivio..."
            aria-label="Cerca costruzione nell'archivio"
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-2 focus:outline-sky-600"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-56 lg:max-h-none">
        {filtered.length === 0 ? (
          <div className="p-4 text-sm text-slate-500">
            Nessuna costruzione trovata per &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          filtered.map((item) => {
            const selected = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectConstruction(item.id)}
                aria-pressed={selected}
                className={`w-full text-left px-4 py-3 border-l-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-600 ${
                  selected
                    ? 'bg-sky-50/85 border-l-sky-600 text-slate-950'
                    : 'border-l-transparent hover:bg-slate-50 text-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`text-sm leading-snug ${
                      selected ? 'font-semibold text-sky-950' : 'font-medium'
                    }`}
                  >
                    {item.title}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 line-clamp-1">
                  {item.difficulty}
                  <span aria-hidden="true"> · </span>
                  {item.wikiTopic}
                </p>
              </button>
            );
          })
        )}
      </div>

      {blueprint && blueprint.paramDefs.length > 0 && (
        <div className="p-4 border-t border-slate-200 bg-slate-50/70 space-y-3 shrink-0">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <SlidersHorizontal aria-hidden="true" className="w-3.5 h-3.5 text-slate-500" />
            <span>Dimensioni tavola</span>
          </div>
          {blueprint.paramDefs.map((def) => {
            const val = params[def.key] ?? def.defaultValue;
            return (
              <div key={def.key} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor={`param-${def.key}`}
                    className="font-medium text-slate-700"
                  >
                    {def.label}
                  </label>
                  <span className="font-mono tabular-nums text-slate-900 font-medium">
                    {val} {def.unit}
                  </span>
                </div>
                <input
                  id={`param-${def.key}`}
                  type="range"
                  min={def.min}
                  max={def.max}
                  step={def.step}
                  value={val}
                  onChange={(e) => onParamChange(def.key, Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
              </div>
            );
          })}
        </div>
      )}
    </aside>
  );
}
