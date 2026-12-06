// Revisão geral 06/12: (1) a consulta das notas do jogador usava $2,$3,$4 sem $1 (erro 42P18 no Postgres);
// (2) Mercado/Negociações sem clube mostravam "NaN mi"; (3) cards de Jogos com nomes cortados.
const assert=require('assert'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const season=fs.readFileSync(path.join(root,'season.js'),'utf8');
const line=season.split('\n').find(l=>l.includes("m.details->'ratings' ? $"));
assert.ok(line,'consulta das notas não encontrada');
const sql=line.slice(line.indexOf('`'),line.lastIndexOf('`'));
const used=[...new Set((sql.match(/\$\d+/g)||[]).map(x=>+x.slice(1)))].sort((a,b)=>a-b);
const params=line.match(/`,\[([^\]]*)\]\)/)[1].split(',').length;
assert.deepStrictEqual(used,Array.from({length:params},(_,i)=>i+1),'placeholders da consulta de notas têm de ser $1..$N, sem buraco, e bater com os parâmetros');
const zc=fs.readFileSync(path.join(root,'public/zc.js'),'utf8');
assert.match(zc,/async function zMercado\(sub\)\{if\(!await need\('mercado'\)\)return;if\(!OV\.me\.club_id\)\{app\.innerHTML=noClub\(\);return\}/);
assert.match(zc,/async function negociacoes\(\)\{if\(!await need\('mercado'\)\)return;if\(!OV\.me\.club_id\)\{app\.innerHTML=noClub\(\);return\}/);
assert.match(zc,/<div class="zg zgj">/);
const css=fs.readFileSync(path.join(root,'public/zc.css'),'utf8');
assert.match(css,/\.zg\.zgj\{grid-template-columns:repeat\(auto-fill,minmax\(min\(400px,100%\),1fr\)\)\}/);
console.log('review-fixes ok');
