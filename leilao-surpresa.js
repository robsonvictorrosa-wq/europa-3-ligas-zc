// Leilão surpresa 02/12/2026: jogadores do Brasileirão, só para clubes que não levaram lenda.
const fs=require('fs'),path=require('path');
const VAL=require('./value');
const CF=require('./config/europa.json');
const CFG=JSON.parse(fs.readFileSync(path.join(__dirname,'config/leilao-surpresa.json'),'utf8'));
const ID0=+CFG.id_start;
const LIB=new Set((CF.clubs||[]).map(c=>+c.id));
const defMin=p=>Math.max(1e5,Math.round((+p.market_value||1e6)*(CF.auction?.min_bid_pct??.5)/1e5)*1e5);
const wageOf=o=>Math.round(80000*Math.exp(0.12*((+o||80)-75))/100)*100;
const PRE_WIN_SQL="SELECT DISTINCT winner_club FROM auction_lots WHERE room_id=$1 AND season=$2 AND stage='pre' AND status='sold' AND winner_club IS NOT NULL";
const EXCL_ERR='Seu clube já levou um jogador no leilão de lendas e não pode dar lance neste leilão surpresa.';

function ageOn(dob,ref){
  if(!dob)return null;
  const [y,m,d]=String(dob).split('-').map(Number);
  const [ty,tm,td]=String(ref||'2026-12-02').split('-').map(Number);
  return ty-y-((tm<m||(tm===m&&td<d))?1:0);
}

function pidOf(p,i){return p.id!=null?+p.id:ID0+i;}

function scaleStats(stats,oldOvr,newOvr){
  let s={};try{s=JSON.parse(typeof stats==='string'?stats:JSON.stringify(stats||{}))||{}}catch(e){s={}}
  const dlt=(+newOvr||0)-(+oldOvr||0);
  if(!dlt||!s||typeof s!=='object')return s;
  const oldTotal=s.total;let nKeys=0;
  for(const k of Object.keys(s)){
    if(k==='total')continue;
    nKeys++;
    s[k]=Math.max(1,Math.min(99,Math.round((+s[k]||0)+dlt)));
  }
  if(oldTotal!=null)s.total=Math.round((+oldTotal||0)+dlt*nKeys);
  return s;
}

function canClubBid(preWinners,clubId){
  if(preWinners&&preWinners.has(+clubId))return {ok:false,error:EXCL_ERR};
  return {ok:true};
}

function describe(db){
  return (CFG.players||[]).map((p,i)=>{
    const id=pidOf(p,i),existing=p.id!=null?db&&db.prepare('SELECT * FROM players WHERE id=?').get(+p.id):null;
    const overall=+p.overall;
    let potential=+p.potential||overall;
    const age=existing?+existing.age:(ageOn(p.dob)??25);
    if(age>=33)potential=overall;
    let positions=p.positions?p.positions.slice():(existing?(()=>{try{return JSON.parse(existing.positions||'[]')}catch(e){return[]}})():[p.pos]);
    if(!Array.isArray(positions))positions=[p.pos];
    if(p.pos&&!positions.includes(p.pos))positions.unshift(p.pos);
    if(Array.isArray(p.add_positions))for(const x of p.add_positions)if(x&&!positions.includes(x))positions.push(x);
    const row={
      id,name:existing?existing.name:p.name,nationality:existing?existing.nationality:p.nationality,
      primary_position:p.pos||(existing&&existing.primary_position),positions,
      overall,potential,age,from_base:!!existing,
      height_cm:existing?existing.height_cm:p.height_cm,weight_kg:existing?existing.weight_kg:p.weight_kg,
      preferred_foot:existing?existing.preferred_foot:p.preferred_foot,
      weak_foot:existing?existing.weak_foot:(p.weak_foot??3),skill_moves:existing?existing.skill_moves:(p.skill_moves??2),
      gender:existing?existing.gender:'Homem',is_legend:0,contract_end:existing?existing.contract_end:2028,
      wage:existing&&existing.wage?existing.wage:wageOf(overall),
      blocked_if_in_league:existing&&LIB.has(+existing.club_id)
    };
    row.market_value=VAL(row);row.min_bid=defMin(row);
    if(existing)row.src_club_id=+existing.club_id;
    return row;
  });
}

