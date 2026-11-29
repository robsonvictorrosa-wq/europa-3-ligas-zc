// Europa 3 Ligas ZC – 58 clubes (Premier League e La Liga com 20, Serie A com 18), copas nacionais e duas europeias.
const CF=JSON.parse(require('fs').readFileSync(__dirname+'/config/europa.json','utf8'));
const CFG={
 NAME:CF.name,
 LEAGUE_ROUNDS:{pl:38,ll:38,sa:34},
 TURNO1_END:{pl:19,ll:19,sa:17},
 UCL_SLOTS:{pl:10,ll:10,sa:9},
 EUROPE_N:29,
 EUROPE_LP:8,
 EUROPE_KO_FROM:8,
 KO_TWO_LEGS:true,
 FINAL_SINGLE:true,
 CUP_FINAL_TWO_LEGS:true,
 DIRECT:8
};
let CLUBS=[];
const loadClubs=uni=>{CLUBS=uni.prepare('SELECT club_id FROM lib_clubs ORDER BY ord').all().map(x=>x.club_id);return CLUBS;};
const VPOS=['GOL','LD','ZAG','ZAG','LE','VOL','MC','MEI','PD','PE','ATA','GOL','ZAG','MC','ATA','LE'];
const virtualSquad=clubId=>VPOS.map((pos,i)=>({id:-(clubId*100+i+1),name:'Provisório '+pos+(i>=11?' (res.)':''),primary_position:pos,positions:[pos],overall:CF.placeholder_ovr,age:25,stats:{},virtual:true}));
const STAGE_NAMES={
 league:'Fase de liga',lp:'Fase de liga',prelim:'Preliminar',playoff:'Repescagem',r16:'Oitavas de final',
 qf:'Quartas de final',sf:'Semifinal',final:'Final'
};
const N_CLUBS=CF.clubs.length;
const LEAGUES=CF.leagues;
const leagueRounds=k=>CFG.LEAGUE_ROUNDS[k];
const turno1End=k=>CFG.TURNO1_END[k];
const uclSlots=k=>CFG.UCL_SLOTS[k];
function clubsOf(key){return CF.clubs.filter(c=>c.league===key);}
function standings(matches,clubIds,nameOf=id=>String(id),pen,opts){
 const side=opts?.side||null,r0=opts?.roundFrom||0,r1=opts?.roundTo||1e9,useZones=opts?.zones===true,zones=opts?.zoneFn;
 const T={};clubIds.forEach(id=>T[id]={club_id:id,name:nameOf(id),j:0,v:0,e:0,d:0,gp:0,gc:0,pts:-(pen?.get(id)||0),penalty:pen?.get(id)||0,form:[]});
 for(const m of [...matches].filter(m=>m.played&&(m.stage||'league')==='league'&&(+m.round||0)>=r0&&(+m.round||0)<=r1).sort((a,b)=>a.round-b.round)){
  const sides=side==='home'?[[m.home,m.hg,m.ag]]:side==='away'?[[m.away,m.ag,m.hg]]:[[m.home,m.hg,m.ag],[m.away,m.ag,m.hg]];
  for(const [id,f,g] of sides){const t=T[id];if(!t)continue;t.j++;t.gp+=f;t.gc+=g;if(f>g){t.v++;t.pts+=3;t.form.push('V')}else if(f===g){t.e++;t.pts++;t.form.push('E')}else{t.d++;t.form.push('D')}}}
 return Object.values(T).map(t=>({...t,sg:t.gp-t.gc,form:t.form.slice(-5)})).sort((a,b)=>b.pts-a.pts||b.v-a.v||b.sg-a.sg||b.gp-a.gp||a.name.localeCompare(b.name,'pt')).map((t,i)=>({...t,pos:i+1,zone:useZones&&zones?zones(i+1):null}));
}
function penalties(r=Math.random){let a=0,b=0;for(let i=0;i<5;i++){if(r()<.75)a++;if(a>b+(5-i))break;if(r()<.75)b++;if(b>a+(4-i)||a>b+(4-i))break;}
 while(a===b){const x=r()<.75,y=r()<.75;a+=x;b+=y;}return [a,b];}
