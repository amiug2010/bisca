// cores de fundo: [nome, matiz, força, luz, é clara?]
const FUNDOS = {
  azul: ['Azul', 258, .11, .31], areia: ['Areia', 85, .05, .94, 1], verde: ['Verde', 155, .08, .33], mar: ['Mar', 205, .07, .34], roxo: ['Roxo', 300, .11, .31], vinho: ['Vinho', 15, .1, .3],
  cafe: ['Café', 55, .05, .3], preto: ['Preto', 270, .006, .19], ceu: ['Céu', 235, .06, .93, 1], rosa: ['Rosa', 5, .07, .94, 1], branco: ['Branco', 260, .006, .97, 1],
};
// ===== PREFERÊNCIAS (guardadas neste aparelho) =====
const Loja = {
  d: (() => { try { return JSON.parse(localStorage.bisca || '{}'); } catch { return {}; } })(),
  guardar(k, v) { this.d[k] = v; try { localStorage.bisca = JSON.stringify(this.d); } catch {} },
  get op() { if (this.d.opV !== 2) { const { trocaDois, ...o } = this.d.op || {}; this.d.op = o; this.d.opV = 2; } return this.d.op || {}; }, get nome() { return this.d.nome || ''; }, get estilo() { return Baralhos.E[this.d.estilo] && Conta.tem('b_' + this.d.estilo) ? this.d.estilo : 'classico'; }, get versoFixo() { const v = this.d.verso; return Baralhos.V[v] && Conta.tem('v_' + v) ? v : ''; }, get verso() { return this.versoFixo || this.estilo; }, get cartas() { return this.estilo + '/' + this.verso; },
  get brilho() { return this.d.brilho ?? 100; }, get volume() { return this.d.volume ?? 70; }, get musica() { return this.d.musica ?? 50; }, get efeitos() { return this.d.efeitos ?? true; }, get tremida() { return this.d.tremida ?? true; }, get fundo() { return FUNDOS[this.d.fundo] && Conta.tem('f_' + this.d.fundo) ? this.d.fundo : 'azul'; },
  idLocal() { if (!this.d.id) this.guardar('id', 'j' + Math.random().toString(36).slice(2, 12)); return this.d.id; },
};
// ===== TELA =====
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let mesa = null, janela = null, fxVisto = 0, voltarEm = 0, enviada = null, maoVista = '', vezVista = '', confSair = 0;
const carta = (c, k = c ? Loja.estilo : Loja.verso) => `<div class="c" data-face="${c || ''}" style="--cb:${(c ? Baralhos.E : Baralhos.V)[k].borda}">${c ? Baralhos.daCarta(c, k) : Baralhos.doVerso(k)}</div>`;

function aviso(t) { const d = document.createElement('div'); d.textContent = t; $('avisos').append(d); while ($('avisos').children.length > 2) $('avisos').firstChild.remove(); setTimeout(() => d.remove(), 3200); }
function aparencia() {
  const [, h, c, l, clara] = FUNDOS[Loja.fundo], r = document.documentElement; r.dataset.modo = clara ? 'claro' : 'escuro'; r.classList.toggle('semfx', !Loja.efeitos); r.style.setProperty('--h', h); r.style.setProperty('--c', c); r.style.setProperty('--l', l); $('brilho').style.opacity = (100 - Loja.brilho) / 100 * .85; Som.volume(Loja.volume); Musica.volume(Loja.musica);
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
}

// ----- pedaços reaproveitados -----
const MOEDA = '<svg class="mo" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#ffc62e" stroke="#a86a00" stroke-width="1.6"/><circle cx="10" cy="10" r="6" fill="none" stroke="#a86a00" stroke-width="1.1"/><path d="M10 6.200L13 10 10 13.800 7 10Z" fill="#a86a00"/></svg>';
const preco = id => Conta.tem(id) ? '' : conquistaDe(id) ? '<em class="preco">Conquista</em>' : `<em class="preco">${MOEDA}${Conta.custo(id)}</em>`;
const saldo = () => `<span class="saldo">${MOEDA}<b>${Conta.moedas}</b><span class="oculto"> moedas</span></span>`;
// comprou ou trocou de conta: tira os preços do que já é seu e marca o que está em uso
function marcarPosse() {
  document.querySelectorAll('[data-item]').forEach(x => { const p = x.querySelector('.preco'), t = Conta.tem(x.dataset.item); if (p) p.remove(); if (!t) x.insertAdjacentHTML('beforeend', preco(x.dataset.item)); });
  const uso = { estilo: Loja.estilo, verso: Loja.versoFixo, fundo: Loja.fundo }; document.querySelectorAll('[data-a=estilo],[data-a=verso],[data-a=fundo]').forEach(x => x.setAttribute('aria-pressed', x.dataset.k === uso[x.dataset.a]));
}
// as miniaturas entram aos poucos, para a tela abrir sem engasgar
function miniaturas() {
  const l = document.querySelectorAll('[data-m]'); if (!l.length) return miniaturas.on = false;
  [...l].slice(0, 4).forEach(x => { const k = x.dataset.m; x.removeAttribute('data-m'); x.innerHTML = k[0] === '/' ? carta(null, k.slice(1) || Loja.estilo) : carta('Kc', k) + carta('7e', k) + carta('Ao', k); });
  requestAnimationFrame(miniaturas);
}
new MutationObserver(() => { if (!miniaturas.on && document.querySelector('[data-m]')) { miniaturas.on = true; requestAnimationFrame(() => requestAnimationFrame(miniaturas)); } }).observe(document.documentElement, { childList: true, subtree: true });
const porPreco = (o, q) => Object.entries(o).sort((a, b) => (PRECOS[q + a[0]] ?? 1e6) - (PRECOS[q + b[0]] ?? 1e6));
const htmlEstilos = () => `<h3>Frente das cartas</h3><div class="estilos" role="group" aria-label="Frente das cartas">${porPreco(Baralhos.E, 'b_').map(([k, e]) => `<button class="est" data-a="estilo" data-k="${k}" data-item="b_${k}" aria-pressed="${k === Loja.estilo}"><span data-m="${k}"></span>${e.nome}${preco('b_' + k)}</button>`).join('')}</div>
  <h3>Verso das cartas</h3><div class="estilos" role="group" aria-label="Verso das cartas">${[['', { nome: 'Igual à frente' }], ...porPreco(Baralhos.V, 'v_').filter(([k]) => !CONQUISTAS[k] || Conta.tem('v_' + k))].map(([k, e]) => `<button class="est so" data-a="verso" data-k="${k}"${k ? ` data-item="v_${k}"` : ''} aria-pressed="${k === Loja.versoFixo}"><span data-m="/${k}"></span>${e.nome}${k ? preco('v_' + k) : ''}</button>`).join('')}</div>`;
const htmlAjustes = () => `
  <div class="desl"><label for="aBrilho">Luminosidade</label><input type="range" id="aBrilho" min="30" max="100" step="5" value="${Loja.brilho}"><output id="oBrilho">${Loja.brilho}%</output></div>
  <div class="desl"><label for="aVolume">Sons</label><input type="range" id="aVolume" min="0" max="100" step="5" value="${Loja.volume}"><output id="oVolume">${Loja.volume}%</output></div>
  <div class="desl"><label for="aMusica">Música</label><input type="range" id="aMusica" min="0" max="100" step="5" value="${Loja.musica}"><output id="oMusica">${Loja.musica}%</output></div>
  <h3>Efeitos</h3><label class="op"><input type="checkbox" data-pref="efeitos" ${Loja.efeitos ? 'checked' : ''}><span>Efeitos visuais<small>Desligado: ficam só os avisos em texto e os sons.</small></span></label>
  <label class="op"><input type="checkbox" data-pref="tremida" ${Loja.tremida ? 'checked' : ''} ${Loja.efeitos ? '' : 'disabled'}><span>Tremidas e vibração<small>A tela treme; em alguns celulares, o aparelho também vibra.</small></span></label>`;
const htmlVisual = () => `${Conta.ligada ? `<p class="nota">${Conta.logado ? `Você tem ${saldo()}. Toque em um item com preço para comprar.` : 'Os itens com preço são comprados com moedas. Entre com o Google para juntar as suas.'}</p>` : ''}<h3>Cor de fundo</h3><div class="cores" role="group" aria-label="Cor de fundo">${Object.entries(FUNDOS).map(([k, [n, h, c, l, clara]]) => `<button data-a="fundo" data-k="${k}" data-item="f_${k}" aria-pressed="${k === Loja.fundo}"><i style="--h:${h};--c:${c};--l:${l};--s:${clara ? -1 : 1}"></i>${n}${preco('f_' + k)}</button>`).join('')}</div>
  ${htmlEstilos()}`;