function list(db){return describe(db).filter(p=>!p.blocked_if_in_league);}

function clubId(db){
  const row=db.prepare('SELECT id FROM clubs WHERE name=?').get(CFG.club);
  return row?row.id:null;
}

function insertSqlite(db){
  let lg=db.prepare('SELECT id FROM leagues WHERE name=?').get('Europa 3 Ligas ZC – leilão surpresa');
  lg=lg?lg.id:db.prepare("INSERT INTO leagues(name,country,tier,gender,kind) VALUES('Europa 3 Ligas ZC – leilão surpresa','Vários',1,'M','special')").run().lastInsertRowid;
  let club=db.prepare('SELECT id FROM clubs WHERE name=?').get(CFG.club);
  club=club?club.id:db.prepare('INSERT INTO clubs(name,league_id,n_players,overall,squad_value,wage_bill,budget) VALUES(?,?,0,NULL,0,0,0)').run(CFG.club,lg).lastInsertRowid;
  const planned=describe(db);
  const blocked=planned.filter(p=>p.blocked_if_in_league);
  if(blocked.length)console.warn('leilão surpresa: fora (já nos 60):',blocked.map(p=>p.name+' #'+p.id).join(', '));
  const rows=planned.filter(p=>!p.blocked_if_in_league);
  const ins=db.prepare(`INSERT INTO players(id,name,nationality,club_id,base_club_id,positions,primary_position,overall,potential,age,height_cm,weight_kg,preferred_foot,weak_foot,skill_moves,gender,market_value,wage,release_clause,contract_end,stats,is_legend)
    VALUES(@id,@name,@nationality,@club_id,@base_club_id,@positions,@primary_position,@overall,@potential,@age,@height_cm,@weight_kg,@preferred_foot,@weak_foot,@skill_moves,@gender,@market_value,@wage,NULL,@contract_end,'{}',0)`);
  const upd=db.prepare(`UPDATE players SET club_id=@club_id,positions=@positions,primary_position=@primary_position,overall=@overall,potential=@potential,age=@age,market_value=@market_value,wage=@wage,stats=@stats WHERE id=@id`);
  const created=[],touched=new Set();
  db.transaction(()=>{
    for(const p of rows){
      const cur=db.prepare('SELECT * FROM players WHERE id=?').get(p.id);
      const payload={...p,club_id:club,base_club_id:cur?cur.base_club_id:club,positions:JSON.stringify(p.positions)};
      if(!cur){ins.run(payload);created.push(p);touched.add(club);}
      else{
        if(LIB.has(+cur.club_id)){console.warn('leilão surpresa: não move',p.name,'clube',cur.club_id);continue;}
        const stats=scaleStats(cur.stats,cur.overall,p.overall);
        const wage=cur.wage||p.wage;
        upd.run({...payload,stats:JSON.stringify(stats),wage});
        if(cur.club_id)touched.add(+cur.club_id);
        touched.add(club);
      }
    }
  })();
  if(created.length)require('./gen-attrs').fill(db,created.map(p=>({id:p.id,overall:p.overall,pos:p.primary_position})));
  const val=db.prepare('UPDATE players SET market_value=? WHERE id=?');
  for(const p of rows){const cur=db.prepare('SELECT * FROM players WHERE id=?').get(p.id);if(cur)val.run(VAL(cur),p.id);}
  const rec=db.prepare(`UPDATE clubs SET n_players=(SELECT count(*) FROM players WHERE club_id=?),squad_value=(SELECT coalesce(sum(market_value),0) FROM players WHERE club_id=?),wage_bill=(SELECT coalesce(sum(wage),0) FROM players WHERE club_id=?),overall=(SELECT round(avg(overall),1) FROM players WHERE club_id=?) WHERE id=?`);
  for(const id of touched)rec.run(id,id,id,id,id);
  console.log('leilão surpresa:',rows.length,'jogadores no clube',CFG.club,'id',club,'criados',created.length);
  return {club_id:club,players:rows,created:created.length,blocked};
}

