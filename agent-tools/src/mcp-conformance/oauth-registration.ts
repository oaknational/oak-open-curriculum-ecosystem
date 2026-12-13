/**
 * The OAuth registration strategy of each mode, and the argv it gives. An
 * unattended run uses a pre-registered public client, so it registers
 * nothing; an attended run registers a dynamic client. The pre-registered
 * strategy carries its client id in its type, so its argv cannot be composed
 * without one.
 */
import { err, ok, type Result } from '@oaknational/result';

import { type ConformanceMode } from './types.js';

/** Each mode's OAuth registration: unattended runs register nothing. */
export const OAUTH_REGISTRATION: Readonly<Record<ConformanceMode, 'preregistered' | 'dcr'>> = {
  unattended: 'preregistered',
  attended: 'dcr',
};

/** An OAuth run's registration: a pre-registered run always has its id. */
export type OauthRegistration =
  { readonly strategy: 'dcr' } | { readonly strategy: 'preregistered'; readonly clientId: string };

/** The mode's registration; a pre-registered one needs a non-blank id, trimmed. */
export function oauthRegistration(
  mode: ConformanceMode,
  oauthClientId: string | undefined,
): Result<OauthRegistration, Error> {
  if (OAUTH_REGISTRATION[mode] === 'dcr') {
    return ok({ strategy: 'dcr' });
  }
  const clientId = oauthClientId?.trim() ?? '';
  return clientId === ''
    ? err(
        new Error(
          `an unattended oauth run uses a pre-registered OAuth client and needs --oauth-client-id <id>`,
        ),
      )
    : ok({ strategy: 'preregistered', clientId });
}

/** The argv a registration gives: a pre-registered one always carries its id. */
export function registrationArgs(registration: OauthRegistration): readonly string[] {
  return registration.strategy === 'dcr'
    ? ['--registration', 'dcr']
    : ['--registration', 'preregistered', '--client-id', registration.clientId];
}
