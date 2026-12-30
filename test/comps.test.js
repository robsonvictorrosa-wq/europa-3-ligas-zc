const assert=require('assert');
const C=require('../comps');
const E=require('../europa');
const {leagueSchedule}=require('../leaguesched');

const ids30=[...Array(30)].map((_,i)=>i+1);
const mds=C.europeLeaguePhase(ids30);
assert.strictEqual(mds.length,8);
const seen=new Set(),homes=new Map(),cnt=new Map();
assert.ok(mds.every(md=>md.length===15));
assert.strictEqual(mds.reduce((s,md)=>s+md.length,0),120);
for(const md of mds){
  const play=new Set();
  for(const [h,a] of md){
    assert.notStrictEqual(h,a);
    const k=[h,a].sort().join(',');
    assert.ok(!seen.has(k),'jogo repetido');seen.add(k);
    assert.ok(!play.has(h)&&!play.has(a),'dois jogos na mesma jornada');play.add(h);play.add(a);
    cnt.set(h,(cnt.get(h)||0)+1);cnt.set(a,(cnt.get(a)||0)+1);
    homes.set(h,(homes.get(h)||0)+1);
  }
  assert.strictEqual(play.size,30);
}
assert.strictEqual(seen.size,120);
for(const id of ids30){assert.strictEqual(cnt.get(id),8);assert.strictEqual(homes.get(id),4);}
const ctry=id=>Math.floor((id-1)/10);
const vsCtry=new Map(ids30.map(id=>[id,[0,0,0]]));
const homeCtry=new Map(ids30.map(id=>[id,[0,0,0]]));
for(const md of mds) for(const [h,a] of md){
  assert.notStrictEqual(ctry(h),ctry(a),'jogo do mesmo país');
  vsCtry.get(h)[ctry(a)]++;vsCtry.get(a)[ctry(h)]++;
  homeCtry.get(h)[ctry(a)]++;
}
for(const id of ids30){
  const mine=ctry(id);
  for(let k=0;k<3;k++){
    if(k===mine){assert.strictEqual(vsCtry.get(id)[k],0);assert.strictEqual(homeCtry.get(id)[k],0);}
    else{assert.strictEqual(vsCtry.get(id)[k],4);assert.strictEqual(homeCtry.get(id)[k],2);}
  }
}
assert.throws(()=>C.europeLeaguePhase([...Array(29)].map((_,i)=>i+1)));

const clubs20=[...Array(20)].map((_,i)=>i+1);
const str20=new Map(clubs20.map((id,i)=>[id,20-i]));
const R20=leagueSchedule(clubs20,str20,7,{double:true});
assert.strictEqual(R20.length,38);
const H20=new Map();
for(const g of R20){assert.strictEqual(g.length,10);for(const [h] of g)H20.set(h,(H20.get(h)||0)+1);}
for(const id of clubs20)assert.strictEqual(H20.get(id),19);

const clubs18=[...Array(18)].map((_,i)=>i+1);
const str18=new Map(clubs18.map((id,i)=>[id,18-i]));
const R18=leagueSchedule(clubs18,str18,7,{double:true});
assert.strictEqual(R18.length,34);

