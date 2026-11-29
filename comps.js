// Calendário global, chaveamento das copas (18 ou 20 times) e fase de liga europeia (29 times, 8 jogos em 9 jornadas).
const E=require('./europa');
const {leagueSchedule}=require('./leaguesched');

const LEAGUE_ROUNDS={pl:38,ll:38,sa:34};
const TURNO1_END={pl:19,ll:19,sa:17};
const UCL_SLOTS={pl:10,ll:10,sa:9};
const leagueRounds=k=>LEAGUE_ROUNDS[k];
const turno1End=k=>TURNO1_END[k];
const uclSlots=k=>UCL_SLOTS[k];

// 66 jornadas (ver DECISOES.md). Mid após a 30ª (PL/LL R19, Serie A R17, 9ª jornada europeia).
// Depois da 17ª e da 34ª da Serie A, um dia só com Premier e La Liga (2 jornadas) para elas completarem 38 rodadas.
function buildPlan(){
 const p=[];
 const L=(rounds,keys=['pl','ll','sa'])=>{
  const r={};
  if(typeof rounds==='number') keys.forEach(k=>r[k]=rounds);
  else Object.assign(r,rounds);
  const nums=[...new Set(Object.values(r))];
  const who=keys.length===3?'Liga nacional':'Premier League e La Liga';
  const label=nums.length===1?`${who} – rodada ${nums[0]}`:`${who} – rodadas ${keys.map(k=>k.toUpperCase()+' '+r[k]).join(', ')}`;
  p.push({kind:'league',rounds:r,round:r.pl||r.ll||r.sa,label});
 };
 const U=(n)=>p.push({kind:'europe_lp',round:n,label:`Fase de liga europeia – jornada ${n}`});
 const EK=(st,leg)=>p.push({kind:'europe_ko',stage:st,leg,label:`${E.STAGE_NAMES[st]} europeia`+(st==='final'?'':(leg===1?' (ida)':' (volta)'))});
 const C=(st,leg)=>p.push({kind:'cup',stage:st,leg,label:`Copa nacional – ${E.STAGE_NAMES[st]}`+(leg===1?' (ida)':' (volta)')});
 for(let i=0;i<8;i++){L(2*i+1);L(2*i+2);U(i+1);}
 C('prelim',1);L(17);C('prelim',2);U(9);
 L({pl:18,ll:18},['pl','ll']);L({pl:19,ll:19},['pl','ll']);
 const midAfter=p.length; // 30
 const pll=n=>({pl:n,ll:n,sa:n-2}); // PL/LL 20–36 acompanham SA 18–34
 EK('playoff',1);L(pll(20));EK('playoff',2);L(pll(21));
 EK('r16',1);L(pll(22));EK('r16',2);L(pll(23));
 C('r16',1);L(pll(24));C('r16',2);L(pll(25));
 EK('qf',1);L(pll(26));EK('qf',2);L(pll(27));
 C('qf',1);L(pll(28));C('qf',2);
 EK('sf',1);L(pll(29));EK('sf',2);L(pll(30));
 C('sf',1);L(pll(31));C('sf',2);
 for(let n=32;n<=36;n++)L(pll(n));
 L({pl:37,ll:37},['pl','ll']);L({pl:38,ll:38},['pl','ll']);
 EK('final',1);C('final',1);C('final',2);
 return p.map((x,i)=>({...x,matchday:i+1,mid_after:i+1===midAfter}));
}
const PLAN=buildPlan();
const TOTAL_MD=PLAN.length;
const MID_MD=PLAN.find(s=>s.mid_after).matchday;

// Fase de liga europeia com 29 times, 8 jogos cada (4 casa, 4 fora), 9 jornadas
// (8 de 13 jogos + 1 de 12; cada time folga 1 vez). Grafo circulante C_29(1,2,3,4):
// cada um enfrenta ±1,±2,±3,±4; manda em casa contra +d (d=1..4). As folgas e o
// emparelhamento saem de um algoritmo determinístico (padrão de folgas + matching exato).
const EUROPE_N=29,EUROPE_LP_ROUNDS=9,EUROPE_GAMES=8;

function* byeAssignments29(){
 const N=29;
 for(let a=0;a<9;a++) for(let c=0;c<N;c++){
  const b=Array(N).fill(-1);
  const r5=(8+a)%9;
  for(let t=0;t<5;t++) b[(c+t)%N]=r5;
  let k=0;
  for(let t=0;t<N;t++) if(b[t]<0){b[t]=Math.floor(k/3);if(b[t]>=r5)b[t]++;k++;}
  const cnt=Array(9).fill(0);b.forEach(x=>cnt[x]++);
  if(cnt.every((n,i)=>i===r5?n===5:n===3)) yield b;
 }
}

