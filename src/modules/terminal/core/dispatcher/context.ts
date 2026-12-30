import type { CommandContext } from '../types.ts';

type ContextOptions = Pick<
  CommandContext,
  'vfs' | 'registry' | 't' | 'globalState'
> &
  Partial<
    Pick<
      CommandContext,
      | 'router'
      | 'user'
      | 'host'
      | 'clear'
      | 'spawn'
      | 'restart'
      | 'shellHistory'
      | 'onCommand'
    >
  >;

/**
 * Execution context injected into every command (the third parameter of execute).
 * The fields are described in CommandContext (../types.ts); the optional ones default to
 * no router, user vitor@vichos, and clear/spawn/restart/shellHistory/onCommand that do nothing.
 */
export function createCommandContext({
  vfs,
  registry,
  t,
  globalState,
  router = null,
  user = 'vitor',
  host = 'vichos',
  clear = () => {},
  spawn = async () => ({ interrupted: false }),
  restart = () => {},
  shellHistory = { list: () => [], clear: () => {} },
  onCommand = () => {},
}: ContextOptions): CommandContext {
  return {
    vfs,
    registry,
    t,
    globalState,
    router,
    user,
    host,
    clear,
    spawn,
    restart,
    shellHistory,
    onCommand,
    get locale() {
      return globalState.locale.value;
    },
    // stdin and isPiped: filled in by dispatchLine for each command
    stdin: null,
    isPiped: false,
  };
}
