// A tela "Escolha onde fazer sua carreira" não pode aparecer, mesmo se a rota antiga rodar antes do zc.js.
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const appSrc=fs.readFileSync(path.join(root,'public/app.js'),'utf8');
const mpSrc=fs.readFileSync(path.join(root,'public/mp.js'),'utf8');
const zcSrc=fs.readFileSync(path.join(root,'public/zc.js'),'utf8');
assert.doesNotMatch(appSrc.replace(/\/\/[^\n]*/g,''),/Escolha onde fazer sua carreira/);
assert.doesNotMatch(appSrc,/Ligas masculinas/);
assert.match(appSrc,/zPendingBoot/);
assert.match(mpSrc,/zBootStart/);
assert.match(zcSrc,/if\(window\.zPendingBoot\)/);

const appEl={innerHTML:''};
let leaguesHit=0;
const ctx={
 window:{zBooted:false},location:{hash:'#/'},
 document:{querySelector:s=>s==='#app'?appEl:null},
 console,ME:null
};
vm.createContext(ctx);
vm.runInContext(`
 const app=document.querySelector('#app');
 let ME=null;
 async function whoami(){ME={nick:'Robson'};return {user:ME}}
 function loginView(){app.innerHTML='LOGIN'}
`,ctx);
const start=appSrc.indexOf('const zWait=');
const end=appSrc.indexOf('async function liga');
assert.ok(start>=0&&end>start);
vm.runInContext(appSrc.slice(start,end),ctx);
ctx.home().then(()=>{
 assert.doesNotMatch(appEl.innerHTML,/Escolha onde fazer sua carreira|Ligas masculinas|55 ligas/i);
 assert.match(appEl.innerHTML,/Carregando/);
 console.log('ok: rota antiga não abre a escolha de 55 ligas; mostra Carregando…');
}).catch(e=>{console.error(e);process.exit(1)});
