// Calendário global, chaveamento das copas (18 ou 20 times) e fase de liga europeia (30 times, 8 jogos em 8 jornadas).
const E=require('./europa');
const {leagueSchedule}=require('./leaguesched');

const LEAGUE_ROUNDS={pl:38,ll:38,sa:38};
const TURNO1_END={pl:19,ll:19,sa:19};
const UCL_SLOTS={pl:10,ll:10,sa:10};
const leagueRounds=k=>LEAGUE_ROUNDS[k];
const turno1End=k=>TURNO1_END[k];
const uclSlots=k=>UCL_SLOTS[k];

// 65 jornadas (ver DECISOES.md). Mid após a 29ª (3 ligas na R19, 8ª jornada europeia).
// As três ligas jogam 38 rodadas no mesmo ritmo. Rodada 1 permanece em 05/12 às 12:00 (Brasília).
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
 C('prelim',1);L(17);C('prelim',2);
 L(18);L(19);
 const midAfter=p.length; // 29
 EK('playoff',1);L(20);EK('playoff',2);L(21);
 EK('r16',1);L(22);EK('r16',2);L(23);
 C('r16',1);L(24);C('r16',2);L(25);
 EK('qf',1);L(26);EK('qf',2);L(27);
 C('qf',1);L(28);C('qf',2);
 EK('sf',1);L(29);EK('sf',2);L(30);
 C('sf',1);L(31);C('sf',2);
 for(let n=32;n<=36;n++)L(n);
 L(37);L(38);
 EK('final',1);C('final',1);C('final',2);
 return p.map((x,i)=>({...x,matchday:i+1,mid_after:i+1===midAfter}));
}
const PLAN=buildPlan();
const TOTAL_MD=PLAN.length;
const MID_MD=PLAN.find(s=>s.mid_after).matchday;

// Fase de liga europeia com 30 times, 8 jogos cada (4 casa, 4 fora), 8 jornadas
// (15 jogos por jornada, sem folga). 1-fatoração do K_30 (fatores 0..7) e
// equilíbrio de mando por inversão de caminho.
const EUROPE_N=30,EUROPE_LP_ROUNDS=8,EUROPE_GAMES=8;

function oneFactorEven(n,r){
 const pairs=[[n-1,r]];
 for(let k=1;k<n/2;k++)pairs.push([(r+k)%(n-1),(r-k+n-1)%(n-1)]);
 return pairs;
}

function europeIndexSchedule(){
 const N=EUROPE_N,R=EUROPE_LP_ROUNDS;
 const games=[],mds=[],homes=Array(N).fill(0);
 for(let r=0;r<R;r++){
  const md=oneFactorEven(N,r).map(([a,b])=>{
   let h,aw;
   if(((a+b+r)&1)===0){h=a;aw=b;}else{h=b;aw=a;}
   homes[h]++;
   const g=[h,aw];games.push(g);return g;
  });
  mds.push(md);
 }
 for(let iter=0;iter<2000;iter++){
  const over=homes.findIndex(x=>x>4),under=homes.findIndex(x=>x<4);
  if(over<0&&under<0)break;
  if(over<0||under<0)throw new Error('fase de liga 30: mando de campo desequilibrado');
  const prev=Array(N).fill(-1),q=[over];prev[over]=over;let found=-1;
  while(q.length){
   const u=q.shift();
   for(const g of games){
    if(g[0]!==u)continue;
    const v=g[1];if(prev[v]>=0)continue;prev[v]=u;
    if(homes[v]<4){found=v;q.length=0;break;}
    q.push(v);
   }
  }
  if(found<0)throw new Error('fase de liga 30: não deu para equilibrar mando de campo');
  let v=found;
  while(v!==over){
   const u=prev[v],g=games.find(x=>x[0]===u&&x[1]===v);
   if(!g)throw new Error('fase de liga 30: caminho de mando inválido');
   g[0]=v;g[1]=u;homes[u]--;homes[v]++;v=u;
  }
 }
 if(!homes.every(x=>x===4))throw new Error('fase de liga 30: mando de campo desequilibrado');
 return mds;
}

function europeLeaguePhase(clubs){
 if(clubs.length!==EUROPE_N)throw new Error('europe League phase: 30 clubes');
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
