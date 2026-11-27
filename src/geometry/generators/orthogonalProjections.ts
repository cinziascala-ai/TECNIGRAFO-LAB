import { polar } from '../math.ts';
import type { ConstructionBlueprint, ConstructionStep, Point2D, Primitive } from '../types.ts';

function mongeFrameStep(id: string): ConstructionStep {
  return {
    id,
    title: 'Impostazione del triedro di Monge (PV, PO, PL)',
    instruction: 'Traccia la Linea di Terra (LT) orizzontale e l\'asse verticale passante per l\'origine O, dividendo il foglio in PV, PO e PL.',
    tool: 'set-square',
    primitives: [
      { type: 'line', x1: -105, y1: 0, x2: 105, y2: 0, style: 'axis' },
      { type: 'line', x1: 0, y1: -80, x2: 0, y2: 80, style: 'axis' },
      { type: 'label', x: -96, y: 5, text: 'LT', align: 'left', variant: 'axis' },
      { type: 'label', x: -96, y: 70, text: 'PV', align: 'left', variant: 'title' },
      { type: 'label', x: -96, y: -70, text: 'PO', align: 'left', variant: 'title' },
      { type: 'label', x: 96, y: 70, text: 'PL', align: 'right', variant: 'title' },
      { type: 'point', x: 0, y: 0, label: 'O', dx: 4, dy: 4 },
    ],
  };
}

