// ===== PERFIL E CONQUISTAS =====
// Os números ficam na conta (contas/UID/perfil). O que ainda não subiu espera na fila deste aparelho, e quem joga sem login leva a dele quando entrar.
const CONQUISTAS = {      // chave = baralho que ela libera; k = número do perfil que conta
  circuito: { nome: 'Deu choque', como: 'Dê um relé.', k: 'rele', meta: 1 },
  gatos: { nome: 'Miau', como: 'Ganhe uma partida com cara de gato.', k: 'gato', meta: 1 },
  espaco: { nome: 'Sete em órbita', como: 'Rode o sete.', k: 'rodou', meta: 1 },
  assombrado: { nome: 'De capa', como: 'Dê 3 capotes.', k: 'capote', meta: 3 },
  dragoes: { nome: 'Lenda da mesa', como: 'Ganhe 25 partidas.', k: 'v', meta: 25 },
  fundomar: { nome: 'Lá do fundo', como: 'Dê um relé de fundo de copas.', k: 'copas', meta: 1 },
};
const conquistaDe = id => id[0] !== 'f' && CONQUISTAS[id.slice(2)] || null;
const Perfil = {
  SOMA: ['j', 'v', 'rele', 'fundo', 'copas', 'rodou', 'capote', 'gato'],
  // junta dois pedaços de história, o mais antigo primeiro
  soma(p, d) {
    p = p || {}; if (!d) return p; const r = {}; for (const k of this.SOMA) r[k] = (p[k] || 0) + (d[k] || 0);
    const so = d.j && d.seq === d.j; r.seq = d.j ? (so ? (p.seq || 0) + d.seq : d.seq || 0) : p.seq || 0; r.ini = (p.j || 0) === (p.seq || 0) ? (p.j || 0) + (d.ini || 0) : p.ini || 0;      // ini: vitórias antes da primeira derrota
    r.melhor = Math.max(p.melhor || 0, d.melhor || 0, d.j ? (p.seq || 0) + (d.ini || 0) : 0, r.seq);
    r.par = { ...p.par }; for (const k in d.par || {}) { const a = r.par[k] || { j: 0, v: 0 }, b = d.par[k]; r.par[k] = { n: b.n, j: a.j + b.j, v: a.v + b.v }; } return r;
  },
  quem() { return Conta.logado ? Conta.user?.uid || Conta.guardada?.uid || '_' : '_'; },
  // fila: { b: novidades, a: o que está subindo, lote: etiqueta do que está subindo }
  fila(q = this.quem()) { return (Loja.d.fila || {})[q] || {}; },
  poe(q, f) { const t = { ...Loja.d.fila }; if (f && (f.a || f.b)) t[q] = f; else delete t[q]; Loja.guardar('fila', t); this.guardado = null; },
  get dados() {
    const c = Conta.dados, f = Loja.d.fila; if (this.guardado && this.deQue === c && this.filaDe === f) return this.guardado;
    const q = this.fila(), base = c && c.perfil; this.deQue = c; this.filaDe = f;
    return this.guardado = this.soma(this.soma(base ? this.soma(base, {}) : {}, q.a && base?.lote !== q.lote ? q.a : null), q.b);
  },
  feito(k) { return Math.min(CONQUISTAS[k].meta, this.dados[CONQUISTAS[k].k] || 0); },
  tem(k) { return this.feito(k) >= CONQUISTAS[k].meta; },
  // aconteceu algo com você; devolve as conquistas que isso liberou
  anota(d) {
    const antes = Object.keys(CONQUISTAS).filter(k => this.tem(k)), q = this.quem(), f = this.fila(q); this.poe(q, { ...f, b: this.soma(f.b, d) });
    if (d.j) this.mandar(); return Object.keys(CONQUISTAS).filter(k => this.tem(k) && !antes.includes(k));
  },
  // as marcas de antes do perfil existir também contam
  herdar() { const m = Loja.d.marcas; if (!m) return; if (m.j || m.rele) this.poe('_', { b: this.soma(m, this.fila('_').b) }); Loja.guardar('marcas', undefined); },
  // entrou na conta: o que foi feito sem login vai junto
  entrou() { const v = this.fila('_').b, q = this.quem(); if (q === '_') return; if (v) { const f = this.fila(q); this.poe(q, { ...f, b: this.soma(v, f.b) }); this.poe('_', null); } this.mandar(); },
  async mandar() {
    if (this.indo || !Conta.d || !Conta.user || navigator.onLine === false) return; const q = this.quem(), f = { ...this.fila(q) }, base = Conta.d.perfil;
    if (f.a && base?.lote === f.lote) f.a = null;                                       // já tinha chegado
    if (!f.a) { if (!f.b) return this.poe(q, f); f.a = f.b; f.b = null; f.lote = Math.random().toString(36).slice(2, 12); } this.poe(q, f);
    const novo = { ...this.soma(base, f.a), lote: f.lote }; novo.par = Object.fromEntries(Object.entries(novo.par).sort((a, b) => b[1].v - a[1].v || b[1].j - a[1].j).slice(0, 60));
    this.indo = true; const ok = await Conta.fazer({ op: 'perfil', perfil: novo }); this.indo = false;
    if (ok) { this.poe(q, { ...this.fila(q), a: null }); if (this.fila(q).b) this.mandar(); }
  },
  parceiros() { return Object.values(this.dados.par || {}).sort((a, b) => b.v - a.v || a.j - b.j); },
};
