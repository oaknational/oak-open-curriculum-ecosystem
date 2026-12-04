/**
 * The Practice-projection class marker.
 *
 * A Practice skill's source of truth lives under `.agent/skills/`; every
 * adapter this pipeline writes DERIVES from a canonical there and records
 * that derivation in its body. That recorded derivation — not the
 * directory's name — is what makes an entry at a projection root a member
 * of the Practice class: names are configurable (the generation prefix is
 * a naming parameter), locations are shared with Vendor-class skills the
 * external machinery installs, but only our own emission writes a file
 * whose shape matches.
 *
 * The marker has TWO forms, one per kind of adapter:
 *
 * - the STUB, a two-line pointer: frontmatter, one title line, and the
 *   pointer line built by {@link adapterStubPointerLine} as the only other
 *   body content. The cross-tool surface (`.agents/skills/`) is written in
 *   this form, and so was the Claude surface before its adapters carried
 *   their skill's text;
 * - the CARRIED BODY: frontmatter, then the comment line built by
 *   {@link carriedBodyMarkerLine} as the FIRST body line, then the
 *   canonical's body. The Claude surface (`.claude/skills/`) is written in
 *   this form. What follows the marker is not part of recognition: the
 *   body is the canonical's to change, and a hand edit below the marker is
 *   drift the checker reports and a run replaces, never a reason to call
 *   the file foreign.
 *
 * {@link parseAdapterStubPointer} reads either form back, on either
 * surface, so a two-line stub an earlier run left on the Claude surface is
 * still ours and the next run replaces it.
 *
 * Recognition is STRUCTURAL, not line-scanning: a document merely quoting
 * a marker line (a fenced example in a foreign SKILL.md, a mention in
 * prose, a marker below a vendor's own heading) is not a member. Each form
 * also requires a clean relative path that targets the generated canonical
 * filename (`SKILL-CANONICAL.md`) — a file pointing anywhere else is a
 * foreign document we never wrote. One NAMED BOUND is inherent to
 * content-based membership: a byte-faithful copy of one of our adapters
 * (e.g. an upstream-published projection re-installed here by the external
 * machinery), or a foreign file that opens with our marker line, is
 * indistinguishable from ours — the marker records a derivation, not an
 * identity. Closing that would need an identity discriminator and is a
 * recorded design decision, not this module's job.
 *
 * The reconciliation sweep, the clear pass, the emission-target guard,
 * and the portability permission census all recognise class membership by
 * parsing this marker back. Builders and parser live together here so the
 * marker's shape has exactly one home: a change to either line's form is a
 * change to class recognition across every consumer — the round-trips and
 * the literal forms are pinned in `adapter-stub.unit.test.ts`. Two
 * environmental dependencies worth knowing: the projection roots are
 * Prettier-ignored (`.prettierignore`), so no formatter reflows adapter
 * bodies out of recognition; and a `canonicalRef` containing a backtick
 * or newline cannot round-trip (the built line stops parsing), so emission
 * REFUSES such a canonical ({@link isRoundTrippableCanonicalRef}) rather
 * than writing an adapter every later check would reject as foreign —
 * canonical directory names never carry either, and the unit test pins
 * both the round-trip and the refusal.
 */
import { CANONICAL_FILENAME } from './discovery.js';

/**
 * Render the pointer line for an adapter stub body.
 *
 * @param canonicalRef - The canonical's path relative to
 *   `.agent/skills/` (e.g. `cognition/structured-inquiry/SKILL-CANONICAL.md`).
 * @returns The marker line recording the stub's derivation.
 */
export function adapterStubPointerLine(canonicalRef: string): string {
  return `Read and follow \`.agent/skills/${canonicalRef}\`.`;
}

/**
 * Render the first body line of an adapter that carries its canonical's
 * body: an HTML comment, so it renders as nothing, naming the file the
 * text was generated from and how to change it.
 *
 * @param canonicalRef - The canonical's path relative to
 *   `.agent/skills/` (e.g. `cognition/structured-inquiry/SKILL-CANONICAL.md`).
 * @returns The marker line recording the adapter's derivation.
 */
export function carriedBodyMarkerLine(canonicalRef: string): string {
  return `<!-- Generated from \`.agent/skills/${canonicalRef}\`; edit that file, then run pnpm skills:generate -->`;
}

