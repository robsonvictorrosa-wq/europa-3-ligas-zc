const assert=require('assert');
const fs=require('fs');
const path=require('path');
const L=require('../lendas');
const VAL=require('../value');
const EVO=require('../evolution');

// 2º lote de lendas (Robson 14/12/2026): 33 jogadores, idade 33, potencial = over, ids 98000034–98000066
const r2=L.list2(),r1=L.list();
assert.strictEqual(r2.length,33);
assert.strictEqual(r2[0].id,98000034);
assert.strictEqual(r2[32].id,98000066);
assert.strictEqual(L.listAll().length,66);
assert.strictEqual(new Set(L.listAll().map(p=>p.id)).size,66);
assert.strictEqual(new Set(r2.map(p=>p.name)).size,33);
const want=[['Hugo Lloris','GOL',88],['Rogério Ceni','GOL',88],['Kasper Schmeichel','GOL',85],['Philipp Lahm','LD',88],['Dani Carvajal','LD',86],['Jesús Navas','LD',85],['Ashley Cole','LE',86],['Alex Sandro','LE',85],['Aleksandar Kolarov','LE',84],['Carles Puyol','ZAG',90],['Lúcio','ZAG',88],['Mats Hummels','ZAG',87],['Jérôme Boateng','ZAG',87],['Dédé','ZAG',83],['Réver','ZAG',83],['Gennaro Gattuso','VOL',87],['Ivan Rakitić','VOL',86],['Lucas Romero','VOL',83],['Andrea Pirlo','MC',88],['Thiago Alcântara','MC',87],['Paulinho','MC',84],['Zinedine Zidane','MEI',91],['Ronaldinho','MEI',90],['Juan Mata','MEI',86],['Luís Figo','PD',88],['David Beckham','PD',87],['Theo Walcott','PD',84],['Rivaldo','PE',88],['Dries Mertens','PE',86],['Erik Lamela','PE',84],['Ronaldo Fenômeno','ATA',91],['Diego Costa','ATA',86],['Ciro Immobile','ATA',85]];
want.forEach((w,i)=>{const p=r2[i];assert.strictEqual(p.name,w[0]);assert.strictEqual(p.primary_position,w[1]);assert.strictEqual(p.overall,w[2]);assert.strictEqual(p.potential,w[2]);assert.strictEqual(p.age,33);assert.strictEqual(p.is_legend,1);assert.ok(p.nationality);assert.strictEqual(p.market_value,VAL({overall:w[2],potential:w[2],age:33,is_legend:1}));assert.strictEqual(p.min_bid,L.defMin(p));assert.ok(EVO.frozen(p));assert.ok(L.isLegendId(p.id));});
assert.ok(!L.isLegendId(98000067));
assert.deepStrictEqual(r1.map(p=>p.id),Array.from({length:33},(_,i)=>98000001+i)); // lote 1 intacto

// Semeadura: só 'mid', sem horário próprio (abre/fecha com o leilão do meio), uma vez (lib_migrations), só em season e fora de leilão aberto
(async()=>{
  const mk=(room,mig)=>{const log=[];const pool={log,async query(sql,args){log.push([sql,args]);if(/FROM lib_migrations/.test(sql))return {rows:mig?[{1:1}]:[]};if(/FROM rooms WHERE id/.test(sql))return {rows:[room]};if(/FROM competitions/.test(sql))return {rows:[{current_round:12}]};return {rows:[],rowCount:/INSERT INTO auction_lots/.test(sql)?1:0};},
    async connect(){return {query:(s,a)=>pool.query(s,a),release(){}}}};return pool;};
  const ok={id:1,status:'season',season:2026,mkt_stage:'pre',mkt_state:'done',auction_open:false};
  let p=mk(ok,false);assert.strictEqual(await L.seedLote2(p,{id:1,code:'LIGA'},773),33);
  const lots=p.log.filter(x=>/INSERT INTO auction_lots/.test(x[0]));assert.strictEqual(lots.length,33);
  assert.ok(lots.every(x=>x[1][6]==='mid'&&!/opens_at|closes_at/.test(x[0])&&x[1][3]===773));
  assert.deepStrictEqual(lots.map(x=>x[1][2]),r2.map(x=>x.id));assert.deepStrictEqual(lots.map(x=>x[1][4]),r2.map(x=>x.min_bid));
  assert.ok(p.log.some(x=>/INSERT INTO lib_migrations/.test(x[0])));
  p=mk(ok,true);assert.strictEqual(await L.seedLote2(p,{id:1},773),0);assert.ok(!p.log.some(x=>/INSERT INTO auction_lots/.test(x[0])));
  p=mk({...ok,status:'finished'},false);assert.strictEqual(await L.seedLote2(p,{id:1},773),0);
  p=mk({...ok,auction_open:true},false);assert.strictEqual(await L.seedLote2(p,{id:1},773),0);
  p=mk({...ok,mkt_stage:'end'},false);assert.strictEqual(await L.seedLote2(p,{id:1},773),0);
  const src=fs.readFileSync(path.join(__dirname,'../lendas.js'),'utf8');
  assert.match(src,/for\(const p of list\(\)\)\{/); // lotes 'pre' do lote 1 continuam só do lote 1
  console.log('ok: 2º lote de 33 lendas (98000034–98000066), idade 33, sem evolução, lotes mid sem horário próprio, semeado uma vez');
})().catch(e=>{console.error(e);process.exit(1);});
