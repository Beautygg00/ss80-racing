#!/bin/bash
# bash tools/sito.sh <cartella>  -> gioco come sito statico: public/ piu' le librerie che server.mjs prende da node_modules.
# Tutti i file stanno in g-<impronta>/, che cambia nome a ogni versione: il browser non puo' mescolare file vecchi e nuovi.
# index.html chiede versione.txt prima di partire: se la pagina in memoria e' vecchia si ricarica una volta sola, poi parte comunque dalla cartella nuova.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf "$1"; mkdir -p "$1/g"
cp -R public/. "$1/g/"
rm -f "$1"/g/studio*
cp node_modules/three/build/three.module.js node_modules/three/build/three.core.js "$1/g/"
cp node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js "$1/g/round.js"
cp node_modules/three/examples/jsm/utils/BufferGeometryUtils.js "$1/g/merge.js"
V=$(cd "$1/g" && find . -type f | LC_ALL=C sort | tr '\n' '\0' | xargs -0 cat | shasum | cut -c1-10)
mv "$1/g/index.html" "$1/index.html"; mv "$1/g" "$1/g-$V"; echo "$V" > "$1/versione.txt"
node - "$1" "$V" <<'JS'
const fs=require('fs'),[,,dir,V]=process.argv,f=dir+'/index.html';let s=fs.readFileSync(f,'utf8')
const map=s.match(/<script type="importmap">(.*?)<\/script>/),go='<script type="module" src="./game.js"></script>'
if(!map||!s.includes(go))throw Error('index.html e\' cambiato: aggiorna tools/sito.sh')
s=s.replace(map[0],'').replace(go,`<script>
(()=>{const V='${V}',last=()=>fetch('versione.txt?'+Date.now(),{cache:'no-store',signal:AbortSignal.timeout?.(3000)}).then(r=>r.ok?r.text():V).then(t=>/^[a-f0-9]{10}$/.test(t.trim())?t.trim():V).catch(()=>V)
// ricarica la pagina se e' vecchia, al massimo una volta per ogni versione nuova
const fresh=async v=>{if(v===V)return false;try{if(sessionStorage.ss80agg===v)return false;sessionStorage.ss80agg=v}catch{return false}try{await fetch(location.pathname,{cache:'reload'})}catch{}location.reload();return true}
window.aggiorna=async()=>fresh(await last())
last().then(async v=>{if(await fresh(v))return
 const d='./g-'+v+'/',add=(type,o)=>document.body.append(Object.assign(document.createElement('script'),{type,...o}))
 const e=document.getElementById('ver');if(e)e.textContent=' · versione '+v.slice(0,4) // per capirsi: "che versione vedi?"
 add('importmap',{textContent:JSON.stringify(${map[1]}).replaceAll('./',d)});add('module',{src:d+'game.js'})})})()
</script>`)
fs.writeFileSync(f,s)
// chi ha ancora in memoria la pagina di prima delle cartelle cerca ./game.js: lo porta alla pagina nuova
fs.writeFileSync(dir+'/game.js',"let ok=false;try{ok=!sessionStorage.ss80salto;sessionStorage.ss80salto=1}catch{}\nif(ok){await fetch(location.pathname,{cache:'reload'}).catch(()=>{});location.reload()}\n")
JS
