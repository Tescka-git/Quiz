#!/bin/sh
# Renouvellement utilisateur ; la validation HTTP-01 doit rester accessible depuis Internet.
set -eu
probe_root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
"$probe_root/experiments/public-https/start-probe.sh"
exec "$probe_root/certbot-venv/bin/certbot" renew \
  --config-dir "$probe_root/acme" --work-dir "$probe_root/work" --logs-dir "$probe_root/logs" \
  --cert-name jeu.ddns.net --quiet --max-log-backups 10 \
  --deploy-hook "$probe_root/experiments/public-https/reload-probe.sh"
