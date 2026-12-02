const assert=require('assert');
const path=require('path');
const Database=require('better-sqlite3');
const C=require('../comps');
const E=require('../europa');

const uni=new Database(path.join(__dirname,'../data/game.db'),{readonly:true});
E.loadClubs(uni);

const leagueOf=id=>{
 const row=uni.prepare('SELECT league_key FROM lib_clubs WHERE club_id=?').get(id);
 assert.ok(row, 'clube '+id+' sem liga');
 return row.league_key;
};

function checkPhase(label,clubs){
 assert.strictEqual(clubs.length,30,label+' deve ter 30 clubes');
 const countries=clubs.map(leagueOf);
 const by={};for(const k of countries) by[k]=(by[k]||0)+1;
 assert.deepStrictEqual(Object.fromEntries(Object.keys(by).sort().map(k=>[k,by[k]])),{ll:10,pl:10,sa:10},label+' deve ter 10 de cada país');
 const mds=C.europeLeaguePhase(clubs,leagueOf);
 assert.strictEqual(mds.length,8,label+' 8 jornadas');
 const seen=new Set(),cnt=new Map(),homes=new Map(),opp=new Map();
 const vs=new Map(),homeVs=new Map();
 for(const id of clubs){opp.set(id,new Set());vs.set(id,{pl:0,ll:0,sa:0});homeVs.set(id,{pl:0,ll:0,sa:0});}
 for(const md of mds){
  assert.strictEqual(md.length,15,label+' 15 jogos por jornada');
  const play=new Set();
  for(const [h,a] of md){
   const ch=leagueOf(h),ca=leagueOf(a);
   assert.notStrictEqual(ch,ca,label+': jogo do mesmo país '+h+' vs '+a+' ('+ch+')');
   const k=[h,a].sort((x,y)=>x-y).join(',');
   assert.ok(!seen.has(k),label+': confronto repetido '+k);seen.add(k);
   assert.ok(!play.has(h)&&!play.has(a),label+': dois jogos na mesma jornada');
   play.add(h);play.add(a);
   cnt.set(h,(cnt.get(h)||0)+1);cnt.set(a,(cnt.get(a)||0)+1);
   homes.set(h,(homes.get(h)||0)+1);
   opp.get(h).add(a);opp.get(a).add(h);
   vs.get(h)[ca]++;vs.get(a)[ch]++;
   homeVs.get(h)[ca]++;
  }
  assert.strictEqual(play.size,30);
 }
 assert.strictEqual(seen.size,120);
 for(const id of clubs){
  assert.strictEqual(cnt.get(id),8,label+' clube '+id+' deve jogar 8');
  assert.strictEqual(homes.get(id),4,label+' clube '+id+' deve ter 4 em casa');
  assert.strictEqual(opp.get(id).size,8,label+' clube '+id+' deve ter 8 adversários');
  const mine=leagueOf(id);
  for(const k of ['pl','ll','sa']){
   if(k===mine){assert.strictEqual(vs.get(id)[k],0);assert.strictEqual(homeVs.get(id)[k],0);}
   else{assert.strictEqual(vs.get(id)[k],4,label+' clube '+id+' deve enfrentar 4 de '+k);assert.strictEqual(homeVs.get(id)[k],2);}
  }
 }
 return mds;
}

const q=E.qualifyEurope({season:1,uni});
checkPhase('Champions',q.ucl);
checkPhase('Europa League',q.el);

// lista fora da ordem 10+10+10 ainda não gera jogo do mesmo país
const shuffled=q.ucl.slice().sort((a,b)=>b-a);
checkPhase('Champions embaralhada',shuffled);

// determinismo: a mesma lista gera o mesmo calendário
const a=C.europeLeaguePhase(q.ucl,leagueOf);
assert.deepStrictEqual(C.europeLeaguePhase(q.ucl,leagueOf),a);
assert.deepStrictEqual(C.europeLeaguePhase(q.ucl,leagueOf),C.europeLeaguePhase(q.ucl,leagueOf));

console.log('europe-no-domestic.test.js OK');
uni.close();
