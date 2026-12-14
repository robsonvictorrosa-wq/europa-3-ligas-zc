// Lendas do leilão de pré-temporada (Robson 30/11/2026): 33 jogadores criados, idade 33, sem evolução.
const fs=require('fs'),path=require('path');
const VAL=require('./value');
const CF=require('./config/europa.json');
const CFG=JSON.parse(fs.readFileSync(path.join(__dirname,'config/lendas.json'),'utf8'));
const ID0=+CFG.id_start;
const WAGE={83:160000,84:180000,85:200000,86:220000,87:260000,88:290000,89:310000,90:350000,91:400000};
const defMin=p=>Math.max(1e5,Math.round((+p.market_value||1e6)*(CF.auction?.min_bid_pct??.5)/1e5)*1e5);
const wageOf=o=>WAGE[+o]||Math.round(150000*Math.exp(0.12*(o-83))/100)*100;
function build(arr,id0){return arr.map((p,i)=>{
  const id=id0+i,overall=+p.overall,age=+CFG.age,row={id,name:p.name,nationality:p.nationality,primary_position:p.pos,positions:p.positions||[p.pos],overall,potential:overall,age,height_cm:p.height_cm,weight_kg:p.weight_kg,preferred_foot:p.preferred_foot,weak_foot:p.weak_foot??3,skill_moves:p.skill_moves??2,gender:'Homem',is_legend:1,contract_end:2028};
  row.market_value=VAL(row);row.wage=wageOf(overall);row.min_bid=defMin(row);return row;
});}
function list(){return build(CFG.players,ID0);}
// 2º lote (Robson 14/12/2026): 33 lendas, leilão do meio da fase de liga
const L2=CFG.lote2||{players:[]},ID2=+L2.id_start||0;
function list2(){return L2.players.length?build(L2.players,ID2):[];}
const listAll=()=>[...list(),...list2()];
const IDS=()=>listAll().map(p=>p.id);
function isLegendId(id){id=+id;return (id>=ID0&&id<ID0+CFG.players.length)||(ID2>0&&id>=ID2&&id<ID2+L2.players.length);}
function preAgenda(){
  const A=require('./agenda');
  const ag=A.build(CFG.start_day,{paused:false,prev:A.AG});
  ag.auction_close=CFG.closes;ag.market_open=CFG.market_open;
  ag._doc_lendas=`Leilão das lendas em ${CFG.start_day}: abre ${CFG.opens}, fecha ${CFG.closes}; mercado abre ${CFG.market_open} (horário de Brasília).`;
  return ag;
}
function insertSqlite(db){
  const hasCol=db.prepare("PRAGMA table_info(players)").all().some(c=>c.name==='is_legend');
  if(!hasCol)db.exec('ALTER TABLE players ADD COLUMN is_legend INT NOT NULL DEFAULT 0');
  let lg=db.prepare("SELECT id FROM leagues WHERE name=?").get('Europa 3 Ligas ZC – lendas');
  lg=lg?lg.id:db.prepare("INSERT INTO leagues(name,country,tier,gender,kind) VALUES('Europa 3 Ligas ZC – lendas','Vários',1,'M','special')").run().lastInsertRowid;
  let club=db.prepare("SELECT id FROM clubs WHERE name=?").get(CFG.club);
  club=club?club.id:db.prepare("INSERT INTO clubs(name,league_id,n_players,overall,squad_value,wage_bill,budget) VALUES(?,?,0,NULL,0,0,0)").run(CFG.club,lg).lastInsertRowid;
  const ins=db.prepare(`INSERT OR REPLACE INTO players(id,name,nationality,club_id,base_club_id,positions,primary_position,overall,potential,age,height_cm,weight_kg,preferred_foot,weak_foot,skill_moves,gender,market_value,wage,release_clause,contract_end,stats,is_legend)
    VALUES(@id,@name,@nationality,@club_id,@club_id,@positions,@primary_position,@overall,@potential,@age,@height_cm,@weight_kg,@preferred_foot,@weak_foot,@skill_moves,@gender,@market_value,@wage,NULL,@contract_end,'{}',1)`);
  const rows=listAll();
  db.transaction(()=>{for(const p of rows)ins.run({...p,club_id:club,positions:JSON.stringify(p.positions)});})();
  require('./gen-attrs').fill(db,rows.map(p=>({id:p.id,overall:p.overall,pos:p.primary_position})));
  const upd=db.prepare('UPDATE players SET market_value=? WHERE id=?');
  for(const p of rows){const cur=db.prepare('SELECT * FROM players WHERE id=?').get(p.id);upd.run(VAL(cur),p.id);}
  db.prepare("UPDATE clubs SET n_players=(SELECT count(*) FROM players WHERE club_id=?),squad_value=(SELECT coalesce(sum(market_value),0) FROM players WHERE club_id=?),wage_bill=(SELECT coalesce(sum(wage),0) FROM players WHERE club_id=?),overall=(SELECT round(avg(overall),1) FROM players WHERE club_id=?) WHERE id=?").run(club,club,club,club,club);
  console.log('lendas:',rows.length,'no clube',CFG.club,'id',club);
  return {club_id:club,players:rows};
}
// 2º lote: uma única vez (lib_migrations), só na temporada em curso e antes do leilão do meio ser resolvido. Lotes stage 'mid' sem horário próprio:
// abrem/fecham com o leilão do meio da agenda (mesmo caminho do "Adicionar ao leilão" do admin); lance mínimo pela regra das lendas.
async function seedLote2(pool,room,cid){
  const rows=list2();if(!rows.length||!L2.migration)return 0;
  await pool.query('CREATE TABLE IF NOT EXISTS lib_migrations(name TEXT PRIMARY KEY,at TIMESTAMPTZ DEFAULT now())');
  if((await pool.query('SELECT 1 FROM lib_migrations WHERE name=$1',[L2.migration])).rows.length)return 0;
  const [rm]=(await pool.query('SELECT * FROM rooms WHERE id=$1',[room.id])).rows;
  if(!rm||rm.status!=='season'||rm.auction_open||!((rm.mkt_stage||'pre')==='pre'||(rm.mkt_stage==='mid'&&rm.mkt_state==='waiting')))return 0;
  const [cp]=(await pool.query('SELECT current_round FROM competitions WHERE room_id=$1 AND season=$2 ORDER BY id LIMIT 1',[rm.id,rm.season])).rows;
  const c=await pool.connect();let added=0;
  try{await c.query('BEGIN');
    for(const p of rows){
      const {rowCount}=await c.query(`INSERT INTO auction_lots(room_id,season,player_id,from_club,min_bid,status,created_round,stage)
        SELECT $1,$2,$3,$4,$5,'open',$6,$7
        WHERE NOT EXISTS (SELECT 1 FROM auction_lots WHERE room_id=$1 AND season=$2 AND player_id=$3)`,
        [rm.id,rm.season,p.id,cid,p.min_bid,cp?.current_round||0,L2.stage||'mid']);
      if(rowCount)added++;
    }
    if(added)await c.query('INSERT INTO room_events(room_id,text) VALUES($1,$2)',[rm.id,`🔨 ${added} lendas (idade 33, sem evolução) entraram no ${L2.stage==='mid'?'leilão do meio da fase de liga':'leilão'}: Hugo Lloris, Rogério Ceni, Zidane, Ronaldinho, Ronaldo Fenômeno, Puyol, Pirlo e mais. O lance mínimo é metade do valor de mercado; cada clube leva no máximo 1 e o lance não pode ser retirado.`]);
    await c.query('UPDATE rooms SET version=version+1 WHERE id=$1',[rm.id]);
    await c.query('INSERT INTO lib_migrations(name) VALUES($1) ON CONFLICT DO NOTHING',[L2.migration]);
    await c.query('COMMIT');
  }catch(e){await c.query('ROLLBACK').catch(()=>{});throw e;}finally{c.release();}
  console.log('lendas: lote 2, sala',room.code,'lotes novos',added);return added;
}
async function seedRoom(pool,uni,room){
  if(!room)return {ok:0};
  const rows=listAll();
  const club=uni.prepare("SELECT id FROM clubs WHERE name=?").get(CFG.club);
  if(!club){console.warn('lendas: clube Lendas ausente no sqlite');return {ok:0};}
  const cid=club.id;
  await pool.query('INSERT INTO room_clubs(room_id,club_id,budget,wage_budget) VALUES($1,$2,0,0) ON CONFLICT(room_id,club_id) DO NOTHING',[room.id,cid]);
  for(const p of rows){
    await pool.query(`INSERT INTO room_players(room_id,player_id,club_id,overall,potential,age,wage,market_value,contract_end)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
      ON CONFLICT(room_id,player_id) DO NOTHING`,[room.id,p.id,cid,p.overall,p.potential,p.age,p.wage,p.market_value,p.contract_end]);
  }
  const opens=CFG.opens,closes=CFG.closes;
  let added=0;
  for(const p of list()){
    const {rowCount}=await pool.query(`INSERT INTO auction_lots(room_id,season,player_id,from_club,min_bid,status,created_round,stage,opens_at,closes_at)
      SELECT $1,$2,$3,$4,$5,'open',0,'pre',$6::timestamptz,$7::timestamptz
      WHERE NOT EXISTS (SELECT 1 FROM auction_lots WHERE room_id=$1 AND season=$2 AND player_id=$3)`,
      [room.id,room.season,p.id,cid,p.min_bid,opens,closes]);
    if(rowCount)added++;
  }
  console.log('lendas: sala',room.code,'lotes novos',added);
  const added2=await seedLote2(pool,room,cid);
  return {ok:1,added,added2,club_id:cid,n:rows.length};
}
module.exports={CFG,ID0,ID2,list,list2,listAll,seedLote2,IDS,isLegendId,defMin,wageOf,preAgenda,insertSqlite,seedRoom};
