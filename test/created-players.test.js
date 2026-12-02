const assert=require('assert');
const fs=require('fs');
const path=require('path');
const Database=require('better-sqlite3');
const VAL=require('../value');
const {insertSqlite,wageOf}=require('../created-players');

const dbPath=path.join(__dirname,'../data/game.db');
const db=new Database(dbPath);
insertSqlite(db);
insertSqlite(db);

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

const src=fs.readFileSync(path.join(__dirname,'../import.js'),'utf8');
assert.match(src,/created-players/);
const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v27'/);

db.close();
console.log('ok: Kaio Jorge ATA 82-85 e Breno Bidon MC/MEI 80-85, import e cache e3-v27');
