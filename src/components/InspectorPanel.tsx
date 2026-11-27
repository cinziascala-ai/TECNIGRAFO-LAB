import { useEffect, useState } from 'react';
import { BookOpen, Compass, ExternalLink, Pencil, Play, Ruler, Search, Triangle } from 'lucide-react';
import type { StandardExercisePayload } from '../geometry/schema';
import type {
  ConstructionBlueprint,
  ExternalReference,
  ToolType,
} from '../geometry/types';

interface InspectorPanelProps {
  blueprint: ConstructionBlueprint | null;
  currentStepIndex: number;
  onSelectStep: (idx: number) => void;
  onLoadBlueprint: (bp: ConstructionBlueprint) => void;
  mode: 'guided' | 'assisted';
  userEntityCount: number;
}

const TOOL_LABELS: Record<ToolType, { label: string; icon: typeof Compass }> = {
  compass: { label: 'Compasso', icon: Compass },
  ruler: { label: 'Riga / Scalimetro', icon: Ruler },
  'set-square': { label: 'Squadretta 30°/45°/60°', icon: Triangle },
  'pencil-thin': { label: 'Matita 2H (tratto sottile)', icon: Pencil },
  'pencil-thick': { label: 'Matita HB (tratto grosso)', icon: Pencil },
  dashed: { label: 'Tratteggio (spigoli nascosti)', icon: Pencil },
  centerline: { label: 'Tratto-punto (assi)', icon: Ruler },
};

