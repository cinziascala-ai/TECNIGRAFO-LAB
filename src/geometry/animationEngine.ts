import { arcSweepDeg, lerpPoint, polar } from './math.ts';
import type { ConstructionStep, LineStyle, Point2D, Primitive } from './types.ts';

export interface AnimatedPrimitiveInstruction {
  primitive: Primitive;
  progress: number;
  isActive: boolean;
  effectiveStyle: LineStyle;
}

export interface StepFrameState {
  instructions: AnimatedPrimitiveInstruction[];
  activeToolTip: Point2D | null;
  activeCompass: {
    cx: number;
    cy: number;
    tip: Point2D;
  } | null;
  phase: 'construction' | 'final';
}

/**
 * Motore di animazione step-by-step deterministico:
 * calcola lo stato esatto di tutte le primitive visibili fino al passo corrente
 * e interpola progressivamente linee, cerchi, archi e punti del passo attivo.
 */
export function computeStepFrame(
  steps: ConstructionStep[],
  currentStepIndex: number,
  stepProgress: number
): StepFrameState {
  if (steps.length === 0) {
    return {
      instructions: [],
      activeToolTip: null,
      activeCompass: null,
      phase: 'construction',
    };
  }

  const clampedIdx = Math.max(0, Math.min(currentStepIndex, steps.length - 1));
  const clampedProgress = Math.max(0, Math.min(1, stepProgress));
  const instructions: AnimatedPrimitiveInstruction[] = [];

  let activeToolTip: Point2D | null = null;
  let activeCompass: { cx: number; cy: number; tip: Point2D } | null = null;
  let hasFinalInActive = false;

  for (let sIdx = 0; sIdx <= clampedIdx; sIdx++) {
    const step = steps[sIdx];
    const isCurrent = sIdx === clampedIdx;

    if (!isCurrent) {
      for (const p of step.primitives) {
        const effStyle: LineStyle = 'style' in p && p.style ? p.style : 'construction';
        instructions.push({
          primitive: p,
          progress: 1,
          isActive: false,
          effectiveStyle: effStyle,
        });
      }
      continue;
    }

    // Active step: animate stroke primitives sequentially across [0, 1]
    const strokePrims = step.primitives.filter(
      (pr) => pr.type !== 'point' && pr.type !== 'label'
    );
    const count = Math.max(1, strokePrims.length);
    let strokeSeen = 0;

    for (const p of step.primitives) {
      const effStyle: LineStyle = 'style' in p && p.style ? p.style : 'construction';
      if (effStyle === 'final') hasFinalInActive = true;

      if (p.type === 'point' || p.type === 'label') {
        if (clampedProgress >= 0.4) {
          instructions.push({
            primitive: p,
            progress: clampedProgress,
            isActive: true,
            effectiveStyle: effStyle,
          });
        }
        continue;
      }

      const segStart = strokeSeen / count;
      const segEnd = (strokeSeen + 1) / count;
      const localT =
        clampedProgress >= 1
          ? 1
          : Math.max(0, Math.min(1, (clampedProgress - segStart) / (segEnd - segStart)));
      strokeSeen++;

      if (localT <= 0) continue;

      instructions.push({
        primitive: p,
        progress: localT,
        isActive: true,
        effectiveStyle: effStyle,
      });

      if (localT < 1) {
        if (p.type === 'line') {
          activeToolTip = lerpPoint({ x: p.x1, y: p.y1 }, { x: p.x2, y: p.y2 }, localT);
          activeCompass = null;
        } else if (p.type === 'circle') {
          activeCompass = {
            cx: p.cx,
            cy: p.cy,
            tip: polar({ x: p.cx, y: p.cy }, p.r, 360 * localT),
          };
          activeToolTip = null;
        } else if (p.type === 'arc') {
          const ccw = p.ccw ?? true;
          const sweep = arcSweepDeg(p.startAngle, p.endAngle, ccw);
          const curAngle = p.startAngle + sweep * localT;
          activeCompass = {
            cx: p.cx,
            cy: p.cy,
            tip: polar({ x: p.cx, y: p.cy }, p.r, curAngle),
          };
          activeToolTip = null;
        }
      }
    }
  }

  return {
    instructions,
    activeToolTip,
    activeCompass,
    phase: hasFinalInActive ? 'final' : 'construction',
  };
}