assert.strictEqual(C.TOTAL_MD,67);
assert.strictEqual(C.MID_MD,29);
assert.deepStrictEqual(C.LEAGUE_ROUNDS,{pl:38,ll:38,sa:38});
assert.strictEqual(C.PLAN.filter(s=>s.kind==='league'&&s.rounds.pl).length,38);
assert.strictEqual(C.PLAN.filter(s=>s.kind==='league'&&s.rounds.sa).length,38);
assert.strictEqual(C.PLAN.filter(s=>s.kind==='europe_lp').length,8);
assert.strictEqual(C.PLAN.find(s=>s.kind==='league'&&s.rounds.sa===17).matchday,26);
assert.strictEqual(C.PLAN.find(s=>s.kind==='europe_lp'&&s.round===8).matchday,24);
assert.strictEqual(C.PLAN.filter(s=>s.kind==='league'&&s.rounds.pl&&!s.rounds.sa).length,0);
assert.strictEqual(C.PLAN.find(s=>s.kind==='league'&&s.rounds.sa===19).matchday,C.MID_MD);
assert.strictEqual(C.PLAN.filter(s=>s.kind==='europe_ko'&&s.stage==='playoff').length,2);
assert.strictEqual(C.PLAN.filter(s=>s.kind==='europe_ko'&&s.stage==='final').length,1);
{
  // Mistura (02/12/2026): copas e mata-mata europeu entre as rodadas da liga; só a final europeia depois da 38.
  const P=C.PLAN;
  const last38=P.find(s=>s.kind==='league'&&s.rounds.pl===38).matchday;
  const md=(kind,stage,leg)=>P.find(s=>s.kind===kind&&s.stage===stage&&(s.leg||0)===(leg||0)).matchday;
  const lpEnd=P.find(s=>s.kind==='europe_lp'&&s.round===8).matchday;
  // 30/12/2026: depois da final europeia vêm as Supercopas nacionais (jornada 66) e a Recopa Europeia (jornada 67).
  assert.strictEqual(P[P.length-3].kind,'europe_ko');
  assert.strictEqual(P[P.length-3].stage,'final');
  assert.strictEqual(P[P.length-3].matchday,last38+1,'a final europeia vem logo depois da rodada 38');
  assert.deepStrictEqual(P.slice(-2).map(s=>s.kind),['supercup','recopa']);
  assert.ok(P.filter(s=>s.matchday>last38).length===3);
  assert.ok(P.filter(s=>s.kind==='cup').every(s=>s.matchday<last38),'copas (final inclusive) antes da última rodada da liga');
  assert.ok(P.filter(s=>s.kind==='europe_ko'&&s.stage!=='final').every(s=>s.matchday<last38&&s.matchday>lpEnd),'mata-mata europeu só depois da fase de liga europeia');
  for(const [kind,list] of [['europe_ko',['playoff','r16','qf','sf']],['cup',['prelim','r16','qf','sf','final']]]){
    for(let i=0;i<list.length-1;i++){
      const volta=md(kind,list[i],2),ida=md(kind,list[i+1],1);
      assert.ok(ida-volta>=2,`${kind} ${list[i+1]} precisa de espaço depois de ${list[i]}`);
    }
    for(const st of list){
      const d=md(kind,st,2)-md(kind,st,1);
      assert.ok(d>=2,`${kind} ${st}: ida e volta com uma rodada no meio`);
    }
  }
  // espalhado: nenhuma sequência longa só de liga depois da janela do meio e KO a cada poucos jogos
  let run=0,maxRun=0;for(const s of P.filter(s=>s.matchday>C.MID_MD)){if(s.kind==='league'){run++;maxRun=Math.max(maxRun,run);}else run=0;}
  assert.ok(maxRun<=3,'no máximo 3 rodadas de liga seguidas depois da janela do meio');
  // o mid e a rodada 1 não mudam
  assert.strictEqual(P[0].kind,'league');assert.strictEqual(P[0].matchday,1);
}

const ranked=[...Array(30)].map((_,i)=>1000+i);
const po=C.europePlayoffPairs(ranked);
assert.deepStrictEqual(po[0],[1008,1023]);
assert.deepStrictEqual(po[7],[1015,1016]);

const seeded20=[...Array(20)].map((_,i)=>100+i);
const pre20=C.cupPairsPrelim(seeded20);
assert.deepStrictEqual(pre20,[[112,119],[113,118],[114,117],[115,116]]);
const r16_20=C.cupPairsR16(seeded20,[201,202,203,204]);
assert.deepStrictEqual(r16_20[0],[100,204]);
assert.deepStrictEqual(r16_20[3],[103,201]);
assert.deepStrictEqual(r16_20[4],[104,111]);

const seeded18=[...Array(18)].map((_,i)=>100+i);
const pre18=C.cupPairsPrelim(seeded18);
assert.deepStrictEqual(pre18,[[114,117],[115,116]]);
const r16_18=C.cupPairsR16(seeded18,[201,202]);
assert.deepStrictEqual(r16_18[0],[100,202]);
assert.deepStrictEqual(r16_18[1],[101,201]);

