// Punições de pontos na liga nacional (room_clubs.penalty_pts).
// Não entram na tabela de copas, Champions ou Europa League.
// Times sem técnico nunca recebem punição.
const U=require('./unmanaged');

const TAG='penalty-admin-0412';
const SOURCE='admin-0412';
const PTS=3;
const AT='2026-12-04';
const BATCH=[
  {club_id:728,name:'Atlético de Madrid',manager:'Breno'},
  {club_id:614,name:'Real Betis',manager:'Trevo'},
  {club_id:607,name:'R. Racing Club',manager:'Mota'},
  {club_id:222,name:'Venezia FC',manager:'Gurd'}
];

function reasonOf(x){
  return `Punição administrativa — técnico ${x.manager} (${AT.split('-').reverse().join('/')})`;
}
function marker(pts){
  const n=Math.abs(+pts||0);
  return n?`-${n} pts (punição)`:'';
}
function penForTable(kind,pen){
  return kind==='league'?pen:undefined;
}

async function ensureSchema(db){
  await db.query(`CREATE TABLE IF NOT EXISTS lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now())`);
  await db.query(`CREATE TABLE IF NOT EXISTS room_penalties(
    id SERIAL PRIMARY KEY,
    room_id INT REFERENCES rooms(id) ON DELETE CASCADE,
    club_id INT NOT NULL,
    season INT,
    pts INT NOT NULL,
    reason TEXT,
    source TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    created_by TEXT
  )`);
  await db.query(`CREATE UNIQUE INDEX IF NOT EXISTS room_penalties_src ON room_penalties(room_id,club_id,source) WHERE source IS NOT NULL`);
}

async function totalOf(db,roomId,clubId){
  const [r]=(await db.query('SELECT penalty_pts FROM room_clubs WHERE room_id=$1 AND club_id=$2',[roomId,clubId])).rows;
  return +(r?.penalty_pts||0);
}

async function addPenalty(db,room,{club_id,pts,reason,source,created_by,season}){
  const cid=+club_id,n=+pts;
  if(!cid||!(n>0))throw new Error('Clube e pontos são obrigatórios');
  if(await U.isUnmanaged(db,room.id,cid))throw new Error('Times sem técnico não recebem punição.');
  const [rc]=(await db.query('SELECT club_id FROM room_clubs WHERE room_id=$1 AND club_id=$2',[room.id,cid])).rows;
  if(!rc)throw new Error('Clube não encontrado na sala');
  if(source){
    const [ex]=(await db.query('SELECT id FROM room_penalties WHERE room_id=$1 AND club_id=$2 AND source=$3',[room.id,cid,source])).rows;
    if(ex)return {ok:true,already:true,id:ex.id,club_id:cid,pts:n};
  }
  const {rows:[row]}=await db.query(
    'INSERT INTO room_penalties(room_id,club_id,season,pts,reason,source,created_by) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING *',
    [room.id,cid,season??room.season,n,reason||'Punição administrativa',source||null,created_by||null]
  );
  await db.query('UPDATE room_clubs SET penalty_pts=penalty_pts+$3 WHERE room_id=$1 AND club_id=$2',[room.id,cid,n]);
  return {ok:true,already:false,id:row.id,club_id:cid,pts:n,reason:row.reason,total:await totalOf(db,room.id,cid)};
}

async function removePenalty(db,room,id){
  const [row]=(await db.query('SELECT * FROM room_penalties WHERE id=$1 AND room_id=$2',[+id,room.id])).rows;
  if(!row)throw new Error('Punição não encontrada');
  await db.query('DELETE FROM room_penalties WHERE id=$1',[row.id]);
  await db.query('UPDATE room_clubs SET penalty_pts=GREATEST(0,penalty_pts-$3) WHERE room_id=$1 AND club_id=$2',[room.id,row.club_id,row.pts]);
  return {ok:true,id:row.id,club_id:row.club_id,pts:row.pts,total:await totalOf(db,room.id,row.club_id)};
}

async function listPenalties(db,room,cname=id=>String(id)){
  const rows=(await db.query('SELECT * FROM room_penalties WHERE room_id=$1 ORDER BY id',[room.id])).rows;
  const totals=new Map((await db.query('SELECT club_id,penalty_pts FROM room_clubs WHERE room_id=$1 AND penalty_pts<>0',[room.id])).rows.map(x=>[x.club_id,+x.penalty_pts]));
  return rows.map(x=>({
    id:x.id,club_id:x.club_id,club:cname(x.club_id),pts:+x.pts,reason:x.reason,source:x.source,
    season:x.season,created_at:x.created_at,created_by:x.created_by,total:totals.get(x.club_id)||0
  }));
}

async function clearRoom(db,roomId){
  await db.query('DELETE FROM room_penalties WHERE room_id=$1',[roomId]);
  await db.query('UPDATE room_clubs SET penalty_pts=0 WHERE room_id=$1',[roomId]);
}

async function applyBatch(db,room,items,{source,created_by,season}={}){
  const um=await U.unmanagedSet(db,room.id);
  const out=[];
  for(const x of items){
    if(um.has(+x.club_id)){out.push({club_id:x.club_id,skipped:'unmanaged'});continue;}
    out.push(await addPenalty(db,room,{
      club_id:x.club_id,pts:x.pts||PTS,reason:x.reason||reasonOf(x),
      source:source||x.source,created_by,season:season??room.season
    }));
  }
  return out;
}

