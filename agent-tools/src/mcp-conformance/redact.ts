/**
 * Redaction of the configured OAuth client id from vendor output. The vendor
 * writes the id into its own report (the authorisation request's output and
 * its credentials log) and can quote it in stderr or error text, and that text
 * reaches the raw reports, the run summary and the workflow's annotations.
 * `runMcpConformance` wraps the IO once with {@link redactingIo}, so every
 * vendor-derived string the runner writes or prints carries the marker in
 * place of the id.
 */
import { err, isErr, ok } from '@oaknational/result';

import { type McpConformanceIo } from './io-port.js';

/** The fixed marker that stands in for the client id. */
export const REDACTED_CLIENT_ID = '<oauth-client-id>';

/**
 * Replace every form the id can take in vendor text: as given, escaped inside
 * a JSON string, and percent-encoded inside a URL.
 */
export function redactClientId(text: string, clientId: string): string {
  const forms = new Set([
    clientId,
    JSON.stringify(clientId).slice(1, -1),
    encodeURIComponent(clientId),
  ]);
  return [...forms].reduce((redacted, form) => redacted.replaceAll(form, REDACTED_CLIENT_ID), text);
}

/**
 * The IO with the client id redacted from everything the vendor returns, at
 * the spawn seam: stdout (before retention and parse), stderr, and a launch
 * failure's message. Without an id the IO is returned unchanged.
 */
export function redactingIo(io: McpConformanceIo, clientId: string | undefined): McpConformanceIo {
  const id = clientId?.trim() ?? '';
  if (id === '') {
    return io;
  }
  return {
    ...io,
    runMcpjam: (args) => {
      const spawned = io.runMcpjam(args);
      if (isErr(spawned)) {
        return err(new Error(redactClientId(spawned.error.message, id)));
      }
      return ok({
        exitCode: spawned.value.exitCode,
        stdout: redactClientId(spawned.value.stdout, id),
        stderr: redactClientId(spawned.value.stderr, id),
      });
    },
  };
}
