export type Point2D = {
  x: number;
  y: number;
};

export type LineStyle =
  | 'construction'
  | 'final'
  | 'hidden'
  | 'axis'
  | 'coord-axis'
  | 'highlight';

export type ToolType =
  | 'compass'
  | 'ruler'
  | 'set-square'
  | 'pencil-thin'
  | 'pencil-thick'
  | 'dashed'
  | 'centerline';

export type Primitive =
  | {
      type: 'line';
      x1: number;
      y1: number;
      x2: number;
      y2: number;
      style: LineStyle;
      arrowEnd?: boolean;
      id?: string;
    }
  | {
      type: 'circle';
      cx: number;
      cy: number;
      r: number;
      style: LineStyle;
      id?: string;
    }
  | {
      type: 'arc';
      cx: number;
      cy: number;
      r: number;
      startAngle: number;
      endAngle: number;
      ccw?: boolean;
      style: LineStyle;
      id?: string;
    }
  | {
      type: 'point';
      x: number;
      y: number;
      label?: string;
      dx?: number;
      dy?: number;
      style?: LineStyle;
      id?: string;
    }
  | {
      type: 'polygon';
      points: Point2D[];
      style: LineStyle;
      fill?: string;
      id?: string;
    }
  | {
      type: 'label';
      x: number;
      y: number;
      text: string;
      align?: 'left' | 'center' | 'right';
      variant?: 'title' | 'axis' | 'dim' | 'point';
      id?: string;
    };

export interface ConstructionStep {
  id: string;
  title: string;
  instruction: string;
  tool: ToolType;
  primitives: Primitive[];
  compassHint?: {
    cx: number;
    cy: number;
    r: number;
    startAngle: number;
    endAngle: number;
    ccw?: boolean;
  };
}

export type ConstructionCategory =
  | 'poligoni-lato'
  | 'poligoni-circonferenza'
  | 'motivi-decorativi'
  | 'proiezioni-ortogonali'
  | 'assonometrie';

export interface ConstructionParamDef {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
}

export interface ConstructionSummary {
  id: string;
  title: string;
  category: ConstructionCategory;
  subtitle: string;
  difficulty: 'Base' | 'Intermedio' | 'Avanzato';
  wikiTopic: string;
  paramDefs: ConstructionParamDef[];
}

export interface ConstructionBlueprint extends ConstructionSummary {
  params: Record<string, number>;
  viewBox: {
    width: number;
    height: number;
    offsetX?: number;
    offsetY?: number;
  };
  steps: ConstructionStep[];
  source: 'archive' | 'ai-generated' | 'parametric';
}

export type AssistedTool =
  | 'select'
  | 'point'
  | 'line'
  | 'circle'
  | 'arc'
  | 'rect'
  | 'measure'
  | 'erase';

export interface SnapSettings {
  grid: boolean;
  vertices: boolean;
  midpoints: boolean;
  intersections: boolean;
  angles: boolean;
  gridStep: number;
}

export interface SnapResult {
  point: Point2D;
  kind: 'intersection' | 'vertex' | 'midpoint' | 'angle' | 'grid' | 'free';
  label: string;
  snappedAngle?: number;
}

export interface UserEntity {
  id: string;
  primitive: Primitive;
}

export interface ExternalReference {
  topic: string;
  title: string;
  summary: string;
  pageUrl: string | null;
  images: Array<{
    title: string;
    url: string;
    descriptionUrl: string;
  }>;
  source: 'wikipedia-it' | 'wikimedia-commons';
}
