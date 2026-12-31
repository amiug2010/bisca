// ===== MISSÕES DO DIA =====  três por dia, iguais para todos; quem paga é o banco (contas/UID/miss), uma vez cada
const MISSOES = [      // uma lista para cada posição: fácil, média e difícil. k = o que conta; meta = quantas vezes; fds = só de sexta a domingo
  [{ k: 'j', meta: 1, t: 'Jogue uma partida até o fim' }, { k: 'corta', meta: 5, t: 'Corte 5 vezes' }, { k: 'mao', meta: 3, t: 'Ganhe 3 pontos com a sua dupla' }, { k: 'encarta', meta: 5, t: 'Encarte 5 vezes' }, { k: 'vaza', meta: 10, t: 'Leve 10 rodadas com a sua carta' }],
  [{ k: 'cortabisca', meta: 2, t: 'Corte 2 biscas dos rivais' }, { k: 'v', meta: 1, t: 'Ganhe uma partida' }, { k: 'gorda', meta: 2, t: 'Leve com a sua dupla 2 rodadas de 20 pontos ou mais' }, { k: 'alta', meta: 3, t: 'Encarte 3 vezes com 7 ou ás' }],
  [{ k: 'p80', meta: 1, t: 'Ganhe um ponto fazendo 80 ou mais' }, { k: 'v', meta: 2, t: 'Ganhe 2 partidas' }, { k: 'par', meta: 1, t: 'Ganhe uma partida com um parceiro de verdade', fds: 1 }, { k: 'folga', meta: 1, t: 'Ganhe uma partida deixando os rivais com 1 ponto no máximo' }, { k: 'capote', meta: 1, t: 'Dê um capote' }],
];
const Missoes = {
  dia() { return Conta.dia(Conta.agora()); },
  hoje(d = this.dia()) {
    const fds = [5, 6, 0].includes((d + 4) % 7), usadas = [];
    return MISSOES.map((l, i) => { const ok = l.filter(m => (fds || !m.fds) && !usadas.includes(m.k)), m = ok[(d + i) % ok.length]; usadas.push(m.k); return { ...m, i, premio: MOEDAS.missoes[i] }; });
  },
  // o andamento fica no aparelho; quem começou o dia sem login não perde o que fez ao entrar
  get n() { const m = Loja.d.miss, q = Perfil.quem(); return m && m.d === this.dia() && (m.q === q || m.q === '_') ? m.n : {}; },
  paga(i) { const m = Conta.dados?.miss; return !!m && this.dia() === Conta.dia(m.em) && m['f' + i] === true; },
  feita(m) { return this.paga(m.i) || (this.n[m.k] || 0) >= m.meta; },
  get feitas() { return this.hoje().filter(m => this.feita(m)).length; },
  conta(o) {
    if (mesa && mesa.guia) return;
    if (!Conta.ligada) return; const hoje = this.hoje(), antes = hoje.map(m => this.feita(m)), n = { ...this.n }; let mudou = false;
    for (const k in o) if (o[k] && hoje.some(m => m.k === k)) { n[k] = (n[k] || 0) + o[k]; mudou = true; } if (!mudou) return;
    Loja.guardar('miss', { d: this.dia(), q: Perfil.quem(), n }); const novas = hoje.filter((m, i) => !antes[i] && this.feita(m)); if (!novas.length) return;
    const pago = this.pagar(); setTimeout(async () => { await pago; novas.forEach((m, i) => setTimeout(() => { Som.toca('moeda'); aviso(`Missão cumprida: ${m.t}.${this.paga(m.i) ? ` +${m.premio} moedas.` : ''}`); }, i * 900)); }, 700);
  },
  // cobra do banco as que já foram feitas; o que falhar tenta de novo na próxima vez
  async pagar() {
    if (this.indo || !Conta.d || !Conta.user) return; this.indo = true; let ok = true;
    for (const m of this.hoje()) { if (this.paga(m.i) || !this.feita(m)) continue; const v = Conta.d.miss, mesmo = v && Conta.dia(v.em) === this.dia(), em = Fire.D.serverTimestamp();
      if (!await Conta.fazer({ op: 'missao', p: m.i, moedas: Conta.d.moedas + m.premio, ...(mesmo ? { 'miss/em': em, ['miss/f' + m.i]: true } : { miss: { em, ['f' + m.i]: true } }) })) { ok = false; break; } }
    this.indo = false; return ok;
  },
};
