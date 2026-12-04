/**
 * Why a scan gives a harvest nothing to do.
 *
 * @remarks
 * A run that found nothing is a failure and says so. Where records were left
 * out unread, or tool calls were of a form the reader does not read, the
 * reason counts them: a run that read none of a platform's records, or none
 * of a session's commands, must not read as a repository with no use.
 * Counts only.
 *
 * @packageDocumentation
 */

import type { RecordsScan } from './records-scan.js';

/**
 * Why a scan gives a harvest nothing to do, if it does.
 *
 * @param scan - What the records say.
 * @returns The reason, or `undefined` when the scan found a use.
 */
export function emptinessOf(scan: RecordsScan): string | undefined {
  const records = scan.sessions + scan.subagentRecords;
  if (records === 0) {
    return `no session record of this repository was found in the session-records directories${leftOut(scan)}`;
  }
  if (scan.lines.length > 0) {
    return undefined;
  }
  const scanned =
    records === 1
      ? '1 session record was scanned'
      : `${String(records)} session records were scanned`;
  return `${scanned} and no use of any skill was found${leftOut(scan)}`;
}

/** The records left out unread, counted, when there are any. */
function leftOut(scan: RecordsScan): string {
  const counts = [
    ...counted(
      'compressed Codex records not read, this Node runtime has no zstd',
      scan.compressedNotRead,
    ),
    ...counted('Codex records not read, their read failed', scan.recordsNotRead),
    ...counted('Codex tool calls not read as a command or a patch', scan.callsNotRead),
  ];
  return counts.length === 0 ? '' : ` (${counts.join('; ')})`;
}

function counted(label: string, count: number): readonly string[] {
  return count === 0 ? [] : [`${label}: ${String(count)}`];
}
