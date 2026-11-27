import { degToRad, polar } from '../math.ts';
import type { ConstructionBlueprint, ConstructionStep, Point2D, Primitive } from '../types.ts';

export type AxonMode = 'isometrica' | 'cavaliera' | 'monometrica';

export function projectAxonometric(
  x: number,
  y: number,
  z: number,
  mode: AxonMode,
  origin: Point2D = { x: 0, y: -42 }
): Point2D {
  if (mode === 'isometrica') {
    // X goes down-left or right-up? Standard Italian school convention:
    // X axis goes left-up at 30° above horizontal (150°), Y axis goes right-up at 30° (30°), Z goes up (90°)
    const ax = degToRad(150);
    const ay = degToRad(30);
    return {
      x: origin.x + x * Math.cos(ax) + y * Math.cos(ay),
      y: origin.y + x * Math.sin(ax) + y * Math.sin(ay) + z,
    };
  }
  if (mode === 'cavaliera') {
    // X horizontal right (0°), Z vertical (90°), Y at 45° with 0.5 foreshortening
    const ay = degToRad(45);
    const ky = 0.5;
    return {
      x: origin.x + x + y * ky * Math.cos(ay),
      y: origin.y + y * ky * Math.sin(ay) + z,
    };
  }
  // monometrica: X at 150° (30° from horizontal left), Y at 60° (60° from horizontal right), 90° between X and Y!
  const ax = degToRad(150);
  const ay = degToRad(60);
  return {
    x: origin.x + x * Math.cos(ax) + y * Math.cos(ay),
    y: origin.y + x * Math.sin(ax) + y * Math.sin(ay) + z,
  };
}

function buildAxesStep(mode: AxonMode, origin: Point2D, id: string): ConstructionStep {
  if (mode === 'isometrica') {
    const xEnd = polar(origin, 82, 150);
    const yEnd = polar(origin, 82, 30);
    const zEnd = { x: origin.x, y: origin.y + 104 };
    return {
      id,
      title: 'Assi isometrici (30° / 30° / 90°)',
      instruction: 'Traccia la linea orizzontale di riferimento, l\'asse verticale Z e con la squadretta 30°/60° i due assi continui X e Y inclinati di 30°.',
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: origin.x - 78, y1: origin.y, x2: origin.x + 78, y2: origin.y, style: 'construction' },
        { type: 'line', x1: origin.x, y1: origin.y, x2: xEnd.x, y2: xEnd.y, style: 'coord-axis', arrowEnd: true },
        { type: 'line', x1: origin.x, y1: origin.y, x2: yEnd.x, y2: yEnd.y, style: 'coord-axis', arrowEnd: true },
        { type: 'line', x1: origin.x, y1: origin.y, x2: zEnd.x, y2: zEnd.y, style: 'coord-axis', arrowEnd: true },
        { type: 'arc', cx: origin.x, cy: origin.y, r: 18, startAngle: 0, endAngle: 30, ccw: true, style: 'construction' },
        { type: 'arc', cx: origin.x, cy: origin.y, r: 18, startAngle: 150, endAngle: 180, ccw: true, style: 'construction' },
        { type: 'label', x: origin.x + 23, y: origin.y + 5, text: '30°', align: 'left', variant: 'dim' },
        { type: 'label', x: origin.x - 23, y: origin.y + 5, text: '30°', align: 'right', variant: 'dim' },
        { type: 'label', x: xEnd.x - 5, y: xEnd.y + 3, text: 'X', align: 'right', variant: 'axis' },
        { type: 'label', x: yEnd.x + 5, y: yEnd.y + 3, text: 'Y', align: 'left', variant: 'axis' },
        { type: 'label', x: zEnd.x, y: zEnd.y + 7, text: 'Z', align: 'center', variant: 'axis' },
        { type: 'point', x: origin.x, y: origin.y, label: 'O', dx: 0, dy: -6 },
      ],
    };
  }
  if (mode === 'cavaliera') {
    const xEnd = { x: origin.x + 92, y: origin.y };
    const yEnd = polar(origin, 96, 45);
    const zEnd = { x: origin.x, y: origin.y + 92 };
    return {
      id,
      title: 'Assi cavalieri (0° / 45° / 90°, rid. Y = 0,5)',
      instruction: 'Traccia gli assi ortogonali continui X (0°) e Z (90°), poi inclina l\'asse Y di 45° ricordando di dimezzare le misure su Y.',
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: origin.x - 18, y1: origin.y, x2: origin.x, y2: origin.y, style: 'construction' },
        { type: 'line', x1: origin.x, y1: origin.y, x2: xEnd.x, y2: origin.y, style: 'coord-axis', arrowEnd: true },
        { type: 'line', x1: origin.x, y1: origin.y, x2: yEnd.x, y2: yEnd.y, style: 'coord-axis', arrowEnd: true },
        { type: 'line', x1: origin.x, y1: origin.y, x2: zEnd.x, y2: zEnd.y, style: 'coord-axis', arrowEnd: true },
        { type: 'arc', cx: origin.x, cy: origin.y, r: 20, startAngle: 0, endAngle: 45, ccw: true, style: 'construction' },
        { type: 'label', x: origin.x + 24, y: origin.y + 7, text: '45°', align: 'left', variant: 'dim' },
        { type: 'label', x: xEnd.x + 5, y: xEnd.y, text: 'X (1:1)', align: 'left', variant: 'axis' },
        { type: 'label', x: yEnd.x + 5, y: yEnd.y + 3, text: 'Y (1:2)', align: 'left', variant: 'axis' },
        { type: 'label', x: zEnd.x, y: zEnd.y + 7, text: 'Z (1:1)', align: 'center', variant: 'axis' },
        { type: 'point', x: origin.x, y: origin.y, label: 'O', dx: -4, dy: -5 },
      ],
    };
  }
  // monometrica
  const xEnd = polar(origin, 80, 150);
  const yEnd = polar(origin, 88, 60);
  const zEnd = { x: origin.x, y: origin.y + 114 };
  return {
    id,
    title: 'Assi monometrici (30° / 60° / 90°)',
    instruction: 'Traccia la linea orizzontale, l\'asse Z verticale e gli assi continui X a 30° a sinistra e Y a 60° a destra (tra X e Y l\'angolo è 90°).',
    tool: 'set-square',
    primitives: [
      { type: 'line', x1: origin.x - 78, y1: origin.y, x2: origin.x + 78, y2: origin.y, style: 'construction' },
      { type: 'line', x1: origin.x, y1: origin.y, x2: xEnd.x, y2: xEnd.y, style: 'coord-axis', arrowEnd: true },
      { type: 'line', x1: origin.x, y1: origin.y, x2: yEnd.x, y2: yEnd.y, style: 'coord-axis', arrowEnd: true },
      { type: 'line', x1: origin.x, y1: origin.y, x2: zEnd.x, y2: zEnd.y, style: 'coord-axis', arrowEnd: true },
      { type: 'arc', cx: origin.x, cy: origin.y, r: 18, startAngle: 0, endAngle: 60, ccw: true, style: 'construction' },
      { type: 'arc', cx: origin.x, cy: origin.y, r: 18, startAngle: 150, endAngle: 180, ccw: true, style: 'construction' },
      { type: 'label', x: origin.x + 22, y: origin.y + 8, text: '60°', align: 'left', variant: 'dim' },
      { type: 'label', x: origin.x - 22, y: origin.y + 5, text: '30°', align: 'right', variant: 'dim' },
      { type: 'label', x: xEnd.x - 5, y: xEnd.y + 3, text: 'X', align: 'right', variant: 'axis' },
      { type: 'label', x: yEnd.x + 5, y: yEnd.y + 3, text: 'Y', align: 'left', variant: 'axis' },
      { type: 'label', x: zEnd.x - 6, y: zEnd.y + 5, text: 'Z', align: 'right', variant: 'axis' },
      { type: 'point', x: origin.x, y: origin.y, label: 'O', dx: 0, dy: -6 },
    ],
  };
}

