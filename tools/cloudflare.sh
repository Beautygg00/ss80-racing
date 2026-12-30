#!/bin/bash
# bash tools/cloudflare.sh [prova]  -> pubblica su Cloudflare gioco e stanze online, sempre dall'ultimo commit (mai lavori a meta'). "prova": in locale sulla 8787
set -euo pipefail
cd "$(dirname "$0")/.."
export WRANGLER_HIDE_BANNER=true
T="$(mktemp -d)"; git archive HEAD public online tools/sito.sh | tar -x -C "$T"
ln -s "$PWD/node_modules" "$T/node_modules"
bash "$T/tools/sito.sh" "$T/online/sito"
[[ ${1:-} == prova ]] && exec npx --yes wrangler@4 dev -c "$T/online/wrangler.jsonc" --port "${PORT:-8787}"
npx --yes wrangler@4 deploy -c "$T/online/wrangler.jsonc"
