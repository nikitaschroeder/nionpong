#!/usr/bin/env bash
# Builds the downloadable app into dist/. Usage: build/publish.sh <win-x64|osx-arm64|osx-x64> <version>
set -euo pipefail

rid=${1:?usage: build/publish.sh <rid> <version>}
version=${2:?usage: build/publish.sh <rid> <version>}
cd "$(dirname "$0")/.."
api=backend/NionPong.Api

(cd frontend && npm ci && npm run build)
rm -rf "$api/wwwroot"
# The copy is only needed for publishing; left behind, dev runs would serve it.
trap 'rm -rf "$api/wwwroot"' EXIT
cp -R frontend/dist/frontend/browser "$api/wwwroot"

rm -rf dist
dotnet publish "$api" -c Release -r "$rid" -p:Packaged=true -p:Version="$version" -o dist/publish

ext=""
if [[ $rid == win-* ]]; then ext=.exe; fi
# Only the binary is shipped, so everything it reads must be inside it.
for content in wwwroot appsettings.json; do
  if [[ -e dist/publish/$content ]]; then echo "$content was not bundled into the app" >&2; exit 1; fi
done
mv "dist/publish/NionPong.Api$ext" "dist/nionpong$ext"
rm -rf dist/publish

# A zip keeps the executable bit through the download.
if [[ $rid == osx-* ]]; then (cd dist && zip -q "nionpong-mac-${rid#osx-}.zip" nionpong); fi