export function InspectorPanel({
  blueprint,
  currentStepIndex,
  onSelectStep,
  onLoadBlueprint,
  mode,
  userEntityCount,
}: InspectorPanelProps) {
  const [tab, setTab] = useState<'steps' | 'archive'>('steps');
  const [topicQuery, setTopicQuery] = useState('');
  const [extRef, setExtRef] = useState<ExternalReference | null>(null);
  const [extPayloads, setExtPayloads] = useState<StandardExercisePayload[]>([]);
  const [extLoading, setExtLoading] = useState(false);
  const [extError, setExtError] = useState<string | null>(null);
  const [translatingId, setTranslatingId] = useState<string | null>(null);

  useEffect(() => {
    if (blueprint?.wikiTopic) {
      setTopicQuery(blueprint.wikiTopic);
    }
  }, [blueprint?.wikiTopic]);

  async function loadExternalArchive(topic: string) {
    const clean = topic.trim();
    if (!clean) return;
    setExtLoading(true);
    setExtError(null);
    try {
      const [refRes, exRes] = await Promise.allSettled([
        fetch(`/api/archives/external?topic=${encodeURIComponent(clean)}`),
        fetch(`/api/archives/exercises?q=${encodeURIComponent(clean)}`),
      ]);

      let nextRef: ExternalReference | null = null;
      let nextPayloads: StandardExercisePayload[] = [];
      let refErrMsg: string | null = null;

      if (refRes.status === 'fulfilled') {
        const data = await refRes.value.json();
        if (refRes.value.ok) {
          nextRef = data as ExternalReference;
        } else {
          refErrMsg = data?.error || null;
        }
      }

      if (exRes.status === 'fulfilled' && exRes.value.ok) {
        const exData = (await exRes.value.json()) as { payloads?: StandardExercisePayload[] };
        if (Array.isArray(exData.payloads)) {
          nextPayloads = exData.payloads;
        }
      }

      setExtRef(nextRef);
      setExtPayloads(nextPayloads);

      if (!nextRef && nextPayloads.length === 0) {
        setExtError(refErrMsg || 'Impossibile consultare gli archivi esterni.');
      }
    } catch (err) {
      setExtError(
        err instanceof Error ? err.message : 'Errore nel caricamento dell\'archivio esterno.'
      );
    } finally {
      setExtLoading(false);
    }
  }

  async function handleExecutePayload(payload: StandardExercisePayload) {
    setTranslatingId(payload.id);
    setExtError(null);
    try {
      const res = await fetch('/api/schema/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data?.blueprint) {
        throw new Error(data?.error || 'Impossibile tradurre lo schema JSON in costruzione.');
      }
      onLoadBlueprint(data.blueprint as ConstructionBlueprint);
    } catch (err) {
      setExtError(
        err instanceof Error ? err.message : 'Errore durante la traduzione dello schema.'
      );
    } finally {
      setTranslatingId(null);
    }
  }

  useEffect(() => {
    if (tab === 'archive' && topicQuery) {
      void loadExternalArchive(topicQuery);
    }
  }, [tab, blueprint?.id]);

  const activeStep = blueprint?.steps[currentStepIndex] ?? null;
  const toolMeta = activeStep ? TOOL_LABELS[activeStep.tool] : null;
  const ToolIcon = toolMeta?.icon ?? Pencil;

  return (
    <aside
      aria-label="Dettagli costruzione e archivi"
      className="w-full lg:w-[310px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col lg:h-full overflow-hidden"
    >
      <div className="p-3 border-b border-slate-200 flex items-center gap-1 bg-slate-50/70">
        <button
          type="button"
          onClick={() => setTab('steps')}
          aria-pressed={tab === 'steps'}
          className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            tab === 'steps'
              ? 'bg-white text-slate-950 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Passaggi ({blueprint?.steps.length ?? 0})
        </button>
        <button
          type="button"
          onClick={() => setTab('archive')}
          aria-pressed={tab === 'archive'}
          className={`flex-1 py-1.5 px-3 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
            tab === 'archive'
              ? 'bg-white text-slate-950 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Archivi API
        </button>
      </div>

      {tab === 'steps' ? (
        <div className="flex-1 overflow-y-auto flex flex-col">
          {mode === 'assisted' && (
            <div className="p-4 border-b border-slate-200 bg-sky-50/60">
              <div className="text-xs font-semibold text-sky-950">
                Modalità Disegno Assistito attiva
              </div>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Usa gli strumenti in alto per tracciare linee, cerchi col compasso, archi o misure.
                Gli agganci automatici rilevano intersezioni, vertici, punti medi e angoli notevoli (15°, 30°, 45°, 60°, 90°).
              </p>
              <div className="mt-2 text-xs font-mono tabular-nums text-slate-700">
                Elementi disegnati: {userEntityCount}
              </div>
            </div>
          )}

          {activeStep && (
            <div className="p-4 border-b border-slate-200 bg-sky-50/35 border-l-2 border-l-sky-600 space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 font-mono tabular-nums">
                <span className="font-semibold text-slate-700">
                  Passo {currentStepIndex + 1} di {blueprint?.steps.length ?? 0}
                </span>
                <span className="inline-flex items-center gap-1 text-sky-800 font-sans font-medium">
                  <ToolIcon aria-hidden="true" className="w-3.5 h-3.5" />
                  {toolMeta?.label}
                </span>
              </div>
              <h2 className="text-sm font-semibold text-slate-950 leading-snug">
                {activeStep.title}
              </h2>
              <p className="text-xs text-slate-700 leading-relaxed">
                {activeStep.instruction}
              </p>
            </div>
          )}

          <ol className="divide-y divide-slate-100 flex-1 overflow-y-auto">
            {blueprint?.steps.map((step, idx) => {
              const isCurrent = idx === currentStepIndex;
              const isCompleted = idx < currentStepIndex;
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    onClick={() => onSelectStep(idx)}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 border-l-2 transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-sky-50/85 border-l-sky-600 text-slate-950'
                        : 'border-l-transparent hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-md text-xs font-mono tabular-nums font-semibold flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? 'bg-sky-600 text-white'
                          : isCompleted
                          ? 'bg-slate-200 text-slate-800'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold leading-snug">
                        {step.title}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 line-clamp-2">
                        {step.instruction}
                      </p>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void loadExternalArchive(topicQuery);
            }}
            className="flex gap-1.5"
          >
            <input
              type="text"
              value={topicQuery}
              onChange={(e) => setTopicQuery(e.target.value)}
              placeholder="Cerca su Wikipedia / Commons..."
              aria-label="Argomento da cercare negli archivi tecnici"
              className="flex-1 min-w-0 px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-2 focus:outline-sky-600"
            />
            <button
              type="submit"
              aria-label="Cerca negli archivi esterni"
              className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
            >
              <Search aria-hidden="true" className="w-3.5 h-3.5" />
            </button>
          </form>

          {extLoading && (
            <div className="text-xs text-slate-500 py-4">
              Consultazione di Wikipedia e Wikimedia Commons in corso...
            </div>
          )}

          {extError && !extLoading && (
            <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
              {extError}
            </div>
          )}

          {!extLoading && extPayloads.length > 0 && (
            <div className="space-y-2.5" data-testid="external-exercises-list">
              <div className="text-xs font-semibold text-slate-800">
                Esercizi mappati da API esterne ({extPayloads.length})
              </div>
              <div className="space-y-2">
                {extPayloads.map((p) => {
                  const geomParts = [
                    p.sourceApi.provider,
                    p.geometry.tipoProiezione,
                    p.geometry.latoMm ? `lato ${p.geometry.latoMm} mm` : null,
                    p.geometry.raggioMm ? `raggio ${p.geometry.raggioMm} mm` : null,
                    p.geometry.numeroLati ? `${p.geometry.numeroLati} lati` : null,
                  ].filter(Boolean);
                  return (
                    <div
                      key={p.id}
                      className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 space-y-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 leading-snug">
                          {p.title}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 font-mono">
                          {geomParts.join(' · ')}
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => void handleExecutePayload(p)}
                          disabled={translatingId === p.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Play aria-hidden="true" className="w-3 h-3" />
                          <span>
                            {translatingId === p.id ? 'Traduzione...' : 'Esegui costruzione'}
                          </span>
                        </button>
                      </div>
                      <details className="text-[11px] text-slate-600">
                        <summary className="cursor-pointer hover:text-slate-900 font-medium">
                          JSON standard
                        </summary>
                        <pre className="mt-1.5 p-2 rounded bg-white border border-slate-200 text-[10px] font-mono overflow-x-auto leading-relaxed">
                          {JSON.stringify(p, null, 2)}
                        </pre>
                      </details>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {extRef && !extLoading && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <BookOpen aria-hidden="true" className="w-3.5 h-3.5" />
                  <span>Scheda tecnica da {extRef.source === 'wikipedia-it' ? 'Wikipedia IT' : 'Wikimedia Commons'}</span>
                </div>
                <h3 className="mt-1 text-sm font-semibold text-slate-950">
                  {extRef.title}
                </h3>
                <p className="mt-1.5 text-xs text-slate-700 leading-relaxed">
                  {extRef.summary}
                </p>
                {extRef.pageUrl && (
                  <a
                    href={extRef.pageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-sky-700 hover:underline"
                  >
                    <span>Apri voce completa</span>
                    <ExternalLink aria-hidden="true" className="w-3 h-3" />
                  </a>
                )}
              </div>

              {extRef.images.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-slate-800">
                    Tavole da Wikimedia Commons
                  </h4>
                  <div className="grid grid-cols-1 gap-2.5">
                    {extRef.images.map((img) => (
                      <a
                        key={img.url}
                        href={img.descriptionUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block border border-slate-200 rounded-lg overflow-hidden bg-slate-50 hover:border-slate-300 transition-colors"
                      >
                        <div className="bg-white p-2 flex items-center justify-center min-h-[110px]">
                          <img
                            src={img.url}
                            alt={img.title}
                            referrerPolicy="no-referrer"
                            className="max-h-32 w-auto object-contain"
                          />
                        </div>
                        <div className="px-2.5 py-1.5 text-xs text-slate-600 truncate border-t border-slate-100">
                          {img.title}
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
