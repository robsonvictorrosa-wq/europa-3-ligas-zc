// Premiação por jogo (Robson 02/12/2026): vitória € 3 mi, empate € 2 mi, derrota € 0.
// Vale em todas as competições. No mata-mata conta o placar dos 90/120 minutos, não os pênaltis.
const CF=require('./config/europa.json');

function config(cfg){
  const s=cfg||CF.match_prizes||{};
  return {win:+(s.win||0),draw:+(s.draw||0)};
}
function fmtMi(v){
  const n=(+v||0)/1e6;
  const t=Number.isInteger(n)?String(n):n.toFixed(1).replace('.',',');
  return '€ '+t+' mi';
}
// Premiação do placar do jogo (hg/ag). Empate no tempo regulamentar/prorrogação
// paga o empate aos dois, mesmo se o confronto for decidido nos pênaltis.
function amounts(hg,ag,cfg){
  const {win,draw}=config(cfg);
  if(hg==null||ag==null||hg===''||ag==='')return {home:0,away:0};
  const h=+hg,a=+ag;
  if(!Number.isFinite(h)||!Number.isFinite(a))return {home:0,away:0};
  if(h>a)return {home:win,away:0};
  if(h<a)return {home:0,away:win};
  return {home:draw,away:draw};
}
function dueOf(m,cfg){
  return m&&m.played?amounts(m.hg,m.ag,cfg):{home:0,away:0};
}
function ledgerText(delta,prev,next,opp,cfg){
  const name=opp||'adversário';
  if(next===0&&prev>0)return `Estorno do prêmio vs ${name}`;
  if(prev===0&&next>0){
    const {win,draw}=config(cfg);
    if(next===win)return `Prêmio vitória vs ${name}`;
    if(next===draw)return `Prêmio empate vs ${name}`;
    return `Prêmio vs ${name}`;
  }
  return `Ajuste de prêmio vs ${name}`;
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

async function settleRoom(db,room,opts={}){
  const cfg=config(opts.cfg);
  const cname=opts.cname||(id=>String(id));
  const q=opts.query?(sql,p)=>opts.query(sql,p):((sql,p)=>db.query(sql,p));
  const rows=(await q(`
    SELECT m.id,m.home,m.away,m.hg,m.ag,m.played,
           COALESCE(m.prize_home,0)::bigint AS prize_home,
           COALESCE(m.prize_away,0)::bigint AS prize_away
    FROM matches m
    JOIN competitions k ON k.id=m.comp_id
    WHERE k.room_id=$1 AND k.season=$2
      AND (m.played OR COALESCE(m.prize_home,0)<>0 OR COALESCE(m.prize_away,0)<>0)
  `,[room.id,room.season])).rows;
  const pay=new Map();
  const entries=[];
  for(const m of rows){
    const due=dueOf(m,cfg);
    const prevH=+m.prize_home||0,prevA=+m.prize_away||0;
    const dH=due.home-prevH,dA=due.away-prevA;
    if(!dH&&!dA)continue;
    if(dH){await q('UPDATE room_clubs SET budget=budget+$3 WHERE room_id=$1 AND club_id=$2',[room.id,m.home,dH]);pay.set(m.home,(pay.get(m.home)||0)+dH);}
    if(dA){await q('UPDATE room_clubs SET budget=budget+$3 WHERE room_id=$1 AND club_id=$2',[room.id,m.away,dA]);pay.set(m.away,(pay.get(m.away)||0)+dA);}
    await q('UPDATE matches SET prize_paid=$2,prize_home=$3,prize_away=$4 WHERE id=$1',[m.id,!!m.played,due.home,due.away]);
    if(dH)entries.push({room_id:room.id,club_id:m.home,match_id:m.id,amount:dH,kind:ledgerKind(dH,prevH,due.home,cfg),text:ledgerText(dH,prevH,due.home,cname(m.away),cfg)});
    if(dA)entries.push({room_id:room.id,club_id:m.away,match_id:m.id,amount:dA,kind:ledgerKind(dA,prevA,due.away,cfg),text:ledgerText(dA,prevA,due.away,cname(m.home),cfg)});
  }
  if(entries.length){
    await q(`INSERT INTO club_ledger(room_id,club_id,match_id,amount,kind,text)
      SELECT * FROM unnest($1::int[],$2::int[],$3::int[],$4::bigint[],$5::text[],$6::text[])`,
      [entries.map(e=>e.room_id),entries.map(e=>e.club_id),entries.map(e=>e.match_id),entries.map(e=>e.amount),entries.map(e=>e.kind),entries.map(e=>e.text)]);
  }
  if(opts.note&&entries.length){
    const j=opts.round!=null?` da jornada ${opts.round}`:'';
    await opts.note(`💰 Premiação por jogo${j}: vitória ${fmtMi(cfg.win)}, empate ${fmtMi(cfg.draw)} (${pay.size} clubes premiados).`);
  }
  return {changed:entries.length,clubs:pay.size,pay,entries,cfg};
}

module.exports={config,fmtMi,amounts,dueOf,ledgerText,ledgerKind,settleRoom};
