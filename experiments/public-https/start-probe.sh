#!/bin/sh
# Démarrage idempotent de nos deux écoutes, sans arrêter un processus inconnu.
set -eu
umask 077
probe_root=$(CDPATH= cd -- "$(dirname -- "$0")/../.." && pwd)
cd "$probe_root"
exec 9>start.lock
flock -n 9 || exit 0
node_bin=$(cat runtime-node.path)
test -x "$node_bin"
start_one() {
    role=$1
    port=$2
    config=$3
    entry=tooling/public-https-probe.mjs
    if test "$role" = https && test -f https-entry.path; then entry=$(cat https-entry.path); fi
    case "$entry" in tooling/public-https-probe.mjs|tooling/serve-public-game.mjs) ;; *) exit 1;; esac
    if test -f "$role.pid"; then
        pid=$(cat "$role.pid")
        case "$pid" in ''|*[!0-9]*) pid=0;; esac
        if test "$pid" -gt 1 && test "$(readlink "/proc/$pid/cwd" 2>/dev/null || true)" = "$probe_root" && tr '\0' ' ' < "/proc/$pid/cmdline" | grep -Fq "$entry $config"; then
            return
        fi
    fi
    if ss -ltn | grep -q ":$port "; then
        printf 'Port %s occupé ; démarrage refusé, aucun processus arrêté.\n' "$port" >&2
        return 1
    fi
    # Fermer le verrou dans l'enfant, sinon il resterait détenu pendant toute sa vie.
    nohup "$node_bin" "$entry" "$config" 9>&- > "$role.log" 2>&1 < /dev/null &
    printf '%s\n' "$!" > "$role.pid"
}
start_one challenge 8081 challenge-config.json
start_one https 8444 https-config.json
