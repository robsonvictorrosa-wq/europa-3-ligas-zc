// Jogadores criados por pedido do admin, que não existem no FC27.
const fs=require('fs'),path=require('path');
const VAL=require('./value');
const CFG=JSON.parse(fs.readFileSync(path.join(__dirname,'config/created-players.json'),'utf8'));
const wageOf=o=>Math.round(80000*Math.exp(0.12*((+o||80)-75))/100)*100;

function ageOn(dob,ref){
  if(!dob)return null;
  const [y,m,d]=String(dob).split('-').map(Number);
  const [ty,tm,td]=String(ref||'2026-12-02').split('-').map(Number);
  return ty-y-((tm<m||(tm===m&&td<d))?1:0);
}

function describe(){
  return (CFG.players||[]).map(p=>{
    const overall=+p.overall;
    let potential=+p.potential||overall;
    const age=p.age!=null?+p.age:(ageOn(p.dob)??25);
    if(age>=33)potential=overall;
    let positions=p.positions?p.positions.slice():[p.pos];
    if(!Array.isArray(positions))positions=[p.pos];
    if(p.pos&&!positions.includes(p.pos))positions.unshift(p.pos);
    if(Array.isArray(p.add_positions))for(const x of p.add_positions)if(x&&!positions.includes(x))positions.push(x);
    const row={
      id:+p.id,name:p.name,nationality:p.nationality||'Brasil',
      primary_position:p.pos||positions[0],positions,
      overall,potential,age,
      height_cm:+p.height_cm||180,weight_kg:+p.weight_kg||75,
      preferred_foot:p.preferred_foot||'Direito',
      weak_foot:p.weak_foot??3,skill_moves:p.skill_moves??3,
      gender:p.gender||'Homem',is_legend:p.is_legend?1:0,contract_end:p.contract_end||2028,
      wage:wageOf(overall),club_id:+p.club_id
    };
    row.market_value=VAL(row);
    return row;
  });
}

function insertSqlite(db){
  const rows=describe();
  const ins=db.prepare(`INSERT INTO players(id,name,nationality,club_id,base_club_id,positions,primary_position,overall,potential,age,height_cm,weight_kg,preferred_foot,weak_foot,skill_moves,gender,market_value,wage,release_clause,contract_end,stats,is_legend)
    VALUES(@id,@name,@nationality,@club_id,@base_club_id,@positions,@primary_position,@overall,@potential,@age,@height_cm,@weight_kg,@preferred_foot,@weak_foot,@skill_moves,@gender,@market_value,@wage,NULL,@contract_end,'{}',@is_legend)`);
  const upd=db.prepare(`UPDATE players SET name=@name,nationality=@nationality,positions=@positions,primary_position=@primary_position,overall=@overall,potential=@potential,age=@age,height_cm=@height_cm,weight_kg=@weight_kg,preferred_foot=@preferred_foot,weak_foot=@weak_foot,skill_moves=@skill_moves,market_value=@market_value,wage=@wage,contract_end=@contract_end,is_legend=@is_legend WHERE id=@id`);
  const created=[],touched=new Set();
  db.transaction(()=>{
    for(const p of rows){
      if(!p.id)throw new Error('created-players: id obrigatório para '+p.name);
      const dest=+p.club_id;
      if(!dest||!db.prepare('SELECT id FROM clubs WHERE id=?').get(dest))throw new Error('created-players: clube '+dest+' ausente para '+p.name);
      const cur=db.prepare('SELECT * FROM players WHERE id=?').get(p.id);
      const payload={...p,base_club_id:cur?cur.base_club_id:dest,positions:JSON.stringify(p.positions)};
      if(!cur){ins.run(payload);created.push(p);touched.add(dest);}
      else{
        upd.run(payload);
        if(cur.club_id)touched.add(+cur.club_id);
      }
    }
  })();
  if(created.length)require('./gen-attrs').fill(db,created.map(p=>({id:p.id,overall:p.overall,pos:p.primary_position})));
  const val=db.prepare('UPDATE players SET market_value=? WHERE id=?');
  for(const p of rows){const cur=db.prepare('SELECT * FROM players WHERE id=?').get(p.id);if(cur)val.run(VAL(cur),p.id);}
  recClubs(db,touched);
  const released=releaseInSqlite(db);
  console.log('created-players:',rows.length,'jogadores, criados',created.length,'liberados',released.length);
  return {players:rows,created:created.length,released};
}


