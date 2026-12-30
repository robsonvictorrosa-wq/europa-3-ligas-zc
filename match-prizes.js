// Premiação por jogo e bônus de classificação na copa.
// 02/12/2026: vitória € 3 mi, empate € 2 mi, derrota € 0, em todas as competições (regra antiga = versão 1).
// 06/12/2026 (Robson, só dos próximos jogos): vitória € 3 mi na liga, € 5 mi na Champions, € 4 mi na Europa League e
// € 3,5 mi nas copas nacionais; empate € 2 mi em todas; derrota € 0. Copas nacionais: +€ 4 mi a cada classificação
// para a fase seguinte (o título da final não paga bônus). Regra nova = versão 2.
// Jogos já pagos antes da mudança ficam congelados na regra antiga (prize_ver=1): sem estorno nem ajuste.
// No mata-mata conta o placar dos 90/120 minutos, não os pênaltis.
const CF=require('./config/europa.json');

const LEGACY={win:3e6,draw:2e6};
const KIND_NAME={league:'Liga',ucl:'Champions League',el:'Europa League',cup:'Copa nacional'};
const STAGE_NEXT={prelim:'Oitavas',r16:'Quartas',qf:'Semifinal',sf:'Final'};

function config(cfg){
  const s=cfg||CF.match_prizes||{};
  const win=+(s.win||0),draw=+(s.draw||0);
  const w=s.win_by_kind||{};
  const win_by_kind={};
  for(const k of ['league','ucl','el','cup'])win_by_kind[k]=w[k]!=null?+w[k]:win;
  for(const k of ['supercup','recopa'])win_by_kind[k]=w[k]!=null?+w[k]:win;
  return {win,draw,win_by_kind,cup_advance:+(s.cup_advance||0)};
}
function fmtMi(v){
  const n=(+v||0)/1e6;
  const t=Number.isInteger(n)?String(n):n.toFixed(1).replace('.',',');
  return '€ '+t+' mi';
}
// Valores de vitória/empate que valem para um jogo (versão da regra + tipo de competição).
function rateOf(kind,ver,cfg){
  if(+ver===1)return {...LEGACY};
  const c=config(cfg);
  const win=kind&&c.win_by_kind[kind]!=null?c.win_by_kind[kind]:c.win;
  return {win,draw:c.draw};
}
// Premiação do placar do jogo (hg/ag). Empate no tempo regulamentar/prorrogação
// paga o empate aos dois, mesmo se o confronto for decidido nos pênaltis.
function amounts(hg,ag,cfg,kind){
  const {win,draw}=rateOf(kind,2,cfg);
  if(hg==null||ag==null||hg===''||ag==='')return {home:0,away:0};
  const h=+hg,a=+ag;
  if(!Number.isFinite(h)||!Number.isFinite(a))return {home:0,away:0};
  if(h>a)return {home:win,away:0};
  if(h<a)return {home:0,away:win};
  return {home:draw,away:draw};
}
// Versão da regra de um jogo: o que já estava pago antes da mudança é 1; o resto é 2.
function verOf(m){
  if(m.prize_ver!=null&&m.prize_ver!=='')return +m.prize_ver;
  return m.prize_paid?1:2;
}
function dueOf(m,cfg){
  if(!m||!m.played)return {home:0,away:0};
  const r=rateOf(m.kind,verOf(m),cfg);
  return amounts(m.hg,m.ag,{win:r.win,draw:r.draw});
}
function ledgerText(delta,prev,next,opp,cfg,comp){
  const name=opp||'adversário';
  const sfx=comp?` · ${comp}`:'';
  if(next===0&&prev>0)return `Estorno do prêmio vs ${name}${sfx}`;
  if(prev===0&&next>0){
    const {win,draw}=config(cfg);
    if(next===win)return `Prêmio vitória vs ${name}${sfx}`;
    if(next===draw)return `Prêmio empate vs ${name}${sfx}`;
    return `Prêmio vs ${name}${sfx}`;
  }
  if(prev===LEGACY.win&&next>prev)return `Ajuste prêmio ${comp||'europeia'} (regra nova) vs ${name}`;
  return `Ajuste de prêmio vs ${name}${sfx}`;
}
function ledgerKind(delta,prev,next,cfg){
  if(next===0&&prev>0)return 'prize_refund';
  if(prev===0&&next>0){
    const {win,draw}=config(cfg);
    if(next===win)return 'prize_win';
    if(next===draw)return 'prize_draw';
    return 'match_prize';
  }
  return 'prize_adjust';
}

