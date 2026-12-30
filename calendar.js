// Calendário do clube: jogos da temporada a partir dos dados (sem cache manual).
// Antes da temporada: prévia das ligas, fase de liga europeia e preliminar das copas.
// Depois: partidas do banco, inclusive o mata-mata criado quando o time avança de fase.
const C=require('./comps');
const E=require('./europa');

function mdOf(m,plan=C.PLAN){
  const kind=m.comp_kind,stage=m.stage||'league',leg=m.leg||0,round=m.round;
  if(kind==='league'){const key=m.league_key||m.comp_key;return plan.find(s=>s.kind==='league'&&((s.rounds&&key)?s.rounds[key]===round:s.round===round))?.matchday;}
  if(kind==='cup')return plan.find(s=>s.kind==='cup'&&s.stage===stage&&(s.leg||0)===leg)?.matchday;
  if(kind==='supercup'||kind==='recopa')return plan.find(s=>s.kind===kind)?.matchday;
  if(kind==='ucl'||kind==='el'){
    if(stage==='league'||stage==='lp')return plan.find(s=>s.kind==='europe_lp'&&s.round===round)?.matchday;
    return plan.find(s=>s.kind==='europe_ko'&&s.stage===stage&&(s.leg||0)===leg)?.matchday;
  }
}

function pushPair(out,clubId,home,away,extra){
  if(home!==clubId&&away!==clubId)return;
  out.push({home,away,...extra,venue:home===clubId?'H':'A'});
}

function fromFixtures(fx,clubId){
  const out=[];if(!fx)return out;
  for(const lg of E.LEAGUES){
    (fx.leagues?.[lg.key]||[]).forEach((g,i)=>(g||[]).forEach(([h,a])=>pushPair(out,clubId,h,a,{comp_kind:'league',comp:lg.name,comp_key:lg.key,round:i+1,stage:'league',leg:0,played:false})));
    const seeds=fx.cupSeeds?.[lg.key];
    if(seeds){
      const prelim=C.twoLegs(C.cupPairsPrelim(seeds),0,true);
      for(const g of prelim.ida)pushPair(out,clubId,g.home,g.away,{comp_kind:'cup',comp:lg.cup,comp_key:'cup-'+lg.key,round:1,stage:'prelim',leg:1,tie:g.tie,played:false});
      for(const g of prelim.volta)pushPair(out,clubId,g.home,g.away,{comp_kind:'cup',comp:lg.cup,comp_key:'cup-'+lg.key,round:2,stage:'prelim',leg:2,tie:g.tie,played:false});
    }
  }
  const leagueOf=id=>{
    for(const lg of ['pl','ll','sa']){
      for(const md of fx.leagues?.[lg]||[]) for(const [h,a] of md){if(h===id||a===id)return lg;}
    }
    return null;
  };
  if(fx.ucl?.length===C.EUROPE_N)C.europeLeaguePhase(fx.ucl,leagueOf).forEach((g,i)=>g.forEach(([h,a])=>pushPair(out,clubId,h,a,{comp_kind:'ucl',comp:'Champions League',comp_key:'ucl',round:i+1,stage:'league',leg:0,played:false})));
  if(fx.el?.length===C.EUROPE_N)C.europeLeaguePhase(fx.el,leagueOf).forEach((g,i)=>g.forEach(([h,a])=>pushPair(out,clubId,h,a,{comp_kind:'el',comp:'Europa League',comp_key:'el',round:i+1,stage:'league',leg:0,played:false})));
  return out;
}

function fromMatches(matches,clubId){
  return (matches||[]).filter(m=>m.home===clubId||m.away===clubId||m.comp_kind==='supercup'||m.comp_kind==='recopa').map(m=>({
    id:m.id,home:m.home,away:m.away,hg:m.hg,ag:m.ag,played:!!m.played,pens:m.pens||null,
    stage:m.stage||'league',leg:m.leg||0,tie:m.tie,round:m.round,winner:m.winner||null,
    comp_kind:m.comp_kind,comp:m.comp,comp_key:m.comp_key||null,
    venue:m.home===clubId?'H':'A'
  }));
}

