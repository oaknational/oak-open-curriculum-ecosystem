/**
 * The tables the `skill-use` topic prints: one row per skill, one column per
 * count. The table of use counts is the one `skill-use report` and a dry-run
 * harvest both print.
 *
 * @packageDocumentation
 */

import type { UseRow } from './report.js';
import type { UseCounts } from './use-counts.js';

/** The count columns, in print order, each with its heading. */
const COLUMNS: readonly { readonly heading: string; readonly count: keyof UseCounts }[] = [
  { heading: 'asks', count: 'ownerAsks' },
  { heading: 'text not read', count: 'ownerAsksTextNotRead' },
  { heading: 'asked later', count: 'ownerAsksLater' },
  { heading: 'calls unprompted', count: 'callsUnprompted' },
  { heading: 'calls prompted', count: 'callsPrompted' },
  { heading: 'reads', count: 'agentReads' },
  { heading: 'shell', count: 'agentShell' },
  { heading: 'sub-agent', count: 'subagentLines' },
];

const COLUMN_GAP = '  ';

/**
 * Lay cells out as a text table of names and counts.
 *
 * @param cells - The table's lines, headings first; each line's first cell
 *   is a name and the rest are counts.
 * @returns One line of text per line of cells, names to the left and counts
 *   to the right under their headings, without a final line break.
 */
function formatTable(cells: readonly (readonly string[])[]): string {
  const widths = cells[0]?.map((_, index) =>
    Math.max(...cells.map((line) => line[index]?.length ?? 0)),
  );
  return cells
    .map((line) =>
      line
        .map((cell, index) => {
          const width = widths?.[index] ?? cell.length;
          return index === 0 ? cell.padEnd(width) : cell.padStart(width);
        })
        .join(COLUMN_GAP),
    )
    .join('\n');
}

/**
 * Lay rows of use counts out as a text table.
 *
 * @param nameHeading - The heading of the first column: what a row is named for.
 * @param rows - The rows, in print order.
 * @returns The heading line and one line per row, without a final line break.
 */
export function formatUseTable(nameHeading: string, rows: readonly UseRow[]): string {
  return formatTable([
    [nameHeading, ...COLUMNS.map((column) => column.heading)],
    ...rows.map((row) => [row.name, ...COLUMNS.map((column) => String(row.counts[column.count]))]),
  ]);
}
