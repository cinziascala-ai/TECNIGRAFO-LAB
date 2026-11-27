import {
  buildAxonometricCuboid,
  buildAxonometricHexPrism,
  buildAxonometricLBlock,
  buildAxonometricPyramid,
} from './generators/axonometries.ts';
import {
  buildDodecagonalStar,
  buildEightPointStar,
  buildPolycentricSpiral,
  buildSixPetalRosette,
} from './generators/decorativeMotifs.ts';
import {
  buildOrthogonalCylinder,
  buildOrthogonalHexPrism,
  buildOrthogonalPrism,
  buildOrthogonalPyramid,
} from './generators/orthogonalProjections.ts';
import {
  buildGeneralInscribedPolygon,
  buildInscribedHexagon,
  buildInscribedOctagon,
  buildInscribedPentagon,
  buildInscribedSquare,
  buildInscribedTriangle,
} from './generators/polygonsByCircle.ts';
import {
  buildGeneralPolygonBySide,
  buildHexagonBySide,
  buildOctagonBySide,
  buildPentagonBySide,
  buildSquareBySide,
  buildTriangleBySide,
} from './generators/polygonsBySide.ts';
import type {
  ConstructionBlueprint,
  ConstructionCategory,
  ConstructionStep,
} from './types.ts';

export type ProjectionType =
  | 'ortogonale'
  | 'isometrica'
  | 'cavaliera'
  | 'monometrica'
  | 'piana';

export type StandardExerciseKind =
  | 'poligono-lato'
  | 'poligono-circonferenza'
  | 'motivo-decorativo'
  | 'proiezione-ortogonale'
  | 'assonometria'
  | 'custom';

export interface StandardExerciseGeometryParams {
  /** Lunghezza lato in millimetri (per poligoni dato il lato o base piramide) */
  latoMm?: number;
  /** Raggio della circonferenza in millimetri */
  raggioMm?: number;
  /** Numero di lati del poligono regolare */
  numeroLati?: number;
  /** Tipo di proiezione richiesta */
  tipoProiezione: ProjectionType;
  /** Solido target per proiezioni/assonometrie */
  solido?: 'parallelepipedo' | 'piramide' | 'prisma-esagonale' | 'cilindro' | 'solido-l';
  /** Motivo decorativo target */
  motivo?: 'rosetta-6' | 'stella-8' | 'spirale-4' | 'stella-12';
  /** Dimensioni 3D opzionali in mm */
  dimensioniMm?: {
    larghezza?: number;
    profondita?: number;
    altezza?: number;
  };
}

/**
 * Schema JSON standard per lo scambio dati tra archivi API esterni,
 * generatore parametrico e motore di disegno dell'app.
 */
export interface StandardExercisePayload {
  schemaVersion: '1.0';
  id: string;
  title: string;
  description: string;
  sourceApi: {
    provider: 'wikipedia-it' | 'wikimedia-commons' | 'wikidata' | 'tecnigrafo-parametric' | 'gemini';
    externalId?: string;
    url?: string;
  };
  kind: StandardExerciseKind;
  geometry: StandardExerciseGeometryParams;
  /** Passaggi espliciti opzionali per costruzioni custom fuori catalogo parametrico */
  explicitSteps?: ConstructionStep[];
}