function attachDates(games,slotAt,plan=C.PLAN){
  return games.map(g=>{const matchday=mdOf(g,plan)||null,at=(matchday&&slotAt)?slotAt(matchday):null;return {...g,matchday,at,label:phaseLabel(g)};})
    .sort((a,b)=>(a.matchday||99)-(b.matchday||99)||(a.leg||0)-(b.leg||0)||String(a.comp).localeCompare(String(b.comp)));
}

const PHASE_SHORT={prelim:'1ª FASE',playoff:'PLAYOFF',r16:'OITAVAS',qf:'QUARTAS',sf:'SEMI',final:'FINAL'};
function kindTag(g){
  if(g.comp_kind==='ucl'||g.comp_key==='ucl')return 'UCL';
  if(g.comp_kind==='el'||g.comp_key==='el')return 'EL';
  if(g.comp_kind==='cup'||String(g.comp_key||'').startsWith('cup'))return 'COPA';
  if(g.comp_kind==='supercup')return 'SUPERCOPA';
  if(g.comp_kind==='recopa')return 'RECOPA';
  return 'LIGA';
}
function phaseLabel(g){
  const tag=kindTag(g);
  const st=PHASE_SHORT[g.stage];
  if(!st||g.stage==='league'||g.stage==='lp')return tag;
  return tag+' '+st;
}

function clubEuropeOf(fx,matches,clubId){
  if(fx?.ucl?.includes(clubId))return 'ucl';
  if(fx?.el?.includes(clubId))return 'el';
  const m=(matches||[]).find(x=>(x.comp_kind==='ucl'||x.comp_kind==='el')&&(x.home===clubId||x.away===clubId));
  return m?m.comp_kind:null;
}
function clubLeagueOf(fx,matches,clubId){
  for(const lg of E.LEAGUES){
    for(const md of fx?.leagues?.[lg.key]||[]) for(const [h,a] of md) if(h===clubId||a===clubId)return lg.key;
    if((fx?.cupSeeds?.[lg.key]||[]).includes(clubId))return lg.key;
  }
  const m=(matches||[]).find(x=>(x.comp_kind==='league'||x.comp_kind==='cup')&&(x.home===clubId||x.away===clubId));
  return m?.league_key||(m?.comp_key&&String(m.comp_key).startsWith('cup-')?m.comp_key.slice(4):null);
}
function hasClubMatch(matches,kind,stage,leg,clubId){
  return (matches||[]).some(m=>m.comp_kind===kind&&(m.stage||'league')===stage&&(m.leg||0)===(leg||0)&&(m.home===clubId||m.away===clubId));
}
function hasLaterStage(matches,kind,stage,clubId){
  const order=['prelim','playoff','r16','qf','sf','final'];
  const i=order.indexOf(stage);if(i<0)return false;
  return (matches||[]).some(m=>m.comp_kind===kind&&order.indexOf(m.stage)>i&&(m.home===clubId||m.away===clubId));
}
function lostStage(matches,kind,stage,clubId){
  const legs=(matches||[]).filter(m=>m.comp_kind===kind&&m.stage===stage&&(m.home===clubId||m.away===clubId));
  if(!legs.length||!legs.every(m=>m.played))return false;
  if(legs.some(m=>m.winner===clubId))return false;
  if(legs.some(m=>m.winner&&m.winner!==clubId))return true;
  const a=clubId;let gf=0,ga=0;
  for(const m of legs){if(m.home===a){gf+=m.hg;ga+=m.ag}else{gf+=m.ag;ga+=m.hg}}
  if(gf!==ga)return gf<ga;
  return false;
}
function stageIsOpen(openStages,kind,stage){
  if(!openStages||!openStages.length)return false;
  return openStages.some(s=>(s.kind===kind||(kind==='cup'&&s.kind==='cup'))&&s.stage===stage&&(+s.n||0)>0);
}
function koStatus(clubId,{kind,stage},matches,openStages){
  const order=['prelim','playoff','r16','qf','sf','final'];
  const i=order.indexOf(stage);
  for(let j=0;j<i;j++) if(lostStage(matches,kind,order[j],clubId))return 'eliminated';
  if(hasLaterStage(matches,kind,stage,clubId))return 'bye';
  if(stageIsOpen(openStages,kind,stage)&&!hasClubMatch(matches,kind,stage,1,clubId)&&!hasClubMatch(matches,kind,stage,2,clubId)&&!hasLaterStage(matches,kind,stage,clubId))return 'eliminated';
  return 'pending';
}

