// Evolução dos jogadores – Libertadores ZC (regras do Robson, 04/11).
// A cada jogo disputado o jogador acumula uma fração de over (evo_acc); ao passar de 1.0 sobe 1 over.
// Ganho por jogo = faixa da MÉDIA de nota × idade × distância ao potencial × variação (±40%).
// Jovem (≤21) longe do potencial: 6,00–6,35 ~10–11 jogos por +1 · 6,35–6,75 ~7–8 · 6,75–7,25 ~5–6 · 7,25+ ~3–4. Abaixo de 6,00 não evolui.
// Idade: 24–25 leva ~1,25x · 26–27 ~1,5x · 30–31 ~2x; 33+ não evolui.
// Limite: potencial. Só na fase Excelente (média 7,25+) pode chegar a potencial+1, e esse ponto extra leva 3x mais. O campo potencial nunca muda.
// Nunca regride. O campo potencial nunca é alterado.
const VAL=require('./value');
const TIERS=[[7.25,0.29],[6.75,0.18],[6.35,0.135],[6.0,0.095]];
const EXC=7.25,NOEVO_AGE=33,VERSION='evo-0411b';
function base(r){r=+r;if(!(r>=6))return 0;for(const [t,v] of TIERS)if(r>=t)return v;return 0;}
function ageF(a){a=+a||25;return a<=21?1:a<=23?0.9:a<=25?0.8:a<=27?0.667:a<=29?0.57:a<=31?0.5:a<=32?0.45:0;}
const gapF=(g,r)=>g>=1?1:(g===0&&r>=EXC?1/3:0); // até o potencial: normal; ponto extra (potencial+1) só Excelente, 3x mais lento
const noEvo=p=>!!(+p.is_legend)||(+p.age||0)>=NOEVO_AGE;
const maxOv=(p,r)=>(+p.potential||+p.overall)+(r!=null&&r>=EXC?1:0); // teto: potencial; Excelente pode ir a potencial+1
// ganho de um jogo (media = média da temporada incluindo este jogo)
function gain(p,nota,media,rnd=Math.random){const r=media==null?nota:media;const b=base(r);if(!b||noEvo(p))return 0;
 const pot=+p.potential||+p.overall,ov=+p.overall;if(ov>=maxOv(p,r))return 0;
 return b*ageF(p.age)*gapF(pot-ov,r)*(0.6+0.8*rnd());}
// aplica um jogo: devolve {ov,acc}; nunca regride, nunca passa do limite
function step(p,ov,acc,nota,media,rnd){const q={...p,overall:ov};const g=gain(q,nota,media,rnd);if(!g)return {ov,acc};acc+=g;
 while(acc>=1){if(ov+1>maxOv(p,media)){acc=0;break;}ov++;acc-=1;}if(ov>=maxOv(p,media))acc=0;return {ov,acc};}
// Robson 05/11: pontas (PE/PD) tinham nota de evolução injusta antes do ajuste em sim.js (rv 2). As notas exibidas não mudam;
// só para a evolução, jogos antigos (sem rv>=2) de pontas recebem o bônus que a fórmula nova daria (dribles certos e bolas perdidas).
const WINGP=new Set(['PE','PD']);
function evoNota(nota,ps,pos,rv){nota=+nota;if(!WINGP.has(pos)||(+rv||0)>=2||!ps)return nota;let d=(+ps.drs||0)*.07+(+ps.lost||0)*.01;const mn=+ps.min||90;if(mn<45)d*=(.4+mn/75);return Math.min(10,nota+d);}
async function wingMedia(db,compId,pid,pos){if(!WINGP.has(pos)||+pid===95000265)return null;/* Gómez: média ajustada à mão (Robson 05/11) */const rs=(await db.query("SELECT (details->'ratings'->>$2::text)::real n,details->'pstats'->$2::text ps,details->>'rv' rv FROM matches WHERE comp_id=$1 AND played AND details->'ratings' ? $2::text",[compId,String(pid)])).rows;
 if(!rs.length)return null;let t=0;for(const x of rs)t+=evoNota(x.n,x.ps,pos,x.rv);return t/rs.length;}
const U0=()=>require('better-sqlite3')(__dirname+'/data/game.db',{readonly:true});
async function ensureRows(db,room,ids,bq){const have=new Set((await db.query('SELECT player_id FROM room_players WHERE room_id=$1 AND player_id=ANY($2::int[])',[room.id,ids])).rows.map(x=>x.player_id));
 const miss=ids.filter(i=>!have.has(i)).map(i=>[i,bq.get(i)]).filter(x=>x[1]&&x[1].club_id);
 if(miss.length)await db.query('INSERT INTO room_players(room_id,player_id,club_id) SELECT $1,u.p,u.c FROM unnest($2::int[],$3::int[]) u(p,c) ON CONFLICT DO NOTHING',[room.id,miss.map(x=>x[0]),miss.map(x=>x[1].club_id)]);}
