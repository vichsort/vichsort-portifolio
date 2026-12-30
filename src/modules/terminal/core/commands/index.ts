import { clearCommand } from './system/clear.ts';
import { whoamiCommand } from './system/whoami.ts';
import { echoCommand } from './system/echo.ts';
import { dateCommand } from './system/date.ts';
import { helpCommand } from './system/help.ts';
import { headerCommand } from './system/header.ts';
import { historyCommand } from './system/history.ts';
import { exitCommand, guiCommand } from './system/exit.ts';
import { pwdCommand } from './fs/pwd.ts';
import { cdCommand } from './fs/cd.ts';
import { lsCommand } from './fs/ls.ts';
import { catCommand } from './fs/cat.ts';
import { treeCommand } from './fs/tree.ts';
import { findCommand } from './fs/find.ts';
import { grepCommand } from './fs/grep.ts';
import {
  aboutCommand,
  skillsCommand,
  certificationsCommand,
  researchesCommand,
  contactCommand,
} from './portfolio/fileCommands.ts';
import { projectsCommand } from './portfolio/projects.ts';
// Resume off for now (ADR 0014)
// import { resumeCommand } from './portfolio/resume.ts';
import { linksCommand } from './portfolio/links.ts';
import { cowsayCommand } from './easter/cowsay.ts';
import { sudoCommand } from './easter/sudo.ts';
import { neofetchCommand } from './easter/neofetch.ts';
import { matrixCommand } from './easter/matrix.ts';
import { rmCommand } from './easter/rm.ts';
import { themeCommand } from './settings/theme.ts';
import { langCommand } from './settings/lang.ts';
import { CommandRegistry } from './registry.ts';
import type { Command } from '../types.ts';

// Command contract: see Command in ../types.ts
const COMMANDS: Command[] = [
  // System
  clearCommand,
  whoamiCommand,
  echoCommand,
  dateCommand,
  helpCommand,
  headerCommand,
  historyCommand,
  exitCommand,
  guiCommand,
  // Filesystem (VFS)
  pwdCommand,
  cdCommand,
  lsCommand,
  catCommand,
  treeCommand,
  findCommand,
  grepCommand,
  // Portfolio
  aboutCommand,
  skillsCommand,
  projectsCommand,
  certificationsCommand,
  researchesCommand,
  contactCommand,
  // resumeCommand, // off for now (ADR 0014)
  linksCommand,
  // Site settings (the terminal page has no navbar)
  themeCommand,
  langCommand,
  // Easter eggs
  cowsayCommand,
  sudoCommand,
  neofetchCommand,
  matrixCommand,
  rmCommand,
];

/** Registry with every terminal command. */
export const createDefaultRegistry = (): CommandRegistry =>
  new CommandRegistry(COMMANDS);
