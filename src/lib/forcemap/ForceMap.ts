import {
  boundsOf,
  fit,
  lerpCamera,
  panBy,
  toScreen,
  toWorld,
  zoomAt,
} from './camera.ts';
import { draw, type Ctx, type Scene } from './draw.ts';
import {
  createGestures,
  type Gestures,
  type Intent,
  type PointerInput,
} from './gestures.ts';
import { nodeAt } from './hit.ts';
import { directionOf, nodeNearest, nodeToward } from './keys.ts';
import {
  createPhysics,
  type Body,
  type Physics,
  type PhysicsOptions,
} from './physics.ts';
import { adjacency, neighborhood, type Adjacency } from './topology.ts';
import type {
  Camera,
  Inset,
  MapEdge,
  MapNode,
  MapStyle,
  Point,
} from './types.ts';

export interface MapEvents {
  /** A tap or click selected a node, or cleared the selection (null). */
  select: string | null;
  /** Double click or double tap on a node. */
  open: string;
  /** Right click or long press on a node; x and y in client coordinates. */
  context: { id: string; x: number; y: number };
  /** The mouse entered a node, or left it (null). */
  hover: string | null;
  /**
   * Cooperative mode only: the wheel without Ctrl ('wheel') or one finger
   * ('touch') went to the page, not to the map. Time to say how to move it.
   */
  hint: 'wheel' | 'touch';
}

export interface ForceMapOptions {
  nodes: MapNode[];
  edges: MapEdge[];
  style: MapStyle;
  /** false: no animation (camera jumps, the layout does not react to drags). Default true. */
  motion?: boolean;
  /**
   * For a map inside a page that scrolls: the wheel and one finger scroll the
   * page, Ctrl (or ⌘) + wheel and two fingers move the map; `hint` says when
   * the page took a gesture. Default false: every gesture is the map's.
   */
  cooperative?: boolean;
  /** How many links out the highlight and the local graph reach. Default 1. */
  depth?: number;
  /** With a node selected, draws only its neighborhood. Default false. */
  local?: boolean;
  /** Zoom range. Default 0.2 to 4. */
  minZoom?: number;
  maxZoom?: number;
  /** Room around the graph when fitting it to the canvas, in px. Default 32. */
  padding?: number;
  /**
   * Edges of the canvas covered by something else (a panel, a sheet), in px:
   * centering, fitting and zooming use what is left. Default none.
   */
  inset?: Inset;
  physics?: PhysicsOptions;
  /** Frame scheduler. Default requestAnimationFrame. */
  requestFrame?: (callback: (time: number) => void) => number;
  cancelFrame?: (handle: number) => void;
}

type Listeners = { [K in keyof MapEvents]: Set<(value: MapEvents[K]) => void> };

const DEFAULT_RADIUS = 6;
const CAMERA_MS = 300;
/** Smallest target radius on screen, in px: 12 × 2 = 24px under a finger. */
const TARGET = { mouse: 6, touch: 12 };
/** A node chosen from the keyboard closer than this to the edge is brought to the center, in px. */
const EDGE = 48;
const ZOOM_STEP = 1.25;

const edgeKey = (edges: MapEdge[]) =>
  edges.map((e) => `${e.source}\u0000${e.target}`).join('\n');

/**
 * Interactive force-directed map on a canvas: the wheel zooms, dragging the
 * background pans, dragging a node moves it while the rest reacts. Click
 * selects and highlights the neighbors, double click opens, right click (or
 * a long press) asks for a menu. With focus on the canvas, the arrows move
 * between nodes. It only emits events: what selecting or opening means is up
 * to the caller.
 *
 * The caller sizes the canvas with CSS and reports its size through resize().
 */
export class ForceMap {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: Ctx;
  private readonly gestures: Gestures;
  private readonly unbind: () => void;
  private readonly requestFrame: (callback: (time: number) => void) => number;
  private readonly cancelFrame: (handle: number) => void;

  private nodes = new Map<string, MapNode>();
  private edgeKey = '';
  private adj: Adjacency = new Map();
  private physics!: Physics;
  private links: Array<[Body, Body]> = [];
  private style: MapStyle;
  private motion: boolean;
  private depth: number;
  private local: boolean;
  private inset: Required<Inset>;
  private readonly minZoom: number;
  private readonly maxZoom: number;
  private readonly padding: number;
  private readonly cooperative: boolean;
  private readonly physicsOptions: PhysicsOptions;

