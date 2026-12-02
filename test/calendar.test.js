const assert=require('assert');
const Cal=require('../calendar');
const C=require('../comps');
const AG=require('../agenda');

const pl=[...Array(20)].map((_,i)=>100+i);
const ll=[...Array(20)].map((_,i)=>200+i);
const sa=[...Array(20)].map((_,i)=>300+i);
const strength=new Map([...pl,...ll,...sa].map((id,i)=>[id,80-i]));
const fx={
  leagues:C.nationalSchedules({pl,ll,sa},strength,1),
  ucl:[...pl.slice(0,10),...ll.slice(0,10),...sa.slice(0,10)],
  el:[...pl.slice(10),...ll.slice(10),...sa.slice(10)],
  cupSeeds:{pl,ll,sa}
};
assert.strictEqual(fx.ucl.length,30);
assert.strictEqual(fx.leagues.pl.length,38);
assert.strictEqual(fx.leagues.sa.length,38);

const ag=AG.build('2027-07-01');
AG.apply(ag);

{
  const {games,windows}=Cal.buildClubCalendar({clubId:pl[0],fixtures:fx,slotAt:k=>AG.slotAt(k,ag),agenda:ag});
  const real=g=>!g.placeholder;
  const liga=games.filter(g=>g.comp_kind==='league');
  const ucl=games.filter(g=>g.comp_kind==='ucl'&&real(g));
  const cup=games.filter(g=>g.comp_kind==='cup'&&real(g));
  assert.strictEqual(liga.length,38,'liga 38');
  assert.strictEqual(ucl.length,8,'ucl 8');
  assert.strictEqual(cup.length,0,'top 12 não joga preliminar');
  assert.ok(liga.every(g=>g.at),'datas da liga');
  assert.strictEqual(windows.length,2);
  assert.ok(!windows.some(w=>w.stage==='end'),'sem janela de leilão/mercado no fim');
  assert.ok(windows.some(w=>w.stage==='mid'));
  const r17=liga.find(g=>g.round===17);
  const r19=liga.find(g=>g.round===19);
  assert.ok(r17.matchday<C.MID_MD,'R17 antes da janela do meio');
  assert.strictEqual(r19.matchday,C.MID_MD,'R19 da Premier no dia da janela');
  assert.ok(C.PLAN.find(s=>s.kind==='europe_lp'&&s.round===8).matchday<C.MID_MD);
  const ph=games.filter(g=>g.placeholder);
  const uclKo=ph.filter(g=>g.comp_kind==='ucl');
  const cupKo=ph.filter(g=>g.comp_kind==='cup');
  assert.strictEqual(uclKo.length,9,'datas UCL playoff+oitavas+quartas+semi+final');
  assert.strictEqual(cupKo.length,8,'datas da copa oitavas até a final');
  assert.ok(ph.every(g=>g.at&&g.label),'placeholders com data e rótulo');
  assert.ok(uclKo.every(g=>g.status==='pending'));
  const r16=uclKo.find(g=>g.stage==='r16'&&g.leg===1);
  assert.strictEqual(r16.label,'UCL OITAVAS');
  assert.ok(new Date(r16.at).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'})>='2027-07-01');
}

{
  const {games}=Cal.buildClubCalendar({clubId:sa[0],fixtures:fx,slotAt:k=>AG.slotAt(k,ag),agenda:ag});
  assert.strictEqual(games.filter(g=>g.comp_kind==='league').length,38);
  const r18=games.find(g=>g.comp_kind==='league'&&g.round===18);
  const r19=games.find(g=>g.comp_kind==='league'&&g.round===19);
  assert.ok(r18.matchday<C.MID_MD);
  assert.strictEqual(r19.matchday,C.MID_MD);
}

{
  const {games}=Cal.buildClubCalendar({clubId:pl[19],fixtures:fx,slotAt:k=>AG.slotAt(k,ag),agenda:ag});
  assert.strictEqual(games.filter(g=>g.comp_kind==='league').length,38);
  assert.strictEqual(games.filter(g=>g.comp_kind==='el'&&!g.placeholder).length,8);
  const cup=games.filter(g=>g.comp_kind==='cup'&&!g.placeholder);
  assert.strictEqual(cup.length,2);
  assert.ok(cup.every(g=>g.stage==='prelim'));
  const elKo=games.filter(g=>g.comp_kind==='el'&&g.placeholder);
  assert.strictEqual(elKo.length,9);
  assert.ok(elKo.some(g=>g.label==='EL PLAYOFF'));
  assert.ok(games.some(g=>g.placeholder&&g.label==='COPA OITAVAS'));
}

{
  const r16={id:99,comp_kind:'ucl',comp:'Champions League',stage:'r16',leg:1,round:11,home:pl[0],away:ll[8],played:false};
  const qf={id:100,comp_kind:'ucl',comp:'Champions League',stage:'qf',leg:1,round:13,home:pl[0],away:sa[0],played:false};
  const a=Cal.buildClubCalendar({clubId:pl[0],matches:[{id:1,comp_kind:'ucl',comp:'Champions League',stage:'league',round:1,leg:0,home:pl[0],away:ll[0],played:true,hg:2,ag:1},r16]});
  assert.ok(a.games.some(g=>g.stage==='r16'&&g.id===99));
  const c=Cal.buildClubCalendar({clubId:pl[19],matches:[r16,qf]});
  assert.strictEqual(c.games.length,0);
}

{
  const lostPrelim=[
    {comp_kind:'cup',comp:'FA Cup',comp_key:'cup-pl',league_key:'pl',stage:'prelim',leg:1,round:1,home:pl[19],away:pl[12],played:true,hg:0,ag:2},
    {comp_kind:'cup',comp:'FA Cup',comp_key:'cup-pl',league_key:'pl',stage:'prelim',leg:2,round:2,home:pl[12],away:pl[19],played:true,hg:1,ag:0,winner:pl[12]}
  ];
  const {games}=Cal.buildClubCalendar({clubId:pl[19],fixtures:fx,matches:lostPrelim,slotAt:k=>AG.slotAt(k,ag),agenda:ag});
  const cupKo=games.filter(g=>g.comp_kind==='cup'&&g.placeholder);
  assert.ok(cupKo.length>=8);
  assert.ok(cupKo.every(g=>g.status==='eliminated'),'eliminado na preliminar fica fora das fases seguintes');
  assert.ok(cupKo.every(g=>g.at),'datas-base da copa mesmo eliminado');
}

{
  const r16={id:99,comp_kind:'ucl',comp:'Champions League',stage:'r16',leg:1,round:11,home:pl[0],away:ll[8],played:false};
  const {games}=Cal.buildClubCalendar({clubId:pl[0],fixtures:fx,matches:[r16],slotAt:k=>AG.slotAt(k,ag)});
  const playoff=games.filter(g=>g.comp_kind==='ucl'&&g.stage==='playoff');
  assert.ok(playoff.every(g=>g.placeholder&&g.status==='bye'),'quem já está nas oitavas não joga a repescagem');
  assert.ok(games.some(g=>g.stage==='r16'&&g.id===99&&g.label==='UCL OITAVAS'));
}

assert.strictEqual(Cal.mdOf({comp_kind:'ucl',stage:'final',leg:1}),C.PLAN.find(s=>s.kind==='europe_ko'&&s.stage==='final').matchday);
assert.strictEqual(Cal.mdOf({comp_kind:'league',league_key:'sa',round:17}),C.PLAN.find(s=>s.kind==='league'&&s.rounds.sa===17).matchday);
assert.strictEqual(Cal.mdOf({comp_kind:'league',league_key:'pl',round:38}),C.PLAN.find(s=>s.kind==='league'&&s.rounds.pl===38).matchday);

{
  const ag2=AG.build('2026-11-30');
  assert.ok(!ag2.windows.end,'build() não cria janela do fim');
  assert.ok(ag2.windows.mid.market_open);
  const ws=Cal.windowsOf(ag2);
  assert.strictEqual(ws.length,2);
  assert.ok(ws.every(w=>w.stage!=='end'));
  assert.ok(ws.every(w=>!w.market_close||new Date(w.market_close).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'})<='2026-12-22'));
}

console.log('calendar.test.js OK');
