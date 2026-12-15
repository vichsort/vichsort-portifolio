import { describe, expect, it } from 'vitest';
import { dispatch, dispatchLine } from '../dispatcher/dispatcher.ts';
import { completeLine } from '../input/completion.ts';
import { shell } from './shell.ts';

const payloads = async (line: string) =>
  (await dispatchLine(line, shell())).map((o) => [o.type, o.payload]);
const spied = async (line: string) =>
  JSON.parse(String((await dispatch(line, shell()))!.payload));

describe('dispatch', () => {
  it('case-insensitive name and alias, flags per the command contract', async () => {
    expect(await spied('SPY --stack vue -la "meu app"')).toEqual({
      args: ['meu app'],
      flags: { stack: 'vue', l: true, a: true },
      stdin: null,
      isPiped: false,
    });
    expect((await spied('sp x')).args).toEqual(['x']);
  });

  it('empty line and command with no output', async () => {
    expect(await dispatch('   ', shell())).toBeNull();
    expect(await dispatch('quiet', shell())).toBeNull();
  });

  it('unknown command suggests the closest one', async () => {
    const out = await dispatch('ehco hi', shell());
    expect(out).toEqual({
      type: 'error',
      payload:
        'vsh: terminal.errors.command_not_found {"cmd":"ehco","suggestion":"echo"}\nterminal.errors.did_you_mean {"cmd":"ehco","suggestion":"echo"}',
    });
  });

  it('an expected error carries the command name; an exception becomes execution failed', async () => {
    expect((await dispatch('missing', shell()))!.payload).toBe(
      'vsh: terminal.errors.missing_arg {"arg":"id","cmd":"missing"}',
    );
    expect((await dispatch('broken', shell()))!.payload).toBe(
      'vsh: terminal.errors.execution_failed {"cmd":"broken","message":"boom"}',
    );
  });
});

describe('onCommand', () => {
  const reported = async (line: string) => {
    const names: Array<string | null> = [];
    const context = shell();
    context.onCommand = (name) => names.push(name);
    await dispatchLine(line, context);
    return names;
  };

  it('the registered name of each command, without its arguments', async () => {
    expect(await reported('SP --stack secret')).toEqual(['spy']);
    expect(await reported('echo my secret | upper && quiet')).toEqual([
      'echo',
      'upper',
      'quiet',
    ]);
  });

  it('an unknown command without its text, a failed one by name', async () => {
    expect(await reported('my-secret')).toEqual([null]);
    expect(await reported('broken && echo never')).toEqual(['broken']);
  });

  it('nothing for an empty or malformed line', async () => {
    expect(await reported('   ')).toEqual([]);
    expect(await reported('| secret')).toEqual([]);
  });
});

describe('dispatchLine', () => {
  it('pipe: the output of one becomes the input of the next', async () => {
    expect(await payloads('echo oi | upper')).toEqual([['text', 'OI']]);
    const [out] = await dispatchLine('echo a | spy', shell());
    expect(JSON.parse(String(out.payload))).toMatchObject({
      stdin: 'a',
      isPiped: false,
    });
    const [first] = await dispatchLine('spy | upper', shell());
    expect(String(first.payload)).toContain('"ISPIPED":TRUE');
  });

  it('&&: one output per pipeline, stopping at the first error', async () => {
    expect(await payloads('echo a && quiet && echo b')).toEqual([
      ['text', 'a'],
      ['text', 'b'],
    ]);
    const outs = await payloads('echo a && missing && echo b');
    expect(outs.map(([type]) => type)).toEqual(['text', 'error']);
  });

  it('an error midway through the pipe is what shows', async () => {
    expect((await payloads('missing | upper'))[0][0]).toBe('error');
  });

  it('an operator with no command is a syntax error', async () => {
    expect(await payloads('echo a |')).toEqual([
      ['error', 'vsh: terminal.errors.syntax_error {"token":"|"}'],
    ]);
  });
});

describe('completeLine', () => {
  const complete = (line: string) => completeLine(line, shell());

  it('command name at the start and after | or &&', () => {
    expect(complete('ech')).toEqual({ line: 'echo ' });
    expect(complete('echo a | up')).toEqual({ line: 'echo a | upper ' });
    expect(complete('quiet && mi')).toEqual({ line: 'quiet && missing ' });
  });

  it('several candidates: advances to the common prefix, otherwise lists', () => {
    expect(complete('s')).toEqual({ line: 'sp' });
    expect(complete('sp')).toEqual({ options: ['sp', 'spy'] });
    expect(complete('cat projects/pla')).toEqual({
      line: 'cat projects/plante',
    });
  });

  it('VFS paths: a directory stays open, a file gets a space', () => {
    expect(complete('cd proj')).toEqual({ line: 'cd projects/' });
    expect(complete('cat ab')).toEqual({ line: 'cat about.md ' });
    expect(complete('ls projects/plante')).toEqual({
      options: ['plante-api/', 'plante/'],
    });
  });

  it('the command complete replaces the VFS one', () => {
    expect(complete('lang e')).toEqual({ options: ['en', 'es'] });
    expect(complete('lang p')).toEqual({ line: 'lang pt ' });
  });

  it('nothing to complete', () => {
    expect(complete('cat zzz')).toBeNull();
  });
});
