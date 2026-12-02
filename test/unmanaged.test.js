const assert=require('assert');
const Database=require('better-sqlite3');
const path=require('path');
const E=require('../europa');
const U=require('../unmanaged');
const uni=new Database(path.join(__dirname,'../data/game.db'),{readonly:true});
E.loadClubs(uni);
assert.strictEqual(E.CLUBS.length,60);
assert.ok(E.CLUBS.includes(86),'Monza');
assert.ok(E.CLUBS.includes(147),'Lecce');

const managed=new Set(E.CLUBS.slice(0,52)); // 8 sem técnico
const fake={query:async()=>({rows:[...managed].map(club_id=>({club_id}))})};
(async()=>{
  const ids=await U.unmanagedIds(fake,1);
  assert.strictEqual(ids.length,8);
  assert.ok(ids.includes(86)&&ids.includes(147));
  assert.ok(await U.isUnmanaged(fake,1,86));
  assert.ok(!(await U.isUnmanaged(fake,1,E.CLUBS[0])));
  const stNeed=cid=>(ids.includes(cid)?0:6);
  assert.strictEqual(stNeed(86),0);
  assert.strictEqual(stNeed(E.CLUBS[0]),6);
  console.log('unmanaged.test.js OK',ids.length,'times sem técnico no mock');
})().catch(e=>{console.error(e);process.exit(1);});
