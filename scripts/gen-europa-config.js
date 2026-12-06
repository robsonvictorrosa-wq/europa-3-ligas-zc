// Gera config/europa.json a partir do fc27.json.gz (somente leitura da base).
// 60 clubes: Premier League, La Liga e Serie A com 20 cada (Monza e Lecce voltam em 02/12/2026).
// Aplica as transferências iniciais do sorteio e calcula verba pela média do elenco completo.
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const ROOT=path.join(__dirname,'..');
const src=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT,'data/fc27.json.gz'))).toString('utf8'));
const DISPLAY={'Lombardia FC':'Inter','Milano FC':'Milan','Bergamo Calcio':'Atalanta'};
const ABR={
 'Arsenal':'ARS','Manchester City':'MCI','Liverpool':'LIV','Man Utd':'MUN','Chelsea':'CHE','Spurs':'TOT',
 'Aston Villa':'AVL','Newcastle Utd':'NEW',"Nott'm Forest":'NFO','Sunderland':'SUN','Crystal Palace':'CRY',
 'Brentford':'BRE','Everton':'EVE','AFC Bournemouth':'BOU','Brighton':'BHA','Leeds United':'LEE','Fulham':'FUL',
 'Ipswich Town':'IPS','Hull City':'HUL','Coventry City':'COV',
 'FC Barcelona':'BAR','Real Madrid':'RMA','Atlético de Madrid':'ATM','Athletic Bilbao':'ATH','Villarreal CF':'VIL',
 'Real Betis':'BET','Real Sociedad':'RSO','Rayo Vallecano':'RAY','Celta':'CEL','CA Osasuna':'OSA','Valencia CF':'VAL',
 'Sevilla FC':'SEV','RC Deportivo':'DEP','RCD Espanyol':'ESP','Getafe CF':'GET','D. Alavés':'ALA','Levante UD':'LEV',
 'R. Racing Club':'RAC','Elche CF':'ELC','Málaga CF':'MAL',
 'Lombardia FC':'INT','AS Roma':'ROM','SSC Napoli':'NAP','Milano FC':'MIL','Juventus FC':'JUV','Bergamo Calcio':'ATA',
 'Como 1907':'COM','SS Lazio':'LAZ','ACF Fiorentina':'FIO','Bologna FC':'BOL','Torino FC':'TOR','Sassuolo':'SAS',
 'Udinese Calcio':'UDI','Genoa CFC':'GEN','Venezia FC':'VEN','Parma Calcio':'PAR','Cagliari Calcio':'CAG',
 'Frosinone Calcio':'FRO','AC Monza':'MON','US Lecce':'LEC'
};
const LEAGUES=[
 {key:'pl',name:'Premier League',country:'Inglaterra',fc27:'Premier League',cup:'FA Cup',n:20,ucl:10},
 {key:'ll',name:'La Liga',country:'Espanha',fc27:'LALIGA EA SPORTS',cup:'Copa del Rey',n:20,ucl:10},
 {key:'sa',name:'Serie A',country:'Itália',fc27:'Serie A Enilive',cup:'Coppa Italia',n:20,ucl:10}
];
const KEEP_IN=new Set(['Frosinone Calcio']);
function avg(a){return a.length?a.reduce((x,y)=>x+y,0)/a.length:0;}
function r2(x){return Math.round(x*100)/100;}
function strip(n){return String(n||'').replace(/\s*\*+\s*$/,'').replace(/\*/g,'');}

