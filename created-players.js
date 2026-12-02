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
      gender:p.gender||'Homem',is_legend:0,contract_end:p.contract_end||2028,
      wage:wageOf(overall),club_id:+p.club_id
    };
    row.market_value=VAL(row);
    return row;
  });
}

function insertSqlite(db){
  const rows=describe();
  const ins=db.prepare(`INSERT INTO players(id,name,nationality,club_id,base_club_id,positions,primary_position,overall,potential,age,height_cm,weight_kg,preferred_foot,weak_foot,skill_moves,gender,market_value,wage,release_clause,contract_end,stats,is_legend)
    VALUES(@id,@name,@nationality,@club_id,@base_club_id,@positions,@primary_position,@overall,@potential,@age,@height_cm,@weight_kg,@preferred_foot,@weak_foot,@skill_moves,@gender,@market_value,@wage,NULL,@contract_end,'{}',0)`);
  const upd=db.prepare(`UPDATE players SET name=@name,nationality=@nationality,positions=@positions,primary_position=@primary_position,overall=@overall,potential=@potential,age=@age,height_cm=@height_cm,weight_kg=@weight_kg,preferred_foot=@preferred_foot,weak_foot=@weak_foot,skill_moves=@skill_moves,market_value=@market_value,wage=@wage,contract_end=@contract_end WHERE id=@id`);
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
  const rec=db.prepare(`UPDATE clubs SET n_players=(SELECT count(*) FROM players WHERE club_id=?),squad_value=(SELECT coalesce(sum(market_value),0) FROM players WHERE club_id=?),wage_bill=(SELECT coalesce(sum(wage),0) FROM players WHERE club_id=?),overall=(SELECT round(avg(overall),1) FROM players WHERE club_id=?) WHERE id=?`);
  for(const id of touched)rec.run(id,id,id,id,id);
  console.log('created-players:',rows.length,'jogadores, criados',created.length);
  return {players:rows,created:created.length};
}

module.exports={CFG,wageOf,ageOn,describe,insertSqlite};
