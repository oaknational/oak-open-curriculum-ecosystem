/**
 * Help text for `agent-tools mcp-conformance` (MCP-189).
 *
 * Its own module because the entrypoint sits near the file-length ceiling and
 * this text is the part that grows: every option added, and every worked
 * example the CLI-help contract asks for, lands here rather than crowding the
 * command's logic out of its own file.
 */

/**
 * The CLI truth-set requires at least one COMPLETE, runnable invocation, not
 * only a usage template — an operator running `--help` must be able to copy a
 * line and have it work. Both operations get one, since the flags compose
 * differently for each.
 */
export const HELP_TEXT = `Usage: pnpm -s mcp:conformance --target <url> [options]
(the -s keeps stdout pure JSON: without it, pnpm's own failure reporter
appends to stdout when a failing run exits 1)

Runs MCPJam conformance suites (lockfile-installed @mcpjam/cli) against a
deployed MCP surface. Each suite runs once per MCP protocol revision it is
pinned to: protocol and oauth each at 2026-07-28 and 2025-11-25 (the
specification's latest two), apps at the vendor's default. A run is named
for its suite and revision (protocol-2026-07-28, oauth-2025-11-25, apps),
and its raw report and baseline carry that name. The MCP server's own
part of the OAuth flow is the 401 challenge and the protected-resource
metadata; the authorisation-server metadata, client registration and
sign-in belong to the identity provider. The default unattended plan is
the protocol suite alone: one version read and two vendor runs. An
unattended oauth run happens only when asked for (--suite oauth
--oauth-client-id <id>); it uses a pre-registered public client and
registers nothing, and without the id it fails before any request.
Attended oauth runs register a dynamic client.

Before the first vendor run, the wrapper reads the server's build version
from the x-app-version header of one HEAD request to the target (no
redirect followed). The run report states it as serverVersion; a
baseline records it as seeded.server_version. If it cannot be read, no
vendor run starts and every run fails, naming why. Three operations:

VERDICT (default): each run is compared BY NAME against its committed
baseline (e.g. protocol-2026-07-28-unattended.json,
oauth-dcr-2025-11-25-attended.json) — pass requires a report of the
pinned revision, a usable baseline, retained raw evidence, no
duplicate check ids, zero unexpected failures, the observed skip/fail
sets exactly matching the baseline (each skip's structured reason
included), the vendor's run outcome (passed/failed/incomplete) matching
the baseline's expected_outcome, and the conformance profile matching
its pin (a profile change says to re-seed). Drift on a check that both
the baseline and the run mark pending (run but not scored by the
vendor) is reported under pendingDivergences, never failing the verdict;
a pending mark on one side only fails it. Each suite also carries the
vendor's report data (outcome, score, profile, advisories, every skip
with its reason) as data, never as verdict input. A run against another
server version than its baseline's carries serverVersionDrift: the
checks decide the verdict, and the drift is reported beside it.
Baselines are validated UP FRONT: a missing or unusable baseline fails
the run immediately, with no network contact (the version read
included), naming the --seed path.

SEED (--seed): capture-only. Runs the suites live, retains each run's raw
json-summary report verbatim (the OAuth client id apart) as <report-dir>/<run>.json (the
observation seed for authoring baselines), performs no comparison, and exits 0 iff every capture
succeeded. Without --unattended, the plan drives all three suites LIVE
against the target (both oauth runs are interactive), each run bounded
at 120s.

DRIVE (--drive, MCP-303): enumerates every tool the server advertises,
invokes each once with its ADVERTISED example inputs (derived from the
wire schemas, never guessed), retains each call's raw output under
<report-dir>/tools/, and renders the reviewer walkthrough pack as a
traceable projection of the run. Exits 0 iff the tool list was usable
(non-empty, single page), every advertised tool was exercised
successfully, AND both documented outputs (summary + pack) were
written. Only tools advertising readOnlyHint: true are invoked. Takes
no --suite/--unattended (it enumerates from the server); needs
--credentials-file against an authed surface.

The wrapper's aggregate report goes to stdout AND <report-dir>/summary.json.

Examples (verdict, seed, then drive):
  pnpm -s mcp:conformance --target https://mcp.example.test/mcp --unattended
  pnpm -s mcp:conformance --target https://mcp.example.test/mcp --unattended --seed
  pnpm -s mcp:conformance --target https://mcp.example.test/mcp --drive --credentials-file tmp/creds.json

Options:
  --target <url>             MCP server URL (required), e.g. https://<host>/mcp
  --unattended               Headless credential-free plan (the protocol suite,
                             2026-07-28 and 2025-11-25); forbids --credentials-file
  --oauth-client-id <id>     Pre-registered public OAuth client for an unattended
                             --suite oauth run (required for it, refused otherwise;
                             a public id, replaced by <oauth-client-id> in every
                             raw report, the summary and the printed output)
  --seed                     Capture-only operation (no baseline verdicts)
  --suite <name>             protocol | apps | oauth (repeatable, no duplicates;
                             default: the mode's full plan)
  --credentials-file <path>  OAuth credentials file for authed suites
  --report-dir <path>        Raw-report dir, absolute or repo-root-relative
                             (default tmp/mcp-conformance/<utc-stamp>)
  --baseline-dir <path>      Baseline dir (default: the committed baselines)
  --drive                    Drive operation: exercise every advertised tool,
                             render the reviewer pack
  --pack-out <path>          Reviewer-pack output path (drive only; default
                             <report-dir>/reviewer-pack.md)
  --preamble-file <path>     JSON with the pack's owner-approved preamble
                             sentences (drive only; unmistakable placeholders
                             otherwise)
  -h, --help                 Show this help
`;
