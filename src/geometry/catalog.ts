import type { ConstructionBlueprint, ConstructionSummary } from './types.ts';
import {
  buildGeneralPolygonBySide,
  buildHexagonBySide,
  buildOctagonBySide,
  buildPentagonBySide,
  buildSquareBySide,
  buildTriangleBySide,
} from './generators/polygonsBySide.ts';
import {
  buildGeneralInscribedPolygon,
  buildInscribedHexagon,
  buildInscribedOctagon,
  buildInscribedPentagon,
  buildInscribedSquare,
  buildInscribedTriangle,
} from './generators/polygonsByCircle.ts';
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
  buildAxonometricCuboid,
  buildAxonometricHexPrism,
  buildAxonometricLBlock,
  buildAxonometricPyramid,
} from './generators/axonometries.ts';

type FactoryFn = (params?: Record<string, number>) => ConstructionBlueprint;

const REGISTRY: Record<string, FactoryFn> = {
  'triangolo-lato': (p) => buildTriangleBySide(p?.side ?? 70),
  'quadrato-lato': (p) => buildSquareBySide(p?.side ?? 65),
  'pentagono-lato': (p) => buildPentagonBySide(p?.side ?? 50),
  'esagono-lato': (p) => buildHexagonBySide(p?.side ?? 45),
  'ottagono-lato': (p) => buildOctagonBySide(p?.side ?? 35),
  'poligono-generale-lato': (p) => buildGeneralPolygonBySide(p?.sides ?? 7, p?.side ?? 35),

  'triangolo-circonferenza': (p) => buildInscribedTriangle(p?.radius ?? 55),
  'quadrato-circonferenza': (p) => buildInscribedSquare(p?.radius ?? 55),
  'pentagono-circonferenza': (p) => buildInscribedPentagon(p?.radius ?? 55),
  'esagono-circonferenza': (p) => buildInscribedHexagon(p?.radius ?? 55),
  'ottagono-circonferenza': (p) => buildInscribedOctagon(p?.radius ?? 55),
  'poligono-generale-circonferenza': (p) => buildGeneralInscribedPolygon(p?.sides ?? 7, p?.radius ?? 55),

  'motivo-rosetta-6': (p) => buildSixPetalRosette(p?.radius ?? 30),
  'motivo-stella-8': (p) => buildEightPointStar(p?.radius ?? 58),
  'motivo-spirale-4': (p) => buildPolycentricSpiral(p?.unit ?? 6),
  'motivo-stella-12': (p) => buildDodecagonalStar(p?.radius ?? 58),

  'po-parallelepipedo': (p) => buildOrthogonalPrism(p?.w ?? 50, p?.d ?? 35, p?.h ?? 55),
  'po-piramide-quadrata': (p) => buildOrthogonalPyramid(p?.side ?? 48, p?.h ?? 60),
  'po-prisma-esagonale': (p) => buildOrthogonalHexPrism(p?.radius ?? 25, p?.h ?? 56),
  'po-cilindro': (p) => buildOrthogonalCylinder(p?.radius ?? 24, p?.h ?? 58),

  'ax-isometrica-parallelepipedo': (p) => buildAxonometricCuboid('isometrica', p?.w ?? 45, p?.d ?? 45, p?.h ?? 45),
  'ax-isometrica-solido-l': (p) => buildAxonometricLBlock('isometrica', p?.w ?? 52, p?.d ?? 40, p?.h ?? 50),
  'ax-isometrica-piramide': (p) => buildAxonometricPyramid('isometrica', p?.side ?? 48, p?.h ?? 60),
  'ax-isometrica-prisma-esagonale': (p) => buildAxonometricHexPrism('isometrica', p?.radius ?? 26, p?.h ?? 54),

  'ax-cavaliera-parallelepipedo': (p) => buildAxonometricCuboid('cavaliera', p?.w ?? 48, p?.d ?? 44, p?.h ?? 44),
  'ax-cavaliera-solido-l': (p) => buildAxonometricLBlock('cavaliera', p?.w ?? 52, p?.d ?? 40, p?.h ?? 50),
  'ax-cavaliera-piramide': (p) => buildAxonometricPyramid('cavaliera', p?.side ?? 48, p?.h ?? 60),

  'ax-monometrica-parallelepipedo': (p) => buildAxonometricCuboid('monometrica', p?.w ?? 44, p?.d ?? 44, p?.h ?? 44),
  'ax-monometrica-solido-l': (p) => buildAxonometricLBlock('monometrica', p?.w ?? 50, p?.d ?? 38, p?.h ?? 48),
  'ax-monometrica-piramide': (p) => buildAxonometricPyramid('monometrica', p?.side ?? 46, p?.h ?? 58),
  'ax-monometrica-prisma-esagonale': (p) => buildAxonometricHexPrism('monometrica', p?.radius ?? 24, p?.h ?? 52),
};

export function getArchiveCatalog(): ConstructionSummary[] {
  return Object.keys(REGISTRY).map((id) => {
    const bp = REGISTRY[id]();
    return {
      id: bp.id,
      title: bp.title,
      category: bp.category,
      subtitle: bp.subtitle,
      difficulty: bp.difficulty,
      wikiTopic: bp.wikiTopic,
      paramDefs: bp.paramDefs,
    };
  });
}

export function buildConstruction(
  id: string,
  params?: Record<string, number>
): ConstructionBlueprint | null {
  const fn = REGISTRY[id];
  if (!fn) return null;
  const bp = fn(params);
  bp.source = 'archive';
  return bp;
}

