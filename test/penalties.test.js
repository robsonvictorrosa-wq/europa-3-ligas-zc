const assert=require('assert');
const fs=require('fs');
const path=require('path');
const {execSync}=require('child_process');
const {Pool}=require('pg');
const Database=require('better-sqlite3');
const E=require('../europa');
const P=require('../penalties');
const uni=new Database(path.join(__dirname,'../data/game.db'),{readonly:true});
E.loadClubs(uni);

assert.strictEqual(P.marker(3),'-3 pts (punição)');
assert.strictEqual(P.marker(0),'');
assert.ok(P.penForTable('league',new Map([[728,3]])).get(728)===3);
assert.strictEqual(P.penForTable('ucl',new Map([[728,3]])),undefined);
assert.strictEqual(P.penForTable('el',new Map([[728,3]])),undefined);
assert.strictEqual(P.penForTable('cup',new Map([[728,3]])),undefined);

const ids=P.BATCH.map(x=>x.club_id);
assert.deepStrictEqual(ids,[728,614,607,222]);
assert.strictEqual(P.BATCH.length,4);
assert.strictEqual(new Set(ids).size,4);

const pen=new Map(P.BATCH.map(x=>[x.club_id,3]));
const names={728:'Atlético de Madrid',614:'Real Betis',607:'R. Racing Club',222:'Venezia FC',1:'Real Madrid',2:'Barcelona'};
const tb=E.standings([], [1,2,728,614], id=>names[id], pen);
assert.strictEqual(tb.find(x=>x.club_id===1).pts,0);
assert.strictEqual(tb.find(x=>x.club_id===728).pts,-3);
assert.strictEqual(tb.find(x=>x.club_id===614).pts,-3);
assert.strictEqual(tb.find(x=>x.club_id===728).penalty,3);
assert.ok(tb[0].pts>=tb[1].pts);
assert.ok(tb.findIndex(x=>x.club_id===728)>tb.findIndex(x=>x.club_id===1));

const played=E.standings([{home:728,away:1,hg:1,ag:0,played:true,stage:'league',round:1}],[1,728],id=>names[id],pen);
assert.strictEqual(played.find(x=>x.club_id===728).pts,0); // 3 da vitória - 3 da punição
assert.strictEqual(played.find(x=>x.club_id===1).pts,0);

