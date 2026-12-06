const assert=require('assert');
const fs=require('fs');
const path=require('path');
const Database=require('better-sqlite3');
const VAL=require('../value');
const {insertSqlite,wageOf,freeClubId,releaseInSqlite}=require('../created-players');

const dbPath=path.join(__dirname,'../data/game.db');
const db=new Database(dbPath);
const malagaBudget=+db.prepare('SELECT budget FROM clubs WHERE id=127').get().budget;
const barcolaBefore=db.prepare('SELECT club_id,overall,potential,name FROM players WHERE id=264652').get();
insertSqlite(db);
insertSqlite(db);
assert.strictEqual(+db.prepare('SELECT budget FROM clubs WHERE id=127').get().budget,malagaBudget,'verba do Málaga não pode mudar');
assert.deepStrictEqual(db.prepare('SELECT club_id,overall,potential,name FROM players WHERE id=264652').get(),barcolaBefore,'Barcola não pode ser alterado');

const kaio=db.prepare('SELECT * FROM players WHERE id=96200000').get();
assert.ok(kaio,'Kaio Jorge precisa existir no SQLite');
assert.strictEqual(kaio.name,'Kaio Jorge');
assert.strictEqual(kaio.nationality,'Brasil');
assert.strictEqual(kaio.primary_position,'ATA');
assert.deepStrictEqual(JSON.parse(kaio.positions),['ATA']);
assert.strictEqual(kaio.overall,82);
assert.strictEqual(kaio.potential,85);
assert.strictEqual(kaio.age,24);
assert.strictEqual(kaio.club_id,757);
assert.strictEqual(+kaio.wage,wageOf(82));
assert.strictEqual(+kaio.market_value,VAL(kaio));
assert.strictEqual(+kaio.market_value,43000000);
const st=JSON.parse(kaio.stats||'{}');
assert.ok((+st.finishing||0)>=70,'atributos de atacante preenchidos');
assert.ok((+st.pace||+st.sprint_speed||0)>0);
assert.strictEqual(db.prepare('SELECT count(*) n FROM players WHERE name=?').get('Kaio Jorge').n,1);

const bidon=db.prepare('SELECT * FROM players WHERE id=96200001').get();
assert.ok(bidon,'Breno Bidon precisa existir no SQLite');
assert.strictEqual(bidon.name,'Breno Bidon');
assert.strictEqual(bidon.nationality,'Brasil');
assert.strictEqual(bidon.primary_position,'MC');
assert.deepStrictEqual(JSON.parse(bidon.positions),['MC','MEI']);
assert.strictEqual(bidon.overall,80);
assert.strictEqual(bidon.potential,85);
assert.strictEqual(bidon.age,21);
assert.strictEqual(bidon.club_id,728);
assert.strictEqual(+bidon.wage,wageOf(80));
assert.strictEqual(+bidon.market_value,VAL(bidon));
assert.strictEqual(+bidon.market_value,33500000);
const bs=JSON.parse(bidon.stats||'{}');
assert.ok((+bs.short_passing||+bs.passing||0)>=70,'atributos de meio-campista preenchidos');
assert.strictEqual(db.prepare('SELECT count(*) n FROM players WHERE name=?').get('Breno Bidon').n,1);

const expect={
  96200002:{name:'Gabixinha',pos:'ATA',positions:['ATA','PD'],overall:79,potential:80,age:25,club:133,legend:0},
  96200003:{name:'Bontempo',pos:'MC',positions:['MC','MD','MEI','PD'],overall:76,potential:84,age:21,club:657,legend:0},
  96200004:{name:'Matheuzinho',pos:'LD',positions:['LD','MD'],overall:77,potential:81,age:26,club:340,legend:0},
  96200005:{name:'Marcos Antônio',pos:'MC',positions:['MC','VOL','MEI'],overall:79,potential:82,age:26,club:223,legend:0},
  96200006:{name:'Everson',pos:'GOL',positions:['GOL'],overall:82,potential:82,age:36,club:369,legend:0},
  96200007:{name:'Rony Rústico',pos:'ATA',positions:['ATA'],overall:75,potential:76,age:31,club:536,legend:0},
  96200008:{name:'Vágner Love',pos:'ATA',positions:['ATA'],overall:83,potential:83,age:33,club:530,legend:1}
};
for(const [id,e] of Object.entries(expect)){
  const pl=db.prepare('SELECT * FROM players WHERE id=?').get(+id);
  assert.ok(pl,e.name+' precisa existir no SQLite');
  assert.strictEqual(pl.name,e.name);
  assert.strictEqual(pl.nationality,'Brasil');
  assert.strictEqual(pl.primary_position,e.pos);
  assert.deepStrictEqual(JSON.parse(pl.positions),e.positions);
  assert.strictEqual(pl.overall,e.overall);
  assert.strictEqual(pl.potential,e.potential);
  assert.strictEqual(pl.age,e.age);
  assert.strictEqual(pl.club_id,e.club);
  assert.strictEqual(+pl.is_legend,e.legend);
  assert.strictEqual(+pl.wage,wageOf(e.overall));
  assert.strictEqual(+pl.market_value,VAL(pl));
  assert.strictEqual(db.prepare('SELECT count(*) n FROM players WHERE name=?').get(e.name).n,1);
}

