// ===== ANFITRIÃO: conduz a partida (robôs, tempos, passagem de fase) =====
// No treino roda sozinho; no online roda no aparelho de quem abriu a mesa (e muda de mãos se ele cair).
const ESPERA_DUPLA = 10000;                              // robô esperando o pedido do parceiro
const VEZ = 30000;                                       // tempo para jogar, em milissegundos
const Relogio = { dif: 0, agora() { return Date.now() + this.dif; } };   // no online, acertado com o servidor
const TEMPO_FX = { encartar: 200, revelou: 1500, troca: 1200, cartas: 1500, recolhe: 700, cortar: 450, cortarAlto: 950, encarte: 1150, encarteSete: 2000, rodou: 1800, rele: 2100, releFundo: 2700, releCopas: 3100, gato: 4300, releFundoCopas: 4600, releFundoCopasGato: 7200, capote: 2500, thamires: 3000, bateu: 700, viradaAvesso: 1300 };
const ROBOS = ['Zeca', 'Nair', 'Tião', 'Dalva'];
// ----- falas (emotes) -----
const FALAS = {
  p1: { t: 'Chora!', e: '😂' }, p3: { t: 'Só isso?', e: '🥱' }, p4: { t: 'Vai tomar capote!', e: '🧥' }, p7: { t: 'Cara de gato vem aí', e: '🐱' },
  b1: { t: 'Boa jogada!', e: '👏' }, b2: { t: 'Vamo pra cima!', e: '💪' }, b3: { t: 'É nossa!', e: '🙌' }, b4: { t: 'Foi mal!', e: '😅' }, b5: { t: 'Joga logo!', e: '⏰' },
  // na minha vez pergunto, na vez da dupla peço; as combinações das quatro opções são montadas logo abaixo
  qe: { t: 'E aí?', r: ['corta', 'enche', 'ponto', 'deixa'] },
  sim: { t: 'Sim' }, nao: { t: 'Não' }, corte: { t: 'Corte' }, bisca: { t: 'Bisca' }, figura: { t: 'Pontinho' }, as: { t: 'Ás' }, sete: { t: 'Sete' }, lixo: { t: 'Lixo' }, nada: { t: 'Nenhum' },
  corta: { t: 'Corta' }, enche: { t: 'Enche' }, ponto: { t: 'Pontinho' }, deixa: { t: 'Deixa ir embora' }
};
// c1 a c15 e q1 a q15: cada opção vale 1, 2, 4 ou 8, e o número é a soma do que foi marcado
const OPCOES_FALA = [['corte', 'corta', 'cortar'], ['bisca', 'enche', 'encher'], ['figura', 'pontinho', 'pontinho'], ['lixo', 'deixa ir embora', 'lixo']];
const RESPOSTA = { corte: 'corta', bisca: 'enche', figura: 'ponto', lixo: 'lixo', nada: 'nada' };        // "posso cortar ou encher?" "corta"
for (let n = 1; n < 16; n++) {
  const o = OPCOES_FALA.filter((_, i) => n >> i & 1), tipos = o.map(x => x[0]), junta = p => p.length > 1 ? p.slice(0, -1).join(', ') + ' ou ' + p[p.length - 1] : p[0];
  const pede = junta(o.map(x => x[1])), verbos = [], cartas = []; for (const [t, , v] of o) t === 'corte' || t === 'bisca' ? verbos.push(v) : cartas.unshift(v);
  if (cartas.length) cartas[0] = 'jogar ' + cartas[0];                                                  // "posso jogar lixo ou pontinho?"
  FALAS['c' + n] = { t: pede[0].toUpperCase() + pede.slice(1), c: tipos };
  FALAS['q' + n] = { t: `Posso ${junta([...verbos, ...cartas])}?`, q: tipos, r: o.length > 1 ? (['corte', 'bisca', 'lixo'].every(t => tipos.includes(t)) ? tipos : [...tipos, 'nada']).map(t => RESPOSTA[t]) : ['sim', 'nao'] };
}
FALAS.c15.t = 'Pode jogar qualquer coisa'; FALAS.q15.t = 'Tô confuso, escolhe aí';
const ATENDE = { corta: ['corte'], enche: ['bisca'], ponto: ['figura'], deixa: ['lixo'] };                  // minhas respostas ao "e aí?" do parceiro
const VALE = { corte: ['corte'], bisca: ['bisca', 'figura'], figura: ['figura'], lixo: ['lixo', 'figura'] };   // o que conta como atender ao pedido
// falas para o parceiro: podem virar cochicho
const paraDupla = k => /^[qc][\de]/.test(k) || ['sim', 'nao', 'corte', 'bisca', 'figura', 'lixo', 'nada', 'corta', 'enche', 'ponto', 'deixa'].includes(k);
const MANDA = { corte: 'corta', bisca: 'enche', lixo: 'deixa' };
// quantos dos maiores cortes estão com a minha dupla, se ainda não respondi (os rivais não recebem isso)
const maoDaDupla = (S, l) => S.fase === 'espia' ? [...S.maos[(l + 2) % 4]] : null;
const meusMaiores = (S, l) => S.fase === 'jogo' && S.maiores && S.maiores.d === l % 2 && !S.maiores.ok.includes(l) ? S.maiores.n : 0;
// ----- a cabeça dos robôs: roda num trabalhador à parte, para a tela não engasgar enquanto eles pensam -----
const Cabeca = {
  contas: {
    joga: (S, l, so, folga) => Motor.joga(S, l, so, folga ? 260 : 90),
    conselho: (S, p) => Motor.conselho(S, p, 80),
    papo: (S, l) => Motor.obvio(S, l) ? null : Motor.conselho(S, (l + 2) % 4, 60),
  },
  n: 0, espera: {},
  ligar() {
    if (this.w !== undefined) return; this.w = null;
    try {
      const fonte = document.getElementById('motor').textContent + `\nconst C = { ${Object.entries(this.contas).map(([k, f]) => `${k}: ${f}`).join(', ')} };\nonmessage = e => { const [n, k, a] = e.data; postMessage([n, C[k](...a)]); };`;
      const u = URL.createObjectURL(new Blob([fonte], { type: 'text/javascript' })), w = new Worker(u);
      w.onmessage = e => { const [n, r] = e.data, f = this.espera[n]; delete this.espera[n]; f && f(r); };
      w.onerror = () => { this.w = null; for (const n in this.espera) this.espera[n](undefined, true); this.espera = {}; };
      this.w = w;
    } catch { this.w = null; }
  },
  pede(k, ...a) {
    this.ligar(); if (!this.w) return Promise.resolve(this.contas[k](...a));
    return new Promise(ok => {
      const n = ++this.n, aqui = () => { delete this.espera[n]; ok(this.contas[k](...a)); }, t = setTimeout(aqui, 2500);   // não respondeu: pensa aqui mesmo
      this.espera[n] = (r, falhou) => { clearTimeout(t); falhou ? aqui() : ok(r); };
      this.w.postMessage([n, k, a]);
    });
  },
};
class Anfitriao {
  constructor({ S, solo, conectado, mudou }) { Object.assign(this, { S, solo, conectado, mudou }); this.fxVisto = S.fx ? S.fx.id : 0; }
  static lobby(op) { return { fase: 'lobby', seq: 0, op: { ...Motor.OPCOES, ...op }, lugares: [null, null, null, null] }; }
  lugarDe(uid) { return this.S.lugares.findIndex(x => x && x.uid === uid); }
  parar() { clearTimeout(this.t); clearTimeout(this.tPedido); this.parado = true; }
  pausar(p) {
    if (!!p === !!this.pausado) return; this.pausado = p; clearTimeout(this.t);
    if (p) { this.parouEm = Relogio.agora(); return; }
    if (this.solo && this.S.fim) { this.S.fim += Relogio.agora() - this.parouEm; this.mudou(this.S); }   // no treino, a pausa para o relógio
    if (!this.solo && this.S.fim) { this.S.fim = Math.max(this.S.fim, Relogio.agora() + 15000); this.mudou(this.S); }
    this.dirigir();
  }
  publicar() { this.marcarPrazo(); this.mudou(this.S); this.dirigir(); }
  deQuem() { const S = this.S; return S.fase === 'corte' ? S.cortador : S.fase === 'jogo' ? S.vez : null; }
  // relógio de quem está na vez: só recomeça quando a vez muda, não quando alguém entra ou cai
  marcarPrazo() {
    const S = this.S, l = this.deQuem(), j = l != null && S.lugares[l], ch = [S.fase, S.mao, S.rodada, S.mesa && S.mesa.length, l, j && j.robo ? 'r' : ''].join();
    if (S.chPrazo === ch) return; S.chPrazo = ch;
    S.dura = S.fase === 'espia' ? 5000 : S.fase === 'troca' ? 10000 : !j ? 0 : !j.robo && this.conectado(j.uid) ? VEZ : S.fase === 'jogo' && this.esperaDupla(l) ? ESPERA_DUPLA : 0;
    if (S.fase === 'jogo' && S.rodada === 9) S.dura = 0;          // última carta desce sozinha
    const fx = S.fx && S.fase !== 'corte' && S.fx.id !== this.fxVisto ? Math.max(0, ...S.fx.l.map(f => TEMPO_FX[f.k] || 0)) : 0;
    S.fim = S.dura ? Relogio.agora() + S.dura + fx : null;
  }
  sentar(uid, nome) {                                   // chegou alguém
    const L = this.S.lugares, i = this.lugarDe(uid);
    if (i >= 0) { if (L[i].nome === nome) return true; L[i].nome = nome; this.S.seq++; this.publicar(); return true; }
    let v = L.findIndex(x => !x); if (v < 0) v = L.findIndex(x => x.robo);
    if (v < 0) return false;
    L[v] = { uid, nome }; this.S.seq++; this.publicar(); return true;
  }
  levantar(uid) {
    const i = this.lugarDe(uid); if (i < 0) return;
    this.S.lugares[i] = this.S.fase === 'lobby' ? null : { robo: true, nome: this.nomeRobo() };
    this.S.seq++; this.publicar();
  }
  nomeRobo() { return ROBOS.find(n => !this.S.lugares.some(x => x && x.robo && x.nome === n)) || 'Robô'; }
  acao(uid, a) {
    const S = this.S, l = this.lugarDe(uid); if (l < 0 || !a) return false;
    const chefe = uid === this.chefe; let ok = false;
    switch (a.t) {
      case 'lugar': if (S.fase === 'lobby' && a.n >= 0 && a.n < 4 && !S.lugares[a.n]) { S.lugares[a.n] = S.lugares[l]; S.lugares[l] = null; ok = true; } break;
      case 'op': if (chefe && S.fase === 'lobby' && a.k in Motor.OPCOES) { S.op[a.k] = a.k === 'aposta' ? (MESAS[+a.v] ? +a.v : 0) : a.k === 'nivel' ? (Motor.NIVEIS.includes(a.v) ? a.v : 'dificil') : !!a.v; ok = true; } break;
      case 'comecar': if (chefe && (S.fase === 'lobby' || S.fase === 'fimPartida')) return this.comecar(), true; break;
      case 'revanche':                                           // mesma mesa, duplas trocadas: em três revanches, cada um joga com todos
        if (S.fase !== 'fimPartida') return false;
        if (chefe) { const [a, b, c, d] = S.lugares; S.lugares = [a, d, b, c]; this.comecar(true); return true; }
        if ((S.quer || []).includes(l)) return false; S.quer = [...(S.quer || []), l]; S.seq++; this.mudou(S); return true;
      case 'lobby': if (chefe && S.fase === 'fimPartida') { this.S = { ...Anfitriao.lobby(S.op), seq: S.seq, lugares: S.lugares.map(x => x && x.robo ? null : x) }; this.S.seq++; this.publicar(); return true; } break;
      case 'copas': ok = Motor.baterCopas(S, l); break;
      case 'corte': ok = Motor.cortarBaralho(S, l, a.pos); break;
      case 'jogar': ok = a.seq === S.seq && Motor.jogar(S, l, String(a.c)); break;
      case 'troca': ok = a.seq === S.seq && Motor.trocarDois(S, l); break;
      case 'sinal': return this.sinal(l, a.k);
      case 'vai': { const p = (l + 2) % 4; if (S.fase !== 'jogo' || S.vez !== p || !this.ehRobo(p)) return false; this.jogarLogo(300); return true; }      // não é fala: só libera o parceiro robô
      case 'fala': if (!S.maos || !Object.hasOwn(FALAS, a.k) || !paraDupla(a.k)) return false; this.falarDupla(l, a.k); this.ouviu(l, a.k); return true;
      case 'maiores':
        if (a.r === 'revelar') ok = Motor.revelar(S, l);
        else if (S.maiores) ok = Motor.continuar(S, l);
        break;
      case 'acabar': return this.pedirFim(l);
      case 'acabarOk': return this.responderFim(l, !!a.v);
      case 'seguir': if ((this.solo || chefe) && S.fase === 'fimMao') { Motor.novaMao(S); ok = true; } break;
    }
    if (ok) { if (['lugar', 'op'].includes(a.t)) S.seq++; this.publicar(); }
    return ok;
  }
  // ----- robôs conversando -----
  ehRobo(l) { const x = this.S.lugares[l]; return !!x && (!!x.robo || !this.conectado(x.uid)); }
  // robô cuja dupla é uma pessoa presente: espera o pedido dela antes de jogar
  esperaDupla(l) { return this.ehRobo(l) && !this.ehRobo((l + 2) % 4) && Motor.permitidas(this.S, l).length > 1; }
  diz(l, k, ms = 0) { setTimeout(() => { if (!this.parado && !this.pausado && this.S.maos && this.dizer) paraDupla(k) ? this.falarDupla(l, k) : this.dizer(l, k); }, ms); }
  costuma() { return Math.random() < .7; }                 // com mais de um tipo de carta, o robô costuma perguntar "e aí?" para a pessoa da dupla
  escutam() { return crypto.getRandomValues(new Uint32Array(1))[0] % 10 < 6; }      // 6 em cada 10 vezes os rivais ouvem
  // fala para o parceiro: a mesa toda ouve ou só a dupla. Pergunta ou pedido cochichado tem resposta cochichada
  falarDupla(l, k, coch) {
    const abre = !!(FALAS[k].r || FALAS[k].c), u = this.conversa, ch = this.S.chPrazo; if (u && u.l === (l + 2) % 4 && u.coch && Relogio.agora() - u.em < 20000 && (!abre || (FALAS[k].c && u.ch === ch))) coch = true;
    coch ??= !this.escutam(); if (abre) this.conversa = { l, coch, ch, em: Relogio.agora() };
    coch ? this.cochichar(l, k) : this.dizer(l, k); return coch;
  }
  provocar(l, ms) {
    const S = this.S, d = l % 2, op = ['p1', 'p3', 'p4']; if (S.placar[1 - d] === 0 && S.placar[d] > 1) op.push('p7', 'p7');
    this.diz(l, op[Math.random() * op.length | 0], ms);
  }
  // jogada muito boa: quantas provocações ela merece (0 = nenhuma)
  jogadaca(f) {
    const S = this.S; if (/^rele/.test(f.k) || f.k === 'gato' || f.k === 'capote') return 3; if (f.k === 'rodou') return 2;
    if (f.l == null || !f.c || !S.mesa) return 0; const deles = S.mesa.filter(j => j.l % 2 !== f.l % 2);
    if (f.k === 'encarteSete' && deles.some(j => j.c === '7' + f.c[1])) return 3;          // ás em cima do 7
    return /^cortar/.test(f.k) && deles.some(j => Motor.alto(j.c)) ? 2 : 0;                                // cortou uma bisca deles
  }
  // os robôs da dupla ficam uns segundos zoando os rivais
  zoar(f, n, ms) {
    const S = this.S, d = f.l != null ? f.l % 2 : f.d, r = (f.l != null ? [f.l] : [d, d + 2]).filter(l => this.ehRobo(l)); if (!r.length) return;
    const p = (f.l != null ? f.l + 2 : 0) % 4; if (f.l != null && n > 2 && this.ehRobo(p)) r.push(p);
    const op = ['p1', 'p3']; if (S.fase !== 'fimPartida') { if (f.k !== 'capote') op.push('p4'); if (S.placar[1 - d] === 0 && S.placar[d] > 1) op.push('p7'); }
    op.sort(() => Math.random() - .5); for (let i = 0; i < n; i++) this.diz(r[i % r.length], op[i % op.length], ms + i * 1500);
  }
  // ----- terminar o jogo agora -----
  // robô perdendo no apostado só entrega a partida quando ela já está quase no fim; com uma pessoa na dupla, vai com ela
  roboAceita(l) { const S = this.S, d = l % 2, n = S.placar[1 - d]; return !S.op.aposta || !this.ehRobo((l + 2) % 4) || n < S.placar[d] || n >= 3 || S.pedido.l % 2 === d; }
  recusar(l, por) { this.S.pedido = null; this.S.recusa = { l, por, id: Math.random().toString(36).slice(2, 8) }; clearTimeout(this.tPedido); }
  // todos já responderam? devolve true se a partida acabou
  verPedido() {
    const S = this.S, p = S.pedido; if (!p) return false;
    for (let l = 0; l < 4; l++) {
      if (p.ok.includes(l)) continue; if (!this.ehRobo(l)) return false;
    }
    clearTimeout(this.tPedido); const nega = [0, 1, 2, 3].find(l => !p.ok.includes(l) && !this.roboAceita(l));
    if (nega != null) { this.recusar(nega, 'robo'); this.mudou(S); return false; }
    if (!Motor.terminar(S, p.l)) return false; this.publicar(); return true;
  }
  pedirFim(l) {
    const S = this.S; if (S.pedido || !S.maos || S.fase === 'fimPartida' || (S.op.aposta && !(S.placar[0] + S.placar[1]))) return false;
    const id = Math.random().toString(36).slice(2, 8); S.pedido = { l, ok: [l], id };
    this.tPedido = setTimeout(() => { if (!this.parado && this.S.pedido && this.S.pedido.id === id) { this.recusar(null, 'tempo'); this.mudou(this.S); } }, 30000);
    if (!this.verPedido()) this.mudou(S); return true;
  }
  responderFim(l, sim) {
    const S = this.S; if (!S.pedido || S.pedido.ok.includes(l)) return false;
    if (sim) S.pedido.ok.push(l); else this.recusar(l, 'pessoa');
    if (!this.verPedido()) this.mudou(S); return true;
  }
  jogarLogo(ms) { this.S.fim = Math.min(this.S.fim || Infinity, Relogio.agora() + ms); this.dirigir(); }
  // robô que levou algo: às vezes devolve, às vezes responde
  reagiu(l, k) {
    const S = this.S, a = +k[2]; if (!S.maos || !this.ehRobo(a) || a === l) return; const r = Math.random(), junto = a % 2 === l % 2;
    if (k[1] === 'p' || k[1] === 'f') { if (r < .5) this.diz(a, junto ? 'b3' : 'p1', 1500); } else if (r < .45) this.diz(a, `z${'tc'[Math.random() * 2 | 0]}${l}`, 1500); else if (r < .7) this.diz(a, junto ? 'b4' : 'p3', 1500);
  }
  // alguém falou (só pessoas chegam aqui)
  ouviu(l, k) {
    if (Reacoes.ehReacao(k)) return this.reagiu(l, k);
    const S = this.S, f = FALAS[k], p = (l + 2) % 4; if (!f || !S.maos || !S.lugares[l] || S.lugares[l].robo) return;
    if (k === 'b5' && S.fase === 'jogo' && S.vez === p && this.ehRobo(p)) return this.jogarLogo(300);
    if (/^p\d/.test(k)) {
      const r = [(l + 1) % 4, (l + 3) % 4].filter(x => this.ehRobo(x)); if (r.length && Math.random() < .5) this.provocar(r[Math.random() * r.length | 0], 1200); return;
    }
    if (S.fase !== 'jogo' || !this.ehRobo(p)) return;
    const dele = S.vez === p, tipos = f.c || (this.perguntou === S.chPrazo && ATENDE[k]);
    if (tipos && dele) {                                                      // pediu: o parceiro obedece, se tiver
      const cartas = tipos.length > 3 ? [] : [...new Set(tipos.flatMap(t => Motor.doTipo(S, p, t)))];      // "qualquer coisa": ele escolhe
      if (cartas.length) this.ordem = { ch: S.chPrazo, cartas };
      this.pediram = { ch: S.chPrazo, tipos, coch: !!this.conversa?.coch }; this.jogarLogo(1300);
    }
    else if (k === 'qe' && S.vez === l) { const ch = S.chPrazo; Cabeca.pede('conselho', S, p).then(q => { if (this.S.chPrazo === ch) this.diz(p, MANDA[q], 550); }); }
    else if (f.q && S.vez === l) { const ch = S.chPrazo; this.responder(p, f.q).then(r => { if (this.S.chPrazo === ch) this.diz(p, r, 550); }); }
  }
  // o parceiro p quer que eu jogue isso? bisca e pontinho se ele tem corte, corte se ele tem bisca, lixo se não tem nem um nem outro
  quer(p, t) {
    const S = this.S, m = S.maos[p].map(c => Motor.tipo(S, c)), corte = m.includes('corte'), bisca = m.includes('bisca');
    return t === 'corte' ? bisca : t === 'lixo' ? !corte && !bisca : corte;
  }
  async responder(p, q) {
    const S = this.S, jogou = S.mesa.some(j => j.l === p); if (q.length > 3) return RESPOSTA[await Cabeca.pede('conselho', S, p)];      // "escolhe aí"
    let ok = q.filter(t => this.quer(p, t));
    if (jogou || ok.length > 1) { const c = await Cabeca.pede('conselho', S, p); if (jogou) ok = q.filter(t => VALE[c].includes(t)); else if (ok.includes(c)) ok = [c]; }   // já jogou nesta rodada: opina pela mesa
    return q.length === 1 ? (ok.length ? 'sim' : 'nao') : RESPOSTA[ok[0] || 'nada'];
  }
  // dois robôs em dupla combinando a jogada de l; devolve quanto tempo a conversa leva
  papo(l, at, quer) {
    const S = this.S, p = (l + 2) % 4, r = Math.random(), cartas = Motor.doTipo(S, l, quer), n = { corte: 1, bisca: 2, lixo: 8 }[quer];
    if (r < .72 && r >= .4) { this.diz(p, 'c' + n, at + 400); if (cartas.length) this.ordem = { ch: S.chPrazo, cartas }; return 1900; }
    if (r < .4) { this.diz(l, 'qe', at + 300); this.diz(p, MANDA[quer], at + 1500); if (cartas.length) this.ordem = { ch: S.chPrazo, cartas }; return 2900; }
    const sim = this.quer(p, quer); this.diz(l, 'q' + n, at + 300); this.diz(p, sim ? 'sim' : 'nao', at + 1500); if (sim && cartas.length) this.ordem = { ch: S.chPrazo, cartas };
    return 2900;
  }
  // "ás" e "sete" de trunfo: só quem tem a carta fala; 6 em cada 10 vezes a mesa toda escuta, nas outras é cochicho
  sinal(l, k) {
    const S = this.S, c = (k === 'as' ? 'A' : '7') + S.trunfo; if (!S.maos || !S.trunfo || !['as', 'sete'].includes(k) || !S.maos[l].includes(c)) return false;
    const pub = this.escutam(); S.avisos = (S.avisos || []).filter(a => a.c !== c || a.pub).concat({ l, c, pub });
    if (pub) this.dizer(l, k); else this.cochichar(l, k); return true;
  }
  // robô que acabou de pegar o ás ou o sete de trunfo: metade das vezes tenta avisar a dupla
  avisarNovas(ms) {
    const S = this.S; this.decidiu ??= new Set();
    for (let l = 0; l < 4; l++) if (this.ehRobo(l)) for (const [c, k] of [['7', 'sete'], ['A', 'as']]) {
      const ch = S.mao + '.' + l + c; if (!S.maos[l].includes(c + S.trunfo) || this.decidiu.has(ch)) continue; this.decidiu.add(ch);
      if (Math.random() < .5) setTimeout(() => { if (!this.parado && !this.pausado) this.sinal(l, k); }, ms + 300 + Math.random() * 900);
    }
  }
  jogarRobo(l) {
    const S = this.S, o = this.ordem && this.ordem.ch === S.chPrazo ? this.ordem.cartas.filter(c => !Motor.trava(S, l, c) && S.maos[l].includes(c)) : null; this.ordem = null;
    const ch = this.pensando = S.chPrazo;
    Cabeca.pede('joga', S, l, o, true).then(c => {
      if (this.pensando === ch) this.pensando = ''; if (this.parado || this.S !== S || S.chPrazo !== ch) return;
      if (this.pausado) return;                                      // ao voltar da pausa ele pensa de novo
      const ped = this.pediram && this.pediram.ch === ch ? this.pediram : null, pedido = ped && ped.tipos, tp = Motor.tipo(S, c); this.pediram = null;
      if (!Motor.jogar(S, l, c)) return;
      if (pedido && !pedido.some(t => VALE[t].includes(tp))) ped.coch ? setTimeout(() => { if (!this.parado) this.cochichar(l, 'b4'); }, 600) : this.diz(l, 'b4', 600);      // não deu para atender
      this.publicar();
    });
  }
  cairCarta(l) { const ok = Motor.permitidas(this.S, l); if (Motor.jogar(this.S, l, ok[crypto.getRandomValues(new Uint32Array(1))[0] % ok.length])) this.S.fx.l.unshift({ k: 'tempo', l }); }
  comecar(rev) {
    const L = this.S.lugares, fx = this.S.fx ? this.S.fx.id : 0, seq = this.S.seq;
    for (let i = 0; i < 4; i++) if (!L[i]) L[i] = { robo: true, nome: this.nomeRobo() };
    const op = this.S.op; this.S = Motor.novaPartida(op); this.S.partida = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => 'abcdefghijkmnpqrstuvwxyz23456789'[x % 32]).join(''); if (rev) this.S.rev = this.S.partida; this.S.lugares = L; this.S.seq = seq + 1; this.S.fx = { id: fx + 1, l: [{ k: 'inicio' }] };
    this.publicar();
  }
  dirigir() {
    clearTimeout(this.t); if (this.parado || this.pausado) return; if (this.S.pedido && this.verPedido()) return;
    const S = this.S; let ms = null, faz = null, extra = 0; const novoFx = S.fx && S.fx.id !== this.fxVisto;
    if (S.fx && S.fx.id !== this.fxVisto) { this.fxVisto = S.fx.id; extra = Math.max(0, ...S.fx.l.map(f => TEMPO_FX[f.k] || 0)); }
    const vezDe = this.deQuem();
    const j = vezDe != null && S.lugares[vezDe];
    const ultima = S.fase === 'jogo' && S.rodada === 9, aqui = j && !j.robo && !ultima && this.conectado(j.uid);    // pessoa presente: joga no tempo dela
    let espera = !j ? 0 : aqui ? Math.max(200, S.fim - Relogio.agora() + 500) : j.robo ? 750 + Math.random() * 650 : 10000;
    if (aqui) extra = 0;
    else if (ultima) espera = 800;
    else if (j && S.fase === 'jogo') {
      if (S.fim && S.dura === ESPERA_DUPLA) {
        const ch = S.chPrazo, p = vezDe; if (this.vista !== ch) { this.vista = ch; if (j.robo && this.costuma() && new Set(Motor.permitidas(S, p).map(c => Motor.tipo(S, c))).size > 1) { this.perguntou = ch; setTimeout(() => { if (this.S === S && S.chPrazo === ch && !this.ordem && !this.pediram && this.pensando !== ch) this.diz(p, 'qe'); }, extra + 700); } }
        espera = Math.max(100, S.fim - Relogio.agora()); extra = 0;
      }
      else if (j.robo && this.ehRobo((vezDe + 2) % 4) && Motor.permitidas(S, vezDe).length > 1) {
        if (this.papoCh !== S.chPrazo) {
          const ch = this.papoCh = S.chPrazo, desde = Relogio.agora() + extra; this.papoAte = 0;
          if (Math.random() < .55) Cabeca.pede('papo', S, vezDe).then(q => {
            if (!q || this.parado || this.pausado || this.S !== S || S.chPrazo !== ch || this.pensando === ch) return;
            const at = Math.max(0, desde - Relogio.agora()); this.papoAte = Relogio.agora() + at + this.papo(vezDe, at, q); this.dirigir();
          });
        }
        if (this.papoAte) { espera = Math.max(400, this.papoAte - Relogio.agora()); extra = 0; }
      }
    }
    // dupla só de robôs com os maiores cortes: sempre revela
    if (S.fase === 'jogo' && S.maiores) {
      const d = S.maiores.d, ch = S.mao + '.' + S.rodada;
      if (this.revCh !== ch && S.lugares[d].robo && S.lugares[d + 2].robo) {
        this.revCh = ch; const l = d + 2 * (Math.random() * 2 | 0);
        setTimeout(() => { if (this.parado || this.pausado) { this.revCh = ''; return; } if (this.S === S && S.mao + '.' + S.rodada === ch && Motor.revelar(S, l)) this.publicar(); }, extra + 1500);
      }
    }
    if (novoFx && S.maos && S.fx.l.some(f => f.k === 'cartas' || f.k === 'recolhe')) this.avisarNovas(TEMPO_FX.cartas);
    if (novoFx) for (const f of S.fx.l) {              // robô elogia a dupla
      const p = f.l != null ? (f.l + 2) % 4 : -1;
      if (p >= 0 && this.ehRobo(p) && (/^rele|rodou|cortarAlto|encarteSete/.test(f.k) || (f.k === 'encarte' && Math.random() < .5)) && Math.random() < .35) this.diz(p, Math.random() < .75 ? 'b1' : 'b2', (TEMPO_FX[f.k] || 0) + 500);
    }
    if (novoFx) for (const f of S.fx.l) if (f.l != null && this.ehRobo(f.l) && Math.random() < ({ cortarAlto: .18, encarte: .15 }[f.k] || 0) && !this.jogadaca(f)) this.provocar(f.l, (TEMPO_FX[f.k] || 0) + 200);
    if (novoFx) for (const f of S.fx.l) { const n = this.jogadaca(f); if (n) { this.zoar(f, n, extra + 200); break; } }
    if (S.fase === 'corte') { { ms = j.robo ? 1700 : espera; faz = () => { const d = vezDe % 2; (S.placar[d] < S.placar[1 - d] && Math.random() < .5) ? Motor.baterCopas(S, vezDe) : Motor.cortarBaralho(S, vezDe, 4 + Math.random() * 32); }; } }
    else if (S.fase === 'virada') { ms = S.inverteu ? 4300 : 2900; faz = () => Motor.distribuir(S); }
    else if (S.fase === 'troca') {                    // janela para trocar o 2: robô troca logo, pessoa tem os 10 segundos
      const r = [0, 1, 2, 3].find(l => this.ehRobo(l) && Motor.podeTrocar(S, l)); extra = 0;
      ms = Math.max(100, S.fim - Relogio.agora() - (r != null ? S.dura - 1200 - Math.random() * 1800 : 0)); faz = () => r != null ? Motor.trocarDois(S, r) : Motor.fecharTroca(S);
    }
    else if (S.fase === 'espia') { extra = 0; ms = Math.max(100, S.fim - Relogio.agora()); faz = () => Motor.fecharEspia(S); }
    else if (S.fase === 'revela') { ms = 4500; faz = () => Motor.fecharRevela(S); }
    else if (S.fase === 'jogo') { ms = espera; faz = () => aqui ? this.cairCarta(vezDe) : this.jogarRobo(vezDe); }
    else if (S.fase === 'fimVaza') { ms = 1500; faz = () => Motor.recolher(S); }
    else if (S.fase === 'fimMao' && !this.solo) { ms = 9000; faz = () => Motor.novaMao(S); }
    if (S.fase === 'jogo' && this.pensando === S.chPrazo) return;      // já está pensando nesta jogada
    if (faz) this.t = setTimeout(() => { if (S.fase === 'jogo' && !aqui) return faz(); faz(); this.publicar(); }, ms + extra);
  }
}

