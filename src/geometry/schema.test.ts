import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStepFrame } from './animationEngine.ts';
import { buildPentagonBySide } from './generators/polygonsBySide.ts';
import {
  translateExercisePayloadToBlueprint,
  validateStandardExercisePayload,
  type StandardExercisePayload,
} from './schema.ts';

test('validateStandardExercisePayload accepts valid payloads and rejects invalid ones', () => {
  const validPayload: StandardExercisePayload = {
    schemaVersion: '1.0',
    id: 'test-pentagon',
    title: 'Pentagono regolare dato il lato',
    description: 'Costruzione geometrica piana',
    sourceApi: { provider: 'wikipedia-it' },
    kind: 'poligono-lato',
    geometry: {
      tipoProiezione: 'piana',
      latoMm: 50,
      numeroLati: 5,
    },
  };

  const ok = validateStandardExercisePayload(validPayload);
  assert.equal(ok.valid, true);

  const badVersion = validateStandardExercisePayload({
    ...validPayload,
    schemaVersion: '2.0',
  });
  assert.equal(badVersion.valid, false);

  const badProjection = validateStandardExercisePayload({
    ...validPayload,
    geometry: { tipoProiezione: 'prospettiva-errata', latoMm: -10 },
  });
  assert.equal(badProjection.valid, false);
  if (!badProjection.valid) {
    assert.ok(badProjection.errors.length >= 2);
  }
});

test('translateExercisePayloadToBlueprint maps schema payloads to executable blueprints', () => {
  const bySide = translateExercisePayloadToBlueprint({
    schemaVersion: '1.0',
    id: 'side-6',
    title: 'Esagono lato 40',
    description: 'Test lato',
    sourceApi: { provider: 'wikidata' },
    kind: 'poligono-lato',
    geometry: { tipoProiezione: 'piana', numeroLati: 6, latoMm: 40 },
  });
  assert.equal(bySide.category, 'poligoni-lato');
  assert.ok(bySide.steps.length >= 3);

  const byCircle = translateExercisePayloadToBlueprint({
    schemaVersion: '1.0',
    id: 'circle-5',
    title: 'Pentagono inscritto',
    description: 'Test circonferenza',
    sourceApi: { provider: 'wikipedia-it' },
    kind: 'poligono-circonferenza',
    geometry: { tipoProiezione: 'piana', numeroLati: 5, raggioMm: 55 },
  });
  assert.equal(byCircle.category, 'poligoni-circonferenza');

  const ortho = translateExercisePayloadToBlueprint({
    schemaVersion: '1.0',
    id: 'ortho-pyr',
    title: 'Proiezione ortogonale piramide',
    description: 'Monge',
    sourceApi: { provider: 'wikipedia-it' },
    kind: 'proiezione-ortogonale',
    geometry: { tipoProiezione: 'ortogonale', solido: 'piramide', latoMm: 45 },
  });
  assert.equal(ortho.category, 'proiezioni-ortogonali');

  for (const mode of ['isometrica', 'cavaliera', 'monometrica'] as const) {
    const ax = translateExercisePayloadToBlueprint({
      schemaVersion: '1.0',
      id: `ax-${mode}`,
      title: `Assonometria ${mode}`,
      description: 'Solido assonometrico',
      sourceApi: { provider: 'tecnigrafo-parametric' },
      kind: 'assonometria',
      geometry: { tipoProiezione: mode, solido: 'parallelepipedo' },
    });
    assert.equal(ax.category, 'assonometrie');
    assert.ok(ax.steps.length >= 3);
  }
});

test('computeStepFrame deterministically animates lines, compass arcs, and construction/final phases', () => {
  const bp = buildPentagonBySide(50);

  // At stepProgress = 0, no active stroke primitives are emitted yet
  const frameZero = computeStepFrame(bp.steps, 0, 0);
  assert.equal(frameZero.instructions.length, 0);

  // Step 1 (perpendicular / compass arcs) is a pure construction phase
  const frameConst = computeStepFrame(bp.steps, 1, 0.5);
  assert.equal(frameConst.phase, 'construction');
  assert.ok(frameConst.instructions.length >= 1);
  assert.ok(frameConst.instructions.some((i) => i.isActive && i.progress < 1));

  // Find a step with an arc or circle (compass tool)
  const arcStepIdx = bp.steps.findIndex((s) =>
    s.primitives.some((p) => p.type === 'arc' || p.type === 'circle')
  );
  assert.ok(arcStepIdx >= 0);
  const frameArc = computeStepFrame(bp.steps, arcStepIdx, 0.5);
  assert.ok(frameArc.activeCompass !== null || frameArc.activeToolTip !== null);

  // Final step at 100% progress (final phase)
  const frameFinal = computeStepFrame(bp.steps, bp.steps.length - 1, 1);
  assert.equal(frameFinal.phase, 'final');
  assert.equal(frameFinal.activeCompass, null);
  assert.equal(frameFinal.activeToolTip, null);
  assert.ok(frameFinal.instructions.every((i) => i.progress === 1));
});