function winners(prev,stage){return prev.filter(m=>m.stage===stage&&m.winner).map(m=>({club:m.winner,tie:m.tie}));}
function decideTie(ms,last,r=Math.random){const a=last.home,b=last.away;let ga=0,gb=0;for(const m of ms){if(m.home===a){ga+=m.hg;gb+=m.ag}else{ga+=m.ag;gb+=m.hg}}
 if(ga!==gb)return {winner:ga>gb?a:b,agg:[ga,gb],pens:null};const p=penalties(r);return {winner:p[0]>p[1]?a:b,agg:[ga,gb],pens:p.join('-')};}
// Qualificação europeia. season=1: os 10 (Premier e La Liga) ou 9 (Serie A) de maior média do elenco completo.
// Da 2ª em diante: top 10/10/9 da tabela, com vaga garantida na Champions para o campeão da Champions
// e o campeão da copa nacional de cada país. Quem está fora do corte toma a vaga do último classificado
// da liga dele (e do anterior, se forem dois), pulando quem já tiver vaga garantida. Sempre 29/29.
function qualifyEurope(opts={}){
 const {season=1,tables=null,uni=null,champions=null}=opts;
 const ucl=[],el=[];
 const cups=champions?.cups||{};
 const uclChamp=champions?.ucl||null;
 for(const lg of LEAGUES){
  const slots=uclSlots(lg.key);
  const need=lg.n||(lg.key==='sa'?18:20);
  let ordered;
  if(season>1&&tables&&tables[lg.key]&&tables[lg.key].length>=need){
   ordered=tables[lg.key].slice().sort((a,b)=>a.pos-b.pos).map(x=>x.club_id);
   const g=[];
   const cupW=cups[lg.key]||null;
   if(cupW&&ordered.includes(cupW))g.push(cupW);
   if(uclChamp&&uclChamp!==cupW&&ordered.includes(uclChamp))g.push(uclChamp);
   const top=ordered.slice(0,slots);
   const guaranteed=new Set(g);
   const outside=g.filter(id=>!top.includes(id));
   const dropped=[];
   if(outside.length){
    for(let i=top.length-1;i>=0&&dropped.length<outside.length;i--){
     if(!guaranteed.has(top[i]))dropped.push(top[i]);
    }
   }
   const drop=new Set(dropped);
   const kept=top.filter(id=>!drop.has(id));
   ucl.push(...kept,...outside);
   el.push(...ordered.filter(id=>!kept.includes(id)&&!outside.includes(id)));
  }else{
   const rows=(uni?uni.prepare('SELECT club_id,ovr_all,ovr18,ovr11 FROM lib_clubs WHERE league_key=? ORDER BY ovr_all DESC, ovr18 DESC, ovr11 DESC, name').all(lg.key):clubsOf(lg.key).sort((a,b)=>(b.ovr_all-a.ovr_all)||(b.ovr18-a.ovr18)||(b.ovr11-a.ovr11)||a.name.localeCompare(b.name,'pt')).map(c=>({club_id:c.id})));
   ordered=rows.map(r=>r.club_id??r.id);
   ucl.push(...ordered.slice(0,slots));
   el.push(...ordered.slice(slots,need));
  }
 }
 return {ucl,el};
}
const leagueZone=(pos,key)=>pos<=uclSlots(key||'sa')?'ucl':'el';
module.exports={CFG,CF,N_CLUBS,get CLUBS(){return CLUBS},loadClubs,virtualSquad,STAGE_NAMES,LEAGUES,
 leagueRounds,turno1End,uclSlots,LEAGUE_ROUNDS:k=>leagueRounds(k),TURNO1_END:k=>turno1End(k),
 clubsOf,standings,penalties,winners,decideTie,qualifyEurope,leagueZone};
