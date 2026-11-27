import test from 'node:test';
import assert from 'node:assert/strict';
import {
  angleDeg,
  dist,
  intersectCircles,
  intersectSegmentCircle,
  intersectSegmentSegment,
  snapPoint,
} from './math.ts';
import { buildConstruction, getArchiveCatalog, matchLocalExerciseQuery } from './catalog.ts';
import { buildSvgDocument } from './exportSvg.ts';
import { buildPentagonBySide, buildTriangleBySide } from './generators/polygonsBySide.ts';
import { buildInscribedPentagon } from './generators/polygonsByCircle.ts';
import { buildAxonometricCuboid, projectAxonometric } from './generators/axonometries.ts';

test('segment and circle intersections return accurate coordinates', () => {
  const hit = intersectSegmentSegment(
    { x: -10, y: 0 },
    { x: 10, y: 0 },
    { x: 0, y: -10 },
    { x: 0, y: 10 }
  );
  assert.ok(hit);
  assert.ok(Math.abs(hit.x) < 1e-6 && Math.abs(hit.y) < 1e-6);

  const circleHits = intersectCircles({ x: 0, y: 0 }, 10, { x: 10, y: 0 }, 10);
  assert.equal(circleHits.length, 2);
  assert.ok(Math.abs(circleHits[0].x - 5) < 1e-5);
  assert.ok(Math.abs(Math.abs(circleHits[0].y) - Math.sqrt(75)) < 1e-5);

  const segCircle = intersectSegmentCircle(
    { x: -20, y: 0 },
    { x: 20, y: 0 },
    { x: 0, y: 0 },
    10
  );
  assert.equal(segCircle.length, 2);
});

test('snapPoint prioritizes intersection and vertex over grid', () => {
  const prims = [
    { type: 'line' as const, x1: 0, y1: -20, x2: 0, y2: 20, style: 'construction' as const },
    { type: 'line' as const, x1: -20, y1: 0, x2: 20, y2: 0, style: 'construction' as const },
  ];
  const res = snapPoint(
    { x: 1.5, y: -1.2 },
    prims,
    { grid: true, vertices: true, midpoints: true, intersections: true, angles: true, gridStep: 10 },
    5
  );
  assert.equal(res.kind, 'intersection');
  assert.ok(Math.abs(res.point.x) < 1e-6 && Math.abs(res.point.y) < 1e-6);
});

test('triangle and pentagon by side preserve exact side lengths', () => {
  const tri = buildTriangleBySide(60);
  const lastStep = tri.steps[tri.steps.length - 1];
  assert.equal(lastStep.primitives.length, 2);
  const l1 = lastStep.primitives[0];
  assert.equal(l1.type, 'line');
  if (l1.type === 'line') {
    assert.ok(Math.abs(dist({ x: l1.x1, y: l1.y1 }, { x: l1.x2, y: l1.y2 }) - 60) < 1e-4);
  }

  const pent = buildPentagonBySide(50);
  const pentLast = pent.steps[pent.steps.length - 1];
  for (const p of pentLast.primitives) {
    if (p.type === 'line') {
      const length = dist({ x: p.x1, y: p.y1 }, { x: p.x2, y: p.y2 });
      assert.ok(Math.abs(length - 50) < 1e-2, `Expected side ~50, got ${length}`);
    }
  }
});

test('inscribed pentagon vertices all lie on circumradius', () => {
  const r = 55;
  const bp = buildInscribedPentagon(r);
  const finalStep = bp.steps[bp.steps.length - 1];
  for (const p of finalStep.primitives) {
    if (p.type === 'line') {
      assert.ok(Math.abs(Math.hypot(p.x1, p.y1) - r) < 1e-3);
      assert.ok(Math.abs(Math.hypot(p.x2, p.y2) - r) < 1e-3);
    }
  }
});

test('axonometric projections satisfy isometric, cavalier, and monometric angles', () => {
  const o = { x: 0, y: 0 };
  const isoX = projectAxonometric(40, 0, 0, 'isometrica', o);
  const isoY = projectAxonometric(0, 40, 0, 'isometrica', o);
  assert.ok(Math.abs(angleDeg(o, isoX) - 150) < 1e-4);
  assert.ok(Math.abs(angleDeg(o, isoY) - 30) < 1e-4);

  const cavY = projectAxonometric(0, 40, 0, 'cavaliera', o);
  assert.ok(Math.abs(angleDeg(o, cavY) - 45) < 1e-4);
  assert.ok(Math.abs(dist(o, cavY) - 20) < 1e-4); // 0.5 foreshortening

  const monoX = projectAxonometric(40, 0, 0, 'monometrica', o);
  const monoY = projectAxonometric(0, 40, 0, 'monometrica', o);
  assert.ok(Math.abs(angleDeg(o, monoX) - 150) < 1e-4);
  assert.ok(Math.abs(angleDeg(o, monoY) - 60) < 1e-4);
});

test('archive catalog and Italian natural language matcher resolve all categories', () => {
  const catalog = getArchiveCatalog();
  assert.ok(catalog.length >= 20);
  for (const item of catalog) {
    const built = buildConstruction(item.id);
    assert.ok(built, `Failed to build ${item.id}`);
    assert.ok(built.steps.length >= 2, `Expected >= 2 steps for ${item.id}`);
  }

  const m1 = matchLocalExerciseQuery('Costruisci un ettagono regolare dato il lato di 4 cm');
  assert.ok(m1);
  assert.equal(m1.params.sides, 7);
  assert.equal(m1.params.side, 40);

  const m2 = matchLocalExerciseQuery('Assonometria cavaliera di una piramide');
  assert.ok(m2);
  assert.equal(m2.id, 'ax-cavaliera-piramide');

  const m3 = matchLocalExerciseQuery('Proiezione ortogonale di un prisma esagonale');
  assert.ok(m3);
  assert.equal(m3.id, 'po-prisma-esagonale');
});

test('axonometries draw continuous X, Y, Z axes with arrowheads and continuous construction lines', () => {
  for (const mode of ['isometrica', 'cavaliera', 'monometrica'] as const) {
    const bp = buildAxonometricCuboid(mode, 45, 45, 45);
    const axisStep = bp.steps[0];
    const coordAxes = axisStep.primitives.filter(
      (p) => p.type === 'line' && p.style === 'coord-axis'
    );
    assert.equal(coordAxes.length, 3, `Expected 3 continuous coord-axis lines for ${mode}`);
    for (const ax of coordAxes) {
      if (ax.type === 'line') {
        assert.equal(ax.arrowEnd, true, `Expected arrowEnd on axis in ${mode}`);
      }
    }

    const svg = buildSvgDocument(bp, bp.steps.length, [], true, true);
    // Arrowheads emitted as <polygon>
    const arrowCount = (svg.match(/<polygon /g) || []).length;
    assert.equal(arrowCount, 3, `Expected 3 SVG arrowheads in ${mode}`);
    // Construction lines (#3882B8) never carry stroke-dasharray
    const constructionLines = svg
      .split('\n')
      .filter((line) => line.includes('stroke="#3882B8"'));
    assert.ok(constructionLines.length > 0);
    for (const line of constructionLines) {
      assert.equal(line.includes('stroke-dasharray'), false);
    }
  }
});
