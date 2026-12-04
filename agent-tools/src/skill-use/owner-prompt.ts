/**
 * What an owner prompt's text says about commands.
 *
 * @remarks
 * The vendor writes a typed command as tagged text: the command's name, then
 * what the owner typed after it as its arguments. A line the owner typed with
 * several commands stacked at its start is written as one such entry per
 * command, each carrying the same arguments.
 *
 * A mention is a command named in passing: a slash and a name, where the
 * slash is not preceded by a word character, a dot, a slash or a hyphen, so a
 * name inside a path or a URL is not one, and the name is not followed by a
 * colon and a second name, which would make it a plugin's name. This module
 * reads names as written. Whether a name is a skill of this estate is the
 * population's to say.
 *
 * @packageDocumentation
 */

/** The commands an owner prompt names, each without its slash. */
export interface OwnerPrompt {
  /** The command the prompt opens with; `undefined` for a prompt that is plain text. */
  readonly command: string | undefined;
  /**
   * The commands mentioned in a typed command's arguments, or anywhere in a
   * plain prompt: each name once, in the order met.
   */
  readonly mentions: readonly string[];
}

const COMMAND_MESSAGE_OPEN = '<command-message>';
const COMMAND_NAME = /<command-name>\/?([^<]*)<\/command-name>/u;
const COMMAND_ARGS_OPEN = '<command-args>';
const COMMAND_ARGS_CLOSE = '</command-args>';

/** A slash that starts a token, and the lower-case hyphenated name after it. */
const MENTION = /(?<![\w./-])\/([a-z0-9]+(?:-[a-z0-9]+)*)/gu;

/**
 * What follows a plugin's name in a plugin's command (`/<plugin>:<skill>`): a
 * colon and the skill's name, with nothing between. The name before it is the
 * plugin's, so such a token mentions no command of this estate. A colon that
 * ends a clause (`/name: do this`) is followed by a space and is punctuation.
 */
const PLUGIN_SKILL_FOLLOWS = /^:[a-z0-9]/u;

/**
 * Read an owner prompt's text.
 *
 * @param text - The text of a prompt the owner typed.
 * @returns The command it opens with, if it is a typed command, and the
 *   commands it mentions.
 */
export function readOwnerPrompt(text: string): OwnerPrompt {
  const opening = text.trimStart();
  if (!opening.startsWith(COMMAND_MESSAGE_OPEN) && !opening.startsWith('<command-name>')) {
    return { command: undefined, mentions: mentionsIn(text) };
  }
  return {
    command: (COMMAND_NAME.exec(opening)?.[1] ?? '').trim(),
    mentions: mentionsIn(argumentsOf(opening)),
  };
}

/** What the owner typed after a command: the text between the argument tags, or nothing. */
function argumentsOf(commandText: string): string {
  const open = commandText.indexOf(COMMAND_ARGS_OPEN);
  const close = commandText.lastIndexOf(COMMAND_ARGS_CLOSE);
  return open === -1 || close < open
    ? ''
    : commandText.slice(open + COMMAND_ARGS_OPEN.length, close);
}

/**
 * The commands a text names in passing.
 *
 * @param text - Text the owner typed.
 * @returns Each name once, without its slash, in the order met.
 */
export function mentionsIn(text: string): readonly string[] {
  const names = new Set<string>();
  for (const match of text.matchAll(MENTION)) {
    const end = match.index + match[0].length;
    if (!PLUGIN_SKILL_FOLLOWS.test(text.slice(end, end + 2))) {
      names.add(match[1] ?? '');
    }
  }
  return [...names];
}