async function runPostgres(pool){
  await ensureSchema(pool);
  const [room]=(await pool.query("SELECT * FROM rooms WHERE code='LIGA'")).rows;
  if(!room)return {ok:false,reason:'no-room'};
  const [mig]=(await pool.query('SELECT name FROM lib_migrations WHERE name=$1',[TAG])).rows;
  const existing=(await pool.query('SELECT id,club_id,season FROM room_penalties WHERE room_id=$1 AND source=$2',[room.id,SOURCE])).rows;
  if(mig && existing.length && existing.every(x=>x.season!=null&&x.season!==room.season)){
    return {ok:true,already:true,skipped:'other-season'};
  }
  const c=await pool.connect();
  try{
    await c.query('BEGIN');
    await c.query('SELECT id FROM rooms WHERE id=$1 FOR UPDATE',[room.id]);
    if((await c.query('SELECT 1 FROM lib_migrations WHERE name=$1',[TAG])).rows.length){
      const left=(await c.query('SELECT id,season FROM room_penalties WHERE room_id=$1 AND source=$2',[room.id,SOURCE])).rows;
      if(left.length && left.every(x=>x.season!=null&&x.season!==room.season)){
        await c.query('ROLLBACK');
        return {ok:true,already:true,skipped:'other-season'};
      }
    }
    const applied=await applyBatch(c,room,BATCH,{source:SOURCE,created_by:'admin',season:room.season});
    const fresh=applied.filter(x=>x.ok&&!x.already&&!x.skipped);
    await c.query('INSERT INTO lib_migrations(name) VALUES($1) ON CONFLICT(name) DO NOTHING',[TAG]);
    if(fresh.length){
      const names=fresh.map(x=>{
        const it=BATCH.find(b=>b.club_id===x.club_id);
        return `${it?it.name:'clube '+x.club_id} -${x.pts}`;
      }).join(', ');
      await c.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',[room.id,`⚖️ Punição de 3 pontos na liga nacional: ${names}.`]);
      await c.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
    }
    await c.query('COMMIT');
    console.log('PENALTY ADMIN 0412',JSON.stringify({applied:applied.map(x=>({club_id:x.club_id,already:!!x.already,skipped:x.skipped||null,pts:x.pts||0}))}));
    return {ok:true,applied};
  }catch(e){
    await c.query('ROLLBACK').catch(()=>{});
    console.error('PENALTY ADMIN 0412 ERR',e.message);
    return {ok:false,error:e.message};
  }finally{c.release();}
}

function attach({app,q,pool,auth,wrap,fail,member,R,uni}){
  const cname=id=>R.C.get(id)?.name||uni.prepare('SELECT name FROM clubs WHERE id=?').get(id)?.name||String(id);
  const own=(room,r)=>{if(room.owner_id!==r.user.id&&!r.user.admin)throw fail('Só administradores',403);};
  app.get('/api/rooms/:code/zc/admin/penalties',auth,wrap(async(r,s)=>{
    const room=await member(r);own(room,r);
    s.json({items:await listPenalties(pool,room,cname)});
  }));
  app.post('/api/rooms/:code/zc/admin/penalties',auth,wrap(async(r,s)=>{
    const room=await member(r);own(room,r);
    const pts=Math.max(1,Math.round(+r.body?.pts||PTS));
    const c=await pool.connect();
    try{
      await c.query('BEGIN');
      await c.query('SELECT id FROM rooms WHERE id=$1 FOR UPDATE',[room.id]);
      const out=await addPenalty(c,room,{
        club_id:+r.body?.club_id,pts,reason:String(r.body?.reason||'').trim()||'Punição administrativa',
        source:r.body?.source?String(r.body.source):null,created_by:r.user.nick,season:room.season
      });
      if(!out.already){
        await c.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',[room.id,`⚖️ ${r.user.nick} aplicou -${out.pts} pts de punição ao ${cname(out.club_id)}.`]);
        await c.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
      }
      await c.query('COMMIT');
      s.json(out);
    }catch(e){await c.query('ROLLBACK').catch(()=>{});throw fail(e.message);}
    finally{c.release();}
  }));
  app.post('/api/rooms/:code/zc/admin/penalties/:id/remove',auth,wrap(async(r,s)=>{
    const room=await member(r);own(room,r);
    const c=await pool.connect();
    try{
      await c.query('BEGIN');
      await c.query('SELECT id FROM rooms WHERE id=$1 FOR UPDATE',[room.id]);
      const out=await removePenalty(c,room,+r.params.id);
      await c.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',[room.id,`⚖️ ${r.user.nick} removeu a punição de -${out.pts} pts do ${cname(out.club_id)}.`]);
      await c.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
      await c.query('COMMIT');
      s.json(out);
    }catch(e){await c.query('ROLLBACK').catch(()=>{});throw fail(e.message);}
    finally{c.release();}
  }));
}

module.exports={
  TAG,SOURCE,PTS,AT,BATCH,reasonOf,marker,penForTable,
  ensureSchema,addPenalty,removePenalty,listPenalties,clearRoom,applyBatch,runPostgres,attach
};
