const assert=require('assert');
const fs=require('fs');
const path=require('path');
const Database=require('better-sqlite3');
const VAL=require('../value');
const {CFG,insertSqlite,wageOf}=require('../created-players');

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

const dup=db.prepare('SELECT count(*) n FROM players WHERE name=?').get('Kaio Jorge');
assert.strictEqual(dup.n,1);

assert.ok(!CFG.players.some(p=>/bidon/i.test(p.name)),'Bidon não entra enquanto o Atlético não tiver verba livre');
assert.ok(!db.prepare('SELECT 1 FROM players WHERE name LIKE ?').get('%Bidon%'));

const src=fs.readFileSync(path.join(__dirname,'../import.js'),'utf8');
assert.match(src,/created-players/);
const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v24'/);

db.close();
console.log('ok: Kaio Jorge ATA 82-85 criado no Arsenal, import e cache e3-v24');
