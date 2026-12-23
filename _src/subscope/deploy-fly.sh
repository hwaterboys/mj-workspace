#!/usr/bin/env bash
# One-shot Fly.io deploy for SubScope. Requires `fly auth login` first.
set -euo pipefail
cd "$(dirname "$0")"
export PATH="$HOME/.fly/bin:$PATH"
APP=$(sed -n 's/^app = "\(.*\)"/\1/p' fly.toml)
PWFILE=/workspace/subscope-notes/admin-password-prod.txt
mkdir -p /workspace/subscope-notes
[ -s "$PWFILE" ] || (umask 077; python3 -c "import secrets;print(secrets.token_urlsafe(24))" > "$PWFILE")
chmod 600 "$PWFILE"
fly apps list | grep -q "^\s*$APP\b" || fly apps create "$APP"
fly volumes list -a "$APP" | grep -q subscope_data || fly volumes create subscope_data -a "$APP" --region ord --size 1 --yes
printf 'ADMIN_PASSWORD=%s\n' "$(cat "$PWFILE")" | fly secrets import -a "$APP" --stage
fly deploy -a "$APP" --ha=false --remote-only   # one machine: SQLite must not be shared across machines
echo "Deployed: https://$APP.fly.dev"
