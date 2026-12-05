// Evolução por jogo (Robson 05/12): cada jogo disputado evolui os jogadores uma única vez, em qualquer competição.
const assert=require('assert');const {execSync}=require('child_process');const {Pool}=require('pg');
const Database=require('better-sqlite3');const EVO=require('../evolution');const SIM=require('../sim');
const BIN='/usr/lib/postgresql/17/bin',DB='europa_evo_test';
try{execSync(`${BIN}/psql -h 127.0.0.1 -p 55432 -U box -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='${DB}' AND pid<>pg_backend_pid()"`,{stdio:'ignore'});}catch(e){}
execSync(`${BIN}/dropdb -h 127.0.0.1 -p 55432 -U box --if-exists ${DB}`);execSync(`${BIN}/createdb -h 127.0.0.1 -p 55432 -U box ${DB}`);
const pool=new Pool({connectionString:`postgres://box@127.0.0.1:55432/${DB}`,ssl:false});
const U=new Database(__dirname+'/../data/game.db',{readonly:true});
const BD=require('../birth');BD.load(U);
const pick=(w,n)=>U.prepare(`SELECT id,overall,potential,age FROM players WHERE club_id IS NOT NULL AND ${w} LIMIT ${n}`).all();
const young=pick("age<=20 AND potential>=overall+5 AND overall>=60 AND is_legend=0 AND primary_position NOT IN ('PE','PD')",3).filter(p=>(BD.ageOf(p.id)??p.age)<=22);
const old=pick("age>=36 AND overall>=65",1);
assert.ok(young.length>=2&&old.length===1,'precisa de jogadores no universo');
(async()=>{try{
 await pool.query(`CREATE TABLE rooms(id SERIAL PRIMARY KEY,code TEXT,season INT,version INT DEFAULT 1);
  CREATE TABLE competitions(id SERIAL PRIMARY KEY,room_id INT,season INT,name TEXT);
  CREATE TABLE matches(id SERIAL PRIMARY KEY,comp_id INT,round INT,played BOOLEAN NOT NULL DEFAULT false,details JSONB,evo_done BOOLEAN NOT NULL DEFAULT false);
  CREATE TABLE room_players(room_id INT,player_id INT,club_id INT,overall INT,potential INT,age INT,evo_acc REAL DEFAULT 0,ovr_start INT,market_value BIGINT,PRIMARY KEY(room_id,player_id));
  CREATE TABLE player_stats(comp_id INT,player_id INT,club_id INT,apps INT DEFAULT 0,goals INT DEFAULT 0,assists INT DEFAULT 0,rating_sum REAL DEFAULT 0,PRIMARY KEY(comp_id,player_id));
  CREATE TABLE room_events(id SERIAL PRIMARY KEY,room_id INT,text TEXT);`);
 const {rows:[room]}=await pool.query("INSERT INTO rooms(code,season) VALUES('LIGA',2026) RETURNING *");
 const mk=async n=>(await pool.query('INSERT INTO competitions(room_id,season,name) VALUES($1,2026,$2) RETURNING id',[room.id,n])).rows[0].id;
 const liga=await mk('Premier League'),copa=await mk('FA Cup');
 const all=[...young,...old];
 for(const p of all)await pool.query('INSERT INTO room_players(room_id,player_id,club_id) VALUES($1,$2,1)',[room.id,p.id]);
 const play=async(comp,nota)=>{const rt={};for(const p of all)rt[p.id]=nota;
  const {rows:[m]}=await pool.query("INSERT INTO matches(comp_id,round,played,details) VALUES($1,1,true,$2) RETURNING id",[comp,{rv:2,ratings:rt}]);
  for(const p of all)await pool.query('INSERT INTO player_stats(comp_id,player_id,club_id,apps,rating_sum) VALUES($1,$2,1,1,$3) ON CONFLICT(comp_id,player_id) DO UPDATE SET apps=player_stats.apps+1,rating_sum=player_stats.rating_sum+EXCLUDED.rating_sum',[comp,p.id,nota]);return m.id;};
 const st=async id=>(await pool.query('SELECT * FROM room_players WHERE room_id=$1 AND player_id=$2',[room.id,id])).rows[0];
 // jogo 1 (liga): o hook acha o jogo mesmo sem comp.id (era o bug: comp.id=null)
 await play(liga,7.5);
 const out=await EVO.afterRound(pool,room,{id:null,current_round:1},{});
 const y0=await st(young[0].id),o0=await st(old[0].id);
 assert.ok(+y0.evo_acc>0,'jovem com nota 7,5 ganha barra de evolução');
 assert.strictEqual(+y0.ovr_start,+young[0].overall,'ovr_start = over de antes');
 assert.strictEqual(+o0.evo_acc,0,'36+ anos nunca evolui');assert.strictEqual(+o0.overall,+old[0].overall);
 assert.strictEqual((await pool.query('SELECT count(*)::int n FROM matches WHERE NOT evo_done')).rows[0].n,0);
 // idempotente: rodar de novo não conta o mesmo jogo
 const before=(await st(young[0].id)).evo_acc;
 await EVO.afterRound(pool,room,{id:null,current_round:1},{});await EVO.catchUp(pool,'LIGA',()=>{});
 assert.strictEqual((await st(young[0].id)).evo_acc,before,'sem dupla contagem');
 // jogo da copa (outra competição) evolui também, uma única vez
 await play(copa,7.5);
 await EVO.afterRound(pool,room,{id:null,current_round:2},{});
 const y1=await st(young[0].id);assert.ok(+y1.evo_acc>+before||+y1.overall>+y0.overall,'jogo da copa também evolui');
 const after=JSON.stringify(await st(young[0].id));await EVO.catchUp(pool,'LIGA',()=>{});assert.strictEqual(JSON.stringify(await st(young[0].id)),after);
 // catch-up (boot): jogos pendentes de uma rodada que não evoluiu são aplicados uma vez e sobem a versão
 await play(liga,7.0);const v0=(await pool.query('SELECT version FROM rooms WHERE id=$1',[room.id])).rows[0].version;
 const r=await EVO.catchUp(pool,'LIGA',()=>{});assert.strictEqual(r.jogos,1);
 assert.strictEqual((await pool.query('SELECT version FROM rooms WHERE id=$1',[room.id])).rows[0].version,v0+1);
 const r2=await EVO.catchUp(pool,'LIGA',()=>{});assert.strictEqual(r2.jogos,0,'segunda vez não faz nada');
 // jogo sem notas não trava a fila
 await pool.query("INSERT INTO matches(comp_id,round,played,details) VALUES($1,9,true,'{}')",[liga]);await EVO.catchUp(pool,'LIGA',()=>{});
 assert.strictEqual((await pool.query('SELECT count(*)::int n FROM matches WHERE NOT evo_done')).rows[0].n,0);
 // over por setor: média do over dos titulares por vaga
 const o=SIM.sectorOvr([{pos:'GOL',ovr:80},{pos:'ZAG',ovr:70},{pos:'LE',ovr:80},{pos:'VOL',ovr:75},{pos:'PE',ovr:90},{pos:'ATA',ovr:86}]);
 assert.deepStrictEqual(o,{GK:80,DEF:75,MID:75,ATT:88,ALL:80.2});
 const lu=[{slot:'ZAG',p:{overall:84}},{slot:'ATA',p:{overall:90}}];assert.deepStrictEqual(SIM.ovrOfLineup(lu),{GK:null,DEF:84,MID:null,ATT:90,ALL:87});
 console.log('ok: evolução por jogo idempotente, copa evolui, 36+ não evolui, catch-up, over por setor');
 }catch(e){console.error(e);process.exitCode=1;}finally{await pool.end();U.close();}})();