function matchRound29(r,byeRound,used){
 const N=29,D=4;
 const active=[...Array(N).keys()].filter(t=>byeRound[t]!==r);
 const need=active.length/2;
 const n=active.length,idx=new Map(active.map((t,i)=>[t,i]));
 const U=Array.from({length:n},()=>[]);
 for(const t of active){
  for(let d=1;d<=D;d++){
   const j=(t+d)%N;if(!idx.has(j)||used[t].has(j))continue;
   const e={to:idx.get(j),h:t,a:j};
   U[idx.get(t)].push(e);U[e.to].push({to:idx.get(t),h:t,a:j});
  }
 }
 const taken=new Uint8Array(n),picks=[];
 function rec(){
  if(picks.length===need)return true;
  let v=-1,best=99;
  for(let i=0;i<n;i++) if(!taken[i]){
   let deg=0;for(const e of U[i]) if(!taken[e.to])deg++;
   if(deg<best){best=deg;v=i;}
  }
  if(v<0)return true;
  if(best===0)return false;
  for(const e of U[v]){
   if(taken[e.to])continue;
   taken[v]=taken[e.to]=1;picks.push(e);
   if(rec())return true;
   picks.pop();taken[v]=taken[e.to]=0;
  }
  return false;
 }
 if(!rec())return null;
 return picks.map(e=>[e.h,e.a]);
}

function europeIndexSchedule(){
 const N=29;
 for(const bye of byeAssignments29()){
  const used=Array.from({length:N},()=>new Set());
  const mds=[];let ok=true;
  for(let r=0;r<9;r++){
   const games=matchRound29(r,bye,used);
   if(!games){ok=false;break;}
   mds.push(games);
   for(const [h,a] of games){used[h].add(a);used[a].add(h);}
  }
  if(ok)return mds;
 }
 throw new Error('fase de liga 29: nenhum padrão de folgas fechou o calendário');
}

function europeLeaguePhase(clubs){
 if(clubs.length!==EUROPE_N)throw new Error('europe League phase: 29 clubes');
 return europeIndexSchedule().map(games=>games.map(([h,a])=>[clubs[h],clubs[a]]));
}

// Copa: 20 times (preliminar 13×20 … 16×17) ou 18 (15×18 e 16×17). Todas as fases ida e volta; o melhor joga a volta em casa.
function cupPairsPrelim(seeded){
 if(seeded.length===20) return [[seeded[12],seeded[19]],[seeded[13],seeded[18]],[seeded[14],seeded[17]],[seeded[15],seeded[16]]];
 if(seeded.length===18) return [[seeded[14],seeded[17]],[seeded[15],seeded[16]]];
 throw new Error('copa nacional: 18 ou 20 clubes');
}
function cupPairsR16(seeded,prelimWinners){
 const w=prelimWinners;
 if(seeded.length===20) return [
  [seeded[0],w[3]], // 1 vs W16/17
  [seeded[1],w[2]], // 2 vs W15/18
  [seeded[2],w[1]], // 3 vs W14/19
  [seeded[3],w[0]], // 4 vs W13/20
  [seeded[4],seeded[11]],
  [seeded[5],seeded[10]],
  [seeded[6],seeded[9]],
  [seeded[7],seeded[8]]
 ];
 if(seeded.length===18) return [
  [seeded[0],w[1]],
  [seeded[1],w[0]],
  [seeded[2],seeded[13]],
  [seeded[3],seeded[12]],
  [seeded[4],seeded[11]],
  [seeded[5],seeded[10]],
  [seeded[6],seeded[9]],
  [seeded[7],seeded[8]]
 ];
 throw new Error('copa nacional: 18 ou 20 clubes');
}
function twoLegs(pairs,tie0=0,betterFirst=true){
 const ida=[],volta=[];
 pairs.forEach((pr,i)=>{
  const [b,w]=betterFirst?pr:[pr[0],pr[1]];
  ida.push({home:w,away:b,leg:1,tie:tie0+i});
  volta.push({home:b,away:w,leg:2,tie:tie0+i});
 });
 return {ida,volta};
}

function nationalSchedules(clubsByLeague,strength,seed=1){
 const out={};
 for(const [k,ids] of Object.entries(clubsByLeague)){
  out[k]=leagueSchedule(ids,strength,seed+k.charCodeAt(0)+k.charCodeAt(1),{double:true});
 }
 return out;
}

function europePlayoffPairs(ranked){
 const p=[];for(let i=0;i<8;i++)p.push([ranked[8+i],ranked[23-i]]);
 return p;
}
function europeR16Pairs(top8,playoffWinners){
 return top8.map((id,i)=>[id,playoffWinners[7-i]]);
}
function europeQfPairs(r16Winners){
 const w=r16Winners;
 return [[w[0],w[7]],[w[3],w[4]],[w[1],w[6]],[w[2],w[5]]];
}

module.exports={PLAN,TOTAL_MD,MID_MD,LEAGUE_ROUNDS,TURNO1_END,UCL_SLOTS,leagueRounds,turno1End,uclSlots,
 EUROPE_N,EUROPE_LP_ROUNDS,EUROPE_GAMES,buildPlan,europeLeaguePhase,europeIndexSchedule,
 cupPairsPrelim,cupPairsR16,europePlayoffPairs,europeR16Pairs,europeQfPairs,twoLegs,nationalSchedules};