// ===== TREINO: mesa local contra robôs =====
class MesaTreino {
  constructor(nome, aoMudar, salvo) {
    this.solo = true; this.uid = 'eu'; Relogio.dif = 0;
    const S = salvo || Anfitriao.lobby(Loja.op); if (!salvo) S.lugares[0] = { uid: 'eu', nome }; else if (S.fim) S.fim = Date.now() + S.dura;
    this.h = new Anfitriao({ S, solo: true, conectado: () => true, mudou: s => { this.v = Motor.visao2(s); this.salvar(s); const l = this.h.lugarDe('eu'); this.mao = s.maos ? [...s.maos[l]] : []; this.maiores = meusMaiores(s, l); this.par = maoDaDupla(s, l); aoMudar(this); } });
    this.h.chefe = 'eu'; this.h.dizer = (l, k) => this.aoFalar(l, k); this.h.cochichar = (l, k) => { if (l % 2 === this.h.lugarDe('eu') % 2) this.aoFalar(l, k, true); };
  }
  get chefe() { return true; }
  iniciar() { this.h.comecar(); }
  // partida apostada contra robôs fica guardada: fechar a página sem querer não perde a entrada
  salvar(s) { if (s.op.aposta && s.fase !== 'lobby' && s.fase !== 'fimPartida') Loja.guardar('solo', { uid: Conta.user?.uid, S: s }); else if (Loja.d.solo) Loja.guardar('solo', null); }
  enviar(a) { return this.h.acao('eu', { ...a, seq: this.v.seq }); }
  pausar(p) { this.h.pausar(p); }
  falar(k) { if (paraDupla(k)) return this.enviar({ t: 'fala', k }); const l = this.h.lugarDe('eu'); this.aoFalar(l, k); this.h.ouviu(l, k); }
  sair() { this.h.parar(); if (this.v.op.aposta) Loja.guardar('solo', null); }
}
Motor.visao2 = S => S.fase === 'lobby' ? S : Motor.visao(S);

