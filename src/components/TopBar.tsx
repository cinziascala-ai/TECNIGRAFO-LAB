import type { ConstructionCategory } from '../geometry/types';

interface TopBarProps {
  activeCategory: ConstructionCategory;
  onSelectCategory: (cat: ConstructionCategory) => void;
  onOpenRequestModal: () => void;
}

const NAV_CATEGORIES: Array<{ id: ConstructionCategory; label: string }> = [
  { id: 'poligoni-lato', label: 'Poligoni · Lato' },
  { id: 'poligoni-circonferenza', label: 'Poligoni · Cerchio' },
  { id: 'motivi-decorativi', label: 'Motivi' },
  { id: 'proiezioni-ortogonali', label: 'Proiezioni' },
  { id: 'assonometrie', label: 'Assonometrie' },
];

export function TopBar({
  activeCategory,
  onSelectCategory,
  onOpenRequestModal,
}: TopBarProps) {
  return (
    <header className="bg-white border-b border-slate-200/90 px-5 sm:px-6 h-14 flex items-center justify-between gap-6 shrink-0 shadow-2xs">
      <a
        href="#tavola"
        onClick={(e) => {
          e.preventDefault();
          onSelectCategory('poligoni-lato');
        }}
        className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="w-6 h-6 shrink-0"
          fill="none"
        >
          <rect
            x="2.5"
            y="2.5"
            width="19"
            height="19"
            rx="4.5"
            className="fill-slate-900"
          />
          <path
            d="M12 6L7 18M12 6L17 18"
            stroke="#FFFFFF"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M8.4 14.5A4.6 4.6 0 0 0 15.6 14.5"
            stroke="#38BDF8"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="12" cy="6" r="1.4" fill="#38BDF8" />
        </svg>
        <span>Tecnigrafo</span>
      </a>

      <nav
        aria-label="Categorie di disegno tecnico"
        className="hidden md:flex items-center gap-6 overflow-x-auto"
      >
        {NAV_CATEGORIES.map((item) => {
          const isActive = item.id === activeCategory;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectCategory(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative py-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                isActive
                  ? 'text-slate-950 font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {item.label}
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-600 rounded-t"
                />
              )}
            </button>
          );
        })}
      </nav>

      <div className="shrink-0">
        <button
          type="button"
          onClick={onOpenRequestModal}
          className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-sky-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 shadow-2xs"
        >
          Richiedi esercizio
        </button>
      </div>
    </header>
  );
}
