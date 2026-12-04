#!/usr/bin/env node
/**
 * Tools for the content vault (src/content).
 *
 *   node scripts/content.mjs check   validates the graph; exits with code 1 on error
 *   node scripts/content.mjs index   rewrites src/content/index.md
 *   node scripts/content.mjs new <type> <id>
 *                                    creates the node folder from _templates/
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { validateGraph } from '../src/core/content/validate.ts';
import {
  LANGS,
  REQUIRED_LANGS,
  TYPES,
  TYPE_BY_FOLDER,
} from '../src/core/content/schema.ts';
import { ROOT, load } from './vault.mjs';

const INDEX = join(ROOT, 'index.md');
const TEMPLATES = join(ROOT, '_templates');

function renderIndex(graph) {
  const lines = [
    '---',
    'generated: true',
    '---',
    '',
    '# Índice',
    '',
    '> Gerado por `npm run content:index`. Não edite à mão.',
    '',
  ];
  for (const [type, def] of Object.entries(TYPES)) {
    const ids = [...graph.nodes.values()]
      .filter((n) => n.type === type)
      .map((n) => n.id)
      .sort();
    if (!ids.length) continue;
    lines.push(`## ${def.folder}`, '', ...ids.map((id) => `- [[${id}]]`), '');
  }
  return lines.join('\n');
}

async function readIndex() {
  try {
    return await readFile(INDEX, 'utf-8');
  } catch {
    return null;
  }
}

async function scaffold(typeArg, id) {
  const type = TYPES[typeArg] ? typeArg : TYPE_BY_FOLDER[typeArg];
  if (!type || !id) {
    console.log(
      `usage: npm run content:new -- <type> <id>\ntypes: ${Object.keys(TYPES).join(', ')}`,
    );
    process.exit(2);
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)) {
    console.log(`invalid id: "${id}" (use lowercase kebab-case, no accents)`);
    process.exit(2);
  }

  const dir = join(ROOT, TYPES[type].folder, id);
  if (existsSync(dir)) {
    console.log(`already exists: ${relative(process.cwd(), dir)}`);
    process.exit(1);
  }

  await mkdir(dir, { recursive: true });
  await writeFile(
    join(dir, `${id}.md`),
    await readFile(join(TEMPLATES, `${type}.md`), 'utf-8'),
  );
  const text = await readFile(join(TEMPLATES, `${type}.texto.md`), 'utf-8');
  // Required languages only: a forgotten optional file with the sample text would
  // pass for real content; without the file, the site shows the fallback with a notice
  for (const lang of REQUIRED_LANGS)
    await writeFile(join(dir, `${id}.${lang}.md`), text);

  console.log(`created: ${relative(process.cwd(), dir)}/`);
  const optional = LANGS.filter((l) => !REQUIRED_LANGS.includes(l));
  console.log(
    'replace the sample values, then run npm run check:content and npm run content:index',
  );
  if (optional.length)
    console.log(
      `optional languages: copy a text to ${optional.map((l) => `${id}.${l}.md`).join(', ')}`,
    );
}

const command = process.argv[2];

if (command === 'new') {
  await scaffold(process.argv[3], process.argv[4]);
  process.exit(0);
}

const graph = await load();

if (command === 'index') {
  await writeFile(INDEX, renderIndex(graph));
  console.log(`index.md: ${graph.nodes.size} nodes`);
} else if (command === 'check') {
  const issues = [...graph.issues, ...validateGraph(graph)];
  if ((await readIndex()) !== renderIndex(graph)) {
    issues.push({
      level: 'warning',
      code: 'stale-index',
      where: 'index.md',
      message: 'out of date; run npm run content:index',
    });
  }

  for (const { level, where, message } of issues) {
    console.log(
      `${level === 'error' ? 'ERROR' : 'warn '}  ${where}: ${message}`,
    );
  }

  const errors = issues.filter((i) => i.level === 'error').length;
  const warnings = issues.length - errors;
  console.log(
    `\n${graph.nodes.size} nodes, ${graph.edges.length} links; ${errors} error(s), ${warnings} warning(s)`,
  );
  process.exit(errors ? 1 : 0);
} else {
  console.log('usage: node scripts/content.mjs <check|index|new>');
  process.exit(2);
}