// Plano puro (sem banco): o que a premiação por jogo mudaria. Usado pelo settleRoom e pelo teste "a seco".
function planRoom(rows,cfg,cname=id=>String(id)){
  const pay=new Map(),entries=[],updates=[];
  for(const m of rows){
    const ver=verOf(m);
    const due=dueOf(m,cfg);
    const prevH=+m.prize_home||0,prevA=+m.prize_away||0;
    const dH=due.home-prevH,dA=due.away-prevA;
    if(!dH&&!dA)continue;
    const eff=rateOf(m.kind,ver,cfg);
    const effc={win:eff.win,draw:eff.draw};
    if(dH)pay.set(m.home,(pay.get(m.home)||0)+dH);
    if(dA)pay.set(m.away,(pay.get(m.away)||0)+dA);
    // jogo anulado (não jogado) volta a valer a regra nova se for rejogado
    updates.push({id:m.id,home:m.home,away:m.away,dH,dA,paid:!!m.played,ph:due.home,pa:due.away,ver:m.played?ver:null});
    if(dH)entries.push({club_id:m.home,match_id:m.id,amount:dH,kind:ledgerKind(dH,prevH,due.home,effc),text:ledgerText(dH,prevH,due.home,cname(m.away),effc,m.comp_name)});
    if(dA)entries.push({club_id:m.away,match_id:m.id,amount:dA,kind:ledgerKind(dA,prevA,due.away,effc),text:ledgerText(dA,prevA,due.away,cname(m.home),effc,m.comp_name)});
  }
  return {updates,entries,pay};
}

async function settleRoom(db,room,opts={}){
  const cfg=opts.cfg||CF.match_prizes;
  const cname=opts.cname||(id=>String(id));
  const q=opts.query?(sql,p)=>opts.query(sql,p):((sql,p)=>db.query(sql,p));
  const rows=(await q(`
    SELECT m.id,m.home,m.away,m.hg,m.ag,m.played,k.kind,k.name AS comp_name,m.prize_paid,m.prize_ver,
           COALESCE(m.prize_home,0)::bigint AS prize_home,
           COALESCE(m.prize_away,0)::bigint AS prize_away
    FROM matches m
    JOIN competitions k ON k.id=m.comp_id
    WHERE k.room_id=$1 AND k.season=$2
      AND (m.played OR COALESCE(m.prize_home,0)<>0 OR COALESCE(m.prize_away,0)<>0)
  `,[room.id,room.season])).rows;
  const plan=planRoom(rows,cfg,cname);
  if(opts.dry)return {changed:plan.entries.length,clubs:plan.pay.size,pay:plan.pay,entries:plan.entries,cfg:config(cfg),dry:true};
  for(const u of plan.updates){
    if(u.dH)await q('UPDATE room_clubs SET budget=budget+$3 WHERE room_id=$1 AND club_id=$2',[room.id,u.home,u.dH]);
    if(u.dA)await q('UPDATE room_clubs SET budget=budget+$3 WHERE room_id=$1 AND club_id=$2',[room.id,u.away,u.dA]);
    await q('UPDATE matches SET prize_paid=$2,prize_home=$3,prize_away=$4,prize_ver=$5 WHERE id=$1',[u.id,u.paid,u.ph,u.pa,u.ver]);
  }
  const entries=plan.entries.map(e=>({room_id:room.id,...e}));
  if(entries.length){
    await q(`INSERT INTO club_ledger(room_id,club_id,match_id,amount,kind,text)
      SELECT * FROM unnest($1::int[],$2::int[],$3::int[],$4::bigint[],$5::text[],$6::text[])`,
      [entries.map(e=>e.room_id),entries.map(e=>e.club_id),entries.map(e=>e.match_id),entries.map(e=>e.amount),entries.map(e=>e.kind),entries.map(e=>e.text)]);
  }
  if(opts.note&&entries.length){
    const c=config(cfg);
    const j=opts.round!=null?` da jornada ${opts.round}`:'';
    await opts.note(`💰 Premiação por jogo${j}: vitória liga ${fmtMi(c.win_by_kind.league)}, Champions ${fmtMi(c.win_by_kind.ucl)}, Europa League ${fmtMi(c.win_by_kind.el)}, copas ${fmtMi(c.win_by_kind.cup)}; empate ${fmtMi(c.draw)} (${plan.pay.size} clubes premiados).`);
  }
  return {changed:entries.length,clubs:plan.pay.size,pay:plan.pay,entries,cfg:config(cfg)};
}

