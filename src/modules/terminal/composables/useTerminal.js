import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import { trackEvent } from '@/core/analytics';
import i18n from '@/core/i18n';
import { LANGUAGES } from '@/core/i18n/languages';
import { requireBodies } from '@/core/content';
import { useSettings } from '@/shared/composables/useSettings';
import { useTheme } from '@/shared/composables/useTheme';
import { useVFS } from './useVFS.js';
import { createDefaultRegistry } from '../core/commands/index.ts';
import { createCommandContext } from '../core/dispatcher/context.ts';
import { dispatchLine } from '../core/dispatcher/dispatcher.ts';
import { getRandomHeader } from '../core/banner/headers.ts';
import { CommandHistory } from '../core/input/history.ts';
import { completeLine } from '../core/input/completion.ts';

const USER = 'vitor';
const HOST = 'vichos';

// One session per site: the home window and the /terminal page show the same terminal
let session = null;

/**
 * HTML of the markdown outputs (cat *.md). markdown-it is only fetched with the first
 * Markdown file opened, not with the terminal: the home section does not pay for it (a13).
 */
async function renderMarkdownOutputs(outputs) {
  if (!outputs?.some((output) => output.type === 'markdown')) return outputs;
  const { renderMarkdown } = await import('@/core/content/markdown');
  return outputs.map((output) =>
    output.type === 'markdown'
      ? { ...output, html: renderMarkdown(output.payload) }
      : output,
  );
}

/**
 * The terminal session: screen, prompt, history and execution. Created on the first
 * call and shared by every screen that shows the terminal. Must be called from a
 * component's setup: that is where the session gets the router (useRouter).
 */
export function useTerminal() {
  session ??= createSession();
  return session;
}

