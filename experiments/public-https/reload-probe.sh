#!/bin/sh
# Recharge seulement le processus de la sonde identifié par sa commande et son dossier.
set -eu
probe_root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
probe_pid=$(cat "$probe_root/https.pid")
case "$probe_pid" in ''|*[!0-9]*) exit 1;; esac
test "$(readlink "/proc/$probe_pid/cwd")" = "$probe_root"
entry=tooling/public-https-probe.mjs
if test -f "$probe_root/https-entry.path"; then entry=$(cat "$probe_root/https-entry.path"); fi
case "$entry" in tooling/public-https-probe.mjs|tooling/serve-public-game.mjs) ;; *) exit 1;; esac
tr '\0' ' ' < "/proc/$probe_pid/cmdline" | grep -Fq "$entry https-config.json"
kill -HUP "$probe_pid"
