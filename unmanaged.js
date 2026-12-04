// Clubes da liga sem técnico: verba 0, sem negociar, fora da meta de 6, jogos normais (Robson 02/12/2026).
// Se alguém assumir um desses times depois, devolver a verba da faixa fica como decisão em aberto.
const E=require('./europa');
const ESPANYOL=292;
const ESPANYOL_MIG='espanyol-unmanaged-0412';
function leagueClubIds(){
 if(E.CLUBS&&E.CLUBS.length)return E.CLUBS.slice();
 return [];
}
async function unmanagedIds(db,roomId){
 const mans=new Set((await db.query('SELECT club_id FROM room_managers WHERE room_id=$1 AND club_id IS NOT NULL',[roomId])).rows.map(x=>+x.club_id));
 return leagueClubIds().filter(id=>!mans.has(+id));
}
async function unmanagedSet(db,roomId){return new Set(await unmanagedIds(db,roomId));}
async function isUnmanaged(db,roomId,clubId){if(!clubId)return false;return (await unmanagedSet(db,roomId)).has(+clubId);}
const ERR_MARKET='Esse clube está sem técnico e não participa do mercado.';
const ERR_BID='Times sem técnico não podem dar lance.';

// 04/12/2026: o Espanyol passa a ser tratado como os 8 originais (verba 0). Rodada uma vez (lib_migrations), para não apagar premiação por jogo depois.
async function applyRoomState(pool,room){
 if(!pool||!room||process.env.NODE_ENV==='test')return {ok:0};
 await pool.query('CREATE TABLE IF NOT EXISTS lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now())');
 if((await pool.query('SELECT 1 FROM lib_migrations WHERE name=$1',[ESPANYOL_MIG])).rows.length)return {ok:1,already:1};
 const c=await pool.connect();
 try{
  await c.query('BEGIN');
  if((await c.query('SELECT 1 FROM lib_migrations WHERE name=$1',[ESPANYOL_MIG])).rows.length){await c.query('ROLLBACK');return {ok:1,already:1};}
  const [man]=(await c.query('SELECT 1 FROM room_managers WHERE room_id=$1 AND club_id=$2',[room.id,ESPANYOL])).rows;
  if(man){await c.query('ROLLBACK');return {ok:1,skipped:'has_manager'};}
  const [rc]=(await c.query('SELECT budget FROM room_clubs WHERE room_id=$1 AND club_id=$2 FOR UPDATE',[room.id,ESPANYOL])).rows;
  const before=rc==null?null:+rc.budget;
  await c.query('UPDATE room_clubs SET budget=0 WHERE room_id=$1 AND club_id=$2',[room.id,ESPANYOL]);
  const offers=await c.query("UPDATE offers SET status='expired',reason='Time sem técnico: proposta cancelada.',updated_at=now() WHERE room_id=$1 AND status IN ('pending','countered','club_accepted') AND (buyer_club=$2 OR seller_club=$2) RETURNING id",[room.id,ESPANYOL]);
  await c.query('DELETE FROM lineups WHERE room_id=$1 AND club_id=$2',[room.id,ESPANYOL]);
  await c.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',[room.id,'📋 O RCD Espanyol passa a ser tratado como time sem técnico: verba 0, sem negociar e sem punição da meta de 6, e joga normalmente. Continua recebendo a premiação por jogo.']);
  await c.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
  await c.query('INSERT INTO lib_migrations(name) VALUES($1)',[ESPANYOL_MIG]);
  await c.query('COMMIT');
  console.log('unmanaged: Espanyol verba',before,'-> 0, ofertas canceladas',offers.rowCount);
  return {ok:1,before,budget:0,offers:offers.rowCount};
 }catch(e){await c.query('ROLLBACK');console.error('unmanaged Espanyol',e.message);return {ok:0,error:e.message};}
 finally{c.release();}
}

module.exports={leagueClubIds,unmanagedIds,unmanagedSet,isUnmanaged,ERR_MARKET,ERR_BID,ESPANYOL,ESPANYOL_MIG,applyRoomState};
