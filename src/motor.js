// ===== MOTOR DA BISCA: só regras, sem tela e sem rede =====
// Carta = valor + naipe, ex.: '7c'. Naipes: c copas, o ouros, p paus, e espadas.
// Lugares 0..3 em sentido anti-horário (0 e 2 são dupla, 1 e 3 são dupla).
const Motor = (() => {
  const NAIPES = ['c', 'o', 'p', 'e'];
  const FORCA = ['2', '3', '4', '5', '6', 'Q', 'J', 'K', '7', 'A'];
  const PONTOS = { A: 11, 7: 10, K: 4, J: 3, Q: 2 };
  const AVESSO = { p: 'e', e: 'p', c: 'o', o: 'c' };
  const OPCOES = { asPreso: true, trocaDois: false, copasVitoria: false };
  const val = c => c[0], np = c => c[1], pts = c => PONTOS[c[0]] || 0, forca = c => FORCA.indexOf(c[0]);
  const dupla = l => l % 2;
  const alto = c => val(c) === '7' || val(c) === 'A';

  function sorteio(n) {                       // número aleatório de 0 a n-1, sem viés
    const a = new Uint32Array(1), lim = Math.floor(2 ** 32 / n) * n;
    do crypto.getRandomValues(a); while (a[0] >= lim);
    return a[0] % n;
  }
  function embaralhar(rnd = sorteio) {
    const b = NAIPES.flatMap(n => FORCA.map(v => v + n));
    for (let i = b.length - 1; i > 0; i--) { const j = rnd(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  }
  function novaPartida(opcoes, rnd = sorteio) {
    const S = { v: 1, seq: 0, op: { ...OPCOES, ...opcoes }, placar: [0, 0], carteador: rnd(4), mao: 0, fx: { id: 0, l: [] }, acumula: 0 };
    novaMao(S, rnd);
    return S;
  }
  function novaMao(S, rnd = sorteio) {
    if (S.mao > 0) S.carteador = (S.carteador + 1) % 4;
    Object.assign(S, {
      fase: 'corte', mao: S.mao + 1, cortador: (S.carteador + 3) % 4, vez: null,
      monte: embaralhar(rnd), maos: [[], [], [], []], mesa: [], trunfo: null, vira: null, inverteu: false, bateu: false,
      seteSaiu: false, rodada: 0, lider: null, pontos: [0, 0], vazas: [0, 0], ultima: null, resumo: null, extras: [], trocou: false,
    });
    efeitos(S, []);
  }
  function efeitos(S, l) { S.seq++; if (l.length) S.fx = { id: S.fx.id + 1, l }; }

  // ----- antes de começar -----
  function baterCopas(S, l) {
    if (S.fase !== 'corte' || l !== S.cortador) return false;
    S.trunfo = 'c'; S.bateu = true; S.fase = 'virada';
    efeitos(S, [{ k: 'bateu', l }]);
    return true;
  }
  function cortarBaralho(S, l, pos) {
    if (S.fase !== 'corte' || l !== S.cortador) return false;
    pos = Math.max(1, Math.min(39, Math.round(+pos) || 20));
    const r = S.monte.slice(pos).concat(S.monte.slice(0, pos));
    S.vira = r[0]; S.monte = r.slice(1).concat(r[0]);
    S.inverteu = alto(S.vira);                // saiu 7 ou ás: o trunfo é o naipe ao avesso
    S.trunfo = S.inverteu ? AVESSO[np(S.vira)] : np(S.vira);
    S.fase = 'virada';
    efeitos(S, [{ k: S.inverteu ? 'viradaAvesso' : 'virada', l }]);
    return true;
  }
  function distribuir(S) {
    S.lider = S.vez = (S.carteador + 1) % 4;
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) S.maos[(S.lider + i) % 4].push(S.monte.shift());
    S.fase = 'jogo';
    efeitos(S, [{ k: 'cartas' }]);
  }

  // ----- jogadas -----
  const ehTrunfo = (S, c) => np(c) === S.trunfo;
  function ganha(S, nova, atual) {
    if (np(nova) === np(atual)) return forca(nova) > forca(atual);
    return ehTrunfo(S, nova);
  }
  function vencendo(S, mesa = S.mesa) { return mesa.reduce((m, j) => (!m || ganha(S, j.c, m.c) ? j : m), null); }
  const ultimaRodada = S => S.rodada === 9;
  // Por que a carta não pode sair agora (null = pode)
  function travaSimples(S, c, naMesa = S.mesa.length) {
    if (ultimaRodada(S) || !ehTrunfo(S, c)) return null;
    if (val(c) === '7' && naMesa === 3) return 'fundo';
    if (val(c) === 'A' && S.op.asPreso && !S.seteSaiu) return 'as';
    return null;
  }
  function trava(S, l, c) {
    const t = travaSimples(S, c);
    if (!t) return null;
    // só sobraram cartas presas (7 e ás de trunfo, de fundo): o 7 é liberado
    if (S.maos[l].every(x => travaSimples(S, x))) return t === 'fundo' || !S.maos[l].some(x => travaSimples(S, x) === 'fundo') ? null : t;
    return t;
  }
  const permitidas = (S, l) => S.maos[l].filter(c => !trava(S, l, c));

  function marcar(S, d, n, motivo) {
    if (!n) return;
    S.placar[d] = Math.min(4, S.placar[d] + n);
    S.extras.push({ d, n, motivo });
  }
  // Acabou a partida? Fecha e diz se foi cara de gato (4 a 0)
  function fechou(S, fx) {
    const d = S.placar.findIndex(p => p >= 4);
    if (d < 0) return false;
    S.fase = 'fimPartida'; S.vez = null; S.campeao = d; S.gato = S.placar[1 - d] === 0;
    if (S.gato) {
      const r = fx.find(f => f.k === 'releFundoCopas');
      if (r) r.k = 'releFundoCopasGato'; else fx.push({ k: 'gato', d });
    } else fx.push({ k: 'campeao', d });
    return true;
  }

  function jogar(S, l, c) {
    if (S.fase !== 'jogo' || S.vez !== l || !S.maos[l].includes(c) || trava(S, l, c)) return false;
    const antes = vencendo(S), copas = S.trunfo === 'c', fx = [];
    S.maos[l].splice(S.maos[l].indexOf(c), 1);
    S.mesa.push({ l, c });
    const tr = ehTrunfo(S, c);
    if (tr && val(c) === '7') S.seteSaiu = true;
    if (antes && ganha(S, c, antes.c)) {
      const sete = S.mesa.find(j => j.c === '7' + S.trunfo);
      if (c === 'A' + S.trunfo && sete && dupla(sete.l) !== dupla(l)) {
        const fundo = S.mesa.length === 4 && S.mesa[0] === sete;   // o 7 abriu a rodada e o ás fechou
        fx.push({ k: 'rele' + (fundo ? 'Fundo' : '') + (copas ? 'Copas' : ''), l });
        marcar(S, dupla(l), (fundo ? 2 : 1) * (copas ? 2 : 1), fundo ? 'Relé de fundo' : 'Relé');
      } else if (tr && !ehTrunfo(S, antes.c)) fx.push({ k: alto(c) ? 'cortarAlto' : 'cortar', l, c });
      else if (alto(c)) fx.push({ k: 'encarte', l, c });
    }
    if (!fx.length) fx.push({ k: 'carta', l });
    if (fechou(S, fx)) { efeitos(S, fx); return true; }
    if (S.mesa.length < 4) S.vez = (l + 1) % 4;
    else { S.vez = null; S.fase = 'fimVaza'; }
    efeitos(S, fx);
    return true;
  }
  function trocarDois(S, l) {
    if (!podeTrocar(S, l)) return false;
    const dois = '2' + S.trunfo, m = S.maos[l];
    m[m.indexOf(dois)] = S.vira;
    S.monte[S.monte.length - 1] = dois; S.vira = dois; S.trocou = true;
    efeitos(S, [{ k: 'troca', l }]);
    return true;
  }
  function podeTrocar(S, l, mao = S.maos[l]) {
    return !!(S.op.trocaDois && S.fase === 'jogo' && S.vez === l && S.vira && !S.inverteu && !S.trocou && S.rodada < 7 && mao.includes('2' + S.trunfo));
  }
  // recolhe a vaza, compra e abre a próxima rodada (ou fecha a mão)
  function recolher(S) {
    if (S.fase !== 'fimVaza') return false;
    const g = vencendo(S), d = dupla(g.l), fx = [{ k: 'recolhe', l: g.l }];
    S.pontos[d] += S.mesa.reduce((s, j) => s + pts(j.c), 0);
    S.vazas[d]++;
    const abriu = S.mesa[0];
    if (S.rodada === 0 && abriu.c === '7' + S.trunfo && g.l === abriu.l) {
      marcar(S, dupla(abriu.l), S.trunfo === 'c' ? 2 : 1, 'Rodou o sete');
      fx.push({ k: 'rodou', l: abriu.l });
    }
    S.ultima = { cartas: S.mesa, l: g.l };
    S.mesa = []; S.lider = g.l; S.rodada++;
    if (fechou(S, fx)) { efeitos(S, fx); return true; }
    if (S.monte.length) for (let i = 0; i < 4; i++) S.maos[(g.l + i) % 4].push(S.monte.shift());
    if (!S.monte.length) S.vira = null;
    if (S.rodada < 10) { S.fase = 'jogo'; S.vez = g.l; }
    else fimDaMao(S, fx);
    efeitos(S, fx);
    return true;
  }
  function fimDaMao(S, fx) {
    const [a, b] = S.pontos, d = a === b ? -1 : a > b ? 0 : 1;
    S.fase = 'fimMao'; S.vez = null;
    let capote = false;
    if (d >= 0) {
      capote = S.pontos[1 - d] <= 30;
      marcar(S, d, S.op.copasVitoria && S.trunfo === 'c' ? 2 : 1, 'Vitória');
      if (capote) marcar(S, d, 1, 'Capote');
      if (S.pontos[d] === 61) marcar(S, d, 1, 'Fez 61');
      if (S.acumula) marcar(S, d, S.acumula, 'Empate da mão anterior');
      S.acumula = 0;
    } else S.acumula++;                        // 60 a 60: a próxima mão vale mais 1
    S.resumo = { d, capote };
    fx.push(capote ? { k: 'capote', d } : { k: 'fimMao', d });
    fechou(S, fx);
  }

  // O que cada lugar pode ver (sem monte nem mãos alheias)
  function visao(S) {
    const { monte, maos, pontos, ...r } = S;
    const acabou = S.fase === 'fimMao' || S.fase === 'fimPartida';
    return { ...r, nMonte: monte.length, nMaos: maos.map(m => m.length), pontos: acabou ? pontos : null };
  }

  // ----- robô -----
  function robo(S, l) {
    const ok = permitidas(S, l), v = vencendo(S), n = S.mesa.length, faltam = 3 - n;
    const p = S.mesa.reduce((s, j) => s + pts(j.c), 0), fim = S.rodada >= 7;
    const meuAs = S.maos[l].includes('A' + S.trunfo);
    let melhor = ok[0], nota = -1e9;
    for (const c of ok) {
      const tr = ehTrunfo(S, c), x = pts(c);
      const custo = tr ? (fim ? .4 : 1) * (2 + forca(c) * .7 + (alto(c) ? 5 : 0)) : 0;
      let g;
      if (!v) g = tr ? -custo : -x * .8;                                            // abrindo a rodada
      else if (ganha(S, c, v.c)) {
        const meu = dupla(v.l) === dupla(l);
        const seg = !faltam ? 1 : tr ? .6 + forca(c) * .04 : alto(c) ? .6 : .3;
        g = (2 * seg - 1) * (p + x) - custo - (meu && !faltam ? p : 0);
      } else if (dupla(v.l) === dupla(l)) g = (faltam ? .35 : 1) * (p + x) - custo - (tr ? 2 : 0);
      else g = -(p + x) - custo;
      if (c === 'A' + S.trunfo && S.mesa.some(j => j.c === '7' + S.trunfo && dupla(j.l) !== dupla(l))) g += 60;
      if (c === '7' + S.trunfo && !ultimaRodada(S)) {
        g -= meuAs ? 0 : Math.max(0, 9 - S.rodada);                                 // medo do relé
        if (S.rodada === 0 && n === 0) g += meuAs ? 40 : 8;                         // rodar o sete
        if (S.rodada === 8) g += 12;
      }
      g += Math.random() * .8;
      if (g > nota) { nota = g; melhor = c; }
    }
    return melhor;
  }
  return { NAIPES, FORCA, AVESSO, OPCOES, val, np, pts, forca, dupla, alto, novaPartida, novaMao, baterCopas, cortarBaralho, distribuir,
    jogar, trocarDois, podeTrocar, recolher, vencendo, trava, permitidas, visao, robo, ultimaRodada };
})();
if (typeof module !== 'undefined') module.exports = Motor;
