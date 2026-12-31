// ===== PARTIDA GUIADA: cenas prontas que ensinam a jogar =====
const Guia = {
  CENAS: [
    { t: 'Você joga em dupla com a <b>Nair</b>, na sua frente. <b>Zeca</b> e <b>Tião</b> são os rivais.', maos: ['7o', '3e', '2p'] },
    { t: 'Valem ponto: <b>ás 11, sete 10, rei 4, valete 3, dama 2</b>. A força segue essa ordem, e o sete ganha do rei.', maos: ['7o', '3e', '2p'] },
    { t: 'O <b>trunfo</b> é o naipe mais forte. Hoje é paus, e qualquer paus ganha dos outros naipes.', maos: ['7o', '3e', '2p'] },
    { t: 'Zeca abriu com o valete de ouros. Jogue uma <b>maior do mesmo naipe</b>: o 7.', maos: ['7o', '3e', '2p'], mesa: ['Jo', '4o', '5c'], alvo: '7o', dica: 'Jogue o 7 de ouros.', ok: 'Isso é <b>encartar</b>. Sua dupla levou as quatro cartas, que somaram 13 pontos.' },
    { t: 'Tião jogou o ás de copas, que vale 11. Tome a rodada com um trunfo: o 2 de paus.', maos: ['2p', '4o', 'Qe'], mesa: ['Kc', '3c', 'Ac'], alvo: '2p', dica: 'Jogue o 2 de paus.', ok: 'Você <b>cortou</b>. Até o menor trunfo ganha do ás de outro naipe.' },
    { t: 'A Nair já ganha com o ás. <b>Encha</b> a rodada de pontos: jogue o 7 de copas.', maos: ['7c', '4p', '3o'], mesa: ['4e', 'Ae', '3e'], alvo: '7c', dica: 'Jogue o 7 de copas.', ok: 'Os pontos vão para a dupla. Encha quando o parceiro ganha e economize quando ele perde.' },
    { t: 'Tião jogou o <b>7 de trunfo</b>, e você tem o ás de trunfo. É a melhor jogada da bisca!', maos: ['Ap', '4c', '6e'], mesa: ['5o', '3o', '7p'], alvo: 'Ap', dica: 'Jogue o ás de paus.', ok: 'Isso é o <b>relé</b>: ás de trunfo em cima do 7 deles. Vale 1 ponto direto no placar.', espera: 2300 },
    { t: 'Agora é a vez da Nair. Peça para ela cortar: toque em <b>Parceiro</b>, marque <b>Corta</b> e toque em <b>Mandar</b>.', maos: ['5c', 'Qe'], lider: 0, mesa: ['4o', 'Ao'], par: ['3p', 'Kc', '5e'], fala: 'c1', dica: 'Marque só Corta e toque em Mandar.', segue: [[2, '3p'], [3, '6c']], ok: 'Ela atendeu. Às vezes os rivais ouvem o que você fala, e às vezes sai como cochicho.' },
    { t: 'Na sua vez, dá para pedir uma dica. Toque em <b>E aí?</b>', maos: ['4p', '2o', '5c'], lider: 3, mesa: ['Ke'], fala: 'qe', dica: 'Toque em E aí?', resposta: 'corta', depois: 'A Nair quer que você corte. Jogue o 4 de paus.', alvo: '4p', segue: [[1, '2e'], [2, 'Ae']], ok: 'Boa! Ela aproveitou e encheu com o ás.' },
    { t: 'Quem passa de <b>60 pontos</b> ganha o ponto, e a partida vai até 4. Pronto, você já sabe jogar!', maos: ['7o', '3e', '2p'], fim: true },
  ],
  i: 0, etapa: '', tempos: [],
  daqui(ms, f) { this.tempos.push(setTimeout(() => { if (mesa && mesa.guia === this) f(); }, ms)); },
  comecar() {
    fxVisto = 0; G2.hp = ''; const m = mesa = new MesaTreino(Loja.nome || 'Você', x => { mesa = x; atualizar(); }); m.guia = this; m.aoFalar = falou; m.h.dirigir = () => {}; m.h.marcarPrazo = function () { this.S.fim = null; this.S.dura = 0; }; m.h.ouviu = () => {}; m.h.S.op = { ...Motor.OPCOES }; m.h.comecar(); this.i = 0; this.cena();
  },
  get alvo() { return this.etapa === 'joga' ? this.c.alvo : null; }, get c() { return this.CENAS[this.i]; },
  muda(o) { const h = mesa.h; Object.assign(h.S, o); h.S.seq++; h.publicar(); },
  cena() {
    this.tempos.forEach(clearTimeout); this.tempos = []; const c = this.c, li = c.lider ?? 1, me = (c.mesa || []).map((x, i) => ({ l: (li + i) % 4, c: x })), vez = c.mesa ? (li + me.length) % 4 : 0;
    this.etapa = c.fala ? 'fala' : c.alvo ? 'joga' : 'le'; const resto = ['Kc', '5e', '6c']; const monte = ['6o', '4e', 'Jc', '3c', '2c', 'Qo', '6e', '5p', 'Je', '2e', 'Qc', 'Jp'];
    this.muda({ fase: 'jogo', trunfo: 'p', vira: 'Jp', virou: 'Jp', inverteu: false, bateu: false, rodada: 3, lider: li, vez, mesa: me, maos: [[...c.maos], [...resto], [...(c.par || resto)], [...resto]], monte, saiu: ['7p'], seteSaiu: true, maiores: null, ultima: null, extras: [], quem: '', trocou: false }); this.texto(c.t);
  },
  // o balão do professor
  texto(t) {
    const d = $('guia'), c = this.c, ler = this.etapa === 'le' || this.etapa === 'ok'; d.hidden = false; medidas(); d.style.top = (G.deitado ? 62 : G.H < 660 ? 58 : G.lug[2][1] + G.ch * .42) + 'px';
    d.innerHTML = `<p>${t}</p>${c.fim ? '<div class="meia"><button class="b s" data-a="regras">Ver as regras</button><button class="b" data-a="guiajoga">Jogar agora</button></div>' : ler ? '<button class="b" data-a="guiasegue">Continuar</button>' : ''}<div class="passo"><span>${this.i + 1} de ${this.CENAS.length}</span><button class="lk" data-a="sairja">Sair</button></div>`; if (this.i && !c.fim) d.animate([{ scale: .96 }, { scale: 1 }], { duration: 180 }); $('falado').textContent = d.querySelector('p').textContent;
  },
  segue() { if (this.i < this.CENAS.length - 1) { this.i++; this.cena(); } },
  // devolve false quando não é a carta da lição
  pode(c) { if (this.etapa === 'joga' && c === this.c.alvo) return true; if (this.etapa === 'joga' || this.etapa === 'fala') this.erra(this.etapa === 'joga' && this.c.depois ? 'Jogue o 4 de paus.' : this.c.dica); return false; },
  erra(t) { const d = $('guia'); d.querySelector('.passo span').innerHTML = `<b class="ops">${t}</b>`; Som.toca('nao'); d.animate([{ marginLeft: '0' }, { marginLeft: '-9px' }, { marginLeft: '9px' }, { marginLeft: '-5px' }, { marginLeft: '0' }], { duration: 300 }); },
  jogou() { this.etapa = 'anda'; this.restante(); },
  restante() { const l = this.c.segue || []; l.forEach(([p, c], i) => this.daqui(900 * (i + 1), () => { const S = mesa.h.S; if (!S.maos[p].includes(c)) S.maos[p][0] = c; Motor.jogar(S, p, c); mesa.h.publicar(); })); this.daqui(900 * l.length + (this.c.espera || 1500), () => { Motor.recolher(mesa.h.S); mesa.h.publicar(); this.daqui(700, () => { this.etapa = 'ok'; this.texto(this.c.ok); atualizar(); }); }); },
  falou(k) {
    if (this.etapa !== 'fala' || k !== this.c.fala) { this.erra(this.etapa === 'fala' ? this.c.dica : 'Siga a lição.'); return false; } falou(0, k);
    if (!this.c.resposta) { this.etapa = 'anda'; this.restante(); } else { this.etapa = 'anda'; this.daqui(1000, () => { falou(2, this.c.resposta); this.daqui(900, () => { this.etapa = 'joga'; this.texto(this.c.depois); atualizar(); }); }); } return true;
  },
  sair() { this.tempos.forEach(clearTimeout); this.tempos = []; $('guia').hidden = true; },
};
Object.assign(ACOES, { aprender: () => Guia.comecar(), guiasegue: () => Guia.segue(), guiajoga() { sairDaMesa(); if (!Loja.nome) { aviso('Escreva seu nome e toque em Jogar contra robôs.'); return $('nome')?.focus(); } ACOES.treino(); if (mesa) { mesa.enviar({ t: 'op', k: 'nivel', v: 'facil' }); aviso('Deixei os robôs no nível fácil.'); } } });
