import { arcSweepDeg, degToRad, polar } from './math.ts';
import type { ConstructionBlueprint, LineStyle, Primitive, UserEntity } from './types.ts';

function strokeForStyle(style: LineStyle | undefined) {
  switch (style) {
    case 'final':
      return { stroke: '#0F172A', strokeWidth: 0.78, dash: '' };
    case 'hidden':
      return { stroke: '#334155', strokeWidth: 0.46, dash: '2.2,1.6' };
    case 'axis':
      return { stroke: '#475569', strokeWidth: 0.35, dash: '4.5,1.5,0.8,1.5' };
    case 'coord-axis':
      return { stroke: '#334155', strokeWidth: 0.45, dash: '' };
    case 'highlight':
      return { stroke: '#DC2626', strokeWidth: 0.65, dash: '' };
    case 'construction':
    default:
      return {
        stroke: '#3882B8',
        strokeWidth: 0.28,
        dash: '',
      };
  }
}

export function buildSvgDocument(
  blueprint: ConstructionBlueprint | null,
  visibleSteps: number,
  userEntities: UserEntity[],
  showConstruction: boolean,
  showLabels: boolean
): string {
  const vbW = blueprint?.viewBox.width ?? 200;
  const vbH = blueprint?.viewBox.height ?? 160;
  const offX = blueprint?.viewBox.offsetX ?? 0;
  const offY = blueprint?.viewBox.offsetY ?? 0;
  const minX = -vbW / 2 + offX;
  const minY = -vbH / 2 - offY;

  const primitives: Primitive[] = [];
  if (blueprint) {
    for (let i = 0; i < Math.min(visibleSteps, blueprint.steps.length); i++) {
      primitives.push(...blueprint.steps[i].primitives);
    }
  }
  for (const e of userEntities) {
    primitives.push(e.primitive);
  }

  const elements: string[] = [];
  for (const p of primitives) {
    const style = 'style' in p ? p.style : 'construction';
    if (!showConstruction && style === 'construction') continue;
    const s = strokeForStyle(style);
    const dashAttr = s.dash ? ` stroke-dasharray="${s.dash}"` : '';

    if (p.type === 'line') {
      elements.push(
        `<line x1="${p.x1.toFixed(2)}" y1="${(-p.y1).toFixed(2)}" x2="${p.x2.toFixed(2)}" y2="${(-p.y2).toFixed(2)}" stroke="${s.stroke}" stroke-width="${s.strokeWidth}" stroke-linecap="round"${dashAttr} />`
      );
      if (p.arrowEnd) {
        const dx = p.x2 - p.x1;
        const dy = -(p.y2 - p.y1);
        const len = Math.hypot(dx, dy);
        if (len > 1e-3) {
          const ux = dx / len;
          const uy = dy / len;
          const arrowLen = 3.2;
          const arrowHalfW = 1.25;
          const tipX = p.x2;
          const tipY = -p.y2;
          const bx = tipX - ux * arrowLen;
          const by = tipY - uy * arrowLen;
          const p1x = bx - uy * arrowHalfW;
          const p1y = by + ux * arrowHalfW;
          const p2x = bx + uy * arrowHalfW;
          const p2y = by - ux * arrowHalfW;
          elements.push(
            `<polygon points="${tipX.toFixed(2)},${tipY.toFixed(2)} ${p1x.toFixed(2)},${p1y.toFixed(2)} ${p2x.toFixed(2)},${p2y.toFixed(2)}" fill="${s.stroke}" />`
          );
        }
      }
    } else if (p.type === 'circle') {
      elements.push(
        `<circle cx="${p.cx.toFixed(2)}" cy="${(-p.cy).toFixed(2)}" r="${p.r.toFixed(2)}" fill="none" stroke="${s.stroke}" stroke-width="${s.strokeWidth}"${dashAttr} />`
      );
    } else if (p.type === 'arc') {
      const ccw = p.ccw ?? true;
      const sweep = arcSweepDeg(p.startAngle, p.endAngle, ccw);
      if (Math.abs(sweep) >= 359.9) {
        elements.push(
          `<circle cx="${p.cx.toFixed(2)}" cy="${(-p.cy).toFixed(2)}" r="${p.r.toFixed(2)}" fill="none" stroke="${s.stroke}" stroke-width="${s.strokeWidth}"${dashAttr} />`
        );
      } else {
        const startPt = polar({ x: p.cx, y: p.cy }, p.r, p.startAngle);
        const endPt = polar({ x: p.cx, y: p.cy }, p.r, p.endAngle);
        const largeArc = Math.abs(sweep) > 180 ? 1 : 0;
        // In SVG Y-down, math CCW is SVG sweep-flag 0
        const sweepFlag = ccw ? 0 : 1;
        elements.push(
          `<path d="M ${startPt.x.toFixed(2)} ${(-startPt.y).toFixed(2)} A ${p.r.toFixed(2)} ${p.r.toFixed(2)} 0 ${largeArc} ${sweepFlag} ${endPt.x.toFixed(2)} ${(-endPt.y).toFixed(2)}" fill="none" stroke="${s.stroke}" stroke-width="${s.strokeWidth}" stroke-linecap="round"${dashAttr} />`
        );
      }
      void degToRad;
    } else if (p.type === 'point') {
      elements.push(
        `<circle cx="${p.x.toFixed(2)}" cy="${(-p.y).toFixed(2)}" r="0.9" fill="#0F172A" />`
      );
      if (showLabels && p.label) {
        const lx = p.x + (p.dx ?? 4);
        const ly = -(p.y + (p.dy ?? 4));
        elements.push(
          `<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" font-family="IBM Plex Mono, monospace" font-size="3.6" font-weight="600" fill="#1E293B">${p.label}</text>`
        );
      }
    } else if (p.type === 'label' && showLabels) {
      const anchor = p.align === 'right' ? 'end' : p.align === 'left' ? 'start' : 'middle';
      elements.push(
        `<text x="${p.x.toFixed(2)}" y="${(-p.y).toFixed(2)}" text-anchor="${anchor}" font-family="IBM Plex Mono, monospace" font-size="3.6" font-weight="600" fill="#334155">${p.text}</text>`
      );
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${vbW} ${vbH}" width="100%" height="100%">
  <rect x="${minX}" y="${minY}" width="${vbW}" height="${vbH}" fill="#FFFFFF" />
  ${elements.join('\n  ')}
</svg>`;
}