const POINTER_LINE_PATTERN = /^Read and follow `\.agent\/skills\/([^`\n]+)`\.$/;
const TITLE_LINE_PATTERN = /^# .+ \(.+\)$/;
const CARRIED_BODY_MARKER_PATTERN =
  /^<!-- Generated from `\.agent\/skills\/([^`\n]+)`; edit that file, then run pnpm skills:generate -->$/;

/**
 * Parse the class marker from adapter content, structurally, in either of
 * its two forms.
 *
 * Membership requires a frontmatter block and then ONE of:
 *
 * - the carried-body form: the first body line (blank lines aside) is the
 *   carried-body marker, exactly, with nothing before or after it on the
 *   line. What follows is not read;
 * - the stub form: the body's only non-empty lines are one title line (a
 *   heading naming the skill and its surface) and the pointer line, in
 *   that order.
 *
 * In both, the captured path must be a clean relative reference (no empty,
 * dot, dot-dot, or backslash segments; at least two) that targets the
 * generated canonical filename. Anything else — a stub with extra body
 * content, a marker quoted inside prose or a fence or below other content,
 * a traversal path — is NOT a Practice projection and is outside our
 * tooling's jurisdiction.
 *
 * @param content - The full text of a `SKILL.md` found at a projection
 *   root.
 * @returns The canonical path relative to `.agent/skills/` the adapter
 *   derives from, or `undefined` when the content is not a Practice
 *   adapter.
 */
export function parseAdapterStubPointer(content: string): string | undefined {
  const body = /^---\r?\n[\s\S]*?\r?\n---\r?\n([\s\S]*)$/u.exec(content)?.[1];
  if (body === undefined) {
    return undefined;
  }
  const canonicalRef = carriedBodyRefOrUndefined(body) ?? stubRefOrUndefined(body);
  if (
    canonicalRef === undefined ||
    !isCleanCanonicalRef(canonicalRef) ||
    !targetsGeneratedCanonical(canonicalRef)
  ) {
    return undefined;
  }
  return canonicalRef;
}

/** The ref the carried-body marker records, when it is the body's first
 * non-blank line; the line is matched as written, never trimmed, so an
 * indented or quoted marker is not one. */
function carriedBodyRefOrUndefined(body: string): string | undefined {
  const firstLine = body.split(/\r?\n/u).find((line) => line !== '');
  return firstLine === undefined ? undefined : CARRIED_BODY_MARKER_PATTERN.exec(firstLine)?.[1];
}

/** The ref a two-line stub's pointer records: exactly two non-empty body
 * lines, a title line and then the pointer line. `undefined` on any other
 * shape. */
function stubRefOrUndefined(body: string): string | undefined {
  const lines = body
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter((line) => line !== '');
  const [title, pointer] = lines;
  if (lines.length !== 2 || title === undefined || pointer === undefined) {
    return undefined;
  }
  return TITLE_LINE_PATTERN.test(title) ? POINTER_LINE_PATTERN.exec(pointer)?.[1] : undefined;
}

function isCleanCanonicalRef(canonicalRef: string): boolean {
  const segments = canonicalRef.split('/');
  return (
    segments.length >= 2 &&
    segments.every(
      (segment) => segment !== '' && segment !== '.' && segment !== '..' && !segment.includes('\\'),
    )
  );
}

/** Membership and round-trip require the marker to target the generator's own
 * canonical filename (`CANONICAL_FILENAME`, single-sourced from `discovery.ts`):
 * every adapter we write names `<dir>/SKILL-CANONICAL.md`, so a clean ref
 * targeting any other filename (e.g. `vendor/README.md`) is a foreign file we
 * never emitted and must stay out of the Practice class — and out of `--clear`'s
 * destructive jurisdiction (review round 4, 2026-08-12). */
function targetsGeneratedCanonical(canonicalRef: string): boolean {
  return canonicalRef.split('/').at(-1) === CANONICAL_FILENAME;
}

/**
 * Whether a canonical ref can round-trip through the class marker — the
 * builders must be able to write it AND {@link parseAdapterStubPointer} read
 * it back to the same value. A backtick or newline breaks both marker-line
 * patterns (the built line stops parsing); the clean-ref rules (≥2 segments;
 * no empty, dot, dot-dot, or backslash segment) are the parser's own
 * acceptance test. Emission checks this before writing so a non-round-trippable
 * canonical (a pathological directory name) is REFUSED, never written as an
 * adapter every later check would then reject as foreign.
 */
export function isRoundTrippableCanonicalRef(canonicalRef: string): boolean {
  return (
    !canonicalRef.includes('`') &&
    !canonicalRef.includes('\n') &&
    isCleanCanonicalRef(canonicalRef) &&
    targetsGeneratedCanonical(canonicalRef)
  );
}