const LISTAFX = [['encartar', 'Encartar'], ['cortar', 'Cortar'], ['cortarAlto', 'Cortar com 7 ou ás'], ['encarte', 'Encartar com 7 ou ás'], ['encarteSete', 'Ás em cima do sete'], ['rele', 'Relé'], ['releFundo', 'Relé de fundo'], ['releCopas', 'Relé de copas'], ['gato', 'Cara de gato'], ['releFundoCopas', 'Relé de fundo de copas'], ['releFundoCopasGato', 'Relé de fundo de copas e cara de gato']];
const nomeItem = id => { const k = id.slice(2); return id[0] === 'f' ? `Fundo ${FUNDOS[k][0]}` : id[0] === 'b' ? `Baralho ${Baralhos.E[k].nome}` : `Verso ${Baralhos.V[k].nome}`; };
let naLoja = '';
const JANELAS = {
  baixar: () => { const u = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1), dentro = /; wv\)|FBAN|FBAV|Instagram|WhatsApp/i.test(u);
    const passos = dentro ? ['Abra este endereço no Chrome ou, no iPhone, no Safari.', 'Toque de novo em “Baixar app”.'] : ios ? ['No Safari, toque no botão Compartilhar.', 'Escolha “Adicionar à Tela de Início”.', 'Toque em “Adicionar”.'] : ['Abra o menu do navegador (os três pontinhos).', 'Toque em “Instalar app” ou “Adicionar à tela inicial”.', 'Confirme em “Instalar”.'];
    return `${topo('Baixar o app')}<p style="margin:12px 0">O jogo ganha um ícone na tela inicial, abre em tela cheia e funciona sem internet contra robôs.</p><ol class="passos">${passos.map(x => `<li>${x}</li>`).join('')}</ol>${dentro || ios ? '' : '<p class="nota" style="margin-top:12px">Já instalou? É só abrir pelo ícone da Bisca.</p>'}`; },
  missoes: () => { const amanha = Conta.d && !Conta.podeDia;
    return `${topo('Missões de hoje')}<p class="nota">As missões mudam todo dia à meia-noite. Contra robôs também vale.</p><div class="miss">${Missoes.hoje().map(m => { const f = Missoes.feita(m), pg = Missoes.paga(m.i), n = Math.min(m.meta, Missoes.n[m.k] || 0);
      return `<div class="${f ? 'feita' : ''}"><div><b>${m.t}</b>${f ? `<small>${pg ? 'Feita. As moedas já são suas.' : Conta.logado ? 'Feita. Falta receber as moedas.' : 'Feita.'}</small>` : `<i class="barra" style="--p:${n / m.meta}"></i><small>${n} de ${m.meta}</small>`}</div><span class="saldo">${MOEDA}<b>${m.premio}</b></span></div>`; }).join('')}</div>
    ${Conta.logado ? Missoes.hoje().some(m => Missoes.feita(m) && !Missoes.paga(m.i)) ? '<button class="b" data-a="recebermiss" style="width:100%;margin-top:12px">Receber as moedas</button>' : amanha ? `<p class="nota" style="margin-top:12px">Amanhã também tem mais ${MOEDAS.dia} moedas do dia.</p>` : '' : '<p class="nota" style="margin:12px 0">Entre com o Google ainda hoje para receber as moedas.</p><button class="b" data-a="login" style="width:100%">Entrar com o Google</button>'}`; },
  amigos: () => { if (!Amigos.liga) return `${topo('Amigos')}<p style="margin:12px 0">${Conta.logado ? 'Conectando...' : 'Entre com o Google para ter uma lista de amigos.'}</p>`;
    const l = Amigos.ordem(), nv = Amigos.novos(), sg = Amigos.sugestoes(), naMesa = mesa && !mesa.solo && mesa.v, dentro = naMesa ? mesa.v.lugares.map(x => x && x.uid) : [], lin = (n, s, bt, cl = '') => `<div class="amigo ${cl}"><span><b>${esc(n)}</b><small>${s}</small></span>${bt}</div>`;
    return `${topo('Amigos')}${nv.length ? `<h3>Pedidos</h3>${nv.map(([u, p]) => lin(p.nome, 'quer ser seu amigo', `<button class="lk" data-a="recusaramigo" data-u="${esc(u)}">Recusar</button><button class="b" data-a="aceitaramigo" data-u="${esc(u)}">Aceitar</button>`)).join('')}` : ''}
    ${l.length ? `${nv.length || sg.length ? '<h3>Seus amigos</h3>' : ''}${l.map(a => lin(a.nome, dentro.includes(a.u) ? 'nesta mesa' : situacao[a.e], naMesa && mesa.cod && !dentro.includes(a.u) && (a.e === 'on' || a.e === 'jogando') ? `<button class="b" data-a="chamar" data-u="${esc(a.u)}">Chamar</button>` : dentro.includes(a.u) ? '' : `<button class="lk" data-a="tiraramigo" data-u="${esc(a.u)}">Tirar</button>`, a.e)).join('')}` : `<p style="margin:12px 0">Mande seu link para um amigo. Quando os dois aceitarem, você vê quem está com o jogo aberto e chama para a mesa sem passar código.</p>`}
    ${sg.length ? `<h3>${sg.some(x => x.aqui) ? 'Nesta mesa e quem já jogou com você' : 'Já jogaram com você'}</h3>${sg.map(x => lin(x.nome, x.aqui ? 'nesta mesa' : 'jogou com você', `<button class="b s" data-a="addamigo" data-u="${esc(x.u)}" data-nome="${esc(x.nome)}">Adicionar</button>`)).join('')}` : ''}
    <button class="b${l.length ? ' s' : ''}" data-a="amigolink" style="width:100%;margin-top:16px">Mandar meu link de amigo</button><p class="nota" style="margin-top:10px">Só seus amigos veem quando você está com o jogo aberto.</p>`; },
  perfil: () => { const p = Perfil.dados, j = p.j || 0, v = p.v || 0, ps = Perfil.parceiros().filter(x => x.v), feitas = Object.keys(CONQUISTAS).filter(k => Perfil.tem(k)).length;
    return `${topo('Perfil')}<div class="trio">${[[v, v === 1 ? 'vitória' : 'vitórias'], [j, j === 1 ? 'partida' : 'partidas'], [p.melhor || 0, 'melhor sequência']].map(([n, t]) => `<div><b>${n}</b>${t}</div>`).join('')}</div>
    ${Conta.ligada ? `<div style="margin-top:12px" class="pilha">${botaoMissoes()}</div>` : ''}<h3>Parceiro com quem você mais ganha</h3>${ps.length ? `<ol class="pars">${ps.slice(0, 3).map(x => `<li><b>${esc(x.n)}</b><span>ganhou ${x.v} de ${x.j}</span></li>`).join('')}</ol>` : '<p class="nota">Aparece aqui depois da sua primeira vitória.</p>'}
    <h3>Seus lances</h3>${[['rele', 'Relés'], ['fundo', 'Relés de fundo'], ['copas', 'Relés de fundo de copas'], ['rodou', 'Setes rodados'], ['capote', 'Capotes da sua dupla'], ['gato', 'Caras de gato']].map(([k, t]) => `<p class="conta"><span>${t}</span><b>${p[k] || 0}</b></p>`).join('')}
    <h3>Conquistas: ${feitas} de ${Object.keys(CONQUISTAS).length}</h3><p class="nota">Cada uma dá um baralho que não se compra. Contra robôs também vale.</p>
    <div class="conqs">${Object.entries(CONQUISTAS).map(([k, c]) => { const t = Perfil.tem(k), n = Perfil.feito(k); return `<button data-a="conq" data-k="${k}" class="${t ? 'feita' : ''}"><span data-m="${k}"></span><span><b>${c.nome}</b><small>${c.como}</small>${t ? `<em>Baralho ${Baralhos.E[k].nome} liberado</em>` : c.meta > 1 ? `<i class="barra" style="--p:${n / c.meta}"></i><small>${n} de ${c.meta}</small>` : ''}</span></button>`; }).join('')}</div>${Conta.ligada && !Conta.logado ? '<p class="nota" style="margin-top:12px">Sem login, isso fica só neste aparelho. Quando você entrar com o Google, vai para a sua conta.</p>' : ''}`; },
  conquista: () => { const k = naLoja.slice(2), c = CONQUISTAS[k], t = Perfil.tem(k);
    return `${topo(`Baralho ${Baralhos.E[k].nome}`)}<div class="vitrine">${['Kc', 'Qe', 'Jo'].map(x => carta(x, k)).join('') + carta(null, k)}</div><p><b>Conquista: ${c.nome}</b></p><p style="margin:4px 0 14px">${c.como}${c.meta > 1 && !t ? ` Você já tem ${Perfil.feito(k)}.` : ''}</p>${t ? `<button class="b" data-a="usarconq" data-k="${k}" style="width:100%">Usar este baralho</button>` : '<p class="nota">Este baralho não se compra. O verso vem junto.</p>'}`; },
  comprar: () => { const id = naLoja, k = id.slice(2), custo = Conta.custo(id), desc = Conta.desconto(id), falta = custo - Conta.moedas, c = FUNDOS[k], junto = id[0] === 'v' && Baralhos.E[k];
    return `${topo(nomeItem(id))}<div class="vitrine">${id[0] === 'b' ? ['Kc', 'Qe', 'Jo'].map(x => carta(x, k)).join('') + carta(null, k) : id[0] === 'v' ? carta(null, k) : `<i style="--h:${c[1]};--c:${c[2]};--l:${c[3]};--s:${c[4] ? -1 : 1}"></i>`}</div>${id[0] === 'b' ? `<p class="nota">${desc ? 'Você já tem o verso: ele foi descontado do preço.' : 'O verso vem junto.'}</p>` : junto ? `<p class="nota">Este é só o verso. Ele já vem no baralho ${Baralhos.E[k].nome}, por ${PRECOS['b_' + k]}. Se comprar o verso antes, o valor dele é descontado do baralho.</p>` : ''}
    ${Conta.logado ? `${desc ? `<p class="conta"><span>Baralho</span>${MOEDA}<b>${PRECOS[id]}</b></p><p class="conta"><span>Verso que você já tem</span><b>−${desc}</b></p>` : ''}<p class="conta"><span>Preço</span>${MOEDA}<b>${custo}</b></p><p class="conta"><span>Você tem</span>${MOEDA}<b>${Conta.moedas}</b></p><div class="pilha">${falta > 0 ? `<button class="b" disabled>Faltam ${falta} moedas</button><p class="nota">Pegue as ${MOEDAS.dia} moedas do dia ou ganhe partidas.</p>` : '<button class="b" data-a="pagar">Comprar e usar</button>'}</div>` : `<p style="margin:12px 0">Custa ${PRECOS[id]} moedas. Só quem entra com o Google junta moedas.</p><button class="b" data-a="login" style="width:100%">Entrar com o Google</button>`}`; },
  visual: () => `${topo('Personalizar')}${htmlVisual()}`,
  ajustes: () => `${topo('Ajustes')}${htmlAjustes()}<h3>Ver os efeitos, do mais fraco ao mais forte</h3><div class="efs">${LISTAFX.map(([k, n]) => `<button data-a="verfx" data-k="${k}">${n}</button>`).join('')}</div>`,
  pausa: () => `${topo(mesa && mesa.solo ? 'Jogo pausado' : 'Pausa')}${mesa && !mesa.solo ? '<p class="nota">A mesa online continua rodando. Você tem 30 segundos para jogar; depois disso, cai uma carta aleatória.</p>' : ''}${htmlAjustes()}
    <div class="pilha" style="margin-top:20px"><button class="b" data-a="fechar">Continuar</button><button class="b s" data-a="visual">Personalizar</button><button class="b s bTela" data-a="tela">${txTela()}</button><button class="b s" data-a="regras">Regras</button>${mesa && !['lobby', 'fimPartida'].includes(mesa.v.fase) ? '<button class="b s" data-a="acabar">Terminar jogo agora</button>' : ''}<button class="b s" data-a="sair">Sair da mesa</button></div>`,
  acabar: () => { const v = mesa.v, eu = meuLugar(), cedo = v.op.aposta && !(v.placar[0] + v.placar[1]), outros = v.lugares.filter(x => x && !x.robo && x.uid !== mesa.uid).length;
    return `${topo('Terminar agora')}<p style="margin:12px 0">${cedo ? 'No modo apostado, só dá para terminar depois que alguém marcar o primeiro ponto.' : `${seAcabar(v, eu, eu)} ${outros ? 'Os outros jogadores precisam aceitar.' : ''}`}</p>${v.op.aposta && !cedo ? '<p class="nota" style="margin-bottom:12px">No apostado, robôs que estão perdendo só aceitam quando falta 1 ponto para acabar.</p>' : ''}<div class="pilha">${cedo ? '' : `<button class="b" data-a="acabarja">${outros ? 'Pedir para terminar' : 'Terminar agora'}</button>`}<button class="b s" data-a="fechar">Voltar</button></div>`; },
  regras: () => `${topo('Regras')}<div class="regras"><p>Duas duplas, 3 cartas na mão, baralho sem 8, 9 e 10. Ganha o ponto quem passar de 60. A partida vai a 4.</p>
    <h3>Força e valor</h3><p>Ás 11, sete 10, rei 4, valete 3, dama 2. As outras não valem nada: 6, 5, 4, 3 e 2, nessa ordem.</p>
    <h3>Pontos da partida</h3><table><tr><th>Lance</th><th>Normal</th><th>Copas</th></tr><tr><td>Ganhar o ponto</td><td>1</td><td>${(mesa?.v?.op || Loja.op).copasVitoria ? 2 : 1}</td></tr><tr><td>Relé: ás de trunfo em cima do 7 deles</td><td>1</td><td>2</td></tr><tr><td>Relé de fundo: o 7 abre a rodada e o ás fecha</td><td>2</td><td>4</td></tr><tr><td>Rodar o sete: abrir com o 7 de trunfo e ele passar</td><td>1</td><td>2</td></tr><tr><td>Capote: eles fizeram 30 ou menos</td><td>+1</td><td>+1</td></tr><tr><td>Vencer com 61 certinho</td><td>+1</td><td>+1</td></tr></table>
${Conta.ligada ? `<h3>Moedas</h3><ul><li>Conta nova começa com ${MOEDAS.inicio} moedas, e todo dia dá para pegar mais ${MOEDAS.dia}.</li><li>No modo apostado, a entrada custa 10, 25 ou 50.<br>${Object.keys(MESAS).map(e => txMesa(e)).join('<br>')}</li><li>Conta como gente quando pelo menos um dos rivais é uma pessoa.</li><li>No modo normal não tem entrada, e ganhar a partida dá ${MOEDAS.normal} moedas, até ${MOEDAS.normais} vezes por dia.</li><li>Todo dia tem três missões, que valem ${MOEDAS.missoes.join(', ').replace(/, (\d+)$/, ' e $1')} moedas.</li><li>Ficou com menos de ${MOEDAS.entrada}? Uma vez por dia dá para pegar ${MOEDAS.socorro} de socorro.</li><li>Sair no meio perde a entrada.</li><li>As moedas são só do jogo: servem para comprar visuais e não valem dinheiro.</li></ul>` : ''}
    <h3>Terminar antes da hora</h3><p>Na pausa, dá para pedir para terminar o jogo agora. Se todos aceitarem, ganha quem está na frente no placar. Empatado, ganha a dupla que somou mais pontos nas cartas, contando todos os pontos da partida, até o que está em andamento. Se empatar nisso também, perde a dupla de quem pediu.</p>
    <h3>Antes de começar</h3><ul><li>Quem está à esquerda do carteador bate copas ou corta o baralho.</li><li>Se no corte sair 7 ou ás, o naipe vira ao avesso: paus vira espadas, copas vira ouros, e vice-versa. A carta volta para dentro do monte, que é embaralhado de novo.</li><li>Quem recebeu o 2 de trunfo tem 10 segundos para trocar pela carta virada: toque no 2, na virada ou no botão. Se ninguém recebeu o 2, o jogo já começa.</li></ul>
    <h3>Durante o jogo</h3><ul><li>Cada um tem 30 segundos para jogar. Se o tempo acabar, cai uma carta aleatória.</li><li>Quem leva a rodada compra primeiro, e os outros seguem no sentido do jogo. Em todo ponto, quem recebe a primeira carta e abre é o parceiro de quem cortou.</li><li>Se a mesa ligar a opção, cada um vê a mão do parceiro por 5 segundos, antes da primeira carta e quando o monte acaba.</li><li>Quando o monte acaba, se uma dupla tiver os três maiores cortes que ainda não saíram, ela pode revelar as cartas e levar todos os pontos que sobraram, ou continuar jogando. Se saiu um corte grande no meio da rodada, vale o que restou. Os botões aparecem só para a dupla, sem parar o jogo. Com duas cartas na mão, vale para os dois maiores. Basta um da dupla apertar.</li><li>Quando sobra uma carta na mão de cada um, elas descem sozinhas.</li><li>Não precisa seguir o naipe.</li><li><b>Cortar</b> é tomar a rodada com trunfo. <b>Encartar</b> é tomar com carta maior do mesmo naipe.</li><li>O 7 de trunfo não sai de fundo (como quarta carta), só na última rodada.</li><li>O ás de trunfo só sai depois do 7, se essa opção estiver ligada na mesa.</li><li>Ás em cima do 7 do parceiro não é relé.</li><li>60 a 60: ninguém marca e o próximo ponto vale mais 1.</li><li>No botão Parceiro, marque uma ou mais opções e toque em Mandar. Na vez dele você pede (“Corta ou enche”); na sua, você pergunta (“Posso cortar ou encher?”).</li><li>Em 6 de cada 10 vezes, os rivais ouvem o que você fala para o parceiro; nas outras, sai como cochicho e só a dupla vê. Se a pergunta foi cochichada, a resposta também é.</li><li>Quem tem o ás ou o sete de trunfo pode avisar com “Ás” e “Sete”. Em 6 de cada 10 vezes a mesa toda escuta; nas outras, só a dupla vê o cochicho.</li><li>Dupla robô espera 10 segundos pelo seu pedido. Com o botão “Vai”, ela decide e joga na hora. Com “E aí?”, na sua vez, você pede uma dica. O robô também costuma perguntar “E aí?” para você, e joga o que você responder.</li><li>No online, se todo mundo sair ou esconder o jogo, a partida para. Depois de um minuto, a mesa fecha.</li></ul>
    <h3>Cara de gato</h3><p>É ganhar a partida de 4 a 0.</p></div>`,
  ultima: () => { const u = mesa.v.ultima; return `${topo('Última rodada')}<div class="linha">${u.cartas.map(j => `<div style="width:21%;text-align:center;font-size:14px;font-weight:700">${carta(j.c)}<div style="margin-top:6px;overflow:hidden;text-overflow:ellipsis">${esc(nomeDe(j.l))}</div></div>`).join('')}</div><p style="margin-top:14px;text-align:center">Quem levou: <b>${esc(nomeDe(u.l))}</b></p><button class="b s" data-a="replay" style="width:100%;margin-top:14px">Rever em câmera lenta</button>`; },
};
const topo = t => `<div class="topo"><h2>${t}</h2><button class="x" data-a="fechar" aria-label="Fechar">×</button></div>`;
function abrir(k, de) {
  if (mesa) menuFalas(false); if (k === 'visual') de = mesa && mesa.v.fase !== 'lobby' ? 'pausa' : '';      // no meio do jogo, volta para a pausa
  janela = k; const j = $('janela'); j.innerHTML = `<div class="caixa" role="dialog" aria-modal="true" aria-label="${k}">${JANELAS[k]()}</div>`; j.hidden = false; j.dataset.de = de || ''; j.querySelector('.est[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  if (mesa) mesa.pausar(true); j.querySelector('button').focus({ preventScroll: true });
}
function fechar() { const de = $('janela').dataset.de; if (de) return abrir(de); janela = null; $('janela').hidden = true; $('janela').innerHTML = ''; if (mesa) mesa.pausar(false); confSair = 0; }

// ----- início -----
function mostrar(t) { for (const k of ['inicio', 'lobby', 'jogo']) $(k).hidden = k !== t; }
// tela de entrada, com o login do Google
function desenharLogin(erro) {
  const url = new URLSearchParams(location.search).get('mesa'); document.querySelector('#inicio .meio').dataset.login = 1;
  $('entrada').innerHTML = `${url ? `<p style="text-align:center"><b>Convite para a mesa ${esc(url.toUpperCase().slice(0, 4))}</b></p>` : ''}<button class="b" data-a="login">Entrar com o Google</button><p class="nota">Jogue online, ganhe moedas e troque por baralhos, versos e cores. Conta nova começa com ${MOEDAS.inicio} moedas.</p>
    <div class="dupla"><button class="b s" data-a="semlogin">Jogar sem login</button><button class="b s" data-a="aprender">Aprender</button></div><p class="nota">Sem login: só contra robôs, sem moedas.</p>${erro ? `<p role="alert"><b>${esc(erro)}</b></p>` : ''}`;
}
const botaoMoedas = () => Conta.podeDia ? `<button class="b" data-a="dia">Pegar ${MOEDAS.dia} de hoje</button>` : Conta.podeSocorro ? `<button class="b" data-a="socorro">Pegar ${MOEDAS.socorro} de socorro</button>` : '';
const botaoMissoes = (cls = 'b s') => `<button class="${cls}" data-a="missoes">Missões <b>${Missoes.feitas}/3</b></button>`;
const htmlConta = () => !Conta.ligada ? '' : !Conta.logado ? '<button class="b s" data-a="login">Entrar com o Google para jogar online</button>'
  : `<div class="cofre">${saldo()}${botaoMoedas() || (Conta.d && !semNet() ? botaoMissoes() : '') || `<span class="nota">${semNet() ? 'Sem internet' : Conta.falha ? 'Não deu para ler suas moedas.' : Conta.d ? '' : 'Conectando...'}</span>`}<button class="lk" data-a="sairconta" aria-label="Sair da conta">Sair</button></div>`;
let semLogin = false;
function desenharInicio(erro) {
  mostrar('inicio'); const conf = !!Fire.cfg() && (!Conta.ligada || Conta.logado), solo = Conta.logado && Loja.d.solo && Loja.d.solo.uid === (Conta.user?.uid || Conta.guardada?.uid), url = new URLSearchParams(location.search).get('mesa') || '', volta = Loja.d.mesa;
  desenharCapa();
  if (Conta.ligada && !Conta.logado && !semLogin) return desenharLogin(erro);
  $('entrada').innerHTML = `${htmlConta()}${solo ? '<button class="b" data-a="voltarsolo">Continuar a partida apostada</button>' : ''}<div><label for="nome">Seu nome na mesa</label><input class="campo" id="nome" maxlength="14" autocomplete="nickname" placeholder="Ex.: Zé" value="${esc(Loja.nome)}"></div>
    ${conf ? `<div class="dupla"><input class="campo" id="codigo" maxlength="4" autocapitalize="characters" autocomplete="off" aria-label="Código da mesa" placeholder="Código" value="${esc((url || volta || '').toUpperCase().slice(0, 4))}"><button class="b${url ? '' : ' s'}" data-a="entrar">Entrar</button></div>
    ${Conta.ligada && Conta.logado ? `<div class="dupla"><button class="b${url ? ' s' : ''}" data-a="criar">Abrir uma mesa</button><button class="b s" id="btAmigos" data-a="amigos">${txAmigos()}</button></div>` : `<button class="b${url ? ' s' : ''}" data-a="criar">Abrir uma mesa</button>`}` : ''}
    <div class="dupla"><button class="b${conf ? ' s' : ''}" data-a="treino">Contra robôs</button><button class="b s" data-a="aprender">Aprender</button></div>
    <div class="meia"><button class="b s" data-a="visual">Personalizar</button><button class="b s" data-a="perfil">Perfil</button></div>
    ${Fire.cfg() ? '' : '<p class="nota">O modo online aparece aqui quando o Firebase estiver configurado.</p>'}${erro ? `<p role="alert"><b>${esc(erro)}</b></p>` : ''}`;
}
function pegarNome() { const n = $('nome').value.trim().slice(0, 14); if (!n) { aviso('Escreva seu nome primeiro.'); $('nome').focus(); return null; } Loja.guardar('nome', n); return n; }
const ERROS = { semconta: 'Entre com o Google para jogar online.', fechada: 'Essa mesa fechou: ficou um minuto sem ninguém.', naoexiste: 'Essa mesa não existe. Confira o código.', tempo: 'O servidor não respondeu. Confira a internet e tente de novo.' };
async function online(faz) {
  if (semNet()) return aviso('Sem internet. Dá para jogar contra robôs.');
  const nome = pegarNome(); if (!nome) return;
  const bs = $('entrada').querySelectorAll('button'); bs.forEach(b => b.disabled = true); aviso('Conectando...');
  const m = new MesaOnline(nome, x => { if (mesa === x) atualizar(); }, aviso); m.aoFalar = falou; m.aoFechar = () => { calar(); limparCartas(); Efeitos.limpar(); janela = null; $('janela').hidden = true; mesa = null; desenharInicio(m.motivo); };
  try { mesa = m; fxVisto = -1; await faz(m); atualizar(); }
  catch (e) { console.warn(e); m.saiu = true; m.largar(); m.soltar.forEach(f => f()); mesa = null; if (/naoexiste|fechada/.test(e.message)) Loja.guardar('mesa', ''); desenharInicio(ERROS[e.message] || (/PERMISSION/i.test(e.message + e.code) ? 'O banco recusou o acesso. Confira as regras do Firebase.' : /auth/.test(e.code || '') ? 'O login anônimo está desligado no Firebase.' : 'Não deu para conectar. Tente de novo.')); }
}
function sairDaMesa() { mesa?.guia?.sair(); calar(); if (mesa) mesa.sair(); mesa = null; janela = null; $('janela').hidden = true; Efeitos.limpar(); limparCartas(); if (location.search) history.replaceState(null, '', location.pathname); desenharInicio(); }

// ----- lobby -----
const txMesa = (e, solo) => { const { gente: g, robo: r } = MESAS[e]; return solo ? `Entrada: ${e}. Contra robôs, quem ganha recebe ${r[0]}, menos ${r[1]} por ponto dos rivais.` : `Entrada: ${e}. Contra gente, quem ganha recebe ${g[0]}, menos ${g[1]} por ponto dos rivais. Contra uma dupla de robôs, ${r[0]}, menos ${r[1]}.`; };
function desenharLobby() {
  mostrar('lobby'); const v = mesa.v, eu = v.lugares.findIndex(x => x && x.uid === mesa.uid);
  if (eu < 0) { $('lobbyMeio')._h = ''; $('lobbyMeio').innerHTML = '<div class="caixa pilha"><h2>Mesa cheia</h2><p>Os quatro lugares já estão ocupados.</p><button class="b" data-a="sairja">Voltar</button></div>'; return; }
  const ent = entradaDe(v), chefe = mesa.chefe, n = v.lugares.filter(Boolean).length, rol = $('lobby').scrollTop, est = [...$('lobby').querySelectorAll('.estilos')].map(x => x.scrollLeft);
  const lug = i => { const x = v.lugares[i], on = x && (mesa.solo || x.uid === mesa.uid || mesa.jog[x.uid]?.on); return x ? `<div class="lug l${i} d${i % 2}" style="text-align:center">${esc(x.nome)}<small>${x.uid === mesa.uid ? 'você' : on ? 'na mesa' : 'caiu'}</small></div>` : `<button class="lug v l${i} d${i % 2}" data-a="lugar" data-n="${i}">Livre<small>sentar</small></button>`; };
  const OP = [['asPreso', 'Ás preso', 'O ás de trunfo só sai depois do 7.'], ['trocaDois', 'Trocar o 2 pela virada', 'Só antes da primeira carta ser jogada.'], ['copasVitoria', 'Ponto em copas vale 2', 'Fora isso, ganhar o ponto vale 1.'], ['verMao', 'Ver a mão do parceiro na primeira e na última', 'Por 5 segundos, antes da primeira carta e quando o monte acaba.']];
  const html = `<div class="topo"><button class="lk" data-a="sairja">Sair</button><button class="lk bTela" data-a="tela">${txTela()}</button><button class="lk" data-a="ajustes">Ajustes</button></div>
    ${mesa.solo ? '<h2>Mesa de treino</h2>' : `<div class="caixa pilha"><div class="cod"><div><span class="nota">Código da mesa</span><br><b>${mesa.cod}</b></div><button class="b s" data-a="convidar">Compartilhar</button></div><a class="b zap" href="https://wa.me/?text=${encodeURIComponent(txConvite() + ': ' + linkMesa())}" target="_blank" rel="noopener">${ZAP}Chamar no WhatsApp</a>${Conta.ligada && Conta.logado ? '<button class="b s" data-a="amigos">Chamar amigos do jogo</button>' : ''}</div>`}
    <div class="caixa"><div class="mesinha"><i>${n === 4 ? 'Mesa completa' : 'Lugar livre<br>vira robô'}</i>${[0, 1, 2, 3].map(lug).join('')}</div></div>
    ${Conta.ligada ? `<div class="caixa pilha"><div class="modos" role="group" aria-label="Modo de jogo">${[[0, 'Normal'], [1, 'Apostado']].map(([k, n]) => `<button data-a="modo" data-k="${k ? ent || 10 : 0}" aria-pressed="${!!ent === !!k}" ${chefe ? '' : 'disabled'}>${k ? MOEDA : ''}${n}</button>`).join('')}</div>
      ${ent ? `<div class="modos tres" role="group" aria-label="Entrada">${Object.keys(MESAS).map(k => `<button data-a="modo" data-k="${k}" aria-pressed="${ent === +k}" ${chefe ? '' : 'disabled'}>${MOEDA}${k}</button>`).join('')}</div>` : ''}<p class="nota">${ent ? `${txMesa(ent, mesa.solo)} Os robôs jogam no difícil.` : Conta.logado ? `Sem entrada. Ganhar a partida dá ${MOEDAS.normal} moedas, até ${MOEDAS.normais} vezes por dia.` : 'Sem moedas em jogo.'}${Conta.logado ? ` Você tem ${saldo()}` : ' Para ganhar moedas, entre com o Google.'}</p>${ent && Conta.d && !Conta.podeApostar(ent) ? botaoMoedas() : ''}</div>` : ''}
    ${ent ? '' : `<div class="caixa pilha"><b>Robôs</b><div class="modos tres" role="group" aria-label="Nível dos robôs">${[['facil', 'Fácil'], ['normal', 'Normal'], ['dificil', 'Difícil']].map(([k, n]) => `<button data-a="nivel" data-k="${k}" aria-pressed="${(v.op.nivel || 'dificil') === k}" ${chefe ? '' : 'disabled'}>${n}</button>`).join('')}</div><p class="nota">Vale para os rivais. O robô que for seu parceiro joga sempre no difícil.</p></div>`}
    ${chefe ? '<button class="b" data-a="comecar">Começar</button>' : `<p style="text-align:center;font-weight:700">Esperando ${esc(v.lugares.find(x => x && x.uid === mesa.host)?.nome || 'o dono da mesa')} começar</p>`}
    <button class="b s" data-a="visual" style="width:100%">Personalizar cartas e fundo</button><div class="caixa"><h3 style="margin-top:0">Regras da mesa</h3>${OP.map(([k, t, d]) => `<label class="op"><input type="checkbox" data-op="${k}" ${v.op[k] ? 'checked' : ''} ${chefe ? '' : 'disabled'}><span>${t}<small>${d}</small></span></label>`).join('')}<button class="lk" data-a="regras" style="padding-left:0">Ver todas as regras</button></div>`;
  if ($('lobbyMeio')._h === html) return; const velhos = [...$('lobbyMeio').querySelectorAll('.estilos')]; $('lobbyMeio').innerHTML = $('lobbyMeio')._h = html;
  if (velhos.length) $('lobbyMeio').querySelectorAll('.estilos').forEach((x, i) => x.replaceWith(velhos[i]));
  $('lobby').scrollTop = rol; $('lobby').querySelectorAll('.estilos').forEach((x, i) => x.scrollLeft = est[i] || 0);
}
const linkMesa = () => location.origin + location.pathname + '?mesa=' + mesa.cod, txConvite = () => `Bora jogar bisca? A mesa é ${mesa.cod}`;
const ZAP = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 20l1.300-4.200A8 8 0 1 1 8.300 18.800Z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><path d="M8.500 10.500h7M8.500 13.700h4.500" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
// o celular mostra na janela de compartilhar o ícone que ele guardou para aquele endereço exato. Um link novo não tem ícone, e ele pega
// emprestado de outro jogo do mesmo site; por isso a página assume o endereço do link enquanto a janela está aberta
async function compartilhar(d) { const antes = location.href; try { if (d.url) { history.replaceState(null, '', d.url); await new Promise(ok => setTimeout(ok, 250)); } await navigator.share(d); } finally { if (d.url && location.href === d.url) history.replaceState(null, '', antes); } }
async function convidar() {
  const u = linkMesa(), t = txConvite();
  try { if (navigator.share) { await compartilhar({ title: 'Bisca', text: t, url: u }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${t}: ${u}`); aviso('Convite copiado. É só colar na conversa.'); } catch { aviso(`Passe o código ${mesa.cod} para eles.`); }
}

// ----- jogo -----
const meuLugar = () => Math.max(0, mesa.v.lugares.findIndex(x => x && x.uid === mesa.uid));
const rel = l => (l - meuLugar() + 4) % 4;              // 0 eu, 1 direita, 2 parceiro, 3 esquerda
const pelaCarta = c => ({ K: 'pelo rei', J: 'pelo valete', Q: 'pela dama' }[c[0]] || 'pelo ' + c[0]);
const nomeDe = l => { const x = mesa.v.lugares[l]; return !x ? '' : x.uid === mesa.uid ? 'Você' : x.nome; };
const souDaDupla = d => meuLugar() % 2 === d;
let G = {};
function medidas() {
  const W = innerWidth, H = innerHeight, deitado = W > H * 1.15; document.body.classList.toggle('paisagem', deitado);
  const cw = Math.min(W * (deitado ? .13 : .255), H * (deitado ? .215 : .158), 138), ch = cw * 1.4, topoY = deitado ? 34 : 88, tw = cw * (deitado ? .9 : .86), th = tw * 1.4;
  const maoY = H - ch / 2 - (deitado ? 10 : 52), plY = deitado ? topoY : topoY + 16, cy = deitado ? (62 + maoY - ch / 2) / 2 + 12 : (plY + 44 + maoY - ch / 2) / 2 + 6;
  const margem = deitado ? Math.max(cw * .62 + 100, W * .5 - Math.min(W * .4, 470)) : Math.max(48, cw * .42 + 8);
  G = { W, H, deitado, cw, ch, tw, th, cx: W / 2, cy, maoY,
    lug: [[W / 2, maoY], [W - margem, cy], [W / 2, plY], [margem, cy]],
    placa: [deitado ? [W / 2 - cw * 2.35, H - 34] : [W / 2, H - 26], [W - margem - 4, cy], [W / 2, plY], [margem + 4, cy]],
    vaza: [[0, th * .4, 3], [tw * .62, 2, -7], [0, -th * .4, -4], [-tw * .62, -2, 6]], monte: [deitado ? cw * .45 + 14 : Math.max(44, cw * .36 + 12), deitado ? 66 + ch * .31 : topoY + Math.max(40, ch * .3)] };
}
const vivos = new Map();
function limparCartas() { vivos.forEach(e => e.remove()); vivos.clear(); }
const tf = (x, y, r, s) => `translate(${x - G.cw / 2}px,${y - G.ch / 2}px) rotate(${r}deg) scale(${s})`;
function por(k, c, x, y, r, s, z, de, cls = '') {
  let e = vivos.get(k);
  if (!e) {
    e = document.createElement('div'); e.innerHTML = carta(c); e.dataset.est = Loja.cartas; $('cartas').append(e); vivos.set(k, e);
    e.style.width = G.cw + 'px'; if (de) { e.style.transition = 'none'; e.style.transform = tf(...de); if (de[4] != null) e.style.opacity = 0; e.getBoundingClientRect(); e.style.transition = ''; if (de[4]) { e.style.transitionDelay = de[4] + 'ms'; setTimeout(() => e.style.transitionDelay = '', de[4] + 380); } e.style.opacity = ''; }
  }
  if (e.dataset.est !== Loja.cartas) { e.innerHTML = carta(c); e.dataset.est = Loja.cartas; }
  e.className = 'k ' + cls; e.style.width = G.cw + 'px'; e.style.zIndex = z; e.style.transform = tf(x, y, r, s); e._ok = true;
  return e;
}
function desenharJogo() {
  mostrar('jogo'); medidas(); const v = mesa.v, eu = meuLugar(), mao = mesa.mao; vivos.forEach(e => e._ok = false);
  const S = { ...v, maos: { [eu]: mao } }, jogando = ['jogo', 'fimVaza', 'troca', 'espia', 'revela'].includes(v.fase);
  // monte de compras no canto, com a virada por baixo
  const [mx, my] = G.monte, ms = G.deitado ? .62 : .6, comMonte = v.nMonte && jogando;
  if (comMonte) {
    if (v.vira) por('vira', v.vira, mx + (G.deitado ? 0 : 6), my + G.ch * ms * .52, 90, ms, 1, null).dataset.v = v.vira;
    const nv = v.nMonte - (v.vira ? 1 : 0); for (let i = 0; i < Math.min(5, Math.ceil(nv / 5)); i++) por('m' + i, null, mx - i * 1.5, my - i * 2, 0, ms, 2 + i);
  }
  if (vivos.get('vira') && vivos.get('vira').dataset.c0 !== v.vira && v.vira) { vivos.get('vira').innerHTML = carta(v.vira); vivos.get('vira').dataset.c0 = v.vira; }
  // dá para trocar o 2 tocando nele, na carta virada ou no botão
  const troco = Motor.podeTrocar(v, eu, mao), ev = vivos.get('vira');
  if (ev) { ev.classList.toggle('trocavel', troco); if (troco) { ev.dataset.a = 'troca'; ev.setAttribute('role', 'button'); ev.setAttribute('aria-label', `Trocar o 2 ${pelaCarta(v.vira)}`); } else { delete ev.dataset.a; ev.removeAttribute('role'); ev.removeAttribute('aria-label'); } }
  // entrega em ordem: quem abre recebe primeiro, e segue no sentido do jogo
  const entrega = (l, i) => { const o = (l - v.lider + 4) % 4; return v.rodada ? 260 + o * 130 : (i * 4 + o) * 100; };
  // costas dos outros
  for (let l = 0; l < 4; l++) { const q = rel(l); if (!q || !jogando) continue; const n = v.nMaos[l], [x, y] = G.lug[q];
    for (let i = 0; i < n; i++) { const o = i - (n - 1) / 2; if (q === 2) por(`v${l}${i}`, null, x + o * G.cw * .36, y + (G.deitado ? 18 : 28), o * -7 + 180, .52, 2 + i, [mx, my, 0, ms, entrega(l, i)]); else por(`v${l}${i}`, null, x, y + (q === 1 ? 1 : -1) * o * G.cw * .34 + G.cw * .62, (q === 1 ? -90 : 90) + o * 7, .52, 2 + i, [mx, my, 0, ms, entrega(l, i)]); } }
  // minha mão
  const minhaVez = v.fase === 'jogo' && v.vez === eu && v.rodada < 9, passo = G.cw * (G.deitado ? 1.03 : .97);
  if (enviada && (enviada.seq !== v.seq || !mao.includes(enviada.c))) enviada = null;
  mao.forEach((c, i) => {
    const o = i - (mao.length - 1) / 2, pr = minhaVez && Motor.trava(S, eu, c), sub = enviada?.c === c;
    const e = por('c' + c, c, G.lug[0][0] + o * passo, G.maoY + Math.abs(o) * 5 - (sub ? G.ch * .3 : minhaVez && !pr ? 8 : 0), o * 5, 1, 30 + i, [mx, my, 0, ms, entrega(eu, i)], `minha${pr ? ' presa' : ''}${!minhaVez && !G.nada ? ' fora' : ''}${sub ? ' enviando' : ''}${mesa.guia?.alvo === c ? ' alvo' : ''}`);
    const dois = troco && c === '2' + v.trunfo; e.classList.toggle('trocavel', dois); e.dataset.a = dois ? 'troca' : 'jogar'; e.dataset.c = c; e.tabIndex = minhaVez ? 0 : -1; e.setAttribute('role', 'button'); e.setAttribute('aria-label', Baralhos.nome(c)); if (pr) e.dataset.trava = pr; else delete e.dataset.trava;
  });
  // mão da dupla, aberta no meio da mesa por uns segundos
  if (v.fase === 'espia' && mesa.par) mesa.par.forEach((c, i) => { const o = i - (mesa.par.length - 1) / 2, e = por('w' + c, c, G.cx + o * passo * .96, (G.deitado ? G.cy : G.cy - G.ch * .47 - 32) + Math.abs(o) * 4, o * 4, .9, 24 + i, [...G.lug[2], 180, .5, (v.rodada ? 850 : 1250) + i * 110], 'espiada'); delete e.dataset.a; e.tabIndex = -1; });
  // cartas reveladas: todas viradas para cima, cada uma no lugar do dono
  if (v.fase === 'revela') v.revela.maos.forEach((m, l) => { const q = rel(l), [x, y] = G.lug[q]; m.forEach((c, i) => {
    const o = i - (m.length - 1) / 2, e = q === 0 ? por('c' + c, c, x + o * passo, G.maoY, o * 4, 1, 30 + i, null)
      : q === 2 ? por('c' + c, c, x + o * G.cw * .66, y + G.ch * .42, o * 4, .66, 14 + i, [x, y, 180, .5]) : por('c' + c, c, x + (q === 1 ? -1 : 1) * G.cw * .12, y + o * G.ch * .36 + G.cw * 1.12, 0, .66, 14 + i, [x, y, q * 90, .5]);
    delete e.dataset.a; e.tabIndex = -1; }); });
  // descarte no meio
  const venc = v.mesa?.length > 1 ? Motor.vencendo(v) : null;
  (v.mesa || []).forEach((j, i) => { const q = rel(j.l), [dx, dy, r] = G.vaza[q]; const e = por('c' + j.c, j.c, G.cx + dx, G.cy + dy, r, G.tw / G.cw, 12 + i, [...G.lug[q], q === 2 ? 180 : q * 90, .5], venc === j ? 'vence' : '');
    if (i === v.mesa.length - 1 && G2.pouso !== v.mao + j.c) { G2.pouso = v.mao + j.c; pousar(e, G.cx + dx, G.cy + dy, j.c, v.trunfo); } delete e.dataset.a; e.removeAttribute('role'); e.removeAttribute('aria-label'); e.tabIndex = -1; });
  // quem saiu da mesa voa para quem levou
  const destino = v.ultima && G.lug[rel(v.ultima.l)];
  for (const [k, e] of vivos) if (!e._ok) { vivos.delete(k); if (k[0] === 'w') { e.style.transform = tf(...G.lug[2], 180, .4); e.style.opacity = 0; setTimeout(() => e.remove(), 380); } else if (k[0] === 'c' && destino && jogando) { e.style.transform = tf(destino[0], destino[1], 40, .25); e.style.opacity = 0; e.style.zIndex = 9; setTimeout(() => e.remove(), 380); } else e.remove(); }

  // painel de cima
  const t = v.trunfo, nos = eu % 2;
  G.placarAntes = G2.placar || [0, 0]; const linha = (d, nome) => `<span>${nome}</span><span class="tentos d${d === nos ? 0 : 1}" aria-label="${v.placar[d]} de 4">${[0, 1, 2, 3].map(i => `<i class="${i < v.placar[d] ? 'on' : ''}${i < v.placar[d] && i >= G.placarAntes[d] ? ' novo' : ''}"></i>`).join('')}</span>`;
  const hp = linha(nos, 'Nós') + linha(1 - nos, 'Eles'); if (G2.hp !== v.placar.join() + nos) { $('placar').innerHTML = hp; G2.hp = v.placar.join() + nos; G2.placar = [...v.placar]; }
  $('trf').hidden = !t || v.fase === 'virada'; if (t && $('trf')._t !== t) { $('trf')._t = t; $('trf').innerHTML = `${Baralhos.icone(t)}<span>Trunfo<br>${Baralhos.NOME[t]}</span>`; }
  // nomes
  const vezDe = v.fase === 'corte' ? v.cortador : v.vez;
  for (let l = 0; l < 4; l++) {
    const q = rel(l), p = $('p' + q), x = v.lugares[l], caiu = !mesa.solo && x.uid && x.uid !== mesa.uid && !mesa.jog[x.uid]?.on, vz = vezDe === l;
    p.style.left = G.placa[q][0] + 'px'; p.style.top = G.placa[q][1] + 'px'; const h = `<span>${esc(x.nome)}</span>${q ? `<small>${caiu ? 'caiu' : x.robo ? 'robô' : q === 2 ? 'sua dupla' : 'rival'}</small>` : ''}`;
    if (p._h !== h) p.innerHTML = p._h = h; if (vz && v.fim) { if (!p.querySelector('.tempo')) p.insertAdjacentHTML('beforeend', '<i class="tempo"></i>'); } else p.querySelector('.tempo')?.remove(); p.className = `placa d${q % 2}${vz ? ' vez' : ''}`; p.dataset.l = l; if (q) { p.dataset.a = 'reagir'; p.setAttribute('role', 'button'); p.setAttribute('aria-label', `Reagir a ${x.nome}`); }
  }
  $('nmonte').hidden = !comMonte; if (comMonte) { $('nmonte').textContent = v.nMonte; $('nmonte').style.left = mx - 3 + 'px'; $('nmonte').style.top = my - 14 + 'px'; }
  $('ultima').hidden = !v.ultima || !jogando; $('ultima').style.top = (G.deitado ? 64 : G.monte[1] - 32) + 'px'; $('ultima').innerHTML = `Última<small>${v.vazas ? `${v.vazas[nos]} × ${v.vazas[1 - nos]}` : ''}</small>`;
  $('dica').hidden = !(v.fase === 'troca' || v.fase === 'espia' || (minhaVez && !enviada)) || !!mesa.guia; $('dica').style.top = (G.deitado ? G.maoY - G.ch / 2 - 22 : G.maoY - G.ch / 2 - 28) + 'px'; tiquetaque();
  $('troca').hidden = !Motor.podeTrocar(v, eu, mao); $('troca').style.top = G.cy - 26 + 'px'; if (v.vira) $('troca').textContent = `Trocar o 2 ${pelaCarta(v.vira)}`;
  const mj = $('maiores'); const mt = mesa.maiores; mj.hidden = !mt;
  if (mt) {
    const h = `<b>${mt === 3 ? 'Vocês têm os três maiores cortes que ainda não saíram' : 'Vocês têm os dois maiores cortes que ainda não saíram'}</b><div><button class="b" data-a="revelar">Revelar</button><button class="b s" data-a="continuar">Continuar</button></div>`;
    const ch = mt + '.' + v.mao; if (mj._h !== ch) { mj.innerHTML = h; mj._h = ch; Som.toca('fimMao'); } mj.style.top = (G.deitado ? 62 : G.lug[2][1] + G.ch * .5) + 'px';
  }
  if (pergunta && pergunta.quando !== instante()) { clearTimeout(pergunta.t); pergunta = null; desenharResp(); }      // já jogou: a pergunta passou
  montarFalas(); montarParceiro(); pedidoDeFim(v, eu); $('aura').classList.toggle('on', minhaVez || (v.fase === 'corte' && v.cortador === eu));
  desenharCorte(v, eu); desenharResultado(v, nos);
}
const G2 = {};
// a carta cai na mesa: quanto mais forte, maior a pancada
function pousar(e, x, y, c, trunfo) {
  const tr = c[1] === trunfo, al = Motor.alto(c), f = tr && al ? 3 : al || (tr && c[0] === 'K') ? 2 : tr || Motor.pts(c) ? 1 : 0;
  if (Loja.efeitos) e.firstChild.animate([{ transform: 'scale(1)' }, { transform: `scale(${1.18 + f * .13})`, offset: .55, easing: 'cubic-bezier(.7,0,1,.5)' }, { transform: 'scale(.96)', offset: .86 }, { transform: 'scale(1)' }], { duration: 390 });
  setTimeout(() => { if (mesa && !$('jogo').hidden) { Efeitos.junto('pancada', x, y, { f }); if (f) Som.toca('pancada' + f); } }, 300);
}
// 7 de trunfo na mesa, ás ainda solto e rival por jogar: o coração dispara
function perigo() {
  const v = mesa && mesa.v; let p = false;
  if (v && v.fase === 'jogo' && v.mesa.length && !(mesa.solo && mesa.h.pausado)) { const s = v.mesa.find(j => j.c === '7' + v.trunfo); if (s && !v.saiu.includes('A' + v.trunfo)) for (let i = v.mesa.length; i < 4; i++) if ((v.lider + i) % 2 !== s.l % 2) p = true; }
  $('perigo').classList.toggle('on', p); if (p && Date.now() - (G2.bate || 0) > 900) { G2.bate = Date.now(); Som.toca('coracao'); Efeitos.vibra([25, 90, 25]); }
}
setInterval(perigo, 200);
// qual música combina com a tela: ambiente no início e na sala; no fim, vitória ou derrota até sair ou começar outra partida
function musicaDaVez() {
  if (document.hidden || !Loja.musica) return null; const v = mesa && mesa.v; if (v && Musica.tocando === 'lobby' && !G2.temas) { G2.temas = true; ['vitoria', 'derrota'].forEach((k, i) => setTimeout(() => Musica.preparar(k), 600 + i * 900)); }
  if (!v || v.fase === 'lobby') return 'lobby';
  return v.fase === 'fimPartida' && !$('resultado').hidden ? (v.campeao === meuLugar() % 2 ? 'vitoria' : 'derrota') : null;
}
setInterval(() => Musica.toca(musicaDaVez()), 250);
document.addEventListener('visibilitychange', () => { if (document.hidden) Musica.toca(null); });
// o que conta para o perfil; se liberou um baralho, avisa na hora e mostra de novo no resultado
function anotar(d) { if (mesa.guia) return; for (const k of Perfil.anota(d)) { (G2.ganhas ||= []).push(k); setTimeout(() => { Som.toca('moeda'); aviso(`Conquista: ${CONQUISTAS[k].nome}! Você ganhou o baralho ${Baralhos.E[k].nome}.`); }, 900); } }
// relógio da vez: barra no nome de quem joga e contagem para mim
function tiquetaque() {
  const v = mesa && mesa.v; if (!v || !v.fim || $('jogo').hidden || (mesa.solo && mesa.h.pausado)) return;
  const l = v.fase === 'corte' ? v.cortador : v.vez, falta = Math.max(0, Math.min(v.dura, v.fim - Relogio.agora())), s = Math.ceil(falta / 1000), eu = l === meuLugar();
  const b = $('p' + rel(l))?.querySelector('.tempo'); if (b) b.style.transform = `scaleX(${falta / v.dura})`;
  if (v.fase === 'troca' || v.fase === 'espia') { const h = `${v.fase === 'troca' ? (Motor.podeTrocar(v, meuLugar(), mesa.mao) ? 'Toque no 2 ou na virada' : 'Troca do 2') : 'Mão da dupla'} · <b>${s}</b>`; if ($('dica')._h !== h) $('dica').innerHTML = $('dica')._h = h; $('dica').classList.remove('pressa'); return; }
  if (!eu) return; const d = $('dica'), c = $('tcorte'); d.classList.toggle('pressa', s <= 5);
  const h = `${v.mesa?.length ? 'Sua vez' : 'Você abre'} · <b>${s}</b>`; if (d._h !== h) d.innerHTML = d._h = h; if (c) c.textContent = s;
  if (s <= 5 && G2.tique !== v.seq + '.' + s) { G2.tique = v.seq + '.' + s; if (s) Som.toca('tique'); }
}
setInterval(tiquetaque, 200);
let chCorte = '';
function desenharCorte(v, eu) {
  const c = $('corte'), meu = v.cortador === eu, ch = v.fase === 'corte' ? `c${v.mao}${meu}${Loja.cartas}${v.lugares[v.cortador].nome}` : v.fase === 'virada' ? `v${v.mao}${Loja.cartas}` : '';
  if (ch === chCorte) return; chCorte = ch; c.hidden = !ch; if (!ch) return;
  const extra = v.acumula ? `<p><b>Este ponto vale mais ${v.acumula}, pelo empate.</b></p>` : '';
  if (v.fase === 'corte') {
    c.innerHTML = meu ? `<div class="caixa"><h2>Você corta</h2><p>Toque no ponto do baralho onde quer cortar, ou bata copas. Tempo: <b id="tcorte">30</b></p>${extra}<div class="baralho" id="baralho" role="slider" tabindex="0" aria-label="Ponto do corte" aria-valuemin="1" aria-valuemax="39" aria-valuenow="20">${[...Array(20)].map((_, i) => `<div class="c" style="left:calc((100% - 68px)*${i / 19})">${Baralhos.doVerso(Loja.verso)}</div>`).join('')}</div><button class="b" data-a="copas">Bater copas ${Baralhos.icone('c').replace('class="np verm', 'style="fill:currentColor" class="np')}</button></div>`
      : `<div class="caixa"><h2>${esc(nomeDe(v.cortador))} vai cortar</h2><p>Ponto ${v.mao}. ${esc(nomeDe(v.carteador))} dá as cartas.</p>${extra}</div>`;
  } else c.innerHTML = `<div class="caixa vira">${v.bateu ? `<div style="font-size:92px;line-height:1">${Baralhos.icone('c')}</div><h2>Trunfo é copas</h2><p>${esc(nomeDe(v.cortador))} bateu copas.</p>`
      : `${carta(v.virou)}${v.inverteu ? `<div class="avesso" aria-hidden="true">${Baralhos.icone(v.virou[1])}<span class="letra" style="font-size:22px">vira</span>${Baralhos.icone(v.trunfo)}</div>` : ''}<h2>Trunfo é ${Baralhos.NOME[v.trunfo]}</h2>${v.inverteu ? `<p>Saiu ${Baralhos.nome(v.virou).toLowerCase()} no corte: a carta volta para o monte, embaralha de novo e o naipe vira ao avesso.</p>` : ''}`}</div>`;
}
let chRes = '';
function desenharResultado(v, nos) {
  const r = $('resultado'), fim = v.fase === 'fimPartida', ch = (v.fase === 'fimMao' || fim) && !Efeitos.ocupado() ? v.fase + v.seq + (mesa.chefe ? 1 : 0) : '';
  if (ch === chRes) return; chRes = ch; r.hidden = !ch; if (!ch) return;
  const d = fim ? v.campeao : v.resumo.d, ganhou = d === nos, cheia = v.pontos && v.pontos[0] + v.pontos[1] === 120;
  r.innerHTML = `<div class="caixa res"><h2>${d < 0 ? 'Empatou!' : fim ? (ganhou ? 'Vocês ganharam!' : 'Eles ganharam') : ganhou ? 'O ponto foi nosso!' : 'O ponto foi deles'}</h2>
    ${fim ? `<p><b>${v.placar[nos]} a ${v.placar[1 - nos]}</b>${v.gato ? ', cara de gato' : ''}</p>` : ''}
    ${cheia ? `<div class="pts"><div class="d0"><b>${v.pontos[nos]}</b>Nós</div><div class="d1"><b>${v.pontos[1 - nos]}</b>Eles</div></div>` : ''}
    ${fim && v.acordo ? `<p>${esc(nomeDe(v.acordo.l))} pediu para terminar agora.${v.acordo.por === 'pontos' ? ` No desempate, pontos das cartas na partida toda: ${v.acordo.soma[nos]} a ${v.acordo.soma[1 - nos]}.` : v.acordo.por === 'pedido' ? ' Empate em tudo: perde a dupla de quem pediu.' : ''}</p>` : v.extras.length ? `<ul class="ganhos">${v.extras.map(e => `<li class="d${e.d === nos ? 0 : 1}"><span>${e.motivo}</span><b>+${e.n} ${e.d === nos ? 'nós' : 'eles'}</b></li>`).join('')}</ul>` : '<p>60 a 60: o próximo ponto vale mais 1.</p>'}
    ${fim && v.op.aposta && Conta.ligada ? `<p class="aposta">${!Conta.apostou(mesa) ? 'Você não pagou a entrada desta partida.' : ganhou ? `${MOEDA}<b>+${ganho(Conta.d.jogo, v.placar[1 - v.campeao])}</b> moedas para você` : `A entrada de ${entradaDe(v)} moedas ficou na mesa.`}</p>` : ''}
    ${fim && !v.op.aposta && ganhou && Conta.ligada && Loja.d.normal?.id === v.partida ? `<p class="aposta">${Loja.d.normal.n < 0 ? 'Sem internet: esta vitória não rendeu moedas.' : Loja.d.normal.n ? `${MOEDA}<b>+${MOEDAS.normal}</b> moedas (${Loja.d.normal.n} de ${MOEDAS.normais} hoje)` : 'Você já ganhou as moedas de hoje no modo normal.'}</p>` : ''}
    ${fim ? (G2.ganhas || []).map(k => `<div class="ganhou"><span data-m="${k}"></span><div><b>${CONQUISTAS[k].nome}</b><small>Você ganhou o baralho ${Baralhos.E[k].nome}</small><button class="b s" data-a="usarconq" data-k="${k}"${Loja.estilo === k ? ' disabled>Em uso' : '>Usar'}</button></div></div>`).join('') : ''}
    ${fim && querem(v).length ? `<p><b>${querem(v).map(esc).join(' e ')}</b> ${querem(v).length > 1 ? 'pediram' : 'pediu'} revanche.</p>` : ''}
    ${fim && v.est ? '<button class="b s" data-a="resumo">Resumo da partida</button>' : ''}${fim && Conta.ligada ? `<div>${botaoMissoes('lk')}</div>` : ''}
    ${fim ? (mesa.chefe ? '<button class="b" data-a="revanche">Revanche, trocando as duplas</button><button class="b s" data-a="comecar">Jogar de novo' + (v.op.aposta ? ` (entrada ${entradaDe(v)})` : '') + '</button><button class="b s" data-a="lobby">Voltar para o lobby</button>' : '<button class="b" data-a="revanche"' + ((v.quer || []).includes(meuLugar()) ? ' disabled' : '') + '>Pedir revanche, trocando as duplas</button><p class="nota">Quem conduz a mesa começa a próxima.</p><button class="b s" data-a="sairja">Sair da mesa</button>') : mesa.chefe ? `<button class="b" data-a="seguir">Próximo ponto</button>${mesa.solo ? '' : '<p class="nota">Ou espere: ele começa sozinho já já.</p>'}` : '<p class="nota">O próximo ponto começa já já.</p>'}</div>`;
}
function tocarEfeitos(v) {
  if (!v.fx || v.fx.id === fxVisto) return; const pular = fxVisto === -1; fxVisto = v.fx.id; if (pular) return;
  const nos = meuLugar() % 2, u = v.extras?.[v.extras.length - 1];
  for (const f of v.fx.l) {
    const quem = f.l != null ? nomeDe(f.l) : '', dd = f.l != null ? f.l % 2 : f.d, t = { quem, np: f.c?.[1], carta: f.c ? (f.c[0] === 'A' ? 'ás' : f.c[0]) : '' };
    if (/^rele|^rodou/.test(f.k)) { const e = v.extras.filter(x => /Rel|Rod/.test(x.motivo)).pop(); t.sub = `${quem}: +${e ? e.n : 1} para ${dd === nos ? 'nós' : 'eles'}`; t.np = v.trunfo; }
    if (f.k === 'revelou') t.sub = `${quem} revelou: ${v.revela ? v.revela.valor : ''} pontos para ${dd === nos ? 'nós' : 'eles'}`;
    if (f.k === 'encarteSete') t.sub = `${quem}: ${(v.mesa || []).reduce((s, j) => s + Motor.pts(j.c), 0)} pontos na mesa`;
    if (f.k === 'capote') t.sub = dd === nos ? 'Eles não passaram de 30' : 'Não passamos de 30';
    if (f.k === 'gato') t.sub = dd === nos ? '4 a 0 para nós' : '4 a 0 para eles';
    if (f.k === 'tempo') { Som.toca('tempo'); aviso(f.l === meuLugar() ? 'Seu tempo acabou: caiu uma carta aleatória.' : `Acabou o tempo de ${quem}.`); continue; }
    if (f.k === 'troca') { Som.toca('recolhe'); aviso(`${quem} trocou o 2 ${pelaCarta(f.c || v.trocou.c)}.`); continue; }
    if (/^rele/.test(f.k) && f.l === meuLugar()) anotar({ rele: 1, fundo: /Fundo/.test(f.k) ? 1 : 0, copas: /FundoCopas/.test(f.k) ? 1 : 0 });
    if (f.l === meuLugar() && /^cortar|^encart/.test(f.k)) { const c = /^cortar/.test(f.k); Missoes.conta({ corta: c, encarta: !c, alta: /^encarte/.test(f.k), cortabisca: c ? (v.mesa || []).filter(j => j.l % 2 !== nos && Motor.alto(j.c)).length : 0 }); }
    if ((f.k === 'fimMao' || f.k === 'capote') && dd === nos) Missoes.conta({ mao: 1, capote: f.k === 'capote', p80: v.pontos && v.pontos[nos] >= 80 });
    if (f.k === 'rodou' && f.l === meuLugar()) anotar({ rodou: 1 }); if (f.k === 'capote' && dd === nos) anotar({ capote: 1 });
    if (/^campeao$|^gato$|Gato$/.test(f.k)) { t.ganhou = v.campeao === nos; 
      const g = t.ganhou ? 1 : 0, x = v.lugares[(meuLugar() + 2) % 4]; anotar({ j: 1, v: g, seq: g, ini: g, melhor: g, gato: g && v.gato ? 1 : 0, par: { [x.robo ? 'robo_' + x.nome : x.uid]: { n: x.nome.slice(0, 14) + (x.robo ? ' (robô)' : ''), j: 1, v: g } } });
      if (!v.acordo) Missoes.conta({ j: 1, v: g, folga: g && v.placar[1 - nos] <= 1, par: g && !x.robo }); }
    if (f.k === 'cartas') { G2.emb = [-1, 0]; if (Math.max(...v.placar) === 3) Efeitos.toca('decisivo', { sub: v.placar[0] === v.placar[1] ? '3 a 3' : v.placar[nos] === 3 ? 'Falta 1 para nós' : 'Falta 1 para eles' }); }
    if (f.k === 'recolhe') {
      const ganho = v.ultima.cartas.reduce((s, j) => s + Motor.pts(j.c), 0), q = rel(f.l), cl = dd === nos ? 'd0' : 'd1'; Missoes.conta({ vaza: f.l === meuLugar(), gorda: dd === nos && ganho >= 20 });
      if (ganho >= 10) setTimeout(() => { if (!G.lug || !mesa) return; const [x, y] = G.lug[q]; Efeitos.flutua(x, q ? y + 20 : y - G.ch * .7, '+' + ganho, cl); Som.toca('moeda'); }, 330);
      const e = G2.emb || (G2.emb = [-1, 0]); if (e[0] === dd) e[1]++; else G2.emb = [dd, 1];
      if ([4, 6, 8].includes(G2.emb[1]) && !mesa.guia) Efeitos.toca('embalo', { n: G2.emb[1], sub: dd === nos ? 'Rodadas nossas' : 'Rodadas deles' });
    }
    if (f.k === 'inicio') { G2.ganhas = []; if (v.rev === v.partida) aviso(`Duplas trocadas: agora você joga com ${nomeDe((meuLugar() + 2) % 4)}.`); }
    if (f.k === 'inicio') { Som.toca(f.k === 'inicio' ? 'embaralha' : 'cartas'); continue; }
    if (['fimMao', 'recolhe', 'carta', 'cartas'].includes(f.k)) Som.toca(f.k); else { if (/^cortar|^encart|^rele/.test(f.k)) Efeitos.toca('espera'); Efeitos.toca(f.k, t); }
  }
}
function atualizar() {
  if (!mesa) return; if (!mesa.v) return; Conta.acompanhar(mesa); mesa.conferirMoedas?.();
  $('semRede').hidden = mesa.solo || mesa.ligado !== false;
  const v = mesa.v, sentado = v.lugares.some(x => x && x.uid === mesa.uid);
  if (v.fase === 'lobby' || !sentado) { limparCartas(); calar(); fxVisto = v.fase === 'lobby' ? 0 : -1; desenharLobby(); return; }
  tocarEfeitos(v); desenharJogo();
  const cv = v.fase + v.seq; if (cv !== vezVista) { vezVista = cv; if ((v.fase === 'jogo' && v.vez === meuLugar()) || (v.fase === 'corte' && v.cortador === meuLugar())) Som.toca('vez'); }
}
Efeitos.aoAcabar = () => { if (mesa && mesa.v && mesa.v.fase !== 'lobby') atualizar(); };
Efeitos.centro = () => (mesa && mesa.v && mesa.v.fase !== 'lobby' ? [G.cx, G.cy] : [innerWidth / 2, innerHeight / 2]);

// ----- gestos: a faca de quem pede corte e a mão de quem pede para encher -----
const Gestos = (() => {
  const T = '#1a1c2b', DEDOS = [[14, 50, 19, 62, -13], [34, 24, 20, 82, -4], [56, 14, 21, 92, 2], [79, 26, 20, 80, 8]];
  function mao(palma, cor) {
    const f = `<g>${DEDOS.map(([x, y, w, h, r]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" transform="rotate(${r} ${x + w / 2} ${y + h})"/>`).join('')}<rect x="17" y="80" width="82" height="70" rx="26"/><rect x="87" y="80" width="22" height="64" rx="11" transform="rotate(36 98 140)"/><rect x="33" y="120" width="52" height="70" rx="8"/></g>`;
    const giz = `fill="none" stroke="#8a5230" stroke-width="3" stroke-linecap="round"`;
    const det = palma ? `<path d="M30 100Q52 90 66 112M26 116Q50 104 72 134M84 92Q58 104 62 144" ${giz}/>${DEDOS.map(([x, y, w, h, r]) => `<path d="M${x + 4} ${y + h * .36}h${w - 8}M${x + 4} ${y + h * .62}h${w - 8}" ${giz} stroke-width="2.2" transform="rotate(${r} ${x + w / 2} ${y + h})"/>`).join('')}`
      : DEDOS.map(([x, y, w, h, r]) => `<g transform="rotate(${r} ${x + w / 2} ${y + h})"><rect x="${x + 4.5}" y="${y + 4}" width="${w - 9}" height="14" rx="5" fill="#ffe3d0"/><path d="M${x + 5} ${y + h * .5}q${w / 2 - 5} -4 ${w - 10} 0" ${giz} stroke-width="2.4"/></g>`).join('');
    const g = `<g fill="${T}" stroke="${T}" stroke-width="9" stroke-linejoin="round">${f}</g><g fill="${palma ? '#e9b48c' : '#c98a5e'}">${f}</g>${det}<path d="M24 172H94V240H24Z" fill="${cor}" stroke="${T}" stroke-width="5"/><path d="M24 184H94" stroke="${T}" stroke-width="3" opacity=".4"/>`;
    return `<g${palma ? '' : ' transform="translate(118 0) scale(-1 1)"'}>${g}</g>`;
  }
  const svg = (vb, w, h, dentro) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', vb); e.style.width = w + 'px'; e.style.height = h + 'px'; e.innerHTML = dentro; return e; };
  // faca por baixo das cartas de quem pediu, cortando o ar de um lado ao outro e voltando
  function faca(q) {
    const eu = !q, w = G.cw * (eu ? 1.75 : 1.15), h = w * .27, [x, y] = G.lug[q], ang = [0, -90, 180, 90][q];
    const cx = x, cy = eu ? y + G.ch * .4 : q === 2 ? y + G.ch * .5 : y + G.cw * .6, alc = eu ? G.cw * 1.75 : G.ch * .72;
    const e = svg('0 0 220 60', w, h, `<path d="M6 40Q70 4 142 14V44Q70 52 6 40Z" fill="#dfe7ef" stroke="${T}" stroke-width="5" stroke-linejoin="round"/><path d="M18 39Q78 45 140 38" fill="none" stroke="#fff" stroke-width="4"/><rect x="140" y="9" width="10" height="40" rx="3" fill="#e2b45c" stroke="${T}" stroke-width="4"/><path d="M150 16H204Q214 16 214 28T204 42H150Z" fill="#7a4524" stroke="${T}" stroke-width="5"/><circle cx="168" cy="29" r="3.500" fill="#e2b45c"/><circle cx="194" cy="29" r="3.500" fill="#e2b45c"/>`);
    $('sob').append(e); Som.toca('faca');
    const rad = ang * Math.PI / 180, em = (d, lado, gira) => { const px = cx + Math.cos(rad) * d - Math.sin(rad) * lado, py = cy + Math.sin(rad) * d + Math.cos(rad) * lado; return `translate(${px - w / 2}px,${py - h / 2}px) rotate(${ang + gira}deg)`; };
    e.animate([{ transform: em(alc * 1.5, 0, 16), opacity: 0 }, { transform: em(alc * 1.2, 0, 14), opacity: 1, offset: .12, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: em(-alc * 1.2, 6, -12), opacity: 1, offset: .42 }, { transform: em(-alc * 1.2, 0, -14), opacity: 1, offset: .5, easing: 'cubic-bezier(.5,0,.2,1)' }, { transform: em(alc * 1.2, 8, 10), opacity: 1, offset: .84 }, { transform: em(alc * 1.6, 0, 16), opacity: 0 }], { duration: 950, fill: 'both' }).onfinish = () => e.remove();
    [160, 520].forEach((ms, i) => setTimeout(() => Efeitos.solta({ tipo: 'risco', x: cx, y: cy, r: rad + (i ? 0 : Math.PI), raio: alc * 1.15, l: eu ? 24 : 14, cor: '#ffffffb0', vida: .34 }), ms));
  }
  // onde a mão bate: um pouco à frente de quem falou
  function lugar(q) { const [x, y] = G.lug[q], k = q ? .52 : .3; return [x + (G.cx - x) * k + (q ? 0 : G.cw * .9), y + (G.cy - y) * (q ? k : .62), [0, -90, 180, 90][q]]; }
  function bate(q, virada) {
    const [x, y, ang] = lugar(q), w = G.cw * (virada ? 1.05 : 1.3), h = w * 200 / 120, cor = `var(--${q % 2 ? 'rosa' : 'azul'})`, e = svg('0 0 120 200', w, h, mao(false, cor));
    $('gestos').append(e); Som.toca(virada ? 'tapinha' : 'tapa'); const rad = ang * Math.PI / 180;
    const em = (s, sx = 1, longe = 0, g = 0) => `translate(${x - w / 2 - Math.sin(rad) * -longe * -1}px,${y - h / 2 + Math.cos(rad) * longe}px) rotate(${ang + g}deg) scale(${s * sx},${s})`;
    const sombra = { filter: 'drop-shadow(0 26px 14px #0007)' }, chao = { filter: 'drop-shadow(0 3px 2px #0009)' };
    if (!virada) {
      e.animate([{ transform: em(1.5, 1, h * .8, -8), opacity: 0, ...sombra }, { transform: em(1.45, 1, h * .1, -6), opacity: 1, ...sombra, offset: .14, easing: 'cubic-bezier(.8,0,1,.6)' }, { transform: em(1), ...chao, offset: .21 }, { transform: em(1.02), ...chao, offset: .72, opacity: 1 }, { transform: em(1.3, 1, h * .8), opacity: 0, ...sombra }], { duration: 1050, fill: 'both' }).onfinish = () => e.remove();
      setTimeout(() => { Efeitos.onda(x, y, 170, '#ffffffcc', 0, 14); Efeitos.onda(x, y, 110, '#ffd24a', .05, 8); for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28; Efeitos.solta({ tipo: 'faisca', x, y, vx: Math.cos(a) * 330, vy: Math.sin(a) * 330, atrito: .94, s: 3, vida: .45, cor: '#fff' }); } }, 215); Efeitos.tremer(15, 520, .215);
    } else {
      e.animate([{ transform: em(1.3, 1, h * .7), opacity: 0, ...sombra }, { transform: em(1.18), opacity: 1, ...sombra, offset: .09 }, { transform: em(1), ...chao, offset: .15 }, { transform: em(1), ...chao, offset: .28 }, { transform: em(1.18), ...sombra, offset: .38 }, { transform: em(1.2, .04), ...sombra, offset: .45 }, { transform: em(1.18), ...sombra, offset: .52 }, { transform: em(1), ...chao, offset: .6 }, { transform: em(1), ...chao, opacity: 1, offset: .82 }, { transform: em(1.2, 1, h * .7), opacity: 0, ...sombra }], { duration: 1450, fill: 'both' }).onfinish = () => e.remove();
      setTimeout(() => { e.innerHTML = mao(true, cor); }, 652); [215, 870].forEach((ms, i) => { setTimeout(() => Efeitos.onda(x, y, 80, i ? '#ffd24a' : '#fff', 0, 6), ms); Efeitos.tremer(3, 180, ms / 1000); });
    }
  }
  return { fala(k, q) { if (!Loja.efeitos) return Som.toca(k === 'c1' || k === 'corta' ? 'faca' : k === 'c2' || k === 'enche' ? 'tapa' : k === 'c3' ? 'tapinha' : ''); if (k === 'c1' || k === 'corta') faca(q); else if (k === 'c2' || k === 'enche') bate(q); else if (k === 'c3') bate(q, true); }, faca, bate };
})();
// ----- emotes -----
let pergunta = null, ultFala = 0; const tmBalao = [];
// na minha vez eu pergunto; na vez da dupla eu peço
const conjunto = () => mesa.v.fase !== 'jogo' || mesa.v.rodada === 9 ? '' : mesa.v.vez === meuLugar() ? 'q' : mesa.v.vez === (meuLugar() + 2) % 4 ? 'c' : '';
function menuFalas(ab) {
  const d = $('falas'); if (d.hidden === !ab) return; $('emo').setAttribute('aria-expanded', ab); d.hidden = !ab; mesa && mesa.pausar(ab); if (ab) abrirParceiro(false); if (ab) { d.dataset.cj = '?'; montarFalas(); }
}
function montarFalas() {
  const d = $('falas'), cj = conjunto(), t = mesa.v.trunfo, tenho = { as: mesa.mao.includes('A' + t), sete: mesa.mao.includes('7' + t) }, ch = cj + +tenho.as + +tenho.sete; if (d.hidden || d.dataset.cj === ch) return; d.dataset.cj = ch;
  const bt = (ks, off) => ks.map(k => `<button data-a="falar" data-k="${k}"${off ? ' disabled' : ''}${FALAS[k].t.length > 22 ? ' class="larga"' : ''}>${FALAS[k].e ? FALAS[k].e + ' ' : ''}${FALAS[k].t}</button>`).join('');
  d.innerHTML = `<h3>Para a dupla</h3><div class="q4">${bt(['as'], !tenho.as)}${bt(['sete'], !tenho.sete)}${bt(['sim', 'nao'])}</div><h3>Animar</h3><div>${bt(['b1', 'b2', 'b3', 'b4', 'b5'])}</div><h3>Provocar</h3><div>${bt(['p1', 'p3', 'p4', 'p7'])}</div><p class="nota" style="margin-top:10px">Toque no nome de alguém na mesa para jogar um tomate, um chinelo ou uma flor, ou bater palma.</p>`;
}
// ----- parceiro: um painel que se estica para cima, com as opções de marcar -----
const parc = { aberto: false, marcas: 0, cj: 'c' };
function abrirParceiro(ab) { parc.aberto = ab; parc.marcas = 0; if (ab) menuFalas(false); if (mesa && mesa.v) montarParceiro(); }
const parceiroRobo = () => { const x = mesa.v.lugares[(meuLugar() + 2) % 4]; return !!x && (!!x.robo || (!mesa.solo && !mesa.jog[x.uid]?.on)); };
function montarParceiro() {
  const cj = conjunto(), qual = cj === 'q' ? 'q' : 'c', d = $('parc'); if (qual !== parc.cj) { parc.cj = qual; parc.marcas = 0; }
  const some = !['jogo', 'fimVaza', 'troca', 'espia'].includes(mesa.v.fase); if (some) { parc.aberto = false; parc.marcas = 0; }
  const boto = cj === 'c' && parceiroRobo() && !mesa.guia; const ch = [some, cj, boto, parc.aberto, parc.marcas].join(); if (d._ch === ch) return; d._ch = ch; d.hidden = some;
  d.classList.toggle('aberto', parc.aberto); d.classList.toggle('chama', !!cj); $('vai').hidden = some || !boto; $('eai').hidden = cj !== 'q';
  $('parcOp').innerHTML = OPCOES_FALA.map(([, c, q], i) => { const t = qual === 'q' ? q + '?' : c; return `<button data-a="marca" data-n="${1 << i}" aria-pressed="${!!(parc.marcas >> i & 1)}"${parc.aberto ? '' : ' tabindex="-1"'}>${t[0].toUpperCase() + t.slice(1)}</button>`; }).join('');
  const b = $('parcBt'); b.textContent = parc.aberto ? 'Mandar' : 'Parceiro'; b.setAttribute('aria-expanded', parc.aberto); b.classList.toggle('pronto', parc.aberto && !!parc.marcas && !!cj);
}
// ----- terminar o jogo agora -----
const seAcabar = (v, eu, l) => { const n = eu % 2, [a, b] = [v.placar[n], v.placar[1 - n]], meu = l % 2 === n;
  return a !== b ? `Está ${a} a ${b}: ${a > b ? 'sua dupla ganha' : 'a outra dupla ganha'}.` : `Está empatado em ${a} a ${b}: ganha a dupla que somou mais pontos nas cartas na partida toda. Se empatar nisso também, ${meu ? 'sua dupla perde, porque o pedido é seu' : 'sua dupla ganha, porque o pedido é deles'}.`; };
function pedidoDeFim(v, eu) {
  const d = $('pedido'), p = v.pedido, meu = p && !p.ok.includes(eu), ch = meu ? p.id : ''; if (d._ch !== ch) { d._ch = ch; d.hidden = !ch;
    if (ch) { d.innerHTML = `<div class="caixa"><h2>${esc(nomeDe(p.l))} quer terminar o jogo agora</h2><p style="margin:12px 0 16px">${seAcabar(v, eu, p.l)}${v.op.aposta && Conta.ligada ? ' Quem ganhar recebe o prêmio.' : ''}</p><div class="pilha"><button class="b" data-a="acabarSim">Terminar agora</button><button class="b s" data-a="acabarNao">Continuar jogando</button></div></div>`; Som.toca('sim'); } }
  if (v.recusa && G2.rec !== v.recusa.id) { const antes = G2.rec; G2.rec = v.recusa.id; if (antes !== undefined) aviso(v.recusa.por === 'tempo' ? 'Nem todos responderam: o jogo continua.' : `${v.recusa.l === eu ? 'Você' : nomeDe(v.recusa.l)} preferiu continuar jogando.`); } else if (!v.recusa) G2.rec = '';
}
function falou(l, k, coch) {
  if (!mesa || !mesa.v || mesa.v.fase === 'lobby' || !G.placa) return; if (Reacoes.ehReacao(k)) return Reacoes.mostra(l, k); const f = FALAS[k], q = rel(l), b = $('b' + q), [x, y] = G.placa[q];
  b.textContent = coch ? `cochicho: ${f.t.toLowerCase()}` : (f.e ? f.e + ' ' : '') + f.t; b.classList.toggle('p', /^p\d/.test(k)); b.classList.toggle('coch', !!coch); b.hidden = true; b.getBoundingClientRect(); b.hidden = false;
  Object.assign(b.style, { left: q === 1 ? 'auto' : (q === 3 ? 10 : x) + 'px', right: q === 1 ? '10px' : 'auto', top: y + (q === 2 ? 28 : q ? -30 : -24) + 'px' });
  clearTimeout(tmBalao[q]); tmBalao[q] = setTimeout(() => b.hidden = true, 3200); $('falado').textContent = `${nomeDe(l)}: ${f.t}`;
  Som.toca(coch ? 'cochicho' : /^p\d/.test(k) ? 'provoca' : k === 'sim' || k[0] === 'b' && k.length === 2 ? 'sim' : ['nao', 'nada'].includes(k) ? 'nao2' : 'fala');
  Gestos.fala(k, q);
  if (q === 2 && f.r) { clearTimeout(pergunta?.t); pergunta = { ops: f.r, quando: instante(), t: setTimeout(() => { pergunta = null; desenharResp(); }, 12000) }; } else if (!q && !f.r && !/^p\d/.test(k)) pergunta = null;
  desenharResp();
}
const instante = () => { const v = mesa.v; return [v.mao, v.rodada, (v.mesa || []).length].join(); };
function desenharResp() {
  const r = $('resp'); r.hidden = !pergunta; if (!pergunta) return; r.style.top = G.maoY - G.ch / 2 - 48 + 'px';
  r.innerHTML = pergunta.ops.map(k => `<button class="b" data-a="falar" data-k="${k}">${FALAS[k].t}</button>`).join('');
}
function calar() { Reacoes.menu(); abrirParceiro(false); $('parc').hidden = true; $('parc')._ch = ''; $('vai').hidden = true; $('pedido').hidden = true; $('pedido')._ch = ''; if (pergunta) clearTimeout(pergunta.t); pergunta = null; $('resp').hidden = true; menuFalas(false); for (let i = 0; i < 4; i++) $('b' + i).hidden = true; $('aura').classList.remove('on'); $('perigo').classList.remove('on'); $('gestos').replaceChildren(); }

// ----- cliques -----
// ----- tela cheia: no celular em pé, no computador deitado -----
const cheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement), txTela = () => cheia() ? 'Tela normal' : 'Tela cheia';
// ----- app instalado: abre pela tela inicial e joga sem internet contra robôs -----
// o app abre em "fullscreen"; no navegador, esse modo só aparece quando a própria página pediu tela cheia. Reconhecido uma vez, vale até fechar
const modoApp = () => navigator.standalone === true || matchMedia('(display-mode:standalone),(display-mode:minimal-ui)').matches || (matchMedia('(display-mode:fullscreen)').matches && !cheia() && !pediuTela);
let pediuTela = false; const guardaApp = v => { try { return v ? sessionStorage.biscaApp = '1' : sessionStorage.biscaApp; } catch {} };
const marcaApp = () => { if (!guardaApp() && !modoApp() && !new URLSearchParams(location.search).has('app')) return; guardaApp(1); document.documentElement.classList.add('noapp'); };
let instalar = null; const semNet = () => navigator.onLine === false;
marcaApp(); document.addEventListener('visibilitychange', () => { if (!document.hidden) marcaApp(); });
addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); instalar = ev; });
addEventListener('appinstalled', () => { instalar = null; aviso('App instalado. Procure o ícone da Bisca na tela inicial.'); });
if ('serviceWorker' in navigator && (location.protocol === 'https:' || (window.BISCA_OPCOES || {}).sw)) navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e.message));
async function telaCheia() {
  const d = document, r = d.documentElement;
  if (cheia()) return (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  const pedir = r.requestFullscreen || r.webkitRequestFullscreen;
  pediuTela = true; if (!pedir) return aviso(/iPhone|iPod/.test(navigator.userAgent) ? 'No iPhone: Compartilhar, depois Adicionar à Tela de Início. Aberto por lá, o jogo fica em tela cheia.' : 'Este navegador não deixa usar a tela cheia.');
  try { await pedir.call(r, { navigationUI: 'hide' }); } catch { return aviso('Não deu para abrir em tela cheia aqui.'); }
  try { await screen.orientation.lock(matchMedia('(pointer:coarse)').matches ? 'portrait' : 'landscape'); } catch {}
}
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => document.querySelectorAll('.bTela').forEach(b => b.textContent = txTela()));
const desenharCapa = () => { $('capa').innerHTML = ['Kp', '7c', 'Ac', 'Qe'].map(c => carta(c)).join('') + '<h1>Bisca</h1>'; };
// item que ainda não é seu abre a compra, e fechar volta para onde você estava
const naoTem = b => { const id = b.dataset.item; if (!id || Conta.tem(id)) return false; naLoja = id; abrir(conquistaDe(id) ? 'conquista' : 'comprar', janela && janela !== 'comprar' ? janela : ''); return true; };
const querem = v => (v.quer || []).filter(l => v.lugares[l] && !v.lugares[l].robo).map(nomeDe);
// abriu pelo link do convite: com a conta e o nome prontos, entra direto na mesa (uma vez só)
let doLink = !!new URLSearchParams(location.search).get('mesa');
function entrarPeloLink() { if (!doLink || mesa || !Conta.ligada || !Conta.d || !Conta.user || !Loja.nome || !$('codigo') || semNet()) return; doLink = false; const c = (new URLSearchParams(location.search).get('mesa') || '').toUpperCase().slice(0, 4); if (c.length === 4) online(m => m.entrar(c)); }
Conta.aoMudar = () => {
  setTimeout(entrarPeloLink); setTimeout(amigoPeloLink);
  aparencia(); marcarPosse(); if (janela === 'comprar' && !$('janela').querySelector('button:disabled[data-a=pagar]')) abrir('comprar', $('janela').dataset.de);
  if (mesa) { if (mesa.v) { atualizar(); mesa.conferirMoedas?.(); } }
  else { const n = $('nome'), c = $('codigo'); if (n && n.value.trim()) Loja.guardar('nome', n.value.trim().slice(0, 14)); const cv = c && c.value, foco = document.activeElement?.id; if ($('entrada').querySelector('button:disabled') && foco === 'codigo') return; desenharInicio(); if (c && $('codigo')) $('codigo').value = cv; if (foco && ['nome', 'codigo'].includes(foco)) $(foco)?.focus(); }
};
// ----- amigos -----
const situacao = { on: 'com o jogo aberto', jogando: 'jogando agora', fora: 'fora do jogo', espera: 'ainda não aceitou' };
let tmAm = 0; function amigosMudou() { clearTimeout(tmAm); tmAm = setTimeout(() => { if (janela === 'amigos') { const s = $('janela').querySelector('.caixa').scrollTop; $('janela').querySelector('.caixa').innerHTML = JANELAS.amigos(); $('janela').querySelector('.caixa').scrollTop = s; } const b = $('btAmigos'); if (b) b.innerHTML = txAmigos(); mostrarChamado(); }, 60); }
const txAmigos = () => { const n = Amigos.novos().length, o = Amigos.online; return `Amigos${n ? ` <b class="bola">${n}</b>` : o ? ` <b class="bola on">${o}</b>` : ''}`; };
function mostrarChamado() {
  const d = $('chamado'), livre = !mesa || (mesa.v && mesa.v.fase === 'lobby' && mesa.solo), c = livre && Amigos.liga ? Amigos.chama()[0] : null, ch = c ? c[0] + c[1].em : ''; if (d._ch === ch) return; d._ch = ch; d.hidden = !ch; if (!c) return;
  d.innerHTML = `<p><b>${esc(c[1].nome)}</b> chamou você para jogar.</p><div class="meia"><button class="b s" data-a="depois" data-u="${esc(c[0])}">Agora não</button><button class="b" data-a="aceitarmesa" data-u="${esc(c[0])}">Entrar na mesa</button></div>`;
}
setInterval(() => { Amigos.contar(); if (!$('chamado').hidden || Amigos.chama().length) mostrarChamado(); }, 1500);
document.addEventListener('visibilitychange', () => Amigos.contar());
// abriu pelo link de amigo: manda o pedido assim que a conta estiver pronta
let amigoLink = new URLSearchParams(location.search).get('amigo');
function amigoPeloLink() { if (!amigoLink || !Amigos.liga || Amigos.de !== Amigos.eu) return; const u = amigoLink; amigoLink = null; history.replaceState(null, '', location.pathname); if (/^[\w-]{3,60}$/.test(u)) Amigos.pedir(u); }
const ACOES = {
  reagir(b) { if (['corte', 'virada', 'fimPartida', 'fimMao'].includes(mesa.v.fase)) return; Reacoes.menu(+b.dataset.l); },
  jogarem(b) { const k = 'z' + b.dataset.k + Reacoes.alvo; Reacoes.menu(); if (Date.now() - ultFala < 1200) return aviso('Calma, uma de cada vez.'); ultFala = Date.now(); mesa.falar(k); },
  amigos: () => { if (semNet()) return aviso('Sem internet. A lista de amigos precisa dela.'); Amigos.acompanhar(); abrir('amigos'); },
  async amigolink() { const u = location.origin + location.pathname + '?amigo=' + Amigos.eu, t = 'Me adiciona na Bisca'; try { if (navigator.share) { await compartilhar({ title: 'Bisca', text: t, url: u }); return; } } catch (e) { if (e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(`${t}: ${u}`); aviso('Link copiado. É só colar na conversa.'); } catch { aviso('Não deu para copiar o link aqui.'); } },
  addamigo(b) { b.disabled = true; Amigos.pedir(b.dataset.u, b.dataset.nome); }, aceitaramigo(b) { b.disabled = true; Amigos.aceitar(b.dataset.u); }, recusaramigo(b) { b.disabled = true; Amigos.recusar(b.dataset.u); },
  tiraramigo(b) { if (!b._c) { b._c = 1; b.textContent = 'Tirar mesmo?'; return; } Amigos.tirar(b.dataset.u); },
  async chamar(b) { b.disabled = true; b.textContent = 'Chamando'; const ok = await Amigos.chamar(b.dataset.u); if (b.isConnected) { b.textContent = ok ? 'Chamado' : 'Chamar'; b.disabled = ok; } },
  depois(b) { $('chamado').hidden = true; Amigos.largarChamado(b.dataset.u); },
  aceitarmesa(b) { const c = Amigos.chamados[b.dataset.u]; $('chamado').hidden = true; if (!c) return; Amigos.largarChamado(b.dataset.u); if (mesa) sairDaMesa(); janela = null; $('janela').hidden = true; if (!Loja.nome) Loja.guardar('nome', Amigos.nome()); if (!$('nome')) desenharInicio(); online(m => m.entrar(c.mesa)); },
  tela: telaCheia, revelar: () => mesa.enviar({ t: 'maiores', r: 'revelar' }), continuar: () => mesa.enviar({ t: 'maiores', r: 'continuar' }),
  emotes: () => menuFalas($('falas').hidden),
  // abre as opções do parceiro; aberto, manda o que estiver marcado e recolhe
  parceiro() { const n = parc.marcas, cj = conjunto(); if (!parc.aberto || !n) return abrirParceiro(!parc.aberto); if (cj !== parc.cj) return aviso('Espere a vez do seu parceiro para mandar.'); if (ACOES.falar(null, cj + n) !== false) abrirParceiro(false); },
  vai() { $('vai').hidden = true; mesa.enviar({ t: 'vai' }); },
  marca(b) { parc.marcas ^= +b.dataset.n; montarParceiro(); Som.toca('carta'); },
  falar(b, kk) { const k = kk || b.dataset.k; if (mesa.guia) return mesa.guia.falou(k); if (/^[qc][\de]/.test(k) && k[0] !== conjunto()) return false; menuFalas(false); if (Date.now() - ultFala < 1200) return aviso('Calma, uma fala de cada vez.'), false; ultFala = Date.now(); k === 'as' || k === 'sete' ? mesa.enviar({ t: 'sinal', k }) : mesa.falar(k); },
  async login(b) { if (semNet()) return aviso('Sem internet. Você pode jogar sem login, contra robôs.'); b.disabled = true; const de = janela, erro = await Conta.entrar(); if (b.isConnected) b.disabled = false; if (erro) return de || mesa ? aviso(erro) : desenharInicio(erro); if (Conta.user && de === 'comprar') abrir('comprar', $('janela').dataset.de); },
  semlogin() { semLogin = true; desenharInicio(); }, async sairconta() { semLogin = false; await Conta.sair(); },
  async dia(b) { b.disabled = true; if (await Conta.pegarDia()) { Som.toca('moeda'); aviso(`+${MOEDAS.dia} moedas. Até amanhã!`); } else { aviso('Não deu para pegar as moedas agora.'); if (b.isConnected) b.disabled = false; } },
  async socorro(b) { b.disabled = true; if (await Conta.pedirSocorro()) { Som.toca('moeda'); aviso(`+${MOEDAS.socorro} moedas de socorro. Boa sorte!`); } else { aviso('Não deu para pegar as moedas agora.'); if (b.isConnected) b.disabled = false; } },
  async pagar(b) { const id = naLoja; b.disabled = true; b.textContent = 'Comprando...'; const ok = await Conta.comprar(id); if (!ok) { aviso('A compra não passou. Suas moedas continuam com você.'); if (janela === 'comprar') abrir('comprar', $('janela').dataset.de); return; }
    Loja.guardar({ b: 'estilo', v: 'verso', f: 'fundo' }[id[0]], id.slice(2)); if (id[0] === 'b') Loja.guardar('verso', ''); Som.toca('moeda'); aviso(`Comprado: ${nomeItem(id)}.`); aparencia(); marcarPosse(); if (janela === 'comprar') fechar(); if (!mesa) desenharCapa(); else if (mesa.v.fase !== 'lobby') desenharJogo(); },
  perfil: () => abrir('perfil'), missoes: () => abrir('missoes', janela === 'perfil' ? 'perfil' : ''),
  async recebermiss(b) { b.disabled = true; b.textContent = 'Recebendo...'; const ok = await Missoes.pagar(); if (ok) Som.toca('moeda'); else aviso('Não deu para receber agora. Tente de novo daqui a pouco.'); if (janela === 'missoes') abrir('missoes', $('janela').dataset.de); },
  conq(b) { naLoja = 'b_' + b.dataset.k; abrir('conquista', janela || ''); },
  usarconq(b) { const k = b.dataset.k; if (!Perfil.tem(k)) return; Loja.guardar('estilo', k); Loja.guardar('verso', ''); Som.toca('carta'); aviso(`Usando o baralho ${Baralhos.E[k].nome}.`); marcarPosse(); if (janela === 'conquista') fechar(); else { b.disabled = true; b.textContent = 'Em uso'; } if (!mesa) desenharCapa(); else if (mesa.v.fase !== 'lobby') desenharJogo(); },
  revanche() { if (mesa.chefe) return ACOES.comecar(null, 'revanche'); if (mesa.enviar({ t: 'revanche' })) aviso('Pedido de revanche enviado.'); },
  nivel(b) { mesa.enviar({ t: 'op', k: 'nivel', v: b.dataset.k }); Loja.guardar('op', { ...Loja.op, nivel: b.dataset.k }); },
  modo(b) { const q = +b.dataset.k; if (q && semNet()) return aviso('Sem internet, só dá para jogar o modo normal.'); if (q && !Conta.logado) return aviso('Entre com o Google para jogar apostado.'); mesa.enviar({ t: 'op', k: 'aposta', v: q }); },
  comecar(b, t = 'comecar') {
    const v = mesa.v; if (v.op.aposta && Conta.ligada) {
      if (semNet()) return aviso('Sem internet, só dá para jogar o modo normal.');
      const sem = v.lugares.filter(x => x && !x.robo && (x.uid === mesa.uid ? !Conta.podeApostar(entradaDe(v)) : !mesa.jog[x.uid]?.tem)).map(x => x.uid === mesa.uid ? 'você' : x.nome);
      if (sem.length) return aviso(`Sem moedas para a entrada: ${sem.join(', ')}. Troque para o modo normal ou espere.`);
    }
    mesa.enviar({ t });
  },
  acabar: () => abrir('acabar', 'pausa'), acabarja() { const outros = mesa.v.lugares.some(x => x && !x.robo && x.uid !== mesa.uid); $('janela').dataset.de = ''; fechar(); mesa.enviar({ t: 'acabar' }); if (outros) aviso('Pedido enviado. Esperando a resposta dos outros.'); },
  acabarSim() { $('pedido').hidden = true; mesa.enviar({ t: 'acabarOk', v: true }); }, acabarNao() { $('pedido').hidden = true; mesa.enviar({ t: 'acabarOk', v: false }); },
  voltarsolo() { const s = Loja.d.solo; if (!s) return desenharInicio(); ACOES.treino(null, s.S); },
  treino(b, salvo) { const n = pegarNome(); if (!n) return; fxVisto = salvo ? -1 : 0; mesa = new MesaTreino(n, m => { mesa = m; atualizar(); }, salvo); mesa.aoFalar = falou; G2.hp = ''; if (salvo) { mesa.h.mudou(mesa.h.S); return mesa.h.dirigir(); } mesa.v = mesa.h.S; mesa.mao = []; atualizar(); },
  criar: () => online(m => m.criar()), entrar: () => { const c = $('codigo').value.trim(); c.length === 4 ? online(m => m.entrar(c)) : aviso('O código tem 4 letras.'); },
  async baixar() { if (!instalar) return abrir('baixar'); const p = instalar; instalar = null; p.prompt(); try { await p.userChoice; } catch {} },
  visual: () => abrir('visual'), ajustes: () => abrir('ajustes'), regras: () => abrir('regras', janela === 'pausa' ? 'pausa' : ''), pausa: () => abrir('pausa'), ultima: () => abrir('ultima'), fechar,
  sair(b) { if (confSair) { confSair = 0; return sairDaMesa(); } confSair = 1; b.textContent = Conta.apostou(mesa) && mesa.v.fase !== 'fimPartida' ? `Você perde a entrada. Toque de novo para sair` : 'Toque de novo para sair'; setTimeout(() => { confSair = 0; if (b.isConnected) b.textContent = 'Sair da mesa'; }, 5000); },
  sairja: sairDaMesa, convidar, lobby: () => mesa.enviar({ t: 'lobby' }), seguir: () => mesa.enviar({ t: 'seguir' }), lugar: b => mesa.enviar({ t: 'lugar', n: +b.dataset.n }), copas: () => mesa.enviar({ t: 'copas' }), troca: () => mesa.enviar({ t: 'troca' }),
  estilo(b) {
    const q = b.dataset.a; if (naoTem(b)) return; Loja.guardar(q, b.dataset.k); document.querySelectorAll(`.est[data-a=${q}]`).forEach(x => x.setAttribute('aria-pressed', x.dataset.k === b.dataset.k)); Som.toca('carta');
    if (q === 'estilo') document.querySelectorAll('.est[data-a=verso][data-k=""] span').forEach(x => x.innerHTML = carta(null, Loja.estilo));
    if (!mesa) desenharCapa(); else if (mesa.v.fase !== 'lobby') desenharJogo();
  },
  verso(b) { ACOES.estilo(b); },
  fundo(b) { if (naoTem(b)) return; Loja.guardar('fundo', b.dataset.k); document.querySelectorAll('[data-a=fundo]').forEach(x => x.setAttribute('aria-pressed', x === b)); aparencia(); },
  verfx(b) { if (Efeitos.ocupado()) return; Efeitos.toca(b.dataset.k, { quem: 'Zeca', np: 'p', carta: '7', ganhou: true, sub: 'Zeca: exemplo' }); },
  jogar(e) {
    const v = mesa.v; if (enviada) return; if (v.fase !== 'jogo' || v.vez !== meuLugar()) return;
    if (e.dataset.trava) { Som.toca('nao'); aviso(e.dataset.trava === 'fundo' ? 'O 7 de trunfo não pode sair de fundo.' : 'O ás de trunfo só sai depois do 7.'); return; }
    const c = e.dataset.c; if (!mesa.mao.includes(c)) return; enviada = { c, seq: v.seq };
    if (mesa.guia) { if (!mesa.guia.pode(c)) return enviada = null; if (mesa.enviar({ t: 'jogar', c })) mesa.guia.jogou(); return enviada = null; }
    if (!mesa.enviar({ t: 'jogar', c })) enviada = null; else if (!mesa.solo) { desenharJogo(); setTimeout(() => { if (enviada && enviada.c === c && mesa) { enviada = null; atualizar(); } }, 4000); }
  },
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; Som.ligar(); if (b.tagName === 'BUTTON' && b.dataset.a !== 'verfx') Som.toca('toque'); ACOES[b.dataset.a]?.(b); });
document.addEventListener('pointerdown', ev => { if (!$('falas').hidden && !ev.target.closest('#falas,#emo')) menuFalas(false); if (Reacoes.alvo >= 0 && !ev.target.closest('#reac,.placa')) Reacoes.menu(); });
document.addEventListener('pointerdown', () => Som.ligar(), { capture: true });
document.addEventListener('input', ev => { const t = ev.target; const ks = { aBrilho: 'brilho', aVolume: 'volume', aMusica: 'musica' }; if (ks[t.id]) { const k = ks[t.id]; Loja.guardar(k, +t.value); t.parentNode.querySelector('output').textContent = t.value + '%'; aparencia(); } if (t.id === 'codigo') t.value = t.value.toUpperCase().replace(/[^A-Z]/g, ''); });
document.addEventListener('change', ev => { const t = ev.target; if (t.id === 'aVolume') Som.toca('encarte');
  if (t.dataset.pref) { Loja.guardar(t.dataset.pref, t.checked); aparencia(); if (t.dataset.pref === 'efeitos') document.querySelectorAll('[data-pref=tremida]').forEach(x => x.disabled = !t.checked); if (t.checked) Efeitos.tremer(12, 350); }
  if (t.dataset.op) { mesa.enviar({ t: 'op', k: t.dataset.op, v: t.checked }); Loja.guardar('op', { ...Loja.op, [t.dataset.op]: t.checked }); } });
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { if (!$('falas').hidden) menuFalas(false); else if (parc.aberto) abrirParceiro(false); else if (janela) fechar(); else if (mesa && !$('jogo').hidden) abrir('pausa'); }
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList?.contains('minha')) { ev.preventDefault(); ACOES.jogar(ev.target); }
  if (ev.key === 'Enter' && ev.target.id === 'codigo') ACOES.entrar();
  if (ev.target.id === 'baralho') { const s = ev.target; let n = +s.getAttribute('aria-valuenow'); if (ev.key === 'ArrowLeft') n -= 2; else if (ev.key === 'ArrowRight') n += 2; else if (ev.key === 'Enter') return mesa.enviar({ t: 'corte', pos: n }); else return; marcarCorte(s, Math.max(1, Math.min(39, n))); }
});
function marcarCorte(b, n) { b.setAttribute('aria-valuenow', n); const i = Math.round((n - 1) / 38 * 19); [...b.children].forEach((c, k) => c.classList.toggle('sel', k >= i)); }
const posCorte = (b, ev) => { const r = b.getBoundingClientRect(); return Math.max(1, Math.min(39, Math.round((ev.clientX - r.left) / r.width * 38) + 1)); };
document.addEventListener('pointermove', ev => { const b = $('baralho'); if (b && (ev.buttons || ev.pointerType === 'mouse') && b.contains(ev.target)) marcarCorte(b, posCorte(b, ev)); });
document.addEventListener('pointerup', ev => { const b = $('baralho'); if (!b || !b.contains(ev.target)) return; const n = posCorte(b, ev); marcarCorte(b, n); Som.toca('carta'); setTimeout(() => mesa && mesa.enviar({ t: 'corte', pos: n }), 220); });
$('janela').addEventListener('click', ev => { if (ev.target === $('janela')) fechar(); });
addEventListener('resize', () => { if (mesa && mesa.v && mesa.v.fase !== 'lobby') desenharJogo(); });
let trava; const acordada = async () => { try { if (mesa && !document.hidden && navigator.wakeLock) trava = await navigator.wakeLock.request('screen'); } catch {} };
document.addEventListener('visibilitychange', acordada); document.addEventListener('visibilitychange', () => { if (document.hidden && mesa && mesa.solo && !janela && !$('jogo').hidden) abrir('pausa'); }); document.addEventListener('click', () => { if (!trava || trava.released) acordada(); });
