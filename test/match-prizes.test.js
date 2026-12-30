const assert=require('assert');
const {execSync}=require('child_process');
const P=require('../match-prizes');
const CF=require('../config/europa.json');

// ---------- unidade ----------
assert.deepStrictEqual(P.config(),{win:3e6,draw:2e6,win_by_kind:{league:3e6,ucl:5e6,el:4e6,cup:3.5e6,supercup:3e6,recopa:3e6},cup_advance:4e6});
assert.strictEqual(CF.match_prizes.cup_advance,4e6);
assert.strictEqual(P.fmtMi(3e6),'€ 3 mi');
assert.strictEqual(P.fmtMi(3.5e6),'€ 3,5 mi');
assert.strictEqual(P.fmtMi(2e6),'€ 2 mi');
// vitória por competição; empate € 2 mi em todas; derrota 0
assert.deepStrictEqual(P.amounts(2,1,undefined,'league'),{home:3e6,away:0});
assert.deepStrictEqual(P.amounts(0,1,undefined,'ucl'),{home:0,away:5e6});
assert.deepStrictEqual(P.amounts(3,0,undefined,'el'),{home:4e6,away:0});
assert.deepStrictEqual(P.amounts(1,0,undefined,'cup'),{home:3.5e6,away:0});
for(const k of ['league','ucl','el','cup']){
  assert.deepStrictEqual(P.amounts(1,1,undefined,k),{home:2e6,away:2e6},'empate '+k);
  assert.deepStrictEqual(P.amounts(0,0,undefined,k),{home:2e6,away:2e6},'empate 0-0 '+k);
}
assert.deepStrictEqual(P.amounts(null,null,undefined,'ucl'),{home:0,away:0});
// pênaltis não entram: 1-1 (90/120) paga empate aos dois
assert.deepStrictEqual(P.dueOf({played:true,kind:'cup',hg:3,ag:3,pens:'5-4',prize_paid:null}),{home:2e6,away:2e6});
assert.deepStrictEqual(P.dueOf({played:false,kind:'ucl',hg:3,ag:0}),{home:0,away:0});
// jogo já pago antes da mudança fica congelado na regra antiga (3/2), mesmo na Champions
assert.strictEqual(P.verOf({prize_paid:true,prize_ver:null}),1);
assert.strictEqual(P.verOf({prize_paid:null,prize_ver:null}),2);
assert.strictEqual(P.verOf({prize_paid:true,prize_ver:2}),2);
assert.deepStrictEqual(P.dueOf({played:true,kind:'ucl',hg:2,ag:0,prize_paid:true,prize_ver:null}),{home:3e6,away:0});
assert.deepStrictEqual(P.dueOf({played:true,kind:'ucl',hg:2,ag:0,prize_paid:null,prize_ver:null}),{home:5e6,away:0});
assert.strictEqual(P.ledgerText(3e6,0,3e6,'Spurs'),'Prêmio vitória vs Spurs');
assert.strictEqual(P.ledgerText(2e6,0,2e6,'Spurs'),'Prêmio empate vs Spurs');
assert.strictEqual(P.ledgerText(-3e6,3e6,0,'Spurs'),'Estorno do prêmio vs Spurs');
assert.strictEqual(P.ledgerText(-1e6,3e6,2e6,'Spurs'),'Ajuste de prêmio vs Spurs');
assert.strictEqual(P.ledgerText(5e6,0,5e6,'Spurs',{win:5e6,draw:2e6},'Champions League'),'Prêmio vitória vs Spurs · Champions League');
assert.strictEqual(P.ledgerText(2e6,3e6,5e6,'Spurs',undefined,'Champions League'),'Ajuste prêmio Champions League (regra nova) vs Spurs');
assert.strictEqual(P.ledgerText(1e6,3e6,4e6,'Spurs',undefined,'Europa League'),'Ajuste prêmio Europa League (regra nova) vs Spurs');
// plano "a seco": jogos já pagos (várias competições, ver nulo) não geram nenhum ajuste
{
  const old=[{id:1,home:1,away:2,hg:2,ag:0,played:true,kind:'ucl',prize_paid:true,prize_ver:null,prize_home:3e6,prize_away:0},
    {id:2,home:3,away:4,hg:1,ag:1,played:true,kind:'el',prize_paid:true,prize_ver:null,prize_home:2e6,prize_away:2e6},
    {id:3,home:5,away:6,hg:0,ag:3,played:true,kind:'league',prize_paid:true,prize_ver:1,prize_home:0,prize_away:3e6},
    {id:4,home:7,away:8,hg:1,ag:0,played:true,kind:'cup',prize_paid:true,prize_ver:null,prize_home:3e6,prize_away:0}];
  const pl=P.planRoom(old);
  assert.strictEqual(pl.entries.length,0);assert.strictEqual(pl.updates.length,0);
}
// bônus de classificação: só copas nacionais, só confronto decidido, sem final
{
  const base={played:true,adv_done:null,comp_id:9,comp_name:'FA Cup'};
  const rows=[{...base,id:1,kind:'cup',stage:'prelim',tie:1,winner:11},
    {...base,id:2,kind:'cup',stage:'final',tie:0,winner:12},
    {...base,id:3,kind:'ucl',stage:'r16',tie:2,winner:13,comp_name:'Champions League'},
    {...base,id:4,kind:'cup',stage:'qf',tie:3,winner:null},
    {...base,id:5,kind:'cup',stage:'r16',tie:4,winner:14,adv_done:true},
    {...base,id:6,kind:'cup',stage:'sf',tie:5,winner:15}];
  const a=P.advanceRows(rows);
  assert.deepStrictEqual(a.map(x=>[x.club_id,x.text,x.amount]),[[11,'Prêmio classificação · FA Cup · Oitavas',4e6],[15,'Prêmio classificação · FA Cup · Final',4e6]]);
  assert.strictEqual(a[0].ukey,'cup_adv:9:prelim:1:11');
}
console.log('match-prizes unit ok');

