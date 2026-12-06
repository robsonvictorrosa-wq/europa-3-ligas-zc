const assert=require('assert');
const SQ=require('../stats-query');
const {audit}=require('../scripts/audit-stats');

const L=(id,pos,x={})=>({id,name:'J'+id,pos,...x});
// Osasuna (10) 3x1 Valencia (20): gol do Valencia aos 90' -> goleiro 1 sofre 1 (o bug mostrava 0)
const m1={id:1,comp:'La Liga',home:10,away:20,hg:3,ag:1,details:{
  lineups:{home:[L(1,'GOL'),L(2,'ATA'),L(3,'ZAG')],away:[L(11,'GOL'),L(12,'ATA'),L(13,'ZAG')]},
  ratings:{1:7,2:8,3:7,11:5,12:6,13:6},
  pstats:{1:{min:90},11:{min:90,ga:3}}, // pstats antigo: sem ga do gol aos 90'
  events:[{min:10,club:10,scorer:2,assist:3},{min:50,club:10,scorer:2},{min:70,club:10,scorer:13,og:true},{min:90,club:20,scorer:12}]}};
// Osasuna 2x0 fora, goleiro reserva entra aos 60: só o titular sofre o gol dos 30'
const m2={id:2,comp:'La Liga',home:30,away:10,hg:0,ag:2,details:{
  lineups:{home:[L(21,'GOL'),L(22,'ATA')],away:[L(1,'GOL'),L(2,'ATA')]},
  ratings:{21:5,22:5,1:7.5,2:8},
  events:[{min:5,club:10,scorer:2},{min:80,club:10,scorer:2}]}};
// jogo de copa: goleiro 1 sai aos 60 (lesão), reserva 4 entra aos 60 e sofre o gol dos 60 e dos 90
const m3={id:3,comp:'Champions League',home:10,away:40,hg:1,ag:2,details:{
  lineups:{home:[L(1,'GOL',{out:60}),L(4,'GOL',{in:60,sub:true}),L(2,'ATA')],away:[L(41,'GOL'),L(42,'ATA')]},
  ratings:{1:6,4:6,2:7,41:7,42:7},
  events:[{min:20,club:40,scorer:42},{min:60,club:40,scorer:42},{min:75,club:10,scorer:2,assist:null}]}};
const ms=[m1,m2,m3];
const names={1:'Andriy Lunin'};
const helpers={curClub:()=>undefined,pname:id=>names[id]||'#'+id,posOf:()=>'',cname:c=>'c'+c,club:0};

// goleiro: gols sofridos vêm dos eventos, não do pstats
assert.strictEqual(SQ.gkAgainst(m1,'home',m1.details.lineups.home[0]),1,'gol aos 90 conta para quem joga até o fim');
assert.strictEqual(SQ.gkAgainst(m1,'away',m1.details.lineups.away[0]),3,'gol contra a favor do rival conta como sofrido');
assert.strictEqual(SQ.gkAgainst(m3,'home',m3.details.lineups.home[0]),1,'titular que sai aos 60 não leva o gol dos 60');
assert.strictEqual(SQ.gkAgainst(m3,'home',m3.details.lineups.home[1]),1,'reserva que entra aos 60 leva o gol dos 60');
const o=SQ.summarizeStats(ms,{...helpers,club:10});
const lunin=o.conceded.find(p=>p.id===1);
assert.strictEqual(lunin.conceded,1+0+1,'goleiro do Osasuna: 1 (jogo 1) + 0 + 1 (jogo 3 até os 60)');
assert.strictEqual(o.matches,3,'jogos disputados respeita o filtro de clube');
assert.strictEqual(SQ.summarizeStats(ms,{...helpers,club:20}).matches,1);
assert.strictEqual(SQ.summarizeStats(ms,helpers).matches,3);
// gol contra não é gol do zagueiro e não gera assistência
const all=SQ.summarizeStats(ms,helpers,{full:true});
assert.strictEqual(all.full.find(p=>p.id===13).goals,0,'autor do gol contra não ganha gol');
assert.strictEqual(all.full.find(p=>p.id===2).goals,5);
assert.ok(!all.goals.some(p=>p.id===13));
// Jogos sem sofrer gols: só o goleiro do jogo 2 (adversário não marcou)
assert.strictEqual(all.full.find(p=>p.id===1).clean,1);
assert.strictEqual(all.full.find(p=>p.id===21).clean,0);

// o script de conferência fecha sem divergência
const res=audit(ms,names);
assert.deepStrictEqual(res.mismatches,{},JSON.stringify(res.mismatches));
assert.strictEqual(res.checked.jogos,3);
// e acusa quando o placar não bate com os eventos
const quebrado=JSON.parse(JSON.stringify(ms));quebrado[0].ag=0;
assert.ok(audit(quebrado,names).mismatches['placar×eventos'],'detecta placar diferente dos eventos');

// simulador: gol aos 90' entra no ga de quem joga até o fim
const sim=require('fs').readFileSync(require('path').join(__dirname,'../sim.js'),'utf8');
assert.ok(sim.includes('(e.min<s.out||s.out>=90)'),'sim conta gol do minuto 90');
console.log('ok: auditoria das estatísticas (gol aos 90, gol contra, clean sheet, jogos por clube)');
{
  const ss=require('fs').readFileSync(require('path').join(__dirname,'../public/season.js'),'utf8');
  assert.ok(ss.includes('const gsof=')&&ss.includes("a('Gols sofridos',gsof(p,d,s))"),'cartão do goleiro no jogo usa os eventos');
  const src=ss.slice(ss.indexOf('const gsof='),ss.indexOf('window.notaJ'));
  const gsof=new Function(src+';return gsof;')();
  const d=m1.details,g=d.lineups.home[0];
  assert.strictEqual(gsof(g,d,{ga:0}),1,'cartão do goleiro mostra o gol aos 90 (pstats dizia 0)');
  assert.strictEqual(gsof(d.lineups.away[0],d,{}),3);
  const d3=m3.details;
  assert.strictEqual(gsof(d3.lineups.home[0],d3,{}),1);
  assert.strictEqual(gsof(d3.lineups.home[1],d3,{}),1);
}
