// Calendário global, chaveamento das copas (18 ou 20 times) e fase de liga europeia (30 times, 8 jogos em 8 jornadas).
const E=require('./europa');
const {leagueSchedule}=require('./leaguesched');

const LEAGUE_ROUNDS={pl:38,ll:38,sa:38};
const TURNO1_END={pl:19,ll:19,sa:19};
const UCL_SLOTS={pl:10,ll:10,sa:10};
const leagueRounds=k=>LEAGUE_ROUNDS[k];
const turno1End=k=>TURNO1_END[k];
const uclSlots=k=>UCL_SLOTS[k];

// 67 jornadas (65 + Supercopas + Recopa; ver DECISOES.md). Mid após a 29ª (3 ligas na R19, 8ª jornada europeia).
// Copas e mata-mata europeu ficam entre as rodadas da liga; só a final europeia vem depois da rodada 38.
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
 // Depois da janela do meio (02/12/2026, pedido do Robson): copas nacionais e mata-mata europeu (até a semi)
 // misturados com as rodadas 20–38. Só a final europeia fica depois da rodada 38. Cada fase tem pelo menos
 // uma rodada de liga antes da seguinte (tempo de definir os confrontos). Cada dia (2 jornadas) junta uma
 // jornada de mata-mata com uma da liga, para só os times ainda vivos jogarem duas vezes no mesmo dia.
 EK('playoff',1);L(20);EK('playoff',2);L(21);L(22);
 EK('r16',1);L(23);EK('r16',2);L(24);
 C('r16',1);L(25);C('r16',2);L(26);
 EK('qf',1);L(27);EK('qf',2);L(28);
 C('qf',1);L(29);C('qf',2);L(30);
 EK('sf',1);L(31);EK('sf',2);L(32);
 C('sf',1);L(33);C('sf',2);L(34);L(35);
 C('final',1);L(36);C('final',2);L(37);L(38);
 EK('final',1);
 // 30/12/2026 (Robson): Supercopas nacionais (campeão da liga x campeão da copa de cada país) e Recopa Europeia
 // (campeão da Champions x campeão da Europa League), jogo único em campo neutro, depois da final europeia.
 p.push({kind:'supercup',stage:'final',leg:1,label:'Supercopas nacionais'});
 p.push({kind:'recopa',stage:'final',leg:1,label:'Recopa Europeia'});
 return p.map((x,i)=>({...x,matchday:i+1,mid_after:i+1===midAfter}));
}
const PLAN=buildPlan();
const TOTAL_MD=PLAN.length;
const MID_MD=PLAN.find(s=>s.mid_after).matchday;

// Fase de liga europeia com 30 times (10 de cada um de 3 países). Cada time
// joga 8 partidas: 4 contra cada um dos outros 2 países, 4 em casa e 4 fora
// (2 e 2 contra cada país). 8 jornadas de 15 jogos, sem confronto do mesmo
// país e sem repetir adversário. Emparelhamento cíclico determinístico com
// deslocamentos 1, 3, 6 e 8 (espalha o over) e equilíbrio de mando por
// inversão de caminho e de ciclo.
const EUROPE_N=30,EUROPE_LP_ROUNDS=8,EUROPE_GAMES=8;
const EUROPE_CROSS_SHIFTS=[1,3,6,8];

function europeOppGraph(){
 const N=EUROPE_N,opp=Array.from({length:N},()=>new Set());
 const add=(a,b)=>{opp[a].add(b);opp[b].add(a);};
 for(let i=0;i<10;i++){
  for(const d of EUROPE_CROSS_SHIFTS){
   add(i,10+((i+d)%10));
   add(i,20+((i+d)%10));
   add(10+i,20+((i+d)%10));
  }
 }
 return opp;
}

function europeMatchRound(opp,used){
 const N=EUROPE_N;
 const U=Array.from({length:N},()=>[]);
 for(let i=0;i<N;i++) for(const j of opp[i]) if(j>i&&!used[i].has(j)){U[i].push(j);U[j].push(i);}
 const taken=new Uint8Array(N),picks=[];
 function rec(){
  if(picks.length===N/2)return true;
  let v=-1,best=99;
  for(let i=0;i<N;i++) if(!taken[i]){
   let deg=0;for(const j of U[i]) if(!taken[j])deg++;
   if(deg<best){best=deg;v=i;}
  }
  if(v<0)return true;
  if(best===0)return false;
  const cand=U[v].filter(j=>!taken[j]).sort((a,b)=>a-b);
  for(const j of cand){
   taken[v]=taken[j]=1;picks.push([v,j]);
   if(rec())return true;
   picks.pop();taken[v]=taken[j]=0;
  }
  return false;
 }
 return rec()?picks:null;
}

