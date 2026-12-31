// ===== CONTA: login com o Google, moedas e compras =====
// contas/UID  { moedas, dia, itens:{b_pixel:true}, jogo:{id,em,pago}, perfil, op, x, p }   quem confere os valores são as regras do banco
const Conta = {
  d: null, user: null, pronta: false, dif: 0,
  get ligada() { const o = (window.BISCA_OPCOES || {}).conta; return !!Fire.cfg() && (o ?? Loja.d.conta === 1); },
  get guardada() { return this.ligada && !this.pronta && Loja.d.cofre || null; },             // o que este aparelho lembra enquanto conecta
  get logado() { return !!(this.user || this.guardada); },
  get dados() { return this.d || this.guardada; },
  get moedas() { return this.dados ? this.dados.moedas : 0; },
  // o verso já vem com o baralho; comprado antes, avulso, ele é descontado do preço do baralho
  // teste: marca posta à mão no painel do Firebase (contas/UID/teste = true); as regras não deixam o jogo escrever nela
  tem(id) { if (this.logado && this.dados?.teste === true) return true; if (conquistaDe(id)) return Perfil.tem(id.slice(2)); const i = this.logado && this.dados?.itens || {}; return !this.ligada || !PRECOS[id] || !!(i[id] || (id[0] === 'v' && i['b_' + id.slice(2)])); },
  desconto(id) { return id[0] === 'b' && this.logado && this.dados?.itens?.['v_' + id.slice(2)] ? PRECOS['v_' + id.slice(2)] : 0; },
  custo(id) { return PRECOS[id] - this.desconto(id); },
  agora() { return Date.now() + this.dif; },
  dia: t => Math.floor((t - 10800000) / 86400000),
  get podeDia() { return !!this.d && this.dia(this.agora()) > this.dia(this.d.dia); },
  // vitórias no modo normal que já renderam moedas hoje
  get normaisHoje() { const w = this.d?.vit; return w && this.dia(w.em) === this.dia(this.agora()) ? w.n : 0; },
  get podeSocorro() { return !!this.d && !this.podeDia && this.d.moedas < MOEDAS.entrada && !(this.d.socorro && this.dia(this.d.socorro) === this.dia(this.agora())); },
  aoMudar() {},
  // enquanto o login do Google não estiver ligado no Firebase, o jogo segue sem contas
  async verificar() {
    const cfg = Fire.cfg(); if (!cfg || (window.BISCA_OPCOES || {}).conta === false) return;
    if (!this.ligada) try {
      const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:createAuthUri?key=${cfg.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ providerId: 'google.com', continueUri: location.origin + location.pathname }) });
      if (!(await r.json()).authUri) return; Loja.guardar('conta', 1); this.aoMudar();
    } catch { return; }
    this.preparar().catch(e => console.warn('conta', e.message));
  },
  preparar() {
    return this.prep ||= (async () => {
      await Fire.base(); const { onValue, ref } = Fire.D; onValue(ref(Fire.db, '.info/serverTimeOffset'), s => { this.dif = s.val() || 0; });
      await new Promise(ok => Fire.A.onAuthStateChanged(Fire.auth, u => { this.trocou(u); ok(); }));
    })().catch(e => { this.prep = null; throw e; });
  },
  trocou(u) {
    this.parar?.(); this.parar = null; this.entrei = null; this.pronta = true; Amigos.parar(); this.user = u && u.providerData?.some(p => p.providerId === 'google.com') ? u : null; this.d = null;
    if (!this.user) { Loja.guardar('cofre', null); return this.aoMudar(); }
    const c = Loja.d.cofre; if (c && c.uid === u.uid) this.d = { ...c }; else Loja.guardar('cofre', null);
    if (!Loja.nome && u.displayName) Loja.guardar('nome', u.displayName.split(' ')[0].slice(0, 14));
    this.parar = Fire.D.onValue(this.r(), s => {
      const v = s.val(); if (!v) { if (!this.criando) { this.criando = true; this.fazer({ op: 'criar', moedas: MOEDAS.inicio, dia: Fire.D.serverTimestamp() }).then(ok => { this.criando = false; if (!ok) this.falha = true, this.aoMudar(); }); } return; }
      this.falha = false; this.d = v; Loja.guardar('cofre', { uid: u.uid, moedas: v.moedas, dia: v.dia, itens: v.itens || null, jogo: v.jogo || null, vit: v.vit || null, socorro: v.socorro || null, perfil: v.perfil || null, teste: v.teste || null, miss: v.miss || null }); if (this.entrei !== u.uid) { this.entrei = u.uid; Perfil.entrou(); Missoes.pagar(); Amigos.comecar(); } this.receber(); this.aoMudar();
    }, e => { console.warn('conta', e.message); this.falha = true; this.aoMudar(); });
    this.aoMudar();
  },
  r() { return Fire.D.ref(Fire.db, 'contas/' + this.user.uid); },
  async fazer(u) { if (navigator.onLine === false) return false; try { await prazo(Fire.D.update(this.r(), u), 12000); return true; } catch (e) { console.warn('conta', u.op, e.message); return false; } },
  async entrar() {
    if (/; wv\)|FBAN|FBAV|Instagram|WhatsApp/i.test(navigator.userAgent)) return 'O Google não deixa entrar por este navegador. Abra o jogo no Chrome ou no Safari.';
    try { if (!Fire.auth) await prazo(this.preparar(), 15000); const p = new Fire.A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await Fire.A.signInWithPopup(Fire.auth, p); return ''; }
    catch (e) {
      console.warn('login', e.code || e.message);
      return { 'auth/popup-closed-by-user': 'A janela do Google foi fechada antes de terminar.', 'auth/cancelled-popup-request': '', 'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Libere os pop-ups e tente de novo.', 'auth/unauthorized-domain': 'Este endereço ainda não está liberado no Firebase.', 'auth/operation-not-allowed': 'O login com o Google está desligado no Firebase.' }[e.code] ?? 'Não deu para entrar. Confira a internet e tente de novo.';
    }
  },
  async sair() { Loja.guardar('cofre', null); if (Amigos.liga) { try { await prazo(Fire.D.update(Amigos.r('pessoas/' + Amigos.eu), { on: false, em: Fire.D.serverTimestamp() }), 3000); } catch {} } await Fire.A.signOut(Fire.auth); },
  pegarDia() { return this.podeDia ? this.fazer({ op: 'dia', moedas: this.d.moedas + MOEDAS.dia, dia: Fire.D.serverTimestamp() }) : Promise.resolve(false); },
  pedirSocorro() { return this.podeSocorro ? this.fazer({ op: 'socorro', moedas: this.d.moedas + MOEDAS.socorro, socorro: Fire.D.serverTimestamp() }) : Promise.resolve(false); },
  comprar(id) { return this.d && PRECOS[id] && !this.tem(id) && this.d.moedas >= this.custo(id) ? this.fazer({ op: 'compra', x: id, moedas: this.d.moedas - this.custo(id), ['itens/' + id]: true }) : Promise.resolve(false); },
  podeApostar(e = MOEDAS.entrada) { return !!this.d && this.d.moedas >= (e || MOEDAS.entrada); },
  apostou(m) { return !!(m && m.v && m.v.partida && this.d?.jogo?.id === m.v.partida); },
  // paga a entrada quando a partida apostada começa e recebe o prêmio quando ela acaba
  acompanhar(m) {
    const v = m.v; if (!this.d || !this.user || !v || !v.partida || v.fase === 'lobby') return;
    const l = v.lugares.findIndex(x => x && x.uid === m.uid); if (l < 0) return;
    if (!v.op.aposta) {
      if (v.fase !== 'fimPartida' || v.campeao !== l % 2 || Loja.d.normal?.id === v.partida) return;
      if (navigator.onLine === false) return Loja.guardar('normal', { id: v.partida, n: -1 });
      const n = this.normaisHoje + 1, vale = n <= MOEDAS.normais; Loja.guardar('normal', { id: v.partida, n: vale ? n : 0 });
      if (vale) this.fazer({ op: 'normal', moedas: this.d.moedas + MOEDAS.normal, vit: { em: Fire.D.serverTimestamp(), n } }).then(ok => { if (ok) Som.toca('moeda'); else aviso('Não deu para guardar as moedas desta vitória.'); });
      return;
    }
    if (v.fase !== 'fimPartida') {
      if (v.mao !== 1 || v.rodada || this.apostou(m) || this.tentou === v.partida) return; this.tentou = v.partida;
      const e = entradaDe(v), rv = m.solo ? null : [l + 1, l + 3].map(i => v.lugares[i % 4]).find(x => x && !x.robo && m.jog[x.uid]?.on);
      if (!this.podeApostar(e)) return aviso('Você não tem moedas para a entrada. Esta partida não vale prêmio para você.');
      this.fazer({ op: 'aposta', moedas: this.d.moedas - e, jogo: { id: v.partida, em: Fire.D.serverTimestamp(), pago: false, e, ...(rv ? { m: m.cod, r: rv.uid } : {}) } }).then(ok => aviso(ok ? `Valendo! A entrada custou ${e} moedas.` : 'Não deu para cobrar a entrada. Esta partida não vale prêmio para você.'));
    } else if (this.apostou(m) && !this.d.jogo.pago && v.campeao === l % 2 && Loja.d.premio?.id !== v.partida) { Loja.guardar('premio', { id: v.partida, p: v.placar[1 - v.campeao] }); this.receber(); }
  },
  receber() {
    const p = Loja.d.premio, j = this.d?.jogo; if (!p || this.recebendo || !this.user) return; if (!j || j.id !== p.id || j.pago) return Loja.guardar('premio', null);
    this.recebendo = true; setTimeout(async () => {
      let vale = 0; const ok = !!this.d && this.d.jogo?.id === p.id && await this.fazer({ op: 'premio', p: p.p, 'jogo/pago': true, moedas: this.d.moedas + (vale = ganho(j, p.p)) }); this.recebendo = false;
      if (ok) { Loja.guardar('premio', null); Som.toca('moeda'); aviso(`+${vale} moedas para você.`); }
    }, Math.max(0, j.em + MOEDAS.espera + 1000 - this.agora()));
  },
};
const entradaDe = v => (v && v.op && v.op.aposta === true ? 10 : +(v && v.op && v.op.aposta) || 0);
// quanto a aposta j (a que está na conta) paga, com p pontos dos rivais
const ganho = (j, p) => { const [t, d] = MESAS[j.e || 10][j.r ? 'gente' : 'robo']; return t - d * p; };
