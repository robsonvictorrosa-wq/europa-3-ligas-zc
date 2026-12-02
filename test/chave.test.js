// Chaveamento visual: estrutura da chave das copas (20) e do mata-mata europeu (30).
const assert=require('assert'),fs=require('fs'),vm=require('vm');
const ctx={window:{},sessionStorage:{},location:{hash:''},history:{replaceState(){}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/../public/chave.js','utf8'),ctx);
const W=ctx.window;
const seeds=Array.from({length:20},(_,i)=>({pos:i+1,club_id:100+i,name:'Clube '+(i+1)}));
const m=W.zChaveBuildModel({key:'cup-pl',kind:'cup',seeds,matches:[]});
assert.strictEqual(JSON.stringify(m.preTies.map(t=>[t.a.name,t.b.name])),JSON.stringify([['Clube 13','Clube 20'],['Clube 14','Clube 19'],['Clube 15','Clube 18'],['Clube 16','Clube 17']]));
assert.strictEqual(m.r16T[0].a.name,'Clube 1');assert.strictEqual(m.r16T[0].b.label,'Vencedor P4');
assert.strictEqual(m.r16T[7].a.name,'Clube 8');assert.strictEqual(m.r16T[7].b.name,'Clube 9');
assert.strictEqual(m.qfT[0].a.label,'Vencedor O1');assert.strictEqual(m.finT.a.label,'Vencedor S1');
// vencedor da preliminar avança para as oitavas
const ms=[{id:1,stage:'prelim',tie:3,leg:1,home:116,away:115,hg:1,ag:0,played:true,home_name:'Clube 17',away_name:'Clube 16'},
 {id:2,stage:'prelim',tie:3,leg:2,home:115,away:116,hg:0,ag:0,played:true,winner:116,home_name:'Clube 16',away_name:'Clube 17'}];
const m2=W.zChaveBuildModel({key:'cup-pl',kind:'cup',seeds,matches:ms});
assert.strictEqual(m2.preTies[3].aggB,1);assert.strictEqual(m2.r16T[0].b.name,'Clube 17');assert.strictEqual(m2.r16T[0].b.seed,'17º');
// europeu: prévia com colocações e lados da chave
const e=W.zChaveBuildModel({key:'ucl',kind:'ucl',matches:[],table:[],lp:{done:false}});
assert.strictEqual(e.preTies.length,8);assert.strictEqual(e.preTies[0].a.label,'9º da fase de liga');assert.strictEqual(e.preTies[0].b.label,'24º da fase de liga');
assert.strictEqual(e.r16T[0].b.label,'Vencedor R8');assert.strictEqual(e.left.r16.map(t=>t.tie).join(),'0,7,3,4');assert.ok(e.finT.single);
const html=W.zChaveHTML({key:'ucl',kind:'ucl',name:'Champions League',matches:[],table:[],lp:{done:false,total:120,played:0}});
assert.ok(html.includes('Mata-mata começa após a fase de liga'));
console.log('ok: chaveamento das copas (preliminar → oitavas) e prévia do mata-mata europeu');