  private width = 0;
  private height = 0;
  private dpr = 1;
  private camera: Camera = { x: 0, y: 0, k: 1 };
  /** Until the camera is moved, a resize fits the graph again (the page may still be laying out). */
  private autoFit = true;
  private tween: { from: Camera; to: Camera; start: number | null } | null =
    null;
  private selectedId: string | null = null;
  private hovered: string | null = null;
  private dragging: string | null = null;
  private panning = false;
  private lastKind = 'mouse';
  private frame: number | null = null;
  private listeners: Listeners = {
    select: new Set(),
    open: new Set(),
    context: new Set(),
    hover: new Set(),
    hint: new Set(),
  };

  constructor(canvas: HTMLCanvasElement, options: ForceMapOptions) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('forcemap: no 2d context');
    this.canvas = canvas;
    this.ctx = ctx;
    this.style = options.style;
    this.motion = options.motion ?? true;
    this.depth = options.depth ?? 1;
    this.local = options.local ?? false;
    this.inset = { top: 0, right: 0, bottom: 0, left: 0, ...options.inset };
    this.minZoom = options.minZoom ?? 0.2;
    this.maxZoom = options.maxZoom ?? 4;
    this.padding = options.padding ?? 32;
    this.cooperative = options.cooperative ?? false;
    this.physicsOptions = options.physics ?? {};
    this.requestFrame =
      options.requestFrame ?? ((cb) => requestAnimationFrame(cb));
    this.cancelFrame =
      options.cancelFrame ?? ((handle) => cancelAnimationFrame(handle));

