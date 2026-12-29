// ===== ANFITRIÃO: conduz a partida (robôs, tempos, passagem de fase) =====
// No treino roda sozinho; no online roda no aparelho de quem abriu a mesa (e muda de mãos se ele cair).
const VEZ = 15000;                                       // tempo para jogar, em milissegundos
const Relogio = { dif: 0, agora() { return Date.now() + this.dif; } };   // no online, acertado com o servidor
const TEMPO_FX = { cartas: 1500, recolhe: 700, cortar: 300, cortarAlto: 700, encarte: 900, rodou: 1800, rele: 2100, releFundo: 2700, releCopas: 3100, gato: 4300, releFundoCopas: 4600, releFundoCopasGato: 7200, capote: 2500, bateu: 700, viradaAvesso: 1300 };
const ROBOS = ['Zeca', 'Nair', 'Tião', 'Dalva'];
// ----- falas (emotes) -----
const FALAS = {
  p1: { t: 'Chora!', e: '😂' }, p2: { t: 'Tá com medo?', e: '😏' }, p3: { t: 'Só isso?', e: '🥱' }, p4: { t: 'Vai tomar capote!', e: '🧥' }, p5: { t: 'Olha o relé!', e: '👀' }, p6: { t: 'Senta e aprende', e: '😎' }, p7: { t: 'Cara de gato vem aí', e: '🐱' }, p8: { t: 'Joga logo!', e: '⏰' },
  sim: { t: 'Sim' }, nao: { t: 'Não' }, corte: { t: 'Corte' }, bisca: { t: 'Bisca' }, lixo: { t: 'Lixo' },
  q1: { t: 'Corte?', ops: ['corte'] }, q2: { t: 'Bisca?', ops: ['bisca'] }, q3: { t: 'Lixo?', ops: ['lixo'] }, q4: { t: 'Corte ou lixo?', ops: ['corte', 'lixo'] }, q5: { t: 'Corte ou bisca?', ops: ['corte', 'bisca'] }, q6: { t: 'Bisca ou lixo?', ops: ['bisca', 'lixo'] }, q7: { t: 'Corte, bisca ou lixo?', ops: ['corte', 'bisca', 'lixo'] }, q8: { t: 'E aí?', ops: ['corte', 'bisca', 'lixo'] },
};
class Anfitriao {
  constructor({ S, solo, conectado, mudou }) { Object.assign(this, { S, solo, conectado, mudou }); this.fxVisto = S.fx ? S.fx.id : 0; }
  static lobby(op) { return { fase: 'lobby', seq: 0, op: { ...Motor.OPCOES, ...op }, lugares: [null, null, null, null] }; }
  lugarDe(uid) { return this.S.lugares.findIndex(x => x && x.uid === uid); }
  parar() { clearTimeout(this.t); this.parado = true; }
  pausar(p) {
    if (!!p === !!this.pausado) return; this.pausado = p; clearTimeout(this.t);
    if (p) { this.parouEm = Relogio.agora(); return; }
    if (this.solo && this.S.fim) { this.S.fim += Relogio.agora() - this.parouEm; this.mudou(this.S); }   // no treino, a pausa para o relógio
    this.dirigir();
  }
  publicar() { this.marcarPrazo(); this.mudou(this.S); this.dirigir(); }
  deQuem() { const S = this.S; return S.fase === 'corte' ? S.cortador : S.fase === 'jogo' ? S.vez : null; }
  // relógio de quem está na vez: só recomeça quando a vez muda, não quando alguém entra ou cai
  marcarPrazo() {
    const S = this.S, l = this.deQuem(), j = l != null && S.lugares[l], ch = [S.fase, S.mao, S.rodada, S.mesa && S.mesa.length, l, j && j.robo ? 'r' : ''].join();
    if (S.chPrazo === ch) return; S.chPrazo = ch;
    S.fim = j && !j.robo ? Relogio.agora() + VEZ + (S.fase === 'jogo' && S.fx.id !== this.fxVisto ? Math.max(0, ...S.fx.l.map(f => TEMPO_FX[f.k] || 0)) : 0) : null;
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
      case 'op': if (chefe && S.fase === 'lobby' && a.k in Motor.OPCOES) { S.op[a.k] = !!a.v; ok = true; } break;
      case 'comecar': if (chefe && (S.fase === 'lobby' || S.fase === 'fimPartida')) return this.comecar(), true; break;
      case 'lobby': if (chefe && S.fase === 'fimPartida') { this.S = { ...Anfitriao.lobby(S.op), seq: S.seq, lugares: S.lugares.map(x => x && x.robo ? null : x) }; this.S.seq++; this.publicar(); return true; } break;
      case 'copas': ok = Motor.baterCopas(S, l); break;
      case 'corte': ok = Motor.cortarBaralho(S, l, a.pos); break;
      case 'jogar': ok = a.seq === S.seq && Motor.jogar(S, l, String(a.c)); break;
      case 'troca': ok = a.seq === S.seq && Motor.trocarDois(S, l); break;
      case 'seguir': if (this.solo && S.fase === 'fimMao') { Motor.novaMao(S); ok = true; } break;
    }
    if (ok) { if (['lugar', 'op'].includes(a.t)) S.seq++; this.publicar(); }
    return ok;
  }
  // robô responde ao parceiro e, às vezes, devolve provocação
  ouviu(l, k, dizer) {
    const S = this.S, f = FALAS[k], robo = x => S.lugares[x] && S.lugares[x].robo; if (!f || !S.maos || !S.lugares[l] || robo(l)) return;
    const diz = (x, r, ms) => setTimeout(() => { if (!this.parado) dizer(x, r); }, ms);
    if (k[0] === 'p') { const r = [(l + 1) % 4, (l + 3) % 4].filter(robo); if (r.length && Math.random() < .5) diz(r[Math.random() * r.length | 0], 'p' + (1 + Math.random() * 8 | 0), 1200); return; }
    const p = (l + 2) % 4; if (!f.ops || !(robo(p) || !this.conectado(S.lugares[p].uid)) || S.fase !== 'jogo') return;
    const tipo = c => Motor.np(c) === S.trunfo ? 'corte' : c[0] === '7' ? 'bisca' : Motor.pts(c) ? '' : 'lixo';
    const dele = S.vez === p; if (dele) this.plano = { seq: S.seq, c: Motor.robo(S, p) };
    const tem = o => (dele ? [this.plano.c] : S.maos[p]).some(c => tipo(c) === o), r = f.ops.find(tem);
    diz(p, f.ops.length === 1 ? (r ? 'sim' : 'nao') : r || 'nao', 700);
    if (dele && !this.pausado) { clearTimeout(this.t); this.t = setTimeout(() => { this.jogarRobo(p); this.publicar(); }, 2000); }
  }
  jogarRobo(l) { const S = this.S, c = this.plano && this.plano.seq === S.seq ? this.plano.c : Motor.robo(S, l); this.plano = null; Motor.jogar(S, l, c); }
  cairCarta(l) { const ok = Motor.permitidas(this.S, l); if (Motor.jogar(this.S, l, ok[crypto.getRandomValues(new Uint32Array(1))[0] % ok.length])) this.S.fx.l.unshift({ k: 'tempo', l }); }
  comecar() {
    const L = this.S.lugares, fx = this.S.fx ? this.S.fx.id : 0, seq = this.S.seq;
    for (let i = 0; i < 4; i++) if (!L[i]) L[i] = { robo: true, nome: this.nomeRobo() };
    const op = this.S.op; this.S = Motor.novaPartida(op); this.S.lugares = L; this.S.seq = seq + 1; this.S.fx = { id: fx + 1, l: [{ k: 'inicio' }] };
    this.publicar();
  }
  dirigir() {
    clearTimeout(this.t); if (this.parado || this.pausado) return;
    const S = this.S; let ms = null, faz = null, extra = 0;
    if (S.fx && S.fx.id !== this.fxVisto) { this.fxVisto = S.fx.id; extra = Math.max(0, ...S.fx.l.map(f => TEMPO_FX[f.k] || 0)); }
    const vezDe = this.deQuem();
    const j = vezDe != null && S.lugares[vezDe];
    const aqui = j && !j.robo && this.conectado(j.uid);    // pessoa presente: joga no tempo dela
    const espera = !j ? 0 : aqui ? Math.max(200, S.fim - Relogio.agora() + 500) : j.robo ? 750 + Math.random() * 650 : 5000;
    if (aqui) extra = 0;
    if (S.fase === 'corte') { { ms = j.robo ? 1700 : espera; faz = () => { const d = vezDe % 2; (S.placar[d] < S.placar[1 - d] && Math.random() < .5) ? Motor.baterCopas(S, vezDe) : Motor.cortarBaralho(S, vezDe, 4 + Math.random() * 32); }; } }
    else if (S.fase === 'virada') { ms = S.inverteu ? 4300 : 2900; faz = () => Motor.distribuir(S); }
    else if (S.fase === 'jogo') { ms = espera; faz = () => aqui ? this.cairCarta(vezDe) : this.jogarRobo(vezDe); }
    else if (S.fase === 'fimVaza') { ms = 1500; faz = () => Motor.recolher(S); }
    else if (S.fase === 'fimMao' && !this.solo) { ms = 9000; faz = () => Motor.novaMao(S); }
    if (faz) this.t = setTimeout(() => { faz(); this.publicar(); }, ms + extra);
  }
}