export function buildAxonometricCuboid(
  mode: AxonMode,
  w = 45,
  d = 45,
  h = 45
): ConstructionBlueprint {
  const origin: Point2D =
    mode === 'cavaliera'
      ? { x: -35, y: -44 }
      : mode === 'monometrica'
      ? { x: 0, y: -50 }
      : { x: 0, y: -44 };

  const p = (x: number, y: number, z: number) => projectAxonometric(x, y, z, mode, origin);

  const B0 = p(0, 0, 0);
  const Bx = p(w, 0, 0);
  const By = p(0, d, 0);
  const Bxy = p(w, d, 0);

  const T0 = p(0, 0, h);
  const Tx = p(w, 0, h);
  const Ty = p(0, d, h);
  const Txy = p(w, d, h);

  // Determine which base edges are hidden vs visible in each mode
  // In isometric & monometric (origin is front-bottom corner (0,0,0), X goes back-left, Y goes back-right):
  //   Front edges meeting at (0,0,0) -> B0-Bx, B0-By, B0-T0 are VISIBLE!
  //   Back corner is (w,d,0) = Bxy! So edges meeting at Bxy (Bx-Bxy, By-Bxy, Bxy-Txy) are HIDDEN!
  // Wait: let's verify! In iso (ax=150°, ay=30°), B0 is lowest y, Bx is left, By is right, Bxy is highest y (behind the solid)!
  // Yes!! B0 is the front-most bottom vertex, Bxy is the rear-most bottom vertex!
  // What about Cavaliera (ax=0°, ay=45°)?
  //   Front face is y=0: (0,0,0)-(w,0,0)-(w,0,h)-(0,0,h) -> VISIBLE!
  //   Back-left bottom corner is (0,d,0)=By -> edges meeting at By (B0-By, By-Bxy, By-Ty) are HIDDEN!
  const hiddenLines: Primitive[] =
    mode === 'cavaliera'
      ? [
          { type: 'line', x1: B0.x, y1: B0.y, x2: By.x, y2: By.y, style: 'hidden' },
          { type: 'line', x1: By.x, y1: By.y, x2: Bxy.x, y2: Bxy.y, style: 'hidden' },
          { type: 'line', x1: By.x, y1: By.y, x2: Ty.x, y2: Ty.y, style: 'hidden' },
        ]
      : [
          { type: 'line', x1: Bx.x, y1: Bx.y, x2: Bxy.x, y2: Bxy.y, style: 'hidden' },
          { type: 'line', x1: By.x, y1: By.y, x2: Bxy.x, y2: Bxy.y, style: 'hidden' },
          { type: 'line', x1: Bxy.x, y1: Bxy.y, x2: Txy.x, y2: Txy.y, style: 'hidden' },
        ];

  const visibleLines: Primitive[] =
    mode === 'cavaliera'
      ? [
          { type: 'line', x1: B0.x, y1: B0.y, x2: Bx.x, y2: Bx.y, style: 'final' },
          { type: 'line', x1: Bx.x, y1: Bx.y, x2: Bxy.x, y2: Bxy.y, style: 'final' },
          { type: 'line', x1: B0.x, y1: B0.y, x2: T0.x, y2: T0.y, style: 'final' },
          { type: 'line', x1: Bx.x, y1: Bx.y, x2: Tx.x, y2: Tx.y, style: 'final' },
          { type: 'line', x1: Bxy.x, y1: Bxy.y, x2: Txy.x, y2: Txy.y, style: 'final' },
          { type: 'line', x1: T0.x, y1: T0.y, x2: Tx.x, y2: Tx.y, style: 'final' },
          { type: 'line', x1: Tx.x, y1: Tx.y, x2: Txy.x, y2: Txy.y, style: 'final' },
          { type: 'line', x1: Txy.x, y1: Txy.y, x2: Ty.x, y2: Ty.y, style: 'final' },
          { type: 'line', x1: Ty.x, y1: Ty.y, x2: T0.x, y2: T0.y, style: 'final' },
        ]
      : [
          { type: 'line', x1: B0.x, y1: B0.y, x2: Bx.x, y2: Bx.y, style: 'final' },
          { type: 'line', x1: B0.x, y1: B0.y, x2: By.x, y2: By.y, style: 'final' },
          { type: 'line', x1: B0.x, y1: B0.y, x2: T0.x, y2: T0.y, style: 'final' },
          { type: 'line', x1: Bx.x, y1: Bx.y, x2: Tx.x, y2: Tx.y, style: 'final' },
          { type: 'line', x1: By.x, y1: By.y, x2: Ty.x, y2: Ty.y, style: 'final' },
          { type: 'line', x1: T0.x, y1: T0.y, x2: Tx.x, y2: Tx.y, style: 'final' },
          { type: 'line', x1: Tx.x, y1: Tx.y, x2: Txy.x, y2: Txy.y, style: 'final' },
          { type: 'line', x1: Txy.x, y1: Txy.y, x2: Ty.x, y2: Ty.y, style: 'final' },
          { type: 'line', x1: Ty.x, y1: Ty.y, x2: T0.x, y2: T0.y, style: 'final' },
        ];

  const steps: ConstructionStep[] = [
    buildAxesStep(mode, origin, `ax-${mode}-cub-1`),
    {
      id: `ax-${mode}-cub-2`,
      title: 'Costruzione della base inferiore sul piano XY',
      instruction:
        mode === 'cavaliera'
          ? `Riporta X = ${w} mm sull'asse X e Y = ${d / 2} mm (metà di ${d} mm) sull'asse Y a 45°, quindi chiudi il parallelogramma di base.`
          : `Riporta X = ${w} mm sull'asse X e Y = ${d} mm sull'asse Y, quindi traccia le parallele agli assi per chiudere la base.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: B0.x, y1: B0.y, x2: Bx.x, y2: Bx.y, style: 'construction' },
        { type: 'line', x1: B0.x, y1: B0.y, x2: By.x, y2: By.y, style: 'construction' },
        { type: 'line', x1: Bx.x, y1: Bx.y, x2: Bxy.x, y2: Bxy.y, style: 'construction' },
        { type: 'line', x1: By.x, y1: By.y, x2: Bxy.x, y2: Bxy.y, style: 'construction' },
        { type: 'point', x: Bx.x, y: Bx.y, label: 'A', dx: -4, dy: -4 },
        { type: 'point', x: By.x, y: By.y, label: 'B', dx: 4, dy: -4 },
        { type: 'point', x: Bxy.x, y: Bxy.y, label: 'C', dx: 0, dy: 4 },
      ],
    },
    {
      id: `ax-${mode}-cub-3`,
      title: 'Altezza verticale Z e faccia superiore',
      instruction: `Alza dai 4 vertici della base le linee verticali parallele a Z alte H = ${h} mm e collega i vertici superiori.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: B0.x, y1: B0.y, x2: T0.x, y2: T0.y, style: 'construction' },
        { type: 'line', x1: Bx.x, y1: Bx.y, x2: Tx.x, y2: Tx.y, style: 'construction' },
        { type: 'line', x1: By.x, y1: By.y, x2: Ty.x, y2: Ty.y, style: 'construction' },
        { type: 'line', x1: Bxy.x, y1: Bxy.y, x2: Txy.x, y2: Txy.y, style: 'construction' },
        { type: 'line', x1: T0.x, y1: T0.y, x2: Tx.x, y2: Tx.y, style: 'construction' },
        { type: 'line', x1: Tx.x, y1: Tx.y, x2: Txy.x, y2: Txy.y, style: 'construction' },
        { type: 'line', x1: Txy.x, y1: Txy.y, x2: Ty.x, y2: Ty.y, style: 'construction' },
        { type: 'line', x1: Ty.x, y1: Ty.y, x2: T0.x, y2: T0.y, style: 'construction' },
      ],
    },
    {
      id: `ax-${mode}-cub-4`,
      title: 'Spigoli in vista e spigoli nascosti tratteggiati',
      instruction: 'Ripassa con linea continua grossa gli spigoli visibili e rappresenta a tratteggio i tre spigoli posteriori nascosti.',
      tool: 'pencil-thick',
      primitives: [...hiddenLines, ...visibleLines],
    },
  ];

  const titles: Record<AxonMode, string> = {
    isometrica: 'Assonometria Isometrica: Parallelepipedo / Cubo',
    cavaliera: 'Assonometria Cavaliera: Parallelepipedo / Cubo',
    monometrica: 'Assonometria Monometrica: Parallelepipedo / Cubo',
  };
  const subtitles: Record<AxonMode, string> = {
    isometrica: 'Assi X e Y inclinati a 30° con rapporto 1:1:1 e distinzione spigoli nascosti',
    cavaliera: 'Piano frontale XZ in vera grandezza e profondità su Y a 45° dimezzata (1:2)',
    monometrica: 'Base XY in vera grandezza (30° + 60° = 90°) e altezze verticali su Z',
  };

  return {
    id: `ax-${mode}-parallelepipedo`,
    title: titles[mode],
    category: 'assonometrie',
    subtitle: subtitles[mode],
    difficulty: 'Base',
    wikiTopic:
      mode === 'isometrica'
        ? 'Assonometria isometrica'
        : mode === 'cavaliera'
        ? 'Assonometria cavaliera'
        : 'Assonometria',
    params: { w, d, h },
    paramDefs: [
      { key: 'w', label: 'Larghezza X', unit: 'mm', min: 25, max: 60, step: 5, defaultValue: w },
      { key: 'd', label: 'Profondità Y', unit: 'mm', min: 25, max: 60, step: 5, defaultValue: d },
      { key: 'h', label: 'Altezza Z', unit: 'mm', min: 25, max: 65, step: 5, defaultValue: h },
    ],
    viewBox: { width: 210, height: 185, offsetY: 6 },
    steps,
    source: 'parametric',
  };
}

