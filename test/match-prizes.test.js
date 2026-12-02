const assert=require('assert');
const {execSync}=require('child_process');
const {Pool}=require('pg');
const P=require('../match-prizes');

assert.deepStrictEqual(P.config(),{win:3e6,draw:2e6});
assert.strictEqual(P.fmtMi(3e6),'€ 3 mi');
assert.strictEqual(P.fmtMi(2e6),'€ 2 mi');
assert.deepStrictEqual(P.amounts(2,1),{home:3e6,away:0});
assert.deepStrictEqual(P.amounts(0,1),{home:0,away:3e6});
assert.deepStrictEqual(P.amounts(1,1),{home:2e6,away:2e6});
assert.deepStrictEqual(P.amounts(0,0),{home:2e6,away:2e6});
assert.deepStrictEqual(P.amounts(null,null),{home:0,away:0});
// pênaltis não entram: o placar 1-1 (90/120) paga empate aos dois
assert.deepStrictEqual(P.amounts(1,1),{home:2e6,away:2e6});
assert.deepStrictEqual(P.dueOf({played:true,hg:3,ag:3,pens:'5-4'}),{home:2e6,away:2e6});
assert.deepStrictEqual(P.dueOf({played:false,hg:3,ag:0}),{home:0,away:0});
assert.strictEqual(P.ledgerText(3e6,0,3e6,'Spurs'),'Prêmio vitória vs Spurs');
assert.strictEqual(P.ledgerText(2e6,0,2e6,'Spurs'),'Prêmio empate vs Spurs');
assert.strictEqual(P.ledgerText(-3e6,3e6,0,'Spurs'),'Estorno do prêmio vs Spurs');
assert.strictEqual(P.ledgerText(-1e6,3e6,2e6,'Spurs'),'Ajuste de prêmio vs Spurs');
console.log('match-prizes unit ok');

const PSQL=['/usr/lib/postgresql/17/bin/psql','-h','127.0.0.1','-p','55432','-U','box','-d','postgres','-c'];
const DB='europa_prizes_test';
try{execSync([...PSQL,`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='${DB}' AND pid<>pg_backend_pid()`].join(' '),{stdio:'ignore'});}catch(e){}
execSync(`/usr/lib/postgresql/17/bin/dropdb -h 127.0.0.1 -p 55432 -U box --if-exists ${DB}`);
execSync(`/usr/lib/postgresql/17/bin/createdb -h 127.0.0.1 -p 55432 -U box ${DB}`);
const pool=new Pool({connectionString:`postgres://box@127.0.0.1:55432/${DB}`,ssl:false});

