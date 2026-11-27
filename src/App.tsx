import { useCallback, useEffect, useRef, useState } from 'react';
import { ArchiveSidebar } from './components/ArchiveSidebar';
import { DraftingCanvas } from './components/DraftingCanvas';
import { ExerciseRequestModal } from './components/ExerciseRequestModal';
import { InspectorPanel } from './components/InspectorPanel';
import { PlaybackBar } from './components/PlaybackBar';
import { TopBar } from './components/TopBar';
import { WorkspaceToolbar } from './components/WorkspaceToolbar';
import { buildConstruction, getArchiveCatalog } from './geometry/catalog';
import { buildSvgDocument } from './geometry/exportSvg';
import type {
  AssistedTool,
  ConstructionBlueprint,
  ConstructionCategory,
  ConstructionSummary,
  LineStyle,
  Point2D,
  Primitive,
  SnapSettings,
  UserEntity,
} from './geometry/types';

const INITIAL_CATALOG = getArchiveCatalog();
const DEFAULT_CONSTRUCTION_ID = 'pentagono-lato';

export default function App() {
  const [catalog, setCatalog] = useState<ConstructionSummary[]>(INITIAL_CATALOG);
  const [activeCategory, setActiveCategory] =
    useState<ConstructionCategory>('poligoni-lato');
  const [activeId, setActiveId] = useState<string>(DEFAULT_CONSTRUCTION_ID);
  const [searchQuery, setSearchQuery] = useState('');
  const [params, setParams] = useState<Record<string, number>>({});
  const [blueprint, setBlueprint] = useState<ConstructionBlueprint | null>(() =>
    buildConstruction(DEFAULT_CONSTRUCTION_ID)
  );

  // Playback & animation state
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [stepProgress, setStepProgress] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  // Layer visibility
  const [showConstruction, setShowConstruction] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  // Mode & Assisted Drafting state
  const [mode, setMode] = useState<'guided' | 'assisted'>('guided');
  const [activeTool, setActiveTool] = useState<AssistedTool>('line');
  const [activeLineStyle, setActiveLineStyle] = useState<LineStyle>('final');
  const [snap, setSnap] = useState<SnapSettings>({
    grid: true,
    vertices: true,
    midpoints: true,
    intersections: true,
    angles: true,
    gridStep: 10,
  });
  const [userEntities, setUserEntities] = useState<UserEntity[]>([]);

  // Viewport pan & zoom
  const [zoomMultiplier, setZoomMultiplier] = useState(1);
  const [panOffset, setPanOffset] = useState<Point2D>({ x: 0, y: 0 });

  // Custom exercise modal
  const [requestModalOpen, setRequestModalOpen] = useState(false);

  // Sync catalog from backend archive API on mount
  useEffect(() => {
    fetch('/api/constructions')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.items && Array.isArray(data.items) && data.items.length > 0) {
          setCatalog(data.items);
        }
      })
      .catch(() => {
        // Local catalog remains available
      });
  }, []);

  // Load construction when activeId or params change
  const loadConstructionById = useCallback(
    (id: string, customParams?: Record<string, number>, autoAnimate = true) => {
      const local = buildConstruction(id, customParams);
      if (local) {
        setBlueprint(local);
        setActiveId(local.id);
        setActiveCategory(local.category);
        setParams(local.params);
        setZoomMultiplier(1);
        setPanOffset({ x: 0, y: 0 });
        if (autoAnimate) {
          setCurrentStepIndex(0);
          setStepProgress(0);
          setIsPlaying(true);
        } else {
          setCurrentStepIndex(Math.max(0, local.steps.length - 1));
          setStepProgress(1);
          setIsPlaying(false);
        }
      }

      // Also fetch parameterized version from API endpoint
      const qs = customParams
        ? '?' +
          Object.entries(customParams)
            .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
            .join('&')
        : '';
      fetch(`/api/constructions/${encodeURIComponent(id)}${qs}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((bp: ConstructionBlueprint | null) => {
          if (bp && bp.id === id) {
            setBlueprint(bp);
          }
        })
        .catch(() => {});
    },
    []
  );

  // Start initial animation cleanly on first load
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced) {
      setCurrentStepIndex(0);
      setStepProgress(0);
      setIsPlaying(true);
    } else if (blueprint) {
      setCurrentStepIndex(blueprint.steps.length - 1);
      setStepProgress(1);
      setIsPlaying(false);
    }
  }, []);

  // Real-time animation loop for construction lines & compass
  const lastFrameRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isPlaying || !blueprint || mode !== 'guided') {
      lastFrameRef.current = null;
      return;
    }

    let rafId = 0;
    const stepDurationMs = 1550 / speed;

    const tick = (now: number) => {
      if (lastFrameRef.current === null) {
        lastFrameRef.current = now;
      }
      const dt = Math.min(64, now - lastFrameRef.current);
      lastFrameRef.current = now;

      setStepProgress((prev) => {
        const next = prev + dt / stepDurationMs;
        if (next >= 1) {
          if (currentStepIndex < blueprint.steps.length - 1) {
            setCurrentStepIndex((idx) => idx + 1);
            return 0;
          } else {
            setIsPlaying(false);
            return 1;
          }
        }
        return next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, blueprint, currentStepIndex, speed, mode]);

  function handleSelectCategory(cat: ConstructionCategory) {
    setActiveCategory(cat);
    setSearchQuery('');
    const firstInCat = catalog.find((c) => c.category === cat);
    if (firstInCat) {
      loadConstructionById(firstInCat.id, undefined, true);
    }
  }

  function handleSelectConstruction(id: string) {
    setMode('guided');
    loadConstructionById(id, undefined, true);
  }

  function handleParamChange(key: string, value: number) {
    if (!blueprint) return;
    const nextParams = { ...params, [key]: value };
    setParams(nextParams);
    const updated = buildConstruction(blueprint.id, nextParams);
    if (updated) {
      setBlueprint(updated);
      setIsPlaying(false);
      setCurrentStepIndex(Math.max(0, updated.steps.length - 1));
      setStepProgress(1);
    }
  }

  function handleTogglePlay() {
    if (!blueprint) return;
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (currentStepIndex >= blueprint.steps.length - 1 && stepProgress >= 0.99) {
      setCurrentStepIndex(0);
      setStepProgress(0);
    }
    setIsPlaying(true);
  }

  function handlePrevStep() {
    if (!blueprint) return;
    setIsPlaying(false);
    setCurrentStepIndex((idx) => Math.max(0, idx - 1));
    setStepProgress(1);
  }

  function handleNextStep() {
    if (!blueprint) return;
    setIsPlaying(false);
    if (stepProgress < 0.98) {
      setStepProgress(1);
    } else {
      setCurrentStepIndex((idx) => Math.min(blueprint.steps.length - 1, idx + 1));
      setStepProgress(0);
      setIsPlaying(true);
    }
  }

  function handleResetPlayback() {
    setIsPlaying(false);
    setCurrentStepIndex(0);
    setStepProgress(0);
    setIsPlaying(true);
  }

  function handleJumpToStep(idx: number) {
    setIsPlaying(false);
    setCurrentStepIndex(idx);
    setStepProgress(0);
    setIsPlaying(true);
  }

  function handleLoadedCustomBlueprint(bp: ConstructionBlueprint) {
    setBlueprint(bp);
    setActiveId(bp.id);
    setActiveCategory(bp.category);
    setParams(bp.params);
    setMode('guided');
    setZoomMultiplier(1);
    setPanOffset({ x: 0, y: 0 });
    setCurrentStepIndex(0);
    setStepProgress(0);
    setIsPlaying(true);
  }

  function handleAddUserEntities(primitives: Primitive[]) {
    const newItems: UserEntity[] = primitives.map((primitive, i) => ({
      id: `user-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      primitive,
    }));
    setUserEntities((prev) => [...prev, ...newItems]);
  }

  function handleDeleteUserEntity(id: string) {
    setUserEntities((prev) => prev.filter((item) => item.id !== id));
  }

  function handleUndo() {
    setUserEntities((prev) => prev.slice(0, -1));
  }

  function handleClearUser() {
    setUserEntities([]);
  }

  function handleCopyToAssisted() {
    if (!blueprint) return;
    const copied: UserEntity[] = [];
    for (let i = 0; i <= Math.min(currentStepIndex, blueprint.steps.length - 1); i++) {
      for (const p of blueprint.steps[i].primitives) {
        copied.push({
          id: `trace-${i}-${copied.length}-${Date.now()}`,
          primitive: p,
        });
      }
    }
    setUserEntities(copied);
    setBlueprint(null);
    setMode('assisted');
  }

  function handleExportSvg() {
    const svgText = buildSvgDocument(
      blueprint,
      currentStepIndex + 1,
      userEntities,
      showConstruction,
      showLabels
    );
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${blueprint?.id ?? 'tavola-tecnigrafo'}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-[#F6F5F1] text-slate-900 overflow-x-hidden">
      <TopBar
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        onOpenRequestModal={() => setRequestModalOpen(true)}
      />

      <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        <ArchiveSidebar
          catalog={catalog}
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          activeId={activeId}
          onSelectConstruction={handleSelectConstruction}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          blueprint={blueprint}
          params={params}
          onParamChange={handleParamChange}
        />

        <section
          aria-label="Tavolo da disegno interattivo"
          className="flex-1 flex flex-col min-w-0 min-h-[480px] lg:min-h-0"
        >
          <WorkspaceToolbar
            mode={mode}
            onModeChange={(nextMode) => {
              if (nextMode === 'guided' && !blueprint) {
                loadConstructionById(activeId, params, false);
              }
              setMode(nextMode);
              if (nextMode === 'assisted') setIsPlaying(false);
            }}
            activeTool={activeTool}
            onToolChange={setActiveTool}
            activeLineStyle={activeLineStyle}
            onLineStyleChange={setActiveLineStyle}
            snap={snap}
            onToggleSnap={(key) =>
              setSnap((prev) => ({ ...prev, [key]: !prev[key] }))
            }
            userEntityCount={userEntities.length}
            onUndo={handleUndo}
            onClearUser={handleClearUser}
            onCopyToAssisted={handleCopyToAssisted}
            onExportSvg={handleExportSvg}
            onZoomIn={() => setZoomMultiplier((z) => Math.min(2.6, +(z * 1.15).toFixed(2)))}
            onZoomOut={() => setZoomMultiplier((z) => Math.max(0.5, +(z / 1.15).toFixed(2)))}
            onResetView={() => {
              setZoomMultiplier(1);
              setPanOffset({ x: 0, y: 0 });
            }}
          />

          <DraftingCanvas
            blueprint={blueprint}
            currentStepIndex={currentStepIndex}
            stepProgress={stepProgress}
            showConstruction={showConstruction}
            showLabels={showLabels}
            showGrid={showGrid}
            mode={mode}
            activeTool={activeTool}
            activeLineStyle={activeLineStyle}
            snap={snap}
            userEntities={userEntities}
            onAddUserEntities={handleAddUserEntities}
            onDeleteUserEntity={handleDeleteUserEntity}
            zoomMultiplier={zoomMultiplier}
            panOffset={panOffset}
            onPanChange={setPanOffset}
            onZoomWheel={(deltaY) => {
              const factor = deltaY < 0 ? 1.08 : 0.92;
              setZoomMultiplier((z) => Math.max(0.5, Math.min(2.6, +(z * factor).toFixed(2))));
            }}
          />

          {mode === 'guided' && blueprint && (
            <PlaybackBar
              currentStepIndex={currentStepIndex}
              totalSteps={blueprint.steps.length}
              isPlaying={isPlaying}
              speed={speed}
              showConstruction={showConstruction}
              showLabels={showLabels}
              showGrid={showGrid}
              onTogglePlay={handleTogglePlay}
              onPrevStep={handlePrevStep}
              onNextStep={handleNextStep}
              onReset={handleResetPlayback}
              onJumpToStep={handleJumpToStep}
              onSpeedChange={setSpeed}
              onToggleConstruction={() => setShowConstruction((v) => !v)}
              onToggleLabels={() => setShowLabels((v) => !v)}
              onToggleGrid={() => setShowGrid((v) => !v)}
            />
          )}
        </section>

        <InspectorPanel
          blueprint={blueprint}
          currentStepIndex={currentStepIndex}
          onSelectStep={handleJumpToStep}
          onLoadBlueprint={handleLoadedCustomBlueprint}
          mode={mode}
          userEntityCount={userEntities.length}
        />
      </main>

      <ExerciseRequestModal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        onLoadedBlueprint={handleLoadedCustomBlueprint}
      />
    </div>
  );
}
