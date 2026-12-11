#!/usr/bin/env bash
# Składa katalog dist/ do wdrożenia na Cloudflare — te same wykluczenia co
# .dockerignore + Dockerfile (obraz Caddy na Railway).
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
rsync -a \
  --exclude=/.git --exclude=/.gitignore --exclude=/README.md --exclude='*.py' \
  --exclude=node_modules --exclude=/.claude --exclude=/.pi --exclude=/.github --exclude=/scripts \
  --exclude=/obrazy --exclude=/dane/wojewodztwa.geojson --exclude=/dane/imgw-hydro.json \
  --exclude=/Dockerfile --exclude=/Caddyfile --exclude=/.dockerignore \
  --exclude=/cloudflare --exclude=/wrangler.jsonc --exclude=/dist --exclude=/.wrangler \
  --exclude=__pycache__ --exclude=/error.log \
  ./ dist/
cp cloudflare/_headers dist/_headers
echo "dist: $(find dist -type f | wc -l) plików, $(du -sh dist | cut -f1)"
