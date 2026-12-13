/**
 * The version of the MCP server a conformance run measures.
 *
 * A baseline is the expected outcome of the suites against one build of the
 * server, so it records that build's version, and a verdict states the version
 * it observed. The deployed Oak MCP server sets its build version as the
 * `x-app-version` response header on every response from `/mcp`, the refusals
 * an unauthenticated client meets included (401, 405 and 406). The server's
 * MCP `serverInfo.version` is unreachable here: the vendor reports it only in
 * the details of a passing initialize check, which an unauthenticated run
 * never reaches.
 *
 * The wrapper reads the header itself, with one HEAD request to the target,
 * before the first vendor run, and follows no redirect: a version read from
 * another URL is not the target's.
 */

/**
 * The server version a run measured, read from the target before the first
 * vendor run, or why it could not be read.
 */
export type ServerVersionRead =
  | { readonly kind: 'read'; readonly version: string }
  | { readonly kind: 'unavailable'; readonly reason: string };

/**
 * A verdict run against a server build other than the one its baseline was
 * seeded against. Reported, never a verdict input: the checks decide the
 * verdict, and a release that changes none of them still passes.
 */
export interface ServerVersionDrift {
  readonly seeded: string;
  readonly observed: string;
  readonly message: string;
}

/** The response header the server reports its build version in. */
export const SERVER_VERSION_HEADER = 'x-app-version';

/** The part of an HTTP response the version is read from. */
export interface VersionResponse {
  readonly status: number;
  /** The header's value, or `null` when the response does not carry it. */
  readonly header: string | null;
}

/**
 * One HEAD request to the target, without following redirects. Rejects when
 * no response arrives (refused connection, timeout).
 */
export type VersionHeadRequest = (target: string) => Promise<VersionResponse>;

/**
 * Read the version from a response. Any status counts, refusals included,
 * since an unauthenticated request to `/mcp` is refused by design; a redirect
 * does not, since it answers for another URL.
 */
export function serverVersionFromResponse(response: VersionResponse): ServerVersionRead {
  if (response.status >= 300 && response.status < 400) {
    return {
      kind: 'unavailable',
      reason: `the target answered HTTP ${String(response.status)}, a redirect; the version is read from the target URL itself, so pass the URL the redirect names as --target`,
    };
  }
  const version = response.header?.trim() ?? '';
  if (version === '') {
    return {
      kind: 'unavailable',
      reason: `the target's HTTP ${String(response.status)} response carries no ${SERVER_VERSION_HEADER} header`,
    };
  }
  return { kind: 'read', version };
}

/** Read the target's version through the injected request. */
export async function readServerVersion(
  target: string,
  head: VersionHeadRequest,
): Promise<ServerVersionRead> {
  try {
    return serverVersionFromResponse(await head(target));
  } catch (error) {
    return {
      kind: 'unavailable',
      reason: `the HEAD request to the target failed: ${failureText(error)}`,
    };
  }
}

/**
 * A failed request's message with its cause: Node's fetch rejects with the
 * bare "fetch failed" and keeps the reason (refused, timed out, bad port) as
 * the error's cause.
 */
function failureText(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }
  return error.cause instanceof Error ? `${error.message} (${error.cause.message})` : error.message;
}

/**
 * The version drift between a baseline and a verdict run: the build the
 * baseline was seeded against and the build this run measured, or undefined
 * when they are the same.
 */
export function serverVersionDrift(
  seeded: string,
  observed: string,
): ServerVersionDrift | undefined {
  if (seeded === observed) {
    return undefined;
  }
  return {
    seeded,
    observed,
    message: `the baseline was seeded against server version ${seeded} and this run measured ${observed}: the verdict compares a different build with the baseline; if the server changed behaviour on purpose, re-seed`,
  };
}