export function buildAxonometricLBlock(mode: AxonMode, w = 52, d = 40, h = 50): ConstructionBlueprint {
  const origin: Point2D = mode === 'cavaliera' ? { x: -35, y: -44 } : { x: 0, y: -48 };
  const p = (x: number, y: number, z: number) => projectAxonometric(x, y, z, mode, origin);

  const wStep = w * 0.52;
  const hStep = h * 0.45;

  // L-shaped profile along X-Z extruded along Y
  const F0 = p(0, 0, 0);
  const F1 = p(w, 0, 0);
  const F2 = p(w, 0, hStep);
  const F3 = p(wStep, 0, hStep);
  const F4 = p(wStep, 0, h);
  const F5 = p(0, 0, h);

  const B0 = p(0, d, 0);
  const B1 = p(w, d, 0);
  const B2 = p(w, d, hStep);
  const B3 = p(wStep, d, hStep);
  const B4 = p(wStep, d, h);
  const B5 = p(0, d, h);

  const hidden: Primitive[] =
    mode === 'cavaliera'
      ? [
          { type: 'line', x1: F0.x, y1: F0.y, x2: B0.x, y2: B0.y, style: 'hidden' },
          { type: 'line', x1: B0.x, y1: B0.y, x2: B1.x, y2: B1.y, style: 'hidden' },
          { type: 'line', x1: B0.x, y1: B0.y, x2: B5.x, y2: B5.y, style: 'hidden' },
        ]
      : [
          { type: 'line', x1: F1.x, y1: F1.y, x2: B1.x, y2: B1.y, style: 'hidden' },
          { type: 'line', x1: B0.x, y1: B0.y, x2: B1.x, y2: B1.y, style: 'hidden' },
          { type: 'line', x1: B1.x, y1: B1.y, x2: B2.x, y2: B2.y, style: 'hidden' },
        ];

  const visible: Primitive[] = [
    // Front L face
    { type: 'line', x1: F0.x, y1: F0.y, x2: F1.x, y2: F1.y, style: 'final' },
    { type: 'line', x1: F1.x, y1: F1.y, x2: F2.x, y2: F2.y, style: 'final' },
    { type: 'line', x1: F2.x, y1: F2.y, x2: F3.x, y2: F3.y, style: 'final' },
    { type: 'line', x1: F3.x, y1: F3.y, x2: F4.x, y2: F4.y, style: 'final' },
    { type: 'line', x1: F4.x, y1: F4.y, x2: F5.x, y2: F5.y, style: 'final' },
    { type: 'line', x1: F5.x, y1: F5.y, x2: F0.x, y2: F0.y, style: 'final' },
    // Depth connectors visible
    { type: 'line', x1: F2.x, y1: F2.y, x2: B2.x, y2: B2.y, style: 'final' },
    { type: 'line', x1: F3.x, y1: F3.y, x2: B3.x, y2: B3.y, style: 'final' },
    { type: 'line', x1: F4.x, y1: F4.y, x2: B4.x, y2: B4.y, style: 'final' },
    { type: 'line', x1: F5.x, y1: F5.y, x2: B5.x, y2: B5.y, style: 'final' },
    // Top & side back outline
    { type: 'line', x1: B5.x, y1: B5.y, x2: B4.x, y2: B4.y, style: 'final' },
    { type: 'line', x1: B4.x, y1: B4.y, x2: B3.x, y2: B3.y, style: 'final' },
    { type: 'line', x1: B3.x, y1: B3.y, x2: B2.x, y2: B2.y, style: 'final' },
    ...(mode === 'cavaliera'
      ? [
          { type: 'line' as const, x1: F1.x, y1: F1.y, x2: B1.x, y2: B1.y, style: 'final' as const },
          { type: 'line' as const, x1: B1.x, y1: B1.y, x2: B2.x, y2: B2.y, style: 'final' as const },
        ]
      : [
          { type: 'line' as const, x1: F0.x, y1: F0.y, x2: B0.x, y2: B0.y, style: 'final' as const },
          { type: 'line' as const, x1: B0.x, y1: B0.y, x2: B5.x, y2: B5.y, style: 'final' as const },
        ]),
  ];

  const steps: ConstructionStep[] = [
    buildAxesStep(mode, origin, `ax-${mode}-l-1`),
    {
      id: `ax-${mode}-l-2`,
      title: 'Gabbia prismatica di inviluppo',
      instruction: `Costruisci il parallelepipedo di inviluppo (${w} × ${d} × ${h} mm) con linee sottili per inquadrare il solido a L.`,
      tool: 'pencil-thin',
      primitives: [
        { type: 'line', x1: F0.x, y1: F0.y, x2: F1.x, y2: F1.y, style: 'construction' },
        { type: 'line', x1: F0.x, y1: F0.y, x2: B0.x, y2: B0.y, style: 'construction' },
        { type: 'line', x1: F1.x, y1: F1.y, x2: B1.x, y2: B1.y, style: 'construction' },
        { type: 'line', x1: B0.x, y1: B0.y, x2: B1.x, y2: B1.y, style: 'construction' },
        { type: 'line', x1: F0.x, y1: F0.y, x2: F5.x, y2: F5.y, style: 'construction' },
        { type: 'line', x1: F5.x, y1: F5.y, x2: B5.x, y2: B5.y, style: 'construction' },
        { type: 'line', x1: B0.x, y1: B0.y, x2: B5.x, y2: B5.y, style: 'construction' },
      ],
    },
    {
      id: `ax-${mode}-l-3`,
      title: 'Intaglio del gradino (quote intermedie)',
      instruction: 'Individua la soglia orizzontale e il gradino a metà altezza sulle due facce parallele al piano XZ.',
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: F2.x, y1: F2.y, x2: F3.x, y2: F3.y, style: 'construction' },
        { type: 'line', x1: F3.x, y1: F3.y, x2: F4.x, y2: F4.y, style: 'construction' },
        { type: 'line', x1: B2.x, y1: B2.y, x2: B3.x, y2: B3.y, style: 'construction' },
        { type: 'line', x1: B3.x, y1: B3.y, x2: B4.x, y2: B4.y, style: 'construction' },
        { type: 'line', x1: F2.x, y1: F2.y, x2: B2.x, y2: B2.y, style: 'construction' },
        { type: 'line', x1: F3.x, y1: F3.y, x2: B3.x, y2: B3.y, style: 'construction' },
      ],
    },
    {
      id: `ax-${mode}-l-4`,
      title: 'Ripasso finale e spigoli nascosti',
      instruction: 'Marca con tratto grosso tutti gli spigoli in vista del solido a L e tratteggia gli spigoli interni nascosti.',
      tool: 'pencil-thick',
      primitives: [...hidden, ...visible],
    },
  ];

  const modeLabel = mode === 'isometrica' ? 'Isometrica' : mode === 'cavaliera' ? 'Cavaliera' : 'Monometrica';
  return {
    id: `ax-${mode}-solido-l`,
    title: `Assonometria ${modeLabel}: Solido a gradino (L)`,
    category: 'assonometrie',
    subtitle: `Costruzione per sottrazione dalla gabbia prismatica in assonometria ${mode}`,
    difficulty: 'Intermedio',
    wikiTopic: 'Assonometria',
    params: { w, d, h },
    paramDefs: [
      { key: 'w', label: 'Lunghezza X', unit: 'mm', min: 36, max: 64, step: 4, defaultValue: w },
      { key: 'd', label: 'Profondità Y', unit: 'mm', min: 28, max: 52, step: 4, defaultValue: d },
      { key: 'h', label: 'Altezza Z', unit: 'mm', min: 36, max: 60, step: 4, defaultValue: h },
    ],
    viewBox: { width: 210, height: 185, offsetY: 6 },
    steps,
    source: 'parametric',
  };
}