// Bônus de classificação nas copas nacionais: +cup_advance para o vencedor de cada confronto decidido
// (ida e volta ou jogo único) que avança para a fase seguinte. A final (título) não paga bônus.
// Idempotente: uma linha no club_ledger por clube e confronto (ukey única) e adv_done no jogo decisivo.
function advanceRows(rows,cfg,cname=id=>String(id)){
  const c=config(cfg);
  const out=[];
  if(!c.cup_advance)return out;
  for(const m of rows){
    if(m.kind!=='cup'||!m.played||m.winner==null||m.stage==='final'||m.adv_done)continue;
    const next=STAGE_NEXT[m.stage];
    if(!next)continue;
    out.push({match_id:m.id,club_id:+m.winner,amount:c.cup_advance,kind:'cup_advance',
      ukey:`cup_adv:${m.comp_id}:${m.stage}:${m.tie}:${m.winner}`,
      text:`Prêmio classificação · ${m.comp_name} · ${next}`});
  }
  return out;
}
async function settleCupAdvances(db,room,opts={}){
  const cfg=opts.cfg||CF.match_prizes;
  const q=opts.query?(sql,p)=>opts.query(sql,p):((sql,p)=>db.query(sql,p));
  const rows=(await q(`
    SELECT m.id,m.comp_id,m.stage,m.tie,m.winner,m.played,m.adv_done,k.kind,k.name AS comp_name
    FROM matches m JOIN competitions k ON k.id=m.comp_id
    WHERE k.room_id=$1 AND k.season=$2 AND k.kind='cup' AND m.played AND m.winner IS NOT NULL AND m.stage<>'final' AND m.adv_done IS NOT TRUE
  `,[room.id,room.season])).rows;
  const adv=advanceRows(rows,cfg);
  const paid=[];
  for(const a of adv){
    const ins=await q(`INSERT INTO club_ledger(room_id,club_id,match_id,amount,kind,text,ukey)
      VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT (room_id,ukey) WHERE ukey IS NOT NULL DO NOTHING RETURNING id`,
      [room.id,a.club_id,a.match_id,a.amount,a.kind,a.text,a.ukey]);
    if(ins.rows.length){
      await q('UPDATE room_clubs SET budget=budget+$3 WHERE room_id=$1 AND club_id=$2',[room.id,a.club_id,a.amount]);
      paid.push(a);
    }
  }
  if(rows.length)await q('UPDATE matches SET adv_done=true WHERE id=ANY($1::int[])',[rows.map(r=>r.id)]);
  if(opts.note&&paid.length){
    const cname=opts.cname||(id=>String(id));
    await opts.note(`💰 Classificação na copa (+${fmtMi(config(cfg).cup_advance)} cada): ${paid.map(a=>cname(a.club_id)).join(', ')}.`);
  }
  return {changed:paid.length,paid};
}

// Migração única (lib_migrations): congela o que já foi pago na regra antiga e marca os confrontos já decididos,
// para que a regra nova valha só dos próximos jogos e as copas já decididas não ganhem bônus.
const MIG='premios-0612-v2';
async function freezeV2(pool){
  await pool.query('CREATE TABLE IF NOT EXISTS lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now())');
  if((await pool.query('SELECT 1 FROM lib_migrations WHERE name=$1',[MIG])).rows.length)return {ok:1,already:1};
  const c=await pool.connect();
  try{
    await c.query('BEGIN');
    if((await c.query('SELECT 1 FROM lib_migrations WHERE name=$1',[MIG])).rows.length){await c.query('ROLLBACK');return {ok:1,already:1};}
    const a=await c.query('UPDATE matches SET prize_ver=1 WHERE prize_ver IS NULL AND prize_paid IS TRUE');
    const b=await c.query('UPDATE matches SET adv_done=true WHERE adv_done IS NULL AND played');
    await c.query('INSERT INTO lib_migrations(name) VALUES($1)',[MIG]);
    await c.query('COMMIT');
    console.log('premios-0612: jogos pagos congelados na regra antiga',a.rowCount,'; confrontos já jogados sem bônus',b.rowCount);
    return {ok:1,frozen:a.rowCount,adv:b.rowCount};
  }catch(e){await c.query('ROLLBACK');console.error('premios-0612',e.message);return {ok:0,error:e.message};}
  finally{c.release();}
}

