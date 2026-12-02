/* Chaveamento visual "Caminho até a final": copas nacionais e mata-mata europeu. */
(function(){
const CK_LIST=[{key:'cup-pl',short:'FA Cup'},{key:'cup-ll',short:'Copa del Rey'},{key:'cup-sa',short:'Coppa Italia'},{key:'ucl',short:'Champions'},{key:'el',short:'Europa League'}];
const ck_esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ck_badge=n=>{if(!n)return '<span class="badge ck-nob">?</span>';if(window.zBadge)return window.zBadge(n);
 let h=0;for(const c of String(n))h=(h*31+c.charCodeAt(0))%360;return `<span class="badge" style="background:hsl(${h},55%,32%)">${ck_esc(String(n).slice(0,3).toUpperCase())}</span>`;};
const ck_short=n=>String(n||'').replace(/^Manchester United$/,'Man Utd').replace(/^Manchester City$/,'Man City').replace(/^Atlético de Madrid$/,'Atlético').replace(/^(AFC|FC|SSC|SS|AS|AC|US|RC|RCD|CA|R\.|D\.) /,'').replace(/ (FC|CF|UD|CFC|Calcio|1907|BC)$/,'');
const STAGE_TXT={prelim:'Preliminar',playoff:'Repescagem',r16:'Oitavas',qf:'Quartas',sf:'Semifinal',final:'Final'};

// Taça ilustrada própria (SVG). Se existir /img/tacas/<key>.webp, a foto aparece no lugar.
let ckN=0;
function trophySVG(kind){
 const big=kind==='ucl',u='ck'+(++ckN);
 return `<svg class="ck-svg" viewBox="0 0 120 170" aria-hidden="true"><defs>
 <linearGradient id="${u}g" x1="0" x2="1"><stop offset="0" stop-color="#8a5a00"/><stop offset=".35" stop-color="#ffe27a"/><stop offset=".55" stop-color="#f5c542"/><stop offset="1" stop-color="#9a6400"/></linearGradient>
 <linearGradient id="${u}s" x1="0" x2="1"><stop offset="0" stop-color="#7d8aa3"/><stop offset=".45" stop-color="#f4f7fb"/><stop offset="1" stop-color="#7d8aa3"/></linearGradient></defs>
 <g fill="${kind==='ucl'||kind==='el'?`url(#${u}s)`:`url(#${u}g)`}" stroke="#3b2a00" stroke-opacity=".35" stroke-width="1">
 ${big?'<path d="M22 30c-18 0-22 30-6 44 7 6 15 8 22 8l2-8c-6 0-12-2-16-6-10-9-8-30 2-30z"/><path d="M98 30c18 0 22 30 6 44-7 6-15 8-22 8l-2-8c6 0 12-2 16-6 10-9 8-30-2-30z"/>'
  :'<path d="M28 34c-14 0-16 22-4 30 5 3 10 4 14 4l1-7c-4 0-7-1-10-3-6-5-5-17 1-17z"/><path d="M92 34c14 0 16 22 4 30-5 3-10 4-14 4l-1-7c4 0 7-1 10-3 6-5 5-17-1-17z"/>'}
 <path d="M30 18h60c0 40-6 62-22 72v18h-16V90C36 80 30 58 30 18z"/>
 <rect x="44" y="106" width="32" height="8" rx="2"/>
 <path d="M38 116h44l6 30H32z"/>
 <rect x="28" y="146" width="64" height="10" rx="2"/></g>
 <path d="M40 24c2 26 6 44 16 56" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>
 <g fill="#fff8d0"><circle cx="60" cy="8" r="2"/><circle cx="18" cy="16" r="1.4"/><circle cx="104" cy="14" r="1.6"/></g></svg>`;}
function trophy(key,kind){return `<div class="ck-trophy"><img src="/img/tacas/${key}.webp" alt="Taça" onerror="this.remove()" onload="this.parentNode.classList.add('photo')">${trophySVG(kind)}</div>`;}

// ---------- modelo da chave ----------
function buildModel(d){
 const isCup=d.kind==='cup',ms=d.matches||[];
 const seeds=d.seeds||[];
 const lpDone=!!d.lp?.done,table=d.table||[];
 const posTeam=n=>{ // time na posição n
  if(isCup){const s=seeds[n-1];return s?{id:s.club_id,name:s.name,seed:n+'º'}:{label:n+'º',seed:n+'º'};}
  const t=table.find(x=>x.pos===n);
  if(lpDone&&t)return {id:t.club_id,name:t.name,seed:n+'º'};
  return {label:n+'º da fase de liga',seed:n+'º',prov:t?t.name:null};};
 let pre,preName,preCode,r16,qf,sf,leftR16,rightR16,leftQF,rightQF;
 if(isCup){
  pre=seeds.length===18?[[15,18],[16,17]]:[[13,20],[14,19],[15,18],[16,17]];
  const np=pre.length;
  r16=np===2?[[1,'P1'],[2,'P0'],[3,14],[4,13],[5,12],[6,11],[7,10],[8,9]]:[[1,'P3'],[2,'P2'],[3,'P1'],[4,'P0'],[5,12],[6,11],[7,10],[8,9]];
  qf=[[0,1],[2,3],[4,5],[6,7]];sf=[[0,1],[2,3]];
  leftR16=[0,1,2,3];rightR16=[4,5,6,7];leftQF=[0,1];rightQF=[2,3];
  preName='prelim';preCode='P';
 }else{
  pre=[];for(let i=0;i<8;i++)pre.push([9+i,24-i]);
  r16=[];for(let i=0;i<8;i++)r16.push([i+1,'P'+(7-i)]);
  qf=[[0,7],[3,4],[1,6],[2,5]];sf=[[0,1],[2,3]];
  leftR16=[0,7,3,4];rightR16=[1,6,2,5];leftQF=[0,1];rightQF=[2,3];
  preName='playoff';preCode='R';
 }
 const codes={[preName]:preCode,r16:'O',qf:'Q',sf:'S',final:'F'};
 const T={};
 const legsOf=(st,tie)=>ms.filter(m=>m.stage===st&&(+m.tie||0)===tie).sort((a,b)=>(a.leg||0)-(b.leg||0));
 function mkTie(st,tie,slotA,slotB){
  const legs=legsOf(st,tie);let a=slotA,b=slotB;
  if(legs.length){const ref=legs.find(l=>l.leg===2)||legs[0];
   const seedOf=id=>[slotA,slotB].find(x=>x&&x.id===id)?.seed||null;
   a={id:ref.home,name:ref.home_name,seed:seedOf(ref.home)};b={id:ref.away,name:ref.away_name,seed:seedOf(ref.away)};}
  const w=legs.find(l=>l.winner);const single=st==='final'&&legs.length===1&&(legs[0].neutral||!isCup);
  const goals=id=>legs.map(l=>l.played?(l.home===id?l.hg:l.ag):null);
  const ga=a.id?goals(a.id):[],gb=b.id?goals(b.id):[];
  const sum=x=>x.reduce((s,v)=>s+(v||0),0);const anyPlayed=legs.some(l=>l.played);
  const t={stage:st,tie,code:codes[st]+(tie+1),a,b,legs,single,played:anyPlayed,
   ga,gb,aggA:anyPlayed?sum(ga):null,aggB:anyPlayed?sum(gb):null,winner:w?w.winner:null,pens:w?w.pens:(legs.find(l=>l.pens)||{}).pens||null,
   partial:anyPlayed&&legs.some(l=>!l.played)};
  T[st+tie]=t;return t;}
 const winSlot=(st,tie)=>{const t=T[st+tie];if(t&&t.winner){const s=t.winner===t.a.id?t.a:t.b;return {id:s.id,name:s.name,seed:s.seed};}
  return {label:'Vencedor '+codes[st]+(tie+1)};};
 const preTies=pre.map((p,i)=>mkTie(preName,i,posTeam(p[0]),posTeam(p[1])));
 const slot=x=>typeof x==='number'?posTeam(x):winSlot(preName,+String(x).slice(1));
 const r16T=r16.map((p,i)=>mkTie('r16',i,slot(p[0]),slot(p[1])));
 const qfT=qf.map((p,i)=>mkTie('qf',i,winSlot('r16',p[0]),winSlot('r16',p[1])));
 const sfT=sf.map((p,i)=>mkTie('sf',i,winSlot('qf',p[0]),winSlot('qf',p[1])));
 const finT=mkTie('final',0,winSlot('sf',0),winSlot('sf',1));
 if(!isCup)finT.single=true;
 let champ=d.comp?.champion?{id:d.comp.champion,name:d.comp.champion_name}:null;
 if(!champ&&finT.winner)champ=finT.winner===finT.a.id?finT.a:finT.b;
 return {isCup,preName,preTies,r16T,qfT,sfT,finT,champ,
  left:{r16:leftR16.map(i=>r16T[i]),qf:leftQF.map(i=>qfT[i]),sf:[sfT[0]]},
  right:{r16:rightR16.map(i=>r16T[i]),qf:rightQF.map(i=>qfT[i]),sf:[sfT[1]]}};
}

// ---------- HTML ----------
function rowHTML(t,side){
 const s=side==='a'?t.a:t.b,g=side==='a'?t.ga:t.gb,agg=side==='a'?t.aggA:t.aggB;
 const win=t.winner&&s.id&&t.winner===s.id,lose=t.winner&&s.id&&t.winner!==s.id;
 const name=s.name?`<span title="${ck_esc(s.name)}">${ck_esc(ck_short(s.name))}</span>`:`<i>${ck_esc(s.label||'A definir')}</i>`;
 const prov=s.prov?`<small class="ck-prov">hoje: ${ck_esc(s.prov)}</small>`:'';
 const cells=t.single?`<b class="ck-ag">${t.played?(g[0]??''):''}</b>`
  :t.legs.length||t.played?t.legs.map((l,i)=>`<span class="ck-sc"${l.id?` onclick="event.stopPropagation();location.hash='#/jogo/${l.id}'"`:''}>${g[i]??'·'}</span>`).join('')+`<b class="ck-ag">${agg??''}</b>`:'';
 return `<div class="ck-row${win?' win':''}${lose?' lose':''}${s.name?'':' tbd'}">${s.seed?`<span class="ck-seed">${ck_esc(s.seed)}</span>`:'<span class="ck-seed e"></span>'}${s.name?ck_badge(s.name):'<span class="badge ck-nob"></span>'}<span class="ck-nm">${name}${prov}</span>${cells}</div>`;}
function tieHTML(t,opts={}){
 const head=t.single?'jogo único':(t.legs.length||t.played?'ida · volta · agr.':'ida e volta');
 const done=!!t.winner;
 const foot=t.pens?`<div class="ck-foot">pênaltis ${ck_esc(t.pens)}</div>`:t.partial?'<div class="ck-foot">agregado parcial</div>':'';
 const link=t.legs[0]?.id?` onclick="location.hash='#/jogo/${t.legs[0].id}'" role="link"`:'';
 return `<div class="ck-tie${done?' done':''}${opts.cls?' '+opts.cls:''}"${link}><div class="ck-lab"><b>${t.code}</b><span>${head}</span></div>${rowHTML(t,'a')}${rowHTML(t,'b')}${foot}</div>`;}
function col(ties,cls,title){
 const pairs=[];if(ties.length>1)for(let i=0;i<ties.length;i+=2)pairs.push(ties.slice(i,i+2));else pairs.push(ties);
 return `<div class="ck-col ${cls}"><div class="ck-h">${title}</div><div class="ck-body">${pairs.map(p=>`<div class="ck-pair${p.length>1?' two':''}">${p.map(t=>`<div class="ck-cell">${tieHTML(t)}</div>`).join('')}</div>`).join('')}</div></div>`;}
function centerHTML(m,d){
 const ch=m.champ;
 return `<div class="ck-center"><div class="ck-h">Final</div>${trophy(d.key,d.kind)}${tieHTML(m.finT,{cls:'final'})}${ch?`<div class="ck-champ">🏆 Campeão<b>${ck_esc(ch.name)}</b></div>`:''}</div>`;}
function html(d){
 const m=buildModel(d);
 const preTitle=m.isCup?'Preliminar':'Repescagem';
 const preSub=m.isCup?(d.seeds?.length===18?'15º a 18º da liga · vencedores pegam 1º e 2º nas oitavas':'13º a 20º da liga · vencedores pegam 1º a 4º nas oitavas'):'9º a 24º da fase de liga · vencedores pegam 1º a 8º nas oitavas';
 const preWrap=`<section class="ck-pre"><div class="ck-st">${preTitle}<small>${preSub}</small></div><div class="ck-pre-grid">${m.preTies.map(t=>tieHTML(t)).join('')}</div></section>`;
 const desk=`<div class="ck-scroll"><div class="ck-br">${col(m.left.r16,'L r16','Oitavas')}${col(m.left.qf,'L qf','Quartas')}${col(m.left.sf,'L sf','Semi')}${centerHTML(m,d)}${col(m.right.sf,'R sf','Semi')}${col(m.right.qf,'R qf','Quartas')}${col(m.right.r16,'R r16','Oitavas')}</div></div>`;
 const sec=(title,a,b)=>`<section class="ck-msec"><div class="ck-st">${title}</div>${b?`<div class="ck-side">Lado A</div>${a.map(t=>tieHTML(t)).join('')}<div class="ck-side">Lado B</div>${b.map(t=>tieHTML(t)).join('')}`:a.map(t=>tieHTML(t)).join('')}</section>`;
 const mob=`<div class="ck-mob"><div class="ck-mfinal">${trophy(d.key,d.kind)}<div class="ck-mfin">${tieHTML(m.finT,{cls:'final'})}${m.champ?`<div class="ck-champ">🏆 Campeão<b>${ck_esc(m.champ.name)}</b></div>`:''}</div></div>
  ${sec('Oitavas de final',m.left.r16,m.right.r16)}${sec('Quartas de final',m.left.qf,m.right.qf)}${sec('Semifinais',m.left.sf,m.right.sf)}</div>`;
 return {m,preWrap,desk,mob};
}
function selector(cur){return `<div class="ck-sel">${CK_LIST.map(x=>`<a class="${x.key===cur?'on':''}" href="#/chaveamento/${x.key}">${ck_esc(x.short)}</a>`).join('')}</div>`;}
function legend(d){return d.kind==='cup'?'Todas as fases em ida e volta, inclusive a final. O número ao lado do time é a colocação de cabeça de chave.'
 :'Ida e volta até a semifinal; final em jogo único. O número ao lado do time é a colocação na fase de liga.';}
window.zChaveHTML=function(d){
 const {preWrap,desk,mob}=html(d);
 const lpWait=d.kind!=='cup'&&!d.lp?.done;
 const n=d.lp?.played||0,tot=d.lp?.total||0;
 const warn=lpWait?`<div class="ck-warn"><b>Mata-mata começa após a fase de liga</b><span>${tot?`${n} de ${tot} jogos da fase de liga disputados. `:''}Prévia da chave com as colocações: 1º a 8º direto nas oitavas, 9º a 24º na repescagem e 25º a 30º eliminados.${n?' Os nomes em "hoje" são a classificação atual.':''}</span></div>`:'';
 return `<div class="ck-poster${lpWait?' preview':''}">${selector(d.key)}<div class="ck-title"><small>${ck_esc(d.name)}${d.season?` · Temporada ${ck_esc(d.season)}`:''}</small><h1>Caminho até a final</h1></div>${warn}${preWrap}${desk}${mob}<p class="ck-legend">${legend(d)}</p></div>`;};
window.zChave=async function(key){
 const k=CK_LIST.some(x=>x.key===key)?key:(sessionStorage.zChave||'cup-pl');sessionStorage.zChave=k;
 if(k!==key&&location.hash!=='#/chaveamento/'+k){history.replaceState(null,'','#/chaveamento/'+k);}
 let d;try{d=await get(`/rooms/${ROOM}/zc/chave/${k}`);}catch(e){app.innerHTML=`<div class="card empty"><b>Erro ao carregar o chaveamento</b>${ck_esc(e.message)}</div>`;return;}
 app.innerHTML=window.zChaveHTML(d);
};
window.zChaveBuildModel=buildModel;
})();
