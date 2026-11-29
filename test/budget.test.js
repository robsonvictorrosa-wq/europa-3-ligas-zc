const assert=require('assert');
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const ROOT=path.join(__dirname,'..');
const CF=JSON.parse(fs.readFileSync(path.join(ROOT,'config/europa.json'),'utf8'));
const src=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT,'data/fc27.json.gz'))).toString('utf8'));
const BANDS=[[1,5,0],[6,9,100e6],[10,13,200e6],[14,17,300e6],[18,21,400e6],[22,31,500e6],[32,35,600e6],[36,39,700e6],[40,43,800e6],[44,48,900e6],[49,58,1000e6]];
const budgetOfRank=rank=>{const b=BANDS.find(([a,z])=>rank>=a&&rank<=z);assert.ok(b);return b[2];};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const byId=new Map();
for(const p of src.players){if(p.gender==='Mulher'||p.overall==null)continue;byId.set(+p.id,p);}
const byClub={};
for(const p of src.players){
  if(p.gender==='Mulher'||!p.club||p.overall==null)continue;
  (byClub[p.club]||=[]).push(+p.id);
}
assert.ok(CF.initial_transfers.length>=60);
const after={};
for(const c of CF.clubs) after[c.db]=(byClub[c.db]||[]).slice();
for(const t of CF.initial_transfers){
  for(const db of Object.keys(after)){
    const i=after[db].indexOf(t.player_id);
    if(i>=0) after[db].splice(i,1);
  }
  after[t.to_db].push(t.player_id);
}
const raw=CF.clubs.map(c=>{
  const ovrs=after[c.db].map(id=>byId.get(id).overall).sort((a,b)=>b-a);
  assert.ok(ovrs.length>=16,c.db+' sem elenco');
  return {name:c.name,ovr16:avg(ovrs.slice(0,16)),ovr11:avg(ovrs.slice(0,11))};
});
raw.sort((a,b)=>b.ovr16-a.ovr16||b.ovr11-a.ovr11||a.name.localeCompare(b.name,'pt'));
assert.strictEqual(raw[0].name,'Real Madrid');
assert.strictEqual(raw[raw.length-1].name,'Venezia FC');
raw.forEach((r,i)=>{
  const c=CF.clubs.find(x=>x.name===r.name);
  assert.strictEqual(c.rank,i+1,r.name+' rank');
  assert.strictEqual(c.budget,budgetOfRank(i+1),r.name+' verba');
  assert.ok(Math.abs(c.ovr16-Math.round(r.ovr16*100)/100)<1e-9,r.name+' ovr16');
});
const counts={};
for(const c of CF.clubs) counts[c.budget]=(counts[c.budget]||0)+1;
assert.deepStrictEqual(counts,{
  0:5, [100e6]:4, [200e6]:4, [300e6]:4, [400e6]:4,
  [500e6]:10, [600e6]:4, [700e6]:4, [800e6]:4, [900e6]:5, [1000e6]:10
});
assert.strictEqual(CF.clubs.find(c=>c.name==='Real Madrid').budget,0);
assert.strictEqual(CF.clubs.find(c=>c.name==='Arsenal').budget,0);
assert.strictEqual(CF.clubs.find(c=>c.name==='Venezia FC').budget,1000e6);
assert.strictEqual(CF.clubs.find(c=>c.name==='Málaga CF').budget,1000e6);
assert.strictEqual(CF.clubs.length,58);
assert.strictEqual(CF.clubs.reduce((s,c)=>s+c.budget,0),31900e6);
assert.ok(after['Frosinone Calcio'].includes(255253),'Vitinha no Frosinone');
assert.ok(after['Málaga CF'].includes(207421),'Trossard no Málaga');
for(const n of ['US Lecce','AC Monza']) assert.ok(!CF.clubs.find(c=>c.name===n));
for(const n of ['Hull City','Coventry City','R. Racing Club','Málaga CF','Frosinone Calcio']) assert.ok(CF.clubs.find(c=>c.name===n));

assert.ok(after['Ipswich Town'].includes(275298),'Pavlović no Ipswich');
assert.ok(after['Ipswich Town'].includes(225645),'Arrascaeta no Ipswich');
assert.ok(!after['Ipswich Town'].includes(208722),'Mané saiu do Ipswich');
assert.ok(!after['Ipswich Town'].includes(209981),'Bounou saiu do Ipswich');
assert.ok(after['Valencia CF'].includes(246147),'Greenwood no Valencia');
assert.ok(after['Valencia CF'].includes(222492),'Sané no Valencia');
assert.ok(!CF.initial_transfers.some(t=>t.to_db==='Ipswich Town'&&/Mané|Bounou/i.test(t.name)));
console.log('budget.test.js ok',CF.clubs.length,'clubes, total €31900 mi');