// Datas-base do mata-mata, mesmo antes de existir o confronto. Quem está fora vê a data como "fora".
function koPlaceholders(clubId,fx,matches=[],plan=C.PLAN,openStages=null){
  const out=[];
  const eu=clubEuropeOf(fx,matches,clubId);
  const lg=clubLeagueOf(fx,matches,clubId);
  const cupName=(E.LEAGUES.find(x=>x.key===lg)||{}).cup||'Copa';
  const euName=eu==='ucl'?'Champions League':eu==='el'?'Europa League':null;
  const seeds=lg?(fx?.cupSeeds?.[lg]||[]):[];
  const cupPos=seeds.length?seeds.indexOf(clubId):-1;
  for(const s of plan){
    if(s.kind==='europe_ko'&&eu){
      if(hasClubMatch(matches,eu,s.stage,s.leg,clubId))continue;
      const status=koStatus(clubId,{kind:eu,stage:s.stage},matches,openStages);
      out.push({placeholder:true,status,home:null,away:null,played:false,stage:s.stage,leg:s.leg||0,round:null,comp_kind:eu,comp:euName,comp_key:eu,venue:null});
    }
    if(s.kind==='cup'&&lg){
      if(s.stage==='prelim'&&cupPos>=0&&cupPos<12)continue;
      if(hasClubMatch(matches,'cup',s.stage,s.leg,clubId))continue;
      // preliminar já entra pelos jogos gerados (fixtures/matches)
      if(s.stage==='prelim')continue;
      const status=koStatus(clubId,{kind:'cup',stage:s.stage},matches,openStages);
      out.push({placeholder:true,status,home:null,away:null,played:false,stage:s.stage,leg:s.leg||0,round:null,comp_kind:'cup',comp:cupName,comp_key:'cup-'+lg,venue:null});
    }
  }
  return out;
}

function windowsOf(agenda){
  if(!agenda)return [];
  const out=[];
  if(agenda.auction_start)out.push({stage:'pre',label:'Pré-temporada: leilão + mercado',auction_start:agenda.auction_start,auction_close:agenda.auction_close,market_open:agenda.market_open,market_close:agenda.market_close});
  const W=agenda.windows||{};
  if(W.mid?.auction_start)out.push({stage:'mid',label:'Janela do meio: leilão + mercado',auction_start:W.mid.auction_start,auction_close:W.mid.auction_close,market_open:W.mid.market_open,market_close:W.mid.market_close});
  if(W.end?.auction_start)out.push({stage:'end',label:'Janela do fim: leilão + mercado',auction_start:W.end.auction_start,auction_close:W.end.auction_close,market_open:W.end.market_open,market_close:W.end.market_close});
  return out;
}

function buildClubCalendar({clubId,fixtures,matches=[],plan=C.PLAN,slotAt=null,agenda=null,openStages=null}){
  const raw=(matches&&matches.length)?fromMatches(matches,clubId):fromFixtures(fixtures,clubId);
  const ko=koPlaceholders(clubId,fixtures,matches,plan,openStages);
  return {club_id:clubId,games:attachDates(raw.concat(ko),slotAt,plan),windows:windowsOf(agenda)};
}

const COMPS=[
  {key:'pl',kind:'league',league_key:'pl',name:'Premier League',mode:'table'},
  {key:'ll',kind:'league',league_key:'ll',name:'La Liga',mode:'table'},
  {key:'sa',kind:'league',league_key:'sa',name:'Serie A',mode:'table'},
  {key:'ucl',kind:'ucl',name:'Champions League',mode:'table+bracket'},
  {key:'el',kind:'el',name:'Europa League',mode:'table+bracket'},
  {key:'cup-pl',kind:'cup',league_key:'pl',name:'FA Cup',mode:'bracket'},
  {key:'cup-ll',kind:'cup',league_key:'ll',name:'Copa del Rey',mode:'bracket'},
  {key:'cup-sa',kind:'cup',league_key:'sa',name:'Coppa Italia',mode:'bracket'}
];

module.exports={mdOf,fromFixtures,fromMatches,attachDates,windowsOf,buildClubCalendar,koPlaceholders,phaseLabel,PHASE_SHORT,COMPS};