const src=fs.readFileSync(path.join(__dirname,'../season.js'),'utf8');
assert.match(src,/const pen=comp\.kind==='league'\?await penMap/);
const mp=fs.readFileSync(path.join(__dirname,'../mp.js'),'utf8');
assert.match(mp,/penalties'\)\.runPostgres\(pool\)/);
assert.match(mp,/penalties'\)\.attach\(/);
const zc=fs.readFileSync(path.join(__dirname,'../public/zc.js'),'utf8');
assert.match(zc,/-\$\{x\.penalty\} pts \(punição\)/);
assert.match(zc,/pts:-\(x\.penalty\|\|0\)/);
assert.match(zc,/zc\/admin\/penalties/);
const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v41'/);
assert.doesNotMatch(mp,/DO UPDATE SET[^\n]*penalty_pts/);

console.log('penalties unit ok');

const PSQL=['/usr/lib/postgresql/17/bin/psql','-h','127.0.0.1','-p','55432','-U','box','-d','postgres','-c'];
const DB='europa_penalties_test';
try{execSync([...PSQL,`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='${DB}' AND pid<>pg_backend_pid()`].join(' '),{stdio:'ignore'});}catch(e){}
execSync(`/usr/lib/postgresql/17/bin/dropdb -h 127.0.0.1 -p 55432 -U box --if-exists ${DB}`);
execSync(`/usr/lib/postgresql/17/bin/createdb -h 127.0.0.1 -p 55432 -U box ${DB}`);
const pool=new Pool({connectionString:`postgres://box@127.0.0.1:55432/${DB}`,ssl:false});

(async()=>{
  try{
    await pool.query(`
      CREATE TABLE rooms(id SERIAL PRIMARY KEY,code TEXT UNIQUE,name TEXT,season INT NOT NULL DEFAULT 2026,status TEXT DEFAULT 'lobby',version INT DEFAULT 1);
      CREATE TABLE room_clubs(room_id INT REFERENCES rooms(id) ON DELETE CASCADE,club_id INT,budget BIGINT,penalty_pts INT NOT NULL DEFAULT 0,PRIMARY KEY(room_id,club_id));
      CREATE TABLE room_managers(room_id INT,user_id INT,club_id INT);
      CREATE TABLE room_events(id SERIAL PRIMARY KEY,room_id INT,text TEXT,created_at TIMESTAMPTZ DEFAULT now());
      CREATE TABLE lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now());
    `);
    const {rows:[room]}=await pool.query("INSERT INTO rooms(code,name,season) VALUES('LIGA','Europa 3 Ligas ZC',2026) RETURNING *");
    const clubs=[728,614,607,222,513,1]; // 513 = Rayo, sem técnico
    for(const id of clubs)await pool.query('INSERT INTO room_clubs(room_id,club_id,budget) VALUES($1,$2,0)',[room.id,id]);
    for(const id of [728,614,607,222,1])await pool.query('INSERT INTO room_managers(room_id,user_id,club_id) VALUES($1,$2,$3)',[room.id,id,id]);

    const first=await P.runPostgres(pool);
    assert.ok(first.ok);
    const pts=async id=>(await pool.query('SELECT penalty_pts FROM room_clubs WHERE room_id=$1 AND club_id=$2',[room.id,id])).rows[0].penalty_pts*1;
    for(const id of [728,614,607,222])assert.strictEqual(await pts(id),3);
    assert.strictEqual(await pts(513),0);
    assert.strictEqual(await pts(1),0);
    const n1=(await pool.query('SELECT count(*)::int n FROM room_penalties WHERE room_id=$1',[room.id])).rows[0].n;
    assert.strictEqual(n1,4);

    const second=await P.runPostgres(pool);
    assert.ok(second.ok);
    for(const id of [728,614,607,222])assert.strictEqual(await pts(id),3,'segunda execução não pode somar de novo');
    assert.strictEqual((await pool.query('SELECT count(*)::int n FROM room_penalties WHERE room_id=$1',[room.id])).rows[0].n,4);
    assert.ok(second.applied.every(x=>x.already||x.skipped));

    // time sem técnico recusado no insert avulso
    let umErr=null;
    try{await P.addPenalty(pool,room,{club_id:513,pts:3,reason:'teste'})}catch(e){umErr=e.message}
    assert.ok(umErr && /sem técnico/i.test(umErr));
    assert.strictEqual(await pts(513),0);

    const listed=await P.listPenalties(pool,room,id=>names[id]||String(id));
    assert.strictEqual(listed.length,4);
    assert.ok(listed.every(x=>x.pts===3&&x.reason.includes('Punição administrativa')));

    const rm=await P.removePenalty(pool,room,listed[0].id);
    assert.strictEqual(await pts(rm.club_id),0);
    assert.strictEqual((await pool.query('SELECT count(*)::int n FROM room_penalties WHERE room_id=$1',[room.id])).rows[0].n,3);

    await P.clearRoom(pool,room.id);
    for(const id of clubs)assert.strictEqual(await pts(id),0);
    assert.strictEqual((await pool.query('SELECT count(*)::int n FROM room_penalties')).rows[0].n,0);

    console.log('ok: punição de -3 pts nos 4 clubes, idempotente, times sem técnico de fora, só na liga, cache e3-v41');
  }finally{
    await pool.end();
    try{execSync(`/usr/lib/postgresql/17/bin/dropdb -h 127.0.0.1 -p 55432 -U box --if-exists ${DB}`);}catch(e){}
  }
})().catch(e=>{console.error(e);process.exit(1);});