export function buildOrthogonalPrism(w = 50, d = 35, h = 55): ConstructionBlueprint {
  const xRight = -18;
  const xLeft = xRight - w;
  const yTopPO = -14;
  const yBotPO = yTopPO - d;
  const zBot = 12;
  const zTop = zBot + h;
  const plLeft = Math.abs(yTopPO);
  const plRight = Math.abs(yBotPO);

  const steps: ConstructionStep[] = [
    mongeFrameStep('po-prism-1'),
    {
      id: 'po-prism-2',
      title: 'Pianta del parallelepipedo sul PO',
      instruction: `Disegna sul PO il rettangolo di base (${w} × ${d} mm) con spigoli paralleli agli assi e distanziato dalla LT.`,
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: xLeft, y1: yTopPO, x2: xRight, y2: yTopPO, style: 'final' },
        { type: 'line', x1: xRight, y1: yTopPO, x2: xRight, y2: yBotPO, style: 'final' },
        { type: 'line', x1: xRight, y1: yBotPO, x2: xLeft, y2: yBotPO, style: 'final' },
        { type: 'line', x1: xLeft, y1: yBotPO, x2: xLeft, y2: yTopPO, style: 'final' },
      ],
    },
    {
      id: 'po-prism-3',
      title: 'Linee di richiamo al PV e prospetto frontale',
      instruction: `Proietta verticalmente i vertici sul PV e traccia il rettangolo frontale di altezza H = ${h} mm a quota ${zBot} mm dalla LT.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: xLeft, y1: yBotPO, x2: xLeft, y2: zTop + 6, style: 'construction' },
        { type: 'line', x1: xRight, y1: yBotPO, x2: xRight, y2: zTop + 6, style: 'construction' },
        { type: 'line', x1: xLeft, y1: zBot, x2: xRight, y2: zBot, style: 'final' },
        { type: 'line', x1: xRight, y1: zBot, x2: xRight, y2: zTop, style: 'final' },
        { type: 'line', x1: xRight, y1: zTop, x2: xLeft, y2: zTop, style: 'final' },
        { type: 'line', x1: xLeft, y1: zTop, x2: xLeft, y2: zBot, style: 'final' },
      ],
    },
    {
      id: 'po-prism-4',
      title: 'Ribaltamento con il compasso verso il PL',
      instruction: 'Proietta la pianta sull\'asse verticale e punta il compasso in O per ribaltare le profondità sulla Linea di Terra nel 4° quadrante.',
      tool: 'compass',
      compassHint: { cx: 0, cy: 0, r: plRight, startAngle: 270, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: xRight, y1: yTopPO, x2: 0, y2: yTopPO, style: 'construction' },
        { type: 'line', x1: xRight, y1: yBotPO, x2: 0, y2: yBotPO, style: 'construction' },
        { type: 'arc', cx: 0, cy: 0, r: plLeft, startAngle: 270, endAngle: 360, ccw: true, style: 'construction' },
        { type: 'arc', cx: 0, cy: 0, r: plRight, startAngle: 270, endAngle: 360, ccw: true, style: 'construction' },
        { type: 'line', x1: plLeft, y1: 0, x2: plLeft, y2: zTop + 6, style: 'construction' },
        { type: 'line', x1: plRight, y1: 0, x2: plRight, y2: zTop + 6, style: 'construction' },
      ],
    },
    {
      id: 'po-prism-5',
      title: 'Proiezione sul Piano Laterale (PL)',
      instruction: 'Riporta orizzontalmente le quote dal PV fino a intersecare le verticali sul PL e ripassa il prospetto laterale.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: xRight, y1: zBot, x2: plRight + 6, y2: zBot, style: 'construction' },
        { type: 'line', x1: xRight, y1: zTop, x2: plRight + 6, y2: zTop, style: 'construction' },
        { type: 'line', x1: plLeft, y1: zBot, x2: plRight, y2: zBot, style: 'final' },
        { type: 'line', x1: plRight, y1: zBot, x2: plRight, y2: zTop, style: 'final' },
        { type: 'line', x1: plRight, y1: zTop, x2: plLeft, y2: zTop, style: 'final' },
        { type: 'line', x1: plLeft, y1: zTop, x2: plLeft, y2: zBot, style: 'final' },
      ],
    },
  ];

  return {
    id: 'po-parallelepipedo',
    title: 'Proiezione ortogonale: Parallelepipedo',
    category: 'proiezioni-ortogonali',
    subtitle: 'Rappresentazione sui piani PV, PO e PL con ribaltamento a compasso',
    difficulty: 'Base',
    wikiTopic: 'Proiezione ortogonale',
    params: { w, d, h },
    paramDefs: [
      { key: 'w', label: 'Larghezza', unit: 'mm', min: 30, max: 65, step: 5, defaultValue: 50 },
      { key: 'd', label: 'Profondità', unit: 'mm', min: 20, max: 50, step: 5, defaultValue: 35 },
      { key: 'h', label: 'Altezza', unit: 'mm', min: 25, max: 62, step: 5, defaultValue: 55 },
    ],
    viewBox: { width: 230, height: 175 },
    steps,
    source: 'parametric',
  };
}

export function buildOrthogonalPyramid(side = 48, h = 60): ConstructionBlueprint {
  const xRight = -18;
  const xLeft = xRight - side;
  const xMid = (xLeft + xRight) / 2;
  const yTopPO = -14;
  const yBotPO = yTopPO - side;
  const yMidPO = (yTopPO + yBotPO) / 2;
  const zBase = 0;
  const zApex = h;
  const plLeft = Math.abs(yTopPO);
  const plRight = Math.abs(yBotPO);
  const plMid = Math.abs(yMidPO);

  const steps: ConstructionStep[] = [
    mongeFrameStep('po-pyr-1'),
    {
      id: 'po-pyr-2',
      title: 'Base quadrata e diagonali sul PO',
      instruction: `Disegna sul PO il quadrato di lato ${side} mm e le due diagonali che individuano la proiezione del vertice V.`,
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: xLeft, y1: yTopPO, x2: xRight, y2: yTopPO, style: 'final' },
        { type: 'line', x1: xRight, y1: yTopPO, x2: xRight, y2: yBotPO, style: 'final' },
        { type: 'line', x1: xRight, y1: yBotPO, x2: xLeft, y2: yBotPO, style: 'final' },
        { type: 'line', x1: xLeft, y1: yBotPO, x2: xLeft, y2: yTopPO, style: 'final' },
        { type: 'line', x1: xLeft, y1: yTopPO, x2: xRight, y2: yBotPO, style: 'final' },
        { type: 'line', x1: xRight, y1: yTopPO, x2: xLeft, y2: yBotPO, style: 'final' },
        { type: 'point', x: xMid, y: yMidPO, label: "V'", dx: 4, dy: -5 },
      ],
    },
    {
      id: 'po-pyr-3',
      title: 'Proiezione sul PV (appoggio su LT)',
      instruction: `Proietta la base e l'asse centrale fino ad altezza H = ${h} mm sul PV per ottenere il triangolo isoscele frontale.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: xLeft, y1: yBotPO, x2: xLeft, y2: zBase, style: 'construction' },
        { type: 'line', x1: xRight, y1: yBotPO, x2: xRight, y2: zBase, style: 'construction' },
        { type: 'line', x1: xMid, y1: yMidPO, x2: xMid, y2: zApex + 6, style: 'axis' },
        { type: 'line', x1: xLeft, y1: zBase, x2: xRight, y2: zBase, style: 'final' },
        { type: 'line', x1: xLeft, y1: zBase, x2: xMid, y2: zApex, style: 'final' },
        { type: 'line', x1: xRight, y1: zBase, x2: xMid, y2: zApex, style: 'final' },
        { type: 'point', x: xMid, y: zApex, label: "V''", dx: 4, dy: 3 },
      ],
    },
    {
      id: 'po-pyr-4',
      title: 'Ribaltamento della pianta e dell\'asse verso PL',
      instruction: 'Riporta orizzontalmente base e vertice V\' sull\'asse verticale e ribalta col compasso centrato in O.',
      tool: 'compass',
      compassHint: { cx: 0, cy: 0, r: plRight, startAngle: 270, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: xRight, y1: yTopPO, x2: 0, y2: yTopPO, style: 'construction' },
        { type: 'line', x1: xMid, y1: yMidPO, x2: 0, y2: yMidPO, style: 'construction' },
        { type: 'line', x1: xRight, y1: yBotPO, x2: 0, y2: yBotPO, style: 'construction' },
        { type: 'arc', cx: 0, cy: 0, r: plLeft, startAngle: 270, endAngle: 360, ccw: true, style: 'construction' },
        { type: 'arc', cx: 0, cy: 0, r: plMid, startAngle: 270, endAngle: 360, ccw: true, style: 'construction' },
        { type: 'arc', cx: 0, cy: 0, r: plRight, startAngle: 270, endAngle: 360, ccw: true, style: 'construction' },
        { type: 'line', x1: plMid, y1: 0, x2: plMid, y2: zApex + 6, style: 'axis' },
      ],
    },
    {
      id: 'po-pyr-5',
      title: 'Completamento sul Piano Laterale (PL)',
      instruction: 'Trasferisci la quota del vertice dal PV al PL e unisci gli spigoli inclinati della piramide.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: xMid, y1: zApex, x2: plMid + 6, y2: zApex, style: 'construction' },
        { type: 'line', x1: plLeft, y1: zBase, x2: plRight, y2: zBase, style: 'final' },
        { type: 'line', x1: plLeft, y1: zBase, x2: plMid, y2: zApex, style: 'final' },
        { type: 'line', x1: plRight, y1: zBase, x2: plMid, y2: zApex, style: 'final' },
        { type: 'point', x: plMid, y: zApex, label: "V'''", dx: 4, dy: 3 },
      ],
    },
  ];

  return {
    id: 'po-piramide-quadrata',
    title: 'Proiezione ortogonale: Piramide a base quadrata',
    category: 'proiezioni-ortogonali',
    subtitle: 'Piramide retta appoggiata al PO con ribaltamento degli spigoli inclinati',
    difficulty: 'Base',
    wikiTopic: 'Piramide',
    params: { side, h },
    paramDefs: [
      { key: 'side', label: 'Lato base', unit: 'mm', min: 30, max: 58, step: 4, defaultValue: 48 },
      { key: 'h', label: 'Altezza', unit: 'mm', min: 35, max: 68, step: 5, defaultValue: 60 },
    ],
    viewBox: { width: 230, height: 175 },
    steps,
    source: 'parametric',
  };
}