export function validateStandardExercisePayload(
  input: unknown
): { valid: true; payload: StandardExercisePayload } | { valid: false; errors: string[] } {
  const errors: string[] = [];
  if (!input || typeof input !== 'object') {
    return { valid: false, errors: ['Il payload JSON deve essere un oggetto valido.'] };
  }
  const obj = input as Record<string, unknown>;

  if (obj.schemaVersion !== '1.0') {
    errors.push('schemaVersion deve essere "1.0".');
  }
  if (typeof obj.title !== 'string' || !obj.title.trim()) {
    errors.push('Il campo "title" è obbligatorio.');
  }
  if (!obj.geometry || typeof obj.geometry !== 'object') {
    errors.push('Il blocco "geometry" è obbligatorio.');
  } else {
    const g = obj.geometry as Record<string, unknown>;
    const allowedProj = new Set([
      'ortogonale',
      'isometrica',
      'cavaliera',
      'monometrica',
      'piana',
    ]);
    if (typeof g.tipoProiezione !== 'string' || !allowedProj.has(g.tipoProiezione)) {
      errors.push(
        'geometry.tipoProiezione deve essere uno tra: ortogonale, isometrica, cavaliera, monometrica, piana.'
      );
    }
    if (g.latoMm !== undefined && (typeof g.latoMm !== 'number' || g.latoMm <= 0)) {
      errors.push('geometry.latoMm deve essere un numero positivo.');
    }
    if (g.raggioMm !== undefined && (typeof g.raggioMm !== 'number' || g.raggioMm <= 0)) {
      errors.push('geometry.raggioMm deve essere un numero positivo.');
    }
    if (
      g.numeroLati !== undefined &&
      (typeof g.numeroLati !== 'number' || g.numeroLati < 3 || g.numeroLati > 24)
    ) {
      errors.push('geometry.numeroLati deve essere compreso tra 3 e 24.');
    }
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    payload: input as StandardExercisePayload,
  };
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Traduce uno StandardExercisePayload validato in un ConstructionBlueprint
 * eseguibile dal motore di animazione Canvas/SVG.
 */
export function translateExercisePayloadToBlueprint(
  payload: StandardExercisePayload
): ConstructionBlueprint {
  const g = payload.geometry;

  if (payload.explicitSteps && payload.explicitSteps.length > 0) {
    const categoryMap: Record<StandardExerciseKind, ConstructionCategory> = {
      'poligono-lato': 'poligoni-lato',
      'poligono-circonferenza': 'poligoni-circonferenza',
      'motivo-decorativo': 'motivi-decorativi',
      'proiezione-ortogonale': 'proiezioni-ortogonali',
      assonometria: 'assonometrie',
      custom: 'poligoni-lato',
    };
    return {
      id: payload.id,
      title: payload.title,
      subtitle: payload.description,
      category: categoryMap[payload.kind] ?? 'poligoni-lato',
      difficulty: 'Intermedio',
      wikiTopic: payload.title,
      params: {},
      paramDefs: [],
      viewBox: { width: 195, height: 165 },
      steps: payload.explicitSteps,
      source:
        payload.sourceApi.provider === 'gemini' ? 'ai-generated' : 'archive',
    };
  }

  let bp: ConstructionBlueprint;

  if (payload.kind === 'proiezione-ortogonale' || g.tipoProiezione === 'ortogonale') {
    const w = clamp(g.dimensioniMm?.larghezza ?? g.latoMm ?? 50, 30, 65);
    const d = clamp(g.dimensioniMm?.profondita ?? 35, 20, 50);
    const h = clamp(g.dimensioniMm?.altezza ?? 56, 25, 68);
    const r = clamp(g.raggioMm ?? 25, 16, 30);

    if (g.solido === 'piramide') {
      bp = buildOrthogonalPyramid(clamp(g.latoMm ?? 48, 30, 58), h);
    } else if (g.solido === 'prisma-esagonale') {
      bp = buildOrthogonalHexPrism(r, h);
    } else if (g.solido === 'cilindro') {
      bp = buildOrthogonalCylinder(r, h);
    } else {
      bp = buildOrthogonalPrism(w, d, h);
    }
  } else if (
    payload.kind === 'assonometria' ||
    g.tipoProiezione === 'isometrica' ||
    g.tipoProiezione === 'cavaliera' ||
    g.tipoProiezione === 'monometrica'
  ) {
    const mode =
      g.tipoProiezione === 'cavaliera'
        ? 'cavaliera'
        : g.tipoProiezione === 'monometrica'
        ? 'monometrica'
        : 'isometrica';
    const w = clamp(g.dimensioniMm?.larghezza ?? g.latoMm ?? 45, 25, 64);
    const d = clamp(g.dimensioniMm?.profondita ?? g.latoMm ?? 42, 25, 60);
    const h = clamp(g.dimensioniMm?.altezza ?? 48, 25, 65);

    if (g.solido === 'piramide') {
      bp = buildAxonometricPyramid(mode, clamp(g.latoMm ?? 48, 30, 60), h);
    } else if (g.solido === 'solido-l') {
      bp = buildAxonometricLBlock(mode, w, d, h);
    } else if (g.solido === 'prisma-esagonale' && mode !== 'cavaliera') {
      bp = buildAxonometricHexPrism(mode, clamp(g.raggioMm ?? 26, 18, 32), h);
    } else {
      bp = buildAxonometricCuboid(mode, w, d, h);
    }
  } else if (payload.kind === 'motivo-decorativo') {
    const r = clamp(g.raggioMm ?? 55, 22, 66);
    if (g.motivo === 'stella-8') {
      bp = buildEightPointStar(r);
    } else if (g.motivo === 'spirale-4') {
      bp = buildPolycentricSpiral(clamp(Math.round(r / 9), 4, 8));
    } else if (g.motivo === 'stella-12') {
      bp = buildDodecagonalStar(r);
    } else {
      bp = buildSixPetalRosette(clamp(g.raggioMm ?? 30, 20, 36));
    }
  } else if (payload.kind === 'poligono-circonferenza' || (g.raggioMm && !g.latoMm)) {
    const n = Math.round(g.numeroLati ?? 6);
    const r = clamp(g.raggioMm ?? 55, 30, 65);
    if (n === 3) bp = buildInscribedTriangle(r);
    else if (n === 4) bp = buildInscribedSquare(r);
    else if (n === 5) bp = buildInscribedPentagon(r);
    else if (n === 6) bp = buildInscribedHexagon(r);
    else if (n === 8) bp = buildInscribedOctagon(r);
    else bp = buildGeneralInscribedPolygon(n, r);
  } else {
    const n = Math.round(g.numeroLati ?? 5);
    const side = clamp(g.latoMm ?? 50, 25, 80);
    if (n === 3) bp = buildTriangleBySide(side);
    else if (n === 4) bp = buildSquareBySide(side);
    else if (n === 5) bp = buildPentagonBySide(side);
    else if (n === 6) bp = buildHexagonBySide(side);
    else if (n === 8) bp = buildOctagonBySide(side);
    else bp = buildGeneralPolygonBySide(n, side);
  }

  return {
    ...bp,
    id: payload.id || bp.id,
    title: payload.title || bp.title,
    subtitle: payload.description || bp.subtitle,
    source: 'archive',
  };
}
