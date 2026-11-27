import { useState } from 'react';
import { Loader2, X } from 'lucide-react';
import type { ConstructionBlueprint } from '../geometry/types';

interface ExerciseRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadedBlueprint: (bp: ConstructionBlueprint) => void;
}

const EXAMPLE_PROMPTS = [
  'Costruisci un ettagono regolare dato il lato di 4 cm',
  'Pentagono regolare inscritto in una circonferenza di raggio 55 mm',
  'Proiezione ortogonale di un prisma a base esagonale',
  'Assonometria cavaliera di un solido a gradino',
  'Motivo decorativo con stella a 12 punte',
  'Ellisse costruita con i due cerchi concentrici',
];

export function ExerciseRequestModal({
  isOpen,
  onClose,
  onLoadedBlueprint,
}: ExerciseRequestModalProps) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const clean = prompt.trim();
    if (!clean) {
      setError('Inserisci la descrizione dell\'esercizio da costruire.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/exercises/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Impossibile generare l\'esercizio richiesto.');
      }
      onLoadedBlueprint(data as ConstructionBlueprint);
      setPrompt('');
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Errore nella generazione della costruzione geometrica.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-white border border-slate-200 rounded-xl shadow-lg w-full max-w-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="request-modal-title"
              className="text-base font-semibold text-slate-950"
            >
              Richiedi esercizio di disegno tecnico
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Descrivi il poligono, la proiezione, l&apos;assonometria o il motivo da costruire passo passo.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi finestra"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X aria-hidden="true" className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="exercise-prompt-input"
              className="block text-xs font-semibold text-slate-700"
            >
              Traccia dell&apos;esercizio
            </label>
            <textarea
              id="exercise-prompt-input"
              rows={3}
              value={prompt}
              onChange={(e) => {
                setPrompt(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Es. Costruisci un ottagono regolare inscritto di raggio 50 mm oppure Assonometria isometrica di una piramide..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-sky-600"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-slate-600">
              Esempi pronti:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => {
                    setPrompt(ex);
                    setError(null);
                  }}
                  className="text-left px-2.5 py-1 text-xs text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
            >
              {error}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Annulla
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
            >
              {loading && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Elaborazione...' : 'Genera costruzione'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
