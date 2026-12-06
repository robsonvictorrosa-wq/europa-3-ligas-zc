'use strict';
// Conferência das Estatísticas contra os dados brutos dos jogos (todos os clubes, todas as competições).
// Uso (só leitura): DATABASE_URL=... node scripts/audit-stats.js [roomId] [season]
// Sem argumentos usa a primeira sala/temporada atual. Sai com código 1 se achar qualquer divergência.
const SQ=require('../stats-query');

// ms: [{id,comp,home,away,hg,ag,details}] ; devolve {checked, mismatches:{tipo:[texto]}}
function audit(ms,names={}){
  const bad={};
  const add=(k,s)=>(bad[k]??=[]).push(s);
  const GK=p=>p.pos==='GOL'||p.pos==='GK';
  const pos={},club={};
  const scored={},against={},ogFor={},assFor={},clean={},apps={};
  const B=(o,c)=>o[c]??=0;
  for(const m of ms){
    const d=m.details||{};
    const ev=d.events||[];
    for(const side of ['home','away']){
      const c=m[side],opp=side==='home'?m.away:m.home;
      const gf=side==='home'?m.hg:m.ag,ga=side==='home'?m.ag:m.hg;
      scored[c]=B(scored,c)+gf;against[c]=B(against,c)+ga;
      const evFor=ev.filter(e=>e.club===c).length;
      if(evFor!==gf)add('placar×eventos',`jogo ${m.id}: clube ${c} placar ${gf}, eventos ${evFor}`);
      ogFor[c]=B(ogFor,c)+ev.filter(e=>e.club===c&&e.og).length;
      assFor[c]=B(assFor,c)+ev.filter(e=>e.club===c&&!e.og&&e.assist).length;
      const lu=d.lineups?.[side]||[];
      apps[c]=B(apps,c)+lu.length;
      const gks=lu.filter(p=>GK(p)&&!p.sub);
      if(gks.length!==1)add('goleiros por time',`jogo ${m.id}: clube ${c} tem ${gks.length} goleiros titulares`);
      if(ga===0)clean[c]=B(clean,c)+1;
      for(const p of lu){pos[p.id]=p.pos;club[p.id]??=c;}
      for(const e of ev){
        if(e.og&&e.club===c&&!(d.lineups?.[side==='home'?'away':'home']||[]).some(p=>p.id===e.scorer))add('gol contra',`jogo ${m.id}: autor ${e.scorer} não está no elenco do rival`);
      }
    }
  }
  const mk=(club_)=>SQ.summarizeStats(ms,{curClub:id=>club[id],pname:id=>names[id]||('#'+id),posOf:id=>pos[id],cname:c=>'c'+c,club:club_},{full:true});
  const all=mk(0);
  // contas brutas por jogador, direto dos eventos/escalações (sem usar pstats nem stats-query)
  const R={};
  const r=id=>R[id]??={goals:0,assists:0,apps:0,rs:0,conc:0,clean:0,gkapps:0};
  const multi=new Set(),seen={};
  for(const m of ms){
    const d=m.details||{},ev=d.events||[];
    for(const e of ev){if(e.og)continue;if(e.scorer)r(e.scorer).goals++;if(e.assist)r(e.assist).assists++;}
    for(const side of ['home','away']){
      const opp=side==='home'?m.away:m.home,ga=side==='home'?m.ag:m.hg;
      for(const p of (d.lineups?.[side]||[])){
        if(seen[p.id]!=null&&seen[p.id]!==m[side])multi.add(m[side]),multi.add(seen[p.id]);
        seen[p.id]??=m[side];
        const x=r(p.id);x.apps++;x.rs+=+(d.ratings?.[p.id]||0);
        if(GK(p)){
          const c=ev.filter(e=>e.club===opp&&e.min>=(p.in||0)&&(p.out==null||p.out>=90||e.min<p.out)).length;
          x.gkapps++;x.conc+=c;if(c===0)x.clean++;
          if(!p.in&&p.out==null&&c!==ga)add('Gols sofridos',`jogo ${m.id}: goleiro ${p.id} sofreu ${c} pelos eventos, placar diz ${ga}`);
        }
      }
    }
  }
  const sum=(rows,k)=>rows.reduce((a,p)=>a+p[k],0);
  // 1) cada jogador da tela contra a conta bruta
  const T={goals:'Artilharia',assists:'Garçons',apps:'Jogos/Nota média',conceded:'Gols sofridos',clean:'Jogos sem sofrer gols',gk_apps:'Jogos de goleiro'};
  for(const p of all.full){
    const x=R[p.id]||{goals:0,assists:0,apps:0,rs:0,conc:0,clean:0,gkapps:0};
    const pairs={goals:x.goals,assists:x.assists,apps:x.apps,conceded:x.conc,clean:x.clean,gk_apps:x.gkapps};
    for(const k of Object.keys(pairs))if(p[k]!==pairs[k])add(T[k],`jogador ${p.id}${names[p.id]?' ('+names[p.id]+')':''}: esperado ${pairs[k]}, tela ${p[k]}`);
    if(p.ga!==x.goals+x.assists)add('G/A',`jogador ${p.id}: esperado ${x.goals+x.assists}, tela ${p.ga}`);
    const nota=x.apps?+(x.rs/x.apps).toFixed(2):0;
    if(p.rating!==nota)add('Nota média',`jogador ${p.id}: esperado ${nota}, tela ${p.rating}`);
  }
  // 2) soma por clube contra o placar do clube (só clubes sem transferência de jogadores entre eles)
  const clubs=new Set(Object.keys(scored).map(Number));
  let clubsChecked=0;
  for(const c of clubs){
    const own=ms.filter(m=>m.home===c||m.away===c).length;
    const hdr=mk(c).matches;
    if(hdr!==own)add('jogos disputados',`clube ${c}: esperado ${own}, cabeçalho ${hdr}`);
    if(multi.has(c))continue;
    clubsChecked++;
    const rows=all.full.filter(p=>p.club_id===c);
    const exp={goals:scored[c]-ogFor[c],assists:assFor[c],conceded:against[c],clean:clean[c]||0};
    for(const k of Object.keys(exp))if(sum(rows,k)!==exp[k])add({goals:'Artilharia',assists:'Garçons',conceded:'Gols sofridos',clean:'Jogos sem sofrer gols'}[k]+' (soma do clube)',`clube ${c}: esperado ${exp[k]}, soma dos jogadores ${sum(rows,k)}`);
    if(sum(rows,'ga')!==exp.goals+exp.assists)add('G/A (soma do clube)',`clube ${c}: esperado ${exp.goals+exp.assists}, tela ${sum(rows,'ga')}`);
  }
  // jogos disputados total
  if(all.matches!==ms.length)add('jogos disputados',`total: esperado ${ms.length}, tela ${all.matches}`);
  const byComp={};
  for(const m of ms)(byComp[m.comp]??=[]).push(m);
  for(const [k,arr] of Object.entries(byComp)){
    const n=SQ.summarizeStats(arr,{curClub:id=>club[id],pname:()=>'',posOf:id=>pos[id],cname:()=>''}).matches;
    if(n!==arr.length)add('jogos disputados',`${k}: esperado ${arr.length}, tela ${n}`);
  }
  return {checked:{jogos:ms.length,clubes:clubs.size,clubes_com_soma_conferida:clubsChecked,jogadores:all.full.length,competicoes:Object.keys(byComp).length},mismatches:bad};
}

