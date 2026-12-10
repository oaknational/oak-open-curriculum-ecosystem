#!/usr/bin/env bash

# The bash floor: the shellcheck gate holds it once and requires this guard first.
if ((BASH_VERSINFO[0] < 5 || (BASH_VERSINFO[0] == 5 && BASH_VERSINFO[1] < 2))); then
  echo "bash 5.2 or later is required, found ${BASH_VERSION}: install it (brew install bash on macOS, apt-get install bash on Debian 12 or Ubuntu 24.04 and later) and put it first on PATH" >&2
  exit 2
fi

set -euo pipefail

# A Claude cloud session: the documented remote flag, and an Anthropic-hosted environment type
# (`cloud`, or `cloud_` and a qualifier, such as `cloud_default`).
[[ "${CLAUDE_CODE_REMOTE:-}" == "true" && "${CLAUDE_CODE_REMOTE_ENVIRONMENT_TYPE:-}" =~ ^cloud(_[a-z0-9_]+)?$ ]]
