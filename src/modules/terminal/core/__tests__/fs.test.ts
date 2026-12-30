import { describe, expect, it } from 'vitest';
import { dispatchLine } from '../dispatcher/dispatcher.ts';
import { catCommand } from '../commands/fs/cat.ts';
import { cdCommand } from '../commands/fs/cd.ts';
import { findCommand } from '../commands/fs/find.ts';
import { grepCommand } from '../commands/fs/grep.ts';
import { lsCommand } from '../commands/fs/ls.ts';
import { pwdCommand } from '../commands/fs/pwd.ts';
import { treeCommand } from '../commands/fs/tree.ts';
import { shell } from './shell.ts';

const FS = [
  catCommand,
  cdCommand,
  findCommand,
  grepCommand,
  lsCommand,
  pwdCommand,
  treeCommand,
];

/** Output of the line, as the screen gets it. */
const run = async (line: string) =>
  (await dispatchLine(line, shell(FS))).map(({ type, payload, filename }) => ({
    type,
    payload,
    ...(filename && { filename }),
  }));
const text = async (line: string) =>
  (await run(line)).map((o) => o.payload).join('\n---\n');

describe('cd and pwd', () => {
  it('navigate together in one line', async () => {
    expect(await text('cd projects/plante && pwd && cd .. && pwd')).toBe(
      '/projects/plante\n---\n/projects',
    );
  });

  it('cd to a file is a cd error', async () => {
    expect(await text('cd about.md')).toBe(
      'vsh: terminal.errors.not_a_directory {"path":"about.md","cmd":"cd"}',
    );
  });
});

describe('ls', () => {
  it('folders first, then files', async () => {
    expect(await text('ls')).toBe('projects/  about.md  resume.pdf');
  });

  it('-la: . and .., details per line', async () => {
    expect(await text('ls -la projects')).toBe(
      [
        'drwxr-xr-x  vitor  dir               ./',
        'drwxr-xr-x  vitor  dir               ../',
        'drwxr-xr-x  vitor  dir               pixel/',
        'drwxr-xr-x  vitor  dir               plante/',
        'drwxr-xr-x  vitor  dir               plante-api/',
      ].join('\n'),
    );
  });

  it('for a file, only itself; in a pipe, one name per line', async () => {
    expect(await text('ls -a about.md')).toBe('about.md');
    expect(await text('ls projects | grep plante')).toBe(
      'plante/\nplante-api/',
    );
  });
});

describe('cat', () => {
  it('Markdown in the active language, with the file name', async () => {
    expect(await run('cat projects/plante/README.md')).toEqual([
      { type: 'markdown', payload: 'plante (pt)', filename: 'README.md' },
    ]);
  });

  // Resume off for now (ADR 0014)
  // it('PDF only gets a notice', async () => {
  //   expect(await text('cat resume.pdf')).toBe('terminal.output.cat.binary_pdf');
  // });

  it('a directory and a missing argument are errors', async () => {
    expect(await text('cat projects')).toBe(
      'vsh: terminal.errors.is_a_directory {"path":"projects","cmd":"cat"}',
    );
    expect(await text('cat')).toBe(
      'vsh: terminal.errors.missing_arg {"arg":"terminal.args.file","cmd":"cat"}',
    );
  });
});

describe('grep and find', () => {
  it('grep in files: path, line and text; -i ignores case', async () => {
    expect(await text('grep plante')).toBe(
      '/projects/plante/README.md:1: plante (pt)',
    );
    expect(await text('grep -i SOBRE')).toBe('/about.md:1: sobre (pt)');
    expect(await text('grep SOBRE')).toBe(
      'terminal.output.grep.no_match {"term":"SOBRE"}',
    );
  });

  it('grep on the pipe input', async () => {
    expect(await text('cat about.md | grep sobre')).toBe('sobre (pt)');
  });

  it('find by name, folders with a slash', async () => {
    expect(await text('find plante')).toBe(
      '/projects/plante/\n/projects/plante-api/',
    );
    expect(await text('find readme projects')).toBe(
      '/projects/plante/README.md',
    );
    expect(await text('find zzz')).toBe(
      'terminal.output.find.no_match {"term":"zzz"}',
    );
  });
});

describe('tree', () => {
  it('-L and --depth limit the depth', async () => {
    const one = '.\n|-- about.md\n|-- projects\n`-- resume.pdf';
    expect(await text('tree -L 1')).toBe(one);
    expect(await text('tree --depth 1')).toBe(one);
    expect(await text('tree projects')).toBe(
      'projects\n|-- plante\n|   `-- README.md\n|-- plante-api\n`-- pixel',
    );
  });
});