// Transferências iniciais (IDs do FC27). Barcola desconsiderado: no lugar, Leandro Trossard (PE, 82) —
// não há no FC27 nenhum PE de overall 85 fora dos 58 clubes e da lista do sorteio.
// Hull e Coventry: não restou nenhum 85+ fora das 3 ligas e do sorteio; entram os 6 de maior over disponíveis, posições variadas.
const TRANSFERS=[
 // Frosinone
 {player_id:255253,name:'Vitinha',overall:90,pos:'MC',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'Frosinone Calcio'},
 {player_id:212622,name:'Joshua Kimmich',overall:88,pos:'VOL',from:'FC Bayern München',from_league:'Bundesliga',to_db:'Frosinone Calcio'},
 {player_id:232293,name:'Victor Osimhen',overall:85,pos:'ATA',from:'Galatasaray SK',from_league:'Trendyol Süper Lig',to_db:'Frosinone Calcio'},
 // Málaga (Trossard no lugar de Barcola)
 {player_id:231443,name:'Ousmane Dembélé',overall:90,pos:'ATA',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'Málaga CF'},
 {player_id:241084,name:'Luis Díaz',overall:88,pos:'ME',from:'FC Bayern München',from_league:'Bundesliga',to_db:'Málaga CF'},
 {player_id:207421,name:'Leandro Trossard',overall:82,pos:'PE',from:'Beşiktaş JK',from_league:'Trendyol Süper Lig',to_db:'Málaga CF',replaces:'Bradley Barcola'},
 // Elche: Kane, Hakimi e Diogo Costa devolvidos em 02/12/2026 (time sem técnico).
 // Racing
 {player_id:247827,name:'Michael Olise',overall:90,pos:'MD',from:'FC Bayern München',from_league:'Bundesliga',to_db:'R. Racing Club'},
 {player_id:272834,name:'João Neves',overall:88,pos:'MC',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'R. Racing Club'},
 {player_id:215441,name:'Serhou Guirassy',overall:85,pos:'ATA',from:'Borussia Dortmund',from_league:'Bundesliga',to_db:'R. Racing Club'},
 // Parma: Kvaratskhelia, Upamecano e Laimer devolvidos em 02/12/2026 (time sem técnico).
 // Udinese
 {player_id:252145,name:'Nuno Mendes',overall:89,pos:'LE',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'Udinese Calcio'},
 {player_id:207865,name:'Marquinhos',overall:87,pos:'ZAG',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'Udinese Calcio'},
 {player_id:244176,name:'Deniz Undav',overall:85,pos:'ATA',from:'VfB Stuttgart',from_league:'Bundesliga',to_db:'Udinese Calcio'},
 // Cagliari
 {player_id:256196,name:'Willian Pacho',overall:89,pos:'ZAG',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'Cagliari Calcio'},
 {player_id:235073,name:'Gregor Kobel',overall:87,pos:'GOL',from:'Borussia Dortmund',from_league:'Bundesliga',to_db:'Cagliari Calcio'},
 {player_id:246863,name:'Felix Nmecha',overall:85,pos:'MC',from:'Borussia Dortmund',from_league:'Bundesliga',to_db:'Cagliari Calcio'},
 // Genoa
 {player_id:158023,name:'Lionel Messi',overall:89,pos:'MEI',from:'Inter Miami',from_league:'Major League Soccer',to_db:'Genoa CFC'},
 {player_id:213331,name:'Jonathan Tah',overall:87,pos:'ZAG',from:'FC Bayern München',from_league:'Bundesliga',to_db:'Genoa CFC'},
 {player_id:224293,name:'Rúben Neves',overall:85,pos:'VOL',from:'Al Hilal',from_league:'ROSHN Saudi League',to_db:'Genoa CFC'},
 // Alavés
 {player_id:209331,name:'Mohamed Salah',overall:87,pos:'MD',from:'Trabzonspor',from_league:'Trendyol Süper Lig',to_db:'D. Alavés'},
 {player_id:247819,name:'Nico Schlotterbeck',overall:87,pos:'ZAG',from:'Borussia Dortmund',from_league:'Bundesliga',to_db:'D. Alavés'},
 {player_id:226271,name:'Fabián Ruiz',overall:86,pos:'MC',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'D. Alavés'},
 // Levante
 {player_id:256790,name:'Jamal Musiala',overall:87,pos:'MEI',from:'FC Bayern München',from_league:'Bundesliga',to_db:'Levante UD'},
 {player_id:271421,name:'Désiré Doué',overall:86,pos:'PD',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'Levante UD'},
 {player_id:193698,name:'Oliver Baumann',overall:84,pos:'GOL',from:'TSG Hoffenheim',from_league:'Bundesliga',to_db:'Levante UD'},
 // Venezia
 {player_id:20801,name:'Cristiano Ronaldo',overall:84,pos:'ATA',from:'Al Nassr',from_league:'ROSHN Saudi League',to_db:'Venezia FC'},
 {player_id:223848,name:'Sergej Milinković-Savić',overall:84,pos:'MC',from:'Al Hilal',from_league:'ROSHN Saudi League',to_db:'Venezia FC'},
 // Deportivo
 {player_id:188545,name:'Robert Lewandowski',overall:84,pos:'ATA',from:'Chicago Fire FC',from_league:'Major League Soccer',to_db:'RC Deportivo'},
 {player_id:228813,name:'Aleix García',overall:84,pos:'MC',from:'Leverkusen',from_league:'Bundesliga',to_db:'RC Deportivo'},
 // Espanyol
 {player_id:194765,name:'Antoine Griezmann',overall:84,pos:'ATA',from:'Orlando City',from_league:'Major League Soccer',to_db:'RCD Espanyol'},
 {player_id:229476,name:'Waldemar Anton',overall:84,pos:'ZAG',from:'Borussia Dortmund',from_league:'Bundesliga',to_db:'RCD Espanyol'},
 // Sevilla
 {player_id:234579,name:'Julián Quiñones',overall:84,pos:'ATA',from:'Al Qadsiah',from_league:'ROSHN Saudi League',to_db:'Sevilla FC'},
 {player_id:241461,name:'Ferran Torres',overall:84,pos:'ATA',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'Sevilla FC'},
 // Getafe
 {player_id:237086,name:'Kim Min Jae',overall:83,pos:'ZAG',from:'FC Bayern München',from_league:'Bundesliga',to_db:'Getafe CF'},
 {player_id:206113,name:'Serge Gnabry',overall:83,pos:'MEI',from:'FC Bayern München',from_league:'Bundesliga',to_db:'Getafe CF'},
 // Torino
 {player_id:213345,name:'Kingsley Coman',overall:83,pos:'MD',from:'Al Nassr',from_league:'ROSHN Saudi League',to_db:'Torino FC'},
 {player_id:242444,name:'João Félix',overall:83,pos:'MEI',from:'Al Nassr',from_league:'ROSHN Saudi League',to_db:'Torino FC'},
 // Sassuolo
 {player_id:212228,name:'Ivan Toney',overall:83,pos:'ATA',from:'Al Ahli',from_league:'ROSHN Saudi League',to_db:'Sassuolo'},
 {player_id:232656,name:'Theo Hernández',overall:82,pos:'LE',from:'Al Hilal',from_league:'ROSHN Saudi League',to_db:'Sassuolo'},
 // Ipswich (Robson 29/11/2026: cancela Mané e Bounou; entram Pavlović e Arrascaeta)
 {player_id:275298,name:'Aleksandar Pavlović',overall:83,pos:'VOL',from:'FC Bayern München',from_league:'Bundesliga',to_db:'Ipswich Town'},
 {player_id:225645,name:'Giorgian De Arrascaeta',overall:83,pos:'MEI',from:'Sem Clube',from_league:null,to_db:'Ipswich Town'},
 // Valencia (Benzema não existe no FC27; Greenwood entra no lugar)
 {player_id:222492,name:'Leroy Sané',overall:80,pos:'MD',from:'Galatasaray SK',from_league:'Trendyol Süper Lig',to_db:'Valencia CF'},
 {player_id:246147,name:'Mason Greenwood',overall:83,pos:'MD',from:'Fenerbahçe SK',from_league:'Trendyol Süper Lig',to_db:'Valencia CF',replaces:'Karim Benzema'},
 // Bologna, Fiorentina, Fulham, Leeds, Celta, Osasuna, Rayo, Lazio, Bournemouth
// Openda (Fulham) e Brandt (Rayo) devolvidos em 02/12/2026 (times sem técnico).
 {player_id:167495,name:'Manuel Neuer',overall:81,pos:'GOL',from:'FC Bayern München',from_league:'Bundesliga',to_db:'Bologna FC'},
 {player_id:234236,name:'Patrik Schick',overall:83,pos:'ATA',from:'Leverkusen',from_league:'Bundesliga',to_db:'ACF Fiorentina'},
 {player_id:270673,name:'Warren Zaïre-Emery',overall:83,pos:'MC',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'Leeds United'},
 {player_id:240225,name:'Matvey Safonov',overall:83,pos:'GOL',from:'PSG',from_league:"Ligue 1 McDonald's",to_db:'Celta'},
 {player_id:250959,name:'Angelo Stiller',overall:83,pos:'VOL',from:'VfB Stuttgart',from_league:'Bundesliga',to_db:'CA Osasuna'},
 {player_id:234396,name:'Alphonso Davies',overall:82,pos:'LE',from:'FC Bayern München',from_league:'Bundesliga',to_db:'SS Lazio'},
 {player_id:241721,name:'Rafael Leão',overall:83,pos:'PE',from:'Galatasaray SK',from_league:'Trendyol Süper Lig',to_db:'AFC Bournemouth'},
 // Hull: Reijnders, Iñigo Martínez e Watkins devolvidos em 02/12/2026 (time sem técnico).
 // Coventry: Sommer devolvido ao Club Brugge em 02/12/2026; Kanté e Bowen já vendidos no mercado ficam onde estão.
 {player_id:215914,name:"N'Golo Kanté",overall:83,pos:'VOL',from:'Fenerbahçe SK',from_league:'Trendyol Süper Lig',to_db:'Coventry City',group:'hull_coventry'},
 {player_id:224371,name:'Jarrod Bowen',overall:83,pos:'MD',from:'West Ham',from_league:'EFL Championship',to_db:'Coventry City',group:'hull_coventry'}
];

