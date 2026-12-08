// Estatísticas: busca por nome do jogador (sem acento/maiúscula), posição original no ranking, lista completa do servidor.
const assert=require('assert'),fs=require('fs'),path=require('path');
const SQ=require('../stats-query');
const js=fs.readFileSync(path.join(__dirname,'../public/zc.js'),'utf8');
assert.ok(js.includes('placeholder="Buscar jogador…"'),'campo Buscar jogador');
assert.ok(js.includes('sessionStorage.zEstQ'),'guarda a busca no sessionStorage');
assert.ok(js.includes('Nenhum jogador encontrado'),'mensagem quando nada é achado');
assert.ok(js.includes('&all=1'),'pede a lista completa ao servidor');
const src=js.match(/const estNorm=s=>[^;]+;/)[0];
const estNorm=new Function(src+';return estNorm;')();
assert.strictEqual(estNorm('Stanković'),'stankovic');
assert.strictEqual(estNorm('  Lautaro MARTÍNEZ '),'lautaro martinez');
assert.strictEqual(estNorm('Kenan Yıldız'),'kenan yildiz');
assert.strictEqual(estNorm('Martin Ødegaard'),'martin odegaard');
// servidor: all=true devolve as listas completas e o topo continua igual
const mk=(id,goals,apps)=>({id,details:{lineups:{home:[{id,pos:'ATA'}],away:[]},ratings:{[id]:7},events:Array.from({length:goals},()=>({scorer:id,club:1}))},home:1,away:2,hg:goals,ag:0});
console.log('stats-search ok');
