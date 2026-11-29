#!/bin/sh
# Recharge seulement le processus de la sonde identifié par sa commande et son dossier.
set -eu
probe_root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
probe_pid=$(cat "$probe_root/https.pid")
case "$probe_pid" in ''|*[!0-9]*) exit 1;; esac
test "$(readlink "/proc/$probe_pid/cwd")" = "$probe_root"
tr '\0' ' ' < "/proc/$probe_pid/cmdline" | grep -q 'node tooling/public-https-probe.mjs https-config.json'
kill -HUP "$probe_pid"
