/** Node shape: with color, it tells types apart without relying on color alone. */
export type Shape = 'circle' | 'square' | 'diamond';

export interface MapNode {
  id: string;
  label: string;
  /** Any canvas color. The library has none of its own. */
  color: string;
  /** Radius in world units. Default 6. */
  radius?: number;
  shape?: Shape;
  /** The label stays visible; the others show on hover or selection. */
  alwaysLabel?: boolean;
}

export interface MapEdge {
  source: string;
  target: string;
}

/** Colors of everything that is not a node, and the label font. */
export interface MapStyle {
  edge: string;
  edgeLit: string;
  label: string;
  /** Outline around the labels, usually the background color. */
  halo: string;
  /** Ring around the selected node. */
  ring: string;
  /** Canvas font for the labels. Default '12px sans-serif'. */
  font?: string;
  /** Opacity of what is outside the highlight. Default 0.15. */
  dim?: number;
}

export interface Point {
  x: number;
  y: number;
}

/** Screen = world × k + (x, y). */
export interface Camera {
  x: number;
  y: number;
  k: number;
}

/** Edges of the canvas covered by something else, in px. */
export interface Inset {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
