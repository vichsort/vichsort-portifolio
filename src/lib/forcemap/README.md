# forcemap

An interactive force-directed graph on a canvas, in the style of Obsidian's graph view. Plain TypeScript: no framework, and the only dependency is `d3-force`, for the physics. It lives in this repository while its API settles ([ADR 0012](../../../docs/adr/0012-libraries-in-src-lib.md)).

It only draws and emits events. What selecting or opening a node means, and every color and text, comes from the caller.

## Use

```ts
import { ForceMap } from '@/lib/forcemap';

const map = new ForceMap(canvas, {
  nodes: [
    { id: 'python', label: 'Python', color: '#3776ab', radius: 9 },
    { id: 'flask', label: 'Flask', color: '#888', shape: 'square' },
  ],
  edges: [{ source: 'flask', target: 'python' }],
  style: { edge, edgeLit, label, halo, ring, font: '12px Inter' },
});

// The canvas is sized with CSS; the map is told its size
new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  map.resize(width, height);
}).observe(canvas);

map.on('select', (id) => showPanel(id));
map.on('open', (id) => router.push(pageOf(id)));
map.on('context', ({ id, x, y }) => openMenu(id, x, y));
```

The canvas takes keyboard focus only if the caller gives it a `tabindex`.

## Interaction

| Gesture                                | What happens                                                 |
| :------------------------------------- | :----------------------------------------------------------- |
| Click, tap                             | Selects the node and highlights its neighbors; `select`      |
| Click, tap on the background           | Clears the selection; `select` with `null`                   |
| Double click, double tap               | `open`                                                       |
| Right click, long press (500ms)        | `context`, in page coordinates; the browser menu stays off   |
| Mouse over a node                      | Highlights it and its neighbors; `hover`                     |
| Wheel, pinch                           | Zooms around the pointer, between `minZoom` and `maxZoom`    |
| Drag the background                    | Pans                                                         |
| Drag a node                            | Moves it; the rest reacts and settles once it is let go      |

A tap target is at least 24px under a finger and 12px under the mouse, however small the node is drawn. The canvas gets `touch-action: none`.

**Cooperative mode** (`cooperative: true`), for a map inside a page that scrolls: the wheel alone and one finger scroll the page; Ctrl (or ⌘) + wheel, a trackpad pinch and two fingers move the map. Each time the page takes the gesture, the map emits `hint` (`'wheel'` or `'touch'`), so the caller can say how to move it. Tap, double tap and long press work as above. The canvas gets `touch-action: pan-x pan-y`.

**Keyboard**, with focus on the canvas:

| Key                       | What happens                                                                 |
| :------------------------ | :--------------------------------------------------------------------------- |
| Arrows                    | Selects the next node that way, neighbors first (`select`); with none selected, the one at the center. A node near the edge is brought to the center |
| Enter                     | `open` on the selected node                                                  |
| Menu key, Shift+F10       | `context` on the selected node, at its place on the page                     |
| Esc                       | Clears the selection (`select` with `null`)                                  |
| `+`, `-`, `0`             | Zoom in, zoom out, fit                                                       |

Combinations with Ctrl, ⌘ or Alt are left to the browser.

## Options

| Option                        | Default                  | What it does                                                          |
| :---------------------------- | :----------------------- | :-------------------------------------------------------------------- |
| `nodes`, `edges`              |                          | The graph. Edges to unknown nodes are ignored                         |
| `style`                       |                          | Colors of links, labels, label halo and selection ring; label font    |
| `motion`                      | `true`                   | `false`: the camera jumps and the layout does not react to drags      |
| `depth`                       | `1`                      | How many links out the highlight and the local graph reach            |
| `local`                       | `false`                  | With a node selected, draws only its neighborhood                     |
| `minZoom`, `maxZoom`          | `0.2`, `4`               | Zoom range                                                            |
| `padding`                     | `32`                     | Room around the graph when fitting it, in px                          |
| `cooperative`                 | `false`                  | The page keeps the wheel and one finger (see Interaction)             |
| `inset`                       | none                     | Edges covered by other UI (`{ bottom: 240 }`): centering, fitting and zooming use the rest |
| `physics`                     | see `PhysicsOptions`     | Link length, charge, pull to the center, gap between nodes            |
| `requestFrame`, `cancelFrame` | `requestAnimationFrame`  | Frame scheduler (the tests drive frames by hand)                      |

A node has `id`, `label`, `color`, and optionally `radius` (6), `shape` (`circle`, `square` or `diamond`, drawn with the same area) and `alwaysLabel`; the other labels show on hover, selection or highlight.

## Methods

- `resize(width, height, dpr?)`: the canvas size in CSS px. The first call fits the graph, and so do the next ones until the camera is moved: a page still laying out does not leave the graph at the wrong zoom.
- `setData(nodes, edges)`: replaces the graph; nodes that stay keep their place. With the same nodes, sizes and edges (new colors or labels: a theme or a language change), nothing moves.
- `setStyle(style)`, `setOptions({ motion, depth, local, inset })`.
- `select(id, { center })`: selects from outside (a list, the keyboard); emits nothing. `selected` reads it.
- `centerOn(id)`, `fit(ids?)`, `zoomBy(factor)`: move the camera, animated when `motion` is on.
- `reveal(id)`: centers the node only if it is out of view or near the edge.
- `positionOf(id)`: where a node is on the canvas, to place a menu or a panel next to it.
- `on(event, listener)`: returns the function that removes it. `destroy()` lets go of the canvas.

## Layout

The first frame is already the settled layout: physics runs to the end before anything is drawn, so the same graph always gives the same drawing. Animation is only the reaction to a drag.

## Files

| File          | What it holds                                                   |
| :------------ | :-------------------------------------------------------------- |
| `ForceMap.ts` | The class: canvas events, frame loop, selection and highlight   |
| `gestures.ts` | Pointer events into tap, double tap, long press, drag and pinch |
| `physics.ts`  | `d3-force` stepped by hand                                      |
| `draw.ts`     | One frame onto a 2d context                                     |
| `camera.ts`   | Pan, zoom and fit                                               |
| `topology.ts` | Neighbors and neighborhoods                                     |
| `hit.ts`      | The node under a point                                          |
| `keys.ts`     | The node an arrow key moves to                                  |

Everything but `ForceMap.ts` is pure and tested on its own; `ForceMap.ts` is tested through a fake canvas.
