import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type SimulationNodeDatum,
} from 'd3-force';
import type { MapEdge, Point } from './types.ts';

export interface Body extends SimulationNodeDatum {
  id: string;
  radius: number;
  x: number;
  y: number;
}

export interface PhysicsOptions {
  /** Rest length of a link. Default 40. */
  distance?: number;
  /** Pull (positive) or push (negative) between all nodes. Default -140. */
  charge?: number;
  /** Pull toward the center, which keeps loose nodes in view. Default 0.06. */
  gravity?: number;
  /** Free space kept around each node. Default 4. */
  gap?: number;
}

export interface Physics {
  bodies: Body[];
  byId: Map<string, Body>;
  /** One step. Returns whether the layout is still moving. */
  tick(): boolean;
  /** Steps until the layout is still, at most maxTicks. */
  settle(maxTicks?: number): void;
  active(): boolean;
  /** Holds a node at p (while dragging): the rest reacts around it. */
  hold(id: string, p: Point): void;
  release(id: string): void;
  /** Keeps the layout moving at this energy until heat(0). */
  heat(target: number): void;
}

/**
 * Physics from d3-force, stepped by hand (no timer of its own): the caller
 * decides when a step runs. Deterministic: same nodes, same layout. Nodes from
 * a previous layout keep their place.
 */
export function createPhysics(
  nodes: Array<{ id: string; radius: number }>,
  edges: MapEdge[],
  {
    distance = 40,
    charge = -140,
    gravity = 0.06,
    gap = 4,
  }: PhysicsOptions = {},
  previous?: Map<string, Body>,
): Physics {
  const bodies = nodes.map((node) => {
    const old = previous?.get(node.id);
    return (
      old
        ? { id: node.id, radius: node.radius, x: old.x, y: old.y }
        : { ...node }
    ) as Body;
  });
  const byId = new Map(bodies.map((b) => [b.id, b]));
  const links = edges
    .filter((e) => byId.has(e.source) && byId.has(e.target))
    .map((e) => ({ source: e.source, target: e.target }));

  const sim = forceSimulation(bodies)
    .force(
      'link',
      forceLink<Body, { source: string | Body; target: string | Body }>(links)
        .id((b) => b.id)
        .distance(distance),
    )
    .force('charge', forceManyBody<Body>().strength(charge))
    .force(
      'collide',
      forceCollide<Body>((b) => b.radius + gap),
    )
    .force('x', forceX<Body>(0).strength(gravity))
    .force('y', forceY<Body>(0).strength(gravity))
    .stop();

  // A new layout settles from scratch; one that keeps places only adjusts
  if (previous?.size) sim.alpha(0.3);

  const active = () => sim.alpha() >= sim.alphaMin();

  return {
    bodies,
    byId,
    tick() {
      if (!active()) return false;
      sim.tick();
      return active();
    },
    settle(maxTicks = 600) {
      for (let i = 0; i < maxTicks && active(); i++) sim.tick();
    },
    active,
    hold(id, p) {
      const body = byId.get(id);
      if (!body) return;
      body.fx = body.x = p.x;
      body.fy = body.y = p.y;
    },
    release(id) {
      const body = byId.get(id);
      if (!body) return;
      body.fx = null;
      body.fy = null;
    },
    heat(target) {
      sim.alphaTarget(target);
      if (sim.alpha() < target) sim.alpha(target);
    },
  };
}
