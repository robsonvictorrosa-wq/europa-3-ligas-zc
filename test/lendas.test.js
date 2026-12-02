const assert=require('assert');
const fs=require('fs');
const path=require('path');
const L=require('../lendas');
const VAL=require('../value');
const EVO=require('../evolution');
const A=require('../agenda');

const rows=L.list();
assert.strictEqual(rows.length,33);
assert.strictEqual(rows[0].id,98000001);
assert.strictEqual(rows[32].id,98000033);
assert.strictEqual(new Set(rows.map(p=>p.name)).size,33);
const want=[['Gianluigi Buffon','GOL',91],['Iker Casillas','GOL',90],['Guillermo Ochoa','GOL',85],['Marcelo','LE',88],['Jordi Alba','LE',88],['Filipe Luís','LE',85],['César Azpilicueta','LD',86],['Kyle Walker','LD',85],['Serge Aurier','LD',83],['Gerard Piqué','ZAG',88],['Giorgio Chiellini','ZAG',88],['Pepe','ZAG',88],['Vincent Kompany','ZAG',87],['Miranda','ZAG',86],['Dante','ZAG',84],['Sergio Busquets','VOL',89],['Fernandinho','VOL',87],['Yaya Touré','VOL',86],['Toni Kroos','MC',90],['Frank Lampard','MC',88],['Bastian Schweinsteiger','MC',87],['Kaká','MEI',90],['Francesco Totti','MEI',89],['Mesut Özil','MEI',88],['Eden Hazard','PE',89],['Franck Ribéry','PE',89],['Denílson','PE',85],['Gareth Bale','PD',89],['Arjen Robben','PD',89],['Nani','PD',86],['Thierry Henry','ATA',90],['Zlatan Ibrahimović','ATA',89],['Didier Drogba','ATA',88]];
want.forEach((w,i)=>{assert.strictEqual(rows[i].name,w[0]);assert.strictEqual(rows[i].primary_position,w[1]);assert.strictEqual(rows[i].overall,w[2]);assert.strictEqual(rows[i].potential,w[2]);assert.strictEqual(rows[i].age,33);assert.strictEqual(rows[i].is_legend,1);assert.strictEqual(rows[i].market_value,VAL({overall:w[2],potential:w[2],age:33,is_legend:1}));assert.ok(rows[i].min_bid===L.defMin(rows[i]));assert.ok(EVO.frozen(rows[i]));assert.strictEqual(EVO.gain(rows[i],8,8,()=>0.5),0);assert.strictEqual(VAL.capOverall(rows[i],99),rows[i].overall);});

const ag=L.preAgenda();
assert.strictEqual(ag.paused,false);
assert.strictEqual(ag.auction_start,'2026-11-30T12:00:00-03:00');
assert.strictEqual(ag.auction_close,'2026-11-30T19:30:00-03:00');
assert.strictEqual(ag.market_open,'2026-11-30T20:00:00-03:00');
const file=JSON.parse(fs.readFileSync(path.join(__dirname,'../config/agenda.json'),'utf8'));
assert.strictEqual(file.auction_close,ag.auction_close);
assert.strictEqual(file.market_open,ag.market_open);
assert.strictEqual(file.paused,false);

const extras=fs.readFileSync(path.join(__dirname,'../extras.js'),'utf8');
assert.match(extras,/interval '60 seconds'/);
assert.match(extras,/else if\(l\.closes_at\)\{const \[x\]=\(await c\.query\("UPDATE auction_lots SET closes_at=now\(\)\+interval '60 seconds'/);
assert.match(extras,/prorrogação de 60 s/);
assert.match(extras,/O leilão ainda não abriu/);
assert.match(extras,/throw fail\(AR\.UNBID_ERR\)/);
assert.match(extras,/const chk=AR\.canBid/);
const bidSrc=extras.split("/zc/auction/bid'")[1].split("/zc/auction/unbid'")[0];
assert.doesNotMatch(bidSrc,/capChk|4x o valor/);

const ui=fs.readFileSync(path.join(__dirname,'../public/zc.js'),'utf8');
assert.match(ui,/Lenda/);
assert.match(ui,/O lance não pode ser removido/);
assert.match(ui,/no máximo 1 lenda/);
assert.doesNotMatch(ui,/>Remover lance</);

const sw=fs.readFileSync(path.join(__dirname,'../public/sw.js'),'utf8');
assert.match(sw,/const V='e3-v15'/);

console.log('ok: 33 lendas, idade 33 sem evolução, leilão 12:00–19:30, mercado 20:00, timer 60s, sem teto de lance');
