const assert=require('assert');
const fs=require('fs');
const path=require('path');
const C=require('../comps');
const AG=require('../agenda');

const js=fs.readFileSync(path.join(__dirname,'../public/zc.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../public/zc.css'),'utf8');
assert.ok(js.includes('cf-tabs'),'abas de competição na Central de confrontos');
assert.ok(css.includes('.cf-tabs'),'estilo das abas roláveis');
assert.ok(!js.includes('Etapa ${i+1}'),'sumiu o rótulo Etapa N – undefined');
assert.ok(js.includes('function stepsOf'),'stepsOf presente');
assert.ok(js.includes('Rodada ${n}'));
assert.ok(js.includes('Jornada ${s.round}'));

const STG={league:'Rodada',prelim:'Preliminar',playoff:'Repescagem',playin:'Playoffs',r16:'Oitavas',qf:'Quartas',sf:'Semifinal',final:'Final'};
const dmy=iso=>iso?new Date(iso).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit'}):'';
const atByMd=(zrounds,md)=>((zrounds||[]).find(s=>s.round===md)||{}).at||null;
function stepsOf(cp,plan,zrounds){
 const lab=(name,at)=>name+(at?` – ${dmy(at)}`:'');
 if(!cp||!plan||!plan.length)return [];
 if(cp.kind==='league')return plan.filter(s=>s.kind==='league'&&s.rounds&&s.rounds[cp.league_key]).map(s=>{
  const n=s.rounds[cp.league_key],at=atByMd(zrounds,s.matchday);
  return {key:String(n),label:lab(`Rodada ${n}`,at),pick:m=>(m.stage||'league')==='league'&&+m.round===n};
 });
 if(cp.kind==='ucl'||cp.kind==='el')return plan.filter(s=>s.kind==='europe_lp'||s.kind==='europe_ko').map(s=>{
  const at=atByMd(zrounds,s.matchday);
  if(s.kind==='europe_lp')return {key:'j'+s.round,label:lab(`Jornada ${s.round}`,at),pick:m=>(m.stage||'league')==='league'&&+m.round===s.round};
  const st=STG[s.stage]||s.stage||'';const leg=s.stage==='final'?'':(s.leg===1?' · ida':s.leg===2?' · volta':'');
  return {key:s.stage+'-'+(s.leg||0),label:lab(st+leg,at),pick:m=>m.stage===s.stage&&(+m.leg||0)===(+s.leg||0)};
 });
 if(cp.kind==='cup')return plan.filter(s=>s.kind==='cup').map(s=>{
  const at=atByMd(zrounds,s.matchday);
  const st=STG[s.stage]||s.stage||'';const leg=s.leg===1?' · ida':s.leg===2?' · volta':'';
  return {key:s.stage+'-'+(s.leg||0),label:lab(st+leg,at),pick:m=>m.stage===s.stage&&(+m.leg||0)===(+s.leg||0)};
 });
 return [];
}

const zrounds=C.PLAN.map(s=>({round:s.matchday,at:AG.slotAt(s.matchday)}));
const pl=stepsOf({kind:'league',league_key:'pl',key:'pl'},C.PLAN,zrounds);
assert.strictEqual(pl.length,38);
assert.strictEqual(pl[0].label,'Rodada 1 – 05/12');
assert.ok(pl.every(s=>!String(s.label).includes('undefined')));
assert.ok(pl[0].pick({stage:'league',round:1})&&!pl[0].pick({stage:'league',round:2}));

const sa=stepsOf({kind:'league',league_key:'sa',key:'sa'},C.PLAN,zrounds);
assert.strictEqual(sa.length,38);
assert.strictEqual(sa[0].label,'Rodada 1 – 05/12');

const ucl=stepsOf({kind:'ucl',key:'ucl'},C.PLAN,zrounds);
assert.ok(ucl[0].label.startsWith('Jornada 1 – '));
assert.strictEqual(ucl[0].label,'Jornada 1 – 06/12');
assert.ok(ucl.some(s=>s.label.startsWith('Oitavas · ida')));
assert.ok(ucl.some(s=>s.label.startsWith('Final')&&!s.label.includes('ida')));
assert.ok(ucl.every(s=>!String(s.label).includes('undefined')));
assert.ok(ucl[0].pick({stage:'league',round:1})&&!ucl[0].pick({stage:'playoff',round:1}));

const cup=stepsOf({kind:'cup',league_key:'pl',key:'cup-pl'},C.PLAN,zrounds);
assert.ok(cup[0].label.startsWith('Preliminar · ida'));
assert.ok(cup.every(s=>!String(s.label).includes('undefined')));

const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.ok(!js.includes("['campeonato','🏆','Campeonato']"),'aba Campeonato saiu das TABS');
assert.ok(!js.includes('t-camp') && !js.includes('href="#/campeonato"'),'quadro Campeonato saiu do Menu');
assert.ok(js.includes("location.hash='#/jogos'"),'rota campeonato redireciona para #/jogos');
assert.ok(js.includes("['','🏠','Menu'],['escalacao','📋','Escalação'],['elenco','👥','Elenco'],['evolucao','📈','Evolução'],['tabela','📑','Tabela'],['jogos','⚽','Jogos'],['chaveamento','🗂️','Chaveamento'],['estatisticas','📊','Estatísticas'],['mercado','🛒','Mercado'],['leilao','🔨','Leilão'],['clubes','💰','Clubes e verbas'],['central','⚙️','Central da liga',1]"),'ordem das abas');
assert.ok(!js.includes("['calendario','📅','Calendário']"),'aba Calendário saiu das TABS');
assert.ok(!js.includes('t-cal') && !js.includes('href="#/calendario"'),'quadro Calendário saiu do Menu');
assert.ok(js.includes("location.hash='#/jogos'")&&js.includes('zCalScroll'),'rota calendario redireciona para #/jogos e rola até o calendário');
assert.ok(js.includes('function jogCompSelect')&&js.includes('function finishJogos')&&js.includes('id="z-calendario"'),'Jogos usa select e mostra o calendário abaixo');

assert.ok(!js.includes("['premiacoes','🥇','Premiações']"),'aba Premiações saiu das TABS');
assert.ok(js.includes("location.hash='#/clubes/premiacoes'"),'rota premiacoes redireciona para Clubes e verbas');
assert.ok(js.includes('id=\"z-premios\"'),'seção Premiações dentro de Clubes e verbas');
assert.ok(js.includes('WK.ucl')&&js.includes('WK.el')&&js.includes('WK.cup')&&js.includes('CADV'),'Premiações mostra valores por competição e bônus da copa');
assert.match(sw,/const V='e3-v54'/);
console.log('ok: filtro da Central de confrontos, abas reordenadas, Premiações em Clubes e verbas, cache e3-v54');
