# MCP app: statements that still describe the removed landing page, 2026-12-15

The MCP app serves no page at `/`:
`apps/oak-curriculum-mcp-streamable-http/src/app/static-content.ts` line 7 says `/` has no route
and returns 404 (the owner's ruling of 2026-08-20). The passages below still describe a landing
page or depend on one. Each was read at `2f043dcd9` on 2026-12-15. They were first recorded on
2026-09-17 and 2026-09-20 during release integration work; each still reads as recorded.

Standard for every item: `principles.md` §Misleading docs are blocking.

1. `apps/oak-curriculum-mcp-streamable-http/docs/deployment-architecture.md` lines 398 and 400:
   the phase diagram lists "Phase 5: Static Assets & Landing Page" with a "Landing Page Handler
   (/)".
2. `apps/oak-curriculum-mcp-streamable-http/docs/middleware-chain.md` line 68 ("9a. Landing Page
   Handler") and lines 120–121 (the sequence diagram passes a request to a landing page handler
   that returns landing page HTML). The document lists no terminal phase; the app's chain ends
   in a JSON 404 for every request that reaches the end of it, after the diagnostic routes and
   before the error handlers.
3. `apps/oak-curriculum-mcp-streamable-http/src/app/health-endpoints.ts` lines 22, 32 and 36:
   comments say the root landing page is mounted in `static-content.ts` and that a probe could
   be handed the landing page.
4. `apps/oak-curriculum-mcp-streamable-http/src/mcp-registry/server-json.ts` line 82: the
   docstring places `server.json` "under the gitignored `.generated/` directory, alongside the
   baked landing page". `git check-ignore -v
   apps/oak-curriculum-mcp-streamable-http/.generated/server.json` matches no rule (exit 1), so a
   build that writes the file leaves an untracked file in the tree.
5. `docs/architecture/architectural-decisions/217-*` (server-rendered HTML in the MCP app)
   reads `**Status**: Accepted`, and the surface it decides for `/` is gone. Its status is an
   owner decision.

Each item is its own small pull request, or one pull request for items 1 to 4, which are
documentation and comments only.