const byId=new Map();
for(const p of src.players){
  if(p.gender==='Mulher')continue;
  byId.set(+p.id,{...p,name:strip(p.name)});
}
for(const t of TRANSFERS){
  const p=byId.get(t.player_id);
  if(!p) throw new Error('Jogador não encontrado no FC27: '+t.player_id+' '+t.name);
  if(p.overall!==t.overall) throw new Error('Over divergente no config vs FC27: '+t.name+' config='+t.overall+' fc27='+p.overall);
  if(p.club!==t.from) throw new Error('Clube de origem divergente: '+t.name+' config='+t.from+' fc27='+p.club);
}

const clubs=[];
for(const lg of LEAGUES){
  const by={};
  for(const p of src.players){
    if(p.gender==='Mulher')continue;
    if(p.league!==lg.fc27||!p.club)continue;
    (by[p.club]||=[]).push(p);
  }
  const names=Object.keys(by);
  if(names.length!==20)throw new Error(lg.fc27+' tem '+names.length+' clubes');
  for(const dbName of names){
    const ps=by[dbName];
    const ovrs=ps.map(p=>p.overall).filter(x=>x!=null).sort((a,b)=>b-a);
    clubs.push({
      db:dbName, name:DISPLAY[dbName]||dbName, abbr:ABR[dbName]||dbName.slice(0,3).toUpperCase(),
      league:lg.key, country:lg.country, squad:'db',
      n_players:ps.length, ids:ps.map(p=>+p.id),
      ovr11_raw:avg(ovrs.slice(0,11)), ovr18_raw:avg(ovrs.slice(0,18)),
      ovr_all_before_raw:avg(ovrs)
    });
  }
}

