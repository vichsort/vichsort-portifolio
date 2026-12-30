/**
 * GLSL of the aura field (WebGL2): a thermal glow around a core, topographic
 * contours that travel outward like sound waves, and a chromatic split on the
 * contours. The grain is a CSS layer (AuraSurface), at full resolution.
 *
 * Coordinates arrive in drawing-buffer pixels with the origin at the top left,
 * like the DOM, and the shader flips gl_FragCoord to match.
 */

/** Text areas the aura fades away from (data-aura-safe), at most */
export const MAX_SAFE = 4;

// One triangle that covers the screen, with no buffers (gl_VertexID)
export const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID & 1) << 2), float((gl_VertexID & 2) << 1)) - 1.0;
  gl_Position = vec4(p, 0.0, 1.0);
}`;

export const FRAGMENT = `#version 300 es
precision highp float;

#define MAX_SAFE ${MAX_SAFE}

uniform vec2 uResolution;      // drawing buffer, px
uniform float uTime;           // s
uniform float uProgress;       // 0..1, scroll of the section
uniform vec2 uCore;            // buffer px
uniform vec4 uSafe[MAX_SAFE];  // x0 y0 x1 y1, buffer px
uniform int uSafeCount;
uniform vec3 uStops[5];        // thermal ramp, cold to hot (stop 0 is the background)

out vec4 outColor;

// 2D simplex noise: Ian McEwan, Stefan Gustavson (Ashima Arts), MIT
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                      -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  return 0.66 * snoise(p) + 0.34 * snoise(p * 2.03 + 7.1);
}

vec3 ramp(float h) {
  h = clamp(h, 0.0, 1.0) * 4.0;
  vec3 c = mix(uStops[0], uStops[1], clamp(h, 0.0, 1.0));
  c = mix(c, uStops[2], clamp(h - 1.0, 0.0, 1.0));
  c = mix(c, uStops[3], clamp(h - 2.0, 0.0, 1.0));
  return mix(c, uStops[4], clamp(h - 3.0, 0.0, 1.0));
}

float sdBox(vec2 p, vec4 r) {
  vec2 center = (r.xy + r.zw) * 0.5;
  vec2 half_ = (r.zw - r.xy) * 0.5;
  vec2 d = abs(p - center) - half_;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
}

// A contour line (thin core and soft glow) every unit of x
float contour(float x, float w) {
  float g = abs(fract(x) - 0.5);
  float line = 1.0 - smoothstep(0.025, 0.025 + 1.5 * w, g);
  float glow = exp(-g * g * 120.0) * 0.3;
  return line + glow;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uResolution.y - gl_FragCoord.y);
  float t = uTime;
  float unit = min(uResolution.x, uResolution.y);

  // Flattened ellipses around the core, warped by noise that keeps flowing
  vec2 stretch = vec2(1.0, 1.9);
  vec2 p = (px - uCore) / unit * stretch;
  float warp = fbm(p * 0.9 + vec2(t * 0.05, t * 0.13));
  float d = length(p) + warp * 0.09;

  // Beat: a band of light that runs outward through the rings, every ~2 s
  float beat = pow(0.5 + 0.5 * sin(d * 2.4 - t * 3.0), 4.0);

  // Distance to the farthest corner: the rings reach the whole panel, wide or tall
  float reach = length(max(uCore, uResolution - uCore) / unit * stretch);

  // Heat: dark at the core (where the title sits), a hot band, dark again at the edges
  float inner = 0.24 - 0.06 * uProgress + 0.015 * sin(t * 0.9);
  float heat = smoothstep(inner, inner + 0.25, d)
             * (1.0 - smoothstep(0.35 * reach, 0.95 * reach, d));
  float mesh = fbm(p * 0.6 + vec2(t * 0.09, -t * 0.06)) * 0.5 + 0.5;
  heat *= mix(0.3, 1.0, mesh) * (0.85 + 0.2 * uProgress) * mix(0.75, 1.35, beat);

  // Text areas: the aura fades to the background around them (rounded boxes),
  // over a distance that follows the panel (narrow on a phone)
  float safe = 1.0;
  float falloff = 0.14 * unit;
  for (int i = 0; i < MAX_SAFE; i++) {
    if (i >= uSafeCount) break;
    safe *= smoothstep(0.0, falloff, sdBox(px, uSafe[i]) - 0.02 * unit);
  }
  heat *= safe;

  // Contours travelling outward; the warm and cold stops split to each side
  float x = d * 6.0 - t * 0.55;
  float w = fwidth(x);
  float split = 0.03 + 0.025 * mesh + 0.03 * beat;
  vec3 lines = ramp(0.45 + 0.75 * heat) * contour(x, w)
             + uStops[3] * contour(x + split, w) * 0.55
             + uStops[2] * contour(x - split, w) * 0.55;

  vec3 color = ramp(heat * 0.42) * 0.85 + lines * heat * 1.3;
  // Soft roll-off instead of a hard clip where the lines overlap
  outColor = vec4(1.0 - exp(-color * 1.15), 1.0);
}`;
