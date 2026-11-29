const assert=require('assert');
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const ROOT=path.join(__dirname,'..');
const CF=JSON.parse(fs.readFileSync(path.join(ROOT,'config/europa.json'),'utf8'));
const src=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT,'data/fc27.json.gz'))).toString('utf8'));
const STEP=100e6,CAP=1000e6;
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
  assert.ok(ovrs.length>=18,c.db+' sem elenco');
  return {name:c.name,ovr_all:avg(ovrs)};
});
raw.sort((a,b)=>b.ovr_all-a.ovr_all||a.name.localeCompare(b.name,'pt'));
const maxO=raw[0].ovr_all,minO=raw[raw.length-1].ovr_all;
assert.strictEqual(raw[0].name,'Arsenal');
assert.strictEqual(raw[raw.length-1].name,'Málaga CF');
const budgetOf=ovr=>Math.min(CAP,Math.max(0,Math.round(((maxO-ovr)/(maxO-minO))*10)*STEP));
for(const c of CF.clubs){
  const r=raw.find(x=>x.name===c.name);
  assert.strictEqual(c.budget,budgetOf(r.ovr_all),c.name+' verba divergente');
  assert.ok(Math.abs(c.ovr_all-Math.round(r.ovr_all*100)/100)<1e-9,c.name+' ovr_all');
}
assert.strictEqual(CF.clubs.find(c=>c.name==='Arsenal').budget,0);
assert.strictEqual(CF.clubs.find(c=>c.name==='Málaga CF').budget,1000e6);
assert.strictEqual(CF.clubs.length,58);
assert.strictEqual(CF.clubs.reduce((s,c)=>s+c.budget,0),37100e6);
assert.ok(CF.clubs.every(c=>c.budget%100e6===0 && c.budget>=0 && c.budget<=1000e6));
for(const n of ['US Lecce','AC Monza']) assert.ok(!CF.clubs.find(c=>c.name===n));
for(const n of ['Hull City','Coventry City','R. Racing Club','Málaga CF','Frosinone Calcio']) assert.ok(CF.clubs.find(c=>c.name===n));
assert.ok(after['Frosinone Calcio'].includes(255253),'Vitinha no Frosinone');
assert.ok(!after['PSG']?.includes(255253));
assert.ok(after['Málaga CF'].includes(207421),'Trossard no Málaga');
console.log('budget.test.js ok',CF.clubs.length,'clubes, total €37100 mi');
