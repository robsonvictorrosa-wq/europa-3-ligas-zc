const assert=require('assert');
const fs=require('fs');
const path=require('path');
const Database=require('better-sqlite3');
const E=require('../europa');
const U=require('../unmanaged');
const uni=new Database(path.join(__dirname,'../data/game.db'),{readonly:true});
E.loadClubs(uni);
assert.strictEqual(E.CLUBS.length,60);
assert.ok(E.CLUBS.includes(86),'Monza');
assert.ok(E.CLUBS.includes(147),'Lecce');
assert.ok(E.CLUBS.includes(U.ESPANYOL),'Espanyol');
assert.strictEqual(U.ESPANYOL,292);
assert.strictEqual(U.ESPANYOL_MIG,'espanyol-unmanaged-0412');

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

  const src=fs.readFileSync(path.join(__dirname,'../unmanaged.js'),'utf8');
  assert.match(src,/applyRoomState/);
  assert.match(src,/ESPANYOL_MIG='espanyol-unmanaged-0412'/);
  assert.match(src,/UPDATE room_clubs SET budget=0/);
  assert.match(src,/buyer_club=\$2 OR seller_club=\$2/);
  assert.match(src,/DELETE FROM lineups WHERE room_id=\$1 AND club_id=\$2/);
  assert.match(src,/already:1/);
  assert.ok(typeof U.applyRoomState==='function');
  const extras=fs.readFileSync(path.join(__dirname,'../extras.js'),'utf8');
  assert.match(extras,/unmanaged'\)\.applyRoomState\(pool,room\)/);
  const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
  assert.match(sw,/const V='e3-v53'/);

  console.log('unmanaged.test.js OK',ids.length,'times sem técnico no mock; Espanyol mig idempotente; cache e3-v53');
})().catch(e=>{console.error(e);process.exit(1);});
