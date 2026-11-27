import type { Point2D, Primitive, SnapResult, SnapSettings } from './types.ts';

const EPS = 1e-6;

export function dist(a: Point2D, b: Point2D): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export function midPoint(a: Point2D, b: Point2D): Point2D {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function normalizeAngleDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

export function angleDeg(from: Point2D, to: Point2D): number {
  return normalizeAngleDeg(radToDeg(Math.atan2(to.y - from.y, to.x - from.x)));
}

export function polar(origin: Point2D, r: number, angleInDeg: number): Point2D {
  const rad = degToRad(angleInDeg);
  return {
    x: origin.x + r * Math.cos(rad),
    y: origin.y + r * Math.sin(rad),
  };
}

export function lerpPoint(a: Point2D, b: Point2D, t: number): Point2D {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

/**
 * Computes angular sweep from startAngle to endAngle in degrees.
 * When ccw is true, sweeps counterclockwise (positive angle direction in math coords).
 * When ccw is false, sweeps clockwise (negative angle direction).
 */
export function arcSweepDeg(startAngle: number, endAngle: number, ccw = true): number {
  const s = normalizeAngleDeg(startAngle);
  const e = normalizeAngleDeg(endAngle);
  if (ccw) {
    let diff = e - s;
    if (diff <= 0) diff += 360;
    return diff;
  } else {
    let diff = e - s;
    if (diff >= 0) diff -= 360;
    return diff;
  }
}

export function isAngleOnArc(
  angle: number,
  startAngle: number,
  endAngle: number,
  ccw = true
): boolean {
  const a = normalizeAngleDeg(angle);
  const s = normalizeAngleDeg(startAngle);
  const sweep = arcSweepDeg(startAngle, endAngle, ccw);
  if (ccw) {
    const delta = normalizeAngleDeg(a - s);
    return delta <= sweep + 1e-4;
  } else {
    const delta = normalizeAngleDeg(s - a);
    return delta <= Math.abs(sweep) + 1e-4;
  }
}

export function intersectSegmentSegment(
  a1: Point2D,
  a2: Point2D,
  b1: Point2D,
  b2: Point2D
): Point2D | null {
  const dx1 = a2.x - a1.x;
  const dy1 = a2.y - a1.y;
  const dx2 = b2.x - b1.x;
  const dy2 = b2.y - b1.y;
  const denom = dx1 * dy2 - dy1 * dx2;
  if (Math.abs(denom) < EPS) return null;

  const t = ((b1.x - a1.x) * dy2 - (b1.y - a1.y) * dx2) / denom;
  const u = ((b1.x - a1.x) * dy1 - (b1.y - a1.y) * dx1) / denom;
  if (t < -1e-4 || t > 1 + 1e-4 || u < -1e-4 || u > 1 + 1e-4) {
    return null;
  }
  return {
    x: a1.x + t * dx1,
    y: a1.y + t * dy1,
  };
}

export function intersectSegmentCircle(
  p1: Point2D,
  p2: Point2D,
  c: Point2D,
  r: number
): Point2D[] {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const fx = p1.x - c.x;
  const fy = p1.y - c.y;

  const a = dx * dx + dy * dy;
  if (a < EPS) return [];
  const b = 2 * (fx * dx + fy * dy);
  const cCoef = fx * fx + fy * fy - r * r;
  let disc = b * b - 4 * a * cCoef;
  if (disc < -EPS) return [];
  disc = Math.max(0, disc);
  const sqrtDisc = Math.sqrt(disc);

  const results: Point2D[] = [];
  const t1 = (-b - sqrtDisc) / (2 * a);
  const t2 = (-b + sqrtDisc) / (2 * a);
  if (t1 >= -1e-4 && t1 <= 1 + 1e-4) {
    results.push({ x: p1.x + t1 * dx, y: p1.y + t1 * dy });
  }
  if (Math.abs(t2 - t1) > 1e-5 && t2 >= -1e-4 && t2 <= 1 + 1e-4) {
    results.push({ x: p1.x + t2 * dx, y: p1.y + t2 * dy });
  }
  return results;
}

export function intersectCircles(
  c1: Point2D,
  r1: number,
  c2: Point2D,
  r2: number
): Point2D[] {
  const d = dist(c1, c2);
  if (d < EPS || d > r1 + r2 + 1e-4 || d < Math.abs(r1 - r2) - 1e-4) {
    return [];
  }
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const hSq = Math.max(0, r1 * r1 - a * a);
  const h = Math.sqrt(hSq);
  const xm = c1.x + (a * (c2.x - c1.x)) / d;
  const ym = c1.y + (a * (c2.y - c1.y)) / d;

  const rx = (-(c2.y - c1.y) * h) / d;
  const ry = ((c2.x - c1.x) * h) / d;

  const p1 = { x: xm + rx, y: ym + ry };
  if (h < 1e-4) return [p1];
  const p2 = { x: xm - rx, y: ym - ry };
  return [p1, p2];
}

export function extractSnapGeometry(primitives: Primitive[]) {
  const vertices: Point2D[] = [];
  const midpoints: Point2D[] = [];
  const lines: Array<{ a: Point2D; b: Point2D }> = [];
  const circles: Array<{
    c: Point2D;
    r: number;
    isArc: boolean;
    startAngle: number;
    endAngle: number;
    ccw: boolean;
  }> = [];

  for (const p of primitives) {
    if (p.type === 'point') {
      vertices.push({ x: p.x, y: p.y });
    } else if (p.type === 'line') {
      const a = { x: p.x1, y: p.y1 };
      const b = { x: p.x2, y: p.y2 };
      vertices.push(a, b);
      midpoints.push(midPoint(a, b));
      lines.push({ a, b });
    } else if (p.type === 'polygon') {
      for (let i = 0; i < p.points.length; i++) {
        const a = p.points[i];
        const b = p.points[(i + 1) % p.points.length];
        vertices.push(a);
        midpoints.push(midPoint(a, b));
        lines.push({ a, b });
      }
    } else if (p.type === 'circle') {
      const c = { x: p.cx, y: p.cy };
      vertices.push(c);
      circles.push({
        c,
        r: p.r,
        isArc: false,
        startAngle: 0,
        endAngle: 360,
        ccw: true,
      });
    } else if (p.type === 'arc') {
      const c = { x: p.cx, y: p.cy };
      const ccw = p.ccw ?? true;
      vertices.push(c, polar(c, p.r, p.startAngle), polar(c, p.r, p.endAngle));
      circles.push({
        c,
        r: p.r,
        isArc: true,
        startAngle: p.startAngle,
        endAngle: p.endAngle,
        ccw,
      });
    }
  }

  const intersections: Point2D[] = [];

  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      const hit = intersectSegmentSegment(
        lines[i].a,
        lines[i].b,
        lines[j].a,
        lines[j].b
      );
      if (hit) intersections.push(hit);
    }
    for (const circle of circles) {
      const hits = intersectSegmentCircle(
        lines[i].a,
        lines[i].b,
        circle.c,
        circle.r
      );
      for (const h of hits) {
        if (
          !circle.isArc ||
          isAngleOnArc(
            angleDeg(circle.c, h),
            circle.startAngle,
            circle.endAngle,
            circle.ccw
          )
        ) {
          intersections.push(h);
        }
      }
    }
  }

  for (let i = 0; i < circles.length; i++) {
    for (let j = i + 1; j < circles.length; j++) {
      const hits = intersectCircles(
        circles[i].c,
        circles[i].r,
        circles[j].c,
        circles[j].r
      );
      for (const h of hits) {
        const ok1 =
          !circles[i].isArc ||
          isAngleOnArc(
            angleDeg(circles[i].c, h),
            circles[i].startAngle,
            circles[i].endAngle,
            circles[i].ccw
          );
        const ok2 =
          !circles[j].isArc ||
          isAngleOnArc(
            angleDeg(circles[j].c, h),
            circles[j].startAngle,
            circles[j].endAngle,
            circles[j].ccw
          );
        if (ok1 && ok2) intersections.push(h);
      }
    }
  }

  return { vertices, midpoints, intersections };
}

