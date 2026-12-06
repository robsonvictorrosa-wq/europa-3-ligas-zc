const assert=require('assert');
const fs=require('fs');
const path=require('path');
const SQ=require('../stats-query');

const js=fs.readFileSync(path.join(__dirname,'../public/zc.js'),'utf8');
assert.ok(js.includes("compBar('tabela')"),'Tabela continua com a barra de setas');
assert.ok(!js.includes("compBar('jogos')"),'Jogos não usa mais a barra de setas');
assert.ok(!js.includes("compBar('estatisticas')"),'Estatísticas não usa mais a barra de setas');
assert.ok(js.includes('function estCompSelect')&&js.includes('function curEstComp')&&js.includes('ESTCOMP'),'select de competição na Estatísticas');
assert.ok(js.includes('Todas as competições'),'opção Todas as competições');
for(const name of ['Premier League','La Liga','Serie A','Champions League','Europa League','FA Cup','Copa del Rey','Coppa Italia']){
  assert.ok(js.includes(`name:'${name}'`),`lista tem ${name}`);
}
assert.ok(js.includes("comp=${isAll?'all':cp.id}"),'chama o endpoint com comp=all');
assert.ok(js.includes("const phase=isAll?''"),'esconde o filtro de fase em Todas');
assert.ok(js.includes('Todos os clubes'),'filtro de clube segue no ar');
assert.ok(js.includes('sessionStorage.zEstSel'),'lembra a competição da Estatísticas');

assert.strictEqual(SQ.isAllComps('all'),true);
assert.strictEqual(SQ.isAllComps('todas'),true);
assert.strictEqual(SQ.isAllComps(12),false);
assert.strictEqual(SQ.isAllComps(''),false);

const one=SQ.buildStatsMatchQuery({all:false,compId:7,stage:''});
assert.deepStrictEqual(one,{sql:'SELECT home,away,details FROM matches WHERE comp_id=$1 AND played',params:[7]});
const ko=SQ.buildStatsMatchQuery({all:false,compId:7,stage:'ko'});
assert.ok(ko.sql.includes("AND stage<>'league'")&&ko.params.length===1);
const st=SQ.buildStatsMatchQuery({all:false,compId:7,stage:'league'});
assert.deepStrictEqual(st.params,[7,'league']);
assert.ok(st.sql.includes('AND stage=$2'));

const all=SQ.buildStatsMatchQuery({all:true,roomId:3,season:1,stage:''});
assert.deepStrictEqual(all.params,[3,1]);
assert.ok(all.sql.includes('JOIN competitions c')&&all.sql.includes('c.room_id=$1')&&all.sql.includes('c.season=$2'));
const allKo=SQ.buildStatsMatchQuery({all:true,roomId:3,season:1,stage:'ko'});
assert.ok(allKo.sql.includes("AND m.stage<>'league'"));

const names={1:'A',2:'B'};
const clubs={10:'Alpha',20:'Beta'};
const cur={1:10,2:20};
const helpers={
  curClub:id=>cur[id],
  pname:id=>names[id]||'?',
  posOf:()=>'ATA',
  cname:id=>clubs[id]||'?',
  club:0
};
const liga={
  home:10,away:20,
  details:{
    lineups:{home:[{id:1}],away:[{id:2}]},
    ratings:{1:7,2:6},
    events:[{scorer:1,assist:2,club:10}]
  }
};
const copa={
  home:10,away:20,
  details:{
    lineups:{home:[{id:1}],away:[{id:2}]},
    ratings:{1:8,2:7},
    events:[{scorer:1,club:10}]
  }
};
const ligaOnly=SQ.summarizeStats([liga],helpers);
const both=SQ.summarizeStats([liga,copa],helpers);
assert.strictEqual(ligaOnly.matches,1);
assert.strictEqual(both.matches,2);
assert.strictEqual(ligaOnly.goals[0].goals,1);
assert.strictEqual(both.goals[0].id,1);
assert.strictEqual(both.goals[0].goals,2);
assert.strictEqual(both.assists[0].id,2);
assert.strictEqual(both.assists[0].assists,1);
assert.strictEqual(both.goals[0].apps,2);
assert.strictEqual(both.goals[0].rating,7.5);

const onlyAlpha=SQ.summarizeStats([liga,copa],{...helpers,club:10});
assert.ok(onlyAlpha.goals.every(p=>p.club_id===10));
assert.ok(!onlyAlpha.assists.some(p=>p.club_id===20));

const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v42'/);
console.log('ok: filtro em select na Estatísticas, Todas as competições agrega os números, cache e3-v42');
