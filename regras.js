// Monta a parte das contas em database.rules.json a partir de src/precos.js.  Uso: node regras.js
const fs = require('fs'), f = __dirname + '/database.rules.json', R = JSON.parse(fs.readFileSync(f)), { PRECOS, MOEDAS: M, MESAS } = require('./src/precos.js');
const n = k => `newData.child('${k}').val()`, o = k => `data.child('${k}').val()`, op = k => `${n('op')} === '${k}'`;
const igual = (...l) => l.map(k => `${n(k)} === ${o(k)}`).join(' && '), mesmaMissao = igual('miss/em', 'miss/f0', 'miss/f1', 'miss/f2'), mesmaVitoria = igual('vit/em', 'vit/n') + ' && ' + mesmaMissao, mesmoSocorro = igual('socorro');
const mesmoDia = `${n('dia')} === ${o('dia')}`, mesmoJogo = ['id', 'em', 'pago', 'e', 'm', 'r'].map(k => `${n('jogo/' + k)} === ${o('jogo/' + k)}`).join(' && ');
const dia = t => `(${t} - 10800000 - (${t} - 10800000) % 86400000)`;                 // vira à meia-noite de Brasília
// quem já comprou o verso avulso paga só a diferença no baralho
const preco = Object.entries(PRECOS).filter(x => x[1]).reduceRight((r, [k, v]) => `(${n('x')} === '${k}' ? ${k[0] === 'b' ? `(data.child('itens/v_${k.slice(2)}').exists() ? ${v - PRECOS['v_' + k.slice(2)]} : ${v})` : v} : ${r})`, '999999999');
// prêmio cheio só com um rival de verdade: o banco confere se ele está mesmo na mesa na hora da entrada
const naMesa = u => `root.child('mesas').child(${n('jogo/m')}).child('jogadores').child(${u}).child('on').val() === true`;
const comRival = `(newData.child('jogo/r').exists() ? (newData.child('jogo/r').isString() && newData.child('jogo/m').isString() && ${n('jogo/r')} !== auth.uid && ${naMesa(n('jogo/r'))} && ${naMesa('auth.uid')}) : !newData.child('jogo/m').exists())`;
const premio = Object.entries(MESAS).reduceRight((r, [e, { gente: g, robo: b }]) => `(${o('jogo/e')} === ${e} ? (data.child('jogo/r').exists() ? ${g[0]} - ${n('p')} * ${g[1]} : ${b[0]} - ${n('p')} * ${b[1]}) : ${r})`, '0');
const ramos = [
  `(!data.exists() && ${op('criar')} && ${n('moedas')} === ${M.inicio} && ${n('dia')} === now && !newData.child('itens').exists() && !newData.child('jogo').exists() && !newData.child('vit').exists() && !newData.child('miss').exists() && !newData.child('socorro').exists())`,
  `(data.exists() && ${op('dia')} && ${n('moedas')} === ${o('moedas')} + ${M.dia} && ${n('dia')} === now && ${dia('now')} > ${dia(o('dia'))} && ${mesmoJogo} && ${mesmaVitoria} && ${mesmoSocorro})`,
  `(data.exists() && ${op('compra')} && newData.child('x').isString() && !data.child('itens').child(${n('x')}).exists() && newData.child('itens').child(${n('x')}).val() === true && ${n('moedas')} === ${o('moedas')} - ${preco} && ${mesmoDia} && ${mesmoJogo} && ${mesmaVitoria} && ${mesmoSocorro})`,
  `(data.exists() && ${op('aposta')} && ${n('moedas')} === ${o('moedas')} - ${n('jogo/e')} && (${Object.keys(MESAS).map(e => `${n('jogo/e')} === ${e}`).join(' || ')}) && ${comRival} && newData.child('jogo/id').isString() && ${n('jogo/id')}.length < 40 && ${n('jogo/id')} !== ${o('jogo/id')} && ${n('jogo/em')} === now && ${n('jogo/pago')} === false && ${mesmoDia} && ${mesmaVitoria} && ${mesmoSocorro})`,
  `(data.exists() && ${op('premio')} && ${o('jogo/pago')} === false && ${n('jogo/pago')} === true && ${n('jogo/id')} === ${o('jogo/id')} && ${igual('jogo/e', 'jogo/m', 'jogo/r')} && ${n('jogo/em')} === ${o('jogo/em')} && now >= ${o('jogo/em')} + ${M.espera} && (${[0, 1, 2, 3].map(p => `${n('p')} === ${p}`).join(' || ')}) && ${n('moedas')} === ${o('moedas')} + ${premio} && ${mesmoDia} && ${mesmaVitoria} && ${mesmoSocorro})`,
  // vitória no modo normal: poucas por dia
  `(data.exists() && ${op('normal')} && ${n('moedas')} === ${o('moedas')} + ${M.normal} && ${n('vit/em')} === now && ${n('vit/n')} <= ${M.normais} && ${n('vit/n')} === (data.child('vit').exists() && ${dia('now')} === ${dia(o('vit/em'))} ? ${o('vit/n')} + 1 : 1) && ${mesmaMissao} && ${mesmoDia} && ${mesmoJogo} && ${mesmoSocorro})`,
  // missão do dia: cada posição paga uma vez por dia
  ...M.missoes.map((v, p) => { const hoje = `data.child('miss').exists() && ${dia('now')} === ${dia(o('miss/em'))}`;
    return `(data.exists() && ${op('missao')} && ${n('p')} === ${p} && ${n('moedas')} === ${o('moedas')} + ${v} && ${n('miss/em')} === now && ${n('miss/f' + p)} === true && (${hoje} ? (${o('miss/f' + p)} !== true && ${igual(...[0, 1, 2].filter(q => q !== p).map(q => 'miss/f' + q))}) : ${[0, 1, 2].filter(q => q !== p).map(q => `!newData.child('miss/f${q}').exists()`).join(' && ')}) && ${mesmoDia} && ${mesmoJogo} && ${igual('vit/em', 'vit/n')} && ${mesmoSocorro})`; }),
  // perfil: só os números dele mudam, e o total de partidas não anda para trás
  `(data.exists() && ${op('perfil')} && newData.child('perfil/j').isNumber() && (!data.child('perfil').exists() || ${n('perfil/j')} >= ${o('perfil/j')}) && ${n('moedas')} === ${o('moedas')} && ${mesmoDia} && ${mesmoJogo} && ${mesmaVitoria} && ${mesmoSocorro})`,
  // socorro: só para quem não consegue pagar a entrada, uma vez por dia
  `(data.exists() && ${op('socorro')} && ${o('moedas')} < ${M.entrada} && ${n('moedas')} === ${o('moedas')} + ${M.socorro} && ${n('socorro')} === now && (!data.child('socorro').exists() || ${dia('now')} > ${dia(o('socorro'))}) && ${mesmoDia} && ${mesmoJogo} && ${mesmaVitoria})`,
];
const fechado = { '.validate': false }, num = { '.validate': 'newData.isNumber()' }, txt = { '.validate': 'newData.isString() && newData.val().length < 40' };
R.rules.contas = { $uid: {
  '.read': 'auth != null && auth.uid === $uid',
  '.write': `auth != null && auth.uid === $uid && auth.token.firebase.sign_in_provider === 'google.com' && newData.child('moedas').isNumber() && ${n('moedas')} >= 0 && (${ramos.join(' || ')})`,
  moedas: num, dia: num, p: num, socorro: num, vit: { em: num, n: num, $outro: fechado }, op: txt, x: txt,
  jogo: { id: txt, em: num, e: num, m: txt, r: txt, pago: { '.validate': 'newData.isBoolean()' }, $outro: fechado },
  itens: { $item: { '.validate': "newData.val() === true && (data.exists() || (newData.parent().parent().child('op').val() === 'compra' && newData.parent().parent().child('x').val() === $item))" } },
  miss: { em: num, ...Object.fromEntries([0, 1, 2].map(q => ['f' + q, { '.validate': 'newData.isBoolean()' }])), $outro: fechado },
  perfil: { ...Object.fromEntries(['j', 'v', 'seq', 'ini', 'melhor', 'rele', 'fundo', 'copas', 'rodou', 'capote', 'gato'].map(k => [k, { '.validate': 'newData.isNumber() && newData.val() >= 0' }])), lote: txt,
    par: { $p: { n: txt, j: num, v: num, $outro: fechado } }, $outro: fechado },
  $outro: fechado,
} };
// amigos: cada um só mexe no que é seu; ninguém lê a lista nem a presença de quem não o aceitou
const eu = 'auth != null && auth.uid === $uid', goo = "auth.token.firebase.sign_in_provider === 'google.com'", nome = { '.validate': 'newData.isString() && newData.val().length > 0 && newData.val().length <= 14' }, agora = { '.validate': 'newData.val() === now' }, boo = { '.validate': 'newData.isBoolean()' };
R.rules.amigos = { $uid: { '.read': eu, $amigo: { '.write': `(${eu} && ${goo} && $amigo !== $uid) || (auth != null && auth.uid === $amigo && !newData.exists())`, '.validate': nome['.validate'] } } };
R.rules.pessoas = { $uid: { '.read': `auth != null && (auth.uid === $uid || root.child('amigos').child($uid).child(auth.uid).exists())`, '.write': `${eu} && ${goo}`, nome, on: boo, jogando: boo, em: num, $outro: fechado } };
R.rules.pedidos = { $uid: { '.read': eu, $de: { '.write': `(auth != null && auth.uid === $de && ${goo} && $de !== $uid) || (${eu} && !newData.exists())`, '.validate': "newData.hasChildren(['nome', 'em'])", nome, em: agora, ok: boo, $outro: fechado } } };
R.rules.chamados = { $uid: { '.read': eu, $de: { '.write': `(auth != null && auth.uid === $de && ${goo} && (!newData.exists() || root.child('amigos').child($uid).child($de).exists())) || (${eu} && !newData.exists())`, '.validate': "newData.hasChildren(['nome', 'mesa', 'em'])", nome, em: agora, mesa: { '.validate': 'newData.isString() && newData.val().matches(/^[A-Z]{4}$/)' }, $outro: fechado } } };
const j = R.rules.mesas.$mesa.jogadores.$uid, { $outro, ...resto } = j; R.rules.mesas.$mesa.jogadores.$uid = { ...resto, tem: { '.validate': 'newData.isBoolean()' }, $outro };
fs.writeFileSync(f, JSON.stringify(R, null, 2) + '\n'); console.log('database.rules.json ok');