export function snapPoint(
  cursorWorld: Point2D,
  primitives: Primitive[],
  settings: SnapSettings,
  snapRadiusMm: number,
  anchorOrigin?: Point2D | null
): SnapResult {
  const { vertices, midpoints, intersections } = extractSnapGeometry(primitives);

  if (settings.intersections) {
    let best: Point2D | null = null;
    let bestDist = snapRadiusMm;
    for (const pt of intersections) {
      const d = dist(cursorWorld, pt);
      if (d < bestDist) {
        bestDist = d;
        best = pt;
      }
    }
    if (best) {
      return { point: best, kind: 'intersection', label: 'Intersezione' };
    }
  }

  if (settings.vertices) {
    let best: Point2D | null = null;
    let bestDist = snapRadiusMm;
    for (const pt of vertices) {
      const d = dist(cursorWorld, pt);
      if (d < bestDist) {
        bestDist = d;
        best = pt;
      }
    }
    if (best) {
      return { point: best, kind: 'vertex', label: 'Vertice / Centro' };
    }
  }

  if (settings.midpoints) {
    let best: Point2D | null = null;
    let bestDist = snapRadiusMm;
    for (const pt of midpoints) {
      const d = dist(cursorWorld, pt);
      if (d < bestDist) {
        bestDist = d;
        best = pt;
      }
    }
    if (best) {
      return { point: best, kind: 'midpoint', label: 'Punto medio' };
    }
  }

  let candidate = { ...cursorWorld };

  if (settings.angles && anchorOrigin) {
    const r = dist(anchorOrigin, candidate);
    if (r > 1) {
      const rawDeg = angleDeg(anchorOrigin, candidate);
      const step = 15;
      const nearest = Math.round(rawDeg / step) * step;
      if (Math.abs(rawDeg - nearest) < 6) {
        const normalized = normalizeAngleDeg(nearest);
        return {
          point: polar(anchorOrigin, r, normalized),
          kind: 'angle',
          label: `Angolo ${normalized}°`,
          snappedAngle: normalized,
        };
      }
    }
  }

  if (settings.grid && settings.gridStep > 0) {
    const g = settings.gridStep;
    const gx = Math.round(candidate.x / g) * g;
    const gy = Math.round(candidate.y / g) * g;
    if (dist(candidate, { x: gx, y: gy }) < snapRadiusMm * 0.9) {
      return {
        point: { x: gx, y: gy },
        kind: 'grid',
        label: `Griglia (${gx}, ${gy})`,
      };
    }
  }

  return {
    point: candidate,
    kind: 'free',
    label: 'Libero',
  };
}