async function seedRoom(pool,uni,room){
  if(!room)return {ok:0};
  const rows=describe();
  for(const p of rows){
    const dest=+p.club_id;
    if(!dest)continue;
    await pool.query(`INSERT INTO room_players(room_id,player_id,club_id,overall,potential,age,wage,market_value,contract_end)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
      ON CONFLICT(room_id,player_id) DO NOTHING /* 14/12/2026: quem já está na sala mantém over/valor evoluídos (o UPDATE regravava o over do cadastro a cada boot e apagava a evolução) */`,
      [room.id,p.id,dest,p.overall,p.potential,p.age,p.wage,p.market_value,p.contract_end||2028]);
  }
  const released=await applyRoomReleases(pool,uni,room);
  const restored=await restoreSoldOwnership(pool,room);
  console.log('created-players: sala',room.code,'jogadores',rows.length,'liberados',released.released||0,'restaurados',restored.restored||0);
  return {ok:1,n:rows.length,released:released.released||0,restored:restored.restored||0};
}

// Se o jogador já foi transferido, o clube atual é o da última transferência ok (não o clube do JSON).
async function restoreSoldOwnership(pool,room){
  if(!room)return {ok:0,restored:0};
  const ids=describe().map(p=>p.id);
  if(!ids.length)return {ok:1,restored:0};
  const {rows}=await pool.query(`UPDATE room_players rp SET club_id=x.to_club
    FROM (
      SELECT DISTINCT ON (t.player_id) t.player_id, t.to_club
      FROM transfers t
      WHERE t.room_id=$1 AND t.status='ok' AND t.player_id=ANY($2::int[])
      ORDER BY t.player_id, t.created_at DESC, t.id DESC
    ) x
    WHERE rp.room_id=$1 AND rp.player_id=x.player_id AND rp.club_id IS DISTINCT FROM x.to_club
    RETURNING rp.player_id, rp.club_id`,[room.id,ids]);
  if(rows.length)await pool.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
  if(rows.length)console.log('created-players: restaurados',rows.length,'jogadores vendidos na sala',room.code);
  return {ok:1,restored:rows.length,players:rows};
}


function freeClubId(db){
  const row=db.prepare(`SELECT c.id FROM clubs c JOIN leagues l ON l.id=c.league_id WHERE c.name=? AND l.kind='free' ORDER BY c.id LIMIT 1`).get('Sem Clube');
  if(!row)throw new Error('created-players: clube Sem Clube ausente');
  return +row.id;
}

function recClubs(db,ids){
  const rec=db.prepare(`UPDATE clubs SET n_players=(SELECT count(*) FROM players WHERE club_id=?),squad_value=(SELECT coalesce(sum(market_value),0) FROM players WHERE club_id=?),wage_bill=(SELECT coalesce(sum(wage),0) FROM players WHERE club_id=?),overall=(SELECT round(avg(overall),1) FROM players WHERE club_id=?) WHERE id=?`);
  for(const id of ids)if(id)rec.run(id,id,id,id,id);
}

// Trossard e outros substitutos: no universo vão para Sem Clube, sem mexer na verba.
function releaseInSqlite(db){
  const list=CFG.releases||[];
  if(!list.length)return [];
  const free=freeClubId(db);
  const moved=[],touched=new Set();
  const mv=db.prepare('UPDATE players SET club_id=? WHERE id=?');
  db.transaction(()=>{
    for(const r of list){
      const p=db.prepare('SELECT id,name,club_id FROM players WHERE id=?').get(r.player_id);
      if(!p)throw new Error('created-players: jogador a liberar ausente: '+(r.name||r.player_id));
      if(+p.club_id===free)continue;
      const from=p.club_id;
      mv.run(free,p.id);
      if(from)touched.add(+from);
      touched.add(free);
      moved.push({id:p.id,name:p.name,from,to:free});
    }
  })();
  recClubs(db,touched);
  if(moved.length)console.log('created-players: liberados',moved.map(x=>x.name+' → Sem Clube').join(', '));
  return moved;
}

