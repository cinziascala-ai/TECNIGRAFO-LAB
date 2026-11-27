import { useEffect, useMemo, useRef, useState } from 'react';
import { computeStepFrame } from '../geometry/animationEngine';
import {
  angleDeg,
  arcSweepDeg,
  degToRad,
  dist,
  hitTestPrimitive,
  lerpPoint,
  polar,
  snapPoint,
} from '../geometry/math';
import type {
  AssistedTool,
  ConstructionBlueprint,
  LineStyle,
  Point2D,
  Primitive,
  SnapResult,
  SnapSettings,
  UserEntity,
} from '../geometry/types';

interface DraftingCanvasProps {
  blueprint: ConstructionBlueprint | null;
  currentStepIndex: number;
  stepProgress: number;
  showConstruction: boolean;
  showLabels: boolean;
  showGrid: boolean;
  mode: 'guided' | 'assisted';
  activeTool: AssistedTool;
  activeLineStyle: LineStyle;
  snap: SnapSettings;
  userEntities: UserEntity[];
  onAddUserEntities: (primitives: Primitive[]) => void;
  onDeleteUserEntity: (id: string) => void;
  zoomMultiplier: number;
  panOffset: Point2D;
  onPanChange: (next: Point2D) => void;
  onZoomWheel: (deltaY: number) => void;
}

function getStrokeConfig(style: LineStyle | undefined, dprScale = 1) {
  switch (style) {
    case 'final':
      return { color: '#0F172A', width: 2.45 * dprScale, dash: [] as number[] };
    case 'hidden':
      return { color: '#475569', width: 1.45 * dprScale, dash: [6, 4] };
    case 'axis':
      return { color: '#64748B', width: 1.15 * dprScale, dash: [14, 4, 3, 4] };
    case 'coord-axis':
      return { color: '#1E293B', width: 1.5 * dprScale, dash: [] as number[] };
    case 'highlight':
      return { color: '#DC2626', width: 2.0 * dprScale, dash: [] as number[] };
    case 'construction':
    default:
      return {
        color: 'rgba(2, 132, 199, 0.68)',
        width: 0.9 * dprScale,
        dash: [] as number[],
      };
  }
}