// Robson 05/12: a evolução agora é por JOGO (matches.evo_done), não por "rodada atual".
// Antes o gancho recebia comp.id=null e não achava nenhum jogo, então ninguém evoluía. Agora processa TODO jogo disputado
// da sala que ainda não evoluiu (qualquer competição), em ordem, e marca evo_done=true: idempotente (nunca conta o mesmo jogo duas vezes).
const BD=require('./birth');
async function mediasOf(db,room,ids){const rs=(await db.query("SELECT s.player_id,SUM(s.apps)::int apps,SUM(s.rating_sum)::float8 rs FROM player_stats s JOIN competitions c ON c.id=s.comp_id WHERE c.room_id=$1 AND c.season=(SELECT season FROM rooms WHERE id=$1) AND s.player_id=ANY($2::int[]) GROUP BY s.player_id",[room.id,ids])).rows;
 return new Map(rs.map(x=>[x.player_id,x.apps?x.rs/x.apps:null]));}
async function wingMediaRoom(db,room,pid,pos){if(!WINGP.has(pos)||+pid===95000265)return null;
 const rs=(await db.query("SELECT (m.details->'ratings'->>$2::text)::real n,m.details->'pstats'->$2::text ps,m.details->>'rv' rv FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE c.room_id=$1 AND c.season=(SELECT season FROM rooms WHERE id=$1) AND m.played AND m.details->'ratings' ? $2::text",[room.id,String(pid)])).rows;
 if(!rs.length)return null;let t=0;for(const x of rs)t+=evoNota(x.n,x.ps,pos,x.rv);return t/rs.length;}
// devolve {jogos, jogadores, subiram:[{id,de,para}]}; roda dentro da transação do chamador
async function processPending(db,room,rnd=Math.random){
 await db.query("UPDATE matches m SET evo_done=true FROM competitions c WHERE c.id=m.comp_id AND c.room_id=$1 AND m.played AND NOT m.evo_done AND NOT (COALESCE(m.details,'{}'::jsonb) ? 'ratings')",[room.id]);
 const ms=(await db.query("SELECT m.id,m.comp_id,m.details->'ratings' rt,m.details->'pstats' ps,m.details->>'rv' rv FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE c.room_id=$1 AND m.played AND NOT m.evo_done AND m.details ? 'ratings' ORDER BY m.id",[room.id])).rows;
 if(!ms.length)return {jogos:0,jogadores:0,subiram:[]};
 const ids=[...new Set(ms.flatMap(m=>Object.keys(m.rt||{}).map(Number).filter(i=>i>0)))];
 const U=U0();let out;
 try{const bq=U.prepare('SELECT club_id,overall,potential,age,primary_position,is_legend FROM players WHERE id=?');BD.load(U);
  await ensureRows(db,room,ids,bq);
  const rows=(await db.query('SELECT player_id,overall,potential,age,evo_acc,ovr_start FROM room_players WHERE room_id=$1 AND player_id=ANY($2::int[])',[room.id,ids])).rows;
  const media=await mediasOf(db,room,ids);const S=new Map();
  for(const r of rows){const b=bq.get(r.player_id)||{};const p={id:r.player_id,overall:r.overall,potential:r.potential,age:r.age,primary_position:b.primary_position,is_legend:b.is_legend};
   for(const k of ['overall','potential','age'])if(!(+p[k]>0))p[k]=b[k];const ba=BD.ageOf(r.player_id);if(ba!=null)p.age=ba;
   if(!(+p.overall>0))continue;
   let md=media.get(r.player_id);const wm=await wingMediaRoom(db,room,r.player_id,p.primary_position);if(wm!=null)md=wm;
   S.set(r.player_id,{p,ov:+p.overall,ov0:+p.overall,acc:+r.evo_acc||0,md,n:0});}
  for(const m of ms)for(const [id,v] of Object.entries(m.rt||{})){const st=S.get(+id);if(!st||v==null||!(+id>0))continue;
   const nota=evoNota(+v,(m.ps||{})[id],st.p.primary_position,m.rv);const r=step(st.p,st.ov,st.acc,nota,st.md??nota,rnd);st.ov=r.ov;st.acc=r.acc;st.n++;}
  const subiram=[];
  for(const [id,st] of S){if(!st.n)continue;const mv=st.ov!==st.ov0?VAL({...st.p,overall:st.ov}):null;
   await db.query('UPDATE room_players SET evo_acc=$3,ovr_start=COALESCE(ovr_start,$4),overall=$5,market_value=COALESCE($6,market_value) WHERE room_id=$1 AND player_id=$2',[room.id,id,st.acc,st.ov0,st.ov,mv]);
   if(st.ov>st.ov0)subiram.push({id,de:st.ov0,para:st.ov});}
  await db.query('UPDATE matches SET evo_done=true WHERE id=ANY($1::int[])',[ms.map(m=>m.id)]);
  out={jogos:ms.length,jogadores:[...S.values()].filter(x=>x.n).length,subiram};
 }finally{U.close();}
 return out;}
