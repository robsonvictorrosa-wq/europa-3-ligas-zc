const assert=require('assert');
const fs=require('fs');
const path=require('path');
const TT=require('../tactics');
const S=require('../sim');

const EXISTING=[
  '4-3-3','4-3-3 (2 vol e 1 mei)','4-4-2','4-4-2 losango','4-5-1','4-1-4-1',
  '4-2-3-1','4-2-2-2','4-3-1-2','5-3-2','5-4-1','3-4-1-2','3-4-3','3-5-2'
];
const ADDED=['4-1-2-3','5-2-3','4-2-1-3'];

for(const f of EXISTING.concat(ADDED)){
  assert.ok(TT.FORMS[f],'formação '+f+' definida');
  assert.strictEqual(TT.FORMS[f].length,11,f+' tem 11 vagas');
  assert.strictEqual(TT.FORMS[f][0][0],'GOL',f+' começa no goleiro');
  assert.deepStrictEqual(TT.FORMATIONS[f],S.FORMATIONS[f],f+' conta igual no motor');
  const xs=TT.FORMS[f].map(s=>s[1]),ys=TT.FORMS[f].map(s=>s[2]);
  assert.ok(xs.every(x=>x>=0&&x<=100)&&ys.every(y=>y>=0&&y<=100),f+' coordenadas no campo');
  // vagas não se sobrepõem
  const keys=TT.FORMS[f].map(s=>s[1]+','+s[2]);
  assert.strictEqual(new Set(keys).size,11,f+' posições distintas no campinho');
}

for(const f of EXISTING)assert.ok(TT.FORMS[f],'formação já existente permanece: '+f);

// 4-1-2-3: GOL, LE, 2 ZAG, LD, VOL central, 2 MEI lado a lado, PE, ATA, PD
const f4123=TT.FORMS['4-1-2-3'].map(s=>s[0]);
assert.deepStrictEqual(f4123,['GOL','LE','ZAG','ZAG','LD','VOL','MEI','MEI','PE','ATA','PD']);
assert.deepStrictEqual(TT.FORMATIONS['4-1-2-3'],{DEF:4,MID:3,ATT:3});
const slots4123=Object.fromEntries(['VOL','MEI','PE','ATA','PD'].map(pos=>{
  const all=TT.FORMS['4-1-2-3'].filter(s=>s[0]===pos);
  return [pos,all];
}));
assert.strictEqual(slots4123.VOL.length,1);
assert.strictEqual(slots4123.VOL[0][1],50,'VOL centralizado');
assert.ok(slots4123.VOL[0][2]>20&&slots4123.VOL[0][2]<slots4123.MEI[0][2],'VOL na frente dos zagueiros e atrás dos MEI');
assert.strictEqual(slots4123.MEI.length,2);
assert.ok(slots4123.MEI[0][1]<50&&slots4123.MEI[1][1]>50,'MEI lado a lado');
assert.ok(Math.abs(slots4123.MEI[0][2]-slots4123.MEI[1][2])<=4,'MEI na mesma linha');
assert.ok(slots4123.MEI[0][2]<slots4123.ATA[0][2],'MEI à frente do VOL e atrás do ataque');
assert.ok(slots4123.PE[0][1]<slots4123.ATA[0][1]&&slots4123.ATA[0][1]<slots4123.PD[0][1],'trio PE, ATA e PD no ataque');

// 5-2-3: linha de 5 com alas LE e LD, 2 MC, trio de ataque
const f523=TT.FORMS['5-2-3'].map(s=>s[0]);
assert.deepStrictEqual(f523,['GOL','LE','ZAG','ZAG','ZAG','LD','MC','MC','PE','ATA','PD']);
assert.deepStrictEqual(TT.FORMATIONS['5-2-3'],{DEF:5,MID:2,ATT:3});
const def523=TT.FORMS['5-2-3'].slice(1,6);
assert.strictEqual(def523[0][0],'LE');
assert.strictEqual(def523[5-1][0],'LD');
assert.ok(def523[0][1]<def523[1][1]&&def523[4][1]>def523[3][1],'alas nas pontas da linha de 5');

function p(id,pos,ovr){return {id,name:pos+id,primary_position:pos,positions:[pos],overall:ovr};}
const squad4123=[
  p(1,'GOL',80),p(2,'LE',78),p(3,'ZAG',79),p(4,'ZAG',77),p(5,'LD',76),
  p(6,'VOL',81),p(7,'MEI',80),p(8,'MEI',79),p(9,'PE',82),p(10,'ATA',84),p(11,'PD',81),
  p(12,'MC',70),p(13,'ATA',69)
];
const xi=TT.autoXI(squad4123,'4-1-2-3');
assert.strictEqual(xi.length,11);
const lu=TT.lineup(xi,'4-1-2-3',false);
assert.deepStrictEqual(lu.map(z=>z.slot),f4123);
assert.strictEqual(lu.find(z=>z.slot==='VOL').p.id,6);
assert.deepStrictEqual(lu.filter(z=>z.slot==='MEI').map(z=>z.p.id).sort(),[7,8]);
assert.strictEqual(lu.find(z=>z.slot==='PE').p.id,9);
assert.strictEqual(lu.find(z=>z.slot==='ATA').p.id,10);
assert.strictEqual(lu.find(z=>z.slot==='PD').p.id,11);
// encaixe natural nas vagas pedidas
for(const z of lu)assert.ok(z.fit>=.97,'encaixe da vaga '+z.slot);

