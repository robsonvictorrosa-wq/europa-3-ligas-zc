// Clubes da liga sem técnico: verba 0, sem negociar, fora da meta de 6, jogos normais (Robson 02/12/2026).
// Se alguém assumir um desses times depois, devolver a verba da faixa fica como decisão em aberto.
const E=require('./europa');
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
module.exports={leagueClubIds,unmanagedIds,unmanagedSet,isUnmanaged,ERR_MARKET,ERR_BID};