async function afterRound(db,room){const r=await processPending(db,room);
 return r.subiram.length?[{info:`📈 ${r.subiram.length} jogador(es) evoluíram nesta rodada.`}]:[];}
// Boot / manutenção: aplica a evolução dos jogos que ficaram sem evoluir (ex.: rodada 1). Transação própria; sobe a versão da sala.
async function catchUp(pool,roomCode='LIGA',log=console.log){const c=await pool.connect();
 try{await c.query('BEGIN');const room=(await c.query('SELECT * FROM rooms WHERE code=$1',[roomCode])).rows[0];if(!room){await c.query('ROLLBACK');return null;}
  const r=await processPending(c,room);
  if(r.jogos){await c.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
   await c.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',[room.id,`📈 Evolução aplicada em ${r.jogos} jogos pendentes: ${r.subiram.length} jogador(es) subiram de over.`]);}
  await c.query('COMMIT');log('EVOCATCHUP OK',JSON.stringify({jogos:r.jogos,jogadores:r.jogadores,subiram:r.subiram.length}));return r;}
 catch(e){await c.query('ROLLBACK').catch(()=>{});log('EVOCATCHUP erro',e.message);return null;}finally{c.release();}}
// RNG determinístico (replay idempotente)
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// Robson 04/11: recalcula a evolução de todos desde a rodada 1 com as regras novas (uma vez por VERSION).
// Base = over original (ovr_start, senão over atual); resultado nunca abaixo da base nem do over atual (ninguém perde over). Potencial não é alterado.
async function replay(pool,compName){await pool.query('CREATE TABLE IF NOT EXISTS lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now())');
 if((await pool.query('SELECT 1 FROM lib_migrations WHERE name=$1',[VERSION])).rows.length){console.log('EVOREPLAY já aplicado',VERSION);return;}
 const comps=(await pool.query("SELECT DISTINCT ON (room_id) c.*,r.id rid FROM competitions c JOIN rooms r ON r.id=c.room_id WHERE c.name=$1 ORDER BY room_id,c.id DESC",[compName])).rows;
 const c=await pool.connect();let n=0,up=0;
 try{await c.query('BEGIN');const U=U0();const bq=U.prepare('SELECT club_id,overall,potential,age FROM players WHERE id=?');
  for(const comp of comps){const room={id:comp.room_id};
   const ms=(await c.query('SELECT id,round,details->\'ratings\' rt FROM matches WHERE comp_id=$1 AND played ORDER BY round,id',[comp.id])).rows;
   const games=new Map();for(const m of ms)for(const [id,v] of Object.entries(m.rt||{}))if(+id>0&&v!=null)(games.get(+id)||games.set(+id,[]).get(+id)).push(+v);
   const ids=[...games.keys()];if(!ids.length)continue;await ensureRows(c,room,ids,bq);
   const ps=(await c.query('SELECT player_id,overall,potential,age,ovr_start FROM room_players WHERE room_id=$1 AND player_id=ANY($2::int[])',[room.id,ids])).rows;
   for(const p of ps){const b=bq.get(p.player_id)||{};for(const k of ['overall','potential','age'])if(!(+p[k]>0))p[k]=b[k];if(!(+p.overall>0))continue;
    const cur=+p.overall,b0=+p.ovr_start>0?+p.ovr_start:cur;const rnd=seeded(p.player_id*7919+comp.id);let ov=b0,acc=0,sum=0,k=0;
    for(const nota of games.get(p.player_id)){k++;sum+=nota;const r=step(p,ov,acc,nota,sum/k,rnd);ov=r.ov;acc=r.acc;}
    const fin=Math.max(ov,b0,cur);/* ninguém perde over */if(fin>ov)acc=0;
    await c.query('UPDATE room_players SET evo_acc=$3,ovr_start=$4,overall=$5,market_value=$6 WHERE room_id=$1 AND player_id=$2',[room.id,p.player_id,acc,b0,fin,VAL({...p,overall:fin})]);
    n++;if(fin>cur)up++;}}
  U.close();await c.query('INSERT INTO lib_migrations(name) VALUES($1)',[VERSION]);await c.query('COMMIT');console.log('EVOREPLAY OK',n,'players',JSON.stringify({salas:comps.length,subiram:up,versao:VERSION}));}
 catch(e){await c.query('ROLLBACK');console.log('EVOREPLAY erro',e.message);}finally{c.release();}}
// Robson 05/11: refaz só a evolução dos pontas (PE/PD) desde a rodada 1 com a nota de evolução justa. Uma vez (WVERSION). Ninguém perde over; potencial não muda.
const WVERSION='evo-0511-pontas';
async function replayWings(pool,compName){await pool.query('CREATE TABLE IF NOT EXISTS lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now())');
 if((await pool.query('SELECT 1 FROM lib_migrations WHERE name=$1',[WVERSION])).rows.length){console.log('EVOPONTAS já aplicado');return;}
 const comps=(await pool.query("SELECT DISTINCT ON (room_id) c.*,r.id rid FROM competitions c JOIN rooms r ON r.id=c.room_id WHERE c.name=$1 ORDER BY room_id,c.id DESC",[compName])).rows;
 const c=await pool.connect();let n=0,up=0;
 try{await c.query('BEGIN');const U=U0();const bq=U.prepare('SELECT club_id,overall,potential,age,primary_position FROM players WHERE id=?');
  for(const comp of comps){const room={id:comp.room_id};
   const ms=(await c.query("SELECT id,round,details->'ratings' rt,details->'pstats' ps,details->>'rv' rv FROM matches WHERE comp_id=$1 AND played ORDER BY round,id",[comp.id])).rows;
   const games=new Map();for(const m of ms)for(const [id,v] of Object.entries(m.rt||{})){if(!(+id>0)||v==null)continue;const b=bq.get(+id);if(!b||!WINGP.has(b.primary_position))continue;(games.get(+id)||games.set(+id,[]).get(+id)).push(evoNota(v,(m.ps||{})[id],b.primary_position,m.rv));}
   const ids=[...games.keys()];if(!ids.length)continue;await ensureRows(c,room,ids,bq);
   const ps=(await c.query('SELECT player_id,overall,potential,age,ovr_start,evo_acc FROM room_players WHERE room_id=$1 AND player_id=ANY($2::int[])',[room.id,ids])).rows;
   for(const p of ps){const b=bq.get(p.player_id)||{};for(const k of ['overall','potential','age'])if(!(+p[k]>0))p[k]=b[k];if(!(+p.overall>0))continue;
    const cur=+p.overall,b0=+p.ovr_start>0?+p.ovr_start:cur;const rnd=seeded(p.player_id*7919+comp.id);let ov=b0,acc=0,sum=0,k=0;
    for(const nota of games.get(p.player_id)){k++;sum+=nota;const r=step(p,ov,acc,nota,sum/k,rnd);ov=r.ov;acc=r.acc;}
    let fin=ov;if(cur>ov){fin=cur;acc=+p.evo_acc||0;}else if(ov===cur)acc=Math.max(acc,+p.evo_acc||0);/* ninguém perde over nem progresso */
    await c.query('UPDATE room_players SET evo_acc=$3,ovr_start=$4,overall=$5,market_value=$6 WHERE room_id=$1 AND player_id=$2',[room.id,p.player_id,acc,b0,fin,VAL({...p,overall:fin})]);
    n++;if(fin>cur)up++;}}
  U.close();await c.query('INSERT INTO lib_migrations(name) VALUES($1)',[WVERSION]);await c.query('COMMIT');console.log('EVOPONTAS OK',JSON.stringify({pontas:n,subiram:up}));}
 catch(e){await c.query('ROLLBACK');console.log('EVOPONTAS erro',e.message);}finally{c.release();}}
// Robson 14/12/2026: jogadores do leilão surpresa e criados tinham o over regravado com o valor do cadastro a cada boot
// (leilao-surpresa.seedRoom / created-players.seedRoom), apagando a evolução. Corrigido o boot; aqui a evolução dos afetados é
// refeita UMA vez (lib_migrations) desde o ovr_start, jogo a jogo na ordem em que foram processados (id do jogo), com as notas salvas
// e o rnd semeado do replay(). Nunca abaixo do over atual nem da base.
const FIX_IDS=[96100000,233927,96100002,96100005,96100008,96200000,96200001,96200003,96200005];
const FIX_VERSION='evo-1412-seed-overall';
async function repairSeedReset(pool,roomCode='LIGA'){
 await pool.query('CREATE TABLE IF NOT EXISTS lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now())');
 if((await pool.query('SELECT 1 FROM lib_migrations WHERE name=$1',[FIX_VERSION])).rows.length){console.log('EVOFIX já aplicado',FIX_VERSION);return null;}
 const c=await pool.connect();const out=[];
 try{await c.query('BEGIN');
  await c.query('SELECT pg_advisory_xact_lock(14122026)');
  if((await c.query('SELECT 1 FROM lib_migrations WHERE name=$1',[FIX_VERSION])).rows.length){await c.query('ROLLBACK');return null;}
  const room=(await c.query('SELECT * FROM rooms WHERE code=$1 FOR UPDATE',[roomCode])).rows[0];
  if(room){const U=U0();const bq=U.prepare('SELECT club_id,overall,potential,age,primary_position,is_legend FROM players WHERE id=?');BD.load(U);
   const ps=(await c.query('SELECT player_id,overall,potential,age,evo_acc,ovr_start FROM room_players WHERE room_id=$1 AND player_id=ANY($2::int[]) FOR UPDATE',[room.id,FIX_IDS])).rows;
   for(const r of ps){const b=bq.get(r.player_id)||{};const p={id:r.player_id,overall:r.overall,potential:r.potential,age:r.age,primary_position:b.primary_position,is_legend:b.is_legend};
    for(const k of ['overall','potential','age'])if(!(+p[k]>0))p[k]=b[k];const ba=BD.ageOf(r.player_id);if(ba!=null)p.age=ba;
    const gs=(await c.query("SELECT m.details->'ratings'->>$2::text n,m.details->'pstats'->$2::text ps,m.details->>'rv' rv FROM matches m JOIN competitions cp ON cp.id=m.comp_id WHERE cp.room_id=$1 AND cp.season=$3 AND m.played AND m.details->'ratings' ? $2::text ORDER BY m.id",[room.id,String(r.player_id),room.season])).rows.filter(x=>x.n!=null);
    const cur=+r.overall,b0=+r.ovr_start>0?+r.ovr_start:cur;const rnd=seeded(r.player_id*7919);
    let ov=b0,acc=0,sum=0,k=0;
    for(const g of gs){const nota=evoNota(+g.n,g.ps,p.primary_position,g.rv);k++;sum+=nota;const st=step(p,ov,acc,nota,sum/k,rnd);ov=st.ov;acc=st.acc;}
    let fin=ov;if(fin<cur){fin=cur;acc=+r.evo_acc||0;}
    const mv=VAL({...p,overall:fin});
    await c.query('UPDATE room_players SET overall=$3,evo_acc=$4,ovr_start=COALESCE(ovr_start,$5),market_value=$6 WHERE room_id=$1 AND player_id=$2',[room.id,r.player_id,fin,acc,b0,mv]);
    out.push({id:r.player_id,jogos:gs.length,de:cur,para:fin,acc:+(+acc).toFixed(4)});}
   U.close();
   const ups=out.filter(x=>x.para>x.de);
   if(ups.length)await c.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',[room.id,`📈 Evolução recalculada de ${ups.length} jogador(es) do leilão surpresa e criados que perdiam o over ganho quando o servidor reiniciava.`]);
   await c.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);}
  await c.query('INSERT INTO lib_migrations(name) VALUES($1) ON CONFLICT DO NOTHING',[FIX_VERSION]);
  await c.query('COMMIT');console.log('EVOFIX OK',FIX_VERSION,JSON.stringify(out));
 }catch(e){await c.query('ROLLBACK').catch(()=>{});console.log('EVOFIX erro',e.message);return null;}finally{c.release();}
 return out;}
module.exports={repairSeedReset,FIX_IDS,FIX_VERSION,evoNota,replayWings,processPending,catchUp,frozen:noEvo,applyOverall:VAL.capOverall,enabled:true,base,ageF,gapF,gain,step,maxOv,replay,VERSION,
 description:'Evolução natural, jogo a jogo, pela MÉDIA de nota na temporada. Jovem (até 21) longe do potencial sobe +1 em: ~10–11 jogos com média 6,00–6,35; ~7–8 com 6,35–6,75; ~5–6 com 6,75–7,25; ~3–4 com 7,25+. Abaixo de 6,00 não evolui. Mais velho demora mais (24–25 ~1,25x, 26–27 ~1,5x, 30–31 ~2x); 33+ não evolui. Variação aleatória de ±40% por jogo. Só na fase Excelente (7,25+) pode passar 1 do potencial, e esse ponto extra leva 3x mais. Ninguém perde over.',
 afterRound};