// ---------- banco ----------
// Postgres local (porta 55432) quando existe; senão PGlite (npm i @electric-sql/pglite, NODE_PATH), que fala o mesmo SQL.
const BIN='/usr/lib/postgresql/17/bin';
const PSQL=[BIN+'/psql','-h','127.0.0.1','-p','55432','-U','box','-d','postgres','-c'];
function localPg(){try{execSync([...PSQL,'select 1'].join(' '),{stdio:'ignore'});return true}catch(e){return false}}
async function openDb(){
  if(localPg()){
    const {Pool}=require('pg');const DB='europa_prizes_test';
    try{execSync([...PSQL,`SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='${DB}' AND pid<>pg_backend_pid()`].join(' '),{stdio:'ignore'});}catch(e){}
    execSync(`${BIN}/dropdb -h 127.0.0.1 -p 55432 -U box --if-exists ${DB}`);
    execSync(`${BIN}/createdb -h 127.0.0.1 -p 55432 -U box ${DB}`);
    const pool=new Pool({connectionString:`postgres://box@127.0.0.1:55432/${DB}`,ssl:false});
    return {pool,close:async()=>{await pool.end();execSync(`${BIN}/dropdb -h 127.0.0.1 -p 55432 -U box --if-exists ${DB}`);}};
  }
  const {PGlite}=require(require.resolve('@electric-sql/pglite',{paths:[process.env.PGLITE_DIR||'/tmp/pgl/node_modules',process.cwd()]}));
  const lite=new PGlite({parsers:{20:x=>x}}); // int8 como texto, igual ao pg
  const pool={query:(s,p)=>lite.query(s,p),exec:s=>lite.exec(s),connect:async()=>({query:(s,p)=>lite.query(s,p),release(){}})};
  return {pool,close:async()=>{await lite.close()}};
}

