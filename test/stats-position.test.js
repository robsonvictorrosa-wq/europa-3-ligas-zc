// Estatísticas: filtro de posição (posição principal do cadastro), grupos + posições, ranking original, travado em GOL nos tipos de goleiro.
const assert=require('assert'),fs=require('fs'),path=require('path');
const js=fs.readFileSync(path.join(__dirname,'../public/zc.js'),'utf8');
assert.ok(js.includes('Todas as posições'),'opção Todas as posições');
assert.ok(js.includes('<optgroup label="Grupos">')&&js.includes('<optgroup label="Posições">'),'duas partes: grupos e posições');
assert.ok(js.includes('sessionStorage.zEstPos'),'guarda a posição no sessionStorage');
assert.ok(js.includes('${estPosSelect()}<div class="est-q">'),'select de posição entre clube e busca');
const grab=re=>{const m=js.match(re);assert.ok(m,'trecho '+re);return m[0];};
const secp=grab(/const SECP=\{[^}]+\};/);
const parts=[secp,
 grab(/const EST_POS_GROUPS=.*?;\n/),
 grab(/const EST_POS_LIST=.*?;\n/),
 grab(/const EST_POS_ALIAS=.*?;\n/),
 grab(/function estPosNorm\(p\)\{.*?\}\n/),
 grab(/function estPosOk\(pos,sel\)\{.*?\}\n/)].join('');
const {estPosOk}=new Function(parts+';return {estPosOk};')();
assert.ok(estPosOk('ZAG','ZAG'));
assert.ok(!estPosOk('LD','ZAG'));
assert.ok(estPosOk('LD','g:DEF')&&estPosOk('LE','g:DEF')&&estPosOk('ZAG','g:DEF'));
assert.ok(!estPosOk('VOL','g:DEF'));
assert.ok(estPosOk('MEI','g:MID')&&estPosOk('MD','g:MID'));
assert.ok(estPosOk('PD','g:ATT')&&estPosOk('ATA','g:ATT'));
assert.ok(estPosOk('GOL','g:GK')&&estPosOk('GK','g:GK'));
assert.ok(!estPosOk('ATA','g:GK'));
assert.ok(estPosOk('ATA',''));
console.log('stats-position ok');
