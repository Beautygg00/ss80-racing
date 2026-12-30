#!/bin/bash
# bash tools/sito.sh <cartella>  -> gioco come sito statico: public/ piu' le librerie che server.mjs prende da node_modules
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p "$1"
cp -R public/. "$1/"
rm -f "$1"/studio*
cp node_modules/three/build/three.module.js node_modules/three/build/three.core.js "$1/"
cp node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js "$1/round.js"
cp node_modules/three/examples/jsm/utils/BufferGeometryUtils.js "$1/merge.js"
