import { angleDeg, dist, midPoint, polar } from '../math.ts';
import type { ConstructionBlueprint, ConstructionStep, Point2D } from '../types.ts';

export function buildInscribedTriangle(radius = 55): ConstructionBlueprint {
  const O: Point2D = { x: 0, y: 0 };
  const A = polar(O, radius, 90);
  const D = polar(O, radius, -90);
  const B = polar(O, radius, 210);
  const C = polar(O, radius, 330);

  const steps: ConstructionStep[] = [
    {
      id: 'tri-c-1',
      title: 'Circonferenza e diametro verticale AD',
      instruction: `Traccia gli assi ortogonali, punta in O con raggio R = ${radius} mm e disegna la circonferenza; individua i poli A e D.`,
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: -radius - 12, y1: 0, x2: radius + 12, y2: 0, style: 'axis' },
        { type: 'line', x1: 0, y1: -radius - 12, x2: 0, y2: radius + 12, style: 'axis' },
        { type: 'circle', cx: O.x, cy: O.y, r: radius, style: 'construction' },
        { type: 'point', x: O.x, y: O.y, label: 'O', dx: 4, dy: 4 },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: 4, dy: 4 },
        { type: 'point', x: D.x, y: D.y, label: '1', dx: 4, dy: -4 },
      ],
    },
    {
      id: 'tri-c-2',
      title: 'Arco di raggio R dal polo inferiore 1',
      instruction: `Con la stessa apertura R = ${radius} mm, punta nel punto 1 e traccia un arco che taglia la circonferenza nei vertici B e C.`,
      tool: 'compass',
      compassHint: { cx: D.x, cy: D.y, r: radius, startAngle: 20, endAngle: 160, ccw: true },
      primitives: [
        { type: 'arc', cx: D.x, cy: D.y, r: radius, startAngle: 20, endAngle: 160, ccw: true, style: 'construction' },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: -6, dy: -4 },
        { type: 'point', x: C.x, y: C.y, label: 'C', dx: 6, dy: -4 },
      ],
    },
    {
      id: 'tri-c-3',
      title: 'Unisci i vertici A, B e C',
      instruction: 'Collega con tratto continuo marcato i tre vertici A, B e C per ottenere il triangolo equilatero inscritto.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'final' },
        { type: 'line', x1: B.x, y1: B.y, x2: C.x, y2: C.y, style: 'final' },
        { type: 'line', x1: C.x, y1: C.y, x2: A.x, y2: A.y, style: 'final' },
      ],
    },
  ];

  return {
    id: 'triangolo-circonferenza',
    title: 'Triangolo equilatero inscritto',
    category: 'poligoni-circonferenza',
    subtitle: 'Suddivisione della circonferenza di raggio R in 3 archi uguali da 120°',
    difficulty: 'Base',
    wikiTopic: 'Triangolo equilatero',
    params: { radius },
    paramDefs: [
      { key: 'radius', label: 'Raggio R', unit: 'mm', min: 30, max: 65, step: 5, defaultValue: 55 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildInscribedSquare(radius = 55): ConstructionBlueprint {
  const O: Point2D = { x: 0, y: 0 };
  const A = polar(O, radius, 90);
  const B = polar(O, radius, 180);
  const C = polar(O, radius, 270);
  const D = polar(O, radius, 0);

  const steps: ConstructionStep[] = [
    {
      id: 'sq-c-1',
      title: 'Circonferenza e diametri perpendicolari',
      instruction: `Traccia la circonferenza di raggio R = ${radius} mm e i due diametri ortogonali AC e BD che individuano i 4 vertici.`,
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: -radius - 12, y1: 0, x2: radius + 12, y2: 0, style: 'axis' },
        { type: 'line', x1: 0, y1: -radius - 12, x2: 0, y2: radius + 12, style: 'axis' },
        { type: 'circle', cx: O.x, cy: O.y, r: radius, style: 'construction' },
        { type: 'point', x: O.x, y: O.y, label: 'O', dx: 4, dy: 4 },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: 4, dy: 4 },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: -6, dy: 4 },
        { type: 'point', x: C.x, y: C.y, label: 'C', dx: 4, dy: -6 },
        { type: 'point', x: D.x, y: D.y, label: 'D', dx: 6, dy: 4 },
      ],
    },
    {
      id: 'sq-c-2',
      title: 'Collega i vertici A-B-C-D',
      instruction: 'Unisci consecutivamente i quattro estremi dei diametri per ottenere il quadrato inscritto ruotato di 45°.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'final' },
        { type: 'line', x1: B.x, y1: B.y, x2: C.x, y2: C.y, style: 'final' },
        { type: 'line', x1: C.x, y1: C.y, x2: D.x, y2: D.y, style: 'final' },
        { type: 'line', x1: D.x, y1: D.y, x2: A.x, y2: A.y, style: 'final' },
      ],
    },
  ];

  return {
    id: 'quadrato-circonferenza',
    title: 'Quadrato inscritto nella circonferenza',
    category: 'poligoni-circonferenza',
    subtitle: 'Intersezione di due diametri ortogonali con la circonferenza di raggio R',
    difficulty: 'Base',
    wikiTopic: 'Quadrato',
    params: { radius },
    paramDefs: [
      { key: 'radius', label: 'Raggio R', unit: 'mm', min: 30, max: 65, step: 5, defaultValue: 55 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildInscribedPentagon(radius = 55): ConstructionBlueprint {
  const O: Point2D = { x: 0, y: 0 };
  const A = polar(O, radius, 90);
  const P1 = polar(O, radius, 180);
  const P2 = polar(O, radius, 0);
  const M = midPoint(O, P2);
  const rMA = dist(M, A);
  const N: Point2D = { x: M.x - rMA, y: 0 };
  const sideLen = dist(A, N);

  const verts = [0, 1, 2, 3, 4].map((i) => polar(O, radius, 90 + i * 72));
  const names = ['A', 'B', 'C', 'D', 'E'];

  const steps: ConstructionStep[] = [
    {
      id: 'pent-c-1',
      title: 'Circonferenza, diametri e punto medio M',
      instruction: `Traccia la circonferenza di raggio R = ${radius} mm, i due diametri ortogonali e individua M, punto medio del raggio destro O-2.`,
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: -radius - 12, y1: 0, x2: radius + 12, y2: 0, style: 'axis' },
        { type: 'line', x1: 0, y1: -radius - 12, x2: 0, y2: radius + 12, style: 'axis' },
        { type: 'circle', cx: O.x, cy: O.y, r: radius, style: 'construction' },
        { type: 'point', x: O.x, y: O.y, label: 'O', dx: -4, dy: -4 },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: 4, dy: 4 },
        { type: 'point', x: P1.x, y: P1.y, label: '1', dx: -5, dy: -4 },
        { type: 'point', x: P2.x, y: P2.y, label: '2', dx: 5, dy: -4 },
        { type: 'arc', cx: P2.x, cy: P2.y, r: radius * 0.65, startAngle: 120, endAngle: 240, ccw: true, style: 'construction' },
        { type: 'arc', cx: O.x, cy: O.y, r: radius * 0.65, startAngle: -60, endAngle: 60, ccw: true, style: 'construction' },
        { type: 'line', x1: M.x, y1: -radius * 0.5, x2: M.x, y2: radius * 0.5, style: 'construction' },
        { type: 'point', x: M.x, y: M.y, label: 'M', dx: 4, dy: -4 },
      ],
    },
    {
      id: 'pent-c-2',
      title: 'Arco di centro M e apertura MA (punto 3)',
      instruction: 'Punta in M con apertura MA e traccia l\'arco fino al diametro orizzontale, individuando il punto 3.',
      tool: 'compass',
      compassHint: { cx: M.x, cy: M.y, r: rMA, startAngle: angleDeg(M, A), endAngle: 185, ccw: true },
      primitives: [
        { type: 'line', x1: M.x, y1: M.y, x2: A.x, y2: A.y, style: 'construction' },
        { type: 'arc', cx: M.x, cy: M.y, r: rMA, startAngle: angleDeg(M, A), endAngle: 185, ccw: true, style: 'construction' },
        { type: 'point', x: N.x, y: N.y, label: '3', dx: -4, dy: -5 },
      ],
    },
    {
      id: 'pent-c-3',
      title: 'Corda A-3 pari al lato del pentagono',
      instruction: 'La distanza A-3 è il lato del pentagono inscritto: punta in A con apertura A-3 e taglia la circonferenza in B ed E.',
      tool: 'compass',
      compassHint: { cx: A.x, cy: A.y, r: sideLen, startAngle: 195, endAngle: 345, ccw: true },
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: N.x, y2: N.y, style: 'highlight' },
        { type: 'arc', cx: A.x, cy: A.y, r: sideLen, startAngle: 195, endAngle: 345, ccw: true, style: 'construction' },
        { type: 'point', x: verts[1].x, y: verts[1].y, label: 'B', dx: -6, dy: 2 },
        { type: 'point', x: verts[4].x, y: verts[4].y, label: 'E', dx: 6, dy: 2 },
      ],
    },
    {
      id: 'pent-c-4',
      title: 'Individua i vertici C e D',
      instruction: 'Con la stessa apertura A-3, punta in B per trovare C e in E per trovare D.',
      tool: 'compass',
      compassHint: { cx: verts[1].x, cy: verts[1].y, r: sideLen, startAngle: 250, endAngle: 330, ccw: true },
      primitives: [
        { type: 'arc', cx: verts[1].x, cy: verts[1].y, r: sideLen, startAngle: 250, endAngle: 330, ccw: true, style: 'construction' },
        { type: 'arc', cx: verts[4].x, cy: verts[4].y, r: sideLen, startAngle: 210, endAngle: 290, ccw: true, style: 'construction' },
        { type: 'point', x: verts[2].x, y: verts[2].y, label: 'C', dx: -5, dy: -5 },
        { type: 'point', x: verts[3].x, y: verts[3].y, label: 'D', dx: 5, dy: -5 },
      ],
    },
    {
      id: 'pent-c-5',
      title: 'Ripassa il pentagono inscritto',
      instruction: `Collega nell'ordine i vertici ${names.join('-')} con linea continua marcata.`,
      tool: 'pencil-thick',
      primitives: verts.map((v, idx) => ({
        type: 'line' as const,
        x1: v.x,
        y1: v.y,
        x2: verts[(idx + 1) % 5].x,
        y2: verts[(idx + 1) % 5].y,
        style: 'final' as const,
      })),
    },
  ];

  return {
    id: 'pentagono-circonferenza',
    title: 'Pentagono regolare inscritto',
    category: 'poligoni-circonferenza',
    subtitle: 'Costruzione euclidea di Tolomeo con raggio medio M e corda aurea A-3',
    difficulty: 'Intermedio',
    wikiTopic: 'Pentagono',
    params: { radius },
    paramDefs: [
      { key: 'radius', label: 'Raggio R', unit: 'mm', min: 30, max: 65, step: 5, defaultValue: 55 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildInscribedHexagon(radius = 55): ConstructionBlueprint {
  const O: Point2D = { x: 0, y: 0 };
  const A = polar(O, radius, 180);
  const D = polar(O, radius, 0);
  const B = polar(O, radius, 120);
  const C = polar(O, radius, 60);
  const E = polar(O, radius, 300);
  const F = polar(O, radius, 240);

  const steps: ConstructionStep[] = [
    {
      id: 'hex-c-1',
      title: 'Circonferenza e diametro AD',
      instruction: `Traccia la circonferenza di centro O e raggio R = ${radius} mm con il diametro orizzontale AD.`,
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: -radius - 12, y1: 0, x2: radius + 12, y2: 0, style: 'axis' },
        { type: 'line', x1: 0, y1: -radius - 12, x2: 0, y2: radius + 12, style: 'axis' },
        { type: 'circle', cx: O.x, cy: O.y, r: radius, style: 'construction' },
        { type: 'point', x: O.x, y: O.y, label: 'O', dx: 4, dy: 4 },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: -6, dy: 2 },
        { type: 'point', x: D.x, y: D.y, label: 'D', dx: 6, dy: 2 },
      ],
    },
    {
      id: 'hex-c-2',
      title: 'Archi di raggio R da A e da D',
      instruction: 'Con apertura uguale al raggio R, punta prima in A e poi in D tagliando la circonferenza nei vertici B, F, C ed E.',
      tool: 'compass',
      compassHint: { cx: A.x, cy: A.y, r: radius, startAngle: -68, endAngle: 68, ccw: true },
      primitives: [
        { type: 'arc', cx: A.x, cy: A.y, r: radius, startAngle: -68, endAngle: 68, ccw: true, style: 'construction' },
        { type: 'arc', cx: D.x, cy: D.y, r: radius, startAngle: 112, endAngle: 248, ccw: true, style: 'construction' },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: -4, dy: 5 },
        { type: 'point', x: C.x, y: C.y, label: 'C', dx: 4, dy: 5 },
        { type: 'point', x: E.x, y: E.y, label: 'E', dx: 4, dy: -5 },
        { type: 'point', x: F.x, y: F.y, label: 'F', dx: -4, dy: -5 },
      ],
    },
    {
      id: 'hex-c-3',
      title: 'Unisci i sei vertici dell\'esagono',
      instruction: 'Collega A-B-C-D-E-F con linea continua grossa.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: A.x, y1: A.y, x2: B.x, y2: B.y, style: 'final' },
        { type: 'line', x1: B.x, y1: B.y, x2: C.x, y2: C.y, style: 'final' },
        { type: 'line', x1: C.x, y1: C.y, x2: D.x, y2: D.y, style: 'final' },
        { type: 'line', x1: D.x, y1: D.y, x2: E.x, y2: E.y, style: 'final' },
        { type: 'line', x1: E.x, y1: E.y, x2: F.x, y2: F.y, style: 'final' },
        { type: 'line', x1: F.x, y1: F.y, x2: A.x, y2: A.y, style: 'final' },
      ],
    },
  ];

  return {
    id: 'esagono-circonferenza',
    title: 'Esagono regolare inscritto',
    category: 'poligoni-circonferenza',
    subtitle: 'Il lato dell\'esagono regolare inscritto è esattamente uguale al raggio R',
    difficulty: 'Base',
    wikiTopic: 'Esagono',
    params: { radius },
    paramDefs: [
      { key: 'radius', label: 'Raggio R', unit: 'mm', min: 30, max: 65, step: 5, defaultValue: 55 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildInscribedOctagon(radius = 55): ConstructionBlueprint {
  const O: Point2D = { x: 0, y: 0 };
  const verts = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => polar(O, radius, i * 45));
  const names = ['E', 'D', 'C', 'B', 'A', 'H', 'G', 'F'];

  const steps: ConstructionStep[] = [
    {
      id: 'oct-c-1',
      title: 'Circonferenza e diametri ortogonali',
      instruction: `Traccia la circonferenza di raggio R = ${radius} mm e i due diametri ortogonali orizzontale e verticale.`,
      tool: 'compass',
      compassHint: { cx: O.x, cy: O.y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: -radius - 12, y1: 0, x2: radius + 12, y2: 0, style: 'axis' },
        { type: 'line', x1: 0, y1: -radius - 12, x2: 0, y2: radius + 12, style: 'axis' },
        { type: 'circle', cx: O.x, cy: O.y, r: radius, style: 'construction' },
        { type: 'point', x: verts[0].x, y: verts[0].y, label: names[0], dx: 5, dy: 3 },
        { type: 'point', x: verts[2].x, y: verts[2].y, label: names[2], dx: 3, dy: 5 },
        { type: 'point', x: verts[4].x, y: verts[4].y, label: names[4], dx: -5, dy: 3 },
        { type: 'point', x: verts[6].x, y: verts[6].y, label: names[6], dx: 3, dy: -5 },
      ],
    },
    {
      id: 'oct-c-2',
      title: 'Bisettrici a 45° dei quadranti',
      instruction: 'Con il compasso (oppure con la squadretta a 45°) dividi a metà i 4 angoli retti per ottenere le diagonali passanti per O.',
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: -radius * 0.9, y1: -radius * 0.9, x2: radius * 0.9, y2: radius * 0.9, style: 'construction' },
        { type: 'line', x1: -radius * 0.9, y1: radius * 0.9, x2: radius * 0.9, y2: -radius * 0.9, style: 'construction' },
        { type: 'point', x: verts[1].x, y: verts[1].y, label: names[1], dx: 4, dy: 4 },
        { type: 'point', x: verts[3].x, y: verts[3].y, label: names[3], dx: -5, dy: 4 },
        { type: 'point', x: verts[5].x, y: verts[5].y, label: names[5], dx: -5, dy: -5 },
        { type: 'point', x: verts[7].x, y: verts[7].y, label: names[7], dx: 4, dy: -5 },
      ],
    },
    {
      id: 'oct-c-3',
      title: 'Completa l\'ottagono inscritto',
      instruction: 'Unisci consecutivamente gli 8 punti sulla circonferenza con tratto grosso continuo.',
      tool: 'pencil-thick',
      primitives: verts.map((v, idx) => ({
        type: 'line' as const,
        x1: v.x,
        y1: v.y,
        x2: verts[(idx + 1) % 8].x,
        y2: verts[(idx + 1) % 8].y,
        style: 'final' as const,
      })),
    },
  ];

  return {
    id: 'ottagono-circonferenza',
    title: 'Ottagono regolare inscritto',
    category: 'poligoni-circonferenza',
    subtitle: 'Divisione della circonferenza tramite diametri ortogonali e bisettrici a 45°',
    difficulty: 'Base',
    wikiTopic: 'Ottagono',
    params: { radius },
    paramDefs: [
      { key: 'radius', label: 'Raggio R', unit: 'mm', min: 30, max: 65, step: 5, defaultValue: 55 },
    ],
    viewBox: { width: 170, height: 150 },
    steps,
    source: 'parametric',
  };
}