    this.build(options.nodes, options.edges);
    this.gestures = createGestures((intent) => this.handle(intent));
    this.unbind = this.bind();
    // Cooperative: one finger is the browser's (scrolling); two are blocked in touchmove
    canvas.style.touchAction = this.cooperative ? 'pan-x pan-y' : 'none';
    canvas.style.cursor = 'grab';
  }

  /**
   * Replaces the graph. Nodes already on the map keep their place; with the
   * same nodes, sizes and edges (a new color or label), nothing moves.
   */
  setData(nodes: MapNode[], edges: MapEdge[]): void {
    const size = (n?: MapNode) => n?.radius ?? DEFAULT_RADIUS;
    const sameShape =
      nodes.length === this.nodes.size &&
      nodes.every(
        (n) => this.nodes.has(n.id) && size(this.nodes.get(n.id)) === size(n),
      ) &&
      edgeKey(edges) === this.edgeKey;
    if (sameShape) {
      this.nodes = new Map(nodes.map((n) => [n.id, n]));
      this.invalidate();
      return;
    }
    this.build(nodes, edges, this.physics.byId);
    if (this.selectedId && !this.nodes.has(this.selectedId))
      this.selectedId = null;
    if (this.hovered && !this.nodes.has(this.hovered)) this.hovered = null;
    this.invalidate();
  }

  setStyle(style: MapStyle): void {
    this.style = style;
    this.invalidate();
  }

  setOptions(
    options: Partial<
      Pick<ForceMapOptions, 'motion' | 'depth' | 'local' | 'inset'>
    >,
  ): void {
    if (options.inset) this.inset = { ...this.inset, ...options.inset };
    this.motion = options.motion ?? this.motion;
    this.depth = options.depth ?? this.depth;
    this.local = options.local ?? this.local;
    if (!this.motion && this.tween) {
      this.camera = this.tween.to;
      this.tween = null;
    }
    this.invalidate();
  }

  get selected(): string | null {
    return this.selectedId;
  }

  /** Selects from outside (a list, the keyboard): emits no event. */
  select(id: string | null, { center = false } = {}): void {
    this.selectedId = id && this.nodes.has(id) ? id : null;
    if (center && this.selectedId) this.centerOn(this.selectedId);
    this.invalidate();
  }

  centerOn(id: string): void {
    const body = this.physics.byId.get(id);
    if (!body || !this.width) return;
    const { k } = this.tween?.to ?? this.camera;
    const center = this.viewCenter();
    this.moveCamera({
      k,
      x: center.x - body.x * k,
      y: center.y - body.y * k,
    });
  }

  /** Centers the node only if it is out of view, or too close to the edge (inset included). */
  reveal(id: string): void {
    const p = this.positionOf(id);
    if (!p || !this.width) return;
    const v = this.view();
    const out =
      p.x < v.x + EDGE ||
      p.y < v.y + EDGE ||
      p.x > v.x + v.width - EDGE ||
      p.y > v.y + v.height - EDGE;
    if (out) this.centerOn(id);
  }

  /** Fits the given nodes, or what is drawn, to the canvas. */
  fit(ids?: Iterable<string>): void {
    const keep = ids ? new Set(ids) : this.visibleSet();
    const bounds = boundsOf(
      keep
        ? this.physics.bodies.filter((b) => keep.has(b.id))
        : this.physics.bodies,
    );
    if (!bounds || !this.width) return;
    this.moveCamera(this.fitted(bounds));
  }

  /** Zooms around the center of the canvas (zoom buttons). */
  zoomBy(factor: number): void {
    const from = this.tween?.to ?? this.camera;
    this.moveCamera(
      zoomAt(from, this.viewCenter(), factor, this.minZoom, this.maxZoom),
    );
  }

  /** Where a node is on the canvas, in CSS px from its top left corner. */
  positionOf(id: string): Point | null {
    const body = this.physics.byId.get(id);
    return body ? toScreen(this.camera, body) : null;
  }

  /**
   * The canvas size in CSS px. The first call fits the graph, and so do the
   * next ones until the camera is moved.
   */
  resize(
    width: number,
    height: number,
    dpr = globalThis.devicePixelRatio || 1,
  ): void {
    if (this.width && !this.autoFit) {
      // The world point at the center stays at the center
      this.camera = panBy(
        this.camera,
        (width - this.width) / 2,
        (height - this.height) / 2,
      );
    }
    const refit = !this.width || this.autoFit;
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    this.canvas.width = Math.round(width * dpr);
    this.canvas.height = Math.round(height * dpr);
    if (refit) {
      const visible = this.visibleSet();
      const bounds = boundsOf(
        visible
          ? this.physics.bodies.filter((b) => visible.has(b.id))
          : this.physics.bodies,
      );
      this.camera = bounds
        ? this.fitted(bounds)
        : { x: width / 2, y: height / 2, k: 1 };
    }
    // Setting the size clears the canvas: draw now, not on the next frame
    this.paint();
  }

  on<K extends keyof MapEvents>(
    type: K,
    listener: (value: MapEvents[K]) => void,
  ): () => void {
    const set = this.listeners[type] as Set<(value: MapEvents[K]) => void>;
    set.add(listener);
    return () => set.delete(listener);
  }

  destroy(): void {
    this.unbind();
    this.gestures.destroy();
    if (this.frame !== null) this.cancelFrame(this.frame);
    this.frame = null;
    for (const set of Object.values(this.listeners)) set.clear();
  }

  private emit<K extends keyof MapEvents>(type: K, value: MapEvents[K]) {
    for (const listener of this.listeners[type]) listener(value);
  }

  private build(
    nodes: MapNode[],
    edges: MapEdge[],
    previous?: Map<string, Body>,
  ) {
    this.nodes = new Map(nodes.map((n) => [n.id, n]));
    this.edgeKey = edgeKey(edges);
    this.adj = adjacency(this.nodes.keys(), edges);
    this.physics = createPhysics(
      nodes.map((n) => ({ id: n.id, radius: n.radius ?? DEFAULT_RADIUS })),
      edges,
      this.physicsOptions,
      previous,
    );
    // The first frame is already the settled layout; animation is only the reaction to a drag
    this.physics.settle();
    const { byId } = this.physics;
    this.links = edges.flatMap((e) => {
      const a = byId.get(e.source);
      const b = byId.get(e.target);
      return a && b && a !== b ? [[a, b] as [Body, Body]] : [];
    });
  }

  private fitted(bounds: NonNullable<ReturnType<typeof boundsOf>>): Camera {
    // A handful of nodes would fill the canvas at the maximum zoom
    const maxK = Math.min(this.maxZoom, 2);
    const v = this.view();
    const camera = fit(bounds, v.width, v.height, this.padding, maxK);
    return { ...camera, x: camera.x + v.x, y: camera.y + v.y };
  }

  /** The part of the canvas left visible by the inset. */
  private view() {
    const { top, right, bottom, left } = this.inset;
    return {
      x: left,
      y: top,
      width: Math.max(this.width - left - right, 1),
      height: Math.max(this.height - top - bottom, 1),
    };
  }

  private viewCenter(): Point {
    const v = this.view();
    return { x: v.x + v.width / 2, y: v.y + v.height / 2 };
  }

  private visibleSet(): Set<string> | null {
    return this.local && this.selectedId
      ? neighborhood(this.adj, this.selectedId, this.depth)
      : null;
  }

  private litSet(): Set<string> | null {
    const focus = this.dragging ?? this.hovered ?? this.selectedId;
    return focus ? neighborhood(this.adj, focus, this.depth) : null;
  }

  private hit(p: Point, kind: string): string | null {
    const visible = this.visibleSet();
    const bodies = visible
      ? this.physics.bodies.filter((b) => visible.has(b.id))
      : this.physics.bodies;
    const target = kind === 'mouse' ? TARGET.mouse : TARGET.touch;
    return nodeAt(bodies, toWorld(this.camera, p), target / this.camera.k);
  }

  private setHover(id: string | null) {
    if (id === this.hovered) return;
    this.hovered = id;
    this.canvas.style.cursor = id ? 'pointer' : 'grab';
    this.emit('hover', id);
    this.invalidate();
  }

  private moveCamera(to: Camera) {
    this.autoFit = false;
    if (this.motion) {
      this.tween = { from: this.camera, to, start: null };
    } else {
      this.tween = null;
      this.camera = to;
    }
    this.invalidate();
  }

  private stopCamera() {
    this.autoFit = false;
    this.tween = null;
  }

  private handle(intent: Intent) {
    switch (intent.type) {
      case 'tap': {
        const id = this.hit(intent, intent.kind);
        if (id !== this.selectedId) {
          this.selectedId = id;
          this.emit('select', id);
          this.invalidate();
        }
        break;
      }
      case 'doubletap': {
        const id = this.hit(intent, intent.kind);
        if (id) this.emit('open', id);
        break;
      }
      case 'longpress': {
        const id = this.hit(intent, intent.kind);
        if (!id) break;
        const rect = this.canvas.getBoundingClientRect();
        this.emit('context', {
          id,
          x: intent.x + rect.left,
          y: intent.y + rect.top,
        });
        break;
      }
      case 'dragstart': {
        // One finger is the page's: the browser scrolls and cancels the pointer
        if (this.cooperative && intent.kind !== 'mouse') {
          this.emit('hint', 'touch');
          break;
        }
        const id = this.hit(intent, intent.kind);
        this.stopCamera();
        if (id) {
          this.dragging = id;
          this.physics.hold(id, toWorld(this.camera, intent));
          if (this.motion) this.physics.heat(0.3);
        } else {
          this.panning = true;
        }
        this.canvas.style.cursor = 'grabbing';
        this.invalidate();
        break;
      }
      case 'drag':
        if (this.dragging) {
          this.physics.hold(this.dragging, toWorld(this.camera, intent));
        } else if (this.panning) {
          this.camera = panBy(this.camera, intent.dx, intent.dy);
        }
        this.invalidate();
        break;
      case 'dragend':
        if (this.dragging) {
          this.physics.release(this.dragging);
          if (this.motion) this.physics.heat(0);
          this.dragging = null;
        }
        this.panning = false;
        this.canvas.style.cursor = this.hovered ? 'pointer' : 'grab';
        this.invalidate();
        break;
      case 'pinch':
        this.stopCamera();
        this.camera = zoomAt(
          panBy(this.camera, intent.dx, intent.dy),
          intent,
          intent.scale,
          this.minZoom,
          this.maxZoom,
        );
        this.invalidate();
        break;
    }
  }

  private bind(): () => void {
    const canvas = this.canvas;

    const toLocal = (e: MouseEvent): Point => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const input = (e: PointerEvent): PointerInput => ({
      ...toLocal(e),
      id: e.pointerId,
      time: e.timeStamp,
      kind: e.pointerType || 'mouse',
      button: e.button,
    });

    const down = (e: PointerEvent) => {
      this.lastKind = e.pointerType || 'mouse';
      try {
        // Keeps a drag going outside the canvas
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // pointer already gone
      }
      this.gestures.down(input(e));
    };
    const move = (e: PointerEvent) => {
      const p = input(e);
      this.gestures.move(p);
      if (p.kind === 'mouse' && !this.gestures.busy())
        this.setHover(this.hit(p, 'mouse'));
    };
    const up = (e: PointerEvent) => this.gestures.up(input(e));
    const cancel = (e: PointerEvent) => this.gestures.cancel(input(e));
    const leave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && !this.gestures.busy())
        this.setHover(null);
    };
    const wheel = (e: WheelEvent) => {
      // A trackpad pinch arrives as a wheel with ctrlKey
      if (this.cooperative && !e.ctrlKey && !e.metaKey) {
        this.emit('hint', 'wheel');
        return;
      }
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? this.height : 1;
      this.stopCamera();
      this.camera = zoomAt(
        this.camera,
        toLocal(e),
        Math.exp(-e.deltaY * unit * 0.002),
        this.minZoom,
        this.maxZoom,
      );
      this.invalidate();
    };
    const contextmenu = (e: MouseEvent) => {
      // On touch the long press already asked for the menu
      if (this.lastKind !== 'mouse') {
        e.preventDefault();
        return;
      }
      const id = this.hit(toLocal(e), 'mouse');
      if (!id) return;
      e.preventDefault();
      this.emit('context', { id, x: e.clientX, y: e.clientY });
    };

    const touchmove = (e: TouchEvent) => {
      if (this.cooperative && e.touches.length > 1) e.preventDefault();
    };
    const keydown = (e: KeyboardEvent) => {
      if (this.key(e)) e.preventDefault();
    };

    const events: Array<
      [string, (e: never) => void, AddEventListenerOptions?]
    > = [
      ['pointerdown', down],
      ['pointermove', move],
      ['pointerup', up],
      ['pointercancel', cancel],
      ['pointerleave', leave],
      ['wheel', wheel, { passive: false }],
      ['contextmenu', contextmenu],
      ['touchmove', touchmove, { passive: false }],
      ['keydown', keydown],
    ];
    for (const [type, handler, options] of events)
      canvas.addEventListener(type, handler as EventListener, options);
    return () => {
      for (const [type, handler] of events)
        canvas.removeEventListener(type, handler as EventListener);
    };
  }

  /** A key with focus on the canvas. Returns whether it was used. */
  private key(e: KeyboardEvent): boolean {
    const menuKey = e.key === 'ContextMenu' || (e.shiftKey && e.key === 'F10');
    // Ctrl, ⌘ and Alt combinations stay the browser's (Ctrl + = zooms the page)
    if (e.ctrlKey || e.metaKey || e.altKey) return false;

    const direction = directionOf(e.key);
    if (direction) {
      this.moveSelection(direction);
      return true;
    }
    if (menuKey || e.key === 'Enter') {
      const id = this.selectedId;
      if (!id) return false;
      if (e.key === 'Enter') {
        this.emit('open', id);
      } else {
        const p = this.positionOf(id)!;
        const rect = this.canvas.getBoundingClientRect();
        this.emit('context', { id, x: p.x + rect.left, y: p.y + rect.top });
      }
      return true;
    }
    switch (e.key) {
      case 'Escape':
        if (!this.selectedId) return false;
        this.selectedId = null;
        this.emit('select', null);
        this.invalidate();
        return true;
      case '+':
      case '=':
        this.zoomBy(ZOOM_STEP);
        return true;
      case '-':
      case '_':
        this.zoomBy(1 / ZOOM_STEP);
        return true;
      case '0':
        this.fit();
        return true;
    }
    return false;
  }

  /** Arrow keys: to the next node that way, neighbors first; with none selected, to the one at the center. */
  private moveSelection(
    direction: NonNullable<ReturnType<typeof directionOf>>,
  ) {
    const visible = this.visibleSet();
    const bodies = visible
      ? this.physics.bodies.filter((b) => visible.has(b.id))
      : this.physics.bodies;
    const from = this.selectedId && this.physics.byId.get(this.selectedId);
    const id = from
      ? nodeToward(bodies, this.adj, from, direction)
      : nodeNearest(bodies, toWorld(this.camera, this.viewCenter()));
    if (!id || id === this.selectedId) return;
    this.selectedId = id;
    this.emit('select', id);
    this.reveal(id);
    this.invalidate();
  }

  private invalidate() {
    if (this.frame !== null || !this.width) return;
    this.frame = this.requestFrame((time) => this.step(time));
  }

  private step(time: number) {
    this.frame = null;
    let again = false;

    if (this.motion && this.physics.active()) again = this.physics.tick();

    if (this.tween) {
      const tween = this.tween;
      tween.start ??= time;
      const t = Math.min((time - tween.start) / CAMERA_MS, 1);
      this.camera = lerpCamera(tween.from, tween.to, 1 - (1 - t) ** 3);
      if (t < 1) again = true;
      else this.tween = null;
    }

    this.paint();
    if (again) this.invalidate();
  }

  private scene(): Scene {
    return {
      width: this.width,
      height: this.height,
      dpr: this.dpr,
      camera: this.camera,
      bodies: this.physics.bodies,
      nodes: this.nodes,
      links: this.links,
      style: this.style,
      selected: this.selectedId,
      lit: this.litSet(),
      visible: this.visibleSet(),
    };
  }

  private paint() {
    if (this.width) draw(this.ctx, this.scene());
  }
}