export function pointToSegmentDistance(p: Point2D, a: Point2D, b: Point2D): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < EPS) return dist(p, a);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  return dist(p, { x: a.x + t * dx, y: a.y + t * dy });
}

export function hitTestPrimitive(
  cursorWorld: Point2D,
  p: Primitive,
  toleranceMm: number
): boolean {
  if (p.type === 'point') {
    return dist(cursorWorld, { x: p.x, y: p.y }) <= toleranceMm;
  }
  if (p.type === 'line') {
    return pointToSegmentDistance(cursorWorld, { x: p.x1, y: p.y1 }, { x: p.x2, y: p.y2 }) <= toleranceMm;
  }
  if (p.type === 'circle') {
    return Math.abs(dist(cursorWorld, { x: p.cx, y: p.cy }) - p.r) <= toleranceMm;
  }
  if (p.type === 'arc') {
    const c = { x: p.cx, y: p.cy };
    const d = Math.abs(dist(cursorWorld, c) - p.r);
    if (d > toleranceMm) return false;
    return isAngleOnArc(angleDeg(c, cursorWorld), p.startAngle, p.endAngle, p.ccw ?? true);
  }
  if (p.type === 'polygon') {
    for (let i = 0; i < p.points.length; i++) {
      const a = p.points[i];
      const b = p.points[(i + 1) % p.points.length];
      if (pointToSegmentDistance(cursorWorld, a, b) <= toleranceMm) return true;
    }
  }
  return false;
}
