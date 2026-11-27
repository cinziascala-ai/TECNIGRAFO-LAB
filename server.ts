import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  buildConstruction,
  getArchiveCatalog,
  matchLocalExerciseQuery,
} from './src/geometry/catalog.ts';
import {
  translateExercisePayloadToBlueprint,
  validateStandardExercisePayload,
} from './src/geometry/schema.ts';
import type {
  ConstructionBlueprint,
  ConstructionStep,
  LineStyle,
  Primitive,
} from './src/geometry/types.ts';
import {
  fetchExternalArchiveReference,
  queryExternalExercisePayloads,
} from './server/archiveBridge.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function generateExerciseWithGemini(prompt: string): Promise<ConstructionBlueprint> {
  const ai = getGeminiClient();
  if (!ai) {
    throw new Error(
      'GEMINI_API_KEY non configurata sul server per esercizi personalizzati fuori archivio.'
    );
  }

  const systemInstruction = `Sei un professore esperto di Disegno Tecnico e Geometria Descrittiva (norme UNI EN ISO 128).
Genera una costruzione geometrica passo passo matematicamente esatta in italiano nel sistema di coordinate cartesiane centrato in (0, 0) in millimetri (+X a destra, +Y in alto), dentro un foglio di lavoro di circa width=180, height=150 (coordinate X in [-85, 85], Y in [-70, 70]).
Regole geometriche rigorose:
1. Ogni passo deve mostrare l'avanzamento reale con linee sottili di costruzione (style: "construction"), assi (style: "axis"), linee tratteggiate nascoste (style: "hidden") e solo alla fine gli spigoli definitivi (style: "final").
2. Per cerchi e archi usa type: "arc" o "circle" con startAngle e endAngle in gradi matematici (0° = destra, 90° = alto, ccw: true).
3. Includi punti chiave (type: "point") con etichette maiuscole (A, B, C, O, V, ecc.).
4. Ogni passo deve avere un titolo breve, un'istruzione chiara in italiano e lo strumento adeguato ("compass", "ruler", "set-square", "pencil-thin", "pencil-thick", "dashed", "centerline").`;

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Crea la costruzione tecnica passo passo per questa richiesta dell'utente: "${prompt}"`,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        required: ['title', 'subtitle', 'category', 'difficulty', 'wikiTopic', 'steps'],
        properties: {
          title: { type: Type.STRING },
          subtitle: { type: Type.STRING },
          category: {
            type: Type.STRING,
            description:
              'Uno tra: poligoni-lato, poligoni-circonferenza, motivi-decorativi, proiezioni-ortogonali, assonometrie',
          },
          difficulty: { type: Type.STRING, description: 'Base, Intermedio, o Avanzato' },
          wikiTopic: { type: Type.STRING },
          steps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              required: ['title', 'instruction', 'tool', 'primitives'],
              properties: {
                title: { type: Type.STRING },
                instruction: { type: Type.STRING },
                tool: { type: Type.STRING },
                primitives: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    required: ['type'],
                    properties: {
                      type: {
                        type: Type.STRING,
                        description: 'line, circle, arc, point, o label',
                      },
                      style: { type: Type.STRING },
                      x1: { type: Type.NUMBER },
                      y1: { type: Type.NUMBER },
                      x2: { type: Type.NUMBER },
                      y2: { type: Type.NUMBER },
                      cx: { type: Type.NUMBER },
                      cy: { type: Type.NUMBER },
                      r: { type: Type.NUMBER },
                      startAngle: { type: Type.NUMBER },
                      endAngle: { type: Type.NUMBER },
                      ccw: { type: Type.BOOLEAN },
                      x: { type: Type.NUMBER },
                      y: { type: Type.NUMBER },
                      label: { type: Type.STRING },
                      text: { type: Type.STRING },
                      dx: { type: Type.NUMBER },
                      dy: { type: Type.NUMBER },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  const rawText = (response.text || '').trim();
  if (!rawText) {
    throw new Error('Risposta vuota dal modello di generazione geometrica.');
  }

  const parsed = JSON.parse(rawText) as {
    title: string;
    subtitle: string;
    category: string;
    difficulty: string;
    wikiTopic: string;
    steps: Array<{
      title: string;
      instruction: string;
      tool: string;
      primitives: Array<Record<string, unknown>>;
    }>;
  };

  const allowedCategories = new Set([
    'poligoni-lato',
    'poligoni-circonferenza',
    'motivi-decorativi',
    'proiezioni-ortogonali',
    'assonometrie',
  ]);
  const category = allowedCategories.has(parsed.category)
    ? (parsed.category as ConstructionBlueprint['category'])
    : 'poligoni-lato';

  const allowedStyles = new Set(['construction', 'final', 'hidden', 'axis', 'highlight']);
  const allowedTools = new Set([
    'compass',
    'ruler',
    'set-square',
    'pencil-thin',
    'pencil-thick',
    'dashed',
    'centerline',
  ]);

  const sanitizedSteps: ConstructionStep[] = (parsed.steps || []).map((step, idx) => {
    const prims: Primitive[] = [];
    for (const raw of step.primitives || []) {
      const style: LineStyle = allowedStyles.has(String(raw.style))
        ? (raw.style as LineStyle)
        : 'construction';
      if (
        raw.type === 'line' &&
        Number.isFinite(raw.x1) &&
        Number.isFinite(raw.y1) &&
        Number.isFinite(raw.x2) &&
        Number.isFinite(raw.y2)
      ) {
        prims.push({
          type: 'line',
          x1: Number(raw.x1),
          y1: Number(raw.y1),
          x2: Number(raw.x2),
          y2: Number(raw.y2),
          style: style || 'construction',
        });
      } else if (
        raw.type === 'circle' &&
        Number.isFinite(raw.cx) &&
        Number.isFinite(raw.cy) &&
        Number.isFinite(raw.r) &&
        Number(raw.r) > 0
      ) {
        prims.push({
          type: 'circle',
          cx: Number(raw.cx),
          cy: Number(raw.cy),
          r: Number(raw.r),
          style: style || 'construction',
        });
      } else if (
        raw.type === 'arc' &&
        Number.isFinite(raw.cx) &&
        Number.isFinite(raw.cy) &&
        Number.isFinite(raw.r) &&
        Number(raw.r) > 0
      ) {
        prims.push({
          type: 'arc',
          cx: Number(raw.cx),
          cy: Number(raw.cy),
          r: Number(raw.r),
          startAngle: Number.isFinite(raw.startAngle) ? Number(raw.startAngle) : 0,
          endAngle: Number.isFinite(raw.endAngle) ? Number(raw.endAngle) : 180,
          ccw: typeof raw.ccw === 'boolean' ? raw.ccw : true,
          style: style || 'construction',
        });
      } else if (
        raw.type === 'point' &&
        Number.isFinite(raw.x) &&
        Number.isFinite(raw.y)
      ) {
        prims.push({
          type: 'point',
          x: Number(raw.x),
          y: Number(raw.y),
          label: typeof raw.label === 'string' ? raw.label : undefined,
          dx: Number.isFinite(raw.dx) ? Number(raw.dx) : 4,
          dy: Number.isFinite(raw.dy) ? Number(raw.dy) : 4,
        });
      } else if (
        raw.type === 'label' &&
        Number.isFinite(raw.x) &&
        Number.isFinite(raw.y) &&
        typeof raw.text === 'string'
      ) {
        prims.push({
          type: 'label',
          x: Number(raw.x),
          y: Number(raw.y),
          text: raw.text,
          variant: 'dim',
        });
      }
    }

    const compassArc = prims.find((p) => p.type === 'arc' || p.type === 'circle');
    return {
      id: `ai-step-${idx + 1}`,
      title: step.title || `Passaggio ${idx + 1}`,
      instruction: step.instruction || '',
      tool: allowedTools.has(step.tool)
        ? (step.tool as ConstructionStep['tool'])
        : 'pencil-thin',
      primitives: prims,
      compassHint:
        compassArc && compassArc.type === 'arc'
          ? {
              cx: compassArc.cx,
              cy: compassArc.cy,
              r: compassArc.r,
              startAngle: compassArc.startAngle,
              endAngle: compassArc.endAngle,
              ccw: compassArc.ccw,
            }
          : compassArc && compassArc.type === 'circle'
          ? {
              cx: compassArc.cx,
              cy: compassArc.cy,
              r: compassArc.r,
              startAngle: 0,
              endAngle: 360,
              ccw: true,
            }
          : undefined,
    };
  });

  if (sanitizedSteps.length === 0) {
    throw new Error('La costruzione generata non contiene passaggi geometrici validi.');
  }

  return {
    id: `custom-${Date.now()}`,
    title: parsed.title || prompt,
    subtitle: parsed.subtitle || 'Costruzione geometrica personalizzata',
    category,
    difficulty:
      parsed.difficulty === 'Avanzato' || parsed.difficulty === 'Intermedio'
        ? parsed.difficulty
        : 'Intermedio',
    wikiTopic: parsed.wikiTopic || 'Disegno tecnico',
    params: {},
    paramDefs: [],
    viewBox: { width: 190, height: 160 },
    steps: sanitizedSteps,
    source: 'ai-generated',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/constructions', (_req, res) => {
    res.json({ items: getArchiveCatalog() });
  });

  app.get('/api/constructions/:id', (req, res) => {
    const params: Record<string, number> = {};
    for (const [k, v] of Object.entries(req.query)) {
      const n = Number(v);
      if (Number.isFinite(n)) params[k] = n;
    }
    const bp = buildConstruction(req.params.id, params);
    if (!bp) {
      res.status(404).json({ error: 'Costruzione non trovata nell\'archivio.' });
      return;
    }
    res.json(bp);
  });

  app.get('/api/archives/external', async (req, res) => {
    const topic = typeof req.query.topic === 'string' ? req.query.topic.trim() : '';
    if (!topic) {
      res.status(400).json({ error: 'Specifica un argomento tecnico da cercare negli archivi.' });
      return;
    }
    try {
      const data = await fetchExternalArchiveReference(topic);
      res.json(data);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Errore nel collegamento agli archivi esterni.';
      res.status(502).json({ error: message });
    }
  });

  app.get('/api/archives/exercises', async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (!q) {
      res.status(400).json({ error: 'Specifica una query per interrogare gli archivi esterni.' });
      return;
    }
    try {
      const payloads = await queryExternalExercisePayloads(q);
      res.json({ query: q, payloads });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Errore nel recupero degli esercizi dagli archivi esterni.';
      res.status(502).json({ error: message });
    }
  });

  app.post('/api/schema/translate', (req, res) => {
    const validation = validateStandardExercisePayload(req.body);
    if (!validation.valid) {
      res.status(400).json({
        error: validation.errors.join(' '),
        errors: validation.errors,
      });
      return;
    }
    const blueprint = translateExercisePayloadToBlueprint(validation.payload);
    res.json({
      payload: validation.payload,
      blueprint,
    });
  });

  app.post('/api/exercises/generate', async (req, res) => {
    const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
    if (!prompt) {
      res.status(400).json({ error: 'Inserisci la descrizione dell\'esercizio di disegno tecnico.' });
      return;
    }

    // 1. Check exact parametric Euclidean & descriptive geometry engine first
    const matched = matchLocalExerciseQuery(prompt);
    if (matched) {
      res.json(matched);
      return;
    }

    // 2. Use Gemini server-side for novel / custom geometric constructions
    try {
      const generated = await generateExerciseWithGemini(prompt);
      res.json(generated);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Impossibile generare la costruzione personalizzata.';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Tecnigrafo server running on http://localhost:${PORT}`);
  });
}

startServer();
