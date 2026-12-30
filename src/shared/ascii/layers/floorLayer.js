/**
 * "Outrun" perspective floor across the bottom of the hero.
 *
 * - Rays converge on a vanishing point at the center of the horizon.
 * - Horizontal lines move toward the viewer (quadratic spacing).
 * - Crossings become '+'.
 *
 * The floor reserves its area on the grid so stars and wanderers stay out of it.
 *
 * The depth is `ratio` of the grid height, or a fixed `depthPx` when given
 * (for a layout that reserves an exact space for the floor).
 */
export function createFloorLayer({
  ratio = 0.22,
  depthPx = null,
  lines = 6,
  rays = 17,
  maxRun = 3,
} = {}) {
  let phase = 0;
  let horizon = 0;
  let depth = 0;
  let rayCellsByRow = new Map();

  /**
   * Cells of each ray, row by row. Slanted rays move several columns per row;
   * the gap between one row and the next is filled (up to `maxRun` cells)
   * so the ray looks continuous rather than dotted.
   * @returns {Map<number, { cells: Map<number, string>, anchors: Set<number> }>}
   *   per row: the ray cells (x -> character) and the exact position of each ray
   */
  const traceRays = (cols, rows) => {
    const cx = (cols - 1) / 2;
    const cells = new Map();

    for (let r = 0; r < rays; r++) {
      const spread = (r / (rays - 1) - 0.5) * cols * 2.2;
      const dir = Math.sign(spread);
      const char = dir === 0 ? '|' : dir < 0 ? '/' : '\\';
      let prevX = Math.round(cx);

      for (let y = horizon + 1; y < rows; y++) {
        const x = Math.round(cx + spread * ((y - horizon) / depth));
        if (!cells.has(y))
          cells.set(y, { cells: new Map(), anchors: new Set() });
        const row = cells.get(y);
        const run = Math.min(Math.abs(x - prevX), maxRun);
        for (let k = 0; k < Math.max(1, run); k++)
          row.cells.set(x - dir * k, char);
        row.anchors.add(x);
        prevX = x;
      }
    }

    return cells;
  };

  return {
    interval: 90,

    setup({ grid, ch }) {
      const rows = depthPx ? depthPx / ch : grid.rows * ratio;
      depth = Math.min(grid.rows - 1, Math.max(4, Math.round(rows)));
      horizon = grid.rows - depth;
      grid.occupyRect(0, horizon, grid.cols, depth);
      rayCellsByRow = traceRays(grid.cols, grid.rows);
    },

    tick() {
      phase = (phase + 0.04) % 1;
    },

    draw(field) {
      const { grid, palette } = field;

      for (let x = 0; x < grid.cols; x++) {
        if (!grid.isBlocked(x, horizon))
          field.glyph('_', x, horizon, palette.orange, 0.45);
      }

      // horizontal lines: t^2 packs the lines near the horizon
      const rowsWithLine = new Map();
      for (let i = 0; i < lines; i++) {
        const t = ((i + phase) / lines) ** 2;
        rowsWithLine.set(horizon + 1 + Math.round(t * (depth - 2)), t);
      }

      for (let y = horizon + 1; y < grid.rows; y++) {
        const t = (y - horizon) / depth;
        const lineT = rowsWithLine.get(y);
        const rayRow = rayCellsByRow.get(y);

        if (lineT !== undefined) {
          const char = lineT < 0.15 ? '.' : lineT < 0.5 ? '-' : '=';
          for (let x = 0; x < grid.cols; x++) {
            if (grid.isBlocked(x, y)) continue;
            // near the horizon the rays crowd together; crossings only show further forward
            const crossing = lineT >= 0.15 && rayRow?.anchors.has(x);
            field.glyph(
              crossing ? '+' : char,
              x,
              y,
              crossing ? palette.cyan : palette.pink,
              0.12 + 0.6 * t,
            );
          }
          continue;
        }

        for (const [x, char] of rayRow?.cells ?? []) {
          if (!grid.inBounds(x, y) || grid.isBlocked(x, y)) continue;
          field.glyph(char, x, y, palette.magenta, 0.15 + 0.55 * t);
        }
      }
    },
  };
}
