// ===== MOTOR DA BISCA: só regras, sem tela e sem rede =====
// Carta = valor + naipe, ex.: '7c'. Naipes: c copas, o ouros, p paus, e espadas.
// Lugares 0..3 em sentido anti-horário (0 e 2 são dupla, 1 e 3 são dupla).
const Motor = (() => {
  const NAIPES = ['c', 'o', 'p', 'e'];
  const FORCA = ['2', '3', '4', '5', '6', 'Q', 'J', 'K', '7', 'A'];
  const PONTOS = { A: 11, 7: 10, K: 4, J: 3, Q: 2 };
  const AVESSO = { p: 'e', e: 'p', c: 'o', o: 'c' };
  const OPCOES = { asPreso: true, trocaDois: true, copasVitoria: false, verMao: false, aposta: 0, nivel: 'dificil' };
  const NIVEIS = ['facil', 'normal', 'dificil'];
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
    const S = { v: 1, seq: 0, op: { ...OPCOES, ...opcoes }, placar: [0, 0], carteador: rnd(4), mao: 0, fx: { id: 0, l: [] }, acumula: 0, soma: [0, 0], est: { p: [0, 0, 0, 0], b: [0, 0, 0, 0], m: null } };
    novaMao(S, rnd);
    return S;
  }
  function novaMao(S, rnd = sorteio) {
    if (S.mao > 0) S.carteador = (S.carteador + 1) % 4;
    const primeiro = (S.carteador + 1) % 4;     // quem abre (e recebe a primeira carta) é o parceiro de quem corta
    Object.assign(S, {
      fase: 'corte', mao: S.mao + 1, cortador: (S.carteador + 3) % 4, vez: null,
      monte: embaralhar(rnd), maos: [[], [], [], []], mesa: [], trunfo: null, vira: null, virou: null, maiores: null, revela: null, inverteu: false, bateu: false,
      seteSaiu: false, rodada: 0, lider: null, pontos: [0, 0], vazas: [0, 0], ultima: null, resumo: null, extras: [], trocou: false, primeiro, saiu: [], quem: '', avisos: [],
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
    S.trunfo = S.inverteu ? AVESSO[np(S.vira)] : np(S.vira); S.virou = S.vira;
    if (S.inverteu) { S.vira = null; S.monte = embaralhar(); }     // o 7 ou o ás volta para dentro do monte, que é embaralhado de novo
    S.fase = 'virada';
    efeitos(S, [{ k: S.inverteu ? 'viradaAvesso' : 'virada', l }]);
    return true;
  }
  function distribuir(S) {
    S.lider = S.vez = S.primeiro;
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) S.maos[(S.lider + i) % 4].push(S.monte.shift());
    // com a troca do 2 ligada, há um tempinho para trocar antes da primeira carta; se ninguém recebeu o 2, já começa
    S.fase = S.op.trocaDois && S.vira && !S.inverteu && S.maos.some(m => m.includes('2' + S.trunfo)) ? 'troca' : 'jogo';
    if (S.fase === 'troca') S.vez = null;
    espiar(S);
    efeitos(S, [{ k: 'cartas' }]);
  }

  // opção da mesa: cada um vê a mão do parceiro por uns segundos, antes da primeira carta e quando o monte acaba
  function espiar(S) {
    if (!S.op.verMao || S.sim) return; S.depois = S.fase; S.fase = 'espia'; S.vez = null;
    // os robôs também guardam o que viram; cada dupla só sabe da própria
    S.avisos = (S.avisos || []).filter(a => a.pub).concat(S.maos.flatMap((m, l) => m.map(c => ({ l, c, pub: false }))).filter(a => !S.avisos.some(b => b.pub && b.c === a.c)));
  }
  function fecharEspia(S) { if (S.fase !== 'espia') return false; S.fase = S.depois; S.vez = S.fase === 'jogo' ? S.lider : null; efeitos(S, []); return true; }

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
    S.mesa.push({ l, c }); S.saiu.push(c); S.quem += l;
    const tr = ehTrunfo(S, c);
    if (tr && val(c) === '7') S.seteSaiu = true;
    if (antes && ganha(S, c, antes.c)) {
      const sete = S.mesa.find(j => j.c === '7' + S.trunfo);
      if (c === 'A' + S.trunfo && sete && dupla(sete.l) !== dupla(l)) {
        const fundo = S.mesa.length === 4 && S.mesa[0] === sete;   // o 7 abriu a rodada e o ás fechou
        fx.push({ k: 'rele' + (fundo ? 'Fundo' : '') + (copas ? 'Copas' : ''), l });
        lance(S, fx[0].k, l, c, 200 + (fundo ? 100 : 0) + (copas ? 50 : 0));
        marcar(S, dupla(l), (fundo ? 2 : 1) * (copas ? 2 : 1), fundo ? 'Relé de fundo' : 'Relé');
      } else if (tr && !ehTrunfo(S, antes.c)) fx.push({ k: alto(c) ? 'cortarAlto' : 'cortar', l, c });
      else if (val(c) === 'A' && S.mesa.some(j => j.c === '7' + np(c))) fx.push({ k: 'encarteSete', l, c });      // ás em cima do 7 do mesmo naipe: 21 pontos numa tacada
      else fx.push({ k: alto(c) ? 'encarte' : 'encartar', l, c });
    }
    if (!fx.length) fx.push({ k: 'carta', l });
    if (fechou(S, fx)) { efeitos(S, fx); return true; }
    if (S.mesa.length < 4) S.vez = (l + 1) % 4;
    else { S.vez = null; S.fase = 'fimVaza'; }
    verMaiores(S); efeitos(S, fx);
    return true;
  }
  // pontos das cartas somados na partida inteira: é o desempate de quem termina antes da hora
  function somar(S, d, n) { if (S.sim) return; if (S.soma) S.soma[d] += n; else S.soma = [...S.pontos]; }      // partida guardada antes disto existir: conta daqui
  // para o resumo da partida: guarda o lance de maior nota
  function lance(S, k, l, c, nota) { if (S.sim || !S.est) return; const p = S.mesa.reduce((s, j) => s + pts(j.c), 0); nota += p; if (!S.est.m || nota > S.est.m.nota) S.est.m = { k, l, c, nota, pts: p, t: S.trunfo, mesa: S.mesa.map(j => ({ ...j })) }; }
  function anotarRodada(S, g) {
    if (S.sim || !S.est) return; for (const j of S.mesa) { S.est.p[g.l] += pts(j.c); if (dupla(j.l) !== dupla(g.l) && alto(j.c)) S.est.b[j.l]++; }
    const abriu = S.mesa[0], corte = ehTrunfo(S, g.c) && !ehTrunfo(S, abriu.c); if (g !== abriu && !S.mesa.some(j => j.c === '7' + S.trunfo && g.c === 'A' + S.trunfo && dupla(j.l) !== dupla(g.l))) { const as7 = !corte && val(g.c) === 'A' && S.mesa.some(j => j.c === '7' + np(g.c)); lance(S, corte ? 'corte' : as7 ? 'encarteSete' : 'encarte', g.l, g.c, corte ? 20 : as7 ? 30 : 0); }
  }
  function trocarDois(S, l) {
    if (!podeTrocar(S, l)) return false;
    const dois = '2' + S.trunfo, m = S.maos[l];
    m[m.indexOf(dois)] = S.vira;
    S.monte[S.monte.length - 1] = dois; S.trocou = { l, c: S.vira }; S.vira = dois; S.fase = 'jogo'; S.vez = S.lider;
    efeitos(S, [{ k: 'troca', l, c: S.trocou.c }]);
    return true;
  }
  function fecharTroca(S) { if (S.fase !== 'troca') return false; S.fase = 'jogo'; S.vez = S.lider; efeitos(S, []); return true; }
  function podeTrocar(S, l, mao = S.maos[l]) {
    return !!(S.fase === 'troca' && S.vira && mao.includes('2' + S.trunfo));
  }
  // recolhe a vaza, compra e abre a próxima rodada (ou fecha a mão)
  function recolher(S) {
    if (S.fase !== 'fimVaza') return false;
    const g = vencendo(S), d = dupla(g.l), fx = [{ k: 'recolhe', l: g.l }];
    S.pontos[d] += S.mesa.reduce((s, j) => s + pts(j.c), 0);
    somar(S, d, S.mesa.reduce((s, j) => s + pts(j.c), 0)); S.vazas[d]++; anotarRodada(S, g);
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
    if (S.rodada < 10) {
      S.fase = 'jogo'; S.vez = g.l;
      S.maiores = null; verMaiores(S); if (S.rodada === 7) espiar(S);
    }
    else fimDaMao(S, fx);
    efeitos(S, fx);
    return true;
  }
  // acabou o monte (3 cartas) ou sobraram 2: uma dupla está com os maiores cortes que ainda não saíram?
  // confere de novo a cada carta, porque um corte grande que sai muda quem tem os maiores. Vale até o fim da rodada; o jogo não para
  function verMaiores(S) {
    const n = S.sim || S.maiores || S.fase !== 'jogo' ? 0 : S.rodada === 7 ? 3 : S.rodada === 8 ? 2 : 0, d = n ? donosDosMaiores(S, n) : -1; if (d < 0) return;
    if (S.mesa.length) {                         // com carta na mesa, a dupla ainda precisa poder levar esta rodada
      const v = vencendo(S); let leva = dupla(v.l) === d;
      for (let i = S.mesa.length; i < 4; i++) { const l = (S.lider + i) % 4; if (dupla(l) === d && S.maos[l].some(c => ehTrunfo(S, c) && ganha(S, c, v.c) && !travaSimples(S, c, i))) leva = true; }
      if (!leva) return;
    }
    S.maiores = { d, n, ok: [] };
  }
  function donosDosMaiores(S, n) {
    const t = S.maos.flatMap((m, l) => m.filter(c => ehTrunfo(S, c)).map(c => ({ l, c }))).sort((a, b) => forca(b.c) - forca(a.c)).slice(0, n);
    return t.length === n && t.every(x => dupla(x.l) === dupla(t[0].l)) ? dupla(t[0].l) : -1;
  }
  // mostra as cartas de todo mundo; o que sobrou vai para a dupla dos maiores cortes
  function revelar(S, l) {
    if (S.fase !== 'jogo' || !S.maiores || dupla(l) !== S.maiores.d) return false;
    const d = S.maiores.d, valor = [...S.maos.flat(), ...S.mesa.map(j => j.c)].reduce((s, c) => s + pts(c), 0);
    S.pontos[d] += valor; somar(S, d, valor); S.revela = { d, l, valor, maos: S.maos }; S.maos = [[], [], [], []]; S.maiores = null; S.fase = 'revela'; S.vez = null;
    efeitos(S, [{ k: 'revelou', l, d }]); return true;
  }
  function fecharRevela(S) { if (S.fase !== 'revela') return false; const fx = []; S.mesa = []; fimDaMao(S, fx); efeitos(S, fx); return true; }
  // quem prefere continuar deixa de ver os botões; o parceiro ainda pode revelar
  function continuar(S, l) { if (!S.maiores || dupla(l) !== S.maiores.d || S.maiores.ok.includes(l)) return false; S.maiores.ok.push(l); return true; }
  function fimDaMao(S, fx) {
    const [a, b] = S.pontos, d = a === b ? -1 : a > b ? 0 : 1;
    S.fase = 'fimMao'; S.vez = null;
    let capote = false;
    if (d >= 0) {
      capote = S.pontos[1 - d] <= 30;
      marcar(S, d, S.op.copasVitoria && S.trunfo === 'c' ? 2 : 1, 'Ganhou o ponto');
      if (capote) marcar(S, d, 1, 'Capote');
      if (S.pontos[d] === 61) marcar(S, d, 1, 'Fez 61');
      if (S.acumula) marcar(S, d, S.acumula, 'Empate do ponto anterior');
      S.acumula = 0;
    } else S.acumula++;                        // 60 a 60: a próxima mão vale mais 1
    S.resumo = { d, capote };
    fx.push(capote ? { k: 'capote', d } : { k: 'fimMao', d });
    if (d >= 0 && S.pontos[d] === 62) fx.push({ k: 'thamires', d });      // piada da turma: 62 a 58
    fechou(S, fx);
  }

  // fim combinado, com a partida do jeito que está: placar, depois pontos das cartas na partida toda, depois perde quem pediu
  function terminar(S, l) {
    if (['lobby', 'fimPartida'].includes(S.fase) || !S.maos) return false;
    const soma = [...(S.soma || S.pontos)], [a, b] = S.placar;
    const por = a !== b ? 'placar' : soma[0] !== soma[1] ? 'pontos' : 'pedido', d = por === 'placar' ? +(b > a) : por === 'pontos' ? +(soma[1] > soma[0]) : 1 - dupla(l);
    Object.assign(S, { fase: 'fimPartida', vez: null, campeao: d, gato: false, extras: [], acordo: { l, por, soma }, maos: [[], [], [], []], mesa: [], monte: [], vira: null, maiores: null, pedido: null });
    efeitos(S, [{ k: 'campeao', d }]); return true;
  }

  // O que cada lugar pode ver (sem monte nem mãos alheias)
  function visao(S) {
    const { monte, maos, pontos, avisos, maiores, soma, est, ...r } = S;      // soma e est só aparecem no fim da partida
    const acabou = S.fase === 'fimMao' || S.fase === 'fimPartida';
    return { ...r, nMonte: monte.length, nMaos: maos.map(m => m.length), pontos: acabou ? pontos : null, ...(S.fase === 'fimPartida' ? { est } : {}) };
  }

  // ----- robô -----
  // Jogada por instinto: dá uma nota para cada carta. Os pesos saíram de treino (testes/treinar.js).
  const PESOS = [3.534, 1.985, 5.237, .916, .552, .807, .063, .437, .186, .35, 4.534, 8.283, 60, 2];
  function instinto(S, l, P = PESOS, ruido = .8) {
    const ok = permitidas(S, l); if (ok.length < 2) return ok[0];
    const v = vencendo(S), n = S.mesa.length, faltam = 3 - n, fim = S.rodada >= 7, sete = '7' + S.trunfo;
    let p = 0; for (const j of S.mesa) p += pts(j.c);
    const meu = v && dupla(v.l) === dupla(l), relar = S.mesa.some(j => j.c === sete && dupla(j.l) !== dupla(l));
    const meuAs = S.maos[l].includes('A' + S.trunfo);
    let melhor = ok[0], nota = -1e9;
    for (const c of ok) {
      const tr = ehTrunfo(S, c), x = pts(c), custo = tr ? (fim ? P[3] : 1) * (P[0] + forca(c) * P[1] + (alto(c) ? P[2] : 0)) : 0;
      let g;
      if (!v) g = tr ? -custo : -x * P[4];
      else if (ganha(S, c, v.c)) {
        const seg = !faltam ? 1 : tr ? P[5] + forca(c) * P[6] : alto(c) ? P[7] : P[8];
        g = (2 * seg - 1) * (p + x) - custo - (meu && !faltam ? p : 0);
      } else if (meu) g = (faltam ? P[9] : 1) * (p + x) - custo - (tr ? P[13] : 0);
      else g = -(p + x) - custo;
      if (relar && c === 'A' + S.trunfo) g += P[12];
      if (c === sete && !ultimaRodada(S)) {
        g -= meuAs ? 0 : Math.max(0, P[10] - S.rodada);
        if (S.rodada === 0 && n === 0) g += meuAs ? 40 : P[11];
        if (S.rodada === 8) g += 12;
      }
      g += Math.random() * ruido;
      if (g > nota) { nota = g; melhor = c; }
    }
    return melhor;
  }
  // Jogada pensada: lembra o que já saiu, imagina muitas distribuições possíveis das cartas
  // que não viu, joga cada uma até o fim e escolhe a carta que mais rende. Não espia a mão de ninguém.
  function mundos(S, eu, ms, maximo, faz) {
    const vi = new Set([...S.saiu, ...S.maos[eu]]), fixos = []; if (S.vira) vi.add(S.vira);
    // o que todo mundo viu (quem pegou a virada) e os avisos de "ás" e "sete" que eu pude ouvir
    for (const a of [S.trocou, ...(S.avisos || []).filter(a => a.pub || dupla(a.l) === dupla(eu))]) if (a && a.l !== eu && !vi.has(a.c) && !fixos.some(f => f.c === a.c)) fixos.push(a);
    if (S.vira) vi.add(S.vira); fixos.forEach(f => vi.add(f.c));
    const ocultas = NAIPES.flatMap(n => FORCA.map(v => v + n)).filter(c => !vi.has(c)), t0 = Date.now();
    for (let k = 0; k < maximo && (k < 12 || Date.now() - t0 < ms); k++) {
      for (let i = ocultas.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [ocultas[i], ocultas[j]] = [ocultas[j], ocultas[i]]; }
      let q = 0; const maos = S.maos.map((m, i) => {
        if (i === eu) return m; const f = fixos.filter(f => f.l === i).map(f => f.c).slice(0, m.length);
        return f.concat(ocultas.slice(q, q += m.length - f.length));
      });
      const monte = ocultas.slice(q); if (S.vira && S.monte.length) monte.push(S.vira);
      faz({ ...S, maos, monte });
    }
  }
  // quanto rende, para a dupla de l, jogar a carta c neste mundo imaginado
  function rende(W, l, c) {
    const T = { ...W, sim: true, maos: W.maos.map(m => m.slice()), monte: W.monte.slice(), mesa: W.mesa.slice(), placar: W.placar.slice(), pontos: W.pontos.slice(), vazas: W.vazas.slice(), extras: [], saiu: [], quem: '', fx: { id: 0, l: [] } }, meu = dupla(l);
    jogar(T, l, c);
    while (T.fase === 'jogo' || T.fase === 'fimVaza') T.fase === 'jogo' ? jogar(T, T.vez, instinto(T, T.vez, PESOS, 1.5)) : recolher(T);
    return T.placar[meu] - T.placar[1 - meu] + (T.fase === 'fimPartida' ? (T.campeao === meu ? 1.5 : -1.5) : 0) + (T.pontos[meu] - T.pontos[1 - meu]) / 150;
  }
  // corte que não toma a rodada é corte jogado fora: só sai se a alternativa for entregar bisca para o rival
  function sensatas(S, l) {
    const ok = permitidas(S, l), v = vencendo(S), outras = ok.filter(c => !ehTrunfo(S, c)); if (!v || !outras.length) return ok;
    const meu = dupla(v.l) === dupla(l); if (!meu && !outras.some(c => pts(c) < 10)) return ok;
    return ok.filter(c => !ehTrunfo(S, c) || (ganha(S, c, v.c) && !(meu && S.mesa.length === 3)));
  }
  function robo(S, l, ms = 90, maximo = 260, so) {
    const ok = so && so.length ? so : sensatas(S, l); if (ok.length < 2) return ok[0];
    const soma = ok.map(() => 0);
    mundos(S, l, ms, maximo, W => ok.forEach((c, i) => { soma[i] += rende(W, l, c); }));
    return ok[soma.indexOf(Math.max(...soma))];
  }
  // ----- conversa -----
  const tipo = (S, c) => ehTrunfo(S, c) ? 'corte' : alto(c) ? 'bisca' : pts(c) ? 'figura' : 'lixo';
  // cartas de l que atendem a um pedido: cortar, encher (dar pontos) ou deixar ir embora (carta sem valor)
  function doTipo(S, l, t) {
    const ok = permitidas(S, l); if (t === 'corte') return sensatas(S, l).filter(c => ehTrunfo(S, c) && (!S.mesa.length || ganha(S, c, vencendo(S).c)));
    const f = ok.filter(c => !ehTrunfo(S, c)), v = f.map(pts);
    if (t === 'figura') return f.filter(c => pts(c) && pts(c) < 10);
    return t === 'bisca' ? f.filter(c => pts(c) && pts(c) === Math.max(...v)) : f.filter(c => pts(c) === Math.min(...v) && pts(c) < 10);
  }
  // o que l, que está na vez, deve jogar, pelo que o parceiro p enxerga (sem ver a mão de l)
  // nível: vale para os robôs rivais. O parceiro de uma pessoa joga sempre no difícil, e na aposta todos jogam no difícil
  function nivelDe(S, l) { const x = S.lugares && S.lugares[(l + 2) % 4]; return S.op.aposta || (x && !x.robo) || !NIVEIS.includes(S.op.nivel) ? 'dificil' : S.op.nivel; }
  function joga(S, l, so, ms) {
    const n = nivelDe(S, l); if (n === 'dificil' || (so && so.length)) return pensa(S, l, so, ms);
    if (n === 'normal') return instinto(S, l); const ok = permitidas(S, l);
    return Math.random() < .3 ? ok[Math.random() * ok.length | 0] : instinto(S, l, PESOS, 9);          // fácil: distraído, e às vezes joga qualquer uma
  }
  const pensa = (S, l, so, ms = 90) => temRede(S) ? robo2(S, l, ms, 400, so) : robo(S, l, ms, 400, so);   // o robô do jogo
  function conselho(S, p, ms = 90) {
    const l = S.vez, s = { corte: 0, bisca: 0, lixo: 0 }, n = { corte: 0, bisca: 0, lixo: 0 };
    mundos(S, p, ms, 160, W => {
      const ok = sensatas(W, l), r = ok.map(c => rende(W, l, c)), media = r.reduce((a, b) => a + b, 0) / r.length;
      ok.forEach((c, i) => { const t = ehTrunfo(S, c) ? 'corte' : pts(c) ? 'bisca' : 'lixo'; s[t] += r[i] - media; n[t]++; });
    });
    return Object.keys(s).filter(t => n[t]).sort((a, b) => s[b] / n[b] - s[a] / n[a])[0] || 'lixo';
  }
  // ----- rede neural (treino/treinar_rede.py): 448 entradas -> 256 -> 128 -> nota de cada uma das 40 cartas -----
  let camadas = null;
  function carregarRede(j) {
    const bytes = s => typeof Buffer !== 'undefined' ? new Uint8Array(Buffer.from(s, 'base64')) : Uint8Array.from(atob(s), c => c.charCodeAt(0));
    camadas = j.map(o => { const e = new Float32Array(bytes(o.e).buffer), b = new Float32Array(bytes(o.b).buffer), q = new Int8Array(bytes(o.w).buffer), [ne, ns] = o.s, w = new Float32Array(ne * ns);
      for (let i = 0; i < ns; i++) for (let k = 0; k < ne; k++) w[k * ns + i] = q[i * ne + k] * e[i];      // guardada por entrada: pula os zeros
      return { w, b, ne, ns }; });
  }
  const temRede = S => !!camadas && S.op.asPreso;
  // o que l enxerga da mesa, em números; o trunfo vira sempre o naipe 0
  function entradas(S, l) {
    const x = new Float32Array(448), m = { [S.trunfo]: 0 }; let k = 1; if (S.inverteu && S.vira) m[np(S.vira)] = k++; for (const n of NAIPES) if (!(n in m)) m[n] = k++;
    const id = c => m[np(c)] * 10 + forca(c), rel = q => (q - l + 4) % 4, feitas = S.saiu.length - S.mesa.length, meu = dupla(l);
    for (let i = 40; i < 80; i++) x[i] = 1;
    for (const c of S.saiu) x[40 + id(c)] = 0;
    for (const c of S.maos[l]) { x[id(c)] = 1; x[40 + id(c)] = 0; }
    if (S.vira) { x[40 + id(S.vira)] = 0; x[80 + id(S.vira)] = 1; }
    for (const j of S.mesa) x[80 + 40 * rel(j.l) + id(j.c)] = 1;
    for (let i = 0; i < feitas; i++) x[240 + 40 * rel(+S.quem[i]) + id(S.saiu[i])] = 1;
    for (const a of [S.trocou, ...(S.avisos || []).filter(a => a.pub || dupla(a.l) === meu)]) if (a && a.l !== l && np(a.c) === S.trunfo && a.c !== S.vira && !S.saiu.includes(a.c)) x[390 + 10 * rel(a.l) + forca(a.c)] = 1;
    const g = [0, 0]; for (const e of S.extras) g[e.d] += e.n;
    x[430 + S.rodada] = 1; x[440] = S.pontos[meu] / 120; x[441] = S.pontos[1 - meu] / 120; x[442] = +(S.trunfo === 'c'); x[443] = +S.seteSaiu; x[444] = Math.min(2, S.acumula || 0) / 2; x[445] = S.mesa.length / 3; x[446] = g[meu] / 4; x[447] = g[1 - meu] / 4;
    return { x, id };
  }
  function notas(S, l, cartas) {
    let { x: v, id } = entradas(S, l);
    camadas.forEach(({ w, b, ne, ns }, n) => { const o = Float32Array.from(b); for (let i = 0; i < ne; i++) { const a = v[i]; if (a) for (let k = 0, p = i * ns; k < ns; k++) o[k] += a * w[p + k]; } if (n < camadas.length - 1) for (let k = 0; k < ns; k++) if (o[k] < 0) o[k] = 0; v = o; });
    return cartas.map(c => v[id(c)]);
  }
  function neural(S, l, so) { const ok = so && so.length ? so : sensatas(S, l); if (ok.length < 2) return ok[0]; const n = notas(S, l, ok); return ok[n.indexOf(Math.max(...n))]; }
  // imaginação + rede: a média do que rendeu nas mãos sorteadas, somada à nota da rede, que não se ilude vendo as cartas
  let PESO_REDE = 2.5;
  function robo2(S, l, ms = 90, maximo = 260, so) {
    const ok = so && so.length ? so : sensatas(S, l); if (ok.length < 2) return ok[0];
    const soma = ok.map(() => 0); let n = 0;
    mundos(S, l, ms, maximo, W => { n++; ok.forEach((c, i) => { soma[i] += rende(W, l, c); }); });
    const q = notas(S, l, ok); ok.forEach((c, i) => { soma[i] = soma[i] / n + q[i] * PESO_REDE; });
    return ok[soma.indexOf(Math.max(...soma))];
  }
  const grupo = (S, c) => ehTrunfo(S, c) ? 'corte' : alto(c) ? 'bisca' : 'lixo';
  // a jogada de l salta aos olhos? então não há o que perguntar nem pedir
  function obvio(S, l) {
    const ok = sensatas(S, l), v = vencendo(S); if (new Set(ok.map(c => grupo(S, c))).size < 2) return true;
    if (v) {
      const p = S.mesa.reduce((s, j) => s + pts(j.c), 0), meu = dupla(v.l) === dupla(l);
      if (meu ? S.mesa.length === 3 || v.c === 'A' + S.trunfo : p >= 10) return true;
    }
    const m = {}, soma = ok.map(() => 0); let n = 0;
    mundos(S, l, 35, 60, W => { n++; ok.forEach((c, i) => { soma[i] += rende(W, l, c); }); });
    ok.forEach((c, i) => { const g = grupo(S, c); m[g] = Math.max(m[g] ?? -99, soma[i] / n); });
    const o = Object.values(m).sort((a, b) => b - a); return o[0] - o[1] > .22;
  }
  return { NIVEIS, nivelDe, NAIPES, FORCA, AVESSO, OPCOES, val, np, pts, forca, dupla, alto, novaPartida, novaMao, baterCopas, cortarBaralho, distribuir,
    terminar, jogar, revelar, fecharRevela, continuar, donosDosMaiores, fecharEspia, trocarDois, podeTrocar, fecharTroca, recolher, vencendo, trava, permitidas, visao, robo, carregarRede, temRede, joga, neural, robo2, pesoRede: p => { PESO_REDE = p; }, notas, entradas, conselho, obvio, sensatas, doTipo, tipo, instinto, PESOS, ultimaRodada };
})();
if (typeof module !== 'undefined') module.exports = Motor;
