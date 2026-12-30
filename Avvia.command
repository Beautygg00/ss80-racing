#!/bin/zsh
cd "${0:A:h}"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
[[ -d node_modules ]] || npm ci
(sleep 1; open http://localhost:8090) &
npm start