const ITALIAN_POLYGON_NAMES: Record<string, number> = {
  triangolo: 3,
  quadrato: 4,
  pentagono: 5,
  esagono: 6,
  ettagono: 7,
  eptagono: 7,
  ottagono: 8,
  ennagono: 9,
  nonagono: 9,
  decagono: 10,
  endecagono: 11,
  dodecagono: 12,
};

/**
 * Matches common Italian technical drawing exercise requests to exact parametric constructions.
 * Returns null when the prompt asks for a novel/custom exercise that should be synthesized by Gemini.
 */
export function matchLocalExerciseQuery(rawQuery: string): ConstructionBlueprint | null {
  const q = rawQuery.toLowerCase().trim();
  if (!q) return null;

  // Extract first explicit numeric measure (e.g. "50 mm", "6 cm" -> 60 mm)
  let extractedDim: number | undefined;
  const cmMatch = q.match(/(\d+(?:[.,]\d+)?)\s*cm/);
  const mmMatch = q.match(/(\d+(?:[.,]\d+)?)\s*mm/);
  if (cmMatch) {
    extractedDim = Math.round(parseFloat(cmMatch[1].replace(',', '.')) * 10);
  } else if (mmMatch) {
    extractedDim = Math.round(parseFloat(mmMatch[1].replace(',', '.')));
  }

  // 1. Axonometries
  if (q.includes('assonometria') || q.includes('isometrica') || q.includes('cavaliera') || q.includes('monometrica')) {
    const mode: 'isometrica' | 'cavaliera' | 'monometrica' = q.includes('cavaliera')
      ? 'cavaliera'
      : q.includes('monometrica')
      ? 'monometrica'
      : 'isometrica';

    if (q.includes('piramide')) {
      return buildAxonometricPyramid(mode, extractedDim ? Math.min(60, Math.max(30, extractedDim)) : 48, 60);
    }
    if (q.includes('esagon') && mode !== 'cavaliera') {
      return buildAxonometricHexPrism(mode, extractedDim ? Math.min(32, Math.max(18, extractedDim)) : 26, 54);
    }
    if (q.includes('gradin') || q.includes('mensola') || q.includes('solido a l') || q.includes('forma di l')) {
      return buildAxonometricLBlock(mode);
    }
    if (q.includes('cubo') || q.includes('parallelepiped') || q.includes('prisma')) {
      const s = extractedDim ? Math.min(60, Math.max(25, extractedDim)) : 45;
      return buildAxonometricCuboid(mode, s, s, s);
    }
  }

  // 2. Orthogonal Projections
  if (q.includes('proiezion') || q.includes('ortogonal') || q.includes('monge')) {
    if (q.includes('piramide')) {
      return buildOrthogonalPyramid(extractedDim ? Math.min(58, Math.max(30, extractedDim)) : 48, 60);
    }
    if (q.includes('esagon')) {
      return buildOrthogonalHexPrism(extractedDim ? Math.min(30, Math.max(18, extractedDim)) : 25, 56);
    }
    if (q.includes('cilindro')) {
      return buildOrthogonalCylinder(extractedDim ? Math.min(30, Math.max(16, extractedDim)) : 24, 58);
    }
    if (q.includes('prisma') || q.includes('parallelepiped') || q.includes('cubo')) {
      return buildOrthogonalPrism();
    }
  }

  // 3. Decorative Motifs
  if (q.includes('rosetta') || q.includes('rosone') || q.includes('fiore della vita') || q.includes('petali')) {
    return buildSixPetalRosette();
  }
  if (q.includes('stella') && (q.includes('8') || q.includes('otto') || q.includes('ottagramma'))) {
    return buildEightPointStar();
  }
  if (q.includes('stella') && (q.includes('12') || q.includes('dodici') || q.includes('dodecagramma'))) {
    return buildDodecagonalStar();
  }
  if (q.includes('spirale') || q.includes('voluta')) {
    return buildPolycentricSpiral();
  }

  // 4. Polygons by side or by circle
  let detectedSides: number | undefined;
  for (const [word, count] of Object.entries(ITALIAN_POLYGON_NAMES)) {
    if (q.includes(word)) {
      detectedSides = count;
      break;
    }
  }
  if (!detectedSides) {
    const nMatch = q.match(/(\d+)\s*lati/);
    if (nMatch) detectedSides = parseInt(nMatch[1], 10);
  }

  if (detectedSides) {
    const byCircle =
      q.includes('circonferenza') ||
      q.includes('inscritto') ||
      q.includes('inscritt') ||
      q.includes('raggio') ||
      q.includes('cerchio');
    const bySide = q.includes('lato');

    if (byCircle && !bySide) {
      const r = extractedDim ? Math.min(65, Math.max(30, extractedDim)) : 55;
      if (detectedSides === 3) return buildInscribedTriangle(r);
      if (detectedSides === 4) return buildInscribedSquare(r);
      if (detectedSides === 5) return buildInscribedPentagon(r);
      if (detectedSides === 6) return buildInscribedHexagon(r);
      if (detectedSides === 8) return buildInscribedOctagon(r);
      return buildGeneralInscribedPolygon(detectedSides, r);
    }

    // Default or explicit "dato il lato"
    const side = extractedDim ? Math.min(80, Math.max(25, extractedDim)) : undefined;
    if (detectedSides === 3) return buildTriangleBySide(side ?? 70);
    if (detectedSides === 4) return buildSquareBySide(side ?? 65);
    if (detectedSides === 5) return buildPentagonBySide(side ?? 50);
    if (detectedSides === 6) return buildHexagonBySide(side ?? 45);
    if (detectedSides === 8) return buildOctagonBySide(side ?? 35);
    return buildGeneralPolygonBySide(detectedSides, side ?? 35);
  }

  return null;
}