export function buildAxonometricPyramid(mode: AxonMode, side = 48, h = 60): ConstructionBlueprint {
  const origin: Point2D = mode === 'cavaliera' ? { x: -32, y: -44 } : { x: 0, y: -46 };
  const p = (x: number, y: number, z: number) => projectAxonometric(x, y, z, mode, origin);

  const B0 = p(0, 0, 0);
  const Bx = p(side, 0, 0);
  const By = p(0, side, 0);
  const Bxy = p(side, side, 0);
  const C = p(side / 2, side / 2, 0);
  const V = p(side / 2, side / 2, h);

  const hidden: Primitive[] =
    mode === 'cavaliera'
      ? [
          { type: 'line', x1: B0.x, y1: B0.y, x2: By.x, y2: By.y, style: 'hidden' },
          { type: 'line', x1: By.x, y1: By.y, x2: Bxy.x, y2: Bxy.y, style: 'hidden' },
          { type: 'line', x1: By.x, y1: By.y, x2: V.x, y2: V.y, style: 'hidden' },
        ]
      : [
          { type: 'line', x1: Bx.x, y1: Bx.y, x2: Bxy.x, y2: Bxy.y, style: 'hidden' },
          { type: 'line', x1: By.x, y1: By.y, x2: Bxy.x, y2: Bxy.y, style: 'hidden' },
          { type: 'line', x1: Bxy.x, y1: Bxy.y, x2: V.x, y2: V.y, style: 'hidden' },
        ];

  const visible: Primitive[] =
    mode === 'cavaliera'
      ? [
          { type: 'line', x1: B0.x, y1: B0.y, x2: Bx.x, y2: Bx.y, style: 'final' },
          { type: 'line', x1: Bx.x, y1: Bx.y, x2: Bxy.x, y2: Bxy.y, style: 'final' },
          { type: 'line', x1: B0.x, y1: B0.y, x2: V.x, y2: V.y, style: 'final' },
          { type: 'line', x1: Bx.x, y1: Bx.y, x2: V.x, y2: V.y, style: 'final' },
          { type: 'line', x1: Bxy.x, y1: Bxy.y, x2: V.x, y2: V.y, style: 'final' },
        ]
      : [
          { type: 'line', x1: B0.x, y1: B0.y, x2: Bx.x, y2: Bx.y, style: 'final' },
          { type: 'line', x1: B0.x, y1: B0.y, x2: By.x, y2: By.y, style: 'final' },
          { type: 'line', x1: B0.x, y1: B0.y, x2: V.x, y2: V.y, style: 'final' },
          { type: 'line', x1: Bx.x, y1: Bx.y, x2: V.x, y2: V.y, style: 'final' },
          { type: 'line', x1: By.x, y1: By.y, x2: V.x, y2: V.y, style: 'final' },
        ];

  const modeLabel = mode === 'isometrica' ? 'Isometrica' : mode === 'cavaliera' ? 'Cavaliera' : 'Monometrica';
  const steps: ConstructionStep[] = [
    buildAxesStep(mode, origin, `ax-${mode}-pyr-1`),
    {
      id: `ax-${mode}-pyr-2`,
      title: 'Base quadrata e diagonali nel piano XY',
      instruction: `Costruisci il quadrato di base di lato ${side} mm sugli assi X e Y e traccia le diagonali per trovare il centro C.`,
      tool: 'set-square',
      primitives: [
        { type: 'line', x1: B0.x, y1: B0.y, x2: Bx.x, y2: Bx.y, style: 'construction' },
        { type: 'line', x1: B0.x, y1: B0.y, x2: By.x, y2: By.y, style: 'construction' },
        { type: 'line', x1: Bx.x, y1: Bx.y, x2: Bxy.x, y2: Bxy.y, style: 'construction' },
        { type: 'line', x1: By.x, y1: By.y, x2: Bxy.x, y2: Bxy.y, style: 'construction' },
        { type: 'line', x1: B0.x, y1: B0.y, x2: Bxy.x, y2: Bxy.y, style: 'construction' },
        { type: 'line', x1: Bx.x, y1: Bx.y, x2: By.x, y2: By.y, style: 'construction' },
        { type: 'point', x: C.x, y: C.y, label: 'C', dx: 4, dy: -4 },
      ],
    },
    {
      id: `ax-${mode}-pyr-3`,
      title: 'Altezza dal centro C fino al vertice V',
      instruction: `Alza da C la verticale parallela a Z di altezza H = ${h} mm per individuare il vertice V della piramide.`,
      tool: 'ruler',
      primitives: [
        { type: 'line', x1: C.x, y1: C.y, x2: V.x, y2: V.y, style: 'axis' },
        { type: 'point', x: V.x, y: V.y, label: 'V', dx: 4, dy: 3 },
      ],
    },
    {
      id: `ax-${mode}-pyr-4`,
      title: 'Spigoli inclinati in vista e nascosti',
      instruction: 'Collega V ai quattro vertici della base distinguendo gli spigoli in vista (tratto grosso) da quelli nascosti (tratteggiati).',
      tool: 'pencil-thick',
      primitives: [...hidden, ...visible],
    },
  ];

  return {
    id: `ax-${mode}-piramide`,
    title: `Assonometria ${modeLabel}: Piramide quadrata`,
    category: 'assonometrie',
    subtitle: 'Individuazione del vertice tramite le diagonali di base e asse verticale',
    difficulty: 'Base',
    wikiTopic: 'Piramide',
    params: { side, h },
    paramDefs: [
      { key: 'side', label: 'Lato base', unit: 'mm', min: 30, max: 60, step: 4, defaultValue: side },
      { key: 'h', label: 'Altezza', unit: 'mm', min: 35, max: 72, step: 5, defaultValue: h },
    ],
    viewBox: { width: 210, height: 185, offsetY: 6 },
    steps,
    source: 'parametric',
  };
}