(async()=>{
  try{
    await pool.query(`
      CREATE TABLE rooms(id SERIAL PRIMARY KEY,code TEXT,season INT);
      CREATE TABLE competitions(id SERIAL PRIMARY KEY,room_id INT REFERENCES rooms(id) ON DELETE CASCADE,season INT,name TEXT);
      CREATE TABLE matches(id SERIAL PRIMARY KEY,comp_id INT REFERENCES competitions(id) ON DELETE CASCADE,home INT,away INT,hg INT,ag INT,played BOOLEAN NOT NULL DEFAULT false,pens TEXT,prize_paid BOOLEAN,prize_home BIGINT NOT NULL DEFAULT 0,prize_away BIGINT NOT NULL DEFAULT 0);
      CREATE TABLE room_clubs(room_id INT,club_id INT,budget BIGINT,PRIMARY KEY(room_id,club_id));
      CREATE TABLE club_ledger(id SERIAL PRIMARY KEY,room_id INT,club_id INT,match_id INT,amount BIGINT,kind TEXT,text TEXT,created_at TIMESTAMPTZ DEFAULT now());
    `);
    const {rows:[room]}=await pool.query("INSERT INTO rooms(code,season) VALUES('LIGA',2026) RETURNING *");
    const {rows:[comp]}=await pool.query('INSERT INTO competitions(room_id,season,name) VALUES($1,$2,$3) RETURNING *',[room.id,room.season,'Premier League']);
    const names={1:'Arsenal',2:'Spurs',3:'Rayo Vallecano',4:'Fulham'};
    for(const id of [1,2,3,4])await pool.query('INSERT INTO room_clubs(room_id,club_id,budget) VALUES($1,$2,$3)',[room.id,id,0]);
    const ins=async(home,away,hg,ag,played=true,pens=null)=>{
      const {rows:[m]}=await pool.query('INSERT INTO matches(comp_id,home,away,hg,ag,played,pens) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',[comp.id,home,away,hg,ag,played,pens]);
      return m;
    };
    const bud=async id=>(await pool.query('SELECT budget FROM room_clubs WHERE room_id=$1 AND club_id=$2',[room.id,id])).rows[0].budget*1;
    const notes=[];
    const settle=()=>P.settleRoom(pool,room,{cname:id=>names[id],round:1,note:t=>notes.push(t)});

    // vitória 2-0: Arsenal +3 mi, Spurs 0
    const win=await ins(1,2,2,0);
    let r=await settle();
    assert.strictEqual(r.changed,1);
    assert.strictEqual(await bud(1),3e6);
    assert.strictEqual(await bud(2),0);
    assert.ok(notes[0].includes('vitória € 3 mi'));
    assert.ok(notes[0].includes('empate € 2 mi'));
    const led1=(await pool.query('SELECT * FROM club_ledger WHERE club_id=1')).rows;
    assert.strictEqual(led1.length,1);
    assert.strictEqual(led1[0].text,'Prêmio vitória vs Spurs');
    assert.strictEqual(+led1[0].amount,3e6);
    const m1=(await pool.query('SELECT prize_paid,prize_home,prize_away FROM matches WHERE id=$1',[win.id])).rows[0];
    assert.strictEqual(m1.prize_paid,true);
    assert.strictEqual(+m1.prize_home,3e6);
    assert.strictEqual(+m1.prize_away,0);

    // reprocessamento do mesmo placar: não paga de novo
    const nLed=(await pool.query('SELECT count(*)::int n FROM club_ledger')).rows[0].n;
    r=await settle();
    assert.strictEqual(r.changed,0);
    assert.strictEqual(await bud(1),3e6);
    assert.strictEqual(await bud(2),0);
    assert.strictEqual((await pool.query('SELECT count(*)::int n FROM club_ledger')).rows[0].n,nLed);

    // empate 1-1 (Rayo sem técnico x Fulham): +2 mi para cada
    await ins(3,4,1,1);
    r=await settle();
    assert.strictEqual(r.changed,2);
    assert.strictEqual(await bud(3),2e6);
    assert.strictEqual(await bud(4),2e6);
    const led3=(await pool.query("SELECT text,amount FROM club_ledger WHERE club_id=3")).rows;
    assert.strictEqual(led3[0].text,'Prêmio empate vs Fulham');

    // mata-mata 0-0 decidido nos pênaltis: empate para os dois (não a vitória nos pênaltis)
    const ko=await ins(1,3,0,0,true,'5-4');
    r=await settle();
    assert.ok(r.changed>=2);
    assert.strictEqual(await bud(1),3e6+2e6); // vitória anterior + empate
    assert.strictEqual(await bud(3),2e6+2e6);
    const koLed=(await pool.query('SELECT text,amount FROM club_ledger WHERE match_id=$1 ORDER BY club_id',[ko.id])).rows;
    assert.ok(koLed.every(x=>/Prêmio empate/.test(x.text)));
    assert.ok(koLed.every(x=>+x.amount===2e6));

    // admin corrige o 2-0 para 1-1: Arsenal 3→2, Spurs 0→2
    await pool.query('UPDATE matches SET hg=1,ag=1 WHERE id=$1',[win.id]);
    r=await settle();
    assert.strictEqual(await bud(1),3e6+2e6-1e6);
    assert.strictEqual(await bud(2),2e6);
    const adj=(await pool.query('SELECT text,amount,kind FROM club_ledger WHERE match_id=$1 ORDER BY id',[win.id])).rows;
    assert.ok(adj.some(x=>x.kind==='prize_adjust'&&+x.amount===-1e6&&x.text==='Ajuste de prêmio vs Spurs'));
    assert.ok(adj.some(x=>x.kind==='prize_draw'&&+x.amount===2e6&&x.text==='Prêmio empate vs Arsenal'));

    // admin anula o jogo: estorna o que tinha sido pago nesse confronto
    const before1=await bud(1),before2=await bud(2);
    await pool.query('UPDATE matches SET played=false WHERE id=$1',[win.id]);
    r=await settle();
    assert.strictEqual(await bud(1),before1-2e6);
    assert.strictEqual(await bud(2),before2-2e6);
    const ref=(await pool.query("SELECT text,kind,amount FROM club_ledger WHERE match_id=$1 AND kind='prize_refund' ORDER BY club_id",[win.id])).rows;
    assert.strictEqual(ref.length,2);
    assert.ok(ref.every(x=>+x.amount===-2e6));

    // reprocessar o anulado: nada muda
    r=await settle();
    assert.strictEqual(r.changed,0);
    assert.strictEqual(await bud(1),before1-2e6);
    assert.strictEqual(await bud(2),before2-2e6);

    console.log('match-prizes pg ok');
  }finally{
    await pool.end();
    execSync(`/usr/lib/postgresql/17/bin/dropdb -h 127.0.0.1 -p 55432 -U box --if-exists ${DB}`);
  }
})().catch(e=>{console.error(e);process.exit(1);});
