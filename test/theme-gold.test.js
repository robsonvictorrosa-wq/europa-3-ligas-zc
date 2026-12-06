// Tema: chaveamento no escuro do site e um único dourado.
const assert=require('assert'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const sw=fs.readFileSync(path.join(root,'public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v46'/);
const chave=fs.readFileSync(path.join(root,'public/chave.css'),'utf8');
assert.doesNotMatch(chave,/#0b3fae|#062a7a|#1656d6|#0a2463|#ffd51f/i);
assert.match(chave,/var\(--gold|#d4af37/i);
assert.match(chave,/\.ck-poster\{[^}]*#000/s);
const zc=fs.readFileSync(path.join(root,'public/zc.css'),'utf8');
assert.equal((zc.match(/--gold:#d4af37/g)||[]).length>=2,true);
assert.doesNotMatch(zc,/--gold:#(?:E5E7EB|D9DCE1)/);
const st=fs.readFileSync(path.join(root,'public/style.css'),'utf8');
assert.match(st,/--gold:#d4af37/);
console.log('ok: chaveamento no tema escuro, dourado único #d4af37, cache e3-v46');
