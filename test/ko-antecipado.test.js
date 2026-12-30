// Mata-mata antecipado: a próxima fase é gravada (não disputada) assim que a anterior termina. E2E local.
const assert=require('assert');
const E=require('../europa');
const {spawn,execSync}=require('child_process');
const {Pool}=require('pg');
const path=require('path');

const PORT=process.env.KO_E2E_PORT||3047;
const DB='europa_ko_test';
const DBURL=`postgres://box@127.0.0.1:55432/${DB}`;
const BASE=`http://127.0.0.1:${PORT}`;
const root=path.join(__dirname,'..');
const psql=sql=>execSync(`/usr/lib/postgresql/17/bin/psql -h 127.0.0.1 -p 55432 -U box -d ${DB} -At -c "${sql.replace(/"/g,'\\"')}"`).toString().trim();

(async()=>{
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
  const ko=async()=>(await pool.query("SELECT c.kind,c.league_key,m.stage,m.leg,count(*)::int n,count(*) FILTER (WHERE m.played)::int played,count(*) FILTER (WHERE m.winner IS NOT NULL)::int winners FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE m.stage<>'league' GROUP BY 1,2,3,4 ORDER BY 1,2,3,4")).rows;
  const ids=async()=>(await pool.query("SELECT m.id FROM matches m WHERE m.stage<>'league' ORDER BY m.id")).rows.map(r=>r.id).join(',');
  const md=async()=>+(await pool.query('SELECT current_matchday FROM rooms WHERE code=$1',['LIGA'])).rows[0].current_matchday;
  const adv=async to=>{while(await md()<to)await call('POST','/api/rooms/LIGA/advance');};
  const cnt=(rows,kind,stage,leg)=>rows.filter(r=>r.kind===kind&&r.stage===stage&&(leg==null||r.leg===leg)).reduce((s,r)=>s+r.n,0);
  const playedKo=async()=>+(await pool.query("SELECT count(*) FROM matches WHERE stage<>'league' AND played")).rows[0].count;
  try{
    const reg=await call('POST','/api/auth/register',{nick:'Robshow',pin:'1234'});assert.ok(reg.token||tok);
    await call('GET','/api/liga');
    const rooms=await call('GET','/api/rooms/LIGA');
    const ov=await call('GET','/api/rooms/LIGA/zc/overview');
    await call('POST','/api/rooms/LIGA/zc/admin/assign',{user_id:rooms.me,club_id:ov.clubs.find(c=>c.name==='Inter').id});
    await call('POST','/api/rooms/LIGA/zc/admin/season/agenda',{start:'2027-07-01',auto:false});
    await call('POST','/api/rooms/LIGA/zc/admin/auction/state',{action:'open_market'});
    await call('POST','/api/rooms/LIGA/season/start',{confirm:true});

    // até a volta da preliminar das copas (md 27): oitavas das copas já devem existir, sem serem disputadas
    await adv(26);
    let rows=await ko();
    assert.strictEqual(cnt(rows,'cup','r16'),0,'antes da volta da preliminar as oitavas da copa não existem');
    await adv(27);
    rows=await ko();
    assert.strictEqual(cnt(rows,'cup','r16'),48,'oitavas das 3 copas geradas logo após a volta da preliminar (3 x 8 x ida/volta)');
    assert.strictEqual(rows.filter(r=>r.kind==='cup'&&r.stage==='r16').reduce((s,r)=>s+r.played,0),0,'oitavas da copa ainda não disputadas');

    // a repescagem europeia só pode nascer depois da fase de liga inteira, pela classificação final
    {
      const C=require('../comps');
      for(const kind of ['ucl','el']){
        const lp=(await pool.query("SELECT m.* FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE c.kind=$1 AND m.stage='league'",[kind])).rows;
        const ids=[...new Set(lp.flatMap(m=>[m.home,m.away]))];
        // mesmo desempate por nome do clube usado pelo servidor (season.js); só os ids mudar a ordem em empates
        const Database=require('better-sqlite3');const uni=new Database(path.join(root,'data/game.db'),{readonly:true,fileMustExist:true});
        const names=new Map(uni.prepare('SELECT id,name FROM clubs').all().map(c=>[c.id,c.name]));uni.close();
        const ranked=E.standings(lp,ids,id=>names.get(id)).map(t=>t.club_id);
        const exp=C.europePlayoffPairs(ranked);
        const po=(await pool.query("SELECT m.* FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE c.kind=$1 AND m.stage='playoff' AND m.leg=1 ORDER BY m.tie",[kind])).rows;
        const legs=C.twoLegs(exp,0,true).ida;
        assert.ok(po.length===8&&legs.every((g,i)=>po[i]&&((po[i].home===g.home&&po[i].away===g.away))),kind+' repescagem pela classificação final da fase de liga');
        const top=ranked.slice(0,8);
        assert.ok(po.every(m=>!top.includes(m.home)&&!top.includes(m.away)),kind+' top 8 fora da repescagem');
      }
    }
    // até a volta da repescagem europeia (md 32) + md 33: oitavas europeias geradas
    await adv(31);
    rows=await ko();
    assert.strictEqual(cnt(rows,'ucl','r16')+cnt(rows,'el','r16'),0,'antes da volta da repescagem as oitavas europeias não existem');
    await adv(32);
    rows=await ko();
    assert.strictEqual(cnt(rows,'ucl','r16'),16,'oitavas da Champions geradas logo após a volta da repescagem');
    assert.strictEqual(cnt(rows,'el','r16'),16,'oitavas da Europa League geradas logo após a volta da repescagem');
    assert.strictEqual(rows.filter(r=>r.stage==='r16').reduce((s,r)=>s+r.played,0),0,'nenhuma oitava disputada antes da hora');
    {
      const r16=(await pool.query("SELECT c.kind,m.leg,m.home,m.away FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE m.stage='r16'")).rows;
      assert.ok(r16.every(m=>m.home!==m.away),'nenhum time joga contra si mesmo');
      for(const kind of new Set(r16.map(m=>m.kind)))for(const leg of [1,2]){const t=r16.filter(m=>m.kind===kind&&m.leg===leg).flatMap(m=>[m.home,m.away]);assert.strictEqual(new Set(t).size,t.length,kind+' sem time repetido nas oitavas');}
    }
    await adv(33);
    const before=await ids();const playedBefore=await playedKo();
    const money=async()=>(await pool.query('SELECT club_id,budget FROM room_clubs ORDER BY club_id')).rows.map(r=>r.club_id+':'+r.budget).join(',');
    const moneyBefore=await money();

    // idempotência: reiniciar o servidor (geração ao subir) não duplica nem altera nada
    await stop();await start();await new Promise(r=>setTimeout(r,10000));
    assert.strictEqual(await ids(),before,'reinício não duplica confrontos');
    assert.strictEqual(await playedKo(),playedBefore,'reinício não simula jogos');
    assert.strictEqual(await money(),moneyBefore,'reinício não mexe no caixa');
    assert.strictEqual(await md(),33);

    // calendário e chaveamento mostram os confrontos reais
    const ch=await call('GET','/api/rooms/LIGA/zc/chave/ucl');
    assert.strictEqual(ch.matches.filter(m=>m.stage==='r16').length,16,'chaveamento da Champions com as oitavas');
    const koRows=(await pool.query("SELECT c.kind,m.stage,m.home,m.away FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE m.stage='r16'")).rows;
    const clubsR16=[...new Set(koRows.flatMap(r=>[r.home,r.away]))];
    let checked=0;
    for(const club of clubsR16){
      const cal=await call('GET','/api/rooms/LIGA/zc/calendar?club_id='+club);
      for(const r of koRows.filter(r=>r.home===club||r.away===club)){
        const g=(cal.games||[]).filter(g=>g.stage==='r16'&&g.comp_kind===r.kind);
        assert.ok(g.length===2&&g.every(x=>!x.placeholder&&x.opp_name&&x.id),'calendário do clube '+club+' mostra o adversário das oitavas de '+r.kind+' (sem "A definir")');
        checked++;
      }
    }
    console.log('  calendário conferido para',checked,'participações nas oitavas');
    // disputar as oitavas europeias (md 35 e 37): quartas geradas logo após a volta, sem duplicar
    await adv(37);
    rows=await ko();
    assert.strictEqual(cnt(rows,'ucl','r16')+cnt(rows,'el','r16'),32,'oitavas europeias sem duplicatas depois de disputadas');
    assert.strictEqual(cnt(rows,'ucl','qf'),8,'quartas da Champions geradas após a volta das oitavas');
    assert.strictEqual(cnt(rows,'el','qf'),8,'quartas da Europa League geradas após a volta das oitavas');
    assert.strictEqual(rows.filter(r=>r.stage==='qf').reduce((s,r)=>s+r.played,0),0,'quartas ainda não disputadas');
    const r16ids=(await pool.query("SELECT m.id FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE m.stage='r16' AND c.kind IN ('ucl','el') ORDER BY m.id")).rows.map(r=>r.id);
    assert.ok(r16ids.every(id=>before.split(',').includes(String(id))),'os jogos das oitavas disputados são os mesmos gerados antes');

    // oitavas das copas (md 39 e 41): quartas das copas geradas
    await adv(41);
    rows=await ko();
    assert.strictEqual(cnt(rows,'cup','r16'),48,'oitavas das copas sem duplicatas');
    assert.strictEqual(cnt(rows,'cup','qf'),24,'quartas das 3 copas geradas após a volta das oitavas');

    // quartas europeias (45) -> semi; quartas copas (49) -> semi; semi europeia (53) -> final jogo único; semi copas (57) -> final ida e volta
    await adv(45);rows=await ko();
    assert.strictEqual(cnt(rows,'ucl','sf')+cnt(rows,'el','sf'),8,'semis europeias geradas após a volta das quartas');
    await adv(49);rows=await ko();
    assert.strictEqual(cnt(rows,'cup','sf'),12,'semis das copas geradas após a volta das quartas');
    await adv(53);rows=await ko();
    assert.strictEqual(cnt(rows,'ucl','final')+cnt(rows,'el','final'),2,'finais europeias geradas após a volta das semis');
    assert.ok(rows.filter(r=>r.stage==='final'&&r.kind!=='cup').every(r=>r.leg===1&&r.n===1),'final europeia em jogo único');
    await adv(57);rows=await ko();
    assert.strictEqual(cnt(rows,'cup','final'),6,'finais das copas geradas após a volta das semis (ida e volta)');
    assert.strictEqual(rows.filter(r=>r.stage==='final').reduce((s,r)=>s+r.played,0),0,'finais ainda não disputadas');

    await adv(67);
    const st=await call('GET','/api/rooms/LIGA/season');
    assert.strictEqual(st.status,'finished');
    assert.ok(st.competitions.filter(c=>c.kind!=='league').every(c=>c.champion),'todas as copas e competições europeias com campeão');
    rows=await ko();
    assert.strictEqual(cnt(rows,'cup','r16'),48);assert.strictEqual(cnt(rows,'ucl','r16'),16);assert.strictEqual(cnt(rows,'el','qf'),8);
    console.log('ok: mata-mata antecipado (oitavas europeias e das copas, quartas, semis e finais), sem simular antes da hora, idempotente');
    await pool.end();await stop();process.exit(0);
  }catch(e){console.error('FAIL',e);console.error(out.slice(-3000));try{await pool.end()}catch(x){}await stop();process.exit(1);}
})();
