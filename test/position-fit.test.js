const assert=require('assert');
const fs=require('fs');
const path=require('path');
const TT=require('../tactics');

function p(id,primary,positions,ovr){
  return {id,name:'P'+id,primary_position:primary,positions:positions||[primary],overall:ovr||80,stats:{defense:70,passing:75,shooting:60,dribbling:70,pace:70,physical:72}};
}
const inPos=f=>f>=.97;

// Bouaddi: VOL e MC na zaga = fora de posição
const bouaddi=p(1,'VOL',['VOL','MC'],80);
assert.ok(inPos(TT.fit(bouaddi,'VOL')),'Bouaddi no VOL está na posição');
assert.ok(inPos(TT.fit(bouaddi,'MC')),'Bouaddi também joga de MC, então no MC está na posição');
assert.ok(!inPos(TT.fit(p(11,'VOL',['VOL']),'MC')),'VOL puro no MC não é equivalência (só MC→VOL é 1)');
assert.ok(!inPos(TT.fit(bouaddi,'ZAG')),'Bouaddi VOL/MC na ZAG é fora de posição');
assert.ok(TT.fit(bouaddi,'ZAG')<0.97);
// a média do setor escondia o problema: 3 zagueiros naturais + 1 VOL ainda dava ≥0,97
const defAvg=(1+1+1+TT.fit(bouaddi,'ZAG'))/4;
assert.ok(defAvg>=.97,'reproduz o bug da média do setor');
assert.strictEqual([1,1,1,TT.fit(bouaddi,'ZAG')].every(inPos),false,'o aviso usa todos na posição, não a média');
// penalidade do motor continua a mesma (OVR × (1-(1-fit)*0,55))
const ev=TT.effective(bouaddi,'ZAG');
const m=1-(1-TT.fit(bouaddi,'ZAG'))*.55;
assert.strictEqual(ev.overall,Math.round(80*m),'penalidade de over fora da posição se mantém');
assert.ok(ev.overall<80);

// Totti (lenda MEI/ATA) na zaga também é fora de posição; as posições dele estão certas
const totti=p(10,'MEI',['MEI','ATA'],89);
assert.ok(!inPos(TT.fit(totti,'ZAG')),'Totti MEI/ATA na ZAG é fora de posição');

// equivalências que já eram regra
assert.strictEqual(TT.fit(p(2,'MC',['MC']),'VOL'),1,'MC pode jogar de VOL');
assert.ok(inPos(TT.fit(p(3,'LD',['LD']),'ADD'))&&Math.abs(TT.fit(p(3,'LD',['LD']),'ADD')-0.99)<1e-9,'LD ≈ ADD');
assert.ok(inPos(TT.fit(p(4,'LE',['LE']),'ADE'))&&Math.abs(TT.fit(p(4,'LE',['LE']),'ADE')-0.99)<1e-9,'LE ≈ ADE');
assert.ok(inPos(TT.fit(p(5,'ADD',['ADD']),'LD')));
assert.ok(inPos(TT.fit(p(6,'ADE',['ADE']),'LE')));
// PE/ME e PD/MD NÃO são equivalência total (ficam abaixo de 0,97)
assert.ok(!inPos(TT.fit(p(7,'PE',['PE']),'ME')),'PE no ME não conta como na posição');
assert.ok(!inPos(TT.fit(p(8,'MD',['MD']),'PD')),'MD no PD não conta como na posição');
assert.ok(inPos(TT.fit(p(9,'ZAG',['ZAG']),'ZAG')));

const ui=fs.readFileSync(path.join(__dirname,'../public/zc.js'),'utf8');
assert.match(ui,/const ok=a\.every\(f=>f>=\.97\)/,'aviso do setor exige todos na posição');
assert.doesNotMatch(ui,/const ok=v>=\.97/);
assert.match(ui,/p&&f<\.97\?'off':''/,'kit individual já marca fora de posição');
assert.match(ui,/sl==='VOL'&&pp==='MC'\)return 1/,'MC→VOL no front');
assert.match(ui,/sl==='ADD'&&pp==='LD'[\s\S]*return \.99/,'LD/ADD e LE/ADE no front, iguais ao back');

const season=fs.readFileSync(path.join(__dirname,'../season.js'),'utf8');
assert.match(season,/ON CONFLICT\(room_id,club_id\) DO UPDATE SET formation=\$3,starters=\$4/,'salvar escalação não reescreve os titulares');

const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v46'/);

console.log('ok: Bouaddi VOL/MC na ZAG fica fora de posição; equivalências antigas e penalidade se mantêm; cache e3-v46');