// ===== TREINO: mesa local contra robôs =====
class MesaTreino {
  constructor(nome, aoMudar) {
    this.solo = true; this.uid = 'eu'; Relogio.dif = 0;
    const S = Anfitriao.lobby(Loja.op); S.lugares[0] = { uid: 'eu', nome };
    this.h = new Anfitriao({ S, solo: true, conectado: () => true, mudou: s => { this.v = Motor.visao2(s); this.mao = s.maos ? [...s.maos[this.h.lugarDe('eu')]] : []; aoMudar(this); } });
    this.h.chefe = 'eu';
  }
  get chefe() { return true; }
  iniciar() { this.h.comecar(); }
  enviar(a) { return this.h.acao('eu', { ...a, seq: this.v.seq }); }
  pausar(p) { this.h.pausar(p); }
  falar(k) { const l = this.h.lugarDe('eu'); this.aoFalar(l, k); this.h.ouviu(l, k, (x, r) => this.aoFalar(x, r)); }
  sair() { this.h.parar(); }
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
  async ligar() {
    if (this.pronto) return this.pronto;
    return this.pronto = (async () => {
      const V = 'https://www.gstatic.com/firebasejs/13.5.1/', cfg = this.cfg();
      const [{ initializeApp }, D, A] = await Promise.all(['firebase-app.js', 'firebase-database.js', 'firebase-auth.js'].map(f => import(V + f)));
      const app = initializeApp(cfg); this.D = D;
      if (this.op().loginAnonimo) {
        const auth = A.getAuth(app); if (cfg.authEmulator) A.connectAuthEmulator(auth, cfg.authEmulator, { disableWarnings: true });
        await auth.authStateReady();
        this.uid = (auth.currentUser || (await A.signInAnonymously(auth)).user).uid;
      } else this.uid = Loja.idLocal();
      this.db = D.getDatabase(app);
      return this;
    })().catch(e => { this.pronto = null; throw e; });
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
    await prazo(Fire.ligar(), 15000); this.uid = Fire.uid;
    this.cod = String(cod).toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (this.cod.length !== 4) throw new Error('naoexiste');
    if (!(await prazo(Fire.D.get(this.r('meta')), 12000)).exists()) throw new Error('naoexiste');
    await this.entrarNaSala(); this.ouvir();
  }
  async entrarNaSala() {
    const { set, onValue, ref, onDisconnect } = Fire.D, on = this.r(`jogadores/${this.uid}/on`);
    await set(this.r('jogadores/' + this.uid), { nome: this.nome, on: true, em: Date.now() });
    Loja.guardar('mesa', this.cod);
    this.soltar.push(onValue(ref(Fire.db, '.info/connected'), async s => {
      this.ligado = !!s.val(); this.aoMudar(this);
      if (this.ligado && !this.saiu) { try { await onDisconnect(on).set(false); await set(on, true); if (this.h) this.gravar(this.h.S); } catch (e) { console.warn(e); } }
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
        for (const u in t) { let f; try { f = JSON.parse(t[u]); } catch { continue; } if (this.falasVistas[u] === f.id) continue; this.falasVistas[u] = f.id; if (novo || !this.v || !Object.hasOwn(FALAS, f.k)) continue;
          const l = /^robo[0-3]$/.test(u) ? +u[4] : this.v.lugares.findIndex(x => x && x.uid === u); if (l < 0) continue;
          this.aoFalar(l, f.k); if (this.h && u.slice(0, 4) !== 'robo') this.h.ouviu(l, f.k, (x, r) => this.falar(r, 'robo' + x)); }
      }, erro),
      onValue(this.r('maos/' + this.uid), s => { this.novaMao = json(s); this.juntar(); }, erro));
  }
  // só mostra quando a mesa e a mão são do mesmo instante
  juntar() {
    const v = this.novoV, m = this.novaMao; if (!v) return;
    const sentado = v.lugares.some(x => x && x.uid === this.uid);
    if (v.maoN !== undefined && sentado && (!m || m.seq !== v.seq)) return;
    this.v = v; this.mao = v.maoN !== undefined && m ? m.mao : []; this.aoMudar(this);
    if (this.host === this.uid && !this.h) this.vigiar();
  }
  get chefe() { return this.host === this.uid; }
  // ----- conduzir -----
  assumir(S, novo) {
    if (this.h) this.h.parar();
    this.host = this.uid; if (S.fim) S.fim = Math.max(S.fim, Relogio.agora() + 6000);
    this.h = new Anfitriao({ S, conectado: u => !!(this.jog[u] && this.jog[u].on), mudou: s => this.gravar(s) });
    this.h.chefe = this.uid;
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
    if (S.maos) { v.maoN = S.mao; S.lugares.forEach((x, i) => { if (x.uid) u['maos/' + x.uid] = JSON.stringify({ seq: S.seq, mao: S.maos[i] }); }); }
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
  async visivel(sim) {                               // celular congela aba escondida: passa a vez de conduzir
    if (this.saiu) return;
    const outros = Object.entries(this.jog).some(([u, j]) => u !== this.uid && j.on), on = this.r(`jogadores/${this.uid}/on`);
    if (!sim) { if (this.h && outros && this.v && this.v.fase !== 'lobby') { this.h.pausar(true); this.dormiu = true; Fire.D.set(on, false).catch(() => {}); } return; }
    if (this.dormiu) {
      this.dormiu = false;
      try { await Fire.D.set(on, true); const h = (await Fire.D.get(this.r('meta/host'))).val(); if (this.h) { if (h === this.uid) this.h.pausar(false); else this.largar(); } } catch {}
    }
    this.vigiar();
  }
  enviar(a) {
    a = { ...a, seq: this.v.seq, id: Math.random().toString(36).slice(2) };
    if (this.h) return this.h.acao(this.uid, a);
    Fire.D.set(this.r('acoes/' + this.uid), JSON.stringify(a)).catch(e => { console.warn(e); this.aviso('Não deu para enviar. Confira a internet.'); });
    return true;
  }
  pausar() {}
  falar(k, quem = this.uid) { Fire.D.set(this.r('falas/' + quem), JSON.stringify({ k, id: Math.random().toString(36).slice(2) })).catch(e => console.warn('falar', e.message)); }
  fim() { this.sair(true); this.aviso('A mesa foi encerrada.'); this.aoFechar && this.aoFechar(); }
  async sair(jaFoi) {
    if (this.saiu) return; this.saiu = true; clearTimeout(this.tv);
    const eraHost = !!this.h; this.largar(); this.soltar.forEach(f => f()); Loja.guardar('mesa', '');
    if (jaFoi) return;
    try {
      const { remove, onDisconnect } = Fire.D; await onDisconnect(this.r(`jogadores/${this.uid}/on`)).cancel();
      const outros = Object.entries(this.jog).some(([u, j]) => u !== this.uid && j.on);
      if (eraHost && !outros) await remove(this.r()); else await remove(this.r('jogadores/' + this.uid));
    } catch (e) { console.warn('sair', e.message); }
  }
}
