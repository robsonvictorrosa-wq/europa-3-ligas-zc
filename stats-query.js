'use strict';

function isAllComps(q){
  const v=String(q??'').trim().toLowerCase();
  return v==='all'||v==='todas'||v==='todas as competições'||v==='todas_as_competicoes';
}

function buildStatsMatchQuery({all,roomId,season,compId,stage}){
  const st=stage||'';
  if(all){
    const params=[roomId,season];
    let sql=`SELECT m.comp_id,m.home,m.away,m.hg,m.ag,m.details FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE c.room_id=$1 AND c.season=$2 AND m.played`;
    if(st==='ko') sql+=` AND m.stage<>'league'`;
    else if(st){params.push(st);sql+=` AND m.stage=$${params.length}`;}
    return {sql,params};
  }
  const params=[compId];
  let sql=`SELECT home,away,hg,ag,details FROM matches WHERE comp_id=$1 AND played`;
  if(st==='ko') sql+=` AND stage<>'league'`;
  else if(st){params.push(st);sql+=` AND stage=$${params.length}`;}
  return {sql,params};
}

function isGK(p,posOf){
  const pos=p.pos||p.primary_position||(posOf&&posOf(p.id))||'';
  return pos==='GOL'||pos==='GK';
}

function teamAgainst(m,side){
  if(side==='home'&&m.ag!=null&&m.ag!=='')return +m.ag;
  if(side==='away'&&m.hg!=null&&m.hg!=='')return +m.hg;
  const opp=side==='home'?m.away:m.home;
  return (m.details?.events||[]).filter(e=>e.scorer&&e.club===opp).length;
}

// Gols sofridos por um goleiro enquanto esteve em campo, direto dos eventos do jogo (inclui gol contra a favor do rival e gol aos 90').
// Quem joga até o fim (sem "out") está em campo no minuto 90; entrada no minuto X conta o gol do minuto X (igual ao simulador).
function gkAgainst(m,side,p){
  const d=m.details||{};
  const opp=side==='home'?m.away:m.home;
  const start=+p.in||0,end=p.out!=null?+p.out:90;
  const whole=start===0&&p.out==null;
  if(!Array.isArray(d.events))return whole?teamAgainst(m,side):0;
  if(whole)return d.events.filter(e=>e.club===opp).length;
  return d.events.filter(e=>e.club===opp&&e.min>=start&&(end>=90||e.min<end)).length;
}

function summarizeStats(ms,{curClub,pname,posOf,cname,club},opts){
  const P={};
  const g=(id,cid)=>{
    const c=curClub(id)??cid;
    return P[id]??={id,name:pname(id),pos:posOf(id)||'—',club_id:c,club:cname(c),apps:0,goals:0,assists:0,rs:0,gk_apps:0,clean:0,conceded:0,cs:0};
  };
  for(const m of ms){
    const d=m.details||{};
    for(const side of ['home','away'])for(const p of (d.lineups?.[side]||[])){
      const x=g(p.id,m[side]);x.apps++;x.rs+=+(d.ratings?.[p.id]||0);
      // cs: jogos sem sofrer gols para qualquer posição = partidas em que o time não levou gol enquanto o jogador estava em campo (mesma regra do goleiro; aba Elenco)
      const against=gkAgainst(m,side,p);
      if(against===0)x.cs++;
      if(isGK(p,posOf)){
        x.gk_apps++;x.conceded+=against;if(against===0)x.clean++;
      }
    }
    for(const e of d.events||[]){
      // gol contra não é gol do jogador (e.club é o clube beneficiado); não tem assistência
      if(e.og)continue;
      if(e.scorer)g(e.scorer,e.club).goals++;
      if(e.assist)g(e.assist,e.club).assists++;
    }
  }
  for(const p of Object.values(P)){
    const c=curClub(p.id);
    if(c){p.club_id=c;p.club=cname(c);}
  }
  const L2=Object.values(P).filter(p=>p.id>0&&(!club||p.club_id===club)).map(p=>({...p,rating:p.apps?+(p.rs/p.apps).toFixed(2):0,ga:p.goals+p.assists}));
  const MA=Math.max(1,Math.round(Math.max(0,...L2.map(p=>p.apps))*0.3));
  const top=(k,n=15)=>[...L2].sort((a,b)=>b[k]-a[k]||b.rating-a.rating).filter(p=>p[k]>0).slice(0,n);
  const gks=L2.filter(p=>p.gk_apps>0);
  const nMatches=club?ms.filter(m=>m.home===club||m.away===club).length:ms.length;
  const res={
    matches:nMatches,
    goals:top('goals'),
    assists:top('assists'),
    ga:[...L2].filter(p=>p.ga>0).sort((a,b)=>b.ga-a.ga||b.goals-a.goals||b.rating-a.rating).slice(0,15),
    min_apps:MA,
    ratings:[...L2].filter(p=>p.apps>=MA).sort((a,b)=>b.rating-a.rating||b.apps-a.apps).slice(0,20),
    cleansheets:[...gks].filter(p=>p.clean>0).sort((a,b)=>b.clean-a.clean||b.gk_apps-a.gk_apps||a.conceded-b.conceded).slice(0,20),
    conceded:[...gks].sort((a,b)=>a.conceded-b.conceded||b.gk_apps-a.gk_apps).slice(0,20)
  };
  if(opts&&opts.full)res.full=L2;
  if(opts&&opts.all)res.all={
    goals:[...L2].sort((a,b)=>b.goals-a.goals||b.rating-a.rating).filter(p=>p.goals>0),
    assists:[...L2].sort((a,b)=>b.assists-a.assists||b.rating-a.rating).filter(p=>p.assists>0),
    ga:[...L2].filter(p=>p.ga>0).sort((a,b)=>b.ga-a.ga||b.goals-a.goals||b.rating-a.rating),
    ratings:[...L2].filter(p=>p.apps>=MA).sort((a,b)=>b.rating-a.rating||b.apps-a.apps),
    cleansheets:[...gks].filter(p=>p.clean>0).sort((a,b)=>b.clean-a.clean||b.gk_apps-a.gk_apps||a.conceded-b.conceded),
    conceded:[...gks].sort((a,b)=>a.conceded-b.conceded||b.gk_apps-a.gk_apps)
  };
  return res;
}

module.exports={isAllComps,buildStatsMatchQuery,summarizeStats,isGK,gkAgainst};
