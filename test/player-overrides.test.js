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

const src=fs.readFileSync(path.join(__dirname,'../import.js'),'utf8');
assert.match(src,/player-overrides/);
assert.ok(CF.player_overrides.some(o=>o.player_id===167495&&o.overall===84));
assert.ok(CF.player_overrides.some(o=>o.player_id===83494&&o.add_positions.includes('PE')));

db.close();
console.log('ok: Neuer 84 com atributos e valor recalculados; Rayan ganha PE e pode ser escalado nessa posição');
