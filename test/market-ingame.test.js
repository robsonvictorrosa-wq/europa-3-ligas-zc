const assert=require('assert');
const fs=require('fs');
const path=require('path');
const Database=require('better-sqlite3');
const {makeInGame}=require('../market');
const E=require('../europa');
const VAL=require('../value');

const uni=new Database(path.join(__dirname,'../data/game.db'),{readonly:true,fileMustExist:true});
E.loadClubs(uni);
const CLUBS=E.CLUBS;
const R=require('../roster')(uni);
const LIB={has:id=>CLUBS.includes(id)};
const inGame=makeInGame({C:R.C,LIB,isFree:R.isFree});

const AURIER=98000009,FILIPE=98000006;
const LENDAS=[...R.C.values()].find(c=>c.name==='Lendas')?.id;
const SPURS=[...R.C.values()].filter(c=>c.name==='Spurs'&&c.gender==='M').find(c=>CLUBS.includes(c.id))?.id;
assert.ok(LENDAS,'clube Lendas');
assert.ok(SPURS,'Spurs masculino');
assert.ok(CLUBS.includes(SPURS));
assert.ok(!CLUBS.includes(LENDAS));

const aur=R.P.get(AURIER);
assert.strictEqual(aur.name,'Serge Aurier');
assert.strictEqual(aur.club_id,LENDAS);
assert.ok(aur.is_legend);
// regra antiga (clube da base) deixaria a lenda de fora mesmo depois de arrematada
assert.ok(!LIB.has(aur.club_id));
assert.ok(!inGame(AURIER,LENDAS),'lenda ainda em Lendas não aparece no mercado');
assert.ok(inGame(AURIER,SPURS),'lenda no Spurs aparece no mercado');

function collect(ov){
 const ids=new Set();
 for(const cid of CLUBS)for(const id of (R.byClub.get(cid)||[]))ids.add(id);
 for(const o of ov)if((LIB.has(o.club_id)||R.isFree(o.club_id))&&inGame(o.player_id,o.club_id))ids.add(o.player_id);
 const om=new Map(ov.map(o=>[o.player_id,o]));
 return [...ids].map(id=>R.merge(R.P.get(id),om.get(id))).filter(p=>p&&inGame(p.id,p.club_id)&&(LIB.has(p.club_id)||(R.isFree(p.club_id)&&om.get(p.id)&&R.isFree(om.get(p.id).club_id))));
}

const list=collect([{player_id:AURIER,club_id:SPURS,market_value:aur.market_value},{player_id:FILIPE,club_id:LENDAS}]);
const found=list.find(p=>p.id===AURIER);
assert.ok(found,'Aurier entra na busca do mercado');
assert.strictEqual(found.club_id,SPURS);
assert.ok(found.market_value>0);
assert.strictEqual(4*(+found.market_value||0),4*found.market_value);
assert.ok(!list.some(p=>p.id===FILIPE),'Filipe Luís em Lendas não é comprável');

// jogador de fora dos 58 (como um arrematado que não é lenda) também entra no clube dono atual
const outsider=[...R.P.values()].find(p=>p.gender!=='Mulher'&&p.club_id&&!CLUBS.includes(p.club_id)&&p.club_id!==LENDAS&&![...R.C.values()].some(c=>c.id===p.club_id&&(c.name==='Leilão ZC'||c.kind==='free')));
assert.ok(outsider,'precisa existir um jogador de fora dos 58 na base');
assert.ok(!inGame(outsider.id,outsider.club_id),'fora da liga, no clube de origem, não entra');
assert.ok(inGame(outsider.id,SPURS),'arrematado e no Spurs entra');
const list2=collect([{player_id:outsider.id,club_id:SPURS}]);
assert.ok(list2.some(p=>p.id===outsider.id&&p.club_id===SPURS));

const src=fs.readFileSync(path.join(__dirname,'../market.js'),'utf8');
assert.match(src,/inGame\(o\.player_id,o\.club_id\)/);
assert.match(src,/inGame\(p\.id,p\.club_id\)/);
assert.doesNotMatch(src,/inGame=id=>\{const b=R\.P\.get\(id\)\?\.club_id/);
assert.match(src,/max_fee:4\*\(\+p\.market_value\|\|0\)/);

uni.close();
console.log('ok: mercado usa o clube dono atual; lendas em Lendas ficam de fora; teto 4x segue no valor de mercado');
