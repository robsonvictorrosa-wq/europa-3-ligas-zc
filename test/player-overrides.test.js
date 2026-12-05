const assert=require('assert');
const fs=require('fs');
const path=require('path');
const Database=require('better-sqlite3');
const CF=require('../config/europa.json');
const {apply}=require('../player-overrides');
const VAL=require('../value');
const TT=require('../tactics');

const dbPath=path.join(__dirname,'../data/game.db');
const db=new Database(dbPath);
// aplica de novo: tem que ser idempotente (já pode ter rodado no import ou neste teste)
apply(db,CF);
apply(db,CF);

const neuer=db.prepare('SELECT * FROM players WHERE id=167495').get();
assert.strictEqual(neuer.name,'Manuel Neuer');
assert.strictEqual(neuer.overall,84);
assert.strictEqual(neuer.potential,84);
assert.ok((+neuer.age||0)>=33);
assert.strictEqual(neuer.primary_position,'GOL');
assert.strictEqual(+neuer.market_value,VAL({overall:84,potential:84,age:neuer.age}));
assert.strictEqual(+neuer.market_value,57000000);
const st=JSON.parse(neuer.stats);
// base FC27 era 81, com gk 80/80/87/82/78; +3 no over
assert.strictEqual(st.gk_diving,83);
assert.strictEqual(st.gk_handling,83);
assert.strictEqual(st.gk_kicking,90);
assert.strictEqual(st.gk_positioning,85);
assert.strictEqual(st.gk_reflexes,81);
assert.strictEqual(st.reactions,82);
assert.ok(st.gk_diving>=st.gk_reflexes||st.gk_kicking>=84,'mantém o perfil de chute forte');

const rayan=db.prepare('SELECT * FROM players WHERE id=83494').get();
assert.strictEqual(rayan.name,'Rayan');
assert.strictEqual(rayan.nationality,'Brasil');
const pos=JSON.parse(rayan.positions);
assert.deepStrictEqual(pos,['MD','PD','PE']);
assert.strictEqual(rayan.primary_position,'MD');
const fit=TT.fit({primary_position:rayan.primary_position,positions:pos},'PE');
assert.strictEqual(fit,1);
assert.ok(fit>TT.fit({primary_position:'MD',positions:['MD','PD']},'PE'));


const hugo=db.prepare('SELECT * FROM players WHERE id=276570').get();
assert.strictEqual(hugo.name,'Hugo Souza');
assert.strictEqual(hugo.nationality,'Brasil');
assert.strictEqual(hugo.primary_position,'GOL');
assert.strictEqual(hugo.overall,81);
assert.strictEqual(hugo.potential,83);
assert.strictEqual(hugo.age,27);
assert.strictEqual(+hugo.market_value,VAL({overall:81,potential:83,age:hugo.age}));
assert.strictEqual(+hugo.market_value,29000000);
const hs=JSON.parse(hugo.stats);
assert.strictEqual(hs.gk_diving,82);
assert.strictEqual(hs.gk_handling,79);
assert.strictEqual(hs.gk_kicking,73);
assert.strictEqual(hs.gk_reflexes,84);
assert.strictEqual(hs.gk_positioning,80);
assert.strictEqual(hs.reactions,77);
assert.ok(CF.player_overrides.some(o=>o.player_id===276570&&o.overall===81&&o.potential===83));

const src=fs.readFileSync(path.join(__dirname,'../import.js'),'utf8');
assert.match(src,/player-overrides/);
assert.ok(CF.player_overrides.some(o=>o.player_id===167495&&o.overall===84));
assert.ok(CF.player_overrides.some(o=>o.player_id===83494&&o.add_positions.includes('PE')));

const yamal=db.prepare('SELECT * FROM players WHERE id=277643').get();
assert.strictEqual(yamal.name,'Lamine Yamal');
assert.strictEqual(yamal.club_id,595);
assert.strictEqual(yamal.primary_position,'PD');
assert.deepStrictEqual(JSON.parse(yamal.positions),['PD','MD','ATA']);
assert.strictEqual(yamal.overall,90);
assert.strictEqual(yamal.potential,95);
const yfit=TT.fit({primary_position:yamal.primary_position,positions:JSON.parse(yamal.positions)},'ATA');
assert.strictEqual(yfit,1);
assert.ok(CF.player_overrides.some(o=>o.player_id===277643&&o.add_positions.includes('ATA')));

db.close();
console.log('ok: Neuer 84, Hugo Souza 81-83, Rayan com PE e Yamal com ATA; atributos e valor recalculados');
