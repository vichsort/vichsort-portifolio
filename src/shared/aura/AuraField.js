import { FRAGMENT, MAX_SAFE, VERTEX } from './shader';
import { parseColor, renderSize, toBufferRect } from './math';

/** Stop order of the thermal ramp in the shader, cold to hot */
const STOPS = ['bg', 'cold', 'mid', 'warm', 'hot'];
/** The aura is slow: 30 frames per second are enough and spare the battery */
const FRAME_MS = 1000 / 30;
/** Frame shown when animations are off (time in s, scroll progress) */
const STILL = { time: 18, progress: 0.5 };

/**
 * Where the core and the text areas sit, measured in CSS pixels relative to
 * the surface. The core is the center of `[data-aura-core]` (bottom center
 * when there is none, or it is hidden); the text areas are the
 * `[data-aura-safe]` elements, at most MAX_SAFE.
 *
 * @param {Element} scope - ancestor that holds the markers
 * @param {DOMRect} origin - rectangle of the surface
 */
export function measureLayout(scope, origin) {
  const visible = (rect) => rect.width > 0 && rect.height > 0;

  const coreRect = scope
    .querySelector('[data-aura-core]')
    ?.getBoundingClientRect();
  const core =
    coreRect && visible(coreRect)
      ? {
          x: coreRect.left + coreRect.width / 2 - origin.left,
          y: coreRect.top + coreRect.height / 2 - origin.top,
        }
      : { x: origin.width / 2, y: origin.height };

  const safe = [...scope.querySelectorAll('[data-aura-safe]')]
    .slice(0, MAX_SAFE)
    .map((el) => el.getBoundingClientRect());

  return {
    core,
    safe,
    // For the CSS fallback, in % of the surface
    corePercent: {
      x: origin.width ? (core.x / origin.width) * 100 : 50,
      y: origin.height ? (core.y / origin.height) * 100 : 100,
    },
  };
}

/**
 * The aura shader over a canvas (WebGL2). Like AsciiField, it only draws:
 * measuring, visibility and the motion setting belong to whoever holds it
 * (AuraSurface).
 *
 * `supported` is false without WebGL2 or when the shader does not compile;
 * the holder then shows the CSS version.
 */
export class AuraField {
  constructor(canvas, { palette = {}, motion = true } = {}) {
    this.canvas = canvas;
    this.motion = motion;
    this.progress = 0;
    this.time = STILL.time;
    this.running = false;
    this.raf = 0;
    this.last = 0;
    this.scale = 1;
    this.core = [0, 0];
    this.safe = [];
    this.stops = new Float32Array(STOPS.length * 3);
    /** Called once when the GPU drops the context: the holder falls back to CSS */
    this.onLost = null;

    this.gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    this.supported = Boolean(this.gl) && this.compile();
    if (!this.supported) return;

    this.handleLost = (event) => {
      event.preventDefault();
      this.supported = false;
      this.stop();
      this.onLost?.();
    };
    canvas.addEventListener('webglcontextlost', this.handleLost);
    this.setPalette(palette);
  }

  compile() {
    const { gl } = this;
    const shader = (type, source) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (gl.getShaderParameter(s, gl.COMPILE_STATUS)) return s;
      console.warn('[aura]', gl.getShaderInfoLog(s));
      return null;
    };
    const vertex = shader(gl.VERTEX_SHADER, VERTEX);
    const fragment = shader(gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vertex || !fragment) return false;

    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn('[aura]', gl.getProgramInfoLog(program));
      return false;
    }

    gl.useProgram(program);
    gl.bindVertexArray(gl.createVertexArray());
    this.uniforms = Object.fromEntries(
      [
        'uResolution',
        'uTime',
        'uProgress',
        'uCore',
        'uSafe',
        'uSafeCount',
        'uStops',
      ].map((name) => [name, gl.getUniformLocation(program, name)]),
    );
    return true;
  }

  /** @param {Record<string, string>} palette - CSS colors of the stops (AURA_TOKENS) */
  setPalette(palette) {
    STOPS.forEach((key, i) => {
      const rgb = parseColor(palette[key] ?? '') ?? [0, 0, 0];
      this.stops.set(rgb, i * 3);
    });
    this.draw();
  }

  /**
   * Resizes the buffer to the canvas and places the core and the text areas.
   * @param {ReturnType<typeof measureLayout>} layout
   */
  setup(layout) {
    if (!this.supported) return;
    const rect = this.canvas.getBoundingClientRect();
    const { width, height, scale } = renderSize(
      rect.width,
      rect.height,
      window.devicePixelRatio || 1,
    );
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    this.scale = scale;

    this.core = [layout.core.x * scale, layout.core.y * scale];
    // A text area that is empty for a moment (a slide swapping) keeps its last place
    this.safe = layout.safe.map((box, i) =>
      box.width > 0 && box.height > 0
        ? toBufferRect(box, rect, scale)
        : (this.safe[i] ?? [0, 0, 0, 0]),
    );
    this.draw();
  }

  setProgress(progress) {
    this.progress = progress;
    if (this.motion && !this.running) this.draw();
  }

  setMotion(motion) {
    this.motion = motion;
    if (!motion) {
      this.stop();
      this.time = STILL.time;
      this.draw();
    }
  }

  start() {
    if (!this.supported || this.running || !this.motion) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  frame = (now) => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    const dt = now - this.last;
    if (dt < FRAME_MS - 2) return;
    this.last = now;
    // A long pause (tab in the background) does not jump the waves forward
    this.time += Math.min(dt, 100) / 1000;
    this.draw();
  };

  draw() {
    if (!this.supported) return;
    const { gl, uniforms: u, canvas } = this;
    const safe = new Float32Array(MAX_SAFE * 4);
    this.safe.forEach((rect, i) => safe.set(rect, i * 4));

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(u.uResolution, canvas.width, canvas.height);
    gl.uniform1f(u.uTime, this.time);
    gl.uniform1f(u.uProgress, this.motion ? this.progress : STILL.progress);
    gl.uniform2f(u.uCore, this.core[0], this.core[1]);
    gl.uniform4fv(u.uSafe, safe);
    gl.uniform1i(u.uSafeCount, this.safe.length);
    gl.uniform3fv(u.uStops, this.stops);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    this.stop();
    if (!this.gl) return;
    this.canvas.removeEventListener('webglcontextlost', this.handleLost);
    // Gives the context back now instead of waiting for the GC: browsers cap
    // how many a page can hold
    this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    this.gl = null;
    this.supported = false;
  }
}