async function seedRoom(pool,uni,room){
  if(!room)return {ok:0};
  const cid=clubId(uni);
  if(!cid){console.warn('leilão surpresa: clube ausente no sqlite');return {ok:0};}
  const rows=list(uni);
  await pool.query('INSERT INTO room_clubs(room_id,club_id,budget,wage_budget) VALUES($1,$2,0,0) ON CONFLICT(room_id,club_id) DO NOTHING',[room.id,cid]);
  for(const p of rows){
    await pool.query(`INSERT INTO room_players(room_id,player_id,club_id,overall,potential,age,wage,market_value,contract_end)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
      ON CONFLICT(room_id,player_id) DO NOTHING /* 14/12/2026: quem já está na sala mantém over/valor evoluídos (o UPDATE regravava o over do cadastro a cada boot e apagava a evolução) */`,
      [room.id,p.id,cid,p.overall,p.potential,p.age,p.wage,p.market_value,p.contract_end||2028]);
  }
  const opens=CFG.opens_at,closes=CFG.closes_at;
  let added=0;
  for(const p of rows){
    const {rowCount}=await pool.query(`INSERT INTO auction_lots(room_id,season,player_id,from_club,min_bid,status,created_round,stage,opens_at,closes_at)
      SELECT $1,$2,$3,$4,$5,'open',0,'surpresa',$6::timestamptz,$7::timestamptz
      WHERE NOT EXISTS (SELECT 1 FROM auction_lots WHERE room_id=$1 AND season=$2 AND player_id=$3 AND stage='surpresa')`,
      [room.id,room.season,p.id,cid,p.min_bid,opens,closes]);
    if(rowCount)added++;
  }
  if(added){
    await pool.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',[room.id,
      '🔨 Leilão surpresa aberto até às 12:00 (horário de Brasília): 11 jogadores do Brasileirão. Só podem dar lance os times que não levaram ninguém no leilão de lendas. Cada time leva no máximo 1 jogador, o lance não pode ser retirado, e nos últimos 5 minutos cada lance prorroga o lote por 60 segundos. Não há valor máximo. Sem lance, o jogador fica travado e não entra no mercado.']);
    await pool.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
  }
  console.log('leilão surpresa: sala',room.code,'lotes novos',added);
  const restored=await restoreSoldOwnership(pool,room);
  return {ok:1,added,club_id:cid,n:rows.length,restored:restored.restored||0};
}

// Se o jogador já foi vendido, o clube atual é o da última transferência ok (não o clube do leilão).
// Não mexe em verba: a cobrança acontece só no execute da venda.
async function restoreSoldOwnership(pool,room){
  if(!room)return {ok:0,restored:0};
  const {rows}=await pool.query(`UPDATE room_players rp SET club_id=x.to_club
    FROM (
      SELECT DISTINCT ON (t.player_id) t.player_id, t.to_club
      FROM transfers t
      JOIN auction_lots l ON l.room_id=t.room_id AND l.player_id=t.player_id AND l.season=$2 AND l.stage='surpresa' AND l.status='sold'
      WHERE t.room_id=$1 AND t.status='ok'
      ORDER BY t.player_id, t.created_at DESC, t.id DESC
    ) x
    WHERE rp.room_id=$1 AND rp.player_id=x.player_id AND rp.club_id IS DISTINCT FROM x.to_club
    RETURNING rp.player_id, rp.club_id`,[room.id,room.season]);
  if(rows.length)await pool.query('UPDATE rooms SET version=version+1 WHERE id=$1',[room.id]);
  if(rows.length)console.log('leilão surpresa: restaurados',rows.length,'jogadores vendidos na sala',room.code);
  return {ok:1,restored:rows.length,players:rows};
}

module.exports={CFG,ID0,EXCL_ERR,PRE_WIN_SQL,defMin,wageOf,ageOn,pidOf,canClubBid,describe,list,clubId,insertSqlite,seedRoom,restoreSoldOwnership,LIB};
