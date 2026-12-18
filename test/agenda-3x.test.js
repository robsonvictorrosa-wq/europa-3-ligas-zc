const assert=require('assert');
const fs=require('fs'),path=require('path');
const A=require('../agenda'),C=require('../comps');
const ag=JSON.parse(fs.readFileSync(path.join(__dirname,'../config/agenda.json'),'utf8'));
const brt=k=>new Date(Date.parse(A.slotAt(k,ag))-3*3600e3).toISOString().slice(0,16).replace('T',' ');
// jornadas 1–18: 2 por dia (12:00 e 19:00) como já jogadas
assert.strictEqual(brt(1),'2026-12-05 12:00');assert.strictEqual(brt(2),'2026-12-05 19:00');assert.strictEqual(brt(17),'2026-12-13 12:00');assert.strictEqual(brt(18),'2026-12-13 19:00');
// a partir da 19: 3 por dia (12:00, 16:00, 19:00)
assert.deepStrictEqual(ag.slots,['12:00','16:00','19:00']);
assert.strictEqual(brt(19),'2026-12-14 12:00');assert.strictEqual(brt(20),'2026-12-14 16:00');assert.strictEqual(brt(21),'2026-12-14 19:00');assert.strictEqual(brt(22),'2026-12-15 12:00');
// última antes da janela: jornada 30 (repescagem ida) em 17/12 19:00; sem jogos em 18/12; volta 19/12 12:00
assert.strictEqual(brt(30),'2026-12-17 19:00');assert.strictEqual(brt(31),'2026-12-19 12:00');assert.strictEqual(brt(32),'2026-12-19 16:00');assert.strictEqual(brt(33),'2026-12-19 19:00');
for(let k=19;k<=C.TOTAL_MD;k++){const d=brt(k).slice(0,10);assert.ok(d!=='2026-12-18','jogo na janela: '+k);}
// ordem cronológica estrita e no máx. 3 por dia
const day={};for(let k=1;k<=C.TOTAL_MD;k++){if(k>1)assert.ok(Date.parse(A.slotAt(k,ag))>Date.parse(A.slotAt(k-1,ag)));const d=brt(k).slice(0,10);day[d]=(day[d]||0)+1;if(k>=19)assert.ok(day[d]<=3);}
assert.strictEqual(brt(60),'2026-12-28 19:00');assert.strictEqual(brt(62),'2026-12-29 16:00');assert.strictEqual(brt(64),'2026-12-30 12:00');assert.strictEqual(brt(65),'2026-12-30 16:00');assert.strictEqual(ag.final_at,'2026-12-30T16:00:00-03:00');
// janela do meio: mercado abre 5 min após a jornada 30 (17/12 19:05), leilão 18/12 10:00–12:00, mercado fecha 18/12 23:59 (prorrogado de 19:00), antes da jornada 31 (19/12 12:00)
const W=ag.windows.mid;
assert.strictEqual(W.after_round,30);assert.strictEqual(W.market_open,'2026-12-17T19:05:00-03:00');assert.strictEqual(W.auction_start,'2026-12-18T10:00:00-03:00');assert.strictEqual(W.auction_close,'2026-12-18T12:00:00-03:00');assert.strictEqual(W.market_close,'2026-12-18T23:59:00-03:00');assert.strictEqual(W.resume,'2026-12-19');
assert.ok(Date.parse(W.market_open)>Date.parse(A.slotAt(30,ag)));assert.ok(Date.parse(W.market_close)<Date.parse(A.slotAt(31,ag)));
assert.ok(Date.parse(W.market_open)<Date.parse(W.auction_start)&&Date.parse(W.auction_close)<Date.parse(W.market_close));
assert.strictEqual(ag.total_matchdays,65);assert.strictEqual(ag.paused,false);assert.ok(!ag.windows.end);
// agenda antiga (sem legacy) continua funcionando igual
const old=JSON.parse(JSON.stringify(ag));delete old.legacy;old.slots=['12:00','19:00'];
assert.ok(A.slotAt(5,old)===A.slotAt(5,ag));
console.log('ok: agenda 3 por dia (12:00, 16:00, 19:00) a partir da jornada 19, janela 17/12 19:05 a 18/12 23:59, volta 19/12 12:00, final 30/12 16:00');
