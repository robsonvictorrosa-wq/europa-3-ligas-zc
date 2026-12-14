const assert=require('assert');
const fs=require('fs');
const path=require('path');
const Database=require('better-sqlite3');
const SUR=require('../leilao-surpresa');
const VAL=require('../value');

assert.strictEqual(SUR.CFG.closes_at,'2026-12-02T12:00:00-03:00');
assert.strictEqual(SUR.CFG.opens_at,'2026-12-02T08:00:00-03:00');
assert.strictEqual(SUR.CFG.players.length,11);

const pre=new Set([224,536]);
assert.deepStrictEqual(SUR.canClubBid(pre,559),{ok:true});
const no=SUR.canClubBid(pre,536);
assert.strictEqual(no.ok,false);
assert.strictEqual(no.error,SUR.EXCL_ERR);
assert.match(no.error,/já levou um jogador no leilão de lendas/);

const dbPath=path.join(__dirname,'../data/game.db');
const db=new Database(dbPath);
const CF=require('../config/europa.json');
const LIB=new Set(CF.clubs.map(c=>+c.id));
for(const p of SUR.CFG.players){
  if(p.id){
    const row=db.prepare('SELECT id,club_id FROM players WHERE id=?').get(+p.id);
    assert.ok(row,p.name+' precisa existir na base');
    // Antes ou depois do insert, não pode estar num dos 60 (se estiver, o módulo recusa).
    if(LIB.has(+row.club_id))assert.fail(p.name+' está num dos 60 e não deveria entrar no leilão');
  }else{
    const miss=db.prepare('SELECT id FROM players WHERE name=?').get(p.name);
    // Neymar e os outros criados não existiam na FC27 com esse nome, ou já foram inseridos.
    if(miss&&LIB.has(+db.prepare('SELECT club_id FROM players WHERE id=?').get(miss.id).club_id))assert.fail(p.name+' criado está num dos 60');
  }
}
const out=SUR.insertSqlite(db);
assert.strictEqual(out.blocked.length,0);
assert.strictEqual(out.players.length,11);
const club=SUR.clubId(db);
assert.ok(club);
assert.strictEqual(db.prepare('SELECT name FROM clubs WHERE id=?').get(club).name,'Leilão surpresa');

const expect={
  'Pedro Morisco':{overall:83,potential:85,from_base:false,pos:'GOL'},
  'Renan Lodi':{overall:81,potential:81,from_base:false,pos:'LE'},
  'Agustín Giay':{overall:78,potential:83,from_base:false,pos:'LD'},
  'Gustavo Gómez':{overall:82,potential:82,from_base:true,pos:'ZAG',id:218191},
  'Thiago Silva':{overall:83,potential:83,from_base:false,pos:'ZAG'},
  'Marlon Freitas':{overall:81,potential:82,from_base:false,pos:'VOL'},
  'Lucas Paquetá':{overall:82,potential:83,from_base:true,pos:'MC',id:233927},
  'Neymar':{overall:85,potential:85,from_base:false,pos:'MEI'},
  'Samuel Lino':{overall:83,potential:84,from_base:false,pos:'PE'},
  'Jhon Arias':{overall:82,potential:82,from_base:true,pos:'PD',id:241602},
  'Pedro':{overall:83,potential:83,from_base:false,pos:'ATA'}
};

for(const p of out.players){
  const e=expect[p.name];
  assert.ok(e,'nome inesperado '+p.name);
  const row=db.prepare('SELECT * FROM players WHERE id=?').get(p.id);
  assert.ok(row,p.name);
  assert.strictEqual(+row.club_id,club,p.name+' no clube do leilão');
  assert.ok(!LIB.has(+row.club_id));
  assert.strictEqual(+row.overall,e.overall,p.name+' overall');
  assert.strictEqual(+row.potential,e.potential,p.name+' potential');
  assert.strictEqual(row.primary_position,e.pos,p.name+' pos');
  const pos=JSON.parse(row.positions);
  assert.ok(pos.includes(e.pos),p.name+' positions '+row.positions);
  if(p.name==='Lucas Paquetá')assert.ok(pos.includes('MEI')&&pos.includes('MC'));
  if(p.name==='Jhon Arias')assert.ok(pos.includes('PD')&&pos.includes('MD'));
  if(e.id)assert.strictEqual(+row.id,e.id);
  if(e.from_base)assert.ok(p.from_base,p.name+' deveria vir da base');
  else assert.ok(!p.from_base,p.name+' deveria ser criado');
  if(+row.age>=33)assert.strictEqual(+row.potential,+row.overall);
  const mv=VAL(row);
  assert.strictEqual(+row.market_value,mv,p.name+' valor');
  assert.strictEqual(p.min_bid,SUR.defMin({market_value:mv}));
  const st=JSON.parse(row.stats||'{}');
  assert.ok(st&&Object.keys(st).length>5,p.name+' precisa de atributos');
}

// Idempotente: rodar de novo não escala o over outra vez.
const again=SUR.insertSqlite(db);
const neu=db.prepare('SELECT overall,potential FROM players WHERE name=?').get('Neymar');
assert.strictEqual(+neu.overall,85);
assert.strictEqual(+neu.potential,85);
assert.strictEqual(again.players.length,11);

const src=fs.readFileSync(path.join(__dirname,'../extras.js'),'utf8');
assert.match(src,/require\('\.\/leilao-surpresa'\)/);
assert.match(src,/SURM\.canClubBid/);
assert.match(src,/SURM\.PRE_WIN_SQL/);
assert.match(src,/seedRoom\(pool,uni,room\)/);
assert.match(src,/setInterval\(closeSurpresa/);

const seed=fs.readFileSync(path.join(__dirname,'../leilao-surpresa.js'),'utf8');
assert.match(seed,/restoreSoldOwnership/);
assert.match(seed,/const restored=await restoreSoldOwnership\(pool,room\)/);
// o seed não pode devolver o jogador vendido ao clube do leilão
assert.match(seed,/ON CONFLICT\(room_id,player_id\) DO NOTHING/); // 14/12/2026: boot não regrava o over evoluído
assert.doesNotMatch(seed,/DO UPDATE SET club_id=\$3/);
assert.match(seed,/l\.stage='surpresa' AND l\.status='sold'/);
assert.match(seed,/rp\.club_id IS DISTINCT FROM x\.to_club/);
assert.doesNotMatch(src,/auction_open=true.*surpresa/);

const ui=fs.readFileSync(path.join(__dirname,'../public/zc.js'),'utf8');
assert.match(ui,/não levaram ninguém no leilão de lendas/);
assert.match(ui,/a\.sur_excluded/);
assert.match(ui,/Já levou lenda/);
assert.doesNotMatch(ui,/Todos os clubes podem dar lance/);
assert.doesNotMatch(ui,/11:55 de 30\/10/);

const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v55'/);

const imp=fs.readFileSync(path.join(__dirname,'../import.js'),'utf8');
assert.match(imp,/require\('\.\/leilao-surpresa'\)\.insertSqlite\(db\)/);

const mkt=fs.readFileSync(path.join(__dirname,'../market.js'),'utf8');
assert.match(mkt,/c\.name==='Leilão surpresa'/);
assert.match(mkt,/if\(SUR!=null&&b===SUR\)return false/);

db.close();
console.log('ok: leilão surpresa com 11 jogadores, seed não sobrescreve clube vendido, cache e3-v55');