const removed=[];
const kept=[];
for(const lg of LEAGUES){
  const list=clubs.filter(c=>c.league===lg.key).sort((a,b)=>b.ovr18_raw-a.ovr18_raw||b.ovr11_raw-a.ovr11_raw||a.name.localeCompare(b.name,'pt'));
  if(list.length!==20)throw new Error(lg.key+' deveria ter 20 antes do corte');
  if(lg.n===20){
    kept.push(...list);
    continue;
  }
  let stay=list.slice(0,lg.n), drop=list.slice(lg.n);
  for(const c of list){
    if(!KEEP_IN.has(c.name)||!drop.some(d=>d.name===c.name))continue;
    const next=stay[stay.length-1];
    stay=stay.filter(s=>s.name!==next.name); stay.push(c);
    drop=drop.filter(d=>d.name!==c.name); drop.push(next);
  }
  if(stay.length!==lg.n||drop.length!==20-lg.n)throw new Error(lg.key+' corte deveria ficar '+lg.n+'+'+ (20-lg.n));
  stay.sort((a,b)=>b.ovr18_raw-a.ovr18_raw||b.ovr11_raw-a.ovr11_raw||a.name.localeCompare(b.name,'pt'));
  kept.push(...stay);
  for(const c of drop)removed.push({db:c.db,name:c.name,league:lg.key,ovr18:r2(c.ovr18_raw),ovr11:r2(c.ovr11_raw)});
}

