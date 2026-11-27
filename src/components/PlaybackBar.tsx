import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Grid,
  Pause,
  Play,
  RotateCcw,
  Tag,
} from 'lucide-react';

interface PlaybackBarProps {
  currentStepIndex: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  showConstruction: boolean;
  showLabels: boolean;
  showGrid: boolean;
  onTogglePlay: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onReset: () => void;
  onJumpToStep: (idx: number) => void;
  onSpeedChange: (speed: number) => void;
  onToggleConstruction: () => void;
  onToggleLabels: () => void;
  onToggleGrid: () => void;
}

export function PlaybackBar({
  currentStepIndex,
  totalSteps,
  isPlaying,
  speed,
  showConstruction,
  showLabels,
  showGrid,
  onTogglePlay,
  onPrevStep,
  onNextStep,
  onReset,
  onJumpToStep,
  onSpeedChange,
  onToggleConstruction,
  onToggleLabels,
  onToggleGrid,
}: PlaybackBarProps) {
  return (
    <div className="bg-white border-t border-slate-200 px-3 py-2 flex flex-wrap xl:flex-nowrap items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onReset}
          aria-label="Ricomincia costruzione"
          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <RotateCcw aria-hidden="true" className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onPrevStep}
          disabled={currentStepIndex <= 0}
          aria-label="Passaggio precedente"
          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <ChevronLeft aria-hidden="true" className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Metti in pausa animazione' : 'Avvia animazione passo passo'}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isPlaying ? (
            <>
              <Pause aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Pausa</span>
            </>
          ) : (
            <>
              <Play aria-hidden="true" className="w-3.5 h-3.5" />
              <span>Anima</span>
            </>
          )}
        </button>
        <button
          type="button"
          onClick={onNextStep}
          disabled={currentStepIndex >= totalSteps - 1}
          aria-label="Passaggio successivo"
          className="p-1.5 rounded-lg text-slate-600 hover:text-slate-950 hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none transition-colors cursor-pointer"
        >
          <ChevronRight aria-hidden="true" className="w-4 h-4" />
        </button>

        <span
          className="ml-1.5 text-xs font-mono tabular-nums text-slate-600 whitespace-nowrap"
          aria-live="polite"
        >
          {Math.min(currentStepIndex + 1, Math.max(1, totalSteps))} / {totalSteps}
        </span>
      </div>

      <div className="hidden sm:flex items-center gap-1 flex-1 max-w-[140px] min-w-[60px]">
        {Array.from({ length: totalSteps }, (_, idx) => {
          const active = idx === currentStepIndex;
          const done = idx < currentStepIndex;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onJumpToStep(idx)}
              aria-label={`Vai al passaggio ${idx + 1}`}
              className={`h-2 flex-1 rounded-sm transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-600'
                  : done
                  ? 'bg-sky-300 hover:bg-sky-400'
                  : 'bg-slate-200 hover:bg-slate-300'
              }`}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <div
          role="group"
          aria-label="Velocità animazione"
          className="flex items-center bg-slate-100 rounded-lg p-0.5"
        >
          {[0.5, 1, 2].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeedChange(s)}
              className={`px-1.5 py-1 text-xs font-mono tabular-nums rounded-md transition-colors cursor-pointer ${
                speed === s
                  ? 'bg-white text-slate-900 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {s}×
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleConstruction}
          aria-pressed={showConstruction}
          aria-label="Mostra o nascondi linee di costruzione"
          className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showConstruction
              ? 'bg-sky-50 border-sky-200 text-sky-900'
              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          {showConstruction ? (
            <Eye aria-hidden="true" className="w-3.5 h-3.5" />
          ) : (
            <EyeOff aria-hidden="true" className="w-3.5 h-3.5" />
          )}
          <span>Costruzione</span>
        </button>

        <button
          type="button"
          onClick={onToggleLabels}
          aria-pressed={showLabels}
          aria-label="Mostra o nascondi etichette punti"
          className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showLabels
              ? 'bg-slate-900 border-slate-900 text-white'
              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          <Tag aria-hidden="true" className="w-3.5 h-3.5" />
          <span>Lettere</span>
        </button>

        <button
          type="button"
          onClick={onToggleGrid}
          aria-pressed={showGrid}
          aria-label="Mostra o nascondi griglia millimetrica"
          className={`inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showGrid
              ? 'bg-slate-900 border-slate-900 text-white'
              : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
          }`}
        >
          <Grid aria-hidden="true" className="w-3.5 h-3.5" />
          <span>Griglia</span>
        </button>
      </div>
    </div>
  );
}
