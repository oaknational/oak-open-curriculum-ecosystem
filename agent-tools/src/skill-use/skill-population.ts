/**
 * The skills that exist now, and how a session record refers to one.
 *
 * @remarks
 * A record names a skill in two ways. A name the owner typed or the agent
 * called carries the estate's adapter prefix (`<prefix><id>`). A path names it
 * by a folder: below a skills root (`.agent/skills/`, `.agents/skills/` or
 * `.claude/skills/`) the first path segment that is a current skill's leaf id,
 * with or without the prefix, is that skill, whatever folders stand before it.
 * A path below `.agent/skills/` is into the skill's canonical folder; one
 * below the other two roots is into an adapter folder, whose file may hold
 * the skill's text or only the old pointer to it, so a read of it shows the
 * text only when what came back was the text (`text-held.ts`).
 * A skill keeps its leaf id when it moves between concerns, so a path written
 * before a move still names it; leaf ids are unique across the estate.
 *
 * Paths are matched by their segments in the text. Nothing here builds a
 * filesystem path from what a record says.
 *
 * @packageDocumentation
 */

/** One current skill: its leaf id and its folder below the skills root. */
export interface SkillRef {
  readonly id: string;
  readonly relativeDir: string;
}

/** The current skills and the prefix their adapters carry. */
export interface SkillPopulation {
  readonly prefix: string;
  /** The current leaf ids. */
  readonly ids: ReadonlySet<string>;
}

/** What a typed or called name refers to. */
export type NamedSkill =
  | { readonly kind: 'skill'; readonly id: string }
  /** A name that carries the prefix and names no current skill: one renamed or removed, or a mistyping. */
  | { readonly kind: 'not-a-skill-now'; readonly name: string }
  /** A name without the prefix, or a plugin's (`<plugin>:<skill>`): a skill this repository does not hold, or a built-in command. */
  | { readonly kind: 'other' };

/** What stands between a plugin's name and its skill's in a plugin skill's name. */
const PLUGIN_SEPARATOR = ':';

/**
 * The population a scan reads names and paths against.
 *
 * @param prefix - The prefix the estate's adapters carry, such as `oak-`.
 * @param skills - The current skills.
 * @returns The population.
 */
export function skillPopulation(prefix: string, skills: readonly SkillRef[]): SkillPopulation {
  return { prefix, ids: new Set(skills.map((skill) => skill.id)) };
}

/**
 * What a typed or called name refers to.
 *
 * @param population - The current skills.
 * @param name - A command name without its slash, or a called skill's name.
 * @returns The skill, the name when it carries the prefix and is no skill
 *   now, or `other` for a name without the prefix and for a plugin's skill,
 *   whose plugin may itself be named with the prefix.
 */
export function skillNamed(population: SkillPopulation, name: string): NamedSkill {
  if (population.prefix.length === 0 || !name.startsWith(population.prefix)) {
    return { kind: 'other' };
  }
  if (name.includes(PLUGIN_SEPARATOR)) {
    return { kind: 'other' };
  }
  const id = name.slice(population.prefix.length);
  return population.ids.has(id) ? { kind: 'skill', id } : { kind: 'not-a-skill-now', name };
}

/**
 * A skills root that starts a path segment, and the path below it: up to
 * white space, a quote or a shell operator.
 */