const active=new Set(kept.map(c=>c.db));
for(const t of TRANSFERS){
  if(!active.has(t.to_db)) throw new Error('Destino fora dos 60: '+t.to_db+' '+t.name);
}

// Aplica transferências na memória (sai do clube de origem se ele estiver nos 58; entra no destino)
const after=kept.map(c=>({...c, ids:c.ids.slice()}));
const byDb=new Map(after.map(c=>[c.db,c]));
for(const t of TRANSFERS){
  for(const c of after){
    const i=c.ids.indexOf(t.player_id);
    if(i>=0) c.ids.splice(i,1);
  }
  const dest=byDb.get(t.to_db);
  if(!dest.ids.includes(t.player_id)) dest.ids.push(t.player_id);
}

function oversOf(ids){
  return ids.map(id=>{
    const p=byId.get(id);
    if(!p||p.overall==null) throw new Error('sem overall '+id);
    return p.overall;
  }).sort((a,b)=>b-a);
}

for(const c of after){
  const ov=oversOf(c.ids);
  if(ov.length<16) throw new Error(c.db+' tem menos de 16 jogadores');
  c.n_players=c.ids.length;
  c.ovr11_raw=avg(ov.slice(0,11));
  c.ovr16_raw=avg(ov.slice(0,16));
  c.ovr18_raw=avg(ov.slice(0,18));
  c.ovr_all_raw=avg(ov);
}

after.sort((a,b)=>b.ovr16_raw-a.ovr16_raw||b.ovr11_raw-a.ovr11_raw||a.name.localeCompare(b.name,'pt'));
const BANDS=[[1,5,0],[6,9,100e6],[10,13,200e6],[14,17,300e6],[18,21,400e6],[22,31,500e6],[32,35,600e6],[36,39,700e6],[40,43,800e6],[44,48,900e6],[49,60,1000e6]];
function budgetOfRank(rank){
  const b=BANDS.find(([a,z])=>rank>=a&&rank<=z);
  if(!b) throw new Error('rank sem faixa: '+rank);
  return b[2];
}
const expected=BANDS.reduce((s,[a,z])=>s+(z-a+1),0);
if(expected!==60) throw new Error('faixas deveriam somar 60, somam '+expected);

after.forEach((c,i)=>{
  c.rank=i+1;
  c.ovr11=r2(c.ovr11_raw);
  c.ovr16=r2(c.ovr16_raw);
  c.ovr18=r2(c.ovr18_raw);
  c.ovr_all=r2(c.ovr_all_raw);
  c.ovr_all_before=r2(c.ovr_all_before_raw);
  c.budget=budgetOfRank(c.rank);
  delete c.ovr11_raw; delete c.ovr16_raw; delete c.ovr18_raw; delete c.ovr_all_raw; delete c.ovr_all_before_raw; delete c.ids;
});

const europe={ucl:[],el:[]};
for(const lg of LEAGUES){
  const byOvr=after.filter(c=>c.league===lg.key).slice().sort((a,b)=>a.rank-b.rank);
  if(byOvr.length!==lg.n)throw new Error(lg.key+' deveria ficar com '+lg.n);
  europe.ucl.push(...byOvr.slice(0,lg.ucl).map(c=>c.name));
  europe.el.push(...byOvr.slice(lg.ucl).map(c=>c.name));
}


