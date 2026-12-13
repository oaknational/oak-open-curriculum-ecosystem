import { request } from './test-helpers/loopback-request.js';
import { describe, it, expect, beforeEach } from 'vitest';
import { createApp } from './application.js';
import { createFakeHttpObservability } from './test-helpers/observability-fakes.js';
import { createMockRuntimeConfig } from './test-helpers/auth-error-test-helpers.js';
import type { Express } from 'express';
import { getScratchStaticRoot } from './test-helpers/static-root-fixture.js';

/**
 * The app version on a refused request to `/mcp`.
 *
 * The MCP conformance wrapper reads the server build version from the
 * `x-app-version` header of one unauthenticated HEAD request to `/mcp`
 * before a run. The header middleware is mounted before the Accept guard
 * and the auth routes, so the refusal carries it.
 */
describe('HEAD /mcp — the app version on a refusal', () => {
  let app: Express;

  beforeEach(async () => {
    app = await createApp({
      staticRoot: await getScratchStaticRoot(),
      runtimeConfig: createMockRuntimeConfig({
        dangerouslyDisableAuth: true,
        env: { ALLOWED_HOSTS: 'localhost,127.0.0.1,::1' },
      }),
      observability: createFakeHttpObservability(),
      getWidgetHtml: () => '<!doctype html><html><body>test-widget</body></html>',
    });
  });

  it('a bare HEAD request, refused for its Accept header, still carries the app version', async () => {
    const res = await request(app).head('/mcp').set('Host', 'localhost');

    expect(res.status).toBe(406);
    expect(res.headers['x-app-version']).toBe('0.0.0-test');
  });
});