// ===== ONLINE: Firebase Realtime Database =====
// mesas/CODIGO/meta/host       uid de quem conduz
// mesas/CODIGO/jogadores/UID   { nome, on, em }
// mesas/CODIGO/pub             o que todos veem (JSON)
// mesas/CODIGO/maos/UID        as cartas de cada um (JSON, só o dono lê)
// mesas/CODIGO/segredo         a partida inteira (JSON, só quem conduz lê)
// mesas/CODIGO/acoes/UID       última jogada pedida por cada um (JSON)
// mesas/CODIGO/falas/UID       último emote de cada um (JSON; robôs usam robo0 a robo3)
const Fire = {
  cfg: () => (window.BISCA_FIREBASE && window.BISCA_FIREBASE.databaseURL ? window.BISCA_FIREBASE : null),
  op: () => ({ caminho: 'mesas', loginAnonimo: true, ...(window.BISCA_OPCOES || {}) }),
  base() {                                            // carrega o Firebase, sem entrar em conta nenhuma
    return this.pronto ||= (async () => {
      const V = 'https://www.gstatic.com/firebasejs/13.5.1/', cfg = this.cfg();
      const [{ initializeApp }, D, A] = await Promise.all(['firebase-app.js', 'firebase-database.js', 'firebase-auth.js'].map(f => import(V + f)));
      const app = initializeApp(cfg); this.D = D; this.A = A;
      if (this.op().loginAnonimo) { this.auth = A.getAuth(app); if (cfg.authEmulator) A.connectAuthEmulator(this.auth, cfg.authEmulator, { disableWarnings: true }); }
      this.db = D.getDatabase(app);
      return this;
    })().catch(e => { this.pronto = null; throw e; });
  },
  async ligar() {
    if (Conta.ligada) { await Conta.preparar(); if (!Conta.user) throw new Error('semconta'); this.uid = Conta.user.uid; return this; }
    await this.base(); const auth = this.auth; if (!auth) { this.uid = Loja.idLocal(); return this; }
    await auth.authStateReady(); this.uid = (auth.currentUser || (await this.A.signInAnonymously(auth)).user).uid; return this;
  },
};
const prazo = (p, ms) => Promise.race([p, new Promise((_, n) => setTimeout(() => n(new Error('tempo')), ms))]);

