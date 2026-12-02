import { ref, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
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

// Uma sessão só no site: a janela da home e a página /terminal mostram o mesmo terminal
let session = null;

/**
 * HTML das saídas markdown (cat *.md). O markdown-it só é baixado no primeiro arquivo
 * Markdown aberto, e não com o terminal: a seção da home não paga por ele (a13).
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
 * A sessão do terminal: tela, prompt, histórico e execução. Criada na primeira
 * chamada e compartilhada por todas as telas que mostram o terminal. Só pode ser
 * chamada no setup de um componente: é lá que a sessão pega o router (useRouter).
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
  // Processo em primeiro plano (matrix, glitch do rm): ocupa a tela até acabar ou levar um Ctrl+C
  const running = ref(null);
  // O que está na tela: cada entrada é uma linha digitada e as saídas dela
  const history = ref([]);
  const commandHistory = new CommandHistory();

  let wasCleared = false;
  let nextEntryId = 0;

  // Banner ASCII do topo: sorteado por sessão, para as duas telas mostrarem o mesmo
  const randomBanner = () => getRandomHeader()?.content || '';
  const banner = ref(randomBanner());

  const welcome = computed(
    () => `${t('terminal.welcome')}\n${t('terminal.help_hint')}`,
  );

  const clear = () => {
    history.value = [];
    wasCleared = true;
  };

  // Uma linha da tela: o comando digitado (null = só saídas) e as saídas de cada pipeline do &&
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
   * Inicia um processo em primeiro plano. Resolve quando ele acaba: pelo tempo
   * (duration, em ms) ou por kill(). O comando que chamou fica esperando,
   * então o prompt continua ocupado enquanto isso.
   *
   * @param {string} name - O que a tela mostra (ver TerminalWindow).
   * @param {{ duration?: number }} [options]
   * @returns {Promise<{ interrupted: boolean }>}
   */
  const spawn = (name, { duration } = {}) =>
    new Promise((resolve) => {
      running.value = { name, resolve };
      if (duration) setTimeout(() => kill(false), duration);
    });

  /** Encerra o processo em primeiro plano; interrupted indica Ctrl+C (ou toque) do usuário. */
  const kill = (interrupted = true) => {
    const current = running.value;
    if (!current) return;
    running.value = null;
    current.resolve({ interrupted });
  };

  // Troca de idioma feita pelo comando lang: ele mesmo responde, sem a linha de aviso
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
    globalState: {
      locale,
      theme,
      motionAllowed: isMotionAllowed,
      setTheme: (value) => {
        theme.value = value;
      },
      setLocale: (value) => {
        if (value === locale.value) return;
        localeFromCommand = true;
        setLanguage(value);
      },
    },
  });

  // O que já está na tela fica no idioma em que rodou, como num terminal de verdade;
  // trocar o idioma por fora (configurações) deixa uma linha marcando a troca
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

    // Enter numa linha vazia só repete o prompt
    if (!line) {
      commandHistory.resetNavigation();
      pushEntry('');
      return;
    }

    isExecuting.value = true;
    wasCleared = false;
    commandHistory.push(line);

    // A linha aparece no diretório em que foi digitada, mesmo que o comando seja um cd
    const cwd = displayPath.value;

    let outputs;
    try {
      // cat, grep e find leem o texto completo dos nós; na página /terminal o router já
      // esperou os corpos, mas a seção da home só os baixa no primeiro comando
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
      // Se um comando chamou clear(), a linha digitada some junto com a tela;
      // o que veio depois dele (ex.: clear && ls) ainda aparece
      if (!wasCleared) pushEntry(line, outputs, cwd);
      else if (outputs?.length) pushEntry(null, outputs);
      isExecuting.value = false;
    }
  };

  /** ↑: comando anterior. A linha que estava sendo digitada fica guardada para o ↓. */
  const historyPrev = () => {
    const line = commandHistory.prev(input.value);
    if (line !== null) input.value = line;
  };

  /** ↓: comando seguinte; depois do último, volta para a linha que estava sendo digitada. */
  const historyNext = () => {
    const line = commandHistory.next();
    if (line !== null) input.value = line;
  };

  /** Tab: completa a linha ou lista as opções abaixo dela. */
  const complete = () => {
    const result = completeLine(input.value, context);
    if (result?.line !== undefined) input.value = result.line;
    else if (result?.options)
      pushEntry(input.value, [
        { type: 'text', payload: result.options.join('  ') },
      ]);
  };

  /** Ctrl+C: encerra o processo em primeiro plano ou, sem processo, abandona a linha atual (que fica na tela com ^C). */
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
   * Botão vermelho da janela: encerra a sessão. Tela, histórico de comandos e
   * diretório voltam ao início, com um banner novo.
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
