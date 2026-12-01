// Ajustes determinísticos em jogadores (overall, posições, atributos), aplicados no import
// a partir de config/europa.json, para sobreviver à regeneração do game.db.
const VAL=require('./value');

function apply(db, CF){
 const list=CF&&CF.player_overrides||[];
 if(!list.length)return {ok:1,n:0};
 const get=db.prepare('SELECT * FROM players WHERE id=?');
 const upd=db.prepare('UPDATE players SET overall=?,potential=?,positions=?,market_value=?,stats=? WHERE id=?');
 const miss=[];
 let n=0,clubs=new Set();
 const run=db.transaction(()=>{
  for(const o of list){
   const p=get.get(o.player_id);
   if(!p){miss.push((o.name||'')+' id '+o.player_id);continue;}
   const oldOvr=+p.overall;
   const newOvr=o.overall!=null?+o.overall:oldOvr;
   let positions;try{positions=JSON.parse(p.positions||'[]')}catch(e){positions=[];}
   if(!Array.isArray(positions))positions=[];
   if(Array.isArray(o.add_positions)){
    for(const pos of o.add_positions){if(pos&&!positions.includes(pos))positions.push(pos);}
   }
   if(Array.isArray(o.positions))positions=o.positions.slice();
   let stats={};
   try{stats=JSON.parse(p.stats||'{}')||{}}catch(e){stats={}}
   const dlt=newOvr-oldOvr;
   if(dlt&&stats&&typeof stats==='object'){
    const oldTotal=stats.total;
    let nKeys=0;
    for(const k of Object.keys(stats)){
     if(k==='total')continue;
     nKeys++;
     stats[k]=Math.max(1,Math.min(99,Math.round((+stats[k]||0)+dlt)));
    }
    if(oldTotal!=null)stats.total=Math.round((+oldTotal||0)+dlt*nKeys);
   }
   const row={...p,overall:newOvr,positions,age:+p.age};
   if((+p.age||0)>=33)row.potential=newOvr;
   else if(o.potential!=null)row.potential=+o.potential;
   else row.potential=Math.max(+p.potential||newOvr,newOvr);
   const mv=VAL(row);
   upd.run(newOvr,row.potential,JSON.stringify(positions),mv,JSON.stringify(stats),p.id);
   if(p.club_id)clubs.add(p.club_id);
   n++;
  }
 });
 run();
 if(miss.length){const err='player_overrides não encontrados: '+miss.join(', ');console.error(err);throw new Error(err);}
 if(clubs.size){
  const rec=db.prepare(`UPDATE clubs SET
   n_players=(SELECT count(*) FROM players WHERE club_id=clubs.id),
   squad_value=(SELECT coalesce(sum(market_value),0) FROM players WHERE club_id=clubs.id),
   wage_bill=(SELECT coalesce(sum(wage),0) FROM players WHERE club_id=clubs.id),
   overall=(SELECT round(avg(overall),1) FROM (SELECT overall FROM players WHERE club_id=clubs.id AND overall IS NOT NULL ORDER BY overall DESC LIMIT 11))
   WHERE id=?`);
  for(const id of clubs)rec.run(id);
 }
 console.log('player_overrides:',n);
 return {ok:1,n};
}

module.exports={apply};