async function main(){
  const {Pool}=require('pg');
  const url=process.env.DATABASE_URL;
  if(!url){console.error('Defina DATABASE_URL (somente leitura).');process.exit(2);}
  const h=new URL(url).hostname;
  const pool=new Pool({connectionString:url,max:1,ssl:(process.env.PGSSL==='0'||h==='localhost')?false:{rejectUnauthorized:false}});
  try{
    let [room,season]=process.argv.slice(2).map(Number);
    if(!room){const r=await pool.query('SELECT id,season FROM rooms ORDER BY id LIMIT 1');room=r.rows[0].id;season=r.rows[0].season;}
    const r=await pool.query('SELECT m.id,c.name comp,m.home,m.away,m.hg,m.ag,m.details FROM matches m JOIN competitions c ON c.id=m.comp_id WHERE c.room_id=$1 AND c.season=$2 AND m.played ORDER BY m.id',[room,season]);
    const out=audit(r.rows);
    console.log('Conferido:',JSON.stringify(out.checked));
    const ks=Object.keys(out.mismatches);
    if(!ks.length)console.log('Nenhuma divergência.');
    for(const k of ks){console.log(`DIVERGÊNCIA ${k}: ${out.mismatches[k].length}`);out.mismatches[k].slice(0,10).forEach(s=>console.log('  -',s));}
    process.exitCode=ks.length?1:0;
  }finally{await pool.end();}
}
if(require.main===module)main().catch(e=>{console.error(e.message);process.exit(2);});
module.exports={audit};
