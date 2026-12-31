// ===== AMIGOS: quem está com o jogo aberto e chamado para a mesa =====
// amigos/EU/ELE = nome      eu aceito que ELE veja quando estou com o jogo aberto; só vale como amizade quando os dois lados existem
// pessoas/UID { nome, on, jogando, em }   só os amigos leem
// pedidos/PARA/DE { nome, em, ok }        pedido de amizade (ok: "aceitei o seu")
// chamados/PARA/DE { nome, mesa, em }     convite para a mesa; vale 5 minutos
const Amigos = {
  lista: {}, gente: {}, pedidos: {}, chamados: {}, vistos: {}, soltar: [], ouvindo: {}, MAX: 60, VALE: 300000,
  get liga() { return Conta.ligada && !!Conta.user && !!Conta.d; }, get eu() { return Conta.user?.uid; },
  r(c) { return Fire.D.ref(Fire.db, c); }, nome() { return (Loja.nome || Conta.user?.displayName?.split(' ')[0] || 'Alguém').slice(0, 14); },
  async muda(u) { if (!this.liga || semNet()) return false; try { await prazo(Fire.D.update(this.r('/'), u), 12000); return true; } catch (e) { console.warn('amigos', e.message); return false; } },
  comecar() {
    if (!this.liga || this.de === this.eu) return; this.parar(); this.de = this.eu; const { onValue } = Fire.D, eu = this.eu, erro = e => console.warn('amigos', e.message);
    const ouve = (c, k, f) => this.soltar.push(onValue(this.r(`${c}/${eu}`), s => { this[k] = s.val() || {}; f?.call(this); amigosMudou(); }, erro));
    ouve('amigos', 'lista', this.acompanhar); ouve('pedidos', 'pedidos', this.respostas); ouve('chamados', 'chamados', this.tocar);
    this.soltar.push(onValue(this.r('.info/connected'), async s => { if (!s.val()) return; try { await Fire.D.onDisconnect(this.r('pessoas/' + eu)).update({ on: false, em: Fire.D.serverTimestamp() }); this.dito = ''; this.contar(); } catch (e) { erro(e); } }));
  },
  parar() { this.soltar.forEach(f => f()); Object.values(this.ouvindo).forEach(f => f()); Object.assign(this, { soltar: [], ouvindo: {}, lista: {}, gente: {}, pedidos: {}, chamados: {}, de: null, dito: '' }); },
  // conta para os amigos se estou com o jogo aberto e se estou numa partida
  contar() {
    if (!this.liga || this.de !== this.eu) return; const on = !document.hidden, jogando = !!(mesa && mesa.v && mesa.v.fase !== 'lobby'), d = { nome: this.nome(), on, jogando }, k = JSON.stringify(d); if (k === this.dito) return; this.dito = k;
    Fire.D.update(this.r('pessoas/' + this.eu), { ...d, em: Fire.D.serverTimestamp() }).catch(e => { this.dito = ''; console.warn('amigos', e.message); });
  },
  // quem ainda não aceitou não deixa ler: tenta de novo quando a lista abre ou quando chega a resposta
  acompanhar() {
    for (const u in this.ouvindo) if (!this.lista[u]) { this.ouvindo[u](); delete this.ouvindo[u]; delete this.gente[u]; }
    for (const u in this.lista) if (!this.ouvindo[u]) { let morto = false; const f = Fire.D.onValue(this.r('pessoas/' + u), s => { this.gente[u] = s.val() || {}; amigosMudou(); }, () => { morto = true; delete this.ouvindo[u]; delete this.gente[u]; }); if (!morto) this.ouvindo[u] = f; }
  },
  respostas() { for (const u in this.pedidos) if (this.pedidos[u].ok || this.lista[u]) { const ok = this.pedidos[u].ok, n = this.pedidos[u].nome; if (ok && !this.lista[u]) { this.muda({ [`pedidos/${this.eu}/${u}`]: null }); continue; }
    this.muda({ [`pedidos/${this.eu}/${u}`]: null, ...(ok ? {} : { [`pedidos/${u}/${this.eu}`]: { nome: this.nome(), em: Fire.D.serverTimestamp(), ok: true } }) }).then(() => this.acompanhar()); aviso(`${n} e você agora são amigos.`); } },
  novos() { return Object.entries(this.pedidos).filter(([u, p]) => !p.ok && !this.lista[u]); },
  chama() { return Object.entries(this.chamados).filter(([, c]) => Conta.agora() - c.em < this.VALE).sort((a, b) => b[1].em - a[1].em); },
  tocar() { for (const [u, c] of this.chama()) if (this.vistos[u] !== c.em) { this.vistos[u] = c.em; Som.toca('embalo'); if (mesa && mesa.v && mesa.v.fase !== 'lobby') aviso(`${c.nome} chamou você para a mesa ${c.mesa}.`); } },
  estado(u) { const g = this.gente[u]; return !g || !g.nome ? 'espera' : !g.on ? 'fora' : g.jogando ? 'jogando' : 'on'; },
  // online primeiro
  ordem() { const p = { on: 0, jogando: 1, fora: 2, espera: 3 }; return Object.keys(this.lista).map(u => ({ u, nome: this.gente[u]?.nome || this.lista[u], e: this.estado(u) })).sort((a, b) => p[a.e] - p[b.e] || a.nome.localeCompare(b.nome)); },
  get online() { return this.ordem().filter(a => a.e === 'on' || a.e === 'jogando').length; },
  async pedir(u, nome) {
    if (u === this.eu) return aviso('Este convite é seu. Mande para um amigo.'); if (this.lista[u] && this.gente[u]?.nome) return aviso(`${this.gente[u].nome} já é seu amigo.`); if (Object.keys(this.lista).length >= this.MAX) return aviso('Sua lista de amigos está cheia.');
    if (this.pedidos[u]) return this.aceitar(u);
    const ok = await this.muda({ [`amigos/${this.eu}/${u}`]: (nome || 'Amigo').slice(0, 14), [`pedidos/${u}/${this.eu}`]: { nome: this.nome(), em: Fire.D.serverTimestamp() } }); aviso(ok ? `Pedido enviado${nome ? ` para ${nome}` : ''}. Falta a pessoa aceitar.` : 'Não deu para enviar o pedido agora.');
  },
  async aceitar(u) { const p = this.pedidos[u]; if (!p) return; const ok = await this.muda({ [`amigos/${this.eu}/${u}`]: p.nome, [`pedidos/${this.eu}/${u}`]: null, [`pedidos/${u}/${this.eu}`]: { nome: this.nome(), em: Fire.D.serverTimestamp(), ok: true } }); aviso(ok ? `${p.nome} agora é seu amigo.` : 'Não deu para aceitar agora.'); if (ok) this.acompanhar(); },
  recusar(u) { return this.muda({ [`pedidos/${this.eu}/${u}`]: null, [`amigos/${u}/${this.eu}`]: null }); },
  tirar(u) { return this.muda({ [`amigos/${this.eu}/${u}`]: null, [`amigos/${u}/${this.eu}`]: null, [`pedidos/${u}/${this.eu}`]: null, [`chamados/${u}/${this.eu}`]: null }); },
  async chamar(u) { const ok = await this.muda({ [`chamados/${u}/${this.eu}`]: { nome: this.nome(), mesa: mesa.cod, em: Fire.D.serverTimestamp() } }); aviso(ok ? `${this.gente[u]?.nome || 'Seu amigo'} foi chamado.` : 'Não deu para chamar agora.'); return ok; },
  largarChamado(u) { return this.muda({ [`chamados/${this.eu}/${u}`]: null }); },
  // quem está na mesa ou já jogou comigo, e ainda não está na lista
  sugestoes() {
    const m = new Map(); if (mesa && !mesa.solo && mesa.v) for (const x of mesa.v.lugares) if (x && x.uid && x.uid !== this.eu) m.set(x.uid, { u: x.uid, nome: x.nome, aqui: true });
    for (const [k, p] of Object.entries(Perfil.dados.par || {})) if (!/^robo_/.test(k) && k !== this.eu && !m.has(k)) m.set(k, { u: k, nome: p.n }); return [...m.values()].filter(x => !this.lista[x.u] && !this.pedidos[x.u]).slice(0, 8);
  },
};
