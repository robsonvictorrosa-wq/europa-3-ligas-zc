const assert=require('assert');
const C=require('../comps');
const E=require('../europa');
const {leagueSchedule}=require('../leaguesched');

const ids29=[...Array(29)].map((_,i)=>i+1);
const mds=C.europeLeaguePhase(ids29);
assert.strictEqual(mds.length,9);
const seen=new Set(),homes=new Map(),cnt=new Map();
const lens=mds.map(md=>md.length).sort((a,b)=>a-b);
assert.deepStrictEqual(lens,[12,13,13,13,13,13,13,13,13]);
assert.strictEqual(mds.reduce((s,md)=>s+md.length,0),116);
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
  assert.ok(play.size===24||play.size===26);
}
assert.strictEqual(seen.size,116);
for(const id of ids29){assert.strictEqual(cnt.get(id),8);assert.strictEqual(homes.get(id),4);}
assert.throws(()=>C.europeLeaguePhase([...Array(27)].map((_,i)=>i+1)));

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

assert.strictEqual(C.TOTAL_MD,66);
assert.strictEqual(C.MID_MD,30);
assert.deepStrictEqual(C.LEAGUE_ROUNDS,{pl:38,ll:38,sa:34});
assert.strictEqual(C.PLAN.filter(s=>s.kind==='league'&&s.rounds.pl).length,38);
assert.strictEqual(C.PLAN.filter(s=>s.kind==='league'&&s.rounds.sa).length,34);
assert.strictEqual(C.PLAN.filter(s=>s.kind==='europe_lp').length,9);
assert.strictEqual(C.PLAN.find(s=>s.kind==='league'&&s.rounds.sa===17).matchday,26);
assert.strictEqual(C.PLAN.find(s=>s.kind==='europe_lp'&&s.round===9).matchday,28);
const pllOnly=C.PLAN.filter(s=>s.kind==='league'&&s.rounds.pl&&!s.rounds.sa);
assert.deepStrictEqual(pllOnly.map(s=>s.rounds.pl),[18,19,37,38]);
assert.strictEqual(pllOnly[1].matchday,C.MID_MD); // R19 no dia da janela do meio
assert.strictEqual(C.PLAN.filter(s=>s.kind==='europe_ko'&&s.stage==='playoff').length,2);
assert.strictEqual(C.PLAN.filter(s=>s.kind==='europe_ko'&&s.stage==='final').length,1);

const ranked=[...Array(29)].map((_,i)=>1000+i);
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
assert.strictEqual(CF.clubs.length,58);
assert.ok(CF.clubs.find(c=>c.name==='Inter'&&c.db==='Lombardia FC'));
assert.ok(CF.clubs.find(c=>c.name==='Frosinone Calcio'));
assert.ok(CF.clubs.find(c=>c.name==='Hull City'));
assert.ok(CF.clubs.find(c=>c.name==='Málaga CF'));
for(const n of ['US Lecce','AC Monza']){
  assert.ok(!CF.clubs.find(c=>c.name===n),n+' deveria ter saído');
  assert.ok((CF.removed_clubs||[]).some(c=>c.name===n));
}
assert.strictEqual(CF.clubs.filter(c=>c.league==='pl').length,20);
assert.strictEqual(CF.clubs.filter(c=>c.league==='ll').length,20);
assert.strictEqual(CF.clubs.filter(c=>c.league==='sa').length,18);
assert.strictEqual(CF.season1_europe.ucl.length,29);
assert.strictEqual(CF.season1_europe.el.length,29);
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
assert.strictEqual(CF.clubs.find(c=>c.name==='Valencia CF').budget,700e6);
assert.strictEqual(CF.clubs.find(c=>c.name==='Ipswich Town').budget,700e6);

assert.strictEqual(CF.clubs.find(c=>c.name==='Real Madrid').budget,0);
assert.strictEqual(CF.clubs.find(c=>c.name==='Arsenal').budget,0);
assert.strictEqual(CF.clubs.find(c=>c.name==='Málaga CF').budget,1000e6);
assert.strictEqual(CF.clubs.find(c=>c.name==='Venezia FC').budget,1000e6);

function tableOf(ids){return ids.map((club_id,i)=>({club_id,pos:i+1}));}
function leagueIds(prefix,n){return [...Array(n)].map((_,i)=>prefix*100+(i+1));}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,18);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:pl[0],cups:{pl:pl[2],ll:ll[0],sa:sa[4]}}});
 assert.deepStrictEqual(q.ucl,pl.slice(0,10).concat(ll.slice(0,10),sa.slice(0,9)));
 assert.strictEqual(q.ucl.length,29);assert.strictEqual(q.el.length,29);
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,18);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:ll[0],cups:{pl:pl[14],ll:ll[1],sa:sa[3]}}});
 assert.ok(q.ucl.includes(pl[14]));
 assert.ok(!q.ucl.includes(pl[9]),'10º da Premier sai');
 assert.ok(q.el.includes(pl[9]));
 assert.strictEqual(q.ucl.filter(id=>pl.includes(id)).length,10);
 assert.strictEqual(q.el.filter(id=>pl.includes(id)).length,10);
 assert.strictEqual(q.ucl.length,29);
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,18);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:pl[11],cups:{pl:pl[14],ll:ll[0],sa:sa[0]}}});
 assert.ok(q.ucl.includes(pl[11])&&q.ucl.includes(pl[14]));
 assert.ok(!q.ucl.includes(pl[8])&&!q.ucl.includes(pl[9]),'9º e 10º saem');
 assert.strictEqual(q.ucl.filter(id=>pl.includes(id)).length,10);
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,18);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:pl[12],cups:{pl:pl[12],ll:ll[0],sa:sa[0]}}});
 assert.ok(q.ucl.includes(pl[12]));
 assert.ok(!q.ucl.includes(pl[9]));
 assert.ok(q.ucl.includes(pl[8]),'9º permanece (só uma vaga extra)');
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,18);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:pl[9],cups:{pl:pl[14],ll:ll[0],sa:sa[0]}}});
 assert.ok(q.ucl.includes(pl[9]),'10º campeão da Champions permanece');
 assert.ok(q.ucl.includes(pl[14]));
 assert.ok(!q.ucl.includes(pl[8]),'9º cede a vaga');
}

{
 const pl=leagueIds(1,20),ll=leagueIds(2,20),sa=leagueIds(3,18);
 const tables={pl:tableOf(pl),ll:tableOf(ll),sa:tableOf(sa)};
 const q=E.qualifyEurope({season:2,tables,champions:{ucl:ll[0],cups:{pl:pl[0],ll:ll[0],sa:sa[14]}}});
 assert.ok(q.ucl.includes(sa[14]));
 assert.ok(!q.ucl.includes(sa[8]),'9º da Serie A sai');
 assert.strictEqual(q.ucl.filter(id=>sa.includes(id)).length,9);
}

console.log('comps.test.js OK');
