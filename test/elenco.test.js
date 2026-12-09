// Aba Elenco: endpoint de estatísticas por jogador (mesma regra das Estatísticas) e tela no menu.
const assert=require('assert'),fs=require('fs'),path=require('path');
const SQ=require('../stats-query');
const js=fs.readFileSync(path.join(__dirname,'../public/zc.js'),'utf8'),ex=fs.readFileSync(path.join(__dirname,'../extras.js'),'utf8');
assert.ok(js.includes("['elenco','👥','Elenco']"),'aba Elenco no menu');
assert.ok(js.includes('href="#/elenco"'),'quadro Elenco no Menu');
assert.ok(js.includes('/zc/elenco?club='),'tela chama o endpoint');
assert.ok(js.includes('Temporada (todas as competições)'),'filtro Temporada');
assert.ok(ex.includes("/zc/elenco'"),'rota /zc/elenco existe');
// jogos sem sofrer gols vale para qualquer posição; gol sofrido só conta enquanto o jogador estava em campo
const home={id:1,pos:'ATA'},dm={id:2,pos:'VOL'},sub={id:3,pos:'ZAG',in:60},gk={id:9,pos:'GOL'};
const m=(hg,ag,events)=>({comp_id:1,home:10,away:20,hg,ag,details:{lineups:{home:[home,dm,sub,gk],away:[]},ratings:{1:8,2:6,3:7,9:7},events}});
const ms=[m(2,0,[{scorer:1,club:10},{scorer:1,club:10}]),m(1,1,[{scorer:1,club:10},{scorer:77,club:20,min:30}]),m(3,1,[{scorer:77,club:20,min:20}])];
const out=SQ.summarizeStats(ms,{curClub:()=>10,pname:id=>'J'+id,posOf:id=>({1:'ATA',2:'VOL',3:'ZAG',9:'GOL'})[id],cname:()=>'C',club:10},{full:true});
const by=Object.fromEntries(out.full.map(p=>[p.id,p]));
assert.strictEqual(by[1].cs,1,'atacante: 1 jogo sem sofrer gols');
assert.strictEqual(by[2].cs,1);
assert.strictEqual(by[3].cs,3,'zagueiro que entrou aos 60: os gols sofridos aos 20 e aos 30 não contam contra ele');
assert.strictEqual(by[9].cs,1);
assert.strictEqual(by[9].clean,by[9].cs,'goleiro: mesma regra das Estatísticas');
assert.strictEqual(by[1].goals,3);
assert.ok(SQ.buildStatsMatchQuery({all:true,roomId:1,season:1,compId:null,stage:''}).sql.includes('m.comp_id'),'consulta devolve comp_id');
const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v54'/);
console.log('ok: aba Elenco, jogos sem sofrer gols para todas as posições, cache e3-v54');