export function buildAxonometricHexPrism(mode: 'isometrica' | 'monometrica', radius = 26, h = 54): ConstructionBlueprint {
  const origin: Point2D = { x: 0, y: -46 };
  const p = (x: number, y: number, z: number) => projectAxonometric(x, y, z, mode, origin);

  const wBox = 2 * radius;
  const dBox = Math.sqrt(3) * radius;
  // Hexagon inscribed in [0..wBox] x [0..dBox]
  const hex2D: Array<[number, number]> = [
    [0, dBox / 2],
    [radius / 2, 0],
    [1.5 * radius, 0],
    [wBox, dBox / 2],
    [1.5 * radius, dBox],
    [radius / 2, dBox],
  ];

  const basePts = hex2D.map(([x, y]) => p(x, y, 0));
  const topPts = hex2D.map(([x, y]) => p(x, y, h));
  const boxB = [p(0, 0, 0), p(wBox, 0, 0), p(wBox, dBox, 0), p(0, dBox, 0)];

  // Hidden edges at back: vertices 3,4,5 are further back along Y=dBox
  // Specifically base edges 2-3, 3-4, 4-5, 5-0? Wait: check Y coordinates of projected basePts!
  // Point 0=(0, d/2) -> front-left; Point 1=(r/2,0) -> frontmost; Point 2=(1.5r,0) -> front-right;
  // Point 3=(2r, d/2) -> back-left/right; Point 4=(1.5r, d) -> backmost; Point 5=(r/2, d) -> back-right!
  // Wait: let's sort basePts by projected screen Y to know which are hidden!
  // Even simpler: in convex prism seen from front (low y on screen), edges connected to the highest-y base vertex (index 4 and 3) are hidden!
  // Let's check exact y: p(x,y,0).y = origin.y + 0.5*x + 0.5*y (isometrica) or origin.y + 0.5*x + 0.866*y (monometrica).
  // Max x+y is at point 3 (2r + 0.866r = 2.866r) and point 4 (1.5r + 1.732r = 3.232r)!
  // Min x+y is at point 1 (0.5r) and point 0 (0.866r)!
  // So visible front base edges are: 0-1, 1-2, 2-3? Let's check: the silhouette leftmost/rightmost vertices are min-x and max-x!
  const minXIdx = basePts.reduce((best, pt, idx) => (pt.x < basePts[best].x ? idx : best), 0);
  const maxXIdx = basePts.reduce((best, pt, idx) => (pt.x > basePts[best].x ? idx : best), 0);
  // Let's compute hidden vertices accurately: any base vertex that is strictly above the lower-hull silhouette is hidden!
  // On a convex hexagon, traversing from minXIdx to maxXIdx along the LOWER y side gives visible front base edges; the upper side gives hidden back base edges!
  const visibleBasePairs: Array<[number, number]> = [];
  const hiddenBasePairs: Array<[number, number]> = [];
  const hiddenVerts = new Set<number>();

  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    const midY = (basePts[i].y + basePts[j].y) / 2;
    const midX = (basePts[i].x + basePts[j].x) / 2;
    // Compare midY to center y at same x
    const center = p(radius, dBox / 2, 0);
    if (midY <= center.y + 1e-3 && (i !== maxXIdx || j !== minXIdx)) {
      visibleBasePairs.push([i, j]);
    } else {
      hiddenBasePairs.push([i, j]);
    }
    void midX;
  }

  for (let i = 0; i < 6; i++) {
    const isConnectedVisible = visibleBasePairs.some(([a, b]) => a === i || b === i);
    if (!isConnectedVisible) hiddenVerts.add(i);
  }

  const steps: ConstructionStep[] = [
    buildAxesStep(mode, origin, `ax-${mode}-hex-1`),
    {
      id: `ax-${mode}-hex-2`,
      title: 'Rettangolo circoscritto e base esagonale',
      instruction: `Costruisci il rettangolo ausiliario (${Math.round(wBox)} × ${Math.round(dBox)} mm) sul piano XY e riporta i 6 vertici dell'esagono sui suoi lati.`,
      tool: 'set-square',
      primitives: [
        ...boxB.map((pt, i) => ({
          type: 'line' as const,
          x1: pt.x,
          y1: pt.y,
          x2: boxB[(i + 1) % 4].x,
          y2: boxB[(i + 1) % 4].y,
          style: 'construction' as const,
        })),
        ...basePts.map((pt, i) => ({
          type: 'line' as const,
          x1: pt.x,
          y1: pt.y,
          x2: basePts[(i + 1) % 6].x,
          y2: basePts[(i + 1) % 6].y,
          style: 'construction' as const,
        })),
        ...basePts.map((pt, i) => ({
          type: 'point' as const,
          x: pt.x,
          y: pt.y,
          label: `${i + 1}`,
          dx: 3,
          dy: -4,
        })),
      ],
    },
    {
      id: `ax-${mode}-hex-3`,
      title: `Estrusione verticale H = ${h} mm`,
      instruction: `Alza da ciascuno dei 6 vertici le linee verticali parallele a Z lunghe ${h} mm e collega i vertici della base superiore.`,
      tool: 'ruler',
      primitives: [
        ...basePts.map((pt, i) => ({
          type: 'line' as const,
          x1: pt.x,
          y1: pt.y,
          x2: topPts[i].x,
          y2: topPts[i].y,
          style: 'construction' as const,
        })),
        ...topPts.map((pt, i) => ({
          type: 'line' as const,
          x1: pt.x,
          y1: pt.y,
          x2: topPts[(i + 1) % 6].x,
          y2: topPts[(i + 1) % 6].y,
          style: 'final' as const,
        })),
      ],
    },
    {
      id: `ax-${mode}-hex-4`,
      title: 'Spigoli visibili e spigoli nascosti',
      instruction: 'Ripassa gli spigoli visibili con linea continua grossa e tratteggia gli spigoli posteriori nascosti.',
      tool: 'pencil-thick',
      primitives: [
        ...visibleBasePairs.map(([a, b]) => ({
          type: 'line' as const,
          x1: basePts[a].x,
          y1: basePts[a].y,
          x2: basePts[b].x,
          y2: basePts[b].y,
          style: 'final' as const,
        })),
        ...hiddenBasePairs.map(([a, b]) => ({
          type: 'line' as const,
          x1: basePts[a].x,
          y1: basePts[a].y,
          x2: basePts[b].x,
          y2: basePts[b].y,
          style: 'hidden' as const,
        })),
        ...basePts.map((pt, i) => ({
          type: 'line' as const,
          x1: pt.x,
          y1: pt.y,
          x2: topPts[i].x,
          y2: topPts[i].y,
          style: hiddenVerts.has(i) ? ('hidden' as const) : ('final' as const),
        })),
      ],
    },
  ];

  const modeLabel = mode === 'isometrica' ? 'Isometrica' : 'Monometrica';
  return {
    id: `ax-${mode}-prisma-esagonale`,
    title: `Assonometria ${modeLabel}: Prisma esagonale`,
    category: 'assonometrie',
    subtitle: 'Metodo della gabbia rettangolare ausiliaria per riportare la base esagonale',
    difficulty: 'Avanzato',
    wikiTopic: 'Prisma (geometria)',
    params: { radius, h },
    paramDefs: [
      { key: 'radius', label: 'Raggio esagono', unit: 'mm', min: 18, max: 32, step: 2, defaultValue: radius },
      { key: 'h', label: 'Altezza Z', unit: 'mm', min: 30, max: 64, step: 4, defaultValue: h },
    ],
    viewBox: { width: 210, height: 185, offsetY: 6 },
    steps,
    source: 'parametric',
  };
}