export function DraftingCanvas({
  blueprint,
  currentStepIndex,
  stepProgress,
  showConstruction,
  showLabels,
  showGrid,
  mode,
  activeTool,
  activeLineStyle,
  snap,
  userEntities,
  onAddUserEntities,
  onDeleteUserEntity,
  zoomMultiplier,
  panOffset,
  onPanChange,
  onZoomWheel,
}: DraftingCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState({ width: 800, height: 600 });

  // Assisted drafting interactive state
  const [anchorPts, setAnchorPts] = useState<Point2D[]>([]);
  const [cursorWorld, setCursorWorld] = useState<Point2D>({ x: 0, y: 0 });
  const [snapInfo, setSnapInfo] = useState<SnapResult>({
    point: { x: 0, y: 0 },
    kind: 'free',
    label: 'Libero',
  });
  const [isPanning, setIsPanning] = useState(false);
  const panDragRef = useRef<{ startX: number; startY: number; origPan: Point2D } | null>(null);
  const [measureResult, setMeasureResult] = useState<{ a: Point2D; b: Point2D } | null>(null);
  const [pointCounter, setPointCounter] = useState(1);

  // Clear pending anchors when switching tools or mode
  useEffect(() => {
    setAnchorPts([]);
  }, [activeTool, mode]);

  // ResizeObserver for crisp canvas sizing
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.floor(entry.contentRect.width));
        const h = Math.max(200, Math.floor(entry.contentRect.height));
        setSize({ width: w, height: h });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Compute scale (pixels per mm)
  const baseScale = useMemo(() => {
    const vbW = blueprint?.viewBox.width ?? 190;
    const vbH = blueprint?.viewBox.height ?? 160;
    const sx = (size.width * 0.86) / vbW;
    const sy = (size.height * 0.86) / vbH;
    return Math.max(1.2, Math.min(sx, sy)) * zoomMultiplier;
  }, [blueprint?.viewBox.width, blueprint?.viewBox.height, size.width, size.height, zoomMultiplier]);

  const viewCenter = useMemo(() => {
    const offX = blueprint?.viewBox.offsetX ?? 0;
    const offY = blueprint?.viewBox.offsetY ?? 0;
    return {
      cx: size.width / 2 - offX * baseScale + panOffset.x,
      cy: size.height / 2 + offY * baseScale + panOffset.y,
    };
  }, [blueprint?.viewBox.offsetX, blueprint?.viewBox.offsetY, size.width, size.height, baseScale, panOffset]);

  function worldToScreen(pt: Point2D): Point2D {
    return {
      x: viewCenter.cx + pt.x * baseScale,
      y: viewCenter.cy - pt.y * baseScale,
    };
  }

  function screenToWorld(sx: number, sy: number): Point2D {
    return {
      x: (sx - viewCenter.cx) / baseScale,
      y: (viewCenter.cy - sy) / baseScale,
    };
  }

  // Collect all visible primitives for snapping
  const allSnapPrimitives = useMemo(() => {
    const list: Primitive[] = [];
    if (blueprint) {
      for (let i = 0; i <= Math.min(currentStepIndex, blueprint.steps.length - 1); i++) {
        for (const p of blueprint.steps[i].primitives) {
          if (!showConstruction && 'style' in p && p.style === 'construction') continue;
          list.push(p);
        }
      }
    }
    for (const e of userEntities) {
      list.push(e.primitive);
    }
    return list;
  }, [blueprint, currentStepIndex, showConstruction, userEntities]);

  // Main render pass
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.floor(size.width * dpr);
    canvas.height = Math.floor(size.height * dpr);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const g = ctx;

    g.save();
    g.scale(dpr, dpr);

    // 1. Clean drafting paper fill
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 0, size.width, size.height);

    const w2s = (pt: Point2D): Point2D => ({
      x: viewCenter.cx + pt.x * baseScale,
      y: viewCenter.cy - pt.y * baseScale,
    });

    // 2. Millimetric grid
    if (showGrid) {
      const minorMm = 10;
      const majorMm = 50;
      const minX = Math.floor((0 - viewCenter.cx) / baseScale / minorMm) * minorMm;
      const maxX = Math.ceil((size.width - viewCenter.cx) / baseScale / minorMm) * minorMm;
      const minY = Math.floor((viewCenter.cy - size.height) / baseScale / minorMm) * minorMm;
      const maxY = Math.ceil(viewCenter.cy / baseScale / minorMm) * minorMm;

      g.lineWidth = 1;
      for (let x = minX; x <= maxX; x += minorMm) {
        const sx = viewCenter.cx + x * baseScale;
        const isMajor = Math.abs(x % majorMm) < 1e-3;
        g.strokeStyle = isMajor ? '#E2E8F0' : '#F1F5F9';
        g.beginPath();
        g.moveTo(sx, 0);
        g.lineTo(sx, size.height);
        g.stroke();
      }
      for (let y = minY; y <= maxY; y += minorMm) {
        const sy = viewCenter.cy - y * baseScale;
        const isMajor = Math.abs(y % majorMm) < 1e-3;
        g.strokeStyle = isMajor ? '#E2E8F0' : '#F1F5F9';
        g.beginPath();
        g.moveTo(0, sy);
        g.lineTo(size.width, sy);
        g.stroke();
      }
    }

    const tracker: {
      cursorTip: Point2D | null;
      compassArc: { cx: number; cy: number; tip: Point2D } | null;
    } = {
      cursorTip: null,
      compassArc: null,
    };

    function drawPrimitive(p: Primitive, progress: number, isActiveStep: boolean) {
      if (progress <= 0) return;
      const pStyle = 'style' in p ? p.style : 'construction';
      if (!showConstruction && pStyle === 'construction') return;

      const cfg = getStrokeConfig(pStyle, 1);
      g.save();
      g.strokeStyle = isActiveStep && progress < 1 && pStyle === 'construction' ? '#DC2626' : cfg.color;
      g.lineWidth = cfg.width;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.setLineDash(cfg.dash);

      if (p.type === 'line') {
        const start = w2s({ x: p.x1, y: p.y1 });
        const end = w2s(lerpPoint({ x: p.x1, y: p.y1 }, { x: p.x2, y: p.y2 }, progress));
        g.beginPath();
        g.moveTo(start.x, start.y);
        g.lineTo(end.x, end.y);
        g.stroke();
        if (p.arrowEnd && progress > 0.12) {
          const dx = end.x - start.x;
          const dy = end.y - start.y;
          const len = Math.hypot(dx, dy);
          if (len > 4) {
            const ux = dx / len;
            const uy = dy / len;
            const headLen = 9.5;
            const halfW = 3.6;
            const bx = end.x - ux * headLen;
            const by = end.y - uy * headLen;
            g.save();
            g.setLineDash([]);
            g.fillStyle = g.strokeStyle;
            g.beginPath();
            g.moveTo(end.x, end.y);
            g.lineTo(bx - uy * halfW, by + ux * halfW);
            g.lineTo(bx + uy * halfW, by - ux * halfW);
            g.closePath();
            g.fill();
            g.restore();
          }
        }
        if (isActiveStep && progress < 1) {
          tracker.cursorTip = end;
        }
      } else if (p.type === 'circle') {
        const c = w2s({ x: p.cx, y: p.cy });
        const rPx = p.r * baseScale;
        const endAngleRad = -degToRad(360 * progress);
        g.beginPath();
        g.arc(c.x, c.y, rPx, 0, endAngleRad, true);
        g.stroke();
        if (isActiveStep && progress < 1) {
          const tip = w2s(polar({ x: p.cx, y: p.cy }, p.r, 360 * progress));
          tracker.compassArc = { cx: c.x, cy: c.y, tip };
        }
      } else if (p.type === 'arc') {
        const c = w2s({ x: p.cx, y: p.cy });
        const rPx = p.r * baseScale;
        const ccw = p.ccw ?? true;
        const sweep = arcSweepDeg(p.startAngle, p.endAngle, ccw);
        const curAngle = p.startAngle + sweep * progress;
        const startScreenRad = -degToRad(p.startAngle);
        const endScreenRad = -degToRad(curAngle);
        g.beginPath();
        g.arc(c.x, c.y, rPx, startScreenRad, endScreenRad, ccw);
        g.stroke();
        if (isActiveStep && progress < 1) {
          const tip = w2s(polar({ x: p.cx, y: p.cy }, p.r, curAngle));
          tracker.compassArc = { cx: c.x, cy: c.y, tip };
        }
      } else if (p.type === 'polygon') {
        if (p.points.length >= 2) {
          g.beginPath();
          const p0 = w2s(p.points[0]);
          g.moveTo(p0.x, p0.y);
          for (let i = 1; i < p.points.length; i++) {
            const pt = w2s(p.points[i]);
            g.lineTo(pt.x, pt.y);
          }
          g.closePath();
          if (p.fill) {
            g.fillStyle = p.fill;
            g.fill();
          }
          g.stroke();
        }
      } else if (p.type === 'point') {
        if (progress >= 0.45) {
          const sp = w2s({ x: p.x, y: p.y });
          g.setLineDash([]);
          g.fillStyle = '#FFFFFF';
          g.beginPath();
          g.arc(sp.x, sp.y, 4.3, 0, Math.PI * 2);
          g.fill();
          g.fillStyle = isActiveStep && progress < 1 ? '#DC2626' : '#0F172A';
          g.beginPath();
          g.arc(sp.x, sp.y, 2.8, 0, Math.PI * 2);
          g.fill();

          if (showLabels && p.label) {
            g.font = '600 12px "IBM Plex Mono", monospace';
            g.textAlign = 'center';
            g.textBaseline = 'middle';
            const lx = sp.x + (p.dx ?? 4) * 2.2;
            const ly = sp.y - (p.dy ?? 4) * 2.2;
            g.strokeStyle = 'rgba(255, 255, 255, 0.92)';
            g.lineWidth = 3.5;
            g.strokeText(p.label, lx, ly);
            g.fillStyle = '#0F172A';
            g.fillText(p.label, lx, ly);
          }
        }
      } else if (p.type === 'label' && showLabels && progress >= 0.35) {
        const sp = w2s({ x: p.x, y: p.y });
        g.setLineDash([]);
        g.font =
          p.variant === 'title'
            ? '700 13px "Plus Jakarta Sans", sans-serif'
            : p.variant === 'axis'
            ? '700 12px "IBM Plex Mono", monospace'
            : '500 11px "IBM Plex Mono", monospace';
        g.textAlign = p.align ?? 'center';
        g.textBaseline = 'middle';
        g.strokeStyle = 'rgba(255, 255, 255, 0.92)';
        g.lineWidth = 3.5;
        g.strokeText(p.text, sp.x, sp.y);
        g.fillStyle =
          p.variant === 'dim'
            ? '#0284C7'
            : p.variant === 'axis'
            ? '#0F172A'
            : '#334155';
        g.fillText(p.text, sp.x, sp.y);
      }

      g.restore();
    }

    // 3. Draw blueprint steps using deterministic step animation engine
    if (blueprint) {
      const frame = computeStepFrame(blueprint.steps, currentStepIndex, stepProgress);
      for (const instr of frame.instructions) {
        drawPrimitive(instr.primitive, instr.progress, instr.isActive);
      }
      if (frame.activeCompass) {
        const sc = w2s({ x: frame.activeCompass.cx, y: frame.activeCompass.cy });
        const stip = w2s(frame.activeCompass.tip);
        tracker.compassArc = { cx: sc.x, cy: sc.y, tip: stip };
      } else if (frame.activeToolTip) {
        tracker.cursorTip = w2s(frame.activeToolTip);
      }
    }

    // 4. Draw user-created assisted entities when in assisted drafting mode
    if (mode === 'assisted') {
      for (const entity of userEntities) {
        drawPrimitive(entity.primitive, 1, false);
      }
    }

    // 5. Draw live animated drafting tools (compass or pencil tip) during guided animation
    if (mode === 'guided' && stepProgress > 0 && stepProgress < 0.99) {
      if (tracker.compassArc) {
        const { cx, cy, tip } = tracker.compassArc;
        const midX = (cx + tip.x) / 2;
        const midY = Math.min(cy, tip.y) - 62;
        g.save();
        g.fillStyle = '#0F172A';
        g.beginPath();
        g.arc(cx, cy, 4, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#334155';
        g.lineWidth = 2.4;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(midX, midY);
        g.lineTo(tip.x, tip.y);
        g.stroke();
        g.beginPath();
        g.moveTo(midX, midY);
        g.lineTo(midX, midY - 14);
        g.stroke();
        g.fillStyle = '#0284C7';
        g.beginPath();
        g.arc(midX, midY, 4.5, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#DC2626';
        g.beginPath();
        g.arc(tip.x, tip.y, 4, 0, Math.PI * 2);
        g.fill();
        g.restore();
      } else if (tracker.cursorTip) {
        g.save();
        g.strokeStyle = '#0F172A';
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(tracker.cursorTip.x, tracker.cursorTip.y);
        g.lineTo(tracker.cursorTip.x + 18, tracker.cursorTip.y - 32);
        g.stroke();
        g.fillStyle = '#DC2626';
        g.beginPath();
        g.arc(tracker.cursorTip.x, tracker.cursorTip.y, 4, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    }

    // 6. Assisted mode rubber-band preview & snap reticle
    if (mode === 'assisted') {
      const target = snapInfo.point;
      const previewStyle = getStrokeConfig(activeLineStyle);

      if (anchorPts.length >= 1) {
        const a0 = anchorPts[0];
        const s0 = w2s(a0);
        const sTarget = w2s(target);

        ctx.save();
        ctx.strokeStyle = activeTool === 'measure' ? '#0284C7' : previewStyle.color;
        ctx.lineWidth = previewStyle.width;
        ctx.setLineDash([5, 4]);

        if (activeTool === 'line' || activeTool === 'measure') {
          ctx.beginPath();
          ctx.moveTo(s0.x, s0.y);
          ctx.lineTo(sTarget.x, sTarget.y);
          ctx.stroke();
        } else if (activeTool === 'circle') {
          const rPx = dist(a0, target) * baseScale;
          ctx.beginPath();
          ctx.arc(s0.x, s0.y, rPx, 0, Math.PI * 2);
          ctx.stroke();
        } else if (activeTool === 'arc') {
          if (anchorPts.length === 1) {
            const rPx = dist(a0, target) * baseScale;
            ctx.beginPath();
            ctx.arc(s0.x, s0.y, rPx, 0, Math.PI * 2);
            ctx.stroke();
          } else if (anchorPts.length === 2) {
            const r = dist(a0, anchorPts[1]);
            const startA = angleDeg(a0, anchorPts[1]);
            const endA = angleDeg(a0, target);
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(s0.x, s0.y, r * baseScale, -degToRad(startA), -degToRad(endA), true);
            ctx.stroke();
          }
        } else if (activeTool === 'rect') {
          const wPx = sTarget.x - s0.x;
          const hPx = sTarget.y - s0.y;
          ctx.strokeRect(s0.x, s0.y, wPx, hPx);
        }
        ctx.restore();
      }

      // Completed measurement overlay
      if (measureResult && activeTool === 'measure') {
        const sa = w2s(measureResult.a);
        const sb = w2s(measureResult.b);
        const len = dist(measureResult.a, measureResult.b);
        const ang = angleDeg(measureResult.a, measureResult.b);
        ctx.save();
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(sa.x, sa.y);
        ctx.lineTo(sb.x, sb.y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#0F172A';
        ctx.font = '600 12px "IBM Plex Mono", monospace';
        ctx.fillText(
          `${len.toFixed(1)} mm · ${ang.toFixed(1)}°`,
          (sa.x + sb.x) / 2,
          (sa.y + sb.y) / 2 - 12
        );
        ctx.restore();
      }

      // Snap reticle
      if (snapInfo.kind !== 'free') {
        const sp = w2s(target);
        ctx.save();
        ctx.strokeStyle =
          snapInfo.kind === 'intersection'
            ? '#DC2626'
            : snapInfo.kind === 'angle'
            ? '#059669'
            : '#0284C7';
        ctx.lineWidth = 1.8;
        if (snapInfo.kind === 'vertex') {
          ctx.strokeRect(sp.x - 5, sp.y - 5, 10, 10);
        } else if (snapInfo.kind === 'midpoint') {
          ctx.beginPath();
          ctx.moveTo(sp.x, sp.y - 6);
          ctx.lineTo(sp.x + 6, sp.y);
          ctx.lineTo(sp.x, sp.y + 6);
          ctx.lineTo(sp.x - 6, sp.y);
          ctx.closePath();
          ctx.stroke();
        } else if (snapInfo.kind === 'intersection') {
          ctx.beginPath();
          ctx.moveTo(sp.x - 5, sp.y - 5);
          ctx.lineTo(sp.x + 5, sp.y + 5);
          ctx.moveTo(sp.x + 5, sp.y - 5);
          ctx.lineTo(sp.x - 5, sp.y + 5);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 4.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    ctx.restore();
  }, [
    blueprint,
    currentStepIndex,
    stepProgress,
    showConstruction,
    showLabels,
    showGrid,
    mode,
    activeTool,
    activeLineStyle,
    userEntities,
    anchorPts,
    snapInfo,
    measureResult,
    size,
    baseScale,
    viewCenter,
  ]);

  function getCanvasLocalPoint(e: React.MouseEvent<HTMLCanvasElement>): Point2D {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  function handleMouseMove(e: React.MouseEvent<HTMLCanvasElement>) {
    if (isPanning && panDragRef.current) {
      const dx = e.clientX - panDragRef.current.startX;
      const dy = e.clientY - panDragRef.current.startY;
      onPanChange({
        x: panDragRef.current.origPan.x + dx,
        y: panDragRef.current.origPan.y + dy,
      });
      return;
    }
    const local = getCanvasLocalPoint(e);
    const world = screenToWorld(local.x, local.y);
    setCursorWorld(world);

    if (mode === 'assisted') {
      const snapRadiusMm = 10 / baseScale;
      const anchor = anchorPts.length > 0 ? anchorPts[0] : null;
      setSnapInfo(snapPoint(world, allSnapPrimitives, snap, snapRadiusMm, anchor));
    }
  }

  function handleMouseDown(e: React.MouseEvent<HTMLCanvasElement>) {
    if (e.button === 1 || (mode === 'guided' && e.button === 0) || (mode === 'assisted' && activeTool === 'select')) {
      setIsPanning(true);
      panDragRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        origPan: panOffset,
      };
      return;
    }

    if (mode !== 'assisted' || e.button !== 0) return;
    const local = getCanvasLocalPoint(e);
    const world = screenToWorld(local.x, local.y);
    const snapRadiusMm = 10 / baseScale;
    const anchor = anchorPts.length > 0 ? anchorPts[0] : null;
    const snapped = snapPoint(world, allSnapPrimitives, snap, snapRadiusMm, anchor).point;

    if (activeTool === 'erase') {
      const tol = 8 / baseScale;
      for (let i = userEntities.length - 1; i >= 0; i--) {
        if (hitTestPrimitive(world, userEntities[i].primitive, tol)) {
          onDeleteUserEntity(userEntities[i].id);
          break;
        }
      }
      return;
    }

    if (activeTool === 'point') {
      onAddUserEntities([
        {
          type: 'point',
          x: snapped.x,
          y: snapped.y,
          label: `P${pointCounter}`,
          dx: 4,
          dy: 4,
        },
      ]);
      setPointCounter((c) => c + 1);
      return;
    }

    if (activeTool === 'line') {
      if (anchorPts.length === 0) {
        setAnchorPts([snapped]);
      } else {
        const a = anchorPts[0];
        if (dist(a, snapped) > 0.5) {
          onAddUserEntities([
            {
              type: 'line',
              x1: a.x,
              y1: a.y,
              x2: snapped.x,
              y2: snapped.y,
              style: activeLineStyle,
            },
          ]);
        }
        setAnchorPts([]);
      }
      return;
    }

    if (activeTool === 'circle') {
      if (anchorPts.length === 0) {
        setAnchorPts([snapped]);
      } else {
        const c = anchorPts[0];
        const r = dist(c, snapped);
        if (r > 0.5) {
          onAddUserEntities([
            { type: 'circle', cx: c.x, cy: c.y, r, style: activeLineStyle },
          ]);
        }
        setAnchorPts([]);
      }
      return;
    }

    if (activeTool === 'arc') {
      if (anchorPts.length < 2) {
        setAnchorPts([...anchorPts, snapped]);
      } else {
        const c = anchorPts[0];
        const pStart = anchorPts[1];
        const r = dist(c, pStart);
        if (r > 0.5) {
          onAddUserEntities([
            {
              type: 'arc',
              cx: c.x,
              cy: c.y,
              r,
              startAngle: angleDeg(c, pStart),
              endAngle: angleDeg(c, snapped),
              ccw: true,
              style: activeLineStyle,
            },
          ]);
        }
        setAnchorPts([]);
      }
      return;
    }

    if (activeTool === 'rect') {
      if (anchorPts.length === 0) {
        setAnchorPts([snapped]);
      } else {
        const a = anchorPts[0];
        const b = snapped;
        if (Math.abs(b.x - a.x) > 0.5 && Math.abs(b.y - a.y) > 0.5) {
          onAddUserEntities([
            { type: 'line', x1: a.x, y1: a.y, x2: b.x, y2: a.y, style: activeLineStyle },
            { type: 'line', x1: b.x, y1: a.y, x2: b.x, y2: b.y, style: activeLineStyle },
            { type: 'line', x1: b.x, y1: b.y, x2: a.x, y2: b.y, style: activeLineStyle },
            { type: 'line', x1: a.x, y1: b.y, x2: a.x, y2: a.y, style: activeLineStyle },
          ]);
        }
        setAnchorPts([]);
      }
      return;
    }

    if (activeTool === 'measure') {
      if (anchorPts.length === 0) {
        setAnchorPts([snapped]);
        setMeasureResult(null);
      } else {
        setMeasureResult({ a: anchorPts[0], b: snapped });
        setAnchorPts([]);
      }
    }
  }

  function handleMouseUp() {
    setIsPanning(false);
    panDragRef.current = null;
  }

  const liveVector =
    mode === 'assisted' && anchorPts.length >= 1
      ? {
          len: dist(anchorPts[0], snapInfo.point),
          ang: angleDeg(anchorPts[0], snapInfo.point),
        }
      : null;

  return (
    <div className="flex-1 min-h-[340px] bg-[#ECEAE2] p-2 sm:p-3 flex flex-col overflow-hidden select-none">
      <div
        ref={containerRef}
        className="relative flex-1 bg-white rounded-xl border border-slate-300/85 shadow-xs overflow-hidden"
        data-testid="drafting-stage"
        data-mode={mode}
        data-step={currentStepIndex + 1}
        data-total-steps={blueprint?.steps.length ?? 0}
        data-user-elements={userEntities.length}
        data-category={blueprint?.category ?? 'custom'}
      >
        <canvas
          ref={canvasRef}
          data-testid="drafting-canvas"
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={(e) => {
            e.preventDefault();
            onZoomWheel(e.deltaY);
          }}
          className={`w-full h-full block ${
            isPanning || (mode === 'assisted' && activeTool === 'select')
              ? 'cursor-grab'
              : mode === 'assisted'
              ? 'cursor-crosshair'
              : 'cursor-default'
          }`}
        />

        {/* Top-left title block inside sheet */}
        {blueprint && (
          <div className="pointer-events-none absolute top-3 left-3 bg-white/94 backdrop-blur-xs border border-slate-200 border-l-2 border-l-sky-600 rounded-lg px-3 py-2 max-w-md shadow-2xs">
            <div className="text-xs font-semibold text-slate-900 leading-tight">
              {blueprint.title}
            </div>
            <div className="mt-0.5 text-[11px] text-slate-500 leading-tight">
              {blueprint.subtitle}
            </div>
          </div>
        )}

        {/* Bottom-left coordinate & live drafting HUD */}
        <div className="pointer-events-none absolute bottom-3 left-3 bg-white/94 backdrop-blur-xs border border-slate-200 rounded-lg px-3 py-1.5 flex items-center gap-3 text-xs font-mono tabular-nums text-slate-700 shadow-2xs">
          <span>
            X: {(mode === 'assisted' ? snapInfo.point.x : cursorWorld.x).toFixed(1)} mm
          </span>
          <span>
            Y: {(mode === 'assisted' ? snapInfo.point.y : cursorWorld.y).toFixed(1)} mm
          </span>
          {mode === 'assisted' && (
            <>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <span className="font-sans font-medium text-sky-800">{snapInfo.label}</span>
            </>
          )}
          {liveVector && (
            <>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <span className="text-slate-950 font-semibold">
                L: {liveVector.len.toFixed(1)} mm · {liveVector.ang.toFixed(1)}°
              </span>
            </>
          )}
        </div>

        {/* Bottom-right line legend */}
        <div className="pointer-events-none hidden sm:flex absolute bottom-3 right-3 bg-white/94 backdrop-blur-xs border border-slate-200 rounded-lg px-3 py-1.5 items-center gap-3 text-[11px] text-slate-600 shadow-2xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0 border-t border-sky-600/75" />
            Costruzione
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-flex items-center">
              <span className="w-3 h-0 border-t-[1.5px] border-slate-800" />
              <span className="w-0 h-0 border-y-[3px] border-y-transparent border-l-[5px] border-l-slate-800" />
            </span>
            Assi XYZ
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0 border-t-[2.5px] border-slate-900" />
            Spigolo in vista
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-4 h-0 border-t-[1.5px] border-dashed border-slate-600" />
            Nascosto
          </span>
        </div>
      </div>
    </div>
  );
}
