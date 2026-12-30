// Supercopas nacionais (jornada 66) e Recopa Europeia (jornada 67). E2E local.
const assert=require('assert');
const {spawn,execSync}=require('child_process');
const {Pool}=require('pg');
const path=require('path');
const A=require('../agenda'),C=require('../comps'),MP=require('../match-prizes'),E=require('../europa');
const fs=require('fs');

const PORT=3051;
const DB='europa_supercopa_test';
const DBURL=`postgres://box@127.0.0.1:55432/${DB}`;
const BASE=`http://127.0.0.1:${PORT}`;
const root=path.join(__dirname,'..');
const PSQL='/usr/lib/postgresql/17/bin/psql';
const brt=(k,ag)=>new Date(Date.parse(A.slotAt(k,ag))-3*3600e3).toISOString().slice(0,16).replace('T',' ');

(async()=>{
  // ---- calendário: 67 jornadas, horários exatos da sala atual e jornadas 1–63 inalteradas ----
  assert.strictEqual(C.TOTAL_MD,67);
  assert.strictEqual(C.PLAN[63].matchday,64);assert.strictEqual(C.PLAN[63].kind,'league');assert.strictEqual(C.PLAN[63].rounds.pl,38);
  assert.strictEqual(C.PLAN[64].kind,'europe_ko');assert.strictEqual(C.PLAN[64].stage,'final');
  assert.strictEqual(C.PLAN[65].kind,'supercup');assert.strictEqual(C.PLAN[66].kind,'recopa');
  const ag=JSON.parse(fs.readFileSync(path.join(root,'config/agenda.json'),'utf8'));
  const head=execSync('git show HEAD:config/agenda.json',{cwd:root}).toString();
  assert.strictEqual(head,fs.readFileSync(path.join(root,'config/agenda.json'),'utf8'),'agenda.json não muda');
  assert.strictEqual(brt(64,ag),'2026-12-30 12:00');assert.strictEqual(brt(65,ag),'2026-12-30 16:00');
  assert.strictEqual(brt(66,ag),'2026-12-30 19:00');assert.strictEqual(brt(67,ag),'2026-12-31 12:00');
  for(let k=2;k<=67;k++)assert.ok(Date.parse(A.slotAt(k,ag))>Date.parse(A.slotAt(k-1,ag)),'ordem '+k);
  // agenda antiga sem total_matchdays: final_at continua valendo para a última
  const b=A.build('2027-07-01');assert.strictEqual(b.total_matchdays,67);
  assert.strictEqual(new Date(b.final_at).toISOString(),A.slotAt(67,b),'próxima temporada: final_at = jornada 67');
  for(let k=2;k<=67;k++)assert.ok(Date.parse(A.slotAt(k,b))>Date.parse(A.slotAt(k-1,b)),'ordem próxima '+k);
  // ---- prêmios: só o normal por jogo (vitória € 3 mi, empate € 2 mi) ----
  for(const kind of ['supercup','recopa']){
    assert.deepStrictEqual(MP.dueOf({played:true,hg:2,ag:1,kind}),{home:3e6,away:0});
    assert.deepStrictEqual(MP.dueOf({played:true,hg:1,ag:2,kind}),{home:0,away:3e6});
    assert.deepStrictEqual(MP.dueOf({played:true,hg:1,ag:1,kind}),{home:2e6,away:2e6});
  }
  assert.deepStrictEqual(MP.dueOf({played:true,hg:2,ag:1,kind:'league'}),{home:3e6,away:0});
  assert.deepStrictEqual(MP.dueOf({played:true,hg:2,ag:1,kind:'cup'}),{home:3.5e6,away:0});
  assert.deepStrictEqual(MP.dueOf({played:true,hg:2,ag:1,kind:'ucl'}),{home:5e6,away:0});
  assert.deepStrictEqual(MP.dueOf({played:true,hg:2,ag:1,kind:'el'}),{home:4e6,away:0});
  assert.deepStrictEqual(MP.dueOf({played:true,hg:1,ag:1,kind:'ucl'}),{home:2e6,away:2e6});
  console.log('ok: calendário 67 jornadas e prêmios por jogo');
  // jogo único: empate no tempo normal é decidido nos pênaltis (mesmo decideTie da final europeia)
  {let k=0;const rr=()=>((k++*7)%10)/10;const t=E.decideTie([{home:1,away:2,hg:1,ag:1}],{home:1,away:2,hg:1,ag:1},rr);assert.ok(t.pens&&(t.winner===1||t.winner===2),'empate decide nos pênaltis');
   const w=E.decideTie([{home:1,away:2,hg:2,ag:1}],{home:1,away:2,hg:2,ag:1});assert.strictEqual(w.winner,1);assert.strictEqual(w.pens,null);
   // empate paga € 2 mi aos dois mesmo indo aos pênaltis
   const plan=MP.planRoom([{id:1,home:1,away:2,hg:1,ag:1,played:true,kind:'recopa',prize_home:0,prize_away:0}],null);
   assert.deepStrictEqual(plan.entries.map(e=>e.amount),[2e6,2e6]);}

  try{execSync(`/usr/lib/postgresql/17/bin/psql -h 127.0.0.1 -p 55432 -U box -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='${DB}' AND pid<>pg_backend_pid()"`,{stdio:'ignore'});}catch(e){}
  execSync(`/usr/lib/postgresql/17/bin/dropdb -h 127.0.0.1 -p 55432 -U box --if-exists ${DB}`);
  execSync(`/usr/lib/postgresql/17/bin/createdb -h 127.0.0.1 -p 55432 -U box ${DB}`);
  const env={...process.env,PORT:String(PORT),DATABASE_URL:DBURL,PGSSL:'0',NODE_ENV:'test'};delete env.PGSCHEMA;
  let child,out='';
  const start=async()=>{out='';child=spawn('node',[path.join(root,'server.js')],{cwd:root,env,stdio:['ignore','pipe','pipe']});
    child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>out+=d);
    await new Promise((ok,ko)=>{const t=setTimeout(()=>ko(new Error('timeout boot\n'+out)),30000);const tick=()=>{if(/Postgres OK/.test(out)&&/BOOT rotas OK/.test(out)){clearTimeout(t);ok()}else setTimeout(tick,100)};tick();});};
  const stop=async()=>{if(!child)return;child.kill();await new Promise(r=>child.on('exit',r));};
  await start();
  const pool=new Pool({connectionString:DBURL});
  let tok='';
  const call=async(method,url,body)=>{const h={'content-type':'application/json'};if(tok)h.cookie='mc_token='+tok;
    const r=await fetch(BASE+url,{method,headers:h,body:body!=null?JSON.stringify(body):undefined});const t=await r.text();let j;try{j=JSON.parse(t)}catch{j={raw:t}};
    const m=String(r.headers.getSetCookie?.()||'').match(/mc_token=([a-f0-9]+)/);if(m)tok=m[1];
    if(r.status>=400)throw new Error(`${method} ${url} -> ${r.status} ${t}`);return j;};
  const Q=async(s,p)=>(await pool.query(s,p)).rows;
  const md=async()=>+(await Q('SELECT current_matchday FROM rooms WHERE code=$1',['LIGA']))[0].current_matchday;
  const adv=async to=>{while(await md()<to)await call('POST','/api/rooms/LIGA/advance');};
  const extra=async()=>Q("SELECT c.id,c.kind,c.league_key,c.name,c.champion,m.id mid,m.home,m.away,m.played,m.hg,m.ag,m.winner,m.pens,m.neutral FROM competitions c LEFT JOIN matches m ON m.comp_id=c.id WHERE c.kind IN ('supercup','recopa') ORDER BY c.id,m.id");
  try{
    await call('POST','/api/auth/register',{nick:'Robshow',pin:'1234'});
    await call('GET','/api/liga');
    const rooms=await call('GET','/api/rooms/LIGA');
    const ov=await call('GET','/api/rooms/LIGA/zc/overview');
    const inter=ov.clubs.find(c=>c.name==='Inter');
    await call('POST','/api/rooms/LIGA/zc/admin/assign',{user_id:rooms.me,club_id:inter.id});
    await call('POST','/api/rooms/LIGA/zc/admin/season/agenda',{start:'2027-07-01',auto:false});
    await call('POST','/api/rooms/LIGA/zc/admin/auction/state',{action:'open_market'});
    await call('POST','/api/rooms/LIGA/season/start',{confirm:true});
    let ex=await extra();
    assert.deepStrictEqual(ex.map(x=>x.name).sort(),['Recopa Europeia','Supercopa da Espanha','Supercopa da Inglaterra','Supercopa da Itália'].sort(),'startSeason cria as 4 competições');
    assert.ok(ex.every(x=>x.mid==null),'sem jogos antes da hora');

    // calendário do clube antes dos campeões: 4 cards "A definir"
    let cal=await call('GET','/api/rooms/LIGA/zc/calendar?club_id='+inter.id);
    let ph=cal.games.filter(g=>g.comp_kind==='supercup'||g.comp_kind==='recopa');
    assert.strictEqual(ph.length,4);assert.ok(ph.every(g=>g.placeholder&&g.at));
    assert.strictEqual(ph.filter(g=>g.matchday===66).length,3);assert.strictEqual(ph.filter(g=>g.matchday===67).length,1);

    await adv(63);
    ex=await extra();assert.ok(ex.every(x=>x.mid==null),'antes da rodada 38 nenhum confronto de Supercopa/Recopa');


    const lg=async key=>{const [lc]=await Q("SELECT * FROM competitions WHERE kind='league' AND league_key=$1",[key]);
      const ms=await Q("SELECT * FROM matches WHERE comp_id=$1 AND stage='league'",[lc.id]);
      const ids=[...new Set(ms.flatMap(m=>[m.home,m.away]))];
      const pen=new Map((await Q('SELECT club_id,penalty_pts FROM room_clubs WHERE penalty_pts<>0')).map(x=>[x.club_id,x.penalty_pts]));
      return {lc,tb:E.standings(ms,ids,id=>String(id),pen)};};
    // (após a rodada 38 o campeão da liga é o líder; forçamos as 3 copas a terem o líder atual como campeão e depois corrigimos abaixo)

    await adv(64);
    ex=await extra();
    const sc=ex.filter(x=>x.kind==='supercup');
    assert.strictEqual(sc.length,3,'3 Supercopas geradas logo após a rodada 38');
    assert.ok(sc.every(x=>x.mid&&!x.played&&x.neutral===true),'Supercopas geradas, não disputadas, campo neutro');
    assert.ok(ex.filter(x=>x.kind==='recopa').every(x=>x.mid==null),'Recopa ainda não gerada antes das finais europeias');
    for(const key of ['pl','ll','sa']){
      const {lc,tb}=await lg(key);
      const [cup]=await Q("SELECT champion FROM competitions WHERE kind='cup' AND league_key=$1",[key]);
      const m=sc.find(x=>x.league_key===key);
      const champ=lc.champion||tb[0].club_id;
      const opp=cup.champion===champ?tb.find(t=>t.club_id!==champ).club_id:cup.champion;
      assert.strictEqual(m.home,champ,'campeão da liga '+key);
      assert.strictEqual(m.away,opp,'adversário '+key);
    }
    cal=await call('GET','/api/rooms/LIGA/zc/calendar?club_id='+inter.id);
    ph=cal.games.filter(g=>g.comp_kind==='supercup');
    assert.strictEqual(ph.length,3);assert.ok(ph.every(g=>!g.placeholder&&g.home&&g.away&&g.home_name&&g.matchday===66),'calendário mostra os confrontos das Supercopas');
    const ids1=(await Q('SELECT id FROM matches ORDER BY id')).map(r=>r.id).join(',');

    await adv(65);
    ex=await extra();
    const rc=ex.filter(x=>x.kind==='recopa');
    assert.strictEqual(rc.length,1);assert.ok(rc[0].mid&&!rc[0].played&&rc[0].neutral===true,'Recopa gerada logo após as finais europeias, não disputada');
    const [ucl]=await Q("SELECT champion FROM competitions WHERE kind='ucl'");const [el]=await Q("SELECT champion FROM competitions WHERE kind='el'");
    assert.strictEqual(rc[0].home,ucl.champion);assert.strictEqual(rc[0].away,el.champion);
    assert.ok(ex.filter(x=>x.kind==='supercup').every(x=>!x.played),'Supercopas não jogadas na jornada 65');
    let st=await call('GET','/api/rooms/LIGA/season');assert.strictEqual(st.status,'season','temporada não fecha na 65');

    // ---- caso "mesmo clube vence liga e copa": apaga os confrontos gerados, iguala o campeão da copa ao da liga e gera de novo ----
    {
      const before={};
      for(const key of ['pl','ll','sa']){const {lc,tb}=await lg(key);before[key]={champ:lc.champion||tb[0].club_id,vice:tb.find(t=>t.club_id!==(lc.champion||tb[0].club_id)).club_id,cup:(await Q("SELECT champion FROM competitions WHERE kind='cup' AND league_key=$1",[key]))[0].champion};}
      await pool.query("DELETE FROM matches WHERE comp_id IN (SELECT id FROM competitions WHERE kind='supercup')");
      for(const key of ['pl','ll','sa'])await pool.query("UPDATE competitions SET champion=$1 WHERE kind='cup' AND league_key=$2",[before[key].champ,key]);
      await stop();await start();await new Promise(r=>setTimeout(r,17000));
      const ex2=(await extra()).filter(x=>x.kind==='supercup');
      assert.strictEqual(ex2.length,3,'boot gera de novo as 3 Supercopas');
      for(const key of ['pl','ll','sa']){const m=ex2.find(x=>x.league_key===key);assert.strictEqual(m.home,before[key].champ);assert.strictEqual(m.away,before[key].vice,'mesmo campeão de liga e copa ('+key+'): enfrenta o vice da liga');assert.ok(!m.played);}
      // volta ao cenário real e regenera
      await pool.query("DELETE FROM matches WHERE comp_id IN (SELECT id FROM competitions WHERE kind='supercup')");
      for(const key of ['pl','ll','sa'])await pool.query("UPDATE competitions SET champion=$1 WHERE kind='cup' AND league_key=$2",[before[key].cup,key]);
      await stop();await start();await new Promise(r=>setTimeout(r,17000));
      const ex3=(await extra()).filter(x=>x.kind==='supercup');
      assert.strictEqual(ex3.length,3);
      for(const key of ['pl','ll','sa']){const m=ex3.find(x=>x.league_key===key);const o=sc.find(x=>x.league_key===key);assert.strictEqual(m.home,o.home);assert.strictEqual(m.away,o.away);}
      console.log('ok: mesmo campeão de liga e copa enfrenta o vice da liga');
    }

    // ---- idempotência no boot: reinicia duas vezes, nada duplica ----
    const cntAll=async()=>(await Q("SELECT (SELECT count(*) FROM competitions)::int c,(SELECT count(*) FROM matches)::int m"))[0];
    const c0=await cntAll();
    for(let i=0;i<2;i++){await stop();await start();await new Promise(r=>setTimeout(r,17000));}
    const c1=await cntAll();assert.deepStrictEqual(c1,c0,'boot duas vezes não duplica competições nem jogos');
    assert.strictEqual(await md(),65);

    // ---- jornadas 66 e 67: jogo único, pênaltis no empate, campeão gravado, prêmio normal ----
    const budget=async()=>new Map((await Q('SELECT club_id,budget FROM room_clubs')).map(x=>[x.club_id,+x.budget]));
    const ledgerOf=async ids=>Q("SELECT club_id,amount,kind,text FROM club_ledger WHERE match_id=ANY($1::int[]) ORDER BY id",[ids]);
    const b0=await budget();
    await adv(66);
    ex=await extra();
    const s66=ex.filter(x=>x.kind==='supercup');
    assert.ok(s66.every(x=>x.played&&x.winner),'Supercopas disputadas com vencedor');
    for(const x of s66){assert.strictEqual(x.champion,x.winner,'campeão da '+x.name);if(x.hg===x.ag)assert.ok(x.pens,'empate vai aos pênaltis');else assert.strictEqual(x.winner,x.hg>x.ag?x.home:x.away);}
    st=await call('GET','/api/rooms/LIGA/season');assert.strictEqual(st.status,'season','temporada não fecha na 66');
    const led66=await ledgerOf(s66.map(x=>x.mid));
    for(const x of s66)for(const side of ['home','away']){const won=x.hg===x.ag?null:(x[side==='home'?'hg':'ag']>x[side==='home'?'ag':'hg']);const exp=x.hg===x.ag?2e6:(won?3e6:0);
      const got=led66.filter(l=>l.club_id===x[side]).reduce((s,l)=>s+ +l.amount,0);assert.strictEqual(got,exp,`prêmio Supercopa ${x.name} ${side}`);}
    assert.ok(led66.every(l=>!/t.tulo|classifica/i.test(l.text)),'sem bônus de título');
    const b1=await budget();
    for(const [cid,v] of b1){const paid=led66.filter(l=>l.club_id===cid).reduce((s,l)=>s+ +l.amount,0);assert.strictEqual(v-(b0.get(cid)||0),paid,'caixa só muda pelo prêmio por jogo, clube '+cid);}

    await adv(67);
    ex=await extra();
    const r67=ex.find(x=>x.kind==='recopa');
    assert.ok(r67.played&&r67.winner);assert.strictEqual(r67.champion,r67.winner,'campeão da Recopa');
    if(r67.hg===r67.ag)assert.ok(r67.pens);
    const led67=await ledgerOf([r67.mid]);
    for(const side of ['home','away']){const exp=r67.hg===r67.ag?2e6:((r67[side==='home'?'hg':'ag']>r67[side==='home'?'ag':'hg'])?3e6:0);
      assert.strictEqual(led67.filter(l=>l.club_id===r67[side]).reduce((s,l)=>s+ +l.amount,0),exp,'prêmio Recopa '+side);}
    st=await call('GET','/api/rooms/LIGA/season');
    assert.strictEqual(st.status,'finished','temporada fecha na jornada 67');
    assert.strictEqual(st.current_matchday,67);
    assert.ok(st.competitions.filter(c=>c.kind==='supercup'||c.kind==='recopa').every(c=>c.champion),'campeões das 4 competições no histórico');
    // nenhum outro lançamento de prêmio de título para supercopa/recopa
    const other=await Q("SELECT * FROM club_ledger WHERE (text ILIKE '%supercopa%' OR text ILIKE '%recopa%') AND match_id IS NULL");
    assert.strictEqual(other.length,0);
    console.log('ok: Supercopas e Recopa (geração antecipada, vice da liga, jogo único, pênaltis, prêmio normal, idempotência, fim na 67)');
    console.log('resultados:',ex.map(x=>`${x.name}: ${x.hg}x${x.ag}${x.pens?' pên '+x.pens:''}`).join(' | '));
    await pool.end();await stop();process.exit(0);
  }catch(e){console.error('FAIL',e);console.error(out.slice(-3000));try{await pool.end()}catch(x){}await stop();process.exit(1);}
})();