const PLAYER_OVERRIDES=[
  {player_id:167495,name:'Manuel Neuer',overall:84},
  {player_id:83494,name:'Rayan',add_positions:['PE']},
  {player_id:277643,name:'Lamine Yamal',add_positions:['ATA']}
];
const out={
  _doc:'Configuração do Europa 3 Ligas ZC. Elencos do FC27 limpo (data/fc27.json.gz) com as transferências iniciais do sorteio (29/11/2026; 12 devolvidos aos clubes de origem em 02/12/2026, dos times sem técnico). Nomes de exibição: Inter, Milan e Atalanta. 60 clubes: Premier League, La Liga e Serie A com 20 cada (Monza e Lecce entram em 02/12/2026). Over do clube: média dos 16 maiores overs após os reforços (desempate pelos 11). Verba por faixas fixas no ranking: 1–5 €0, 6–9 €100 mi, 10–13 €200 mi, 14–17 €300 mi, 18–21 €400 mi, 22–31 €500 mi, 32–35 €600 mi, 36–39 €700 mi, 40–43 €800 mi, 44–48 €900 mi, 49–60 €1 bi. Times sem técnico ficam com verba 0 na sala (se alguém assumir depois, a verba voltar ou não fica como decisão em aberto).',
  name:'Europa 3 Ligas ZC',
  default_budget:20e6,
  default_wage_budget:400000,
  placeholder_ovr:68,
  meta_onze:6,
  auction:{min_bid_pct:0.5},
  mid_matchday:29,
  display_names:DISPLAY,
  leagues:LEAGUES,
  prizes:[
    {from:1,to:1,amount:100e6},{from:2,to:2,amount:50e6},{from:3,to:3,amount:30e6},
    {from:4,to:8,amount:20e6},{from:9,to:10,amount:10e6},{from:11,to:20,amount:0}
  ],
  _doc_prizes:'Premiação por posição em cada liga nacional (provisória, no molde do ZC 50), até o 20º nas três ligas. Copas e europeias ainda sem prêmio de título nesta etapa.',
  match_prizes:{win:3e6,draw:2e6,win_by_kind:{league:3e6,ucl:5e6,el:4e6,cup:3.5e6},cup_advance:4e6},
  _doc_match_prizes:'Premiação por jogo (Robson 06/12/2026, só para jogos a partir daí; o que já foi pago fica como foi, € 3 mi vitória e € 2 mi empate): vitória na liga € 3 mi, Champions € 5 mi, Europa League € 4 mi, copas nacionais (FA Cup, Copa del Rey, Coppa Italia) € 3,5 mi; empate € 2 mi em todas; derrota € 0. Copas nacionais: +€ 4 mi cada vez que o clube se classifica para a fase seguinte (o título da final não paga bônus). No mata-mata vale o placar dos 90/120 minutos, não os pênaltis. Times sem técnico também recebem, mas continuam sem negociar.',
  _doc_budget:'Verba inicial (Robson 29/11/2026, faixa 49–60 atualizada em 02/12/2026): over = média dos 16 maiores overs do elenco após as transferências iniciais (desempate: média dos 11). Os 60 clubes entram em faixas fixas no ranking: 1–5 €0, 6–9 €100 mi, 10–13 €200 mi, 14–17 €300 mi, 18–21 €400 mi, 22–31 €500 mi, 32–35 €600 mi, 36–39 €700 mi, 40–43 €800 mi, 44–48 €900 mi, 49–60 €1 bi. Na sala, times sem técnico ficam com verba 0. Se alguém assumir um desses times depois, devolver a verba da faixa fica como decisão em aberto.',
  season1_europe:europe,
  removed_clubs:removed,
  initial_transfers:TRANSFERS,
  _doc_player_overrides:'Ajustes pontuais aplicados no import (player-overrides.js): Neuer do Bologna com over 84 (02/12/2026), Rayan do Chelsea também de PE, Hugo Souza 81-83 e Lamine Yamal também de ATA (04/12/2026).',
  player_overrides:PLAYER_OVERRIDES,
  clubs:after
};
fs.writeFileSync(path.join(ROOT,'config/europa.json'), JSON.stringify(out,null,2));
console.log('clubs',after.length,'removed',removed.map(c=>c.name).join(', '));
console.log('transfers',TRANSFERS.length);
console.log('UCL',europe.ucl.join(', '));
console.log('EL',europe.el.join(', '));
console.log('melhor',after[0].rank,after[0].name,'ovr16',after[0].ovr16,'€'+(after[0].budget/1e6)+'mi');
console.log('pior',after[after.length-1].rank,after[after.length-1].name,'ovr16',after[after.length-1].ovr16,'€'+(after[after.length-1].budget/1e6)+'mi');
console.log('total €'+(after.reduce((s,c)=>s+c.budget,0)/1e6)+'mi');
for(const lg of LEAGUES){
  console.log('\n== '+lg.name+' ==');
  for(const c of after.filter(x=>x.league===lg.key).sort((a,b)=>a.rank-b.rank)){
    console.log(c.rank+'.',c.name,'ovr16',c.ovr16,'ovr11',c.ovr11,'€'+(c.budget/1e6)+'mi');
  }
}
