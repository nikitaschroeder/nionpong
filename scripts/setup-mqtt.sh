#!/usr/bin/env bash
# Stores MQTT settings in the dotnet user-secrets store for the API (nothing is written to tracked files).
# The password is written straight to secrets.json via a pipe, never as a command-line argument.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../backend/NionPong.Api"

command -v python3 >/dev/null || { echo "python3 is required but was not found." >&2; exit 1; }

dotnet user-secrets init
read -rp "Host: " host
read -rp "Port [1883]: " port
read -rp "Username: " user
read -rsp "Password: " pass
echo

id=$(grep -oE '<UserSecretsId>[^<]+' NionPong.Api.csproj | sed 's/<UserSecretsId>//')
[ -n "$id" ] || { echo "UserSecretsId not found in NionPong.Api.csproj." >&2; exit 1; }
dir="$HOME/.microsoft/usersecrets/$id"

umask 077
mkdir -p "$dir"
# printf is a shell builtin, so the values reach python through a pipe, not argv.
printf '%s\n%s\n%s\n%s\n' "$host" "${port:-1883}" "$user" "$pass" | python3 -I -c '
import json, os, sys
path = sys.argv[1]
host, port, user, pw = (sys.stdin.readline().rstrip("\n") for _ in range(4))
try:
    with open(path) as f:
        data = json.load(f)
except FileNotFoundError:
    data = {}
data.update({"Mqtt:Host": host, "Mqtt:Port": port, "Mqtt:Username": user, "Mqtt:Password": pw})
fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
with os.fdopen(fd, "w") as f:
    json.dump(data, f, indent=2)
' "$dir/secrets.json"
chmod 600 "$dir/secrets.json"
echo "MQTT secrets saved."