const PATH_BELOW_SKILLS_ROOT = /(?<!\w)\.(agents|agent|claude)\/skills\/([^\s"'`|;&<>()]*)/gu;

/** The root the canonical skill folders stand below; the other roots hold adapters. */
const CANONICAL_ROOT = 'agent';

/** The skills a call showed files of, by where the files stand. */
export interface SkillsShown {
  /** The skills whose canonical folder a path points into. */
  readonly fromCanonical: readonly string[];
  /** The skills whose adapter folder a path points into, and no canonical path does. */
  readonly fromAdapter: readonly string[];
}

/** The folders inside a skill's folder that record its evaluation and its use, and are no part of its text. */
const NOT_SKILL_TEXT: ReadonlySet<string> = new Set(['evals', 'logs']);

/**
 * The skills whose folders the paths in a text point into.
 *
 * @param population - The current skills.
 * @param text - A file path, or a shell command that may hold several.
 * @returns Each skill's id once, in the order met. A path into a skill's
 *   `evals` or `logs` folder is not a path into the skill.
 */
export function skillsInPaths(population: SkillPopulation, text: string): readonly string[] {
  return [...new Set(pathsIn(population, text).map((path) => path.id))];
}

/** Each path into a current skill's folder, in the order met: the skill, and whether the folder is the canonical one. */
function pathsIn(
  population: SkillPopulation,
  text: string,
): readonly { readonly id: string; readonly canonical: boolean }[] {
  const paths: { readonly id: string; readonly canonical: boolean }[] = [];
  for (const match of text.matchAll(PATH_BELOW_SKILLS_ROOT)) {
    const id = skillInSegments(population, (match[2] ?? '').split('/'));
    if (id !== undefined) {
      paths.push({ id, canonical: match[1] === CANONICAL_ROOT });
    }
  }
  return paths;
}

/**
 * The skills whose files the paths in a text point at, by where the files stand.
 *
 * @param population - The current skills.
 * @param text - A file path, or the part of a shell command that prints files.
 * @returns Each skill once: under its canonical folder when any path points
 *   there, and otherwise under its adapter folder.
 */
export function skillsShownInPaths(population: SkillPopulation, text: string): SkillsShown {
  const paths = pathsIn(population, text);
  const fromCanonical = new Set(paths.filter((path) => path.canonical).map((path) => path.id));
  const fromAdapter = new Set(
    paths.filter((path) => !fromCanonical.has(path.id)).map((path) => path.id),
  );
  return { fromCanonical: [...fromCanonical], fromAdapter: [...fromAdapter] };
}

/**
 * The programs that print a file's content: a shell command that runs one
 * over a skill's text put that text in front of the agent.
 */
const CONTENT_PRINTERS: ReadonlySet<string> = new Set([
  'cat',
  'head',
  'tail',
  'sed',
  'awk',
  'less',
  'more',
  'bat',
  'nl',
]);

/** What separates the simple commands of a shell command line. */
const COMMAND_SEPARATOR = /\|\||&&|[|;&\n]/u;

/**
 * The skills whose text a shell command prints.
 *
 * @remarks
 * A command that only names a skill's path (`wc -l`, `ls`, `grep`) does not
 * show the agent the text. One of its simple commands must run a
 * content-printing program (`cat`, `head`, `tail`, `sed`, `awk`, `less`,
 * `more`, `bat`, `nl`) and name the path itself.
 *
 * @param population - The current skills.
 * @param command - A shell command line.
 * @returns Each such skill once, by where the printed files stand.
 */
export function skillsPrintedBy(population: SkillPopulation, command: string): SkillsShown {
  const printing: string[] = [];
  for (const simple of command.split(COMMAND_SEPARATOR)) {
    const words = simple.trim().split(/\s+/u);
    const program = words.find((word) => !/^\w+=/u.test(word)) ?? '';
    if (CONTENT_PRINTERS.has(program.slice(program.lastIndexOf('/') + 1))) {
      printing.push(simple);
    }
  }
  return skillsShownInPaths(population, printing.join('\n'));
}

/** The skill the first naming segment names, unless the segment after it is not skill text. */
function skillInSegments(
  population: SkillPopulation,
  segments: readonly string[],
): string | undefined {
  for (const [index, segment] of segments.entries()) {
    const id = skillOfSegment(population, segment);
    if (id !== undefined) {
      return NOT_SKILL_TEXT.has(segments[index + 1] ?? '') ? undefined : id;
    }
  }
  return undefined;
}

/** The skill a whole path segment names: its leaf id, bare or carrying the prefix. */
function skillOfSegment(population: SkillPopulation, segment: string): string | undefined {
  if (population.ids.has(segment)) {
    return segment;
  }
  const named = skillNamed(population, segment);
  return named.kind === 'skill' ? named.id : undefined;
}