assert.strictEqual(+db.prepare('SELECT is_legend FROM players WHERE id=96200008').get().is_legend,1);

const sheik=db.prepare('SELECT * FROM players WHERE id=96200009').get();
assert.ok(sheik,'Emerson Sheik precisa existir no SQLite');
assert.strictEqual(sheik.name,'Emerson Sheik');
assert.strictEqual(sheik.nationality,'Brasil');
assert.strictEqual(sheik.primary_position,'PE');
assert.deepStrictEqual(JSON.parse(sheik.positions),['PE','PD','ME','MD']);
assert.strictEqual(sheik.overall,85);
// Referência do Barcola é 85/89, mas com 48 anos a regra do site trava o potencial no over (não evolui).
assert.strictEqual(sheik.potential,85);
assert.strictEqual(sheik.age,48);
assert.strictEqual(sheik.club_id,127);
assert.strictEqual(+sheik.is_legend,0);
assert.strictEqual(+sheik.wage,wageOf(85));
assert.strictEqual(+sheik.market_value,VAL(sheik));
assert.strictEqual(db.prepare('SELECT count(*) n FROM players WHERE name=?').get('Emerson Sheik').n,1);
const cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'../config/created-players.json'),'utf8'));
const cfgSheik=(cfg.players||[]).find(p=>p.id===96200009);
assert.strictEqual(cfgSheik.potential,89);
assert.strictEqual(cfgSheik.dob,'1978-04-06');
const BD=require('../birth');BD.load(db);
assert.strictEqual(BD.birth(96200009),'1978-04-06');
assert.strictEqual(BD.ageOf(96200009,'2026-12-04'),48);

const free=freeClubId(db);
const tross=db.prepare('SELECT * FROM players WHERE id=207421').get();
assert.ok(tross,'Trossard não pode ser apagado');
assert.strictEqual(tross.name,'Leandro Trossard');
assert.strictEqual(tross.overall,82);
assert.strictEqual(tross.potential,83);
assert.strictEqual(tross.club_id,free);
assert.strictEqual(db.prepare('SELECT name FROM clubs WHERE id=?').get(free).name,'Sem Clube');
assert.strictEqual(db.prepare('SELECT club_id FROM players WHERE id=96200009').get().club_id,127);
assert.ok(!db.prepare('SELECT 1 FROM players WHERE club_id=127 AND id=207421').get());
assert.equal(typeof releaseInSqlite,'function');
assert.strictEqual(releaseInSqlite(db).length,0,'liberação é idempotente');

const {seedRoom,restoreSoldOwnership}=require('../created-players');

assert.equal(typeof seedRoom,'function');
assert.equal(typeof restoreSoldOwnership,'function');
const extras=fs.readFileSync(path.join(__dirname,'../extras.js'),'utf8');
assert.match(extras,/created-players'\).seedRoom/);

const src=fs.readFileSync(path.join(__dirname,'../import.js'),'utf8');
assert.match(src,/created-players/);
const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v41'/);
assert.match(fs.readFileSync(path.join(__dirname,'../created-players.js'),'utf8'),/stillReleased/);
assert.match(fs.readFileSync(path.join(__dirname,'../created-players.js'),'utf8'),/last\.kind===kind&&\+last\.to_club===free/);

db.close();
console.log('ok: 10 jogadores criados (incl. Emerson Sheik no Málaga no lugar do Trossard, que fica Sem Clube), seed não sobrescreve clube vendido, cache e3-v41');
