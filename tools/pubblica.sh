#!/bin/bash
# bash tools/pubblica.sh "messaggio"  -> manda su GitHub i file dell'ultimo commit, senza la storia locale e senza le cartelle private o vecchie
set -euo pipefail
cd "$(dirname "$0")/.."
URL=https://github.com/Beautygg00/ss80-racing.git
export GIT_INDEX_FILE="$(mktemp -d)/index"
git read-tree HEAD
git rm -rq --cached --ignore-unmatch unused v1 v2 v3
tree=$(git write-tree)
git fetch -q "$URL" main 2>/dev/null && parent=(-p "$(git rev-parse FETCH_HEAD)") || parent=()
export GIT_AUTHOR_NAME=Gigi GIT_AUTHOR_EMAIL=149827499+Beautygg00@users.noreply.github.com
export GIT_COMMITTER_NAME=$GIT_AUTHOR_NAME GIT_COMMITTER_EMAIL=$GIT_AUTHOR_EMAIL
c=$(git commit-tree "$tree" ${parent[@]+"${parent[@]}"} -m "${1:-$(git log -1 --format=%B)}")
[[ ${DRY:-} ]] && { echo "$c"; exit; }
git -c http.postBuffer=104857600 -c http.version=HTTP/1.1 push "$URL" "$c:refs/heads/main"
