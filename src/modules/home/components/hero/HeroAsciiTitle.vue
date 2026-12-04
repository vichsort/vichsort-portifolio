<script setup>
import { computed, onBeforeUnmount, onMounted, watch } from 'vue';
import { parseArt } from '@/shared/ascii/grid';

/**
 * ASCII art title rendered in the DOM (joins the layout flow and scales with CSS).
 * A scanner sweeps the columns: the first pass reveals the art, the next ones
 * run a "glitch" pass over the art already on screen.
 *
 * Each cell state is applied straight to the DOM (data-state / textContent) so
 * Vue does not re-render on every step.
 */
const props = defineProps({
  art: { type: String, required: true },
  // Art appended on the right, aligned to the bottom and painted as accent (e.g. the period)
  accent: { type: String, default: '' },
  gap: { type: Number, default: 2 },
  active: { type: Boolean, default: false },
  motion: { type: Boolean, default: true },
  stepMs: { type: Number, default: 16 },
  restMs: { type: Number, default: 6000 },
});

const SCRAMBLE_CHARS = '#%&$?/\\<>+=*@';
const TRAIL = 3;

const layout = computed(() => {
  const main = parseArt(props.art);
  const accent = props.accent ? parseArt(props.accent) : null;
  const rows = Math.max(main.rows, accent?.rows ?? 0);
  const accentStart = main.cols + props.gap;
  const cols = accent ? accentStart + accent.cols : main.cols;

  const cells = [];
  for (let y = 0; y < rows; y++) {
    const row = [];
    for (let x = 0; x < cols; x++) {
      let char = ' ';
      let isAccent = false;
      if (x < main.cols) {
        char = main.lines[y]?.[x] ?? ' ';
      } else if (accent && x >= accentStart) {
        char = accent.lines[y - (rows - accent.rows)]?.[x - accentStart] ?? ' ';
        isAccent = true;
      }
      row.push({ i: y * cols + x, x, char, isAccent });
    }
    cells.push(row);
  }

  return { cols, cells };
});

const spans = [];
let timer = null;
let pos = -1;
let firstPass = true;

function cellState(x) {
  if (pos < 0) return firstPass ? 'hidden' : 'idle';
  if (x === pos) return 'head';
  if (x < pos && x >= pos - TRAIL) return 'scramble';
  if (x > pos && firstPass) return 'hidden';
  return 'idle';
}

function paint() {
  for (const row of layout.value.cells) {
    for (const cell of row) {
      const el = spans[cell.i];
      if (!el) continue;
      const state = cellState(cell.x);
      let text = cell.char;
      if (state === 'hidden') text = ' ';
      else if (state === 'scramble' && cell.char !== ' ') {
        text =
          SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];
      }
      if (el.textContent !== text) el.textContent = text;
      if (el.dataset.state !== state) el.dataset.state = state;
    }
  }
}

function step() {
  timer = null;
  pos++;
  if (pos > layout.value.cols + TRAIL) {
    pos = -1;
    firstPass = false;
    paint();
    schedule(props.restMs);
    return;
  }
  paint();
  schedule(props.stepMs);
}

function schedule(ms) {
  clearTimeout(timer);
  timer = setTimeout(step, ms);
}

function stop() {
  clearTimeout(timer);
  timer = null;
}

function sync() {
  if (!props.motion) {
    stop();
    pos = -1;
    firstPass = false;
    paint();
    return;
  }
  if (props.active) {
    if (!timer) schedule(props.stepMs);
  } else {
    stop();
  }
}

onMounted(() => {
  paint();
  sync();
});
onBeforeUnmount(stop);

watch(() => [props.active, props.motion], sync);
watch(layout, paint, { flush: 'post' });
</script>

<template>
  <span class="ascii-title" aria-hidden="true">
    <span v-for="(row, y) in layout.cells" :key="y" class="ascii-line">
      <span
        v-for="cell in row"
        :key="cell.x"
        :ref="(el) => (spans[cell.i] = el)"
        class="ascii-cell"
        :class="{ 'is-accent': cell.isAccent }"
        >{{ cell.char }}</span
      >
    </span>
  </span>
</template>

<style scoped>
.ascii-title {
  display: block;
  font-family: var(--font-mono);
  font-weight: 700;
  /* 41 columns x ~0.6em per character: fits 343px on mobile and ~1000px on desktop */
  /* The minimum also yields to vw: with an enlarged font on a phone, the drawing fits */
  font-size: clamp(min(0.7rem, 3.4vw), 3.4vw, 2.6rem);
  line-height: 1;
  letter-spacing: 0;
  white-space: pre;
  color: var(--text-primary);
  text-shadow: var(--hero-title-shadow);
}

.ascii-line {
  display: block;
}

.ascii-cell.is-accent {
  color: var(--primary);
}

.ascii-cell[data-state='scramble'] {
  color: var(--accent-hover);
}

.ascii-cell[data-state='head'] {
  background: var(--primary);
  color: var(--text-on-primary);
  text-shadow: none;
}
</style>
