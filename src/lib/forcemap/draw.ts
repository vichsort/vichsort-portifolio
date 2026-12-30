import type { Body } from './physics.ts';
import type { Camera, MapNode, MapStyle, Shape } from './types.ts';

export interface Scene {
  /** Canvas size in CSS px, and device pixels per CSS px. */
  width: number;
  height: number;
  dpr: number;
  camera: Camera;
  bodies: Body[];
  nodes: Map<string, MapNode>;
  links: Array<[Body, Body]>;
  style: MapStyle;
  selected: string | null;
  /** Highlighted nodes (the focus and its neighbors); null with no focus. */
  lit: Set<string> | null;
  /** The only nodes drawn (local graph); null draws all. */
  visible: Set<string> | null;
}

/** The canvas calls draw uses: a real context or a stand-in in the tests. */
export type Ctx = Pick<
  CanvasRenderingContext2D,
  | 'setTransform'
  | 'clearRect'
  | 'save'
  | 'restore'
  | 'translate'
  | 'scale'
  | 'beginPath'
  | 'moveTo'
  | 'lineTo'
  | 'arc'
  | 'rect'
  | 'closePath'
  | 'fill'
  | 'stroke'
  | 'strokeText'
  | 'fillText'
  | 'globalAlpha'
  | 'fillStyle'
  | 'strokeStyle'
  | 'lineWidth'
  | 'lineJoin'
  | 'font'
  | 'textAlign'
  | 'textBaseline'
>;

// Same area as the circle of the same radius, so no shape looks bigger
const SQUARE = Math.sqrt(Math.PI) / 2;
const DIAMOND = Math.sqrt(Math.PI / 2);

function shapePath(ctx: Ctx, shape: Shape, x: number, y: number, r: number) {
  ctx.beginPath();
  if (shape === 'square') {
    const h = r * SQUARE;
    ctx.rect(x - h, y - h, h * 2, h * 2);
  } else if (shape === 'diamond') {
    const d = r * DIAMOND;
    ctx.moveTo(x, y - d);
    ctx.lineTo(x + d, y);
    ctx.lineTo(x, y + d);
    ctx.lineTo(x - d, y);
    ctx.closePath();
  } else {
    ctx.arc(x, y, r, 0, Math.PI * 2);
  }
}

/** Whether a node's name is drawn. */
export const labelShown = (scene: Scene, id: string): boolean =>
  Boolean(scene.nodes.get(id)?.alwaysLabel) ||
  id === scene.selected ||
  Boolean(scene.lit?.has(id));

/** Draws one frame: links and nodes in world space, labels in screen space. */
export function draw(ctx: Ctx, scene: Scene): void {
  const { camera: cam, style, lit, visible } = scene;
  const dim = style.dim ?? 0.15;
  const shown = (id: string) => !visible || visible.has(id);
  const isLit = (id: string) => !lit || lit.has(id);

  ctx.setTransform(scene.dpr, 0, 0, scene.dpr, 0, 0);
  ctx.clearRect(0, 0, scene.width, scene.height);

  ctx.save();
  ctx.translate(cam.x, cam.y);
  ctx.scale(cam.k, cam.k);

  // Links: the dim ones first, the highlighted on top
  ctx.lineWidth = 1 / cam.k;
  for (const pass of [false, true]) {
    ctx.strokeStyle = pass ? style.edgeLit : style.edge;
    ctx.globalAlpha = lit && !pass ? dim : 1;
    ctx.beginPath();
    for (const [a, b] of scene.links) {
      if (!shown(a.id) || !shown(b.id)) continue;
      const on = Boolean(lit) && lit!.has(a.id) && lit!.has(b.id);
      if (on !== pass) continue;
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
  }

  // Nodes: same order, so a highlighted node is never under a dim one
  for (const pass of [false, true]) {
    for (const body of scene.bodies) {
      if (!shown(body.id) || isLit(body.id) !== pass) continue;
      const node = scene.nodes.get(body.id)!;
      ctx.globalAlpha = pass ? 1 : dim;
      ctx.fillStyle = node.color;
      shapePath(ctx, node.shape ?? 'circle', body.x, body.y, body.radius);
      ctx.fill();
      if (body.id === scene.selected) {
        ctx.strokeStyle = style.ring;
        ctx.lineWidth = 2 / cam.k;
        shapePath(
          ctx,
          node.shape ?? 'circle',
          body.x,
          body.y,
          body.radius + 3 / cam.k,
        );
        ctx.stroke();
      }
    }
  }
  ctx.restore();

  // Labels at a fixed size on screen, under the node
  ctx.font = style.font ?? '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = style.halo;
  ctx.fillStyle = style.label;
  for (const body of scene.bodies) {
    if (!shown(body.id) || !labelShown(scene, body.id)) continue;
    const x = body.x * cam.k + cam.x;
    const y = (body.y + body.radius) * cam.k + cam.y + 4;
    const text = scene.nodes.get(body.id)!.label;
    ctx.globalAlpha = isLit(body.id) ? 1 : dim;
    ctx.strokeText(text, x, y);
    ctx.fillText(text, x, y);
  }
  ctx.globalAlpha = 1;
}