const CF=E.CF;
assert.strictEqual(CF.clubs.length,60);
assert.ok(CF.clubs.find(c=>c.name==='Inter'&&c.db==='Lombardia FC'));
assert.ok(CF.clubs.find(c=>c.name==='Frosinone Calcio'));
assert.ok(CF.clubs.find(c=>c.name==='Hull City'));
assert.ok(CF.clubs.find(c=>c.name==='Málaga CF'));
for(const n of ['US Lecce','AC Monza']) assert.ok(CF.clubs.find(c=>c.name===n),n+' deveria estar na Serie A');
assert.deepStrictEqual(CF.removed_clubs||[],[]);
assert.strictEqual(CF.clubs.filter(c=>c.league==='pl').length,20);
assert.strictEqual(CF.clubs.filter(c=>c.league==='ll').length,20);
assert.strictEqual(CF.clubs.filter(c=>c.league==='sa').length,20);
assert.strictEqual(CF.season1_europe.ucl.length,30);
assert.strictEqual(CF.season1_europe.el.length,30);
assert.ok(CF.season1_europe.ucl.includes('Torino FC'));
assert.ok(CF.season1_europe.ucl.includes('CA Osasuna'));
assert.ok(!CF.season1_europe.ucl.includes('Rayo Vallecano'));
assert.ok(CF.season1_europe.el.includes('Rayo Vallecano'));
assert.ok(CF.season1_europe.el.includes('AC Monza'));
assert.ok(CF.season1_europe.el.includes('US Lecce'));
assert.ok(CF.season1_europe.ucl.includes('Inter'));
assert.ok(CF.season1_europe.ucl.includes('Aston Villa'));
assert.ok(CF.season1_europe.ucl.includes('AFC Bournemouth'));
assert.ok(CF.season1_europe.el.includes('Crystal Palace'));
assert.ok(CF.initial_transfers.some(t=>t.player_id===255253&&t.to_db==='Frosinone Calcio'));
assert.ok(CF.initial_transfers.some(t=>t.name==='Leandro Trossard'&&t.to_db==='Málaga CF'));
assert.ok(!CF.initial_transfers.some(t=>t.name==='Bradley Barcola'));
assert.ok(!CF.initial_transfers.some(t=>/Benzema/i.test(t.name)));
assert.ok(CF.initial_transfers.some(t=>t.player_id===275298&&t.to_db==='Ipswich Town'));
assert.ok(CF.initial_transfers.some(t=>t.player_id===225645&&t.to_db==='Ipswich Town'));
assert.ok(CF.initial_transfers.some(t=>t.player_id===246147&&t.to_db==='Valencia CF'));
assert.ok(!CF.initial_transfers.some(t=>t.to_db==='Ipswich Town'&&(t.player_id===208722||t.player_id===209981)));
const RETURNED=[202126,235212,234577,247635,229558,225375,243580,212194,240638,204525,221697,177683];
for(const id of RETURNED) assert.ok(!CF.initial_transfers.some(t=>t.player_id===id),'sorteio devolvido '+id);
assert.ok(CF.initial_transfers.some(t=>t.player_id===215914&&t.to_db==='Coventry City'));
assert.ok(CF.initial_transfers.some(t=>t.player_id===224371&&t.to_db==='Coventry City'));

assert.strictEqual(CF.clubs.find(c=>c.name==='Valencia CF').budget,700e6);
assert.strictEqual(CF.clubs.find(c=>c.name==='Ipswich Town').budget,700e6);

assert.strictEqual(CF.clubs.find(c=>c.name==='Real Madrid').budget,0);
assert.strictEqual(CF.clubs.find(c=>c.name==='Arsenal').budget,0);
assert.strictEqual(CF.clubs.find(c=>c.name==='Málaga CF').budget,1000e6);
assert.strictEqual(CF.clubs.find(c=>c.name==='Venezia FC').budget,1000e6);

function tableOf(ids){return ids.map((club_id,i)=>({club_id,pos:i+1}));}
function leagueIds(prefix,n){return [...Array(n)].map((_,i)=>prefix*100+(i+1));}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,20);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:pl[0],cups:{pl:pl[2],ll:ll[0],sa:sa[4]}}});
 assert.deepStrictEqual(q.ucl,pl.slice(0,10).concat(ll.slice(0,10),sa.slice(0,10)));
 assert.strictEqual(q.ucl.length,30);assert.strictEqual(q.el.length,30);
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,20);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:ll[0],cups:{pl:pl[14],ll:ll[1],sa:sa[3]}}});
 assert.ok(q.ucl.includes(pl[14]));
 assert.ok(!q.ucl.includes(pl[9]),'10º da Premier sai');
 assert.ok(q.el.includes(pl[9]));
 assert.strictEqual(q.ucl.filter(id=>pl.includes(id)).length,10);
 assert.strictEqual(q.el.filter(id=>pl.includes(id)).length,10);
 assert.strictEqual(q.ucl.length,30);
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,20);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:pl[11],cups:{pl:pl[14],ll:ll[0],sa:sa[0]}}});
 assert.ok(q.ucl.includes(pl[11])&&q.ucl.includes(pl[14]));
 assert.ok(!q.ucl.includes(pl[8])&&!q.ucl.includes(pl[9]),'9º e 10º saem');
 assert.strictEqual(q.ucl.filter(id=>pl.includes(id)).length,10);
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,20);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:pl[12],cups:{pl:pl[12],ll:ll[0],sa:sa[0]}}});
 assert.ok(q.ucl.includes(pl[12]));
 assert.ok(!q.ucl.includes(pl[9]));
 assert.ok(q.ucl.includes(pl[8]),'9º permanece (só uma vaga extra)');
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,20);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:pl[9],cups:{pl:pl[14],ll:ll[0],sa:sa[0]}}});
 assert.ok(q.ucl.includes(pl[9]),'10º campeão da Champions permanece');
 assert.ok(q.ucl.includes(pl[14]));
 assert.ok(!q.ucl.includes(pl[8]),'9º cede a vaga');
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,20);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:ll[0],cups:{pl:pl[0],ll:ll[0],sa:sa[14]}}});
 assert.ok(q.ucl.includes(sa[14]));
 assert.ok(!q.ucl.includes(sa[9]),'10º da Serie A sai');
 assert.strictEqual(q.ucl.filter(id=>sa.includes(id)).length,10);
}

console.log('comps.test.js OK');