export function buildOrthogonalHexPrism(radius = 25, h = 56): ConstructionBlueprint {
  const centerPO: Point2D = { x: -45, y: -40 };
  const hexPts = Array.from({ length: 6 }, (_, i) => polar(centerPO, radius, i * 60));
  const zBot = 8;
  const zTop = zBot + h;

  const uniqueXs = [
    hexPts[3].x, // leftmost
    hexPts[2].x, // inner left
    hexPts[1].x, // inner right
    hexPts[0].x, // rightmost
  ];
  const uniqueYs = [
    Math.abs(hexPts[1].y), // top in PO (closest to LT -> min in PL)
    Math.abs(hexPts[0].y), // mid in PO
    Math.abs(hexPts[4].y), // bottom in PO (furthest from LT -> max in PL)
  ];

  const steps: ConstructionStep[] = [
    mongeFrameStep('po-hex-1'),
    {
      id: 'po-hex-2',
      title: 'Costruzione dell\'esagono di base sul PO',
      instruction: `Traccia la circonferenza di raggio R = ${radius} mm sul PO e costruisci l'esagono regolare di base con gli spigoli orizzontali.`,
      tool: 'compass',
      compassHint: { cx: centerPO.x, cy: centerPO.y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'circle', cx: centerPO.x, cy: centerPO.y, r: radius, style: 'construction' },
        ...hexPts.map((p, i) => ({
          type: 'line' as const,
          x1: p.x,
          y1: p.y,
          x2: hexPts[(i + 1) % 6].x,
          y2: hexPts[(i + 1) % 6].y,
          style: 'final' as const,
        })),
      ],
    },
    {
      id: 'po-hex-3',
      title: 'Proiezione delle tre facce visibili sul PV',
      instruction: `Proietta verticalmente i 4 allineamenti di x dal PO al PV: il prisma di altezza H = ${h} mm mostra 3 facce frontali.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: uniqueXs[0], y1: centerPO.y, x2: uniqueXs[0], y2: zTop + 4, style: 'construction' },
        { type: 'line', x1: uniqueXs[1], y1: hexPts[4].y, x2: uniqueXs[1], y2: zTop + 4, style: 'construction' },
        { type: 'line', x1: uniqueXs[2], y1: hexPts[5].y, x2: uniqueXs[2], y2: zTop + 4, style: 'construction' },
        { type: 'line', x1: uniqueXs[3], y1: centerPO.y, x2: uniqueXs[3], y2: zTop + 4, style: 'construction' },
        { type: 'line', x1: uniqueXs[0], y1: zBot, x2: uniqueXs[3], y2: zBot, style: 'final' },
        { type: 'line', x1: uniqueXs[0], y1: zTop, x2: uniqueXs[3], y2: zTop, style: 'final' },
        ...uniqueXs.map((x) => ({
          type: 'line' as const,
          x1: x,
          y1: zBot,
          x2: x,
          y2: zTop,
          style: 'final' as const,
        })),
      ],
    },
    {
      id: 'po-hex-4',
      title: 'Ribaltamento dei vertici verso il PL',
      instruction: 'Proietta le tre quote Y dell\'esagono sull\'asse verticale e ribaltale nel 4° quadrante con il compasso centrato in O.',
      tool: 'compass',
      compassHint: { cx: 0, cy: 0, r: uniqueYs[2], startAngle: 270, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: hexPts[1].x, y1: hexPts[1].y, x2: 0, y2: hexPts[1].y, style: 'construction' },
        { type: 'line', x1: hexPts[0].x, y1: hexPts[0].y, x2: 0, y2: hexPts[0].y, style: 'construction' },
        { type: 'line', x1: hexPts[5].x, y1: hexPts[5].y, x2: 0, y2: hexPts[5].y, style: 'construction' },
        ...uniqueYs.map((r) => ({
          type: 'arc' as const,
          cx: 0,
          cy: 0,
          r,
          startAngle: 270,
          endAngle: 360,
          ccw: true,
          style: 'construction' as const,
        })),
        ...uniqueYs.map((x) => ({
          type: 'line' as const,
          x1: x,
          y1: 0,
          x2: x,
          y2: zTop + 4,
          style: 'construction' as const,
        })),
      ],
    },
    {
      id: 'po-hex-5',
      title: 'Prospetto sul PL (2 facce in vista)',
      instruction: 'Interseca le altezze provenienti dal PV con le proiezioni laterali per completare le 2 facce visibili sul PL.',
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: uniqueXs[3], y1: zBot, x2: uniqueYs[2] + 4, y2: zBot, style: 'construction' },
        { type: 'line', x1: uniqueXs[3], y1: zTop, x2: uniqueYs[2] + 4, y2: zTop, style: 'construction' },
        { type: 'line', x1: uniqueYs[0], y1: zBot, x2: uniqueYs[2], y2: zBot, style: 'final' },
        { type: 'line', x1: uniqueYs[0], y1: zTop, x2: uniqueYs[2], y2: zTop, style: 'final' },
        ...uniqueYs.map((x) => ({
          type: 'line' as const,
          x1: x,
          y1: zBot,
          x2: x,
          y2: zTop,
          style: 'final' as const,
        })),
      ],
    },
  ];

  return {
    id: 'po-prisma-esagonale',
    title: 'Proiezione ortogonale: Prisma esagonale',
    category: 'proiezioni-ortogonali',
    subtitle: 'Costruzione dell\'esagono sul PO con proiezione a 3 facce sul PV e 2 facce sul PL',
    difficulty: 'Intermedio',
    wikiTopic: 'Prisma (geometria)',
    params: { radius, h },
    paramDefs: [
      { key: 'radius', label: 'Raggio base', unit: 'mm', min: 18, max: 30, step: 2, defaultValue: 25 },
      { key: 'h', label: 'Altezza', unit: 'mm', min: 30, max: 62, step: 4, defaultValue: 56 },
    ],
    viewBox: { width: 230, height: 175 },
    steps,
    source: 'parametric',
  };
}

export function buildOrthogonalCylinder(radius = 24, h = 58): ConstructionBlueprint {
  const cPO: Point2D = { x: -45, y: -40 };
  const zBot = 8;
  const zTop = zBot + h;
  const xMin = cPO.x - radius;
  const xMax = cPO.x + radius;
  const plMin = Math.abs(cPO.y) - radius;
  const plMid = Math.abs(cPO.y);
  const plMax = Math.abs(cPO.y) + radius;

  const steps: ConstructionStep[] = [
    mongeFrameStep('po-cyl-1'),
    {
      id: 'po-cyl-2',
      title: 'Circonferenza di base e assi sul PO',
      instruction: `Individua il centro sul PO, traccia gli assi di simmetria tratto-punto e disegna la circonferenza di raggio R = ${radius} mm.`,
      tool: 'compass',
      compassHint: { cx: cPO.x, cy: cPO.y, r: radius, startAngle: 0, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: xMin - 8, y1: cPO.y, x2: xMax + 8, y2: cPO.y, style: 'axis' },
        { type: 'line', x1: cPO.x, y1: cPO.y - radius - 8, x2: cPO.x, y2: cPO.y + radius + 8, style: 'axis' },
        { type: 'circle', cx: cPO.x, cy: cPO.y, r: radius, style: 'final' },
      ],
    },
    {
      id: 'po-cyl-3',
      title: 'Prospetto del cilindro sul PV',
      instruction: `Proietta le generatrici estreme e l'asse centrale sul PV per ottenere il rettangolo di altezza H = ${h} mm.`,
      tool: 'pencil-thick',
      primitives: [
        { type: 'line', x1: xMin, y1: cPO.y, x2: xMin, y2: zTop + 4, style: 'construction' },
        { type: 'line', x1: xMax, y1: cPO.y, x2: xMax, y2: zTop + 4, style: 'construction' },
        { type: 'line', x1: cPO.x, y1: cPO.y + radius, x2: cPO.x, y2: zTop + 8, style: 'axis' },
        { type: 'line', x1: xMin, y1: zBot, x2: xMax, y2: zBot, style: 'final' },
        { type: 'line', x1: xMax, y1: zBot, x2: xMax, y2: zTop, style: 'final' },
        { type: 'line', x1: xMax, y1: zTop, x2: xMin, y2: zTop, style: 'final' },
        { type: 'line', x1: xMin, y1: zTop, x2: xMin, y2: zBot, style: 'final' },
      ],
    },
    {
      id: 'po-cyl-4',
      title: 'Ribaltamento e proiezione sul PL',
      instruction: 'Ribalta con tre archi di compasso i punti estremi e l\'asse centrale verso il PL e chiudi il rettangolo laterale.',
      tool: 'compass',
      compassHint: { cx: 0, cy: 0, r: plMax, startAngle: 270, endAngle: 360, ccw: true },
      primitives: [
        { type: 'line', x1: cPO.x, y1: cPO.y + radius, x2: 0, y2: cPO.y + radius, style: 'construction' },
        { type: 'line', x1: cPO.x, y1: cPO.y, x2: 0, y2: cPO.y, style: 'construction' },
        { type: 'line', x1: cPO.x, y1: cPO.y - radius, x2: 0, y2: cPO.y - radius, style: 'construction' },
        { type: 'arc', cx: 0, cy: 0, r: plMin, startAngle: 270, endAngle: 360, ccw: true, style: 'construction' },
        { type: 'arc', cx: 0, cy: 0, r: plMid, startAngle: 270, endAngle: 360, ccw: true, style: 'construction' },
        { type: 'arc', cx: 0, cy: 0, r: plMax, startAngle: 270, endAngle: 360, ccw: true, style: 'construction' },
        { type: 'line', x1: plMid, y1: 0, x2: plMid, y2: zTop + 8, style: 'axis' },
        { type: 'line', x1: plMin, y1: 0, x2: plMin, y2: zTop + 4, style: 'construction' },
        { type: 'line', x1: plMax, y1: 0, x2: plMax, y2: zTop + 4, style: 'construction' },
        { type: 'line', x1: xMax, y1: zBot, x2: plMax + 4, y2: zBot, style: 'construction' },
        { type: 'line', x1: xMax, y1: zTop, x2: plMax + 4, y2: zTop, style: 'construction' },
        { type: 'line', x1: plMin, y1: zBot, x2: plMax, y2: zBot, style: 'final' },
        { type: 'line', x1: plMax, y1: zBot, x2: plMax, y2: zTop, style: 'final' },
        { type: 'line', x1: plMax, y1: zTop, x2: plMin, y2: zTop, style: 'final' },
        { type: 'line', x1: plMin, y1: zTop, x2: plMin, y2: zBot, style: 'final' },
      ],
    },
  ];

  return {
    id: 'po-cilindro',
    title: 'Proiezione ortogonale: Cilindro retto',
    category: 'proiezioni-ortogonali',
    subtitle: 'Solido di rotazione con assi di simmetria tratto-punto sui tre piani di Monge',
    difficulty: 'Intermedio',
    wikiTopic: 'Cilindro (geometria)',
    params: { radius, h },
    paramDefs: [
      { key: 'radius', label: 'Raggio base', unit: 'mm', min: 16, max: 30, step: 2, defaultValue: 24 },
      { key: 'h', label: 'Altezza', unit: 'mm', min: 30, max: 62, step: 4, defaultValue: 58 },
    ],
    viewBox: { width: 230, height: 175 },
    steps,
    source: 'parametric',
  };
}
