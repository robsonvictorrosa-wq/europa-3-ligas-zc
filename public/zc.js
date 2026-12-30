/* Europa 3 Ligas ZC */
(function(){
// Entrada no app (abrir site, PWA, recarregar, login): sempre o menu de quadros. hashchange depois disso segue normal.
{const h=location.hash;if(h!=='#/'&&h!=='#'&&h!==''&&h!=='#/inicio')history.replaceState(null,'',location.pathname+location.search+'#/');}
const TABS=[['','🏠','Menu'],['escalacao','📋','Escalação'],['elenco','👥','Elenco'],['evolucao','📈','Evolução'],['tabela','📑','Tabela'],['jogos','⚽','Jogos'],['chaveamento','🗂️','Chaveamento'],['estatisticas','📊','Estatísticas'],['mercado','🛒','Mercado'],['leilao','🔨','Leilão'],['clubes','💰','Clubes e verbas'],['central','⚙️','Central da liga',1]];
let OV=null;const R=()=>`/rooms/${ROOM}`;
const POSC={GOL:'#C62828',GK:'#C62828',ZAG:'#E65100',CB:'#E65100',LD:'#E65100',LE:'#E65100',RB:'#E65100',LB:'#E65100',ADE:'#E65100',ADD:'#E65100',VOL:'#2E9E4F',CDM:'#2E9E4F',MC:'#2E9E4F',CM:'#2E9E4F',MEI:'#2E9E4F',CAM:'#2E9E4F',ME:'#2E9E4F',MD:'#2E9E4F',LM:'#2E9E4F',RM:'#2E9E4F',PE:'#FFFFFF',PD:'#FFFFFF',LW:'#FFFFFF',RW:'#FFFFFF',ATA:'#FFFFFF',ST:'#FFFFFF',SA:'#FFFFFF',CF:'#FFFFFF',CA:'#FFFFFF'};
const pc=p=>POSC[p]||'#6B6B6B';
const ABR={'Arsenal':'ARS','Manchester City':'MCI','Liverpool':'LIV','Man Utd':'MUN','Chelsea':'CHE','Spurs':'TOT','Aston Villa':'AVL','Newcastle Utd':'NEW',"Nott'm Forest":'NFO','Sunderland':'SUN','Crystal Palace':'CRY','Brentford':'BRE','Everton':'EVE','AFC Bournemouth':'BOU','Brighton':'BHA','Leeds United':'LEE','Fulham':'FUL','Ipswich Town':'IPS','Hull City':'HUL','Coventry City':'COV','FC Barcelona':'BAR','Real Madrid':'RMA','Atlético de Madrid':'ATM','Athletic Bilbao':'ATH','Villarreal CF':'VIL','Real Betis':'BET','Real Sociedad':'RSO','Rayo Vallecano':'RAY','Celta':'CEL','CA Osasuna':'OSA','Valencia CF':'VAL','Sevilla FC':'SEV','RC Deportivo':'DEP','RCD Espanyol':'ESP','Getafe CF':'GET','D. Alavés':'ALA','Levante UD':'LEV','R. Racing Club':'RAC','Elche CF':'ELC','Málaga CF':'MAL','Inter':'INT','AS Roma':'ROM','SSC Napoli':'NAP','Milan':'MIL','Juventus FC':'JUV','Atalanta':'ATA','Como 1907':'COM','SS Lazio':'LAZ','ACF Fiorentina':'FIO','Bologna FC':'BOL','Torino FC':'TOR','Sassuolo':'SAS','Udinese Calcio':'UDI','Genoa CFC':'GEN','Venezia FC':'VEN','Parma Calcio':'PAR','Cagliari Calcio':'CAG','AC Monza':'MON','US Lecce':'LEC','Frosinone Calcio':'FRO'};
// formato vindo do servidor (OV.fmt); fallback = versão 50 clubes
const FMT=()=>Object.assign({n_clubs:58,league_rounds:{pl:38,ll:38,sa:34},turno1_end:{pl:19,ll:19,sa:17},direct:8,playin_from:9,playin_to:24,europe_n:29,total_matchdays:66,ucl_slots:{pl:10,ll:10,sa:9}},(typeof OV!=='undefined'&&OV&&OV.fmt)||{});
const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
const abbr=n=>ABR[n]||String(n||'?').normalize('NFD').replace(/[^A-Za-z ]/g,'').replace(/^(CA|FC|SC|CD|Club) /,'').slice(0,3).toUpperCase();
const CREST={"AC Monza": 86, "ACF Fiorentina": 133, "AFC Bournemouth": 212, "AS Roma": 480, "Arsenal": 757, "Aston Villa": 29, "Atalanta": 605, "Bergamo Calcio": 605, "Atalanta BC": 605, "Athletic Bilbao": 645, "Atlético de Madrid": 728, "Bologna FC": 530, "Brentford": 189, "Brighton": 202, "CA Osasuna": 278, "Cagliari Calcio": 496, "Celta": 439, "Chelsea": 340, "Como 1907": 223, "Coventry City": 545, "Crystal Palace": 207, "D. Alavés": 69, "Alavés": 69, "Deportivo Alavés": 69, "Elche CF": 208, "Everton": 374, "FC Barcelona": 595, "Frosinone Calcio": 65, "Fulham": 149, "Genoa CFC": 144, "Getafe CF": 369, "Hull City": 559, "Inter": 754, "Lombardia FC": 754, "Inter Milan": 754, "FC Internazionale": 754, "Internazionale": 754, "Ipswich Town": 248, "Juventus FC": 598, "Leeds United": 517, "Levante UD": 304, "Liverpool": 197, "Man Utd": 634, "Manchester United": 634, "Manchester City": 684, "Milan": 401, "Milano FC": 401, "AC Milan": 401, "Málaga CF": 127, "Newcastle Utd": 311, "Nott'm Forest": 587, "Nottingham Forest": 587, "Parma Calcio": 653, "R. Racing Club": 607, "Racing de Santander": 607, "Racing Santander": 607, "RC Deportivo": 410, "Deportivo de La Coruña": 410, "Deportivo La Coruña": 410, "RCD Espanyol": 292, "Rayo Vallecano": 513, "Real Betis": 614, "Real Madrid": 224, "Real Sociedad": 577, "SS Lazio": 308, "SSC Napoli": 720, "Sassuolo": 390, "Sevilla FC": 5, "Spurs": 536, "Tottenham": 536, "Tottenham Hotspur": 536, "Sunderland": 601, "Torino FC": 402, "US Lecce": 147, "Udinese Calcio": 424, "Valencia CF": 621, "Venezia FC": 222, "Villarreal CF": 657};
const badge0=n=>`<span class="badge" style="background:hsl(${hue(n)},55%,32%)">${esc(abbr(n))}</span>`;
const DARK_CREST=new Set([598,536]); // escudos escuros (Juventus, Spurs): ganham contorno branco
const badge=n=>CREST[n]?`<span class="badge crest${DARK_CREST.has(CREST[n])?' crest-dark':''}"><img src="/crests/${CREST[n]}.png" alt="${esc(abbr(n))}" loading="lazy" onerror="this.parentNode.outerHTML=this.parentNode.dataset.fb"></span>`.replace(/class="badge crest( crest-dark)?"/,m=>m+` data-fb='${badge0(n).replace(/'/g,'&#39;')}'`):badge0(n);
window.zBadge=n=>badge(n);
const mi=v=>v==null?'—':'€ '+(v/1e6).toFixed(1).replace('.',',')+' mi';
const psq=p=>{const pos=p.primary_position||p.pos,bg=pc(pos);return `<span class="psq" style="background:${bg};color:${bg==='#FFFFFF'?'#000':'#fff'}">${esc(pos||'—')}</span>`};
const empty=(t,s)=>`<div class="card empty"><b>${t}</b>${s||''}</div>`;
async function ov(){OV=await get(R()+'/zc/overview');window.zOV=OV;return OV}
function chrome(tab){const isAdm=OV?.admin;const isMenu=tab===''||tab==='inicio';
 document.getElementById('ztabs').innerHTML=TABS.filter(t=>!t[3]||isAdm).map(t=>{const href=t[0]===''?'#/':`#/${t[0]}`;const on=t[0]===tab||(t[0]===''&&isMenu);return `<a href="${href}" class="${on?'on':''}">${t[2]}</a>`}).join('');
 const on=document.querySelector('#ztabs a.on');if(on)on.scrollIntoView({inline:'center',block:'nearest'});
 const prof=document.getElementById('zprofile');
 if(prof){if(!ME){prof.innerHTML='';prof.hidden=true}else{const mc=OV&&OV.me?OV.clubs.find(c=>c.id===OV.me.club_id):null;const role=OV?(OV.admin?'Administrador':'Técnico'):'Técnico';const room=OV?.room?.name||'';
  const saldo='Saldo: '+mi(mc?(mc.budget??mc.initial):null);
  prof.hidden=false;prof.innerHTML=`${mc?badge(mc.name):''}<div class="who"><span class="nm">${esc(ME.nick)}</span><span class="meta">${mc?esc(mc.name)+' · ':''}${role}${room?' · '+esc(room):''}</span><span class="links"><span class="saldo">${saldo}</span> · <a href="#" onclick="zSair();return false">Sair</a></span></div>`}}
 document.getElementById('zcrumb').innerHTML='';}
window.zSair=async()=>{try{await post('/auth/logout',{})}catch(e){}localStorage.removeItem('room');ROOM=null;ME=null;location.hash='#/';location.reload();};
let LIGA=null;
async function need(tab){if(window.zLastTab!==tab){window.zLastTab=tab;app.innerHTML='<div class="card empty" style="text-align:center;padding:28px">Carregando…</div>';}if(!ME&&!(await whoami())){chrome('');loginView(()=>{if(location.hash!=='#/'&&location.hash!=='#'&&location.hash!=='#/inicio')location.hash='#/';else route();});return false}
 try{if(!LIGA)LIGA=await get('/liga');ROOM=LIGA.code;localStorage.room=ROOM;await ov()}catch(e){chrome(tab);app.innerHTML=empty('Erro ao carregar o campeonato',esc(e.message));return false}
 chrome(tab);return true}
const myClub=()=>OV.clubs.find(c=>c.id===OV.me.club_id);
const noClub=()=>empty('Aguardando o admin',OV?.admin?'Atribua clubes aos técnicos na <a href="#/central">Central da liga</a>.':'Aguardando o admin definir seu time.');

// ---------- INÍCIO (menu em tiles) ----------
async function inicio(){if(!await need(''))return;
 const phase=esc(OV.phase||'Temporada'),season=OV.room?.season||1;
 app.innerHTML=`<div class="kicker">Europa 3 Ligas · Temporada ${season} · ${phase}</div>${!OV.me?.club_id&&!OV.admin?'<div class="card waitbox"><b>Aguardando o admin definir seu time</b><p class="sub" style="margin:4px 0 0">Sua conta está criada. Assim que o administrador escolher o seu clube na Central da liga, ele aparece aqui.</p></div>':''}
 <div class="mosaic">
  <a class="tile t-esc" href="#/escalacao"><h2>Escalação</h2><p>Titulares, banco e tática.</p></a>
  <div class="tile photo t-vis"><div class="mark"><img src="/logo-art.jpg" alt="ZC Super Modo Carreira League"></div></div>
  <a class="tile t-evo" href="#/evolucao"><h2>Evolução</h2><p>Progresso do elenco.</p></a>
  <a class="tile t-ele" href="#/elenco"><h2>Elenco</h2><p>Gols, assistências e notas de cada jogador.</p></a>
  <a class="tile t-tab" href="#/tabela"><h2>Tabela</h2><p>Classificação e forma recente.</p></a>
  <a class="tile t-jog" href="#/jogos"><h2>Jogos</h2><p>Rodadas, confrontos e o calendário do seu time.</p></a>
  <a class="tile t-chave" href="#/chaveamento"><h2>Chaveamento</h2><p>Copas, Champions e Europa League.</p></a>
  <a class="tile t-est" href="#/estatisticas"><h2>Estatísticas</h2><p>Gols, notas e artilharia.</p></a>
  <a class="tile t-merc" href="#/mercado"><h2>Mercado</h2><p>Propostas, observações e contratações.</p></a>
  <a class="tile t-lei" href="#/leilao"><h2>Leilão</h2><p>Lotes e lances.</p></a>
  <a class="tile t-clu" href="#/clubes"><h2>Clubes e verbas</h2><p>Os ${FMT().n_clubs} clubes, as caixas e as premiações.</p></a>
 </div>`;}

// ---------- JOGOS / TABELA ----------
let FX=null,FXt=0;async function zfx(){if(!FX||Date.now()-FXt>60e3){FX=await get(R()+'/zc/fixtures');FXt=Date.now()}return FX}
const brt=iso=>new Date(iso).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
const STG={league:'Rodada',prelim:'Preliminar',playoff:'Repescagem',playin:'Playoffs',r16:'Oitavas',qf:'Quartas',sf:'Semifinal',final:'Final'};

const COMPS_UI=[{key:'pl',kind:'league',league_key:'pl',name:'Premier League',mode:'table'},{key:'ll',kind:'league',league_key:'ll',name:'La Liga',mode:'table'},{key:'sa',kind:'league',league_key:'sa',name:'Serie A',mode:'table'},{key:'ucl',kind:'ucl',name:'Champions League',mode:'table+bracket'},{key:'el',kind:'el',name:'Europa League',mode:'table+bracket'},{key:'cup-pl',kind:'cup',league_key:'pl',name:'FA Cup',mode:'bracket'},{key:'cup-ll',kind:'cup',league_key:'ll',name:'Copa del Rey',mode:'bracket'},{key:'cup-sa',kind:'cup',league_key:'sa',name:'Coppa Italia',mode:'bracket'},{key:'supercup-pl',kind:'supercup',league_key:'pl',name:'Supercopa da Inglaterra',mode:'single'},{key:'supercup-ll',kind:'supercup',league_key:'ll',name:'Supercopa da Espanha',mode:'single'},{key:'supercup-sa',kind:'supercup',league_key:'sa',name:'Supercopa da Itália',mode:'single'},{key:'recopa',kind:'recopa',name:'Recopa Europeia',mode:'single'}];
function compsList(){const real=OV?.comps||[];return COMPS_UI.map(d=>{const r=real.find(c=>c.kind===d.kind&&(d.kind==='ucl'||d.kind==='el'||d.kind==='recopa'||c.league_key===(d.league_key||d.key)));return {...d,id:r?.id||null,champion:r?.champion||null};});}
function curComp(){const L=compsList();let i=L.findIndex(x=>x.key===(sessionStorage.zSel||''));if(i<0){const lk=myClub()?.league_key;i=Math.max(0,L.findIndex(x=>x.kind==='league'&&x.league_key===lk));}sessionStorage.zSel=L[i].key;return L[i];}
const dmy=iso=>iso?new Date(iso).toLocaleDateString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit'}):'';
const atByMd=(zrounds,md)=>((zrounds||[]).find(s=>s.round===md)||{}).at||null;
function stepsOf(cp,plan,zrounds){
 const lab=(name,at)=>name+(at?` – ${dmy(at)}`:'');
 if(!cp||!plan||!plan.length)return [];
 if(cp.kind==='league')return plan.filter(s=>s.kind==='league'&&s.rounds&&s.rounds[cp.league_key]).map(s=>{
  const n=s.rounds[cp.league_key],at=atByMd(zrounds,s.matchday);
  return {key:String(n),label:lab(`Rodada ${n}`,at),pick:m=>(m.stage||'league')==='league'&&+m.round===n};
 });
 if(cp.kind==='ucl'||cp.kind==='el')return plan.filter(s=>s.kind==='europe_lp'||s.kind==='europe_ko').map(s=>{
  const at=atByMd(zrounds,s.matchday);
  if(s.kind==='europe_lp')return {key:'j'+s.round,label:lab(`Jornada ${s.round}`,at),pick:m=>(m.stage||'league')==='league'&&+m.round===s.round};
  const st=STG[s.stage]||s.stage||'';const leg=s.stage==='final'?'':(s.leg===1?' · ida':s.leg===2?' · volta':'');
  return {key:s.stage+'-'+(s.leg||0),label:lab(st+leg,at),pick:m=>m.stage===s.stage&&(+m.leg||0)===(+s.leg||0)};
 });
 if(cp.kind==='cup')return plan.filter(s=>s.kind==='cup').map(s=>{
  const at=atByMd(zrounds,s.matchday);
  const st=STG[s.stage]||s.stage||'';const leg=s.leg===1?' · ida':s.leg===2?' · volta':'';
  return {key:s.stage+'-'+(s.leg||0),label:lab(st+leg,at),pick:m=>m.stage===s.stage&&(+m.leg||0)===(+s.leg||0)};
 });
 return [];
}
function compTabs(page,cp){return `<div class="cf-tabs" role="tablist">${COMPS_UI.map(x=>`<a class="chip ${cp.key===x.key?'on':''}" href="#/${page}/${x.key}" role="tab" aria-selected="${cp.key===x.key}">${esc(x.name)}</a>`).join('')}</div>`;}

window.zSel=(d,page)=>{const L=compsList();let i=L.findIndex(x=>x.key===(sessionStorage.zSel||''));if(i<0)i=0;sessionStorage.zSel=L[(i+d+L.length)%L.length].key;if(page==='tabela')tabela();else if(page==='jogos')jogos();else estatisticas();};
function compBar(page){const c=curComp();return `<div class="csel"><button type="button" class="csel-btn" onclick="zSel(-1,'${page}')" aria-label="Campeonato anterior">◀</button><div class="csel-name">${esc(c.name)}</div><button type="button" class="csel-btn" onclick="zSel(1,'${page}')" aria-label="Próximo campeonato">▶</button></div>`;}
function jogCompSelect(){const L=compsList();const cp=curComp();return `<select class="est-comp" style="width:100%" onchange="JOGCOMP(this.value)" aria-label="Competição">${L.map(x=>`<option value="${x.key}" ${cp.key===x.key?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`;}
window.JOGCOMP=k=>{sessionStorage.zSel=k;jogos();};
function drawBracket(d){const _ck=`<a class="btn sec" style="margin:4px 0 12px" href="#/chaveamento/${sessionStorage.zSel&&/^(cup-(pl|ll|sa)|ucl|el)$/.test(sessionStorage.zSel)?sessionStorage.zSel:'cup-pl'}">🏆 Ver chaveamento (caminho até a final)</a>`;return _ck+drawBracket0(d);}
function drawBracket0(d){if(!d||!d.stages||!d.stages.length)return `<div class="card empty">O chaveamento desta fase ainda não foi definido. Ele aparece quando a fase anterior termina.</div>`;
 const order=['prelim','playoff','r16','qf','sf','final'];const stages=[...d.stages].sort((a,b)=>order.indexOf(a.key)-order.indexOf(b.key));
 const agg=legs=>{const played=legs.filter(l=>l.played);if(!played.length)return '';const a=legs[0].home;let ga=0,gb=0;for(const l of played){if(l.home===a){ga+=l.hg;gb+=l.ag}else{ga+=l.ag;gb+=l.hg}}return `<div class="bk-agg">Agregado: <b>${esc(legs[0].home_name)} ${ga}–${gb} ${esc(legs[0].away_name)}</b>${played.length<legs.length?' <span class="sub">(parcial)</span>':''}</div>`;};
 const champ=d.champion?`<div class="card" style="text-align:center;font-size:1.15em">🏆 Campeão: <b>${esc(d.champion)}</b></div>`:'';
 return champ+stages.map(s=>`<h3 class="bk-st">${esc(s.name)}</h3><div class="bk-grid">${s.ties.map(t=>`<div class="card bk-tie">${t.legs.map(l=>`<div class="bk-leg"${l.id?` onclick="location.hash='#/jogo/${l.id}'" style="cursor:pointer"`:''}><span class="bk-side">${badge(l.home_name)} <span class="nm">${esc(l.home_name)}</span></span><b class="bk-sc">${l.played?`${l.hg} × ${l.ag}`:'×'}</b><span class="bk-side r"><span class="nm">${esc(l.away_name)}</span> ${badge(l.away_name)}</span><span class="sub bk-lab">${l.leg===2?'volta':l.leg===1?'ida':''}${l.pens?' · pên. '+l.pens:''}</span></div>`).join('')}${agg(t.legs)}${t.winner_name?`<div class="bk-win">➡️ ${esc(t.winner_name)}</div>`:''}</div>`).join('')}</div>`).join('');
}

async function finishJogos(h){const cal=await calHtml(sessionStorage.zCalYm||'');app.innerHTML=h+cal;if(sessionStorage.zCalScroll){sessionStorage.removeItem('zCalScroll');const el=document.getElementById('z-calendario');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}}
async function jogos(sel){if(!await need('jogos'))return;const cp=curComp(),mc=myClub(),my=mc&&mc.id;
 let h=`<h2>⚽ Jogos</h2>${jogCompSelect()}`;
 if(cp.mode==='single'){
  if(!cp.id)return finishJogos(h+empty('Confronto a definir','A competição aparece quando a temporada começa.'));
  let d;try{d=await get(`${R()}/comp/${cp.id}/fixtures?all=1`)}catch(e){return finishJogos(h+empty('Erro ao carregar o jogo',esc(e.message)));}
  const z=await zfx().catch(()=>null);const md=(cp.kind==='recopa')?67:66;const at=z?atByMd(z.rounds,md):null;
  const ms=d.matches||[];const champ=d.comp?.champion;
  h+=`<p class="sub" style="font-size:13px">Jogo único em campo neutro${at?' · '+brt(at)+' (horário de Brasília)':''} · empate vai para os pênaltis</p>`;
  if(champ)h+=`<div class="card" style="text-align:center;font-size:1.15em">🏆 Campeão: <b>${esc(ms.find(m=>m.winner===champ)?.[ms.find(m=>m.winner===champ)?.home===champ?'home_name':'away_name']||'')}</b></div>`;
  h+=ms.length?`<div class="zg zgj">${ms.map(m=>`<div class="mc" onclick="location.hash='#/jogo/${m.id}'" style="cursor:pointer"><div class="tm">${badge(m.home_name)}<span class="nm">${esc(m.home_name)}</span></div><div class="sc">${m.played?`${m.hg} × ${m.ag}`:'×'}<span class="st">${m.played?'Encerrado'+(m.pens?' (pên. '+m.pens+')':''):'Agendado'}</span></div><div class="tm r"><span class="nm">${esc(m.away_name)}</span>${badge(m.away_name)}</div></div>`).join('')}</div>`:empty('Confronto a definir',cp.kind==='recopa'?'O confronto sai assim que as finais da Champions e da Europa League terminarem.':'O confronto sai assim que a última rodada das ligas terminar.');
  return finishJogos(h);}
 if(cp.mode==='bracket'){if(!cp.id){return finishJogos(h+empty('Temporada não iniciada','O chaveamento da copa aparece quando a temporada começa.'));}let d;try{d=await get(`${R()}/comp/${cp.id}/bracket`)}catch(e){return finishJogos(h+empty('Erro ao carregar o chaveamento',esc(e.message)));}return finishJogos(h+drawBracket(d));}
 const render=gs=>{const list=[...gs].sort((a,b)=>(b.home===my||b.away===my)-(a.home===my||a.away===my));return list.length?`<div class="zg zgj">${list.map(m=>{const me=my&&(m.home===my||m.away===my);return `<div class="mc" ${m.id?`onclick="location.hash='#/jogo/${m.id}'" style="cursor:pointer;${me?'outline:2px solid #E5E7EB':''}"`:me?'style="outline:2px solid #E5E7EB"':''}><div class="tm">${badge(m.home_name)}<span class="nm">${esc(m.home_name)}</span></div><div class="sc">${m.played?`${m.hg} × ${m.ag}`:'×'}<span class="st">${m.played?'Encerrado'+(m.pens?' (pên.)':''):'Agendado'}</span></div><div class="tm r"><span class="nm">${esc(m.away_name)}</span>${badge(m.away_name)}</div></div>`}).join('')}</div>`:empty('Confrontos a definir','Esta fase depende da classificação.');};
 if(!cp.id){let d;try{d=await zfx()}catch(e){return finishJogos(h+empty('Erro ao carregar os jogos',esc(e.message)));}
  const rs=(d.rounds||[]).map(x=>({...x,games:(x.games||[]).filter(g=>!g.league_key||g.league_key===cp.league_key||(cp.kind==='ucl'&&g.comp_kind==='ucl')||(cp.kind==='el'&&g.comp_kind==='el'))}));
  let r=+sel;if(!r){const nx=rs.find(x=>x.games.length&&x.games.some(g=>!g.played));r=nx?nx.round:1}
  const cur=rs[r-1]||{games:[]};const lab=x=>(x.label||((x.stage==='league'?`Rodada ${x.round}`:(STG[x.stage]||x.stage))));
  h+=`<select onchange="location.hash='#/jogos/'+this.value" style="width:100%;margin-bottom:10px">${rs.map(x=>`<option value="${x.round}" ${x.round===r?'selected':''}>${lab(x)} – ${x.at?brt(x.at):''}</option>`).join('')}</select>`;
  h+=`<p class="sub" style="font-size:13px">${lab(cur)}${cur.at?' · '+brt(cur.at)+' (horário de Brasília)':''}</p>`+render(cur.games||[]);
  return finishJogos(h);}
 let d;try{d=await get(`${R()}/comp/${cp.id}/fixtures?all=1`)}catch(e){return finishJogos(h+empty('Erro ao carregar os jogos',esc(e.message)));}
 const ms=d.matches||[],lp=ms.filter(m=>(m.stage||'league')==='league'),ko=ms.filter(m=>(m.stage||'league')!=='league');
 const rounds=[...new Set(lp.map(m=>m.round))].sort((a,b)=>a-b);
 let r=+sel;if(!r){const nx=lp.find(g=>!g.played);r=nx?nx.round:(rounds[0]||1);}
 const cur=lp.filter(m=>m.round===r);
 if(rounds.length)h+=`<select onchange="location.hash='#/jogos/'+this.value" style="width:100%;margin-bottom:10px">${rounds.map(n=>`<option value="${n}" ${n===r?'selected':''}>Rodada ${n} · fase de liga</option>`).join('')}</select><p class="sub" style="font-size:13px">Rodada ${r} da fase de liga</p>`+render(cur);
 else if(!ko.length)h+=empty('Confrontos a definir','Os jogos aparecem quando a temporada começa.');
 if(cp.mode==='table+bracket'||ko.length){let br;try{br=await get(`${R()}/comp/${cp.id}/bracket`)}catch(e){}if(br)h+=`<h2 style="margin-top:22px">Chaveamento</h2>`+drawBracket(br);}
 return finishJogos(h);}
let TBc={},TBt=0,TBview='geral';

const TB_VIEWS=[['geral','Geral'],['home','Em casa'],['away','Fora'],['turno1','1º turno'],['turno2','2º turno']];
async function tabela(view){if(!await need('tabela'))return;const cp=curComp(),mc=myClub();
 let h=`<h2>📑 Tabela</h2>${compBar('tabela')}`;
 if(cp.mode==='bracket'||cp.mode==='single'){if(!cp.id){app.innerHTML=h+empty('Temporada não iniciada',cp.mode==='single'?'O confronto aparece quando a temporada começa.':'O chaveamento da copa aparece quando a temporada começa.');return;}let d;try{d=await get(`${R()}/comp/${cp.id}/bracket`)}catch(e){app.innerHTML=h+empty('Erro',esc(e.message));return;}if(cp.mode==='single'&&!(d.stages||[]).length){app.innerHTML=h+empty('Confronto a definir',cp.kind==='recopa'?'O confronto sai assim que as finais da Champions e da Europa League terminarem.':'O confronto sai assim que a última rodada das ligas terminar.');return;}app.innerHTML=h+drawBracket(d);return;}
 const v=TB_VIEWS.some(x=>x[0]===view)?view:'geral';TBview=v;
 const F0=FMT();const _lr=k=>(F0.league_rounds&&F0.league_rounds[k])||(k==='sa'?34:38);const _t1=k=>(F0.turno1_end&&F0.turno1_end[k])||(k==='sa'?17:19);let rows=null,meta={league_rounds:_lr(cp.league_key),turno1_end:_t1(cp.league_key),turno1:`1–${_t1(cp.league_key)}`,turno2:`${_t1(cp.league_key)+1}–${_lr(cp.league_key)}`};
 const ck=(cp.id||cp.key)+':'+v;
 try{if(cp.id){const hit=TBc[ck],stale=!hit||Date.now()-(hit._t||0)>60e3;if(stale){const d=await get(`${R()}/comp/${cp.id}/table?view=${encodeURIComponent(v)}`);TBc[ck]={...d,_t:Date.now()};if(d.meta)meta=d.meta}else if(hit.meta)meta=hit.meta;rows=TBc[ck].rows}}catch(e){}
 if(!rows){const pool=(OV.clubs||[]).filter(x=>!cp.league_key||x.league_key===cp.league_key);rows=pool.sort((a,b)=>a.name.localeCompare(b.name)).map((x,i)=>({club_id:x.id,name:x.name,manager:x.manager,pts:-(x.penalty||0),penalty:x.penalty||0,j:0,v:0,e:0,d:0,gp:0,gc:0,form:[],zone:null})).sort((a,b)=>b.pts-a.pts||a.name.localeCompare(b.name,'pt'));}
 const showZones=v==='geral';
 const zc=z=>z==='ucl'||z==='r16'||z==='oitavas'?'zone-o':z==='el'||z==='playoff'||z==='playin'?'zone-p':'';
 const fm=f=>(f||[]).map(x=>{const k=String(x).toUpperCase()[0];return `<span style="display:inline-block;width:14px;height:14px;border-radius:3px;font-size:10px;line-height:14px;text-align:center;color:#fff;background:${k==='V'||k==='W'?'#2E9E4F':k==='E'?'#6B6B6B':'#C62828'}">${k==='W'?'V':k}</span>`}).join(' ');
 const hideTurno=cp.kind==='ucl'||cp.kind==='el';
 const views=hideTurno?TB_VIEWS.filter(x=>x[0]!=='turno1'&&x[0]!=='turno2'):TB_VIEWS;
 const filt=`<div class="chips" style="margin:8px 0 12px">${views.map(([k,lab])=>`<a class="chip ${v===k?'on':''}" href="#/tabela/${k}">${lab}</a>`).join('')}</div>`;
 const hint=v==='turno1'?`1º turno · rodadas ${meta.turno1}`:v==='turno2'?`2º turno · rodadas ${meta.turno2}`:v==='home'?'Só jogos em casa':v==='away'?'Só jogos fora':'Classificação geral';
 const _sl=(FMT().ucl_slots&&FMT().ucl_slots[cp.league_key])||(cp.league_key==='sa'?9:10);const _ncl=_lr(cp.league_key);
 const legend=cp.kind==='league'?`<span style="color:#E5E7EB">■</span> 1º–${_sl}º Champions League · <span style="color:#9CA3AF">■</span> ${_sl+1}º–${_ncl}º Europa League`
  :(cp.kind==='ucl'||cp.kind==='el'?`<span style="color:#E5E7EB">■</span> 1º–8º direto às oitavas · <span style="color:#9CA3AF">■</span> 9º–24º jogam a repescagem (9×24, 10×23…) em ida e volta · 25º–29º eliminados`:'');
 h+=`${filt}<p class="sub" style="font-size:13px;margin-top:-4px">${hint}${cp.id?'':'. A temporada ainda não começou: todos com 0 pontos.'}</p><div class="tw"><table><tr><th>#</th><th>Clube</th><th>Técnico</th><th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th><th>Últ. 5</th></tr>${rows.map((x,i)=>`<tr class="${showZones?zc(x.zone):''}" ${mc&&x.club_id===mc.id?'style="outline:2px solid #E5E7EB"':''}><td>${i+1}</td><td style="display:flex;align-items:center;gap:6px">${badge(x.name)} ${esc(x.name)}</td><td>${x.manager?esc(x.manager):'—'}</td><td><b>${x.pts}</b>${x.penalty?`<div class="no" style="font-size:11px">-${x.penalty} pts (punição)</div>`:''}</td><td>${x.j}</td><td>${x.v}</td><td>${x.e}</td><td>${x.d}</td><td>${x.gp}</td><td>${x.gc}</td><td>${x.gp-x.gc}</td><td style="white-space:nowrap">${fm(x.form)}</td></tr>`).join('')}</table></div><p class="sub" style="font-size:12px">${showZones&&legend?legend+' · ':''}</p>`;
 if(cp.mode==='table+bracket'&&cp.id){let br;try{br=await get(`${R()}/comp/${cp.id}/bracket`)}catch(e){}if(br)h+=`<h2 style="margin-top:22px">Chaveamento</h2>`+drawBracket(br);}
 app.innerHTML=h}
window.zSim=async(force)=>{const bad=OV.clubs.filter(c=>c.manager&&!c.meta.ok);
 if(bad.length&&!force){document.getElementById('zwarn').innerHTML=`<div class="card warn" style="margin-bottom:12px"><div class="kick">⚠ Meta do onze</div><p>Clubes humanos abaixo da meta (${OV.meta_need} contratados no XI):</p>${bad.map(c=>`<div class="mgr" style="padding:4px 0">${esc(c.name)} · ${esc(c.manager)} <b class="no">${c.meta.n}/${c.meta.need}</b></div>`).join('')}<button class="btn" style="margin-top:10px" onclick="zSim(1)">Simular mesmo assim</button></div>`;return}
 try{await post(R()+'/advance',{});}catch(e){return alert(e.message)}route();};

// ---------- MERCADO ----------
let MS={sub:'todos',chip:'',q:'',pos:'',club:'',a1:'',a2:'',o1:'',o2:'',p1:'',p2:'',page:0,list:[]};
const SEG=()=>`<div class="seg"><a href="#/mercado/todos" class="${!['livres','contratacoes'].includes(MS.sub)?'on':''}">Todos os jogadores</a><a href="#/mercado/livres" class="${MS.sub==='livres'?'on':''}">Livres <span id="nfree"></span></a><a href="#/mercado/contratacoes" class="${MS.sub==='contratacoes'?'on':''}">✍️ Contratações</a></div>`;
async function zMercado(sub){if(!await need('mercado'))return;if(!OV.me.club_id){app.innerHTML=noClub();return}if(sub)MS.sub=sub;if(MS.sub==='contratacoes')return contratacoes(1);
 let mk;try{mk=await get(R()+'/market')}catch(e){mk={}}let reserved=0;try{const o=await get(R()+'/market/offers');reserved=(o.sent||[]).filter(x=>['pending','countered','club_accepted'].includes(x.status)).reduce((a,x)=>a+(+x.fee||0),0)}catch(e){}
 const me=mk.me||{};let si=0;try{si=(await get(R()+'/zc/signings')).in.length}catch(e){}
 app.innerHTML=`<div class="hero"><div class="kick">Mercado · ${mk.window?.open?'aberto':'fechado'}</div><h1>Mercado</h1><div class="z3"><div class="stat"><span>Orçamento</span><b>${mi(me.budget)}</b></div><div class="stat"><span>Reservado em propostas</span><b>${mi(me.reserved??reserved)}</b></div><div class="stat"><span>Disponível</span><b class="${(me.available??0)<=0?'no':''}">${mi(me.available??(me.budget-reserved))}</b></div><div class="stat"><span>Jogadores na base</span><b>${me.squad_size??'—'}</b></div></div>${calBox()}</div>
 ${SEG()}
 ${preBox()}<div class="chips"><span class="chip ${MS.chip==='venda'?'on':''}" onclick="zChip('venda')">🤝 Negociáveis</span><span class="chip ${MS.chip==='obs'?'on':''}" onclick="zChip('obs')">👁 Observados</span><a class="chip" href="#/negociacoes">🤝 Negociações${mk.counts?.received+mk.counts?.to_act?` (${mk.counts.received+mk.counts.to_act})`:''}</a></div>
 <div class="bar" style="flex-direction:column"><input id="mq" placeholder="Buscar jogador ou clube" value="${esc(MS.q)}" onkeydown="if(event.key==='Enter')zBusca()">
 <div class="zfg"><div class="zf"><span>Posição</span><select id="mpos"><option value="">Todas</option>${(typeof POS!=='undefined'?POS:['GOL','LD','ADD','ZAG','LE','ADE','VOL','MC','MEI','MD','ME','PD','PE','SA','ATA']).map(p=>`<option ${MS.pos===p?'selected':''}>${p}</option>`).join('')}</select></div>
 <div class="zf"><span>Clubes</span><select id="mclub"><option value="">Todos os clubes</option><option value="free" ${MS.club==='free'?'selected':''}>🆓 Livres (dispensados)</option>${OV.clubs.map(c=>`<option value="${c.id}" ${+MS.club===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></div>
 <div class="zf"><span>Idade</span><div class="zr"><input id="ma1" type="number" inputmode="numeric" placeholder="mín" value="${MS.a1}"><b>–</b><input id="ma2" type="number" inputmode="numeric" placeholder="máx" value="${MS.a2}"></div></div><div class="zf"><span>Overall</span><div class="zr"><input id="mo1" type="number" inputmode="numeric" placeholder="mín" value="${MS.o1}"><b>–</b><input id="mo2" type="number" inputmode="numeric" placeholder="máx" value="${MS.o2}"></div></div><div class="zf"><span>Potencial</span><div class="zr"><input id="mp1" type="number" inputmode="numeric" placeholder="mín" value="${MS.p1}"><b>–</b><input id="mp2" type="number" inputmode="numeric" placeholder="máx" value="${MS.p2}"></div></div><div class="zf"><span>&nbsp;</span><button class="btn" style="width:100%" onclick="zBusca()">Buscar</button></div></div></div>
 <div id="mres"><div class="empty">Carregando…</div></div>`;
 zBusca(true);}
window.zChip=c=>{MS.chip=MS.chip===c?'':c;MS.page=0;zMercado();};
window.zBusca=async(keep)=>{const g=id=>document.getElementById(id);if(g('mq')){MS.q=g('mq').value.trim();MS.pos=g('mpos').value;MS.club=g('mclub').value;for(const k of ['a1','a2','o1','o2','p1','p2'])MS[k]=g('m'+k).value;}if(keep!==true)MS.page=0;
 let q=MS.q;const cm=q&&OV.clubs.find(c=>c.name.toLowerCase().includes(q.toLowerCase()));const club=MS.club||(cm?cm.id:'');if(cm&&!MS.club)q='';
 const p=new URLSearchParams();if(q)p.set('q',q);if(MS.pos)p.set('pos',MS.pos);if(club)p.set('club',club);for(const [k,n] of [['a1','minAge'],['a2','maxAge'],['o1','minOvr'],['o2','maxOvr'],['p1','minPot'],['p2','maxPot']])if(MS[k]!=='')p.set(n,MS[k]);if(MS.sub==='livres')p.set('free','1');if(MS.chip==='venda')p.set('listed','1');
 try{let L;if(MS.chip==='obs'){L=await get(R()+'/market/watch');if(!Array.isArray(L))L=L.players||L.list||[]}else L=await get(R()+'/market/search?'+p);MS.list=L;
  if(MS.sub==='livres'){const n=document.getElementById('nfree');if(n)n.textContent='('+L.length+')'}zPage(0);}catch(e){document.getElementById('mres').innerHTML=empty('Erro',esc(e.message))}};
window.zPage=d=>{MS.page=Math.max(0,Math.min(MS.page+d,Math.ceil(MS.list.length/20)-1));const L=MS.list.slice(MS.page*20,MS.page*20+20),el=document.getElementById('mres');if(!el)return;
 el.innerHTML=MS.list.length?`<div class="card" style="padding:0">${L.map(p=>`<div class="pl" onclick="negociar(${p.id})">${psq(p)}<div class="i"><b>${esc(p.name)}</b><span>${esc(p.club||'')}${p.manager?' · '+esc(p.manager):''} · ${p.age??'—'} anos${p.listed?' · <b style="color:#E5E7EB">🤝 Negociável</b>':''}${p.shielded?' · <b style="color:#E8E8E8">🛡️ Blindado</b>':''}</span>${MS.chip==='obs'?`<button class="btn ghost" style="padding:2px 8px;margin-top:4px;font-size:12px" onclick="event.stopPropagation();zDesobs(${p.id})">✕ Parar de observar</button>`:''}</div><div style="text-align:right"><span class="ovr o${p.overall>=85?1:p.overall>=78?2:p.overall>=70?3:4}">${p.overall}${pt(p)}</span><div class="sub" style="margin:2px 0 0;font-size:12px">${mi(p.market_value)}</div></div></div>`).join('')}</div>
 <div class="pager"><button class="btn ghost" onclick="zPage(-1)" ${MS.page?'':'disabled'}>‹ Anterior</button><span class="sub" style="margin:0">Página ${MS.page+1} de ${Math.ceil(MS.list.length/20)} · ${MS.list.length} jogadores</span><button class="btn ghost" onclick="zPage(1)" ${(MS.page+1)*20<MS.list.length?'':'disabled'}>Próxima ›</button></div>`:empty('Nenhum jogador','Ajuste os filtros da busca.');};

// ---------- NEGOCIAÇÕES (propostas) ----------
async function negociacoes(){if(!await need('mercado'))return;if(!OV.me.club_id){app.innerHTML=noClub();return}let o;try{o=await get(R()+'/market/offers')}catch(e){app.innerHTML=empty('Mercado indisponível',esc(e.message));return}
 const st={pending:'Aguardando',countered:'Contraproposta',club_accepted:'Clube aceitou – contrato',accepted:'Concluída',rejected:'Recusada',withdrawn:'Retirada',expired:'Expirada',done:'Concluída'};
 const row=(x,rec)=>`<div class="card" style="margin-bottom:8px"><div class="mgr"><b>${esc(x.player)} <span class="tag">${x.player_ovr||''}</span></b><span class="tag">${st[x.status]||x.status}</span></div><div class="sub" style="margin:4px 0">${rec?esc(x.buyer)+' → você':'você → '+esc(x.seller)} · ${x.loan?'Empréstimo':'Compra'} · ${mi(x.fee)}${x.counter_fee?' · contra: '+mi(x.counter_fee):''}</div>
 ${(x.history||[]).length?`<div class="zh">${x.history.map(h=>`<div><span>${esc(h.club||h.by)}</span> · ${esc(h.act)}${h.fee?' <b>'+mi(h.fee)+'</b>':''}${h.at?' <i>'+new Date(h.at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+'</i>':''}</div>`).join('')}</div>`:''}${(rec&&x.status==='pending')||(!rec&&x.status==='countered')?`<div class="sub" style="margin:2px 0 6px">${rec?'Oferta atual: <b>'+mi(x.fee)+'</b>':'Pedido do clube: <b>'+mi(x.counter_fee)+'</b>'} · Máximo: ${mi(x.max_fee)} (4x o valor de mercado)</div>`:''}
 <div style="display:flex;gap:6px;flex-wrap:wrap">${(rec&&x.status==='pending')||(!rec&&x.status==='countered')?`<button class="btn green" onclick="zResp(${x.id},'accept')">Aceitar${!rec?' '+mi(x.counter_fee):''}</button><button class="btn" onclick="zResp(${x.id},'counter',${x.max_fee||0})">Contrapropor</button><button class="btn red" onclick="zResp(${x.id},'reject')">Recusar</button>`:''}${!rec&&x.status==='club_accepted'?`<span class="muted">Aceita — aguardando a administração</span>`:''}${!rec&&['pending','countered','club_accepted'].includes(x.status)?`<button class="btn ghost" onclick="retirar(${x.id})">Retirar</button>`:''}</div></div>`;
 app.innerHTML=`<h1>Negociações</h1><a class="back" href="#/mercado">← Mercado</a><h2>Recebidas</h2>${o.received.length?o.received.map(x=>row(x,1)).join(''):empty('Nenhuma proposta recebida')}<h2>Enviadas</h2>${o.sent.length?o.sent.map(x=>row(x,0)).join(''):empty('Nenhuma proposta enviada')}`;}

window.zResp=async(id,action,max)=>{let fee;if(action==='counter'){const v=prompt('Valor da contraproposta em milhões de € (ex.: 12,5)'+(max?`\nMáximo: ${mi(max)} (4x o valor de mercado)`:''));if(!v)return;fee=miParse(v);if(!(fee>0))return alert('Valor inválido');if(max&&fee>max)return alert(`Acima do limite: o máximo é ${mi(max)} (4x o valor de mercado).`);}
 else if(action==='reject'&&!confirm('Recusar e encerrar a negociação?'))return;
 try{const r=await post(R()+`/market/offer/${id}/respond`,{action,fee});alert(r.message||'OK');if(r.offer?.status==='done'){alert((r.message||'')+' Transferência concluída, caixa atualizado.');return location.reload();}}catch(e){alert(e.message)}negociacoes();};
// ---------- CONTRATAÇÕES ----------
async function contratacoes(emb){if(!emb)return location.hash='#/mercado/contratacoes';const H0=`<div class="hero"><div class="kick">Mercado</div><h1>Contratações</h1></div>`+SEG();if(!OV.me.club_id){app.innerHTML=H0+noClub();return}const s=await get(R()+'/zc/signings'),m=s.meta;
 const it=x=>`<div class="pl">${psq(x)}<div class="i"><b>${esc(x.player||x.name)}</b><span>${esc(x.from||'')} → ${esc(x.to||'')} · ${x.kind||''}${x.quando?' · '+esc(x.quando):''}${trSt(x)}${x.loan_left!=null?` · <b style="color:#E5E7EB">volta em ${x.loan_left} rodada(s)</b>`:''}</span></div><b>${mi(x.fee)}</b></div>`;
 app.innerHTML=SEG()+`<div class="hero" style="margin-top:12px"><div class="kick">Meta do onze</div><h1>${m.n}/${m.need} no XI</h1><p>${m.ok?'<b class="ok">✔ Meta cumprida.</b>':`<b class="no">Faltam ${m.need-m.n} contratados entre os titulares.</b>`} Somente jogadores contratados por você no campeonato contam.</p><a class="btn sec" href="#/escalacao">Ajustar escalação</a></div>
 <h2>Contratados (${s.in.length})</h2>${s.in.length?`<div class="card" style="padding:0">${s.in.map(it).join('')}</div>`:empty('Nenhuma contratação','Vá ao <a href="#/mercado">Mercado</a> para reforçar o elenco.')}
 <h2>Vendidos / cedidos (${s.out.length})</h2>${s.out.length?`<div class="card" style="padding:0">${s.out.map(it).join('')}</div>`:empty('Nenhuma saída')}`;}

// ---------- ESCALAÇÃO ----------
let XI=null;
const XYP={GOL:[50,5],ZAG:[50,20],LD:[86,26],LE:[14,26],ADD:[86,40],ADE:[14,40],VOL:[50,38],MC:[50,52],MD:[84,56],ME:[16,56],MEI:[50,68],PD:[82,78],PE:[18,78],SA:[50,80],ATA:[50,88]};
const SECP={GOL:'GK',ZAG:'DEF',LD:'DEF',LE:'DEF',ADD:'DEF',ADE:'DEF',VOL:'MID',MC:'MID',MEI:'MID',MD:'MID',ME:'MID',PD:'ATT',PE:'ATT',SA:'ATT',ATA:'ATT'};
function fit1(pp,sl){if(!pp)return .8;if(pp===sl)return 1;if((pp==='GOL')!==(sl==='GOL'))return .45;if(sl==='VOL'&&pp==='MC')return 1;if((sl==='ADD'&&pp==='LD')||(sl==='ADE'&&pp==='LE')||(sl==='LD'&&pp==='ADD')||(sl==='LE'&&pp==='ADE'))return .99;const a=XYP[pp]||[50,50],b=XYP[sl]||[50,50];return Math.max(.7,1-Math.hypot(a[0]-b[0],a[1]-b[1])*.0042);}
function zFit(p,sl){let f=fit1(p.primary_position,sl);for(const q of (p.positions||[]))if(q!==p.primary_position)f=Math.max(f,fit1(q,sl));return f;}
function zAssign(ids,f){const sl=XI.l.slots[f],P=ids.map(id=>XI.by.get(id)).filter(Boolean),pairs=[];sl.forEach((s,i)=>P.forEach(p=>pairs.push([zFit(p,s[0]),p.overall,i,p])));pairs.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
 const out=new Array(sl.length).fill(null),u=new Set();for(const [,,i,p] of pairs){if(out[i]||u.has(p))continue;out[i]=p;u.add(p);}return out.map(p=>p?p.id:null);}
// Nome completo se couber na plaquinha; só encurta (J. Jesus, Di María) quando transborda.
const NAMEPART=/^(da|das|de|do|dos|del|di|la|le|van|von|el)$/i;
function shortSurname(n){const t=String(n||'').trim();if(!t)return '—';const w=t.split(/\s+/);if(w.length<2)return t;if(NAMEPART.test(w[w.length-2])){const two=w.slice(-2).join(' ');if(two.length<=16)return two;}const last=w[w.length-1].length>2?w[w.length-1]:w.slice(-2).join(' ');const short=w[0][0]+'. '+last;return short.length<=16?short:last;}
const surname=n=>{const t=String(n||'').trim();if(!t)return '—';const w=t.split(/\s+/);if(w.length<2||t.length<=18)return t;return shortSurname(t);};
function fitKitNames(root){(root||document).querySelectorAll('.knm-t').forEach(el=>{const full=el.getAttribute('data-full')||el.textContent,short=el.getAttribute('data-short')||full;el.textContent=full;if(short!==full&&el.scrollWidth>el.clientWidth+0.5)el.textContent=short;});}
const tier=o=>o>=85?'t1':o>=80?'t2':o>=75?'t3':o>=70?'t4':'t5';

const KITFB={primary:'#FFFFFF',secondary:'#111111',number:'#111111',gk_primary:'#1B5E20',gk_secondary:'#0D3B12',gk_number:'#FFFFFF'};
function kitOf(l){return l&&l.kit?l.kit:KITFB;}
function shirtCols(kit,gk){kit=kit||KITFB;return gk?{p:kit.gk_primary,s:kit.gk_secondary,n:kit.gk_number}:{p:kit.primary,s:kit.secondary,n:kit.number};}
function shirtSVG(num,kit,gk){const c=shirtCols(kit,gk);const n=num==null||num==='—'?'':String(num);
 const fs=n.length>2?30:n.length>1?36:42;
 return `<svg class="shirt" viewBox="0 0 100 110" aria-hidden="true"><path fill="${c.s}" d="M20 28 L5 38 L12 60 L27 48 Z"/><path fill="${c.s}" d="M80 28 L95 38 L88 60 L73 48 Z"/><path fill="${c.p}" d="M27 26 C29 13 38 7 50 7 C62 7 71 13 73 26 L85 31 L77 50 L77 96 C77 103 50 108 50 108 C50 108 23 103 23 96 L23 50 L15 31 Z"/><path fill="${c.s}" d="M38 15 Q50 26 62 15 Q58 11 50 10 Q42 11 38 15 Z"/><path fill="none" stroke="rgba(0,0,0,.25)" stroke-width="1.2" d="M40 16 Q50 23 60 16"/><text x="50" y="68" text-anchor="middle" font-family="Oswald,'Barlow Condensed',sans-serif" font-size="${fs}" font-weight="700" fill="${c.n}">${esc(n)}</text></svg>`;}
function kpos(pos){const bg=pc(pos),fg=bg==='#FFFFFF'?'#000':'#fff';return `<span class="kpos psq" style="background:${bg};color:${fg}">${esc(pos||'—')}</span>`;}
function kitOvr(p){if(!p||p.overall==null||p.overall==='')return '';const n=+p.overall;if(!Number.isFinite(n)||n<=0)return '';return `<span class="kovr">${esc(String(n))}</span>`;}
function kitPos(x,y,sl){const raw=[...new Set((sl||[]).map(s=>+s[2]))].sort((a,b)=>a-b);const ys=[];for(const v of raw){if(!ys.length||v-ys[ys.length-1]>3)ys.push(v);}let band=ys[0]||0,bd=1e9;for(const v of ys){const d=Math.abs(v-(+y||0));if(d<bd){bd=d;band=v;}}let t;if(ys.length>1){t=ys.indexOf(band)/(ys.length-1);}else t=Math.max(0,Math.min(1,(+y||0)/100));return {left:50+(x-50)*(1-t*.14),bottom:6+t*64,scale:1-t*.08,t};}
function pitchAspect(){const w=typeof innerWidth==='number'?innerWidth:1200;return w<=380?1/2:w<=700?4/7:4/3;}
function pitchSVG(w,h){w=Math.max(160,+w||800);h=Math.max(160,+h||600);
 const m=Math.max(12,Math.min(w,h)*0.028),x0=m,y0=m,x1=w-m,y1=h-m,fw=x1-x0,fh=y1-y0,cx=x0+fw/2,mid=y0+fh/2;
 const paW=40.32/68*fw,paD=16.5/105*fh,gaW=18.32/68*fw,gaD=5.5/105*fh,spotD=11/105*fh,R=9.15/105*fh;
 const goW=7.32/68*fw,goD=Math.max(7,0.014*fh),cr=Math.max(6,1/105*fh);
 const paX=cx-paW/2,gaX=cx-gaW/2,goX=cx-goW/2,spotT=y0+spotD,spotB=y1-spotD,sr=Math.max(2.4,R*0.08),pr=Math.max(2,R*0.07);
 const n=v=>(+v).toFixed(2);
 return `<svg class="lines" viewBox="0 0 ${n(w)} ${n(h)}" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true">
  <defs>
   <clipPath id="zc-d-top"><rect x="0" y="${n(y0+paD)}" width="${n(w)}" height="${n(h)}"/></clipPath>
   <clipPath id="zc-d-bot"><rect x="0" y="0" width="${n(w)}" height="${n(y1-paD)}"/></clipPath>
  </defs>
  <g class="plines" fill="none">
   <rect x="${n(x0)}" y="${n(y0)}" width="${n(fw)}" height="${n(fh)}"/>
   <line x1="${n(x0)}" y1="${n(mid)}" x2="${n(x1)}" y2="${n(mid)}"/>
   <circle cx="${n(cx)}" cy="${n(mid)}" r="${n(R)}"/>
   <rect x="${n(paX)}" y="${n(y0)}" width="${n(paW)}" height="${n(paD)}"/>
   <rect x="${n(gaX)}" y="${n(y0)}" width="${n(gaW)}" height="${n(gaD)}"/>
   <rect x="${n(paX)}" y="${n(y1-paD)}" width="${n(paW)}" height="${n(paD)}"/>
   <rect x="${n(gaX)}" y="${n(y1-gaD)}" width="${n(gaW)}" height="${n(gaD)}"/>
   <circle cx="${n(cx)}" cy="${n(spotT)}" r="${n(R)}" clip-path="url(#zc-d-top)"/>
   <circle cx="${n(cx)}" cy="${n(spotB)}" r="${n(R)}" clip-path="url(#zc-d-bot)"/>
   <rect x="${n(goX)}" y="${n(y0-goD)}" width="${n(goW)}" height="${n(goD)}"/>
   <rect x="${n(goX)}" y="${n(y1)}" width="${n(goW)}" height="${n(goD)}"/>
   <path d="M ${n(x0)} ${n(y0+cr)} A ${n(cr)} ${n(cr)} 0 0 0 ${n(x0+cr)} ${n(y0)}"/>
   <path d="M ${n(x1-cr)} ${n(y0)} A ${n(cr)} ${n(cr)} 0 0 0 ${n(x1)} ${n(y0+cr)}"/>
   <path d="M ${n(x0+cr)} ${n(y1)} A ${n(cr)} ${n(cr)} 0 0 0 ${n(x0)} ${n(y1-cr)}"/>
   <path d="M ${n(x1)} ${n(y1-cr)} A ${n(cr)} ${n(cr)} 0 0 0 ${n(x1-cr)} ${n(y1)}"/>
  </g>
  <g class="pspots">
   <circle cx="${n(cx)}" cy="${n(mid)}" r="${n(sr)}"/>
   <circle cx="${n(cx)}" cy="${n(spotT)}" r="${n(pr)}"/>
   <circle cx="${n(cx)}" cy="${n(spotB)}" r="${n(pr)}"/>
  </g>
 </svg>`;}
function pitchLines(){const el=document.querySelector('.pitch-bed');const w=el&&el.offsetWidth||800,h=el&&el.offsetHeight||600;return pitchSVG(w,h);}
function layoutKits(){const pitch=document.querySelector('.fifa-pitch .pitch'),bed=document.querySelector('.pitch-bed');if(!pitch||!bed)return;
 const pr=pitch.getBoundingClientRect();
 const pt=sel=>{const el=bed.querySelector(sel);if(!el)return null;const b=el.getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+b.height/2};};
 const tl=pt('.pref.tl'),tr=pt('.pref.tr'),bl=pt('.pref.bl'),br=pt('.pref.br');if(!tl||!tr||!bl||!br)return;
 pitch.querySelectorAll('.kit[data-fx]').forEach(kit=>{
  const fx=Math.max(0,Math.min(100,+kit.dataset.fx)),t=+kit.dataset.t||0,u=0.06+t*0.80;
  const lx=bl.x+(tl.x-bl.x)*u,ly=bl.y+(tl.y-bl.y)*u,rx=br.x+(tr.x-br.x)*u,ry=br.y+(tr.y-br.y)*u;
  const px=lx+(rx-lx)*(fx/100),py=ly+(ry-ly)*(fx/100);
  kit.style.left=((px-pr.left)/pr.width*100).toFixed(3)+'%';
  kit.style.bottom=((pr.bottom-py)/pr.height*100).toFixed(3)+'%';
 });}
function paintPitch(){const bed=document.querySelector('.pitch-bed');if(!bed)return;const w=bed.offsetWidth,h=bed.offsetHeight;if(h<2)return;
 const svg=pitchSVG(w,h),old=bed.querySelector('svg.lines');if(old)old.outerHTML=svg;else bed.insertAdjacentHTML('beforeend',svg);
 layoutKits();}

function xiPitchHTML(sl,st,kit){kit=kit||KITFB;
 return `<div class="pitchwrap fifa-pitch"><div class="pitch"><div class="pitch-bed"><i class="pref tl"></i><i class="pref tr"></i><i class="pref bl"></i><i class="pref br"></i>${pitchLines()}</div>
 <div class="xi-title"><h1>Escalação titular</h1><div class="xi-form">${esc(XI.f)}</div></div>
 ${sl.map((s,i)=>{const p=st[i],pos=s[0],gk=pos==='GOL',f=p?zFit(p,pos):1,xy=kitPos(s[1],s[2],sl),num=p&&p.number!=null?p.number:'—';
  const arr=p&&p.evo&&p.evo.dir>0?'<span class="earr" title="Evoluiu">▲</span>':'';
  const cap=+XI.tk.cap===p?.id?' <i class="cap">C</i>':'';
  const ovr=kitOvr(p);
  return `<div class="kit ${XI.sel===i?'sel':''} ${p&&f<.97?'off':''}" style="left:${xy.left}%;bottom:${xy.bottom}%;--kit-s:${xy.scale.toFixed(3)}" data-fx="${s[1]}" data-t="${xy.t}" onclick="zSlot(${i})"><div class="kit-tag"><div class="shirt-wrap">${shirtSVG(num,kit,gk)}</div><div class="kit-top"><span class="kit-top-l">${kpos(pos)}${arr}</span>${ovr}</div><span class="knm">${p?`<span class="knm-t" data-full="${esc(surname(p.name))}" data-short="${esc(shortSurname(p.name))}">${esc(surname(p.name))}</span>`:'—'}${cap}</span></div></div>`;}).join('')}
 </div>
 <div class="sub" style="text-align:center;margin:8px 4px">${XI.sel!=null?'<b style="color:#E5E7EB">Escolha no banco (ou outro titular) quem entra na vaga de '+sl[XI.sel][0]+'.</b>':'Toque num titular para trocar. A vaga de volante aceita VOL e MC.'}</div></div>`;}

async function zEscalacao(){if(!await need('escalacao'))return;if(!OV.me.club_id){app.innerHTML=noClub();return}
 const [l,s]=await Promise.all([get(R()+'/lineup'),get(R()+'/zc/signings')]);const signed=new Set(s.in.map(x=>x.player_id));
 XI={l,f:l.formation,ids:l.placed.map(x=>x.id),signed,need:s.meta.need,tac:{...l.tactics},tk:{...l.takers},sel:null,q:'',pos:'',by:new Map(l.squad.map(p=>[p.id,p]))};drawXI();
 // Robson 05/12: atualiza sozinho quando a sala muda (jogo, evolução, transferência) sem perder a escalação que está sendo montada
 clearInterval(window._xiT);let ver=null;window._xiT=setInterval(async()=>{if(location.hash!=='#/escalacao')return clearInterval(window._xiT);try{const rm=await get(R());if(ver==null){ver=rm.version;return;}if(rm.version===ver)return;ver=rm.version;
  const n=await get(R()+'/lineup');if(!XI||!XI.ids.every(id=>n.squad.some(p=>p.id===id)))return zEscalacao();XI.l.squad=n.squad;XI.by=new Map(n.squad.map(p=>[p.id,p]));drawXI();}catch(e){}},6000);}
function zTk(){const ids=new Set(XI.ids);const st=XI.ids.map(id=>XI.by.get(id)).filter(Boolean);for(const k of ['fk','ck','pk','cap'])if(!ids.has(+XI.tk[k])){const s=k==='cap'?[...st].sort((a,b)=>b.age*1.5+b.overall-(a.age*1.5+a.overall)):[...st].filter(p=>p.primary_position!=='GOL').sort((a,b)=>b.overall-a.overall);XI.tk[k]=s[0]?.id;}}
function drawXI(){const {l,signed,need}=XI;zTk();const sl=l.slots[XI.f];const st=XI.ids.map(id=>XI.by.get(id));const stS=new Set(XI.ids);
 const n=st.filter(p=>p&&signed.has(p.id)).length;const ovr=Math.round(st.reduce((a,p)=>a+(p?.overall||0),0)/11);
 // Robson 05/12: over por setor = média do over ATUAL dos titulares de cada setor (evolução, transferência e troca de titular entram sozinhos)
 const so={GK:[],DEF:[],MID:[],ATT:[]};sl.forEach((s,i)=>{const p=st[i];if(p&&so[SECP[s[0]]])so[SECP[s[0]]].push(+p.overall||0);});
 const sov=k=>{const a=k==='ALL'?[].concat(so.GK,so.DEF,so.MID,so.ATT):so[k];return a&&a.length?(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1).replace('.',','):'–';};
 const sf={DEF:[],MID:[],ATT:[]};sl.forEach((s,i)=>{const p=st[i];if(p&&sf[SECP[s[0]]])sf[SECP[s[0]]].push(zFit(p,s[0]));});
 const ind=k=>{const a=sf[k],v=a.length?a.reduce((x,y)=>x+y,0)/a.length:1;const ok=a.every(f=>f>=.97);return `<div class="xind ${ok?'ok':'no'}"><span>${{DEF:'Defesa',MID:'Meio',ATT:'Ataque'}[k]}</span><b>${ok?'✓ Na posição':'⚠ Fora de posição −'+Math.round((1-v)*100)+'%'}</b></div>`;};
 const bench=l.squad.filter(p=>!stS.has(p.id)).filter(p=>(!XI.q||p.name.toLowerCase().includes(XI.q.toLowerCase()))&&(!XI.pos||p.primary_position===XI.pos||(p.positions||[]).includes(XI.pos)));
 if(XI.sel!=null&&sl[XI.sel]){const sp=sl[XI.sel][0],ok=q=>q===sp||(sp==='VOL'&&q==='MC');const rk=p=>ok(p.primary_position)?0:(p.positions||[]).some(ok)?1:2;bench.sort((a,b)=>rk(a)-rk(b)||b.overall-a.overall);}
 const C=l.tac_catalog,T=XI.tac;const nS=l.squad.filter(p=>p.shielded).length;
 const cards=(k,title)=>`<div class="tgrp"><div class="tgt">${title}</div><div class="tcards">${Object.entries(C[k]).map(([v,[nm,ds]])=>`<div class="tcard ${T[k]===v?'on':''}" onclick="zTac('${k}','${v}')"><b>${nm}</b><span>${ds}</span></div>`).join('')}</div></div>`;
 const opt=k=>`<select onchange="zTkSet('${k}',this.value)">${st.filter(Boolean).map(p=>`<option value="${p.id}" ${+XI.tk[k]===p.id?'selected':''}>${esc(p.name)} (${p.primary_position})</option>`).join('')}</select>`;
 const prow=(p,btn)=>`<div class="pl esc-pl">${psq(p)}<div class="i"><b>${esc(p.name)}</b><span>${[p.primary_position,...(p.positions||[]).filter(x=>x!==p.primary_position)].join(' · ')} · ${p.age} anos</span></div><span class="ovr ovr-esc o${p.overall>=85?1:p.overall>=78?2:p.overall>=70?3:4}">${p.overall}${pt(p)}</span>${btn}</div>`;
 const cr=myClub();
 app.innerHTML=`<div class="hero xhero"><div class="xtop">${badge(cr.name)}<div style="flex:1;min-width:0"><div class="kick">Escalação</div><h1 style="margin:0">${esc(cr.name)}</h1><div class="sub" style="margin:2px 0 0">${l.custom?'Escalação personalizada':'Auto-escalação'} · OVR ${ovr}</div></div><div class="xovr"><small>OVR</small>${ovr}</div></div>
  <div class="xinds">${ind('DEF')}${ind('MID')}${ind('ATT')}</div>
  <div class="sub" id="xovs" style="margin:6px 0"><b>Over por setor:</b> Goleiro ${sov('GK')} · Defesa ${sov('DEF')} · Meio ${sov('MID')} · Ataque ${sov('ATT')} · <b>Geral ${sov('ALL')}</b></div>
  <p style="margin:8px 0">Meta do onze: <b class="${n>=need?'ok':'no'}">${n}/${need} contratados no XI</b></p>
  <label class="sub" style="display:block;margin:0 0 4px">Formação</label><div class="xactions"><select id="xf" onchange="zForm(this.value)">${l.formations.map(f=>`<option ${f===XI.f?'selected':''}>${f}</option>`).join('')}</select><button class="btn" onclick="zXI(0)">Salvar escalação e táticas</button><button class="btn sec" onclick="zXI(1)">Escalação automática</button><a class="btn sec" href="#/escalacao/numeros">Mudar número</a></div></div>
 ${xiPitchHTML(sl,st,kitOf(l))}
 <div class="card"><h2 style="margin-top:0">Banco de reservas <span class="sub">(${l.squad.length-11})</span></h2><div style="display:flex;gap:6px;margin-bottom:8px"><input id="bq" placeholder="Buscar no banco" value="${esc(XI.q)}" oninput="zQ(this.value)" style="flex:1;min-width:0"><select onchange="zPos(this.value)"><option value="">Todas as posições</option>${Object.keys(SECP).map(k=>`<option ${XI.pos===k?'selected':''}>${k}</option>`).join('')}</select></div>
  <div id="bench" style="margin:0 -12px">${bench.map(p=>`<div onclick="zBenchPick(${p.id})" class="${XI.sel!=null?'pickable':''}">${prow(p,`<span class="sub" style="margin:0 0 0 6px">${signed.has(p.id)?'🆕':''}${p.shielded?'🛡️':''}${p.listed?'🤝':''}</span>`)}</div>`).join('')||'<div class="sub" style="padding:8px 12px">Ninguém no banco com esse filtro.</div>'}</div></div>
 <div class="card"><h2 style="margin-top:0">Táticas de jogo</h2><div class="sub">Mentalidade e três setores. Vale na simulação de cada partida.</div>
  ${cards('m','Mentalidade')}${cards('d','Defesa')}${cards('mi','Meio')}${cards('a','Ataque')}
  <div class="tplan">Seu plano: <b>${['m','d','mi','a'].map(k=>C[k][T[k]][0]).join(' · ')}</b></div></div>
 <div class="card"><h2 style="margin-top:0">Cobradores e capitão</h2><div class="sub">Só titulares. Se o escolhido sair do onze, passa para outro automaticamente.</div><div class="tkg"><label>🎯 Batedor de falta${opt('fk')}</label><label>🚩 Escanteio${opt('ck')}</label><label>⚽ Pênalti${opt('pk')}</label><label>©️ Capitão${opt('cap')}</label></div></div>
 <details class="card" open><summary><h2 style="display:inline">🛡️ Blindagem <span class="sub">${nS}/3</span></h2></summary><div class="sub">Quem estiver blindado não recebe proposta. As ofertas abertas são canceladas e o dinheiro volta.</div><div style="margin:0 -12px">${l.squad.filter(p=>!p.virtual&&p.id>0).map(p=>prow(p,`<button class="btn ${p.shielded?'':'sec'} xb" onclick="zShield(${p.id},${!p.shielded})">${p.shielded?'Desblindar':'Blindar'}</button>`)).join('')}</div></details>
 <details class="card"><summary><h2 style="display:inline">🤝 Negociáveis <span class="sub">${l.squad.filter(p=>p.listed).length}</span></h2></summary><div class="sub">Negociável aparece com selo no Mercado e no filtro "Negociáveis", para os outros clubes acharem. Não pode estar blindado ao mesmo tempo.</div><div style="margin:0 -12px">${l.squad.filter(p=>!p.virtual&&p.id>0).map(p=>prow(p,`<button class="btn ${p.listed?'':'sec'} xb" onclick="zNeg(${p.id},${!p.listed})">${p.listed?'✓ Negociável':'Negociável'}</button>`)).join('')}</div></details>
 <details class="card"><summary><h2 style="display:inline">Dispensar jogadores</h2></summary><div style="margin:0 -12px">${l.squad.filter(p=>!p.virtual&&p.id>0).map(p=>prow(p,`<button class="btn ghost xb" onclick="dispensar(${p.id},'${esc(p.name).replace(/'/g,'&#39;')}',${+p.market_value||0})">Dispensar</button>`)).join('')}</div></details>`;fitKitNames();paintPitch();}
if(!window._xiResize){window._xiResize=1;let _rt;addEventListener('resize',()=>{if(!document.querySelector('.fifa-pitch')||typeof drawXI!=='function'||!window.XI||!XI.l)return;clearTimeout(_rt);_rt=setTimeout(drawXI,120);});}
window.zPos=v=>{XI.pos=v;drawXI();};window.zQ=v=>{XI.q=v;zBench();};window.zTkSet=(k,v)=>{XI.tk[k]=+v;};
window.zBench=()=>{const el=document.getElementById('bq');const pos=el.selectionStart;drawXI();const e2=document.getElementById('bq');e2.focus();try{e2.setSelectionRange(pos,pos)}catch(e){}};
window.zForm=f=>{XI.ids=zAssign(XI.ids,f);XI.f=f;XI.sel=null;drawXI();};
window.zSlot=i=>{if(XI.sel==null){XI.sel=i;}else if(XI.sel===i){XI.sel=null;}else{const a=XI.ids;[a[XI.sel],a[i]]=[a[i],a[XI.sel]];XI.sel=null;}XI.l.custom=true;drawXI();};
window.zBenchPick=id=>{if(XI.sel==null)return;XI.ids[XI.sel]=id;XI.sel=null;XI.l.custom=true;drawXI();};
window.zTac=(k,v)=>{XI.tac[k]=v;drawXI();};
window.zXI=async auto=>{try{await post(R()+'/lineup',{formation:XI.f,starters:XI.ids,slotted:true,auto:!!auto,tactics:XI.tac,takers:XI.tk});window.toast?toast('Escalação e táticas salvas'):alert('Escalação e táticas salvas');zEscalacao();}catch(e){alert(e.message)}};
window.zShield=async(id,on)=>{try{const r=await post(R()+'/market/shield/'+id,{on});if(r.cancelled)alert(r.cancelled+' proposta(s) por ele foram canceladas e o dinheiro voltou aos compradores.');zEscalacao();}catch(e){alert(e.message)}};
window.zNeg=async(id,on)=>{try{await post(R()+'/market/list/'+id,{on});zEscalacao();}catch(e){alert(e.message)}};

// ---------- EMPRÉSTIMOS ----------
async function emprestimos(){if(!await need('emprestimos'))return;let L=[],o={sent:[],received:[]};let A=[];try{[L,o,A]=await Promise.all([get(R()+'/zc/loanable'),get(R()+'/market/offers'),get(R()+'/zc/loans')])}catch(e){}
 const lo=[...o.sent,...o.received].filter(x=>x.loan);
 app.innerHTML=`<div class="hero"><div class="kick">Empréstimos</div><h1>Reservas disponíveis</h1><p>Jogadores fora do XI dos clubes sem técnico. Clique para propor um empréstimo por N rodadas; ao fim do prazo o jogador volta automaticamente.</p></div>
 <h2>Empréstimos ativos (${A.length})</h2>${A.length?`<div class="card" style="padding:0">${A.map(x=>`<div class="pl">${psq(x)}<div class="i"><b>${esc(x.player)}</b><span>${badge(x.from)} ${esc(x.from)} → ${badge(x.to)} ${esc(x.to)}</span></div><b style="color:#E5E7EB;text-align:right">${x.remaining==null?'—':x.remaining+' rod.'}<div class="sub" style="margin:0;font-size:11px">restantes</div></b></div>`).join('')}</div>`:empty('Nenhum empréstimo ativo','Ao propor, marque “Empréstimo” e informe por quantas rodadas. O jogador volta sozinho ao clube de origem.')}
 ${lo.length?`<h2>Propostas de empréstimo</h2><div class="card" style="padding:0">${lo.map(x=>`<div class="pl"><div class="i"><b>${esc(x.player)}</b><span>${esc(x.seller)} → ${esc(x.buyer)} · ${x.status}</span></div><b>${mi(x.fee)}</b></div>`).join('')}</div>`:''}
 <input placeholder="Filtrar por nome, posição ou clube" oninput="zLf(this.value)" style="width:100%;margin:10px 0"><div id="lres"></div>`;window._LL=L;zLf('');}
window.zLf=t=>{t=t.toLowerCase();const L=(window._LL||[]).filter(p=>!t||(p.name+' '+p.pos+' '+p.club).toLowerCase().includes(t)).slice(0,60);
 document.getElementById('lres').innerHTML=L.length?`<div class="card" style="padding:0">${L.map(p=>`<div class="pl" onclick="negociar(${p.id})">${psq(p)}<div class="i"><b>${esc(p.name)}</b><span>${esc(p.club)} · ${p.age} anos</span></div><span class="ovr">${p.overall}${pt(p)}</span></div>`).join('')}</div>`:empty('Nenhum jogador disponível');};

// ---------- ESTATÍSTICAS ----------
let EST={stage:'',club:''};
const EST_TYPES=[['goals','Artilharia'],['assists','Garçons'],['rating','Nota média'],['ga','G/A (Gols e assistências)'],['cs','Jogos sem sofrer gols'],['gc','Gols sofridos']];
function curEstType(){const t=sessionStorage.zEstType||'goals';return EST_TYPES.some(x=>x[0]===t)?t:'goals';}
function curEstComp(){const L=compsList();const all={key:'all',id:'all',name:'Todas as competições'};const stored=sessionStorage.zEstSel||sessionStorage.zSel||'';if(stored==='all')return all;let i=L.findIndex(x=>x.key===stored);if(i<0){const lk=myClub()?.league_key;i=Math.max(0,L.findIndex(x=>x.kind==='league'&&x.league_key===lk));}sessionStorage.zEstSel=L[i].key;return L[i];}
function estCompSelect(){const L=compsList();const cp=curEstComp();const opts=[{key:'all',name:'Todas as competições'},...L];return `<select class="est-comp" style="width:100%" onchange="ESTCOMP(this.value)" aria-label="Competição">${opts.map(x=>`<option value="${x.key}" ${cp.key===x.key?'selected':''}>${esc(x.name)}</option>`).join('')}</select>`;}
function estTypeSelect(){const t=curEstType();return `<select class="est-comp" style="width:100%" onchange="ESTTYPE(this.value)" aria-label="Estatística">${EST_TYPES.map(([k,n])=>`<option value="${k}" ${t===k?'selected':''}>${esc(n)}</option>`).join('')}</select>`;}
window.ESTCOMP=k=>{sessionStorage.zEstSel=k;if(k!=='all')sessionStorage.zSel=k;else EST.stage='';estatisticas();};
window.ESTTYPE=k=>{sessionStorage.zEstType=k;estatisticas();};
let EST_RIGHT=null,row=null;
const estNorm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[ıİ]/g,'i').replace(/ø/g,'o').replace(/[đð]/g,'d').replace(/ł/g,'l').replace(/ß/g,'ss').replace(/æ/g,'ae').replace(/œ/g,'oe').trim();
function estFull(s,typ){const k={goals:'goals',assists:'assists',rating:'ratings',ga:'ga',cs:'cleansheets',gc:'conceded'}[typ]||'goals';const A=s.all||{};if(A[k])return A[k];return ({goals:s.goals,assists:s.assists,rating:s.ratings,ga:s.ga,cs:s.cleansheets,gc:s.conceded})[k]||[];}
// Filtro de posição (Robson 08/12): usa a posição principal do jogador (p.pos, do cadastro), não a posição jogada na partida.
const EST_POS_GROUPS=[['g:GK','Goleiros'],['g:DEF','Defensores'],['g:MID','Meio-campistas'],['g:ATT','Atacantes']];
const EST_POS_LIST=['GOL','ZAG','LD','LE','ADD','ADE','VOL','MC','MEI','MD','ME','PD','PE','SA','ATA'];
const EST_POS_ALIAS={GK:'GOL',CB:'ZAG',RB:'LD',LB:'LE',RWB:'ADD',LWB:'ADE',CDM:'VOL',CM:'MC',CAM:'MEI',RM:'MD',LM:'ME',RW:'PD',LW:'PE',CF:'SA',ST:'ATA'};
function estPosNorm(p){p=String(p||'').toUpperCase();return EST_POS_ALIAS[p]||p;}
function estGkType(t){t=t||curEstType();return t==='cs'||t==='gc';}
function estPosSel(){if(estGkType())return 'GOL';const v=sessionStorage.zEstPos||'';return (EST_POS_GROUPS.some(g=>g[0]===v)||EST_POS_LIST.includes(v))?v:'';}
function estPosOk(pos,sel){if(!sel)return true;const p=estPosNorm(pos);if(sel.startsWith('g:')){const sec=SECP[p];return sel==='g:GK'?p==='GOL':sec===sel.slice(2);}return p===sel;}
function estPosSelect(){const lock=estGkType();const sel=estPosSel();
 const o=(v,n)=>`<option value="${v}" ${sel===v?'selected':''}>${esc(n)}</option>`;
 return `<select class="est-pos" onchange="ESTPOS(this.value)" aria-label="Posição"${lock?' disabled title="Nos tipos de goleiro o filtro fica em GOL"':''}>${o('','Todas as posições')}<optgroup label="Grupos">${EST_POS_GROUPS.map(([v,n])=>o(v,n)).join('')}</optgroup><optgroup label="Posições">${EST_POS_LIST.map(p=>o(p,p)).join('')}</optgroup></select>`;}
function estRerender(){const b=document.getElementById('estBody');if(b&&EST_S){const t=curEstType();const top=({goals:EST_S.goals,assists:EST_S.assists,rating:EST_S.ratings,ga:EST_S.ga,cs:EST_S.cleansheets,gc:EST_S.conceded})[t]||[];b.innerHTML=estBodyHtml(estFull(EST_S,t),top.length);}}
window.ESTPOS=v=>{sessionStorage.zEstPos=v;estRerender();};
function estBodyHtml(L,topN){const q=estNorm(sessionStorage.zEstQ||'');const ps=estPosSel();let idx=L.map((p,i)=>[p,i]);
 if(ps)idx=idx.filter(([p])=>estPosOk(p.pos,ps));
 idx=q?idx.filter(([p])=>estNorm(p.name).includes(q)):(ps?idx:idx.slice(0,topN??L.length));
 if(!L.length)return empty('Sem dados');
 if(!idx.length)return empty('Nenhum jogador encontrado');
 return `<div class="card" style="padding:0">${idx.map(([p,i])=>EST_RIGHT&&row?row(p,i,EST_RIGHT(p)):'').join('')}</div>`;}
let EST_T=null;
window.ESTQ=v=>{sessionStorage.zEstQ=v;const x=document.querySelector('.est-qx');if(x)x.hidden=!v;clearTimeout(EST_T);EST_T=setTimeout(()=>{const b=document.getElementById('estBody');if(b&&EST_S){const t=curEstType();const top=({goals:EST_S.goals,assists:EST_S.assists,rating:EST_S.ratings,ga:EST_S.ga,cs:EST_S.cleansheets,gc:EST_S.conceded})[t]||[];b.innerHTML=estBodyHtml(estFull(EST_S,t),top.length);}},220);};
window.ESTQCLR=()=>{sessionStorage.zEstQ='';const i=document.getElementById('estq');if(i){i.value='';i.focus();}ESTQ('');};
let EST_S=null;
async function estatisticas(){if(!await need('estatisticas'))return;const cp=curEstComp();const isAll=cp.key==='all';const typ=curEstType();if(!isAll&&!cp.id){app.innerHTML=`<div class="hero"><div class="kick">Estatísticas</div><h1>Estatísticas</h1></div>${estCompSelect()}${estTypeSelect()}`+empty('Temporada não iniciada');return}
 if(isAll)EST.stage='';
 const s=EST_S=await get(`${R()}/zc/stats?stage=${isAll?'':EST.stage}&club=${EST.club}&comp=${isAll?'all':cp.id}&all=1`);
 row=(p,i,right)=>`<div class="pl"><b style="width:28px;flex:0 0 auto">${i+1}</b>${psq(p)}<div class="i"><b>${esc(p.name)}</b><span>${esc(p.club)} · ${p.gk_apps||p.apps} jogos</span></div>${right}</div>`;
 const tb=(t,L,right)=>{EST_RIGHT=right;return `<h2>${t}</h2><div id="estBody">${estBodyHtml(estFull(s,typ),L.length)}</div>`};
 const titles={goals:'Artilharia',assists:'Garçons',rating:`Nota média <span class="sub">(mín. ${s.min_apps||1} jogo${(s.min_apps||1)>1?'s':''})</span>`,ga:'G/A (Gols e assistências)',cs:'Jogos sem sofrer gols',gc:'Gols sofridos'};
 const lists={goals:s.goals||[],assists:s.assists||[],rating:s.ratings||[],ga:s.ga||[],cs:s.cleansheets||[],gc:s.conceded||[]};
 const L=lists[typ]||[];
 let body='';
 if(typ==='ga')body=tb(titles.ga,L,p=>`<div class="est-ga"><span>G ${p.goals}</span><span>A ${p.assists}</span><b>${p.ga}</b></div>`);
 else if(typ==='cs')body=tb(titles.cs,L,p=>`<b style="font-size:18px">${p.clean}</b><span class="sub" style="margin:0;font-size:11px">sem gol</span>`);
 else if(typ==='gc')body=tb(titles.gc,L,p=>`<b style="font-size:18px">${p.conceded}</b><span class="sub" style="margin:0;font-size:11px">em ${p.gk_apps} jogo${p.gk_apps>1?'s':''}</span>`);
 else if(typ==='rating')body=tb(titles.rating,L,p=>`<b style="font-size:18px">${p.rating}</b><span class="sub" style="margin:0;font-size:11px">${window.mediaRot?mediaRot(p.rating):'nota'}</span>`);
 else if(typ==='assists')body=tb(titles.assists,L,p=>`<b style="font-size:18px">${p.assists}</b><span class="sub" style="margin:0;font-size:11px">assist.</span>`);
 else body=tb(titles.goals,L,p=>`<b style="font-size:18px">${p.goals}</b><span class="sub" style="margin:0;font-size:11px">gols</span>`);
 const phase=isAll?'':`<select onchange="EST_(this.value,null)"><option value="">Todas as fases</option><option value="league" ${EST.stage==='league'?'selected':''}>Fase de liga</option><option value="ko" ${EST.stage==='ko'?'selected':''}>Mata-mata</option></select>`;
 app.innerHTML=`<div class="hero"><div class="kick">Estatísticas</div><h1>${s.matches} jogos disputados</h1>${estCompSelect()}${estTypeSelect()}<div class="est-filters">${phase}<select onchange="EST_(null,this.value)"><option value="">Todos os clubes</option>${(s.clubs||OV.clubs).map(c=>`<option value="${c.id}" ${+EST.club===c.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select>${estPosSelect()}<div class="est-q"><input id="estq" type="text" autocomplete="off" placeholder="Buscar jogador…" aria-label="Buscar jogador" value="${esc(sessionStorage.zEstQ||'')}" oninput="ESTQ(this.value)"><button type="button" class="est-qx" onclick="ESTQCLR()" aria-label="Limpar busca" ${sessionStorage.zEstQ?'':'hidden'}>✕</button></div></div></div>
 ${body}`;}
window.EST_=(st,c)=>{if(st!==null)EST.stage=st;if(c!==null)EST.club=c;estatisticas();};


// ---------- ELENCO (estatísticas de cada jogador do elenco) ----------
let EL=null,ELD=null;
const EL_COLS=[['pos','Pos',0],['name','Jogador',0],['overall','Over',1],['potential','Pot.',1],['apps','J',1],['goals','G',1],['assists','A',1],['ga','G+A',1],['cs','SSG',1],['rating','Nota',1]];
const elClub=()=>{const v=+sessionStorage.zElClub;if(v&&OV.clubs.some(c=>c.id===v))return v;return OV.me?.club_id||OV.clubs.slice().sort((a,b)=>a.name.localeCompare(b.name))[0]?.id;};
const elComp=()=>{const v=sessionStorage.zElComp||'all';return v==='all'||ELD?.comps.some(c=>String(c.id)===v)?v:'all';};
const elSort=()=>{let k=sessionStorage.zElSort||'apps',d=+(sessionStorage.zElDir||-1);if(!EL_COLS.some(c=>c[0]===k))k='apps';return [k,d<0?-1:1];};
const elNum=n=>n==null?'—':n;
const elRow=(p,comp)=>{const x=(ELD.stats[comp]||{})[p.id]||{};return {...p,apps:x.apps||0,goals:x.goals||0,assists:x.assists||0,ga:(x.goals||0)+(x.assists||0),cs:x.cs||0,rating:x.rating==null?null:+x.rating};};
const elOvr=o=>`<span class="ovr ${oc(o)}">${o??'—'}</span>`;
function elDetail(p){const rows=[['all','Temporada (todas)'],...ELD.comps.map(c=>[String(c.id),c.name])].map(([k,n])=>{const r=elRow(p,k);return `<tr><td>${esc(n)}</td><td>${r.apps}</td><td>${r.goals}</td><td>${r.assists}</td><td>${r.ga}</td><td>${r.cs}</td><td>${r.rating==null?'—':r.rating.toFixed(2)}</td></tr>`}).join('');
 return `<div class="el-det"><div class="el-dh">${psq(p)}<b>${esc(p.name)}</b><span class="sub">Over</span>${elOvr(p.overall)}<span class="sub">Pot.</span>${elOvr(p.potential)}${p.age!=null?`<span class="sub">${p.age} anos</span>`:''}</div><div class="el-tw"><table class="el-t2"><thead><tr><th>Competição</th><th>J</th><th>G</th><th>A</th><th>G+A</th><th>SSG</th><th>Nota</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;}
function elTable(){const comp=elComp(),[sk,sd]=elSort();let L=ELD.squad.map(p=>elRow(p,comp));
 L.sort((a,b)=>{let x=a[sk],y=b[sk];if(sk==='name'||sk==='pos'){const c=String(x||'').localeCompare(String(y||''),'pt');return c*sd||b.overall-a.overall;}
  if(x==null&&y==null)return b.overall-a.overall;if(x==null)return 1;if(y==null)return -1;return (x-y)*sd||b.apps-a.apps||b.overall-a.overall;});
 const th=EL_COLS.map(([k,n,num])=>`<th class="${num?'n':''}${k==='name'?' nm':''}${sk===k?' on':''}" onclick="ELSORT('${k}')">${n}${sk===k?(sd<0?' ▼':' ▲'):''}</th>`).join('');
 const sum=k=>L.reduce((t,p)=>t+(p[k]||0),0);
 const body=L.map(p=>`<tr class="el-r${+sessionStorage.zElSel===p.id?' sel':''}" onclick="ELSEL(${p.id})"><td>${psq(p)}</td><td class="nm">${esc(p.name)}</td><td class="n">${elOvr(p.overall)}</td><td class="n">${elNum(p.potential)}</td><td class="n">${p.apps}</td><td class="n">${p.goals}</td><td class="n">${p.assists}</td><td class="n">${p.ga}</td><td class="n">${p.cs}</td><td class="n">${p.rating==null?'—':p.rating.toFixed(2)}</td></tr>${+sessionStorage.zElSel===p.id?`<tr class="el-dr"><td colspan="${EL_COLS.length}">${elDetail(p)}</td></tr>`:''}`).join('');
 return `<div class="el-tw card" style="padding:0"><table class="el-t"><thead><tr>${th}</tr></thead><tbody>${body}</tbody><tfoot><tr><td></td><td class="nm">Total do elenco</td><td colspan="3"></td><td class="n">${sum('goals')}</td><td class="n">${sum('assists')}</td><td class="n">${sum('ga')}</td><td></td><td></td></tr></tfoot></table></div>`;}
function elRender(){const el=document.getElementById('elBody');if(el)el.innerHTML=ELD.squad.length?elTable():empty('Elenco vazio','Este clube não tem jogadores no momento.');}
window.ELSORT=k=>{const [sk,sd]=elSort();if(sk===k)sessionStorage.zElDir=-sd;else{sessionStorage.zElSort=k;sessionStorage.zElDir=(k==='name'||k==='pos')?1:-1;}elRender();};
window.ELSEL=id=>{sessionStorage.zElSel=+sessionStorage.zElSel===id?'':id;elRender();};
window.ELCOMP=v=>{sessionStorage.zElComp=v;elRender();const h=document.getElementById('elHint');if(h)h.innerHTML=elHint();};
window.ELCLUB=v=>{sessionStorage.zElClub=v;sessionStorage.zElSel='';sessionStorage.zElComp='all';elLoad();};
const elHint=()=>{const c=ELD.comps.find(x=>String(x.id)===elComp());return c?`${esc(c.name)} · o clube jogou ${c.mp} partida${c.mp===1?'':'s'}`:'Temporada: todas as competições somadas';};
async function elLoad(){const club=elClub();if(!club){app.innerHTML=noClub();return}
 try{ELD=await get(`${R()}/zc/elenco?club=${club}`);}catch(e){app.innerHTML=empty('Erro ao carregar o elenco',esc(e.message));return}
 const copts=`<option value="all" ${elComp()==='all'?'selected':''}>Temporada (todas as competições)</option>`+ELD.comps.map(c=>`<option value="${c.id}" ${String(c.id)===elComp()?'selected':''}>${esc(c.name)}</option>`).join('');
 const clubs=OV.clubs.slice().sort((a,b)=>a.name.localeCompare(b.name));
 app.innerHTML=`<div class="hero"><div class="kick">Elenco</div><h1>${esc(ELD.club)}</h1><p class="sub" id="elHint" style="margin:2px 0 8px">${elHint()}</p>
 <div class="est-filters"><select class="est-comp" style="margin:0;flex:1 1 220px" onchange="ELCOMP(this.value)" aria-label="Competição">${copts}</select><select class="est-comp" style="margin:0;flex:1 1 220px" onchange="ELCLUB(this.value)" aria-label="Clube">${clubs.map(c=>`<option value="${c.id}" ${c.id===club?'selected':''}>${esc(c.name)}${c.id===OV.me?.club_id?' (seu clube)':''}</option>`).join('')}</select></div>
 <p class="sub" style="font-size:12px;margin:8px 0 0">Toque no nome da coluna para ordenar e em um jogador para ver as competições. J = jogos, G = gols, A = assistências, G+A = participações em gols, SSG = jogos sem sofrer gols (o time não levou gol enquanto ele estava em campo).</p></div><div id="elBody"></div>`;
 elRender();}
async function elenco(){if(!await need('elenco'))return;if(!OV.me.club_id&&!OV.admin){app.innerHTML=noClub();return}return elLoad();}

// ---------- LEILÃO ----------
async function leilao(){if(!await need('leilao'))return;const a=await get(R()+'/zc/auction');
 const sur=a.lots.filter(l=>l.status==='open'&&l.surpresa),op=a.lots.filter(l=>l.status==='open'&&!l.surpresa),done=a.lots.filter(l=>l.status!=='open');const leading=op.find(l=>l.leader_mine)||sur.find(l=>l.leader_mine);const midCd=op.some(l=>l.closes_at);const when=t=>{try{return new Date(t).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}catch(e){return ''}};
 const title=sur.length&&!a.open?'🔨 Leilão surpresa':a.open?esc(a.cal?.label||'Leilão')+' aberto':a.locked?'🔒 '+esc(a.cal?.label||'Leilão')+' bloqueado':'Leilão fechado';
 const closeAt=(op.find(l=>l.closes_at)||{}).closes_at||a.cal?.auction_until;const openAt=(op.find(l=>l.opens_at)||{}).opens_at;
 app.innerHTML=`<div class="hero"><div class="kick">Leilão</div><h1>${title}</h1>${a.locked?'<p class="no"><b>Leilão bloqueado: todos podem ver os jogadores, mas ninguém dá lance até a hora de abrir.</b></p>':''}<p>Leilão das lendas: todo mundo vê o maior lance, quem deu e o histórico. Um novo lance precisa <b>superar o maior lance atual</b>. Cada clube leva <b>no máximo 1 lenda</b>: enquanto você tiver o maior lance por um jogador, não dá pra dar lance em outro. O valor do seu lance líder fica reservado e volta se alguém superar. <b>O lance não pode ser removido</b>: vale até alguém superar.${openAt?` Abre às <b>${when(openAt)}</b> e `:''}fecha às <b>${closeAt?when(closeAt):'19:30'}</b> (horário de Brasília); lance nos últimos 60 s prorroga aquele lote por 60 s. Não há valor máximo de lance. Todos os clubes podem participar, mas quem lidera um lote não pode lançar em outro. Ninguém pode dar lance acima do que tem disponível.</p>${a.excluded?'<p class="no"><b>Seu clube está entre os 5 maiores overs e não pode dar lance neste leilão.</b></p>':''}${calBox(a.cal)}${a.admin?'<a class="btn sec" href="#/central">Gerenciar na Central</a>':''}</div>
 ${surBox(a,sur,when,leading)}${sur.length&&!op.length?'':`<h2>Jogadores do leilão (${op.length})</h2>`}${op.length?op.map(l=>{const nx=l.top?l.top.amount+1e5:l.min_bid;return `<div class="card" style="margin-bottom:8px"><div class="pl" style="padding:0;border:0" onclick="negociar(${l.player_id})">${psq(l)}<div class="i"><b>${esc(l.name)}</b>${l.is_legend?' <span class="ok">Lenda</span>':''}<span>${esc(l.pos||'')} · ${l.age||''} anos · ${esc(l.from||'Lendas')} · mín. ${mi(l.min_bid)}</span></div><span class="ovr">${l.overall||''}${pt(l)}</span></div>
 <p style="margin:8px 0 4px">${l.top?`Maior lance: <b>${mi(l.top.amount)}</b> · ${badge(l.top.club)} <b>${esc(l.top.club)}</b>${l.leader_mine?' <span class="ok">(você)</span>':''}`:'<span class="sub">Sem lances ainda</span>'}${!l.started&&l.opens_at?` · <span class="sub">abre ${when(l.opens_at)}</span>`:l.closes_at?` · <span class="sub">fecha em <b data-cd="${l.closes_at}">${surLeft(l.closes_at)}</b></span>`:''}</p>
 ${l.mine&&a.open?`<p style="margin:2px 0"><span class="sub">Seu lance: <b>${mi(l.mine)}</b></span></p>`:''}
 ${l.history?.length>1?`<details><summary class="sub">Histórico (${l.bids} lance${l.bids>1?'s':''})</summary>${l.history.map(h=>`<div class="sub">${mi(h.amount)} · ${esc(h.club)} · ${when(h.at)}</div>`).join('')}</details>`:''}
 <div style="display:flex;gap:6px;margin-top:8px;align-items:center"><input type="text" inputmode="decimal" autocomplete="off" id="b${l.id}" placeholder="Mín. ${(nx/1e6).toFixed(1)} mi" style="flex:1"><button class="btn" onclick="zBid(${l.id})" ${a.open&&!a.excluded&&l.started&&!l.leader_mine&&!(leading&&leading.id!==l.id)&&!(l.closes_at&&!l.running)?'':'disabled'}>${!l.started?'🔒 Abre '+when(l.opens_at):a.locked?'🔒 Bloqueado':l.leader_mine?'Você lidera':leading&&leading.id!==l.id?'Liderando outro':l.closes_at&&!l.running?'Encerrado':'Dar lance'}</button></div></div>`}).join(''):sur.length?'':empty('Nenhum jogador','Aguardando os administradores escolherem os jogadores.')}
 ${done.length?`<h2>Encerrados</h2><div class="card" style="padding:0">${done.map(l=>`<div class="pl"><div class="i"><b>${esc(l.name)}</b><span>${l.winner?'Arrematado por '+esc(l.winner):l.locked?'🔒 Travado — aguardando leilão no grupo':'Sem lances válidos'}</span>${l.locked&&a.admin?`<button class="btn" onclick="zcAtribuir(${l.player_id},'${esc(l.name).replace(/'/g,'')}')">Definir clube</button>`:''}</div><b>${l.price?mi(l.price):'—'}</b></div>`).join('')}</div>`:''}`;
 if(midCd){clearInterval(window._midT);window._midT=setInterval(()=>{if(!location.hash.startsWith('#/leilao'))return clearInterval(window._midT);document.querySelectorAll('[data-cd]').forEach(e=>e.textContent=surLeft(e.dataset.cd));if((window._midN=(window._midN||0)+1)%10===0)leilao();},1000);}
} 
// leilão surpresa: cada lote tem prazo próprio; lance no último minuto prorroga 60 s; lance não pode ser retirado; cada clube leva no máx. 1
const surLeft=t=>{const d=Math.max(0,Date.parse(t)-Date.now()-(window._surSkew||0)),h=Math.floor(d/36e5),m=Math.floor(d%36e5/6e4),s=Math.floor(d%6e4/1e3);return d<=0?'encerrando…':(h?h+'h ':'')+(h||m?String(m).padStart(h?2:1,'0')+'min ':'')+String(s).padStart(2,'0')+'s';};
function surBox(a,sur,when,leading){if(!sur.length)return '';window._surSkew=a.now?Date.now()-Date.parse(a.now):0;const st=sur.every(l=>l.started),o=sur[0];
 clearInterval(window._surT);window._surT=setInterval(()=>{if(!location.hash.startsWith('#/leilao'))return clearInterval(window._surT);document.querySelectorAll('[data-cd]').forEach(e=>e.textContent=surLeft(e.dataset.cd));if((window._surN=(window._surN||0)+1)%10===0)leilao();},1000);
 return `<div class="card warn" style="margin:10px 0"><div class="kick">🔨 Leilão surpresa</div><p style="margin:6px 0 0">${st?'<b>Aberto</b>':'Abre <b>'+when(o.opens_at)+'</b>'} · fecha <b>${when(o.closes_at)}</b> (horário de Brasília). Só podem dar lance os times que <b>não levaram ninguém no leilão de lendas</b>. Quem já levou lenda pode ver os lotes, mas não dá lance. Cada clube leva <b>no máximo 1 jogador</b>: enquanto liderar um lote, não dá lance em outro, e quem arrematar um não dá mais lance. Nos últimos 5 minutos (a partir de 11:55), cada lance faz o lote fechar só 60 s depois dele (nunca antes das 12:00); sem lance novo em 60 s, vendido. <b>Lance não pode ser retirado</b>: vale até alguém superar. Não há valor máximo. Sem lance, o jogador fica travado e não entra no mercado. Valores em € mi.</p>${a.sur_excluded?`<p class="no"><b>${esc(a.sur_excl_reason||'Seu clube já levou um jogador no leilão de lendas e não pode dar lance neste leilão surpresa.')}</b></p>`:''}${a.sur_won?`<p class="ok"><b>Você arrematou ${esc(a.sur_won)}.</b></p>`:''}</div>
 <h2>Leilão surpresa (${sur.length})</h2>`+sur.map(l=>{const nx=l.top?l.top.amount+1e5:l.min_bid,other=leading&&leading.id!==l.id,can=l.started&&l.running&&!l.leader_mine&&!other&&!a.sur_won&&a.my_club&&!a.sur_excluded;return `<div class="card" style="margin-bottom:8px"><div class="pl" style="padding:0;border:0" onclick="negociar(${l.player_id})">${psq(l)}<div class="i"><b>${esc(l.name)}</b><span>${esc(l.pos||'')} · ${l.age||''} anos · mín. ${mi(l.min_bid)}</span></div><span class="ovr">${l.overall||''}${pt(l)}</span></div>
 <p style="margin:8px 0 4px">${l.top?`Maior lance: <b>${mi(l.top.amount)}</b> · ${badge(l.top.club)} <b>${esc(l.top.club)}</b>${l.leader_mine?' <span class="ok">(você)</span>':''}`:'<span class="sub">Sem lances ainda</span>'} · <span class="sub">${l.started?'fecha em <b data-cd="'+l.closes_at+'">'+surLeft(l.closes_at)+'</b>':'abre '+when(l.opens_at)}</span></p>
 ${l.history?.length?`<details><summary class="sub">Histórico (${l.bids} lance${l.bids>1?'s':''})</summary>${l.history.map(h=>`<div class="sub">${mi(h.amount)} · ${esc(h.club)} · ${when(h.at)}</div>`).join('')}</details>`:''}
 <div style="display:flex;gap:6px;margin-top:8px;align-items:center"><input type="text" inputmode="decimal" autocomplete="off" id="b${l.id}" placeholder="Mín. ${(nx/1e6).toFixed(1)} mi" style="flex:1"><button class="btn" onclick="zBid(${l.id},1)" ${can?'':'disabled'}>${!l.started?'🔒 Abre '+when(l.opens_at):a.sur_excluded?'Já levou lenda':l.leader_mine?'Você lidera':other?'Liderando outro':a.sur_won?'Já arrematou 1':'Dar lance'}</button></div></div>`}).join('');}
window.zUnbid=async()=>{alert('O lance não pode ser removido: ele vale até alguém superar.')};
window.zBid=async(id)=>{const v=miParse(document.getElementById('b'+id).value);if(!(v>0))return alert('Valor inválido. Digite em milhões (€ mi), ex.: 23 ou 23,5');if(!confirm(`Confirmar lance de ${mi(v)}?\n\nO lance NÃO pode ser retirado: vale até alguém superar. Enquanto você tiver o maior lance, não dá pra dar lance em outro jogador.`))return;try{await post(R()+'/zc/auction/bid',{lot_id:id,amount:v});leilao();}catch(e){alert(e.message)}};

// ---------- CLUBES E VERBAS (inclui premiações) ----------
async function clubes(sub){if(!await need('clubes'))return;
 const P=OV.prizes||[];const MP=OV.match_prizes||{win:3e6,draw:2e6};const WK=Object.assign({league:MP.win,ucl:MP.win,el:MP.win,cup:MP.win},MP.win_by_kind||{});const CADV=MP.cup_advance||0;const mi0=v=>{const n=v/1e6;return '€ '+(Number.isInteger(n)?n:(n.toFixed(1).replace('.',',')))+' mi'};
 let rows=[];if(OV.comp)try{rows=(await get(`${R()}/comp/${OV.comp.id}/table`)).rows}catch(e){}
 let led={};try{led=(await get(R()+'/zc/ledger')).by_club||{}}catch(e){}
 const hist=c=>{const xs=led[c.id]||[];if(!xs.length)return '';return `<details style="margin-top:8px"><summary class="sub" style="cursor:pointer">Histórico do caixa (${xs.length})</summary><div class="sub" style="margin:6px 0 0">${xs.map(x=>`${esc(x.text)} · <b>${x.amount>=0?'+':''}${mi(x.amount)}</b>`).join('<br>')}</div></details>`};
 const prem=`<section id="z-premios"><div class="kick">Premiações</div><h2 style="margin:4px 0 8px">Prêmios da fase de liga</h2><p><b>Por jogo</b> — pago no caixa logo após cada partida. No mata-mata vale o placar dos 90/120 minutos, não os pênaltis. Times sem técnico também recebem, mas continuam sem negociar.</p><div class="tw"><table><tr><th>Competição</th><th>Vitória</th><th>Empate</th><th>Derrota</th></tr><tr><td>Ligas (Premier League, La Liga, Serie A)</td><td><b>${mi0(WK.league)}</b></td><td>${mi0(MP.draw)}</td><td>€ 0</td></tr><tr><td>Champions League</td><td><b>${mi0(WK.ucl)}</b></td><td>${mi0(MP.draw)}</td><td>€ 0</td></tr><tr><td>Europa League</td><td><b>${mi0(WK.el)}</b></td><td>${mi0(MP.draw)}</td><td>€ 0</td></tr><tr><td>Copas nacionais (FA Cup, Copa del Rey, Coppa Italia)</td><td><b>${mi0(WK.cup)}</b></td><td>${mi0(MP.draw)}</td><td>€ 0</td></tr></table></div>${CADV?`<p style="margin-top:10px"><b>Classificação na copa nacional:</b> +${mi0(CADV)} cada vez que o clube avança para a fase seguinte (só copas nacionais; o título da final não paga bônus).</p>`:''}<p class="sub">Valores novos valem só para jogos a partir de 06/12/2026. O que já foi pago antes continua como foi (vitória € 3 mi, empate € 2 mi).</p><p>Prêmios por posição: pagos automaticamente <b>ao fim do 1º turno</b> (classificação após a rodada 19 de cada liga) <b>e ao fim da liga</b> (38 rodadas em cada uma das três ligas), pela mesma tabela, e somados à verba do clube. O prêmio do 1º turno é a mais: o do fim da liga continua valendo. Times sem técnico também recebem.${OV.comp?.prizes_paid?' <b class="ok">✔ Já pagos nesta temporada.</b>':''}</p><div class="tw"><table><tr><th>Posição</th><th>Prêmio</th>${rows.length?'<th>Clube atual</th>':''}</tr>${P.map(p=>{const [a,b]=p.range||[p.from,p.to];return `<tr><td>${a===b?a+'º':a+'º–'+b+'º'}</td><td><b style="color:#E5E7EB">${mi(p.amount)}</b></td>${rows.length?`<td>${rows.slice(a-1,b).map(x=>esc(x.name)).slice(0,3).join(', ')}${b-a>2?'…':''}</td>`:''}</tr>`}).join('')}</table></div></section>`;
 app.innerHTML=`<div class="hero"><div class="kick">Clubes e verbas</div><h1>${FMT().n_clubs} clubes</h1><p>Verba atual de cada clube, técnico e situação da meta do onze.</p></div>${prem}<h2 style="margin:18px 0 8px">Verbas</h2><div class="zg">${OV.clubs.map(c=>`<div class="card"><div class="mgr"><div style="display:flex;gap:8px;align-items:center">${badge(c.name)}<div><b>${esc(c.name)}</b><div class="sub" style="margin:0;font-size:12px">${esc(c.country)} · ${c.squad==='empty'?'elenco em branco':'elenco FC27'}</div></div></div><b style="color:#E5E7EB">${mi(c.budget??c.initial)}</b></div><div class="sub" style="margin:8px 0 0;font-size:12px">${c.manager?'👤 '+esc(c.manager)+` · meta <b class="${c.meta.ok?'ok':'no'}">${c.meta.n}/${c.meta.need}</b>`:'🤖 sem técnico'}${c.penalty?` · <b class="no">-${c.penalty} pts (punição)</b>`:''}</div>${hist(c)}</div>`).join('')}</div>`;
 if(sub==='premiacoes'){const el=document.getElementById('z-premios');if(el)el.scrollIntoView({behavior:'smooth',block:'start'});}}

// ---------- EVOLUÇÃO ----------
async function evolucao(){if(!await need('evolucao'))return;app.innerHTML=`<div class="hero"><div class="kick">Evolução</div><h1>Evolução dos jogadores</h1><p>${esc(OV.evolution?.description||'')}</p></div><div class="card"><h3>Como funciona</h3><ul><li>Ruim (média abaixo de 6,00): não evolui.</li><li>Jovem (até 21) longe do potencial sobe +1 em: Mediano (6,00–6,35) ~10–11 jogos · Bom (6,35–6,75) ~7–8 · Muito bom (6,75–7,25) ~5–6 · Excelente (7,25+) ~3–4.</li><li>Mais velho demora mais: 24–25 anos ~1,25x · 26–27 ~1,5x · 30–31 ~2x. Com 33 anos ou mais, não evolui.</li><li>Evolui em velocidade normal até o potencial. Só na fase Excelente (7,25+) pode passar 1 do potencial, e esse ponto extra leva 3x mais.</li><li>Ninguém perde over. A evolução é jogo a jogo, com variação natural.</li></ul></div><div id="evoList"><p class="sub">Carregando elenco…</p></div>`;evoList();}
const EVC={Ruim:'#8A8A8A',Mediano:'#C5C5C5',Bom:'#E5E7EB','Muito bom':'#C0C0C0',Excelente:'#FFFFFF'};
async function evoList(){const el=document.getElementById('evoList');if(!el)return;try{const d=await get(R()+'/zc/evolucao');
 if(!d.players.length){el.innerHTML='<div class="card"><p class="sub">Aguardando o admin definir seu time.</p></div>';return}
 el.innerHTML=`<h2 style="margin-top:18px">Seu elenco</h2><p class="sub" style="font-size:12px">A barra mostra quanto falta para o próximo +1 de over.</p>`+d.players.map(p=>{const pc=Math.round(p.acc*100),c=p.blocked?'#555':(EVC[p.tier]||'#E5E7EB'),g=p.ovr_start!=null&&p.overall>p.ovr_start?` <span style="color:#E5E7EB">(+${p.overall-p.ovr_start})</span>`:'';
  return `<div class="card" style="padding:10px 12px;margin:6px 0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:baseline;flex-wrap:wrap"><div><b>${esc(p.name)}</b> <span class="sub" style="font-size:12px">${esc(p.pos||'')} · ${p.age??'?'} anos</span></div>
  <div style="font-size:13px;white-space:nowrap">OVR <b>${p.overall}</b>${g} · POT <b>${p.potential}</b></div></div>
  <div style="height:8px;background:#ffffff14;border-radius:6px;overflow:hidden;margin:8px 0 5px"><div style="height:100%;width:${p.blocked?100:pc}%;background:${c};opacity:${p.blocked?.5:1};border-radius:6px"></div></div>
  <div style="display:flex;justify-content:space-between;gap:8px;font-size:12px;flex-wrap:wrap" class="sub"><span>${p.blocked?esc(p.blocked):`${pc}% para o próximo +1`}</span><span>${p.avg!=null?`Média ${p.avg.toFixed(2).replace('.',',')} (${p.apps} j) · <b style="color:${EVC[p.tier]}">${p.tier}</b>`:'Sem jogos'}</span></div></div>`;}).join('');}
 catch(e){el.innerHTML=`<div class="card"><p class="sub">Erro ao carregar: ${esc(e.message||'')}</p></div>`;}}

// ---------- CENTRAL DA LIGA (admin) ----------
async function central(){if(!await need('central'))return;if(!OV.admin){app.innerHTML=empty('Acesso restrito','Somente administradores.');return}
 const log=await get(R()+'/zc/log');const free=OV.clubs.filter(c=>!c.manager);
 app.innerHTML=`<div class="hero"><div class="kick">Central da liga</div><h1>Administração</h1><p>${esc(OV.phase)} · ${esc(OV.window?.name||'')}</p>
 ${calBox()}${calAdmin(OV.cal)}<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${OV.comp?'':'<button class="btn green" onclick="zStart()">▶ Iniciar temporada</button>'}<button class="btn" onclick="zSim()">Simular etapa</button></div><div id="zwarn" style="margin-top:10px"></div></div>
 <div id="zseason"></div>
 <h2>Técnicos e clubes</h2><div class="sub">Todo usuário que cria conta aparece aqui. Só o admin define o time de cada técnico.</div><div class="card" style="padding:0">${OV.managers.map(m=>{const mc=m.club_id&&OV.clubs.find(c=>c.id===m.club_id);return `<div class="pl tec"><div class="i"><b>${esc(m.nick)}</b><span>${mc?`⚽ <b class="ok" style="display:inline">${esc(mc.name)}</b>`:'sem clube'}</span></div><select onchange="zAssign(${m.user_id},this.value)">${mc?`<option value="${mc.id}" selected>${esc(mc.name)}</option>`:'<option value="" selected>Definir clube…</option>'}<option value="0">— sem clube —</option>${free.filter(c=>c.id!==m.club_id).map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select>${m.nick!==OV.me.nick?`<button class="btn red" onclick="zRem(${m.user_id})">✕</button>`:''}</div>`}).join('')}</div>
 <h2>Redefinir PIN</h2><div class="card zpin"><p class="sub" style="margin-top:0">Para técnico que esqueceu a senha. Escolha a conta, digite o PIN novo (mínimo 4 caracteres; zeros à esquerda contam) e confirme. As sessões antigas dessa conta são encerradas. PIN de outro administrador não pode ser redefinido.</p>
  <div class="zpin-f"><label class="zf"><span>Técnico</span><select id="zpinu"><option value="">Escolha o técnico…</option>${OV.managers.slice().sort((a,b)=>String(a.nick).localeCompare(String(b.nick),'pt-BR')).map(m=>{const mc=m.club_id&&OV.clubs.find(c=>c.id===m.club_id);return `<option value="${m.user_id}">${esc(m.nick)} — ${mc?esc(mc.name):'sem clube'}</option>`}).join('')}</select></label>
  <label class="zf"><span>PIN novo</span><input id="zpinp" type="password" autocomplete="new-password" inputmode="text" placeholder="mínimo 4 caracteres"></label></div>
  <div class="zpin-a"><button class="btn" onclick="zPinReset()">Redefinir PIN</button></div><div id="zpinmsg" class="zpin-msg" aria-live="polite"></div></div>
 <h2>Leilão</h2><div class="card"><div class="mgr"><b id="aust">…</b><span class="sub">${OV.cal?.label?esc(OV.cal.label)+': '+OV.cal.lots+'/'+OV.cal.lots_max+' jogadores':'Sem leilão agora'}</span></div><div class="sub" style="margin:8px 0 4px">Buscar na base FC27 (todos os jogadores, de qualquer clube). <span id="autg"></span></div>
 <div style="display:flex;gap:6px;flex-wrap:wrap"><input id="fq" placeholder="Nome" style="flex:2;min-width:140px" onkeydown="if(event.key==='Enter')zAs()"><input id="fc" placeholder="Clube" style="flex:2;min-width:120px" onkeydown="if(event.key==='Enter')zAs()"><select id="fp"><option value="">Posição</option>${['GOL','ZAG','LD','LE','VOL','MC','MD','ME','MEI','PD','PE','ATA'].map(x=>`<option>${x}</option>`).join('')}</select><input id="fo1" type="number" min="1" max="99" placeholder="Over mín." style="width:90px"><input id="fo2" type="number" min="1" max="99" placeholder="Over máx." style="width:90px"><label class="sub" style="display:flex;align-items:center;gap:4px"><input id="ffem" type="checkbox" style="width:auto;margin:0 4px 0 0">feminino</label><button class="btn" onclick="zAs()">Buscar</button></div>
 <div id="aus" style="margin-top:8px"></div><h3 style="margin:12px 0 6px">Lotes abertos</h3><div id="aul"></div></div>
 <h2>Contestar venda</h2><input id="trq" placeholder="Buscar transferência (jogador ou clube)" oninput="zTr(this.value)" style="width:100%;margin-bottom:8px"><div id="trs"></div>
 <h2>Punições de pontos</h2><div class="card"><p class="sub" style="margin-top:0">Só na tabela da liga nacional. Copas, Champions e Europa League não entram. Times sem técnico não podem ser punidos.</p><div id="zpens"></div></div>
 <h2>Log da liga</h2><div class="card">${log.map(e=>`<div class="log">${esc(e.text)}<time>${new Date(e.created_at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})}</time></div>`).join('')||'<div class="empty">Sem eventos</div>'}</div>`;zTr('');zAuL();zPre();zSeason();zPens();}
window.zPre=async()=>{if(OV.room?.status!=='lobby')return;const d=await get(R()+'/preseason');const el=document.getElementById('zwarn');if(!el)return;el.innerHTML=`<div class="card warn"><div class="kick">Meta da pré-temporada: ${d.need} contratações</div>${d.below.length?d.below.map(x=>`<div class="mgr" style="padding:3px 0">${esc(x.club)} <b class="no">${x.n}/${x.need} → -${x.pts} pts e -€ ${x.money/1e6} mi</b></div>`).join(''):'<p class="ok">Todos cumpriram.</p>'}</div>`;};
window.preBox=()=>{if(OV.room?.status!=='lobby')return '';const c=OV.clubs?.find(x=>x.id===OV.me?.club_id);if(!c?.pre)return '';const p=c.pre;
 return `<div class="card ${p.miss?'warn':''}" style="margin:10px 0"><div class="kick">Pré-temporada</div><p style="margin:6px 0 0"><b>Contratações: ${p.n}/${p.need}</b> ${p.miss?`<span class="no">faltam ${p.miss}</span>`:'<span class="ok">meta cumprida ✅</span>'}</p><p class="sub" style="margin:4px 0 0">Todo clube precisa contratar ${p.need} jogadores antes do campeonato. Para cada um que faltar quando a temporada começar: <b>-3 pontos</b> e <b>-€ 50 mi</b> no orçamento.${p.miss?` Punição prevista hoje: <b class="no">-${p.pts} pts e -€ ${p.money/1e6} mi</b>.`:''}</p></div>`;};
window.zStart=async()=>{try{const d=await get(R()+'/preseason');const msg=d.below.length?`Clubes abaixo da meta de ${d.need} contratações (a IA ainda tenta completar os clubes sem técnico antes da checagem):\n\n`+d.below.map(x=>`${x.club}: ${x.n}/${x.need} → -${x.pts} pts e -€ ${x.money/1e6} mi`).join('\n')+'\n\nIniciar a temporada e aplicar as punições?':'Todos cumpriram a meta. Iniciar a temporada?';if(!confirm(msg))return;
 const r=await post(R()+'/season/start',{confirm:true});alert(`Temporada iniciada. IA fez ${r.ai_signings||0} contratação(ões). `+(r.penalties?.length?'Punidos: '+r.penalties.map(x=>`${x.club} (-${x.pts} pts)`).join(', '):'Ninguém punido.'));central();}catch(e){alert(e.message)}};
window.zWin=async a=>{try{await post(R()+'/zc/admin/window',{action:a});central();}catch(e){alert(e.message)}};
window.zPinReset=async()=>{const sel=document.getElementById('zpinu'),inp=document.getElementById('zpinp'),msg=document.getElementById('zpinmsg');if(!sel||!inp||!msg)return;
 const uid=+sel.value||0;const pin=String(inp.value??'');const nick=uid?sel.options[sel.selectedIndex].text.split(' — ')[0]:'';
 const show=(t,ok)=>{msg.innerHTML=`<div class="${ok?'ok':'no'}">${esc(t)}</div>`;};
 if(!uid)return show('Escolha o técnico.',false);
 if(pin.length<4)return show('PIN/senha com pelo menos 4 caracteres.',false);
 if(!confirm(`Redefinir o PIN de ${nick}?\n\nA conta sai de todos os aparelhos conectados e só entra com o PIN novo.`))return;
 try{const r=await post(R()+'/zc/admin/pin',{user_id:uid,pin});inp.value='';show(`PIN redefinido. Passe para o técnico o apelido exato: ${r.nick}`,true);}catch(e){show(e.message,false);}};
window.zAssign=async(u,c)=>{if(c==='')return;try{await post(R()+'/zc/admin/assign',{user_id:u,club_id:+c||null});central();}catch(e){alert(e.message)}};
window.zRem=async u=>{if(!confirm('Remover este técnico do campeonato?'))return;try{await post(R()+'/zc/admin/remove',{user_id:u});central();}catch(e){alert(e.message)}};
window.zTr=async t=>{const L=await get(R()+'/zc/admin/transfers?q='+encodeURIComponent(t));const el=document.getElementById('trs');if(!el)return;el.innerHTML=L.length?`<div class="card" style="padding:0">${L.map(x=>`<div class="pl"><div class="i"><b>${esc(x.player)}</b><span>${esc(x.from)} → ${esc(x.to)} · ${mi(x.fee)} · ${esc(x.quando)}${trSt(x)}</span></div>${x.status==='ok'?`<button class="btn red" onclick="zTA(${x.id},'contest')">Contestar</button>`:x.status==='contested'?`<button class="btn sec" onclick="zTA(${x.id},'keep')">Manter</button> <button class="btn red" onclick="zTA(${x.id},'cancel')">Cancelar</button>`:''}</div>`).join('')}</div>`:empty('Nenhuma transferência');};
window.zTA=async(id,a)=>{const M={contest:'Marcar esta transferência como contestada?',keep:'Manter a transferência e remover a contestação?',cancel:'Cancelar a transferência? O jogador volta ao clube de origem e os valores são devolvidos.'};if(!confirm(M[a]))return;try{await post(R()+'/zc/admin/transfer/'+id+'/'+a,{});const q=document.querySelector('#trq,#trs')&&document.getElementById('trq');zTr(q?q.value:'');}catch(e){alert(e.message)}};
window.zAuL=async()=>{const a=await get(R()+'/zc/auction');const st=document.getElementById('aust');if(!st)return;st.innerHTML=(a.open?'<span class="ok">Leilão aberto</span>':'<span class="no">Leilão fechado</span>')+(a.cal?.lots_max?` · ${a.cal.lots}/${a.cal.lots_max}`:'');const op=a.lots.filter(l=>l.status==='open');
 document.getElementById('aul').innerHTML=op.length?op.map(l=>`<div class="pl">${psq(l)}<div class="i"><b>${esc(l.name)}</b><span>${esc(l.stage_label||'')} · ${badge(l.from)} ${esc(l.from)} · ${l.overall||''} · mín. ${mi(l.min_bid)} · ${l.bids} lance(s)</span></div>${l.surpresa?'':l.bids?'<span class="sub">com lance</span>':`<button class="btn red" title="Tirar do leilão (sem lances)" onclick="zAuR(${l.id},'${esc(l.name).replace(/'/g,'&#39;')}')">✕</button>`}</div>`).join(''):empty('Nenhum lote','Busque um jogador acima e adicione.');};
window.zAS={};
window.zAs=async()=>{const g=id=>document.getElementById(id),el=g('aus');if(!el)return;const P=new URLSearchParams({q:g('fq').value.trim(),club:g('fc').value.trim(),pos:g('fp').value,omin:g('fo1').value,omax:g('fo2').value,fem:g('ffem').checked?'1':''});
 el.innerHTML='<div class="sub">Buscando…</div>';let d;try{d=await get(R()+'/zc/admin/fc27?'+P)}catch(e){el.innerHTML=`<div class="no">${esc(e.message)}</div>`;return}
 const tg=g('autg');if(tg)tg.innerHTML=d.target_label?`Novos lotes entram no <b>${esc(d.target_label)}</b>.`:'<b class="no">Sem leilão disponível agora.</b>';window.zAS=Object.fromEntries(d.players.map(p=>[p.id,p]));
 el.innerHTML=(d.total>d.players.length?`<div class="sub">${d.total} jogadores; mostrando os ${d.players.length} de maior over.</div>`:'')+(d.players.map(p=>`<div class="pl">${psq(p)}<div class="i"><b>${esc(p.name)}</b><span>${badge(p.club)} ${esc(p.club||'')} · ${p.overall}${p.potential>p.overall?'↗'+p.potential:''} · ${p.age} anos · ${mi(p.market_value)} · mín. padrão ${mi(p.min_default)}${p.in_league?` · <b class="no">⚠️ clube da liga${p.manager?' (técnico '+esc(p.manager)+')':''}</b>`:''}${p.locked?' · 🔒 Leilão ZC':''}</span></div>${p.in_lot?'<span class="sub">já no leilão</span>':p.on_loan?'<span class="sub">emprestado</span>':d.target?`<button class="btn green" onclick="zAuA(${p.id})">+ Lote</button>`:''}</div>`).join('')||empty('Nenhum jogador'));};
window.zAuA=async id=>{const p=zAS[id]||{};if(p.in_league&&!confirm(`${p.name} está no ${p.club}, um clube da liga${p.manager?' (técnico '+p.manager+')':''}.\n\nSe for arrematado, ele SAI do ${p.club} e vai para o clube vencedor; o ${p.club} recebe o valor do lance. Cada clube da liga pode ter no máximo 1 jogador no leilão.\n\nColocar mesmo assim?`))return;
 const v=prompt(`Lance mínimo para ${p.name||'o jogador'} em milhões de € (padrão: ${mi(p.min_default)}, metade do valor de mercado)`,p.min_default?String(p.min_default/1e6).replace('.',','):'');if(v===null)return;const mb=v.trim()?miParse(v):null;if(v.trim()&&!(mb>0))return alert('Valor inválido. Digite em milhões (€ mi), ex.: 23 ou 23,5');
 try{const r=await post(R()+'/zc/admin/auction/add',{player_id:id,min_bid:mb});alert(`${p.name||'Jogador'} entrou no ${r.label} com lance mínimo de ${mi(r.min_bid)}.`);zAuL();zAs();}catch(e){alert(e.message)}};
window.zAuR=async(id,nm)=>{if(!confirm(`Tirar ${nm||'este jogador'} do leilão? (só lotes sem lance)`))return;try{await post(R()+'/zc/admin/auction/remove',{lot_id:id});zAuL();}catch(e){alert(e.message)}};
// ---------- painel da temporada (só admin): nova temporada / reset ----------
const fd=s=>s?String(s).slice(0,10).split('-').reverse().join('/'):'—';
const fdt=s=>s?new Date(s).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',weekday:'short',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'—';
const agTxt=a=>a?`Leilão de pré-temporada ${fdt(a.auction_start)} · mercado até ${fdt(a.market_close)} · rodada 1 ${fd(a.matches_start)} 12:00 · janela do meio ${fd(a.windows?.mid?.market_open)}–${fd(a.windows?.mid?.market_close)} · final ${fdt(a.final_at)} (horário de Brasília). Sem leilão nem mercado depois do fim da temporada.`:'';
window.zSeason=async()=>{const el=document.getElementById('zseason');if(!el)return;let d;try{d=await get(R()+'/zc/admin/season')}catch(e){el.innerHTML='';return}window.zSD=d;const T=`${d.season}/${d.season+1}`;
 const resetBox=`<div style="margin-top:10px"><b>♻️ Resetar a temporada ${T} do zero</b><p class="sub" style="margin:4px 0">Apaga jogos, tabela, estatísticas, bolão, transferências, lances e leilões desta temporada e volta elencos, verbas, leilões e mercado ao início dela${d.first_season?' (é a primeira temporada: volta ao estado inicial do jogo)':''}. Contas e técnicos dos clubes ficam.</p>${d.can_reset?`<label class="sub"><input type="checkbox" id="zrsd" style="width:auto;margin:0 4px 0 0" onchange="document.getElementById('zrsdate').style.display=this.checked?'':'none';zPrev('zrs')"> mudar as datas (nova pré-temporada)</label> <span id="zrsdate" style="display:none"><input type="date" id="zrs" value="${d.default_reset_start}" onchange="zPrev('zrs')"> <label class="sub"><input type="checkbox" id="zrsauto" style="width:auto;margin:0 4px 0 0" ${d.agenda.paused?'':'checked'}> agenda automática ligada</label></span><div class="sub" id="zrsp"></div><button class="btn red" style="margin-top:6px" onclick="zReset()">♻️ Resetar a temporada ${T}</button>`:'<p class="no">Sem snapshot do início desta temporada: reset indisponível.</p>'}</div>`;
 el.innerHTML=`<h2>Temporada ${T}</h2><div class="card ${d.finished?'warn':''}">${d.finished?`<div class="kick">Temporada encerrada${d.champion?' · campeão: '+esc(d.champion):''}</div>
  <div style="margin-top:8px"><b>🆕 Começar nova temporada (${d.season+1}/${d.season+2})</b><p class="sub" style="margin:4px 0">Mantém técnicos, elencos, caixa e evolução dos jogadores. Empréstimos voltam, propostas pendentes expiram, punições de pontos zeram. Temporada nova: Premier e La Liga com 38 rodadas, Serie A com 34, copas e europeias (${FMT().total_matchdays||66} jornadas) e calendário novo no mesmo padrão. O leilão de pré-temporada não tem lista fixa: você escolhe os lotes na busca FC27 abaixo (sem lotes, o leilão é pulado e o mercado abre direto).</p>
  Início da pré-temporada: <input type="date" id="zns" value="${d.default_new_start}" onchange="zPrev('zns')"> <label class="sub"><input type="checkbox" id="znsauto" style="width:auto;margin:0 4px 0 0" ${d.agenda.paused?'':'checked'}> agenda automática ligada</label><div class="sub" id="znsp"></div>
  <button class="btn green" style="margin-top:6px" onclick="zNewSeason()">🆕 Começar nova temporada</button></div>`:`<p class="sub" style="margin:0">Rodada ${d.round}/${d.rounds_total||FMT().league_rounds+9} · o botão de nova temporada aparece depois da final.${d.agenda.paused?' Agenda automática desligada.':''}</p>`}${resetBox}</div>`;if(d.finished)zPrev('zns');};
window.zPrev=async id=>{const i=document.getElementById(id),o=document.getElementById(id+'p');if(!i||!o)return;if(id==='zrs'&&!document.getElementById('zrsd')?.checked){o.innerHTML='';return}try{o.innerHTML=agTxt(await get(R()+'/zc/admin/season/preview?start='+i.value))}catch(e){o.innerHTML=`<span class="no">${esc(e.message)}</span>`}};
window.zNewSeason=async()=>{const d=zSD,st=document.getElementById('zns').value,auto=document.getElementById('znsauto').checked;
 if(!confirm(`Começar a temporada ${d.season+1}/${d.season+2}?\n\nPré-temporada a partir de ${fd(st)}. Técnicos, elencos, caixa e evolução ficam. A temporada ${d.season}/${d.season+1} fica no histórico.`))return;
 const t=prompt('Confirmação final: digite NOVA TEMPORADA');if(t===null)return;if(t.trim().toUpperCase()!=='NOVA TEMPORADA')return alert('Texto diferente de NOVA TEMPORADA. Nada foi feito.');
 try{const r=await post(R()+'/zc/admin/season/new',{confirm:t.trim(),start:st,auto});alert(`Temporada ${r.season}/${r.season+1} criada. ${r.loans_back} empréstimo(s) voltaram, ${r.offers_expired} proposta(s) expiraram.\nRodada 1: ${fd(r.agenda.matches_start)}.`);await ov();central();}catch(e){alert(e.message)}};
window.zReset=async()=>{const d=zSD,ch=document.getElementById('zrsd')?.checked,st=ch?document.getElementById('zrs').value:null,auto=ch?document.getElementById('zrsauto').checked:undefined;
 if(!confirm(`RESETAR a temporada ${d.season}/${d.season+1} do zero?\n\nTodos os jogos, tabela, estatísticas, bolão, transferências, lances e leilões desta temporada serão apagados, e elencos e verbas voltam ao início dela. Não dá pra desfazer.`))return;
 const t=prompt('Confirmação final: digite RESETAR');if(t===null)return;if(t.trim().toUpperCase()!=='RESETAR')return alert('Texto diferente de RESETAR. Nada foi feito.');
 try{const r=await post(R()+'/zc/admin/season/reset',{confirm:t.trim(),start:st||undefined,auto});alert(`Temporada ${r.season}/${r.season+1} resetada. ${r.competitions_deleted} competição(ões) apagada(s).`);await ov();central();}catch(e){alert(e.message)}};
window.zAu=async a=>{if(a==='close'&&!confirm('Encerrar o leilão e transferir os jogadores aos maiores lances?'))return;try{const r=await post(R()+'/zc/admin/auction/state',{action:a});if(a==='close')alert(`Leilão encerrado: ${r.sold} jogador(es) arrematado(s).`);zAuL();}catch(e){alert(e.message)}};
window.zAdm=async()=>{const el=document.getElementById('adms');if(!el)return;try{const U=await get('/zc/admin/users');el.innerHTML=U.map(u=>`<div class="pl"><div class="i"><b>${u.admin?'⭐ ':''}${esc(u.nick)}</b><span>${u.env?'admin fixo (ADMIN_APELIDOS)':u.admin?'administrador':'usuário'}</span></div>${u.env?'':u.admin?`<button class="btn red" onclick="zRole(${u.id},0)">Remover admin</button>`:`<button class="btn green" onclick="zRole(${u.id},1)">Tornar admin</button>`}</div>`).join('');}catch(e){el.innerHTML=empty('Só administradores globais gerenciam admins',esc(e.message))}};
window.zRole=async(id,on)=>{try{await post('/zc/admin/role',{user_id:id,admin:!!on});zAdm();}catch(e){alert(e.message)}};
window.zCon=async id=>{if(!confirm('Desfazer esta venda e devolver o valor?'))return;try{await post(R()+'/zc/admin/contest',{transfer_id:id});central();}catch(e){alert(e.message)}};
window.zPens=async()=>{const el=document.getElementById('zpens');if(!el)return;let d;try{d=await get(R()+'/zc/admin/penalties')}catch(e){el.innerHTML='<p class="no">'+esc(e.message)+'</p>';return;}
 const items=d.items||[];
 const opts=(OV.clubs||[]).filter(c=>c.manager).map(c=>`<option value="${c.id}">${esc(c.name)}${c.penalty?` (já -${c.penalty})`:''}</option>`).join('');
 const rows=items.length?items.map(x=>`<div class="mgr" style="padding:4px 0"><div><b>${esc(x.club)}</b> <b class="no">-${x.pts} pts</b><div class="sub" style="margin:0">${esc(x.reason||'Punição')}${x.created_at?` · ${new Date(x.created_at).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})}`:''}${x.created_by?` · ${esc(x.created_by)}`:''}</div></div><button class="btn red" onclick="zPenRem(${x.id})">Remover</button></div>`).join(''):'<p class="sub">Nenhuma punição registrada.</p>';
 el.innerHTML=rows+`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;align-items:center"><select id="zpenclub">${opts}</select><input id="zpenpts" type="number" min="1" value="3" style="width:70px" title="Pontos"><input id="zpenwhy" placeholder="Motivo" style="flex:1;min-width:140px"><button class="btn" onclick="zPenAdd()">Aplicar</button></div>`;};
window.zPenAdd=async()=>{const club_id=+(document.getElementById('zpenclub')?.value||0);const pts=+(document.getElementById('zpenpts')?.value||3);const reason=(document.getElementById('zpenwhy')?.value||'').trim();if(!club_id)return alert('Escolha um clube com técnico');try{await post(R()+'/zc/admin/penalties',{club_id,pts,reason});central();}catch(e){alert(e.message)}};
window.zPenRem=async id=>{if(!confirm('Remover esta punição?'))return;try{await post(R()+'/zc/admin/penalties/'+id+'/remove',{});central();}catch(e){alert(e.message)}};


async function calHtml(ym){
 const qid=sessionStorage.zCalClub||'';
 let d;try{d=await get(`${R()}/zc/calendar${qid?'?club_id='+qid:''}`)}catch(e){return `<section id="z-calendario">${empty('Erro ao carregar o calendário',esc(e.message))}</section>`;}
 const wrap=inner=>`<section id="z-calendario">${inner}</section>`;
 if(d.needs_club&&!d.admin)return wrap(noClub());
 const ymd=iso=>{try{return new Date(iso).toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'})}catch(e){return ''}};
 const pick=d.admin?`<label class="cal-pick"><span>Clube</span><select onchange="zCalClub(this.value)">${(d.clubs||[]).map(c=>`<option value="${c.id}" ${d.club&&c.id===d.club.id?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label>`:'';
 if(d.needs_club)return wrap(`<h2>📅 Calendário</h2><div class="card"><p class="sub" style="margin-top:0">Escolha um clube para ver os jogos da temporada.</p>${pick}</div>`);
 const byDay={};for(const g of d.games||[]){if(!g.at)continue;const k=ymd(g.at);(byDay[k]??=[]).push(g);}
 const winDay={};
 const span=(a,b,w)=>{if(!a||!b)return;let t=new Date(a+'T12:00:00-03:00'),end=new Date(b+'T12:00:00-03:00');for(;t<=end;t=new Date(t.getTime()+864e5)){const k=t.toISOString().slice(0,10);(winDay[k]??=[]).push(w);}};
 for(const w of d.windows||[])span(ymd(w.auction_start||w.market_open),ymd(w.market_close),w);
 const months=Object.keys(byDay).sort();
 let start=ym||sessionStorage.zCalYm||'';
 if(!/^\d{4}-\d{2}$/.test(start)){
  const nxt=(d.games||[]).find(g=>g.at&&!g.played)||(d.games||[]).find(g=>g.at);
  start=nxt?ymd(nxt.at).slice(0,7):(months[0]||new Date().toLocaleDateString('en-CA',{timeZone:'America/Sao_Paulo'}).slice(0,7));
 }
 sessionStorage.zCalYm=start;
 const [Y,M]=start.split('-').map(Number);
 const shift=(y,m,d)=>{const dt=new Date(Date.UTC(y,m-1+d,1));return dt.getUTCFullYear()+'-'+String(dt.getUTCMonth()+1).padStart(2,'0');};
 const prev=shift(Y,M,-1),next=shift(Y,M,1);
 const title=new Date(Date.UTC(Y,M-1,1)).toLocaleDateString('pt-BR',{month:'long',year:'numeric',timeZone:'UTC'});
 const first=new Date(Date.UTC(Y,M-1,1));const firstWd=new Date(Y+'-'+String(M).padStart(2,'0')+'-01T12:00:00-03:00').getUTCDay();
 const dim=new Date(Date.UTC(Y,M,0)).getUTCDate();
 const cells=[];for(let i=0;i<firstWd;i++)cells.push({out:1,d:0,k:''});
 for(let d0=1;d0<=dim;d0++){const k=`${Y}-${String(M).padStart(2,'0')}-${String(d0).padStart(2,'0')}`;cells.push({out:0,d:d0,k,games:byDay[k]||[],win:winDay[k]||[]});}
 while(cells.length%7)cells.push({out:1,d:0,k:''});
 const hm=iso=>{try{const t=new Date(iso).toLocaleTimeString('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hour12:false});const [h,m]=t.split(':');return m==='00'?`${+h}h`:`${+h}h${m}`;}catch(e){return ''}};
 const compOf=x=>{const k=String(x.comp_key||x.comp_kind||'');if(x.comp_kind==='ucl'||k==='ucl')return 'ucl';if(x.comp_kind==='el'||k==='el')return 'el';if(x.comp_kind==='cup'||k.startsWith('cup'))return 'cup';if(x.comp_kind==='supercup'||k.startsWith('supercup'))return 'supercup';if(x.comp_kind==='recopa'||k==='recopa')return 'recopa';return 'league';};
 const COMPN={league:'Liga',cup:'Copa',ucl:'Champions',el:'Europa League',supercup:'Supercopa',recopa:'Recopa Europeia'};
 const COMPS={league:'Liga',cup:'Copa',ucl:'UCL',el:'UEL',supercup:'Supercopa',recopa:'Recopa'};
 const PH={prelim:'1ª fase',playoff:'Playoff',r16:'Oitavas',qf:'Quartas',sf:'Semi',final:'Final'};
 const isKo=x=>!!x.stage&&x.stage!=='league'&&x.stage!=='lp';
 const legTxt=x=>{if(!isKo(x))return '';const eu=compOf(x)!=='cup';if(x.stage==='final'&&eu)return 'Jogo único';if(+x.leg===2)return 'Volta';if(+x.leg===1)return 'Ida';return '';};
 const phaseTxt=x=>{if(!isKo(x))return '';const ph=PH[x.stage]||'';const lg=legTxt(x);return [ph,lg].filter(Boolean).join(' · ');};
 const card=x=>{
  const cp=compOf(x),ko=isKo(x),tm=x.at?hm(x.at):'';
  const top=`<span class="cal-top"><span class="cal-time">${tm}</span><span class="cal-tag">${COMPS[cp]}</span></span>`;
  const ph=phaseTxt(x);
  const full=`${COMPN[cp]}${ph?' · '+ph:''}${tm?' · '+tm:''}`;
  if(cp==='supercup'||cp==='recopa'){
   const nm=cp==='supercup'?esc(x.comp||'Supercopa'):'Recopa Europeia';
   const top2=`<span class="cal-top"><span class="cal-time">${tm}</span><span class="cal-tag">${COMPS[cp]}</span></span><span class="cal-ph">${nm} · Neutro</span>`;
   if(x.placeholder||x.home==null)return `<div class="cal-m cp-${cp} ph" title="${esc(nm)}">${top2}<span class="cal-tbd">A definir</span></div>`;
   const sc2=x.played?`${x.hg}-${x.ag}`:'';
   const go2=x.id?` onclick="event.stopPropagation();location.hash='#/jogo/${x.id}'"`:'';
   return `<div class="cal-m cp-${cp}${x.played?' done':''}" title="${esc(nm+' · '+(x.home_name||'')+' x '+(x.away_name||''))}"${go2}>${top2}<span class="cal-vs">${badge(x.home_name||'?')}<b>${esc(x.home_abbr||abbr(x.home_name||''))}</b> <span class="cal-sc">${sc2||'×'}</span> <b>${esc(x.away_abbr||abbr(x.away_name||''))}</b>${badge(x.away_name||'?')}</span>${x.pens?`<span class="cal-ha">Pên. ${esc(x.pens)}</span>`:''}</div>`;
  }
  if(x.placeholder){
   const st=x.status==='eliminated'?'Eliminado':x.status==='bye'?'Não joga':'A definir';
   return `<div class="cal-m cp-${cp} ph ${x.status||''}" title="${esc(full)}">${top}${ph?`<span class="cal-ph">${esc(ph)}</span>`:''}<span class="cal-tbd ${x.status||''}">${st}</span></div>`;
  }
  const opp=x.opp_abbr||abbr(x.opp_name||'');const sc=x.played?(x.venue==='H'?`${x.hg}-${x.ag}`:`${x.ag}-${x.hg}`):'';
  const ha=ko&&(x.stage==='final')&&compOf(x)!=='cup'?'Neutro':(x.venue==='H'?'Casa':'Fora');
  const go=x.id?` onclick="event.stopPropagation();location.hash='#/jogo/${x.id}'"`:'';
  return `<div class="cal-m cp-${cp}${x.played?' done':''}" title="${esc(full+' · '+(x.opp_name||''))}"${go}>${top}${ko&&ph?`<span class="cal-ph">${esc(ph)}</span>`:''}<span class="cal-ha">${ha}${sc?` <b class="cal-sc">${sc}</b>`:''}</span><span class="cal-opp">${badge(x.opp_name||'?')}<b>${esc(opp)}</b></span></div>`;
 };
 const winLab=(c,w)=>w.stage==='pre'?'PRÉ':(w.auction_start&&c.k>=ymd(w.auction_start)&&c.k<=ymd(w.auction_close)?'LEILÃO':'MERCADO');
 const sorted=gs=>gs.slice().sort((a,b)=>String(a.at||'').localeCompare(String(b.at||'')));
 const cell=c=>{if(c.out)return `<div class="cal-d out"></div>`;
  const gs=sorted(c.games),w=c.win[0];
  const real=gs.find(x=>x.id);
  const cls=['cal-d',gs.length?'match':'',w?'win':'',gs.some(x=>x.played)?'played':''].filter(Boolean).join(' ');
  if(!gs.length&&!w)return `<div class="${cls}"><span class="cal-n">${c.d}</span></div>`;
  if(!gs.length)return `<div class="${cls}"><span class="cal-n">${c.d}</span><div class="cal-m cp-mkt"><span class="cal-top"><span class="cal-tag">${winLab(c,w)}</span></span></div></div>`;
  return `<div class="${cls}" ${real?`onclick="location.hash='#/jogo/${real.id}'"`:''}><span class="cal-n">${c.d}</span>${w?`<div class="cal-m cp-mkt sm"><span class="cal-top"><span class="cal-tag">${winLab(c,w)}</span></span></div>`:''}${gs.map(card).join('')}</div>`;};
 const wd=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
 const agenda=cells.filter(c=>!c.out&&(c.games.length||c.win.length)).map(c=>{
  const gs=sorted(c.games),w=c.win[0];const dw=new Date(c.k+'T12:00:00-03:00').getUTCDay();
  return `<div class="cal-ag-day"><div class="cal-ag-h"><b>${String(c.d).padStart(2,'0')}/${String(M).padStart(2,'0')}</b><span>${wd[dw]}</span></div><div class="cal-ag-games">${w&&!gs.length?`<div class="cal-m cp-mkt"><span class="cal-top"><span class="cal-tag">${winLab(c,w)}</span></span></div>`:''}${w&&gs.length?`<div class="cal-m cp-mkt"><span class="cal-top"><span class="cal-tag">${winLab(c,w)}</span></span></div>`:''}${gs.map(card).join('')}</div></div>`;
 }).join('');
 const legend=`<div class="cal-leg"><span class="lg-league">Liga</span><span class="lg-cup">Copa</span><span class="lg-ucl">Champions (UCL)</span><span class="lg-el">Europa League (UEL)</span><span class="lg-supercup">Supercopa</span><span class="lg-recopa">Recopa Europeia</span><span class="lg-mkt">Leilão / mercado</span></div>`;
 const nodate=!(d.start_set)&& (d.games||[]).some(g=>!g.at);
 const list=nodate?`<div class="card warn"><b>O administrador ainda não definiu a data de início.</b><p class="sub" style="margin:4px 0 0">Os jogos já estão no calendário e ganham dia e hora quando a agenda for ligada.</p></div><div class="cal-list">${(d.games||[]).map(g=>`<div class="cal-li"><span class="sub">Jornada ${g.matchday||'—'}</span> <b>${g.venue==='H'?'Casa':'Fora'}</b> · ${esc(g.comp||'')} · ${esc(g.opp_name||'')}</div>`).join('')}</div>`:'';
 return wrap(`<div class="cal-wrap"><div class="cal-head"><h2>📅 Calendário</h2>${pick}</div>
  <div class="cal-nav"><button type="button" class="csel-btn" onclick="zCalMonth('${prev}')" aria-label="Mês anterior">◀</button><div class="cal-mo">${esc(title)}</div><button type="button" class="csel-btn" onclick="zCalMonth('${next}')" aria-label="Próximo mês">▶</button></div>
  ${d.club?`<p class="sub cal-club">${esc(d.club.name)} · Temporada ${d.season||''}</p>`:''}
  ${nodate?list:`${legend}<div class="cal-grid"><div class="cal-wd">${['DOM','SEG','TER','QUA','QUI','SEX','SÁB'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cal-body">${cells.map(cell).join('')}</div></div>
  <div class="cal-agenda">${agenda||'<p class="sub">Nenhum jogo neste mês.</p>'}</div>
  <p class="sub cal-note">Horário de Brasília · toque em um jogo para ver os detalhes. No mata-mata, “A definir” quer dizer que o adversário ainda não foi definido.</p>`}</div>`);}
async function zCalendario(ym){if(ym&&/^\d{4}-\d{2}$/.test(String(ym)))sessionStorage.zCalYm=ym;sessionStorage.zCalScroll='1';if((location.hash||'').startsWith('#/jogos'))return jogos();location.hash='#/jogos';}
window.zCalendario=zCalendario;
window.zCalMonth=ym=>{sessionStorage.zCalYm=ym;sessionStorage.zCalScroll='1';jogos();};
window.zCalClub=id=>{sessionStorage.zCalClub=id;sessionStorage.zCalScroll='1';if((location.hash||'').startsWith('#/jogos'))jogos();else location.hash='#/jogos';};

// ---------- roteador ----------
window.mercado=sub=>sub==='propostas'?(location.hash==='#/negociacoes'?negociacoes():location.hash='#/negociacoes'):zMercado(sub);

async function zNumeros(){if(!await need('escalacao'))return;if(!OV.me.club_id){app.innerHTML=noClub();return}
 const l=await get(R()+'/lineup');const kit=kitOf(l),cr=myClub(),sq=l.squad||[];
 const row=p=>`<div class="pl">${kpos(p.primary_position)}<div class="i"><b>${esc(p.name)}</b><span>${esc(p.primary_position)} · ${p.age} anos · OVR ${p.overall}</span></div><input type="number" min="1" max="99" id="sn-${p.id}" value="${p.number??''}"></div>`;
 app.innerHTML=`<div class="hero"><div class="kick">Escalação</div><h1>Mudar número</h1><p>Só o técnico do ${esc(cr.name)} edita os números do próprio elenco. De 1 a 99, sem repetir no clube. As cores da camisa são as oficiais do time e não se alteram.</p>
  <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"><a class="btn sec" href="#/escalacao">Voltar à escalação</a><button class="btn" onclick="zSaveShirts()">Salvar números</button></div></div>
 <div class="card kit-edit"><h2 style="margin-top:0">Camisa do clube</h2>
  <div class="kprev"><figure>${shirtSVG(10,kit,0)}<figcaption>Linha</figcaption></figure><figure>${shirtSVG(1,kit,1)}<figcaption>Goleiro</figcaption></figure></div></div>
 <div class="card shirt-list"><h2 style="margin-top:0">Números do elenco</h2>${sq.map(row).join('')||'<p class="sub">Nenhum jogador no elenco.</p>'}</div>`;}
window.zSaveShirts=async()=>{const numbers=[];document.querySelectorAll('input[id^="sn-"]').forEach(el=>{if(el.value!=='')numbers.push({player_id:+el.id.slice(3),number:+el.value});});
 try{await post(R()+'/zc/shirts',{numbers});window.toast?toast('Números salvos'):alert('Números salvos');zNumeros();}catch(e){alert(e.message)}};

const old=window.route;
window.route=function(){try{closeM()}catch(e){}scrollTo(0,0);const m=(location.hash.slice(1)||'/').split('/');const t=m[1]||'';
 const map={'':inicio,inicio,campeonato:()=>{if(m[2]&&typeof COMPS_UI!=='undefined'&&COMPS_UI.some(x=>x.key===m[2]))sessionStorage.zSel=m[2];location.hash='#/jogos';},mercado:()=>zMercado(m[2]),negociacoes,contratacoes:()=>location.hash='#/mercado/contratacoes',escalacao:()=>(m[2]==='numeros'||m[2]==='camisa')?zNumeros():zEscalacao(),emprestimos:()=>location.hash='#/mercado',estatisticas,jogos:()=>jogos(m[2]),calendario:()=>{if(m[2]&&/^\d{4}-\d{2}$/.test(m[2]))sessionStorage.zCalYm=m[2];sessionStorage.zCalScroll='1';location.hash='#/jogos';},tabela:()=>tabela(m[2]),elenco,chaveamento:async()=>{if(!await need('chaveamento'))return;return window.zChave?window.zChave(m[2]):null;},leilao,premiacoes:()=>{location.hash='#/clubes/premiacoes'},clubes:()=>clubes(m[2]),evolucao,central};
 if(t==='ligas'){chrome('');return salas();}
 const OKOLD=['jogo','matamata','bolao','artilharia','como-funciona','clube'];
 if(!map[t]&&!OKOLD.includes(t))return location.hash='#/';
 if(map[t]){const pr=map[t]();if(pr&&pr.catch)pr.catch(e=>{console.error(e);window.zFail&&zFail(e&&e.zNet?null:'Algo deu errado ao abrir esta tela: '+esc(e&&e.message||e))});return pr}
 chrome('');return old();};
route=window.route;window.zBooted=true;if(window.zPendingBoot){window.zPendingBoot=false;route();}
window.zcAtribuir=async(pid,nome)=>{const clube=prompt('Clube para '+nome+' (nome exato do clube):');if(!clube)return;const v=prompt('Valor pago em milhões de € (0 se nenhum):','0');if(v===null)return;
 try{const j=await post(`${R()}/zc/admin/auction/assign`,{player_id:pid,club_name:clube,fee:Math.round((+String(v).replace(',','.')||0)*1e6)});alert(j.player+' agora é do '+j.club);location.reload();}catch(e){alert(e.message)}};
})();

// ---------- calendário do mercado (fase + contagem regressiva) ----------
window.calBox=(cal)=>{cal=cal||window.zOV?.cal;if(!cal)return '';const lb=esc(cal.label||'Leilão');
 if(cal.auction_open)return `<div class="card warn" style="margin:10px 0"><div class="kick">🔨 ${lb}</div><p style="margin:6px 0 0"><b>Leilão aberto</b>${cal.auction_until_txt?` · fecha <b>${esc(cal.auction_until_txt)}</b> (horário de Brasília)`:''}. Lance nos últimos 60 s prorroga o lote. ${cal.state==='market'?`<b class="ok">O mercado continua aberto até ${esc(cal.until_txt)}</b> (Brasília); só os jogadores do leilão não podem ser negociados.`:'O mercado segue a janela normal.'}</p><a class="btn sec" href="#/leilao" style="margin-top:8px">Ir ao leilão</a></div>`;
 if(cal.state==='auction'&&cal.auction_open===false)return `<div class="card warn" style="margin:10px 0"><div class="kick">🔒 Mercado fechado</div><p style="margin:6px 0 0"><b>Leilão encerrado.</b> Abertura do mercado a definir.</p></div>`;
 if(cal.state==='auction')return `<div class="card warn" style="margin:10px 0"><div class="kick">🔨 ${lb}</div><p style="margin:6px 0 0"><b>Leilão aberto</b> · mercado fechado. Lances visíveis: cada novo lance precisa superar o maior. Cada clube leva no máximo 1 jogador. Os admins encerram e o mercado abre por ${cal.hours>=48?cal.hours/24+' dias':cal.hours+' horas'}.</p>${cal.excl_names?.length?`<p class="sub" style="margin:4px 0 0">Não podem dar lance (5 maiores overs): ${cal.excl_names.map(esc).join(', ')}</p>`:''}<a class="btn sec" href="#/leilao" style="margin-top:8px">Ir ao leilão</a></div>`;
 if(cal.state==='market')return `<div class="card" style="margin:10px 0;border-color:#E5E7EB"><div class="kick">🔓 ${esc(cal.mlabel||'Mercado')}</div><p style="margin:6px 0 0"><b class="ok">Mercado aberto até ${esc(cal.until_txt)}</b> (Brasília) · fecha em <b data-until="${cal.until}">…</b></p></div>`;
 if(cal.state==='waiting')return `<div class="card warn" style="margin:10px 0"><div class="kick">🔒 Mercado fechado · leilão bloqueado</div><p style="margin:6px 0 0">${cal.lots?'<a href="#/leilao">Ver os jogadores do leilão</a>. ':''}O <b>${lb}</b> está bloqueado até um administrador desbloquear (${cal.lots}/${cal.lots_max} jogadores escolhidos pelos admins). Depois dele o mercado abre por ${cal.hours>=48?cal.hours/24+' dias':cal.hours+' horas'}.${cal.blocks_rounds?' As rodadas ficam paradas até lá.':''}</p>${cal.excl_names?.length?`<p class="sub" style="margin:4px 0 0">Não poderão dar lance (5 maiores médias dos 18 melhores overs${cal.excl_preview?', prévia':''}): ${cal.excl_names.map(esc).join(', ')}</p>`:''}</div>`;
 return `<div class="card" style="margin:10px 0"><div class="kick">🔒 Mercado fechado</div>${cal.next?`<p class="sub" style="margin:6px 0 0">${esc(cal.next)}</p>`:''}</div>`;};
window.cdTick=()=>{document.querySelectorAll('[data-until]').forEach(el=>{let s=Math.max(0,Math.floor((new Date(el.dataset.until)-Date.now())/1000));if(!s){el.textContent='fechando…';return}const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60;el.textContent=(d?d+'d ':'')+String(h).padStart(2,'0')+'h '+String(m).padStart(2,'0')+'m '+String(x).padStart(2,'0')+'s';});};
if(!window._cdI)window._cdI=setInterval(cdTick,1000);
window.zCal=async a=>{const M={auction_start:'Desbloquear o leilão agora? Os clubes passam a poder dar lances e não dá mais pra adicionar jogadores.',auction_close:'Encerrar o leilão, entregar os jogadores aos maiores lances e ABRIR O MERCADO com prazo?',open_market:'Pular o leilão e abrir o mercado com prazo?',market_close:'Fechar o mercado AGORA, antes do prazo? Negociações em aberto expiram.'};if(!confirm(M[a]))return;
 try{const r=await post(R()+'/zc/admin/cal',{action:a});if(a==='auction_close')alert(`Leilão encerrado: ${r.sold} jogador(es) arrematado(s). Mercado aberto.`);central();}catch(e){alert(e.message)}};
window.calAdmin=cal=>{if(!cal)return '';const b=[];if(cal.state==='waiting'){b.push(`<button class="btn green" onclick="zCal('auction_start')">🔓 Desbloquear leilão</button>`,`<button class="btn sec" onclick="zCal('open_market')">Pular leilão e abrir mercado</button>`);}
 if(cal.state==='auction')b.push(`<button class="btn red" onclick="zCal('auction_close')">Encerrar leilão e abrir mercado</button>`);if(cal.state==='market')b.push(`<button class="btn red" onclick="zCal('market_close')">Fechar mercado agora</button>`);
 return b.length?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${b.join('')}</div>`:'';};

window.zObsRefresh=()=>{if(typeof MS!=='undefined'&&MS.chip==='obs'&&document.getElementById('mres'))zBusca(true);};
window.zDesobs=id=>fetch('/api'+R()+'/market/watch/'+id,{method:'DELETE',headers:H()}).then(r=>{if(!r.ok)throw new Error('Erro ao remover');zBusca(true)}).catch(e=>alert(e.message));

