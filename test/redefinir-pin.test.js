// Redefinir PIN pelo admin (Central da liga). E2E local: Postgres em 127.0.0.1:55432, servidor descartável.
const assert=require('assert');
const {spawn,execSync}=require('child_process');
const {Pool}=require('pg');
const path=require('path');

const PORT=process.env.PIN_E2E_PORT||3049;
const DB='europa_pin_test';
const DBURL=`postgres://box@127.0.0.1:55432/${DB}`;
const BASE=`http://127.0.0.1:${PORT}`;
const root=path.join(__dirname,'..');

(async()=>{
  try{execSync(`/usr/lib/postgresql/17/bin/psql -h 127.0.0.1 -p 55432 -U box -d postgres -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='${DB}' AND pid<>pg_backend_pid()"`,{stdio:'ignore'});}catch(e){}
  execSync(`/usr/lib/postgresql/17/bin/dropdb -h 127.0.0.1 -p 55432 -U box --if-exists ${DB}`);
  execSync(`/usr/lib/postgresql/17/bin/createdb -h 127.0.0.1 -p 55432 -U box ${DB}`);
  const env={...process.env,PORT:String(PORT),DATABASE_URL:DBURL,PGSSL:'0',NODE_ENV:'test'};delete env.PGSCHEMA;
  const child=spawn('node',[path.join(root,'server.js')],{cwd:root,env,stdio:['ignore','pipe','pipe']});
  let out='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>out+=d);
  await new Promise((ok,ko)=>{const t=setTimeout(()=>ko(new Error('timeout boot\n'+out)),30000);const tick=()=>{if(/Postgres OK/.test(out)&&/BOOT rotas OK/.test(out)){clearTimeout(t);ok()}else setTimeout(tick,100)};tick();});
  const pool=new Pool({connectionString:DBURL});
  const call=async(method,url,body,tok)=>{const h={'content-type':'application/json'};if(tok)h.authorization='Bearer '+tok;
    const r=await fetch(BASE+url,{method,headers:h,body:body!=null?JSON.stringify(body):undefined});const t=await r.text();let j;try{j=JSON.parse(t)}catch{j={raw:t}};return {st:r.status,j,txt:t};};
  const login=async(nick,pin)=>{const r=await call('POST','/api/auth/login',{nick,pin});return r;};
  const PIN='/api/rooms/LIGA/zc/admin/pin';
  const noLeak=(r,...pins)=>{for(const p of pins)assert.ok(!r.txt.includes(p),'resposta não pode conter o PIN');};
  try{
    const adm=await call('POST','/api/auth/register',{nick:'Robshow',pin:'adm1'});assert.ok(adm.j.token);
    await call('GET','/api/liga',null,adm.j.token);
    const TA=adm.j.token;
    const ov=await call('GET','/api/rooms/LIGA/zc/overview',null,TA);
    const club=ov.j.clubs.find(c=>c.name==='Celta')||ov.j.clubs[5];
    // técnico com clube
    const g=await call('POST','/api/auth/register',{nick:'Gabs0_077',pin:'0000'});const TG=g.j.token;
    await call('GET','/api/liga',null,TG);
    const gid=(await pool.query("SELECT id FROM users WHERE nick='Gabs0_077'")).rows[0].id;
    const rooms=await call('GET','/api/rooms/LIGA',null,TA);
    await call('POST','/api/rooms/LIGA/zc/admin/assign',{user_id:gid,club_id:club.id},TA);
    // conta sem clube
    const s=await call('POST','/api/auth/register',{nick:'SemClube',pin:'aaaa'});const TS=s.j.token;
    await call('GET','/api/liga',null,s.j.token);
    const sid=(await pool.query("SELECT id FROM users WHERE nick='SemClube'")).rows[0].id;
    // outro admin (Duque)
    const d=await call('POST','/api/auth/register',{nick:'Duque',pin:'duq1'});const TD=d.j.token;
    await call('GET','/api/liga',null,TD);
    const did=(await pool.query("SELECT id FROM users WHERE nick='Duque'")).rows[0].id;
    const aid=(await pool.query("SELECT id FROM users WHERE nick='Robshow'")).rows[0].id;

    const snap=async()=>JSON.stringify((await pool.query('SELECT m.user_id,m.club_id FROM room_managers m ORDER BY m.user_id')).rows)+'|'+JSON.stringify((await pool.query('SELECT club_id,budget,wage_budget FROM room_clubs ORDER BY club_id')).rows)+'|'+JSON.stringify((await pool.query('SELECT room_id,player_id,club_id FROM room_players ORDER BY player_id')).rows);
    const before=await snap();

    // sessão antiga funciona antes
    assert.strictEqual((await call('GET','/api/me',null,TG)).st,200);
    // sem login
    assert.strictEqual((await call('POST',PIN,{user_id:gid,pin:'0258'})).st,401,'sem login: 401');
    // não admin
    const na=await call('POST',PIN,{user_id:sid,pin:'0258'},TG);assert.strictEqual(na.st,403,'não admin: 403');
    // PIN curto
    const sh=await call('POST',PIN,{user_id:gid,pin:'123'},TA);assert.strictEqual(sh.st,400,'PIN curto recusado');
    // PIN como número (perderia zeros) recusado
    assert.strictEqual((await call('POST',PIN,{user_id:gid,pin:2580},TA)).st,400,'PIN precisa ser texto');
    // admin não redefine outro admin
    const oa=await call('POST',PIN,{user_id:did,pin:'zzzz'},TA);assert.strictEqual(oa.st,403,'admin não redefine outro admin');
    assert.strictEqual((await login('Duque','duq1')).st,200,'PIN do outro admin continua');
    // técnico ainda com PIN antigo após tentativas recusadas
    assert.strictEqual((await login('Gabs0_077','0000')).st,200);

    // admin redefine, com zero à esquerda
    const ok=await call('POST',PIN,{user_id:gid,pin:'0258'},TA);assert.strictEqual(ok.st,200,JSON.stringify(ok.j));
    assert.strictEqual(ok.j.nick,'Gabs0_077');noLeak(ok,'0258','0000');
    assert.strictEqual((await login('Gabs0_077','0258')).st,200,'entra com PIN novo');
    assert.strictEqual((await login('Gabs0_077','258')).st,401,'sem o zero não entra');
    assert.strictEqual((await login('Gabs0_077','0000')).st,401,'PIN antigo não entra');
    assert.strictEqual((await call('GET','/api/me',null,TG)).st,401,'sessão antiga cai');
    // conta sem clube
    const ok2=await call('POST',PIN,{user_id:sid,pin:'bc12'},TA);assert.strictEqual(ok2.st,200);
    assert.strictEqual((await login('SemClube','bc12')).st,200);
    assert.strictEqual((await call('GET','/api/me',null,TS)).st,401);
    // Duque (admin) redefine técnico
    assert.strictEqual((await call('POST',PIN,{user_id:gid,pin:'0369'},TD)).st,200,'Duque também pode redefinir técnico');
    assert.strictEqual((await login('Gabs0_077','0369')).st,200);
    // admin redefine o próprio PIN: mantém a sessão atual
    const TA2=(await login('Robshow','adm1')).j.token;
    const self=await call('POST',PIN,{user_id:aid,pin:'adm2'},TA);assert.strictEqual(self.st,200,'admin redefine o próprio PIN');
    assert.strictEqual((await call('GET','/api/me',null,TA)).st,200,'sessão atual do admin continua');
    assert.strictEqual((await call('GET','/api/me',null,TA2)).st,401,'outra sessão do admin cai');
    assert.strictEqual((await login('Robshow','adm2')).st,200);

    assert.strictEqual(await snap(),before,'time e caixa não mudam');
    const ev=(await pool.query("SELECT text FROM room_events")).rows.map(r=>r.text).join('\n');
    for(const p of ['0258','0369','bc12','adm2'])assert.ok(!ev.includes(p),'histórico não pode conter PIN');
    for(const p of ['0258','0369','bc12','adm2'])assert.ok(!out.includes(p),'log do servidor não pode conter PIN');
    // front
    const fs=require('fs');
    assert.ok(fs.readFileSync(path.join(root,'public/zc.js'),'utf8').includes('<h2>Redefinir PIN</h2>'),'tela Redefinir PIN');
    assert.match(fs.readFileSync(path.join(root,'public/sw.js'),'utf8'),/const V='e3-v59'/);
    console.log('ok: redefinir PIN pelo admin (novo entra, antigo não, sessão cai, 403, PIN curto, outro admin bloqueado, time e caixa intactos), cache e3-v59');
    await pool.end();child.kill();process.exit(0);
  }catch(e){console.error('FAIL',e);console.error(out.slice(-3000));try{await pool.end()}catch(x){}child.kill();process.exit(1);}
})();