function europeBalanceHomes(mds){
 const N=EUROPE_N,ctry=i=>Math.floor(i/10);
 const games=[],homes=Array(N).fill(0);
 const homeVs=Array.from({length:N},()=>[0,0,0]);
 const oriented=mds.map((md,r)=>md.map(([a,b])=>{
  let h,aw;
  if(((a+b+r)&1)===0){h=a;aw=b;}else{h=b;aw=a;}
  homes[h]++;homeVs[h][ctry(aw)]++;
  const g=[h,aw];games.push(g);return g;
 }));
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
   g[0]=v;g[1]=u;homes[u]--;homes[v]++;
   homeVs[u][ctry(v)]--;homeVs[v][ctry(u)]++;
   v=u;
  }
 }
 if(!homes.every(x=>x===4))throw new Error('fase de liga 30: mando de campo desequilibrado');
 const imbOf=hv=>{
  let s=0;
  for(let i=0;i<N;i++){
   const c=ctry(i);
   for(let k=0;k<3;k++) if(k!==c)s+=Math.abs(hv[i][k]-2);
  }
  return s;
 };
 const adj=u=>{const out=[];for(const g of games) if(g[0]===u) out.push(g[1]);return out.sort((a,b)=>a-b);};
 let guard=0;
 while(imbOf(homeVs)>0&&guard++<2000){
  let applied=false;
  function dfs(start,u,path,seen){
   for(const v of adj(u)){
    if(v===start&&path.length>=2){
     const hv=homeVs.map(x=>x.slice());
     for(let i=0;i<path.length;i++){
      const a=path[i],b=path[(i+1)%path.length];
      hv[a][ctry(b)]--;hv[b][ctry(a)]++;
     }
     if(imbOf(hv)<imbOf(homeVs)){
      for(let i=0;i<path.length;i++){
       const a=path[i],b=path[(i+1)%path.length];
       const g=games.find(x=>x[0]===a&&x[1]===b);
       if(!g)throw new Error('fase de liga 30: ciclo de mando inválido');
       g[0]=b;g[1]=a;
       homeVs[a][ctry(b)]--;homeVs[b][ctry(a)]++;
      }
      return true;
     }
     continue;
    }
    if(seen.has(v)||path.length>=10)continue;
    seen.add(v);path.push(v);
    if(dfs(start,v,path,seen))return true;
    path.pop();seen.delete(v);
   }
   return false;
  }
  for(let s=0;s<N&&!applied;s++) applied=dfs(s,s,[s],new Set([s]));
  if(!applied)break;
 }
 if(!homes.every(x=>x===4))throw new Error('fase de liga 30: mando de campo desequilibrado');
 if(imbOf(homeVs)!==0)throw new Error('fase de liga 30: mando por país desequilibrado');
 return oriented;
}

function europeIndexSchedule(){
 const N=EUROPE_N,opp=europeOppGraph(),used=Array.from({length:N},()=>new Set()),mds=[];
 for(let r=0;r<EUROPE_LP_ROUNDS;r++){
  const g=europeMatchRound(opp,used);
  if(!g)throw new Error('fase de liga 30: não fechou a jornada '+(r+1)+' sem jogos do mesmo país');
  mds.push(g);
  for(const [h,a] of g){used[h].add(a);used[a].add(h);}
 }
 return europeBalanceHomes(mds);
}

function europeCountries(clubs,countryOf){
 if(countryOf==null)return clubs.map((_,i)=>Math.floor(i/10));
 return clubs.map((id,i)=>{
  if(typeof countryOf==='function')return countryOf(id,i);
  if(Array.isArray(countryOf)&&countryOf.length===clubs.length)return countryOf[i];
  if(countryOf instanceof Map)return countryOf.get(id);
  return countryOf[id];
 });
}

function europePack(clubs,countryOf){
 const keys=europeCountries(clubs,countryOf);
 if(keys.some(k=>k==null||k===''))throw new Error('fase de liga 30: país ausente');
 const uniq=[];
 for(const k of keys) if(!uniq.includes(k)) uniq.push(k);
 if(uniq.length!==3)throw new Error('fase de liga 30: são precisos 3 países');
 const groups=uniq.map(k=>clubs.filter((_,i)=>keys[i]===k));
 if(!groups.every(g=>g.length===10))throw new Error('fase de liga 30: 10 clubes por país');
 return groups.flat();
}

function europeLeaguePhase(clubs,countryOf){
 if(!clubs||clubs.length!==EUROPE_N)throw new Error('europe League phase: 30 clubes');
 const packed=europePack(clubs,countryOf);
 return europeIndexSchedule().map(games=>games.map(([h,a])=>[packed[h],packed[a]]));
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