class MesaOnline {
  constructor(nome, aoMudar, aviso) { Object.assign(this, { nome, aoMudar, aviso, jog: {}, mao: [], v: null, soltar: [] }); }
  r(c = '') { return Fire.D.ref(Fire.db, `${Fire.op().caminho}/${this.cod}${c ? '/' + c : ''}`); }
  async criar() {
    await prazo(Fire.ligar(), 15000); this.uid = Fire.uid; const { get, set } = Fire.D;
    const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    for (let i = 0; ; i++) {
      this.cod = Array.from(crypto.getRandomValues(new Uint8Array(4)), x => L[x % L.length]).join('');
      if (!(await prazo(get(this.r('meta')), 12000)).exists()) break;
      if (i > 6) throw new Error('codigo');
    }
    await set(this.r('meta/host'), this.uid);
    await this.entrarNaSala();
    this.assumir(Anfitriao.lobby(Loja.op), true);
    this.ouvir();
  }
  async entrar(cod) {
    await prazo(Fire.ligar(), 15000); this.uid = Fire.uid; const { get, onValue, ref } = Fire.D;
    this.cod = String(cod).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (this.cod.length !== 4) throw new Error('naoexiste');
    if (!(await prazo(get(this.r('meta')), 12000)).exists()) throw new Error('naoexiste');
    await new Promise(ok => onValue(ref(Fire.db, '.info/serverTimeOffset'), s => { Relogio.dif = s.val() || 0; ok(); }, { onlyOnce: true }));
    let j = null; try { j = (await get(this.r('jogadores'))).val(); } catch {}         // só quem já é da mesa consegue ler antes de entrar
    await this.entrarNaSala();
    if (!j) { j = { ...(await get(this.r('jogadores'))).val() }; delete j[this.uid]; }
    let fase = 'lobby'; try { fase = JSON.parse((await get(this.r('pub'))).val()).fase; } catch {}
    if (fase !== 'lobby' && this.vaziaHa(j) > 60000) { await this.apagar(); throw new Error('fechada'); }
    this.ouvir();
  }
  // há quanto tempo não tem ninguém de verdade na mesa (0 = tem gente)
  vaziaHa(j) { const v = Object.values(j || {}); return !v.length || v.some(x => x.on) ? 0 : Relogio.agora() - Math.max(...v.map(x => x.em)); }
  async apagar() { this.motivo = 'A mesa fechou: ficou um minuto sem ninguém.'; await Fire.D.set(this.r('meta/host'), this.uid); await Fire.D.remove(this.r()); }
  presenca(on) { return Fire.D.update(this.r('jogadores/' + this.uid), { on, em: on ? Relogio.agora() : Fire.D.serverTimestamp() }); }
  // avisa a mesa se dá para pagar a entrada do modo apostado
  conferirMoedas() { const t = Conta.podeApostar(entradaDe(this.v)); if (this.saiu || !this.v || !Conta.d || t === this.temAntes) return; this.temAntes = t; Fire.D.update(this.r('jogadores/' + this.uid), { tem: t }).catch(() => {}); }
  async entrarNaSala() {
    const { set, onValue, ref, onDisconnect, serverTimestamp } = Fire.D, eu = this.r('jogadores/' + this.uid);
    await set(this.r('jogadores/' + this.uid), { nome: this.nome, on: true, em: Relogio.agora(), ...(Conta.ligada ? { tem: Conta.podeApostar() } : {}) });
    this.temAntes = Conta.podeApostar();
    Loja.guardar('mesa', this.cod);
    this.soltar.push(onValue(ref(Fire.db, '.info/connected'), async s => {
      this.ligado = !!s.val(); this.aoMudar(this);
      if (this.ligado && !this.saiu) { try { await onDisconnect(eu).update({ on: false, em: serverTimestamp() }); await this.presenca(!document.hidden || !this.v || this.v.fase === 'lobby'); if (this.h) this.gravar(this.h.S); } catch (e) { console.warn(e); } }
    }));
    const vis = () => this.visivel(!document.hidden);
    document.addEventListener('visibilitychange', vis); this.soltar.push(() => document.removeEventListener('visibilitychange', vis));
  }
  ouvir() {
    const { onValue } = Fire.D, erro = e => { console.warn(e); };
    const json = s => { try { return JSON.parse(s.val()); } catch { return null; } };
    this.soltar.push(
      onValue(Fire.D.ref(Fire.db, '.info/serverTimeOffset'), s => { Relogio.dif = s.val() || 0; }),
      onValue(this.r('meta/host'), s => { this.host = s.val(); if (this.host !== this.uid && this.h && !this.criando) this.largar(); if (!this.host && this.v) this.fim(); else { this.vigiar(); this.aoMudar(this); } }, erro),
      onValue(this.r('jogadores'), s => { this.jog = s.val() || {}; if (this.h) this.conferir(); this.vigiar(); this.aoMudar(this); }, erro),
      onValue(this.r('pub'), s => { const v = json(s); if (!v) return; this.novoV = v; this.juntar(); }, erro),
      onValue(this.r('falas'), s => {
        const t = s.val() || {}, novo = !this.falasVistas; this.falasVistas ||= {};
        for (const u in t) { let f; try { f = JSON.parse(t[u]); } catch { continue; } if (this.falasVistas[u] === f.id) continue; this.falasVistas[u] = f.id; if (novo || !this.v || !(Object.hasOwn(FALAS, f.k) || Reacoes.ehReacao(f.k))) continue;
          const l = /^robo[0-3]$/.test(u) ? +u[4] : this.v.lugares.findIndex(x => x && x.uid === u); if (l < 0) continue;
          this.aoFalar(l, f.k); if (this.h && u.slice(0, 4) !== 'robo') this.h.ouviu(l, f.k); }
      }, erro),
      onValue(this.r('maos/' + this.uid), s => {
        const m = this.novaMao = json(s), co = m && m.co; if (co && co.id !== this.cochVisto) { this.cochVisto = co.id; if (this.jaTeve && FALAS[co.k]) setTimeout(() => this.aoFalar(co.l, co.k, true), 30); }
        this.jaTeve = true; this.juntar();
      }, erro));
  }
  // só mostra quando a mesa e a mão são do mesmo instante
  juntar() {
    const v = this.novoV, m = this.novaMao; if (!v) return;
    const sentado = v.lugares.some(x => x && x.uid === this.uid);
    if (v.maoN !== undefined && sentado && (!m || m.seq !== v.seq)) return;
    this.v = v; this.mao = v.maoN !== undefined && m ? m.mao : []; this.maiores = (v.maoN !== undefined && m && m.ma) || 0; this.par = (v.fase === 'espia' && m && m.par) || null; this.aoMudar(this);
    if (this.host === this.uid && !this.h) this.vigiar();
  }
  get chefe() { return this.host === this.uid; }
  // ----- conduzir -----
  assumir(S, novo) {
    if (this.h) this.h.parar();
    this.host = this.uid; S.pedido = null; if (S.fim) S.fim = Math.max(S.fim, Relogio.agora() + 6000);
    this.h = new Anfitriao({ S, conectado: u => !!(this.jog[u] && this.jog[u].on), mudou: s => this.gravar(s) });
    this.h.chefe = this.uid; this.h.dizer = (l, k) => this.falar(k, 'robo' + l);
    this.h.cochichar = (l, k) => { this.coch = { l, k, id: Math.random().toString(36).slice(2, 8) }; this.gravar(this.h.S); };   // vai junto com as cartas, que só o dono lê
    if (novo) this.h.sentar(this.uid, this.nome);
    const vistos = {}; let primeira = true;
    const parar = Fire.D.onValue(this.r('acoes'), s => {
      const t = s.val() || {};
      for (const u in t) { let a; try { a = JSON.parse(t[u]); } catch { continue; } if (vistos[u] === a.id) continue; vistos[u] = a.id; if ((!primeira || a.seq === this.h?.S.seq) && this.h) this.h.acao(u, a); }
      primeira = false;
    }, e => console.warn(e));
    const h = this.h; this.pararAcoes = parar;
    if (!novo) { this.conferir(); if (this.h === h) this.gravar(h.S), h.dirigir(); }
  }
  largar() { if (this.h) { this.h.parar(); this.h = null; this.pararAcoes && this.pararAcoes(); } }
  gravar(S) {
    if (!this.h && this.v) return;
    const v = Motor.visao2(S), u = { pub: null, segredo: JSON.stringify(S) };
    if (S.maos) { v.maoN = S.mao; S.lugares.forEach((x, i) => { if (x.uid) u['maos/' + x.uid] = JSON.stringify({ seq: S.seq, mao: S.maos[i], ...(S.fase === 'espia' ? { par: maoDaDupla(S, i) } : {}), ...(meusMaiores(S, i) ? { ma: S.maiores.n } : {}), ...(this.coch && this.coch.l % 2 === i % 2 ? { co: this.coch } : {}) }); }); }
    u.pub = JSON.stringify(v);
    Fire.D.update(this.r(), u).catch(e => console.warn('gravar', e.message));
  }
  conferir() {                                       // senta quem chegou, tira quem saiu
    const h = this.h; if (!h) return;
    for (const x of [...h.S.lugares]) if (x && x.uid && x.uid !== this.uid && !this.jog[x.uid]) h.levantar(x.uid);
    Object.entries(this.jog).sort((a, b) => a[1].em - b[1].em).forEach(([u, j]) => { if (j.on) h.sentar(u, String(j.nome).slice(0, 14)); });
    const on = JSON.stringify(Object.entries(this.jog).map(([u, j]) => [u, j.on])); if (on !== this.onAntes) { this.onAntes = on; h.dirigir(); }
  }
  vigiar() {                                         // quem conduzia caiu? o próximo assume
    clearTimeout(this.tv); if (this.h || !this.host || !this.v || this.saiu || document.hidden) return;
    const volta = this.host === this.uid;              // recarreguei a página e ainda sou eu quem conduz
    const j = this.jog[this.host]; if (j && j.on && !volta) return;
    const fila = this.v.lugares.filter(x => x && x.uid && this.jog[x.uid] && this.jog[x.uid].on).map(x => x.uid), pos = fila.indexOf(this.uid);
    if (pos < 0) return;
    const base = volta ? 50 : !j ? 300 : this.v.fase === 'lobby' ? 40000 : 3500;
    this.tv = setTimeout(async () => {
      try {
        await Fire.D.set(this.r('meta/host'), this.uid);
        const s = JSON.parse((await Fire.D.get(this.r('segredo'))).val());
        if (this.host === this.uid && !this.h) { this.assumir(s); if (!volta) this.aviso('Você assumiu a condução da mesa.'); this.aoMudar(this); }
      } catch (e) { console.warn('assumir', e.message); }
    }, volta ? base : base + pos * 2500);
  }
  async visivel(sim) {                               // app escondido conta como fora da mesa
    if (this.saiu || !this.v || (this.v.fase === 'lobby' && !this.dormiu)) return this.vigiar();
    clearTimeout(this.tz);
    if (!sim) {
      if (this.h) this.h.pausar(true); this.dormiu = Relogio.agora(); this.presenca(false).catch(() => {});
      this.tz = setTimeout(() => this.fecharSeVazia().catch(() => {}), 61000); return;
    }
    const d = this.dormiu; this.dormiu = 0;
    if (d) try {
      if (await this.fecharSeVazia(d)) return;
      await this.presenca(true); const h = (await Fire.D.get(this.r('meta/host'))).val();
      if (this.h) { if (h === this.uid) this.h.pausar(false); else this.largar(); }
    } catch (e) { console.warn('volta', e.message); }
    this.vigiar();
  }
  // um minuto sem nenhuma pessoa: fecha a sala
  async fecharSeVazia(d) {
    const j = (await Fire.D.get(this.r('jogadores'))).val(); if (!j) return false;
    if (d && j[this.uid] && j[this.uid].on) j[this.uid] = { on: false, em: d };          // o aviso de saída nem chegou a ir
    if (this.vaziaHa(j) < 60000) return false;
    await this.apagar(); return true;
  }
  enviar(a) {
    a = { ...a, seq: this.v.seq, id: Math.random().toString(36).slice(2) };
    if (this.h) return this.h.acao(this.uid, a);
    Fire.D.set(this.r('acoes/' + this.uid), JSON.stringify(a)).catch(e => { console.warn(e); this.aviso('Não deu para enviar. Confira a internet.'); });
    return true;
  }
  pausar() {}
  falar(k, quem = this.uid) { if (quem === this.uid && paraDupla(k)) return this.enviar({ t: 'fala', k }); Fire.D.set(this.r('falas/' + quem), JSON.stringify({ k, id: Math.random().toString(36).slice(2) })).catch(e => console.warn('falar', e.message)); }
  fim() { this.sair(true); this.aviso(this.motivo || 'A mesa foi encerrada.'); this.aoFechar && this.aoFechar(); }
  async sair(jaFoi) {
    if (this.saiu) return; this.saiu = true; clearTimeout(this.tv); clearTimeout(this.tz);
    const eraHost = !!this.h; this.largar(); this.soltar.forEach(f => f()); Loja.guardar('mesa', '');
    if (jaFoi) return;
    try {
      const { remove, onDisconnect } = Fire.D; await onDisconnect(this.r('jogadores/' + this.uid)).cancel();
      const outros = Object.entries(this.jog).some(([u, j]) => u !== this.uid && (j.on || Relogio.agora() - j.em < 60000));
      if (eraHost && !outros) await remove(this.r()); else await remove(this.r('jogadores/' + this.uid));
    } catch (e) { console.warn('sair', e.message); }
  }
}
