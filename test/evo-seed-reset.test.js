const assert=require('assert');
const fs=require('fs');
const path=require('path');
const E=require('../evolution');
const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');

// 14/12/2026: o boot não pode regravar o over evoluído dos jogadores do leilão surpresa nem dos criados
for(const f of ['leilao-surpresa.js','created-players.js']){
  const src=rd(f);const seed=src.split('async function seedRoom(')[1].split('\n}')[0];
  assert.match(seed,/INSERT INTO room_players/,f);
  assert.match(seed,/ON CONFLICT\(room_id,player_id\) DO NOTHING/,f+' deve inserir só se não existir');
  assert.doesNotMatch(seed,/DO UPDATE SET[^`]*overall=/,f+' não pode regravar overall de quem já está na sala');
  assert.doesNotMatch(seed,/DO UPDATE SET[^`]*market_value=/,f);
}
// nenhuma outra rotina de boot regrava overall de room_players desses jogadores
assert.doesNotMatch(rd('lendas.js'),/ON CONFLICT\(room_id,player_id\) DO UPDATE SET overall/);

// recálculo: uma vez só (lib_migrations), a partir do ovr_start, ordem de id do jogo, rnd semeado, nunca abaixo do atual
assert.deepStrictEqual(E.FIX_IDS,[96100000,233927,96100002,96100005,96100008,96200000,96200001,96200003,96200005]);
const ev=rd('evolution.js');const fn=ev.split('async function repairSeedReset')[1].split('\nmodule.exports')[0];
assert.match(fn,/SELECT 1 FROM lib_migrations WHERE name=\$1/);
assert.match(fn,/INSERT INTO lib_migrations\(name\)/);
assert.match(fn,/ORDER BY m\.id/);
assert.match(fn,/seeded\(r\.player_id\*7919\)/);
assert.match(fn,/if\(fin<cur\)/);
assert.match(rd('extras.js'),/evoFixSeed1412\(\).*repairSeedReset/);

// reproduz o caso do Morisco: 19 jogos, base 83, potencial 85 -> 85
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const notas=[6.8,6,5.6,7,9.1,6.4,6.6,8.4,5,6.7,8,6.6,7.8,7.3,7.8,5.7,7.5,7.8,7.1];
const rnd=seeded(96100000*7919);let ov=83,acc=0,sum=0;
notas.forEach((n,i)=>{sum+=n;const r=E.step({overall:ov,potential:85,age:22},ov,acc,n,sum/(i+1),rnd);ov=r.ov;acc=r.acc;});
assert.strictEqual(ov,85);assert.strictEqual(acc,0);
// e o reset do boot desfaria: voltar a 83 mantendo acc
assert.notStrictEqual(83,ov);

assert.match(rd('public/sw.js'),/const V='e3-v57'/);
console.log('ok: boot não regrava over evoluído (surpresa/criados), recálculo único dos 9 afetados, Morisco 83 -> 85, cache e3-v57');