(async()=>{
  const {pool,close}=await openDb();
  try{
    await (pool.exec||pool.query).call(pool,`
      CREATE TABLE rooms(id SERIAL PRIMARY KEY,code TEXT,season INT,version INT NOT NULL DEFAULT 0);
      CREATE TABLE competitions(id SERIAL PRIMARY KEY,room_id INT REFERENCES rooms(id) ON DELETE CASCADE,season INT,name TEXT,kind TEXT);
      CREATE TABLE matches(id SERIAL PRIMARY KEY,comp_id INT REFERENCES competitions(id) ON DELETE CASCADE,home INT,away INT,hg INT,ag INT,played BOOLEAN NOT NULL DEFAULT false,pens TEXT,stage TEXT NOT NULL DEFAULT 'league',leg INT NOT NULL DEFAULT 0,tie INT,winner INT,prize_paid BOOLEAN,prize_home BIGINT NOT NULL DEFAULT 0,prize_away BIGINT NOT NULL DEFAULT 0,prize_ver INT,adv_done BOOLEAN,round INT);
      CREATE TABLE room_clubs(room_id INT,club_id INT,budget BIGINT,PRIMARY KEY(room_id,club_id));
      CREATE TABLE club_ledger(id SERIAL PRIMARY KEY,room_id INT,club_id INT,match_id INT,amount BIGINT,kind TEXT,text TEXT,created_at TIMESTAMPTZ DEFAULT now(),ukey TEXT);
      CREATE UNIQUE INDEX club_ledger_ukey ON club_ledger(room_id,ukey) WHERE ukey IS NOT NULL;
      CREATE TABLE lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now());
      CREATE TABLE room_events(id SERIAL PRIMARY KEY,room_id INT,text TEXT);
    `);
    const {rows:[room]}=await pool.query("INSERT INTO rooms(code,season) VALUES('LIGA',2026) RETURNING *");
    const mkComp=async(name,kind)=>(await pool.query('INSERT INTO competitions(room_id,season,name,kind) VALUES($1,$2,$3,$4) RETURNING *',[room.id,room.season,name,kind])).rows[0];
    const pl=await mkComp('Premier League','league'),ucl=await mkComp('Champions League','ucl'),el=await mkComp('Europa League','el'),cup=await mkComp('FA Cup','cup');
    const names={1:'Arsenal',2:'Spurs',3:'Rayo Vallecano',4:'Fulham',5:'Chelsea',6:'Everton'};
    for(const id of [1,2,3,4,5,6])await pool.query('INSERT INTO room_clubs(room_id,club_id,budget) VALUES($1,$2,$3)',[room.id,id,0]);
    const ins=async(comp,home,away,hg,ag,o={})=>(await pool.query(
      'INSERT INTO matches(comp_id,home,away,hg,ag,played,pens,stage,leg,tie,winner,prize_paid,prize_home,prize_away,prize_ver,adv_done) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING *',
      [comp.id,home,away,hg,ag,o.played!==false,o.pens||null,o.stage||'league',o.leg||0,o.tie??null,o.winner??null,o.paid??null,o.ph||0,o.pa||0,o.ver??null,o.adv??null])).rows[0];
    const bud=async id=>(await pool.query('SELECT budget FROM room_clubs WHERE room_id=$1 AND club_id=$2',[room.id,id])).rows[0].budget*1;
    const budgets=async()=>JSON.stringify((await pool.query('SELECT club_id,budget FROM room_clubs ORDER BY club_id')).rows.map(x=>[x.club_id,x.budget*1]));
    const nLedger=async()=>(await pool.query('SELECT count(*)::int n FROM club_ledger')).rows[0].n;
    const notes=[];
    const settle=()=>P.settleRoom(pool,room,{cname:id=>names[id],round:1,note:t=>notes.push(t)});

    // 1) JOGOS JÁ PAGOS (antes da mudança) ficam congelados: Champions 2-0 pago € 3 mi (regra antiga), EL e liga, cup com ver nulo e ver=1
    await pool.query('UPDATE room_clubs SET budget=3000000 WHERE club_id=1');
    await pool.query('UPDATE room_clubs SET budget=4000000 WHERE club_id=3');
    await ins(ucl,1,2,2,0,{paid:true,ph:3e6});
    await ins(el,3,4,1,1,{paid:true,ph:2e6,pa:2e6});
    await pool.query('UPDATE room_clubs SET budget=budget+2000000 WHERE club_id=4');
    await ins(pl,5,6,0,1,{paid:true,pa:3e6,ver:1});
    await pool.query('UPDATE room_clubs SET budget=budget+3000000 WHERE club_id=6');
    const frozenBefore=await budgets(),ledBefore=await nLedger();
    let r=await settle();
    assert.strictEqual(r.changed,0,'nenhum ajuste nos jogos já pagos');
    assert.strictEqual(await budgets(),frozenBefore);
    assert.strictEqual(await nLedger(),ledBefore);
    assert.strictEqual(notes.length,0);
    // dry-run do mesmo estado
    r=await P.settleRoom(pool,room,{dry:true,cname:id=>names[id]});
    assert.strictEqual(r.changed,0);

    // 2) JOGOS NOVOS (não pagos) usam a regra nova, por competição; clube sem técnico (Rayo, 3) também recebe
    const w=await ins(ucl,5,3,3,0,{played:true});          // Champions: Chelsea +5
    await ins(el,4,6,2,0,{played:true});                    // EL: Fulham +4
    await ins(cup,2,1,0,1,{played:true,stage:'r16',leg:1,tie:1}); // Copa 3,5 p/ Arsenal
    await ins(pl,1,2,4,1,{played:true});                    // liga +3 Arsenal
    await ins(ucl,3,6,2,2,{played:true});                   // empate 2/2: Rayo (sem técnico) e Everton
    const b1=await bud(1),b5=await bud(5),b4=await bud(4),b3=await bud(3),b6=await bud(6);
    r=await settle();
    assert.strictEqual(r.changed,1+1+1+1+2);
    assert.strictEqual(await bud(5),b5+5e6);
    assert.strictEqual(await bud(4),b4+4e6);
    assert.strictEqual(await bud(1),b1+3.5e6+3e6);
    assert.strictEqual(await bud(3),b3+2e6);
    assert.strictEqual(await bud(6),b6+2e6);
    assert.ok(notes[0].includes('Champions € 5 mi')&&notes[0].includes('Europa League € 4 mi')&&notes[0].includes('copas € 3,5 mi')&&notes[0].includes('empate € 2 mi'));
    const t5=(await pool.query('SELECT text,amount,kind FROM club_ledger WHERE match_id=$1 AND club_id=5',[w.id])).rows;
    assert.strictEqual(t5[0].text,'Prêmio vitória vs Rayo Vallecano · Champions League');
    assert.strictEqual(+t5[0].amount,5e6);
    assert.strictEqual((await pool.query("SELECT prize_ver FROM matches WHERE id=$1",[w.id])).rows[0].prize_ver,2);
    // idempotente
    const snap=await budgets(),nl=await nLedger();
    r=await settle();assert.strictEqual(r.changed,0);assert.strictEqual(await budgets(),snap);assert.strictEqual(await nLedger(),nl);

    // 3) correção de placar: jogo novo ajusta pela regra nova; jogo antigo ajusta pela regra antiga (3→2)
    const old=(await pool.query("SELECT id FROM matches WHERE prize_ver=1 AND comp_id=$1",[pl.id])).rows[0];
    await pool.query('UPDATE matches SET hg=1,ag=1 WHERE id=$1',[old.id]);
    const e5=await bud(5),e6=await bud(6);
    await settle();
    assert.strictEqual(await bud(5),e5+2e6);  // 0→2
    assert.strictEqual(await bud(6),e6-1e6);  // 3→2 (regra antiga)
    await pool.query('UPDATE matches SET hg=0,ag=2 WHERE id=$1',[w.id]); // Champions: Chelsea 3-0 → 0-2, Rayo ganha € 5 mi
    const c5=await bud(5),c3=await bud(3);
    await settle();
    assert.strictEqual(await bud(5),c5-5e6);
    assert.strictEqual(await bud(3),c3+5e6);

    // 4) jogo anulado estorna e, se rejogado, vale a regra nova
    await pool.query('UPDATE matches SET played=false WHERE id=$1',[old.id]);
    const d6=await bud(6),d5=await bud(5);
    await settle();
    assert.strictEqual(await bud(6),d6-2e6);assert.strictEqual(await bud(5),d5-2e6);
    assert.strictEqual((await pool.query('SELECT prize_ver FROM matches WHERE id=$1',[old.id])).rows[0].prize_ver,null);
    await pool.query('UPDATE matches SET played=true,hg=0,ag=1 WHERE id=$1',[old.id]);
    const f6=await bud(6);
    await settle();
    assert.strictEqual(await bud(6),f6+3e6); // liga continua € 3 mi

    // 5) bônus de classificação na copa: +€ 4 mi ao vencedor do confronto decidido, uma vez; unmanaged também
    await pool.query('UPDATE matches SET adv_done=true WHERE comp_id=$1',[cup.id]); // confronto de antes: sem bônus
    // confrontos novos: prelim ida/volta decidido (winner na volta, Rayo sem técnico), r16 decidido, final, e Champions r16 decidido
    await ins(cup,3,4,1,0,{played:true,stage:'prelim',leg:1,tie:7});
    await ins(cup,4,3,1,1,{played:true,stage:'prelim',leg:2,tie:7,winner:3,pens:'3-4'});
    await ins(cup,5,6,2,0,{played:true,stage:'r16',leg:2,tie:8,winner:5});
    await ins(cup,1,2,2,1,{played:true,stage:'final',leg:1,tie:0,winner:1});
    await ins(ucl,1,2,2,1,{played:true,stage:'r16',leg:2,tie:9,winner:1});
    await settle(); // paga os prêmios dos jogos
    const g3=await bud(3),g5=await bud(5),g1=await bud(1);
    const ledN=await nLedger();
    let a=await P.settleCupAdvances(pool,room,{cname:id=>names[id],note:t=>notes.push(t)});
    assert.strictEqual(a.changed,2);
    assert.strictEqual(await bud(3),g3+4e6);   // Rayo (sem técnico) avança
    assert.strictEqual(await bud(5),g5+4e6);
    assert.strictEqual(await bud(1),g1);        // final e Champions não pagam bônus
    assert.strictEqual(await nLedger(),ledN+2);
    const adv=(await pool.query("SELECT club_id,text,kind,amount,ukey FROM club_ledger WHERE kind='cup_advance' ORDER BY club_id")).rows;
    assert.deepStrictEqual(adv.map(x=>[x.club_id,x.text,+x.amount]),[[3,'Prêmio classificação · FA Cup · Oitavas',4e6],[5,'Prêmio classificação · FA Cup · Quartas',4e6]]);
    assert.ok(notes.some(t=>/Classificação na copa \(\+€ 4 mi cada\)/.test(t)));
    // idempotente, mesmo se adv_done for apagado (ukey única impede o bônus duplicado)
    const snapA=await budgets();
    a=await P.settleCupAdvances(pool,room);assert.strictEqual(a.changed,0);
    await pool.query("UPDATE matches SET adv_done=NULL WHERE comp_id=$1 AND stage<>'final' AND tie IN (7,8)",[cup.id]);
    a=await P.settleCupAdvances(pool,room);assert.strictEqual(a.changed,0);
    assert.strictEqual(await budgets(),snapA);

    // 6) jornada 1 da Champions e da Europa League passa para a regra nova; liga e jornada 2 ficam congeladas
    {
      await pool.query("DELETE FROM club_ledger");await pool.query('DELETE FROM matches');
      await pool.query('UPDATE room_clubs SET budget=0');
      await pool.query("DELETE FROM lib_migrations WHERE name=$1",[P.MIG_J1]);
      const namesJ={1:'Arsenal',2:'Spurs',3:'Rayo Vallecano',4:'Fulham',5:'Chelsea',6:'Everton'};
      const add=async(comp,home,away,hg,ag,o={})=>{
        const r=o.round==null?1:o.round;
        const m=(await pool.query(
          'INSERT INTO matches(comp_id,home,away,hg,ag,played,stage,round,prize_paid,prize_home,prize_away,prize_ver) VALUES($1,$2,$3,$4,$5,true,$6,$7,true,$8,$9,$10) RETURNING *',
          [comp.id,home,away,hg,ag,o.stage||'league',r,o.ph||0,o.pa||0,o.ver??1])).rows[0];
        if(o.ph)await pool.query('UPDATE room_clubs SET budget=budget+$3 WHERE room_id=$1 AND club_id=$2',[room.id,home,o.ph]);
        if(o.pa)await pool.query('UPDATE room_clubs SET budget=budget+$3 WHERE room_id=$1 AND club_id=$2',[room.id,away,o.pa]);
        return m;
      };
      const uWin=await add(ucl,1,2,2,0,{ph:3e6});            // Arsenal vence Champions: +2
      await add(ucl,5,3,1,1,{ph:2e6,pa:2e6});               // empate Champions: 0
      await add(el,4,6,3,0,{ph:3e6});                       // Fulham vence EL: +1
      await add(el,3,5,0,2,{pa:3e6});                       // Chelsea vence EL (clube "sem técnico" no cenário): +1
      const liga=await add(pl,1,6,1,0,{ph:3e6});            // liga: congelada
      const j2=await add(ucl,2,6,1,0,{ph:3e6,round:2});     // Champions jornada 2: não entra
      // orçamentos agora: Arsenal 6, Spurs 3 (j2), Rayo 2, Fulham 3, Chelsea 5, Everton 0
      assert.strictEqual(await bud(1),6e6);
      assert.strictEqual(await bud(2),3e6);
      assert.strictEqual(await bud(3),2e6);
      assert.strictEqual(await bud(4),3e6);
      assert.strictEqual(await bud(5),5e6);
      assert.strictEqual(await bud(6),0);
      const j=await P.applyEuropaJ1(pool,{cname:id=>namesJ[id]});
      assert.strictEqual(j.ok,1);
      assert.strictEqual(j.flipped,4);
      assert.strictEqual(j.total,4e6);
      assert.strictEqual(await bud(1),8e6); // +2
      assert.strictEqual(await bud(2),3e6);
      assert.strictEqual(await bud(3),2e6);
      assert.strictEqual(await bud(4),4e6); // +1
      assert.strictEqual(await bud(5),6e6); // +1
      assert.strictEqual(await bud(6),0);
      assert.strictEqual((await pool.query('SELECT prize_ver FROM matches WHERE id=$1',[liga.id])).rows[0].prize_ver,1);
      assert.strictEqual((await pool.query('SELECT prize_ver FROM matches WHERE id=$1',[j2.id])).rows[0].prize_ver,1);
      assert.strictEqual((await pool.query('SELECT prize_ver FROM matches WHERE id=$1',[uWin.id])).rows[0].prize_ver,2);
      const led=(await pool.query("SELECT club_id,kind,text,amount FROM club_ledger WHERE kind='prize_adjust' ORDER BY club_id")).rows;
      assert.strictEqual(led.length,3);
      assert.ok(led.every(x=>x.kind==='prize_adjust'));
      assert.deepStrictEqual(led.map(x=>[x.club_id,x.text,+x.amount]),[
        [1,'Ajuste prêmio Champions League (regra nova) vs Spurs',2e6],
        [4,'Ajuste prêmio Europa League (regra nova) vs Everton',1e6],
        [5,'Ajuste prêmio Europa League (regra nova) vs Rayo Vallecano',1e6]
      ]);
      const ev=(await pool.query('SELECT text FROM room_events ORDER BY id DESC LIMIT 1')).rows[0].text;
      assert.ok(/Ajuste da regra nova/.test(ev)&&/€ 4 mi/.test(ev));
      // idempotente: segunda chamada e settleRoom não mexem em nada
      const snap=await budgets(),nl=await nLedger();
      const j2nd=await P.applyEuropaJ1(pool,{cname:id=>namesJ[id]});
      assert.strictEqual(j2nd.already,1);
      const r0=await P.settleRoom(pool,room,{cname:id=>namesJ[id]});
      assert.strictEqual(r0.changed,0);
      assert.strictEqual(await budgets(),snap);
      assert.strictEqual(await nLedger(),nl);
      // liga continua pagando pela regra antiga se o placar for corrigido
      await pool.query('UPDATE matches SET hg=1,ag=1 WHERE id=$1',[liga.id]);
      await P.settleRoom(pool,room,{cname:id=>namesJ[id]});
      assert.strictEqual(await bud(1),8e6-1e6); // 3→2 na regra antiga
      assert.strictEqual(await bud(6),2e6);
    }

    // 7) migração única: congela pagos como versão 1 e marca confrontos já jogados sem bônus; roda uma só vez
    await pool.query("DELETE FROM club_ledger");await pool.query('DELETE FROM matches');await pool.query("DELETE FROM lib_migrations");
    await ins(ucl,1,2,2,0,{paid:true,ph:3e6});
    await ins(cup,1,2,1,0,{played:true,stage:'r16',leg:2,tie:1,winner:1,paid:true,ph:3e6});
    const mg=await P.runPostgres(pool);
    assert.strictEqual(mg.frozen,2);assert.strictEqual(mg.adv,2);
    assert.strictEqual((await pool.query('SELECT count(*)::int n FROM matches WHERE prize_ver=1 AND adv_done')).rows[0].n,2);
    assert.strictEqual((await P.runPostgres(pool)).already,1);
    const preB=await budgets();
    assert.strictEqual((await settle()).changed,0);
    assert.strictEqual((await P.settleCupAdvances(pool,room)).changed,0);
    assert.strictEqual(await budgets(),preB);

    console.log('match-prizes pg ok');
  }finally{
    await close();
  }
})().catch(e=>{console.error(e);process.exit(1);});
