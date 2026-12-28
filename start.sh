#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
export PORT
DIST_DIR="$PROJECT_DIR/dist"
METADATA_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"

/usr/bin/time -p test -d "$PROJECT_DIR/public"
/usr/bin/time -p mkdir -p "$METADATA_DIR"
/usr/bin/time -p rm -rf "$DIST_DIR"
/usr/bin/time -p mkdir -p "$DIST_DIR"
/usr/bin/time -p cp -a "$PROJECT_DIR/public/." "$DIST_DIR/"
/usr/bin/time -p env PROJECT_DIR="$PROJECT_DIR" METADATA_DIR="$METADATA_DIR" node -e 'const fs=require("node:fs"); const path=require("node:path"); const project=process.env.PROJECT_DIR; const directory=path.join(project,"dist"); fs.writeFileSync(path.join(process.env.METADATA_DIR,"deployment-output.json"), JSON.stringify({project,directory}));'

# This project is dependency-free: public/ is the source and copying it to dist/ is the build.
/usr/bin/time -p node "$PROJECT_DIR/serve-dist.mjs"
