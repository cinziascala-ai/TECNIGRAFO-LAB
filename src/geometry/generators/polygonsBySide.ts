import { angleDeg, dist, intersectCircles, midPoint, polar } from '../math.ts';
import type { ConstructionBlueprint, ConstructionStep, Point2D } from '../types.ts';

export function buildTriangleBySide(side = 70): ConstructionBlueprint {
  const A: Point2D = { x: -side / 2, y: -side * 0.28 };
  const B: Point2D = { x: side / 2, y: -side * 0.28 };
  const C: Point2D = { x: 0, y: A.y + (side * Math.sqrt(3)) / 2 };

  const steps: ConstructionStep[] = [
    {
      id: 'tri-s-1',
      title: 'Traccia il lato di base AB',
      instruction: `Disegna con la riga il segmento orizzontale AB lungo ${side} mm, che costituisce la base del triangolo equilatero.`,
      tool: 'ruler',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'final' },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: -4, dy: -4 },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: 4, dy: -4 },
      ],
    },
    {
      id: 'tri-s-2',
      title: 'Primo arco da A con raggio AB',
      instruction: `Punta il compasso in A con apertura uguale ad AB (${side} mm) e traccia un arco al di sopra del segmento.`,
      tool: 'compass',
      compassHint: { cx: A.x, cy: A.y, r: side, startAngle: -10, endAngle: 78, ccw: true },
      primitives: [
        { type: 'arc', cx: A.x, cy: A.y, r: side, startAngle: -10, endAngle: 78, ccw: true, style: 'construction' },
      ],
    },
    {
      id: 'tri-s-3',
      title: 'Secondo arco da B e vertice C',
      instruction: 'Con la stessa apertura AB, punta il compasso in B e traccia un secondo arco fino a intersecare il primo nel vertice C.',
      tool: 'compass',
      compassHint: { cx: B.x, cy: B.y, r: side, startAngle: 102, endAngle: 190, ccw: true },
      primitives: [
        { type: 'arc', cx: B.x, cy: B.y, r: side, startAngle: 102, endAngle: 190, ccw: true, style: 'construction' },
        { type: 'point', x: C.x, y: C.y, label: 'C', dx: 0, dy: 5 },
      ],
    },
    {
      id: 'tri-s-4',
      title: 'Unisci i vertici A, B e C',
      instruction: 'Collega con tratto grosso continuo il vertice C con A e con B per completare il triangolo equilatero.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: C.x, y2: C.y, style: 'final' },
        { type: 'line', x1: B.x, y1: B.y, x2: C.x, y2: C.y, style: 'final' },
      ],
    },
  ];

  return {
    id: 'triangolo-lato',
    title: 'Triangolo equilatero dato il lato',
    category: 'poligoni-lato',
    subtitle: 'Costruzione euclidea elementare con intersezione di due archi di raggio AB',
    difficulty: 'Base',
    wikiTopic: 'Triangolo equilatero',
    params: { side },
    paramDefs: [
      { key: 'side', label: 'Lato AB', unit: 'mm', min: 30, max: 110, step: 5, defaultValue: 70 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildSquareBySide(side = 65): ConstructionBlueprint {
  const A: Point2D = { x: -side / 2, y: -side / 2 };
  const B: Point2D = { x: side / 2, y: -side / 2 };
  const C: Point2D = { x: side / 2, y: side / 2 };
  const D: Point2D = { x: -side / 2, y: side / 2 };

  const rPerp = side * 0.35;
  const P1: Point2D = { x: B.x - rPerp, y: B.y };
  const P2 = polar(B, rPerp, 120);
  const P3 = polar(B, rPerp, 60);
  const P4 = intersectCircles(P2, rPerp, P3, rPerp)[0] ?? { x: B.x, y: B.y + rPerp * 1.6 };

  const steps: ConstructionStep[] = [
    {
      id: 'sq-s-1',
      title: 'Base AB e prolungamento',
      instruction: `Traccia il segmento AB = ${side} mm e prolungalo leggermente oltre l'estremo B con linea sottile di costruzione.`,
      tool: 'ruler',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'final' },
        { type: 'line', x1: B.x, y1: B.y, x2: B.x + side * 0.45, y2: B.y, style: 'construction' },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: -4, dy: -4 },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: 4, dy: -4 },
      ],
    },
    {
      id: 'sq-s-2',
      title: 'Costruzione della perpendicolare in B',
      instruction: 'Punta in B con apertura a piacere e traccia un arco, poi riporta la stessa apertura per trovare i punti 1, 2, 3 e l\'incrocio 4.',
      tool: 'compass',
      compassHint: { cx: B.x, cy: B.y, r: rPerp, startAngle: 0, endAngle: 185, ccw: true },
      primitives: [
        { type: 'arc', cx: B.x, cy: B.y, r: rPerp, startAngle: 0, endAngle: 185, ccw: true, style: 'construction' },
        { type: 'point', x: P1.x, y: P1.y, label: '1', dx: -3, dy: -4 },
        { type: 'arc', cx: P1.x, cy: P1.y, r: rPerp, startAngle: 25, endAngle: 95, ccw: true, style: 'construction' },
        { type: 'point', x: P2.x, y: P2.y, label: '2', dx: -4, dy: 2 },
        { type: 'arc', cx: P2.x, cy: P2.y, r: rPerp, startAngle: -20, endAngle: 95, ccw: true, style: 'construction' },
        { type: 'point', x: P3.x, y: P3.y, label: '3', dx: 4, dy: 2 },
        { type: 'arc', cx: P3.x, cy: P3.y, r: rPerp, startAngle: 90, endAngle: 155, ccw: true, style: 'construction' },
        { type: 'point', x: P4.x, y: P4.y, label: '4', dx: 4, dy: 2 },
      ],
    },
    {
      id: 'sq-s-3',
      title: 'Traccia la perpendicolare e individua C',
      instruction: `Unisci B con 4 prolungando verso l'alto, quindi punta in B con apertura AB (${side} mm) per trovare il vertice C.`,
      tool: 'compass',
      compassHint: { cx: B.x, cy: B.y, r: side, startAngle: 80, endAngle: 185, ccw: true },
      primitives: [
        { type: 'line', x1: B.x, y1: B.y, x2: B.x, y2: C.y + 12, style: 'construction' },
        { type: 'arc', cx: B.x, cy: B.y, r: side, startAngle: 80, endAngle: 185, ccw: true, style: 'construction' },
        { type: 'point', x: C.x, y: C.y, label: 'C', dx: 4, dy: 4 },
      ],
    },
    {
      id: 'sq-s-4',
      title: 'Individua il vertice D con il compasso',
      instruction: 'Con apertura AB, punta prima in A e poi in C tracciando due archi che si intersecano nel vertice D.',
      tool: 'compass',
      compassHint: { cx: C.x, cy: C.y, r: side, startAngle: 165, endAngle: 205, ccw: true },
      primitives: [
        { type: 'arc', cx: A.x, cy: A.y, r: side, startAngle: 75, endAngle: 112, ccw: true, style: 'construction' },
        { type: 'arc', cx: C.x, cy: C.y, r: side, startAngle: 165, endAngle: 205, ccw: true, style: 'construction' },
        { type: 'point', x: D.x, y: D.y, label: 'D', dx: -4, dy: 4 },
      ],
    },
    {
      id: 'sq-s-5',
      title: 'Ripassa i lati del quadrato',
      instruction: 'Unisci B-C, C-D e D-A con linea continua grossa per evidenziare il quadrato ABCD.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: B.x, y1: B.y, x2: C.x, y2: C.y, style: 'final' },
        { type: 'line', x1: C.x, y1: C.y, x2: D.x, y2: D.y, style: 'final' },
        { type: 'line', x1: D.x, y1: D.y, x2: A.x, y2: A.y, style: 'final' },
      ],
    },
  ];

  return {
    id: 'quadrato-lato',
    title: 'Quadrato dato il lato',
    category: 'poligoni-lato',
    subtitle: 'Costruzione della perpendicolare all\'estremo B e riporto dei lati col compasso',
    difficulty: 'Base',
    wikiTopic: 'Quadrato',
    params: { side },
    paramDefs: [
      { key: 'side', label: 'Lato AB', unit: 'mm', min: 30, max: 100, step: 5, defaultValue: 65 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildPentagonBySide(side = 50): ConstructionBlueprint {
  const A: Point2D = { x: -side / 2, y: -side * 0.7 };
  const B: Point2D = { x: side / 2, y: -side * 0.7 };
  const M = midPoint(A, B);
  const E1: Point2D = { x: B.x, y: B.y + side };
  const radiusME = dist(M, E1);
  const F: Point2D = { x: M.x + radiusME, y: B.y };
  const diag = dist(A, F);

  const D = intersectCircles(A, diag, B, diag).sort((p, q) => q.y - p.y)[0];
  const C = intersectCircles(B, side, D, side).sort((p, q) => q.x - p.x)[0];
  const E = intersectCircles(A, side, D, side).sort((p, q) => p.x - q.x)[0];

  const steps: ConstructionStep[] = [
    {
      id: 'pent-s-1',
      title: 'Base AB, punto medio M e perpendicolare in B',
      instruction: `Traccia AB = ${side} mm, individua il punto medio M con l'asse del segmento, prolunga AB verso destra e alza la perpendicolare in B.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'final' },
        { type: 'line', x1: B.x, y1: B.y, x2: F.x + 12, y2: B.y, style: 'construction' },
        { type: 'line', x1: M.x, y1: M.y - 14, x2: M.x, y2: D.y + 12, style: 'construction' },
        { type: 'line', x1: B.x, y1: B.y, x2: B.x, y2: E1.y + 14, style: 'construction' },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: -4, dy: -4 },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: 3, dy: -4 },
        { type: 'point', x: M.x, y: M.y, label: 'M', dx: -4, dy: -4 },
      ],
    },
    {
      id: 'pent-s-2',
      title: 'Riporto del lato sulla perpendicolare (punto 1)',
      instruction: 'Punta in B con apertura AB e taglia la perpendicolare nel punto 1.',
      tool: 'compass',
      compassHint: { cx: B.x, cy: B.y, r: side, startAngle: 80, endAngle: 185, ccw: true },
      primitives: [
        { type: 'arc', cx: B.x, cy: B.y, r: side, startAngle: 80, endAngle: 185, ccw: true, style: 'construction' },
        { type: 'point', x: E1.x, y: E1.y, label: '1', dx: 4, dy: 2 },
      ],
    },
    {
      id: 'pent-s-3',
      title: 'Arco di centro M e raggio M-1 (punto 2)',
      instruction: 'Punta in M con apertura M-1 e abbatti l\'arco fino al prolungamento di AB, determinando il punto 2 (rapporto aureo).',
      tool: 'compass',
      compassHint: { cx: M.x, cy: M.y, r: radiusME, startAngle: -8, endAngle: angleDeg(M, E1) + 5, ccw: true },
      primitives: [
        { type: 'line', x1: M.x, y1: M.y, x2: E1.x, y2: E1.y, style: 'construction' },
        {
          type: 'arc',
          cx: M.x,
          cy: M.y,
          r: radiusME,
          startAngle: -8,
          endAngle: angleDeg(M, E1) + 5,
          ccw: true,
          style: 'construction',
        },
        { type: 'point', x: F.x, y: F.y, label: '2', dx: 4, dy: -4 },
      ],
    },
    {
      id: 'pent-s-4',
      title: 'Determina il vertice superiore D',
      instruction: 'Con apertura A-2 (diagonale del pentagono), punta prima in A e poi in B per trovare il vertice superiore D.',
      tool: 'compass',
      compassHint: { cx: A.x, cy: A.y, r: diag, startAngle: -5, endAngle: angleDeg(A, D) + 6, ccw: true },
      primitives: [
        {
          type: 'arc',
          cx: A.x,
          cy: A.y,
          r: diag,
          startAngle: -5,
          endAngle: angleDeg(A, D) + 6,
          ccw: true,
          style: 'construction',
        },
        {
          type: 'arc',
          cx: B.x,
          cy: B.y,
          r: diag,
          startAngle: angleDeg(B, D) - 8,
          endAngle: angleDeg(B, D) + 12,
          ccw: true,
          style: 'construction',
        },
        { type: 'point', x: D.x, y: D.y, label: 'D', dx: 0, dy: 5 },
      ],
    },
    {
      id: 'pent-s-5',
      title: 'Individua i vertici laterali C ed E',
      instruction: 'Con apertura uguale al lato AB, punta in D, A e B per intersecare gli archi nei vertici laterali C ed E.',
      tool: 'compass',
      compassHint: { cx: D.x, cy: D.y, r: side, startAngle: 195, endAngle: 345, ccw: true },
      primitives: [
        { type: 'arc', cx: D.x, cy: D.y, r: side, startAngle: 195, endAngle: 235, ccw: true, style: 'construction' },
        { type: 'arc', cx: D.x, cy: D.y, r: side, startAngle: 305, endAngle: 345, ccw: true, style: 'construction' },
        { type: 'arc', cx: A.x, cy: A.y, r: side, startAngle: 85, endAngle: 130, ccw: true, style: 'construction' },
        { type: 'arc', cx: B.x, cy: B.y, r: side, startAngle: 50, endAngle: 95, ccw: true, style: 'construction' },
        { type: 'point', x: C.x, y: C.y, label: 'C', dx: 5, dy: 2 },
        { type: 'point', x: E.x, y: E.y, label: 'E', dx: -5, dy: 2 },
      ],
    },
    {
      id: 'pent-s-6',
      title: 'Completa il pentagono regolare',
      instruction: 'Collega con tratto marcato i vertici B-C, C-D, D-E ed E-A.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: B.x, y1: B.y, x2: C.x, y2: C.y, style: 'final' },
        { type: 'line', x1: C.x, y1: C.y, x2: D.x, y2: D.y, style: 'final' },
        { type: 'line', x1: D.x, y1: D.y, x2: E.x, y2: E.y, style: 'final' },
        { type: 'line', x1: E.x, y1: E.y, x2: A.x, y2: A.y, style: 'final' },
      ],
    },
  ];

  return {
    id: 'pentagono-lato',
    title: 'Pentagono regolare dato il lato',
    category: 'poligoni-lato',
    subtitle: 'Costruzione aurea classica tramite ribaltamento della diagonale dal punto medio',
    difficulty: 'Intermedio',
    wikiTopic: 'Pentagono',
    params: { side },
    paramDefs: [
      { key: 'side', label: 'Lato AB', unit: 'mm', min: 30, max: 75, step: 5, defaultValue: 50 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildHexagonBySide(side = 45): ConstructionBlueprint {
  const A: Point2D = { x: -side / 2, y: -side * 0.866 };
  const B: Point2D = { x: side / 2, y: -side * 0.866 };
  const O: Point2D = { x: 0, y: 0 };
  const C: Point2D = { x: side, y: 0 };
  const D: Point2D = { x: side / 2, y: side * 0.866 };
  const E: Point2D = { x: -side / 2, y: side * 0.866 };
  const F: Point2D = { x: -side, y: 0 };

  const steps: ConstructionStep[] = [
    {
      id: 'hex-s-1',
      title: 'Base AB',
      instruction: `Traccia il lato AB lungo ${side} mm nella parte inferiore del foglio.`,
      tool: 'ruler',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'final' },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: -4, dy: -4 },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: 4, dy: -4 },
      ],
    },
    {
      id: 'hex-s-2',
      title: 'Trova il centro O con due archi di raggio AB',
      instruction: `Punta il compasso in A e poi in B con apertura AB (${side} mm): l'intersezione individua il centro O della circonferenza circoscritta.`,
      tool: 'compass',
      compassHint: { cx: A.x, cy: A.y, r: side, startAngle: -10, endAngle: 80, ccw: true },
      primitives: [
        { type: 'arc', cx: A.x, cy: A.y, r: side, startAngle: -10, endAngle: 80, ccw: true, style: 'construction' },
        { type: 'arc', cx: B.x, cy: B.y, r: side, startAngle: 100, endAngle: 190, ccw: true, style: 'construction' },
        { type: 'point', x: O.x, y: O.y, label: 'O', dx: 0, dy: 4 },
      ],
    },
    {
      id: 'hex-s-3',
      title: 'Circonferenza di centro O e raggio OA',
      instruction: 'Punta in O con apertura OA = AB e traccia la circonferenza di costruzione passante per A e B.',
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: side, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'circle', cx: O.x, cy: O.y, r: side, style: 'construction' },
      ],
    },
    {
      id: 'hex-s-4',
      title: 'Riporta il lato AB sulla circonferenza',
      instruction: 'Con la stessa apertura AB, punta in B per trovare C e in A per trovare F, poi da C e F trova D ed E.',
      tool: 'compass',
      compassHint: { cx: B.x, cy: B.y, r: side, startAngle: 35, endAngle: 95, ccw: true },
      primitives: [
        { type: 'arc', cx: B.x, cy: B.y, r: side, startAngle: 40, endAngle: 80, ccw: true, style: 'construction' },
        { type: 'arc', cx: A.x, cy: A.y, r: side, startAngle: 100, endAngle: 140, ccw: true, style: 'construction' },
        { type: 'point', x: C.x, y: C.y, label: 'C', dx: 5, dy: 0 },
        { type: 'point', x: F.x, y: F.y, label: 'F', dx: -5, dy: 0 },
        { type: 'arc', cx: C.x, cy: C.y, r: side, startAngle: 100, endAngle: 140, ccw: true, style: 'construction' },
        { type: 'arc', cx: F.x, cy: F.y, r: side, startAngle: 40, endAngle: 80, ccw: true, style: 'construction' },
        { type: 'point', x: D.x, y: D.y, label: 'D', dx: 4, dy: 4 },
        { type: 'point', x: E.x, y: E.y, label: 'E', dx: -4, dy: 4 },
      ],
    },
    {
      id: 'hex-s-5',
      title: 'Chiudi l\'esagono regolare',
      instruction: 'Unisci con tratto grosso i vertici consecutivi B-C, C-D, D-E, E-F e F-A.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: B.x, y1: B.y, x2: C.x, y2: C.y, style: 'final' },
        { type: 'line', x1: C.x, y1: C.y, x2: D.x, y2: D.y, style: 'final' },
        { type: 'line', x1: D.x, y1: D.y, x2: E.x, y2: E.y, style: 'final' },
        { type: 'line', x1: E.x, y1: E.y, x2: F.x, y2: F.y, style: 'final' },
        { type: 'line', x1: F.x, y1: F.y, x2: A.x, y2: A.y, style: 'final' },
      ],
    },
  ];

  return {
    id: 'esagono-lato',
    title: 'Esagono regolare dato il lato',
    category: 'poligoni-lato',
    subtitle: 'Costruzione tramite centro O equidistante da A e B pari al raggio della circonferenza',
    difficulty: 'Base',
    wikiTopic: 'Esagono',
    params: { side },
    paramDefs: [
      { key: 'side', label: 'Lato AB', unit: 'mm', min: 25, max: 65, step: 5, defaultValue: 45 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildOctagonBySide(side = 35): ConstructionBlueprint {
  const R = side / (2 * Math.sin(Math.PI / 8));
  const apothem = R * Math.cos(Math.PI / 8);
  const A: Point2D = { x: -side / 2, y: -apothem };
  const B: Point2D = { x: side / 2, y: -apothem };
  const M: Point2D = { x: 0, y: -apothem };
  const N: Point2D = { x: 0, y: M.y + side / 2 };
  const distNA = dist(N, A);
  const O: Point2D = { x: 0, y: N.y + distNA }; // matches apothem exactly!

  const vertices: Point2D[] = [];
  const baseStart = -90 - 22.5;
  for (let i = 0; i < 8; i++) {
    vertices.push(polar(O, R, baseStart + i * 45));
  }
  const labels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  const steps: ConstructionStep[] = [
    {
      id: 'oct-s-1',
      title: 'Base AB e asse del segmento',
      instruction: `Traccia il lato AB = ${side} mm e costruisci l'asse perpendicolare passante per il punto medio M.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'final' },
        { type: 'line', x1: 0, y1: M.y - 12, x2: 0, y2: R + 12, style: 'construction' },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: -4, dy: -4 },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: 4, dy: -4 },
        { type: 'point', x: M.x, y: M.y, label: 'M', dx: 4, dy: -4 },
      ],
    },
    {
      id: 'oct-s-2',
      title: 'Semicirconferenza su AB (punto 1)',
      instruction: 'Punta in M con apertura MA e traccia la semicirconferenza superiore fino a tagliare l\'asse nel punto 1.',
      tool: 'compass',
      compassHint: { cx: M.x, cy: M.y, r: side / 2, startAngle: 0, endAngle: 180, ccw: true },
      primitives: [
        { type: 'arc', cx: M.x, cy: M.y, r: side / 2, startAngle: 0, endAngle: 180, ccw: true, style: 'construction' },
        { type: 'point', x: N.x, y: N.y, label: '1', dx: 4, dy: 2 },
      ],
    },
    {
      id: 'oct-s-3',
      title: 'Individua il centro O dell\'ottagono',
      instruction: 'Punta nel punto 1 con apertura 1-A e riportala sull\'asse verticale per trovare il centro O.',
      tool: 'compass',
      compassHint: { cx: N.x, cy: N.y, r: distNA, startAngle: 75, endAngle: 225, ccw: true },
      primitives: [
        { type: 'line', x1: N.x, y1: N.y, x2: A.x, y2: A.y, style: 'construction' },
        {
          type: 'arc',
          cx: N.x,
          cy: N.y,
          r: distNA,
          startAngle: 75,
          endAngle: 225,
          ccw: true,
          style: 'construction',
        },
        { type: 'point', x: O.x, y: O.y, label: 'O', dx: 4, dy: 2 },
      ],
    },
    {
      id: 'oct-s-4',
      title: 'Circonferenza circoscritta e riporto dei lati',
      instruction: 'Punta in O con apertura OA, traccia la circonferenza e riporta la misura AB consecutivamente per tutti gli 8 vertici.',
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: R, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'circle', cx: O.x, cy: O.y, r: R, style: 'construction' },
        ...vertices.slice(2).map((v, idx) => ({
          type: 'point' as const,
          x: v.x,
          y: v.y,
          label: labels[idx + 2],
          dx: v.x >= 0 ? 4 : -4,
          dy: v.y >= 0 ? 4 : -4,
        })),
      ],
    },
    {
      id: 'oct-s-5',
      title: 'Ripassa l\'ottagono regolare',
      instruction: 'Collega tutti gli 8 vertici consecutivi con tratto continuo marcato.',
      tool: 'pencil-thick',
      primitives: vertices.slice(1).map((v, idx) => ({
        type: 'line' as const,
        x1: v.x,
        y1: v.y,
        x2: vertices[(idx + 2) % 8].x,
        y2: vertices[(idx + 2) % 8].y,
        style: 'final' as const,
      })),
    },
  ];

  return {
    id: 'ottagono-lato',
    title: 'Ottagono regolare dato il lato',
    category: 'poligoni-lato',
    subtitle: 'Costruzione del centro O tramite doppia rotazione sull\'asse del segmento AB',
    difficulty: 'Intermedio',
    wikiTopic: 'Ottagono',
    params: { side },
    paramDefs: [
      { key: 'side', label: 'Lato AB', unit: 'mm', min: 20, max: 45, step: 5, defaultValue: 35 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildGeneralPolygonBySide(sides = 7, side = 35): ConstructionBlueprint {
  const n = Math.max(3, Math.min(14, Math.round(sides)));
  const R = side / (2 * Math.sin(Math.PI / n));
  const apothem = R * Math.cos(Math.PI / n);
  const offsetY = Math.min(apothem, 55);

  const A: Point2D = { x: -side / 2, y: -offsetY };
  const B: Point2D = { x: side / 2, y: -offsetY };
  const M: Point2D = { x: 0, y: -offsetY };
  const O: Point2D = { x: 0, y: A.y + apothem };

  // Classic general method by side (costruzione dell'esagono ausiliario + divisione)
  // Step 1: O6 from equilateral triangle on AB, Step 2: O12 at O6 + side on bisector, divide O6-O12 into 6 parts
  const O6: Point2D = { x: 0, y: A.y + (side * Math.sqrt(3)) / 2 };
  const O12: Point2D = { x: 0, y: O6.y + side };

  const vertices: Point2D[] = [];
  const startAngle = -90 - 180 / n;
  for (let i = 0; i < n; i++) {
    vertices.push(polar(O, R, startAngle + (i * 360) / n));
  }

  const steps: ConstructionStep[] = [
    {
      id: 'gen-s-1',
      title: `Base AB (${side} mm) e asse verticale`,
      instruction: `Traccia la base AB lunga ${side} mm e costruisci l'asse perpendicolare nel punto medio M.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'final' },
        { type: 'line', x1: 0, y1: A.y - 10, x2: 0, y2: Math.max(O.y + R, O12.y) + 12, style: 'construction' },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: -4, dy: -4 },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: 4, dy: -4 },
        { type: 'point', x: M.x, y: M.y, label: 'M', dx: 4, dy: -4 },
      ],
    },
    {
      id: 'gen-s-2',
      title: 'Riferimento O6 e arco di raggio AB',
      instruction: 'Con apertura AB punta in A e B: l\'arco superiore interseca l\'asse nel centro dell\'esagono (6).',
      tool: 'compass',
      compassHint: { cx: B.x, cy: B.y, r: side, startAngle: 90, endAngle: 185, ccw: true },
      primitives: [
        { type: 'arc', cx: B.x, cy: B.y, r: side, startAngle: 90, endAngle: 185, ccw: true, style: 'construction' },
        { type: 'arc', cx: A.x, cy: A.y, r: side, startAngle: -5, endAngle: 90, ccw: true, style: 'construction' },
        { type: 'point', x: O6.x, y: O6.y, label: '6', dx: 4, dy: 0 },
      ],
    },
    {
      id: 'gen-s-3',
      title: `Scala dei centri sull'asse fino al centro O(${n})`,
      instruction: `Punta in 6 con apertura 6-A e taglia l'asse in 12; dividendo il tratto 6-12 in 6 parti uguali e proiettando si individua il centro O per ${n} lati.`,
      tool: 'compass',
      compassHint: { cx: O6.x, cy: O6.y, r: side, startAngle: 60, endAngle: 210, ccw: true },
      primitives: [
        { type: 'arc', cx: O6.x, cy: O6.y, r: side, startAngle: 60, endAngle: 210, ccw: true, style: 'construction' },
        { type: 'point', x: O12.x, y: O12.y, label: '12', dx: 4, dy: 0 },
        { type: 'point', x: O.x, y: O.y, label: `O(${n})`, dx: 6, dy: 2 },
      ],
    },
    {
      id: 'gen-s-4',
      title: `Circonferenza circoscritta di centro O(${n})`,
      instruction: `Punta il compasso in O(${n}) con apertura O-A e traccia la circonferenza circoscritta al poligono di ${n} lati.`,
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: R, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'circle', cx: O.x, cy: O.y, r: R, style: 'construction' },
        ...vertices.slice(2).map((v, idx) => ({
          type: 'point' as const,
          x: v.x,
          y: v.y,
          label: `V${idx + 3}`,
          dx: v.x >= 0 ? 4 : -5,
          dy: v.y >= O.y ? 4 : -4,
        })),
      ],
    },
    {
      id: 'gen-s-5',
      title: `Ripassa il poligono regolare di ${n} lati`,
      instruction: `Riporta la misura AB (${side} mm) lungo la circonferenza e unisci tutti i ${n} vertici con linea continua grossa.`,
      tool: 'pencil-thick',
      primitives: vertices.slice(1).map((v, idx) => ({
        type: 'line' as const,
        x1: v.x,
        y1: v.y,
        x2: vertices[(idx + 2) % n].x,
        y2: vertices[(idx + 2) % n].y,
        style: 'final' as const,
      })),
    },
  ];

  const span = Math.max(180, R * 2.5);
  return {
    id: 'poligono-generale-lato',
    title: `Poligono di ${n} lati dato il lato`,
    category: 'poligoni-lato',
    subtitle: 'Metodo generale per costruire un poligono regolare di n lati dato il lato AB',
    difficulty: 'Avanzato',
    wikiTopic: 'Poligono regolare',
    params: { sides: n, side },
    paramDefs: [
      { key: 'sides', label: 'Numero lati (n)', unit: 'lati', min: 5, max: 12, step: 1, defaultValue: 7 },
      { key: 'side', label: 'Lato AB', unit: 'mm', min: 20, max: 50, step: 5, defaultValue: 35 },
    ],
    viewBox: { width: span, height: span * 0.9, offsetY: O.y * 0.4 },
    steps,
    source: 'parametric',
  };
}