function createSession() {
  const { t, locale } = i18n.global;
  const router = useRouter();
  const { setLanguage, isMotionAllowed } = useSettings();
  const { theme } = useTheme();
  const { vfs, displayPath } = useVFS();

  const input = ref('');
  const isExecuting = ref(false);
  // Foreground process (matrix, the rm glitch): holds the screen until it ends or gets Ctrl+C
  const running = ref(null);
  // What is on screen: each entry is a typed line and its outputs
  const history = ref([]);
  const commandHistory = new CommandHistory();

  let wasCleared = false;
  let nextEntryId = 0;

  // ASCII banner on top: drawn once per session, so both screens show the same one
  const randomBanner = () => getRandomHeader()?.content || '';
  const banner = ref(randomBanner());

  const welcome = computed(
    () => `${t('terminal.welcome')}\n${t('terminal.help_hint')}`,
  );

  const clear = () => {
    history.value = [];
    wasCleared = true;
  };

  // A screen line: the typed command (null = outputs only) and the outputs of each && pipeline
  const pushEntry = (command, outputs = [], cwd = displayPath.value) => {
    history.value.push({
      id: nextEntryId++,
      command,
      user: USER,
      host: HOST,
      cwd,
      outputs,
    });
  };

  /**
   * Starts a foreground process. Resolves when it ends: by time (duration,
   * in ms) or by kill(). The calling command waits on it, so the prompt
   * stays busy meanwhile.
   *
   * @param {string} name - What the screen shows (see TerminalWindow).
   * @param {{ duration?: number }} [options]
   * @returns {Promise<{ interrupted: boolean }>}
   */
  const spawn = (name, { duration } = {}) =>
    new Promise((resolve) => {
      running.value = { name, resolve };
      if (duration) setTimeout(() => kill(false), duration);
    });

  /** Ends the foreground process; interrupted means Ctrl+C (or a tap) from the visitor. */
  const kill = (interrupted = true) => {
    const current = running.value;
    if (!current) return;
    running.value = null;
    current.resolve({ interrupted });
  };

  // Language change made by the lang command: it answers itself, without the notice line
  let localeFromCommand = false;

  const context = createCommandContext({
    vfs,
    registry: createDefaultRegistry(),
    router,
    user: USER,
    host: HOST,
    t: (key, params) => t(key, params),
    clear,
    spawn,
    restart: () => reset(),
    shellHistory: {
      list: () => [...commandHistory.entries],
      clear: () => commandHistory.clear(),
    },
    // The name of a known command, and only that: the line is free text
    onCommand: (name) =>
      trackEvent('terminal_command', { target: name ?? undefined }),
    globalState: {
      locale,
      theme,
      motionAllowed: isMotionAllowed,
      setTheme: (value) => {
        theme.value = value;
      },
      setLocale: (value) => {
        // Asking for the current language changes nothing on screen, but is still a choice to store
        localeFromCommand = value !== locale.value;
        setLanguage(value);
      },
    },
  });

  // What is already on screen stays in the language it ran in, as in a real terminal;
  // changing the language from outside (settings) leaves a line marking the change
  watch(locale, (lang) => {
    if (localeFromCommand) {
      localeFromCommand = false;
      return;
    }
    const label = LANGUAGES.find((l) => l.code === lang)?.label || lang;
    pushEntry(null, [
      {
        type: 'text',
        payload: t('terminal.language_changed', { lang: label }),
      },
    ]);
  });

  const execute = async (rawCommand) => {
    if (isExecuting.value) return;

    const line = rawCommand.trim();
    input.value = '';

    // Enter on an empty line only repeats the prompt
    if (!line) {
      commandHistory.resetNavigation();
      pushEntry('');
      return;
    }

    isExecuting.value = true;
    wasCleared = false;
    commandHistory.push(line);

    // The line shows the directory it was typed in, even if the command is a cd
    const cwd = displayPath.value;

    let outputs;
    try {
      // cat, grep and find read the full text of the nodes; on the /terminal page the
      // router already waited for the bodies, but the home section fetches them on
      // the first command
      await requireBodies('plain', locale.value);
      outputs = await renderMarkdownOutputs(await dispatchLine(line, context));
    } catch (err) {
      outputs = [
        {
          type: 'error',
          payload: t('terminal.errors.internal', {
            message: err.message || String(err),
          }),
        },
      ];
    } finally {
      // If a command called clear(), the typed line goes away with the screen;
      // what came after it (e.g. clear && ls) still shows
      if (!wasCleared) pushEntry(line, outputs, cwd);
      else if (outputs?.length) pushEntry(null, outputs);
      isExecuting.value = false;
    }
  };

  /** ↑: previous command. The line being typed is kept for ↓. */
  const historyPrev = () => {
    const line = commandHistory.prev(input.value);
    if (line !== null) input.value = line;
  };

  /** ↓: next command; past the last one, goes back to the line being typed. */
  const historyNext = () => {
    const line = commandHistory.next();
    if (line !== null) input.value = line;
  };

  /** Tab: completes the line or lists the options below it. */
  const complete = () => {
    const result = completeLine(input.value, context);
    if (result?.line !== undefined) input.value = result.line;
    else if (result?.options)
      pushEntry(input.value, [
        { type: 'text', payload: result.options.join('  ') },
      ]);
  };

  /** Ctrl+C: ends the foreground process or, with none, drops the current line (left on screen with ^C). */
  const interrupt = () => {
    if (running.value) {
      kill(true);
      return;
    }
    pushEntry(`${input.value}^C`);
    input.value = '';
    commandHistory.resetNavigation();
  };

  /**
   * Red button of the window: ends the session. Screen, command history and
   * directory start over, with a new banner.
   */
  const reset = () => {
    kill(false);
    history.value = [];
    commandHistory.clear();
    input.value = '';
    vfs.cd('~');
    banner.value = randomBanner();
  };

  return {
    user: USER,
    host: HOST,
    input,
    history,
    banner,
    welcome,
    isExecuting,
    running,
    displayPath,
    execute,
    clear,
    historyPrev,
    historyNext,
    complete,
    interrupt,
    kill,
    reset,
  };
}
