const assert=require('assert');
const path=require('path');
const Database=require('better-sqlite3');
const CF=require('../config/europa.json');
const CP=require('../config/created-players.json');
const db=new Database(path.join(__dirname,'../data/game.db'),{readonly:true});

assert.strictEqual(CF.initial_transfers.length,51);
const released=new Map((CP.releases||[]).map(r=>[+r.player_id,r]));
const q=db.prepare(`SELECT p.id,p.name,p.gender AS pgender,p.club_id,c.name AS club,l.name AS league,l.gender,l.kind,l.original_name
  FROM players p JOIN clubs c ON c.id=p.club_id JOIN leagues l ON l.id=c.league_id WHERE p.id=?`);
const lib=db.prepare('SELECT club_id,name,fc27_name,league_key FROM lib_clubs WHERE fc27_name=? OR name=?');
const free=db.prepare(`SELECT c.id FROM clubs c JOIN leagues l ON l.id=c.league_id WHERE c.name='Sem Clube' AND l.kind='free' ORDER BY c.id LIMIT 1`).get();
assert.ok(free,'clube Sem Clube');

for(const t of CF.initial_transfers){
  const p=q.get(t.player_id);
  assert.ok(p,'jogador '+t.name+' ('+t.player_id+') não está no game.db');
  assert.strictEqual(p.pgender,'Homem',t.name+' deveria ser homem');
  if(released.has(t.player_id)){
    assert.strictEqual(p.club_id,free.id,t.name+' deveria estar Sem Clube depois da substituição');
    assert.strictEqual(p.kind,'free',t.name+' liga kind='+p.kind);
    continue;
  }
  assert.strictEqual(p.gender,'M',t.name+' caiu numa liga '+p.gender+' ('+p.league+')');
  assert.strictEqual(p.kind,'league',t.name+' liga kind='+p.kind);
  const lc=lib.get(t.to_db,t.to_db);
  assert.ok(lc,t.to_db+' deveria estar em lib_clubs');
  assert.strictEqual(p.club_id,lc.club_id,t.name+' deveria estar em '+t.to_db+' (lib '+lc.club_id+'), está em '+p.club+' #'+p.club_id+' / '+p.league);
}
const malaga=lib.get('Málaga CF','Málaga CF');
const sheik=q.get(96200009);
assert.ok(sheik,'Emerson Sheik no game.db');
assert.strictEqual(sheik.club_id,malaga.club_id,'Emerson Sheik no Málaga');
assert.strictEqual(sheik.kind,'league');

const dep=lib.get('RC Deportivo','RC Deportivo');
const val=lib.get('Valencia CF','Valencia CF');
assert.strictEqual(q.get(188545).club_id,dep.club_id,'Lewandowski no Deportivo masculino');
assert.strictEqual(q.get(228813).club_id,dep.club_id,'Aleix García no Deportivo masculino');
assert.strictEqual(q.get(222492).club_id,val.club_id,'Sané no Valencia masculino');


// Mané e Bounou cancelados: voltam aos clubes de origem, não ao Ipswich
const ips=lib.get('Ipswich Town','Ipswich Town');
for(const [id,name] of [[208722,'Sadio Mané'],[209981,'Yassine Bounou']]){
  const p=q.get(id);
  assert.ok(p, name+' no game.db');
  assert.notStrictEqual(p.club_id,ips.club_id,name+' não deveria estar no Ipswich');
  assert.strictEqual(p.gender,'M',name+' no clube masculino de origem');
}
assert.strictEqual(q.get(275298).club_id,ips.club_id,'Pavlović no Ipswich');
assert.strictEqual(q.get(225645).club_id,ips.club_id,'Arrascaeta no Ipswich');
assert.strictEqual(q.get(246147).club_id,val.club_id,'Greenwood no Valencia');


// 12 jogadores de sorteio devolvidos aos clubes de origem (times sem técnico, 02/12/2026)
const ORIGIN=[[212194,'Julian Brandt','Ajax'],[243580,'Loïs Openda','OL'],[240638,'Tijjani Reijnders','Al Qadsiah'],[204525,'Iñigo Martínez','Al Nassr'],[221697,'Ollie Watkins','Al Hilal'],[202126,'Harry Kane','FC Bayern München'],[235212,'Achraf Hakimi','PSG'],[234577,'Diogo Costa','FC Porto'],[177683,'Yann Sommer','Club Brugge'],[247635,'Khvicha Kvaratskhelia','PSG'],[229558,'Dayot Upamecano','FC Bayern München'],[225375,'Konrad Laimer','FC Bayern München']];
const menClub=name=>{
  const row=db.prepare(`SELECT c.id,c.name,l.gender FROM clubs c JOIN leagues l ON l.id=c.league_id WHERE c.name=? AND l.gender='M' AND l.kind='league'`).get(name);
  assert.ok(row,name+' masculino');
  return row;
};
for(const [id,name,from] of ORIGIN){
  const p=q.get(id);
  assert.ok(p,name+' no game.db');
  const origin=menClub(from);
  assert.strictEqual(p.club_id,origin.id,name+' deveria estar no '+from+' masculino');
  assert.strictEqual(p.gender,'M',name+' no clube masculino');
}
console.log('transfers.test.js OK',CF.initial_transfers.length,'reforços nos 60 clubes masculinos');
