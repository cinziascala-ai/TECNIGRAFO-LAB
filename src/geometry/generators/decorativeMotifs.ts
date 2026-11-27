import { polar } from '../math.ts';
import type { ConstructionBlueprint, ConstructionStep, Point2D, Primitive } from '../types.ts';

export function buildSixPetalRosette(radius = 30): ConstructionBlueprint {
  const O: Point2D = { x: 0, y: 0 };
  const centers = [0, 1, 2, 3, 4, 5].map((i) => polar(O, radius, i * 60));

  const steps: ConstructionStep[] = [
    {
      id: 'ros6-1',
      title: 'Assi centrali e circonferenza generatrice',
      instruction: `Traccia gli assi ortogonali e disegna la circonferenza centrale di raggio R = ${radius} mm.`,
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: -radius * 2.3, y1: 0, x2: radius * 2.3, y2: 0, style: 'axis' },
        { type: 'line', x1: 0, y1: -radius * 2.3, x2: 0, y2: radius * 2.3, style: 'axis' },
        { type: 'circle', cx: O.x, cy: O.y, r: radius, style: 'final' },
        { type: 'point', x: O.x, y: O.y, label: 'O', dx: 4, dy: 4 },
      ],
    },
    {
      id: 'ros6-2',
      title: 'Individua i 6 centri esagonali',
      instruction: 'Con apertura R punta nei due poli orizzontali e traccia i primi due cerchi laterali che generano i 6 centri esagonali.',
      tool: 'compass',
      compassHint: { cx: centers[0].x, cy: centers[0].y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'circle', cx: centers[0].x, cy: centers[0].y, r: radius, style: 'construction' },
        { type: 'circle', cx: centers[3].x, cy: centers[3].y, r: radius, style: 'construction' },
        ...centers.map((c, i) => ({
          type: 'point' as const,
          x: c.x,
          y: c.y,
          label: `${i + 1}`,
          dx: c.x >= 0 ? 4 : -5,
          dy: c.y >= 0 ? 4 : -4,
        })),
      ],
    },
    {
      id: 'ros6-3',
      title: 'Completa i 6 cerchi tangenti della rosetta',
      instruction: 'Punta nei restanti centri 2, 3, 5 e 6 sempre con raggio R per formare il motivo intrecciato a sei petali.',
      tool: 'compass',
      compassHint: { cx: centers[1].x, cy: centers[1].y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'circle', cx: centers[1].x, cy: centers[1].y, r: radius, style: 'construction' },
        { type: 'circle', cx: centers[2].x, cy: centers[2].y, r: radius, style: 'construction' },
        { type: 'circle', cx: centers[4].x, cy: centers[4].y, r: radius, style: 'construction' },
        { type: 'circle', cx: centers[5].x, cy: centers[5].y, r: radius, style: 'construction' },
      ],
    },
    {
      id: 'ros6-4',
      title: 'Cornice esterna e ripasso dei petali',
      instruction: 'Punta in O con apertura 2R per la cornice esterna e ripassa con tratto marcato i petali interni e l\'anello di contorno.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'circle', cx: O.x, cy: O.y, r: radius * 2, style: 'final' },
        ...centers.map((c, i) => ({
          type: 'arc' as const,
          cx: c.x,
          cy: c.y,
          r: radius,
          startAngle: i * 60 + 120,
          endAngle: i * 60 + 240,
          ccw: true,
          style: 'final' as const,
        })),
        ...centers.map((c, i) => ({
          type: 'arc' as const,
          cx: c.x,
          cy: c.y,
          r: radius,
          startAngle: i * 60 - 60,
          endAngle: i * 60 + 60,
          ccw: true,
          style: 'final' as const,
        })),
      ],
    },
  ];

  return {
    id: 'motivo-rosetta-6',
    title: 'Rosone esagonale a 6 petali (Fiore della Vita)',
    category: 'motivi-decorativi',
    subtitle: 'Motivo decorativo geometrico basato su 7 circonferenze congruenti tangenti',
    difficulty: 'Base',
    wikiTopic: 'Fiore della vita',
    params: { radius },
    paramDefs: [
      { key: 'radius', label: 'Raggio modulo R', unit: 'mm', min: 20, max: 36, step: 2, defaultValue: 30 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildEightPointStar(radius = 58): ConstructionBlueprint {
  const O: Point2D = { x: 0, y: 0 };
  const sq1 = [45, 135, 225, 315].map((a) => polar(O, radius, a));
  const sq2 = [0, 90, 180, 270].map((a) => polar(O, radius, a));
  const innerR = radius * Math.cos(Math.PI / 4) * 0.72;
  const innerSq = [0, 90, 180, 270].map((a) => polar(O, innerR, a));
  const innerSq2 = [45, 135, 225, 315].map((a) => polar(O, innerR, a));

  const steps: ConstructionStep[] = [
    {
      id: 'star8-1',
      title: 'Circonferenza guida e assi a 45°',
      instruction: `Traccia gli assi ortogonali, le bisettrici a 45° e la circonferenza di raggio R = ${radius} mm.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: -radius - 10, y1: 0, x2: radius + 10, y2: 0, style: 'axis' },
        { type: 'line', x1: 0, y1: -radius - 10, x2: 0, y2: radius + 10, style: 'axis' },
        { type: 'line', x1: -radius * 0.85, y1: -radius * 0.85, x2: radius * 0.85, y2: radius * 0.85, style: 'construction' },
        { type: 'line', x1: -radius * 0.85, y1: radius * 0.85, x2: radius * 0.85, y2: -radius * 0.85, style: 'construction' },
        { type: 'circle', cx: O.x, cy: O.y, r: radius, style: 'construction' },
      ],
    },
    {
      id: 'star8-2',
      title: 'Primo quadrato inscritto (orizzontale/verticale)',
      instruction: 'Collega i quattro punti sulle diagonali a 45° per costruire il primo quadrato portante.',
      tool: 'ruler',
      primitives: sq1.map((p, i) => ({
        type: 'line' as const,
        x1: p.x,
        y1: p.y,
        x2: sq1[(i + 1) % 4].x,
        y2: sq1[(i + 1) % 4].y,
        style: 'final' as const,
      })),
    },
    {
      id: 'star8-3',
      title: 'Secondo quadrato ruotato di 45° (Ottagramma)',
      instruction: 'Unisci i quattro poli sugli assi principali per sovrapporre il secondo quadrato e formare la stella a 8 punte.',
      tool: 'pencil-thick',
      primitives: sq2.map((p, i) => ({
        type: 'line' as const,
        x1: p.x,
        y1: p.y,
        x2: sq2[(i + 1) % 4].x,
        y2: sq2[(i + 1) % 4].y,
        style: 'final' as const,
      })),
    },
    {
      id: 'star8-4',
      title: 'Rosone ottagonale concentrico interno',
      instruction: 'Inserisci la coppia di quadrati concentrici interni e la circonferenza centrale di finitura.',
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: innerR, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'circle', cx: O.x, cy: O.y, r: innerR, style: 'construction' },
        ...innerSq.map((p, i) => ({
          type: 'line' as const,
          x1: p.x,
          y1: p.y,
          x2: innerSq[(i + 1) % 4].x,
          y2: innerSq[(i + 1) % 4].y,
          style: 'final' as const,
        })),
        ...innerSq2.map((p, i) => ({
          type: 'line' as const,
          x1: p.x,
          y1: p.y,
          x2: innerSq2[(i + 1) % 4].x,
          y2: innerSq2[(i + 1) % 4].y,
          style: 'final' as const,
        })),
        { type: 'circle', cx: O.x, cy: O.y, r: radius * 0.24, style: 'final' },
      ],
    },
  ];

  return {
    id: 'motivo-stella-8',
    title: 'Stella a 8 punte (Ottagramma geometrico)',
    category: 'motivi-decorativi',
    subtitle: 'Intreccio simmetrico di due quadrati inscritti ruotati di 45° con nucleo concentrico',
    difficulty: 'Base',
    wikiTopic: 'Ottagramma',
    params: { radius },
    paramDefs: [
      { key: 'radius', label: 'Raggio esterno R', unit: 'mm', min: 35, max: 66, step: 5, defaultValue: 58 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildPolycentricSpiral(unit = 6): ConstructionBlueprint {
  // 4-center square spiral (centers at corners of a square of side `unit`)
  const h = unit / 2;
  const C1: Point2D = { x: -h, y: h };
  const C2: Point2D = { x: -h, y: -h };
  const C3: Point2D = { x: h, y: -h };
  const C4: Point2D = { x: h, y: h };
  const centers = [C1, C2, C3, C4];

  const turns = 3;
  const arcs: Primitive[] = [];
  const extLines: Primitive[] = [];

  for (let k = 0; k < turns * 4; k++) {
    const ci = centers[k % 4];
    const r = (k + 1) * unit;
    const startAngle = (k % 4) * 90;
    const endAngle = startAngle + 90;
    arcs.push({
      type: 'arc',
      cx: ci.x,
      cy: ci.y,
      r,
      startAngle,
      endAngle,
      ccw: true,
      style: 'final',
    });
  }

  // Extension lines from square sides
  const extLen = turns * 4 * unit + unit;
  extLines.push(
    { type: 'line', x1: C1.x, y1: C1.y, x2: C1.x + extLen, y2: C1.y, style: 'construction' },
    { type: 'line', x1: C1.x, y1: C1.y, x2: C1.x, y2: C1.y - extLen, style: 'construction' },
    { type: 'line', x1: C2.x, y1: C2.y, x2: C2.x + extLen, y2: C2.y, style: 'construction' },
    { type: 'line', x1: C3.x, y1: C3.y, x2: C3.x, y2: C3.y + extLen, style: 'construction' },
    { type: 'line', x1: C4.x, y1: C4.y, x2: C4.x - extLen, y2: C4.y, style: 'construction' }
  );

  const steps: ConstructionStep[] = [
    {
      id: 'spir-1',
      title: 'Quadratino generatore e prolungamenti dei lati',
      instruction: `Disegna al centro il quadrato generatore di lato ${unit} mm e prolunga ordinatamente i quattro lati in senso antiorario.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: C1.x, y1: C1.y, x2: C4.x, y2: C4.y, style: 'final' },
        { type: 'line', x1: C4.x, y1: C4.y, x2: C3.x, y2: C3.y, style: 'final' },
        { type: 'line', x1: C3.x, y1: C3.y, x2: C2.x, y2: C2.y, style: 'final' },
        { type: 'line', x1: C2.x, y1: C2.y, x2: C1.x, y2: C1.y, style: 'final' },
        ...extLines,
        { type: 'point', x: C1.x, y: C1.y, label: '1', dx: -4, dy: 4 },
        { type: 'point', x: C2.x, y: C2.y, label: '2', dx: -4, dy: -4 },
        { type: 'point', x: C3.x, y: C3.y, label: '3', dx: 4, dy: -4 },
        { type: 'point', x: C4.x, y: C4.y, label: '4', dx: 4, dy: 4 },
      ],
    },
    {
      id: 'spir-2',
      title: 'Primo giro della spirale (archi da 1, 2, 3, 4)',
      instruction: `Punta in 1 con raggio ${unit} mm fino al prolungamento, poi in 2 (raggio ${2 * unit} mm), 3 (${3 * unit} mm) e 4 (${4 * unit} mm) raccordando con continuità.`,
      tool: 'compass',
      compassHint: { cx: C4.x, cy: C4.y, r: 4 * unit, startAngle: 270, endAngle: 360, ccw: true },
      primitives: arcs.slice(0, 4),
    },
    {
      id: 'spir-3',
      title: 'Secondo giro espanso (archi 5–8)',
      instruction: 'Prosegui aumentando il raggio di un modulo ad ogni quarto di giro puntando ciclicamente sui vertici 1, 2, 3 e 4.',
      tool: 'compass',
      compassHint: { cx: C4.x, cy: C4.y, r: 8 * unit, startAngle: 270, endAngle: 360, ccw: true },
      primitives: arcs.slice(4, 8),
    },
    {
      id: 'spir-4',
      title: 'Terzo giro completo della voluta',
      instruction: 'Completa il terzo giro della spirale policentrica mantenendo la perfetta tangenza tra ogni quadrante.',
      tool: 'compass',
      compassHint: { cx: C4.x, cy: C4.y, r: 12 * unit, startAngle: 270, endAngle: 360, ccw: true },
      primitives: arcs.slice(8, 12),
    },
  ];

  return {
    id: 'motivo-spirale-4',
    title: 'Spirale policentrica a 4 centri',
    category: 'motivi-decorativi',
    subtitle: 'Voluta continua costruita tramite archi di 90° raccordati sui vertici di un quadrato',
    difficulty: 'Intermedio',
    wikiTopic: 'Spirale',
    params: { unit },
    paramDefs: [
      { key: 'unit', label: 'Modulo quadratino', unit: 'mm', min: 4, max: 8, step: 1, defaultValue: 6 },
    ],
    viewBox: { width: 190, height: 165, offsetX: -unit, offsetY: unit },
    steps,
    source: 'parametric',
  };
}

export function buildDodecagonalStar(radius = 58): ConstructionBlueprint {
  const O: Point2D = { x: 0, y: 0 };
  const pts12 = Array.from({ length: 12 }, (_, i) => polar(O, radius, i * 30));
  const innerPts = Array.from({ length: 12 }, (_, i) => polar(O, radius * 0.56, i * 30 + 15));

  const starLines: Primitive[] = [];
  for (let i = 0; i < 12; i++) {
    starLines.push({
      type: 'line',
      x1: pts12[i].x,
      y1: pts12[i].y,
      x2: pts12[(i + 5) % 12].x,
      y2: pts12[(i + 5) % 12].y,
      style: 'final',
    });
  }

  const steps: ConstructionStep[] = [
    {
      id: 'dod-1',
      title: 'Circonferenza e 4 poli ortogonali',
      instruction: `Disegna gli assi ortogonali e la circonferenza di raggio R = ${radius} mm individuando i 4 poli cardinali.`,
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: -radius - 10, y1: 0, x2: radius + 10, y2: 0, style: 'axis' },
        { type: 'line', x1: 0, y1: -radius - 10, x2: 0, y2: radius + 10, style: 'axis' },
        { type: 'circle', cx: O.x, cy: O.y, r: radius, style: 'construction' },
      ],
    },
    {
      id: 'dod-2',
      title: 'Divisione in 12 parti con archi di raggio R',
      instruction: 'Con apertura R punta nei 4 poli cardinali (0°, 90°, 180°, 270°) per ottenere i 12 vertici equidistanti a 30°.',
      tool: 'compass',
      compassHint: { cx: pts12[0].x, cy: pts12[0].y, r: radius, startAngle: 115, endAngle: 245, ccw: true },
      primitives: [
        { type: 'arc', cx: pts12[0].x, cy: pts12[0].y, r: radius, startAngle: 115, endAngle: 245, ccw: true, style: 'construction' },
        { type: 'arc', cx: pts12[3].x, cy: pts12[3].y, r: radius, startAngle: 205, endAngle: 335, ccw: true, style: 'construction' },
        { type: 'arc', cx: pts12[6].x, cy: pts12[6].y, r: radius, startAngle: -65, endAngle: 65, ccw: true, style: 'construction' },
        { type: 'arc', cx: pts12[9].x, cy: pts12[9].y, r: radius, startAngle: 25, endAngle: 155, ccw: true, style: 'construction' },
        ...pts12.map((p, idx) => ({
          type: 'point' as const,
          x: p.x,
          y: p.y,
          label: `${idx + 1}`,
          dx: p.x >= 0 ? 4 : -5,
          dy: p.y >= 0 ? 4 : -4,
        })),
      ],
    },
    {
      id: 'dod-3',
      title: 'Stella dodecagonale intrecciata (passo 5)',
      instruction: 'Collega ogni vertice con il quinto successivo sulla circonferenza (dodecagramma {12/5}).',
      tool: 'pencil-thick',
      primitives: starLines,
    },
    {
      id: 'dod-4',
      title: 'Rosetta interna e corona dodecagonale',
      instruction: 'Completa la cornice dodecagonale esterna e l\'anello poligonale interno di raccordo.',
      tool: 'ruler',
      primitives: [
        ...pts12.map((p, i) => ({
          type: 'line' as const,
          x1: p.x,
          y1: p.y,
          x2: pts12[(i + 1) % 12].x,
          y2: pts12[(i + 1) % 12].y,
          style: 'final' as const,
        })),
        ...innerPts.map((p, i) => ({
          type: 'line' as const,
          x1: p.x,
          y1: p.y,
          x2: innerPts[(i + 1) % 12].x,
          y2: innerPts[(i + 1) % 12].y,
          style: 'construction' as const,
        })),
        { type: 'circle', cx: O.x, cy: O.y, r: radius * 0.25, style: 'final' },
      ],
    },
  ];

  return {
    id: 'motivo-stella-12',
    title: 'Stella a 12 punte (Dodecagramma)',
    category: 'motivi-decorativi',
    subtitle: 'Divisione della circonferenza in 12 parti dai 4 poli e intreccio geometrico {12/5}',
    difficulty: 'Intermedio',
    wikiTopic: 'Dodecagramma',
    params: { radius },
    paramDefs: [
      { key: 'radius', label: 'Raggio R', unit: 'mm', min: 35, max: 66, step: 5, defaultValue: 58 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}