export function buildGeneralInscribedPolygon(sides = 7, radius = 55): ConstructionBlueprint {
  const n = Math.max(3, Math.min(16, Math.round(sides)));
  const O: Point2D = { x: 0, y: 0 };
  const A = polar(O, radius, 90);
  const B = polar(O, radius, -90);
  const P: Point2D = { x: -radius * Math.sqrt(3), y: 0 }; // intersection of arcs AB centered at A and B

  // Division points along diameter AB using Thales auxiliary ray from A at -35 deg
  const rayDir = -38;
  const stepRay = (radius * 1.9) / n;
  const rayPts = Array.from({ length: n }, (_, i) => polar(A, (i + 1) * stepRay, rayDir));
  const diamPts = Array.from({ length: n }, (_, i) => ({
    x: 0,
    y: A.y - ((i + 1) * (2 * radius)) / n,
  }));

  const p2 = diamPts[1]; // division point 2
  const rayThrough2Angle = angleDeg(P, p2);
  const firstVertex = polar(O, radius, 90 + 360 / n);
  const verts = Array.from({ length: n }, (_, i) => polar(O, radius, 90 + (i * 360) / n));

  const steps: ConstructionStep[] = [
    {
      id: 'gen-c-1',
      title: `Circonferenza di raggio R = ${radius} mm e diametro AB`,
      instruction: 'Traccia la circonferenza e il diametro verticale AB. Con il teorema di Talete, traccia una semiretta inclinata da A divisa in n parti uguali.',
      tool: 'ruler',
      primitives: [
        { type: 'circle', cx: O.x, cy: O.y, r: radius, style: 'construction' },
        { type: 'line', x1: 0, y1: -radius - 10, x2: 0, y2: radius + 10, style: 'axis' },
        { type: 'point', x: A.x, y: A.y, label: 'A', dx: 4, dy: 4 },
        { type: 'point', x: B.x, y: B.y, label: 'B', dx: 4, dy: -5 },
        { type: 'line', x1: A.x, y1: A.y, x2: rayPts[n - 1].x, y2: rayPts[n - 1].y, style: 'construction' },
        ...rayPts.map((pt, i) => ({
          type: 'line' as const,
          x1: pt.x,
          y1: pt.y,
          x2: diamPts[i].x,
          y2: diamPts[i].y,
          style: 'construction' as const,
        })),
        { type: 'point', x: p2.x, y: p2.y, label: '2', dx: 5, dy: 0 },
      ],
    },
    {
      id: 'gen-c-2',
      title: 'Individua il polo P con apertura AB',
      instruction: 'Punta in A e in B con apertura uguale al diametro AB e trova l\'intersezione P sul prolungamento del diametro orizzontale.',
      tool: 'compass',
      compassHint: { cx: A.x, cy: A.y, r: 2 * radius, startAngle: 185, endAngle: 230, ccw: true },
      primitives: [
        { type: 'line', x1: P.x - 10, y1: 0, x2: radius + 10, y2: 0, style: 'construction' },
        { type: 'arc', cx: A.x, cy: A.y, r: 2 * radius, startAngle: 190, endAngle: 225, ccw: true, style: 'construction' },
        { type: 'arc', cx: B.x, cy: B.y, r: 2 * radius, startAngle: 135, endAngle: 170, ccw: true, style: 'construction' },
        { type: 'point', x: P.x, y: P.y, label: 'P', dx: -6, dy: 4 },
      ],
    },
    {
      id: 'gen-c-3',
      title: 'Proietta da P per il punto 2 fino alla circonferenza',
      instruction: `Traccia la semiretta da P passante sempre per il punto 2 del diametro: l'intersezione opposta individua la corda base del poligono di ${n} lati.`,
      tool: 'ruler',
      primitives: [
        {
          type: 'line',
          x1: P.x,
          y1: P.y,
          x2: polar(P, dist(P, firstVertex) + 8, rayThrough2Angle).x,
          y2: polar(P, dist(P, firstVertex) + 8, rayThrough2Angle).y,
          style: 'highlight',
        },
        ...verts.slice(1).map((v, idx) => ({
          type: 'point' as const,
          x: v.x,
          y: v.y,
          label: `V${idx + 2}`,
          dx: v.x >= 0 ? 4 : -5,
          dy: v.y >= 0 ? 4 : -5,
        })),
      ],
    },
    {
      id: 'gen-c-4',
      title: `Ripassa il poligono inscritto di ${n} lati`,
      instruction: `Riporta la corda A-V2 sulla circonferenza per trovare tutti i ${n} vertici e uniscili con tratto marcato.`,
      tool: 'pencil-thick',
      primitives: verts.map((v, idx) => ({
        type: 'line' as const,
        x1: v.x,
        y1: v.y,
        x2: verts[(idx + 1) % n].x,
        y2: verts[(idx + 1) % n].y,
        style: 'final' as const,
      })),
    },
  ];

  return {
    id: 'poligono-generale-circonferenza',
    title: `Poligono di ${n} lati inscritto (Metodo generale)`,
    category: 'poligoni-circonferenza',
    subtitle: 'Costruzione universale di Bion per dividere la circonferenza in n parti uguali',
    difficulty: 'Avanzato',
    wikiTopic: 'Costruzione con riga e compasso',
    params: { sides: n, radius },
    paramDefs: [
      { key: 'sides', label: 'Numero lati (n)', unit: 'lati', min: 5, max: 14, step: 1, defaultValue: 7 },
      { key: 'radius', label: 'Raggio R', unit: 'mm', min: 35, max: 60, step: 5, defaultValue: 55 },
    ],
    viewBox: { width: 220, height: 150, offsetX: -35 },
    steps,
    source: 'parametric',
  };
}