async function logTransferIfMissing(pool,room,{player_id,from,to,fee,wage,kind}){
  const exists=(await pool.query(`SELECT id FROM transfers WHERE room_id=$1 AND player_id=$2 AND from_club=$3 AND to_club=$4 AND kind=$5 AND status='ok' AND fee=$6 LIMIT 1`,
    [room.id,player_id,from,to,kind,fee||0])).rows[0];
  if(exists)return {id:exists.id,created:0};
  const ins=await pool.query(`INSERT INTO transfers(room_id,season,day,player_id,from_club,to_club,fee,wage,kind,human,status)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,false,'ok') RETURNING id`,
    [room.id,room.season||2026,room.market_day||0,player_id,from,to,fee||0,wage||0,kind]);
  return {id:ins.rows[0].id,created:1};
}

// Na sala: só libera se o jogador ainda está no clube de origem (ou já no Sem Clube, para gravar o override).
// Se já foi transferido para outro clube depois, não desfaz. Sem movimento de verba.
async function applyRoomReleases(pool,uni,room){
  const list=CFG.releases||[];
  if(!list.length||!room)return {released:0,logged:0};
  const free=freeClubId(uni);
  let released=0,logged=0,events=0;
  for(const r of list){
    const from=+r.from_club_id;
    const dest=+(r.replaced_by||0);
    const [rp]=(await pool.query('SELECT * FROM room_players WHERE room_id=$1 AND player_id=$2',[room.id,r.player_id])).rows;
    const base=uni.prepare('SELECT club_id,wage,overall,potential,age,market_value,name FROM players WHERE id=?').get(r.player_id);
    const cur=rp&&rp.club_id!=null?+rp.club_id:(base&&base.club_id!=null?+base.club_id:null);
    const last=(await pool.query(`SELECT id,from_club,to_club,kind,status FROM transfers WHERE room_id=$1 AND player_id=$2 AND status='ok' ORDER BY created_at DESC,id DESC LIMIT 1`,[room.id,r.player_id])).rows[0];
    if(cur!=null&&cur!==from&&cur!==free){
      continue;
    }
    // Só relibera se ainda não houve destino depois da liberação. Uma compra de volta ao clube de origem não pode ser desfeita no seed (Trossard/Málaga, 05/12/2026).
    if(last){
      const kind=r.kind||'liberação';
      const stillReleased=last.kind===kind&&+last.to_club===free;
      if(!stillReleased)continue;
    }
    const needMove=cur!==free||!rp||+rp.club_id!==free;
    if(needMove){
      const p=base||{};
      await pool.query(`INSERT INTO room_players(room_id,player_id,club_id,overall,potential,age,wage,market_value)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8)
        ON CONFLICT(room_id,player_id) DO UPDATE SET club_id=$3`,
        [room.id,r.player_id,free,p.overall||null,p.potential||null,p.age||null,p.wage||null,p.market_value||null]);
      await pool.query('UPDATE lineups SET starters=NULL WHERE room_id=$1 AND club_id=$2 AND $3=ANY(starters)',[room.id,from,r.player_id]);
      await pool.query("UPDATE offers SET status='expired',reason='O jogador já se transferiu',updated_at=now() WHERE room_id=$1 AND player_id=$2 AND status IN ('pending','countered','club_accepted')",[room.id,r.player_id]);
      released++;
    }
    const tr=await logTransferIfMissing(pool,room,{player_id:r.player_id,from,to:free,fee:0,wage:base?.wage||0,kind:r.kind||'liberação'});
    logged+=tr.created;
    if(dest){
      const created=describe().find(x=>x.id===dest);
      if(created){
        const cr=await logTransferIfMissing(pool,room,{player_id:created.id,from:free,to:+created.club_id,fee:0,wage:created.wage||0,kind:'criação'});
        logged+=cr.created;
      }
    }
    if(tr.created){
      const who=base?.name||r.name||('id '+r.player_id);
      const sub=dest&&describe().find(x=>x.id===dest);
      const club=uni.prepare('SELECT name FROM clubs WHERE id=?').get(from)?.name||'clube de origem';
      const txt=sub?`🔄 ${sub.name} entra no lugar de ${who} no ${club}. ${who} fica sem clube, sem movimento de verba.`:`🔄 ${who} foi liberado e fica sem clube, sem movimento de verba.`;
      await pool.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',[room.id,txt]);
      events++;
    }
  }
  if(released||logged)await pool.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
  if(released||logged)console.log('created-players: sala',room.code,'liberações',released,'transferências novas',logged,'eventos',events);
  return {released,logged,events};
}

module.exports={CFG,wageOf,ageOn,describe,insertSqlite,seedRoom,restoreSoldOwnership,freeClubId,releaseInSqlite,applyRoomReleases};