// 06/12/2026, pedido do Robson: os jogos da jornada 1 da Champions e da Europa League (12:00) passam
// para a regra nova. A migração troca prize_ver para 2 e o settleRoom paga só a diferença (vitória
// Champions +€ 2 mi, Europa League +€ 1 mi; empate não muda). As ligas ficam na regra antiga.
// Idempotente (lib_migrations 'premios-0612-europa-j1'): reboot não paga de novo.
const MIG_J1='premios-0612-europa-j1';
function clubNameFn(opts){
  if(opts&&opts.cname)return opts.cname;
  const uni=opts&&opts.uni;
  if(uni)return id=>{
    const r=uni.prepare('SELECT name FROM lib_clubs WHERE club_id=?').get(id)||uni.prepare('SELECT name FROM clubs WHERE id=?').get(id);
    return r&&r.name||String(id);
  };
  return id=>String(id);
}
async function applyEuropaJ1(pool,opts={}){
  await pool.query('CREATE TABLE IF NOT EXISTS lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now())');
  if((await pool.query('SELECT 1 FROM lib_migrations WHERE name=$1',[MIG_J1])).rows.length)return {ok:1,already:1};
  const c=await pool.connect();
  const q=(sql,p)=>c.query(sql,p);
  try{
    await c.query('BEGIN');
    if((await c.query('SELECT 1 FROM lib_migrations WHERE name=$1',[MIG_J1])).rows.length){await c.query('ROLLBACK');return {ok:1,already:1};}
    const rooms=(await c.query(`
      SELECT DISTINCT r.id,r.season,r.code FROM rooms r
      JOIN competitions k ON k.room_id=r.id AND k.season=r.season AND k.kind IN ('ucl','el')
      JOIN matches m ON m.comp_id=k.id AND m.played AND m.prize_paid IS TRUE
        AND COALESCE(m.prize_ver,1)=1 AND m.stage='league' AND m.round=1
    `)).rows;
    const cname=clubNameFn(opts);
    let flipped=0,changed=0,total=0;const pay=new Map();
    for(const room of rooms){
      const u=await c.query(`
        UPDATE matches m SET prize_ver=2
        FROM competitions k
        WHERE k.id=m.comp_id AND k.room_id=$1 AND k.season=$2 AND k.kind IN ('ucl','el')
          AND m.played AND m.prize_paid IS TRUE AND COALESCE(m.prize_ver,1)=1
          AND m.stage='league' AND m.round=1
        RETURNING m.id
      `,[room.id,room.season]);
      flipped+=u.rowCount;
      const r=await settleRoom(c,room,{cname,query:q,note:opts.note});
      changed+=r.changed;total+=[...r.pay.values()].reduce((a,b)=>a+b,0);
      for(const [id,v] of r.pay)pay.set(id,(pay.get(id)||0)+v);
      if(r.changed){
        const j=opts.round_label||'jornada 1';
        await c.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',
          [room.id,`💰 Ajuste da regra nova nos jogos das 12:00 da Champions e da Europa League (${j}): +${fmtMi(total)} no total.`]);
        await c.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
      }
    }
    await c.query('INSERT INTO lib_migrations(name) VALUES($1)',[MIG_J1]);
    await c.query('COMMIT');
    console.log('premios-0612-europa-j1: jogos na regra nova',flipped,'; lançamentos',changed,'; total',total);
    return {ok:1,flipped,changed,total,pay};
  }catch(e){await c.query('ROLLBACK');console.error('premios-0612-europa-j1',e.message);return {ok:0,error:e.message};}
  finally{c.release();}
}

async function runPostgres(pool,opts={}){
  if(!pool||process.env.NODE_ENV==='test')return {ok:0};
  const freeze=await freezeV2(pool);
  const j1=await applyEuropaJ1(pool,opts);
  return {ok:1,frozen:freeze.frozen,adv:freeze.adv,already:freeze.already,j1};
}

module.exports={LEGACY,config,rateOf,fmtMi,amounts,verOf,dueOf,ledgerText,ledgerKind,planRoom,settleRoom,advanceRows,settleCupAdvances,freezeV2,applyEuropaJ1,runPostgres,MIG,MIG_J1};