const squad523=[
  p(21,'GOL',80),p(22,'LE',77),p(23,'ZAG',79),p(24,'ZAG',78),p(25,'ZAG',76),p(26,'LD',75),
  p(27,'MC',80),p(28,'MC',79),p(29,'PE',81),p(30,'ATA',83),p(31,'PD',80),
  p(32,'VOL',70)
];
const lu523=TT.lineup(TT.autoXI(squad523,'5-2-3'),'5-2-3',false);
assert.deepStrictEqual(lu523.map(z=>z.slot),f523);
assert.deepStrictEqual(lu523.filter(z=>z.slot==='MC').map(z=>z.p.id).sort(),[27,28]);
assert.strictEqual(lu523.find(z=>z.slot==='LE').p.id,22);
assert.strictEqual(lu523.find(z=>z.slot==='LD').p.id,26);
for(const z of lu523)assert.ok(z.fit>=.97,'encaixe 5-2-3 '+z.slot);


// 4-2-1-3: GOL, LE, 2 ZAG, LD, VOL e MC lado a lado, MEI central, PE, ATA, PD
const f4213=TT.FORMS['4-2-1-3'].map(s=>s[0]);
assert.deepStrictEqual(f4213,['GOL','LE','ZAG','ZAG','LD','VOL','MC','MEI','PE','ATA','PD']);
assert.deepStrictEqual(TT.FORMATIONS['4-2-1-3'],{DEF:4,MID:3,ATT:3});
const vol4213=TT.FORMS['4-2-1-3'].find(s=>s[0]==='VOL');
const mc4213=TT.FORMS['4-2-1-3'].find(s=>s[0]==='MC');
const mei4213=TT.FORMS['4-2-1-3'].find(s=>s[0]==='MEI');
assert.ok(vol4213[1]<50&&mc4213[1]>50,'VOL e MC lado a lado');
assert.ok(Math.abs(vol4213[2]-mc4213[2])<=4,'VOL e MC na mesma linha, na frente da zaga');
assert.strictEqual(mei4213[1],50,'MEI centralizado');
assert.ok(mei4213[2]>vol4213[2],'MEI mais à frente do VOL/MC');
const att4213=Object.fromEntries(['PE','ATA','PD'].map(pos=>[pos,TT.FORMS['4-2-1-3'].find(s=>s[0]===pos)]));
assert.ok(att4213.PE[1]<att4213.ATA[1]&&att4213.ATA[1]<att4213.PD[1],'trio PE, ATA e PD no ataque');
const squad4213=[
  p(41,'GOL',80),p(42,'LE',78),p(43,'ZAG',79),p(44,'ZAG',77),p(45,'LD',76),
  p(46,'VOL',81),p(47,'MC',80),p(48,'MEI',79),p(49,'PE',82),p(50,'ATA',84),p(51,'PD',81),
  p(52,'MEI',70)
];
const lu4213=TT.lineup(TT.autoXI(squad4213,'4-2-1-3'),'4-2-1-3',false);
assert.deepStrictEqual(lu4213.map(z=>z.slot),f4213);
assert.strictEqual(lu4213.find(z=>z.slot==='VOL').p.id,46);
assert.strictEqual(lu4213.find(z=>z.slot==='MC').p.id,47);
assert.strictEqual(lu4213.find(z=>z.slot==='MEI').p.id,48);
for(const z of lu4213)assert.ok(z.fit>=.97,'encaixe 4-2-1-3 '+z.slot);

// motor aceita as formações novas
const T={club_id:1,xi,formation:'4-1-2-3',tactics:TT.DEF_TAC,form:null,slotted:false};
const st=S.teamStrength(T);
for(const k of ['GK','DEF','MID','ATT'])assert.ok(st[k]>50,'força 4-1-2-3 '+k);
const res=S.playMatch(T,{...T,club_id:2,xi:TT.autoXI(squad523,'5-2-3'),formation:'5-2-3'},()=>0.4);
assert.ok(res.xg&&res.xg.length===2,'simulação com as formações novas');

// a lista da API sai de S.FORMATIONS, então as novas entram no seletor
const season=fs.readFileSync(path.join(__dirname,'../season.js'),'utf8');
assert.match(season,/formations:Object\.keys\(S\.FORMATIONS\)/);
assert.match(season,/if\(!S\.FORMATIONS\[f\]\)throw fail\('Formação inválida'\)/);

const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v25'/);

console.log('ok: formações 4-1-2-3, 5-2-3 e 4-2-1-3, auto-escalação e cache e3-v25');
