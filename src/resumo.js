// ===== RESUMO DA PARTIDA E CÂMERA LENTA =====
// v.est vem do motor: p = pontos que cada um levou, b = biscas (7 e ás) que cada um entregou aos rivais, m = o melhor lance
const maiorDe = a => { const n = Math.max(...a); return n ? { n, l: a.map((x, i) => x === n ? i : -1).filter(i => i >= 0) } : null; };
const LANCE = k => /FundoCopas$/.test(k) ? 'Relé de fundo de copas' : /Fundo/.test(k) ? 'Relé de fundo' : /Copas/.test(k) ? 'Relé de copas' : k === 'rele' ? 'Relé' : k === 'encarteSete' ? 'Ás no sete' : k === 'corte' ? 'Corte' : 'Encarte';
const dadosResumo = v => { const n = l => v.lugares[l].nome, e = v.est; return { pts: maiorDe(e.p), ent: maiorDe(e.b), m: e.m, nomes: l => l.map(n).join(' e ') }; };
let imagemPronta = null;
Object.assign(JANELAS, {
  resumo: () => { const v = mesa.v, r = dadosResumo(v), m = r.m; imagemPronta = desenharImagem(v).catch(e => (console.warn('imagem', e), null));
    const lin = (t, q, s) => `<div class="feito"><small>${t}</small><b>${esc(q)}</b><span>${s}</span></div>`;
    return `${topo('Resumo da partida')}${r.pts ? lin('Fez mais pontos', r.nomes(r.pts.l), `${r.pts.n} pontos`) : ''}${lin('Entregou mais bisca', r.ent ? r.nomes(r.ent.l) : 'Ninguém', r.ent ? `${r.ent.n} ${r.ent.n === 1 ? 'bisca' : 'biscas'}` : 'Nenhuma bisca perdida')}
    ${m ? `${lin('Melhor lance', v.lugares[m.l].nome, `${LANCE(m.k)}, ${m.pts} pontos na mesa`)}<div class="linha lance">${m.mesa.map(j => `<div class="${j.l === m.l && j.c === m.c ? 'este' : ''}">${carta(j.c)}</div>`).join('')}</div>` : ''}
    <div class="pilha" style="margin-top:16px"><button class="b" data-a="mandarresumo">Mandar imagem no grupo</button>${m ? '<button class="b s" data-a="replay" data-k="melhor">Rever o lance em câmera lenta</button>' : ''}</div>`; },
  replay: () => `${topo('Câmera lenta')}<div class="cinema" id="cinema"></div><button class="b s" data-a="denovo" style="width:100%;margin-top:12px">Ver de novo</button>`,
});
// ----- câmera lenta: refaz a rodada em um palco à parte -----
const Cinema = {
  m: null, n: 0,
  passar() {
    const m = this.m, p = $('cinema'); if (!m || !p) return; const vez = ++this.n, W = p.clientWidth, H = p.clientHeight, w = 78, h = w * 1.4, meio = [W / 2, H / 2 + 4], lado = [[W / 2, H - 20], [W - 44, H / 2], [W / 2, 20], [44, H / 2]], pouso = [[0, 34, 3], [50, 4, -7], [0, -34, -4], [-50, 0, 6]];
    const viva = () => vez === this.n && $('cinema') === p, em = (x, y, r, s) => `translate(${x - w / 2}px,${y - h / 2}px) rotate(${r}deg) scale(${s})`, calmo = !Loja.efeitos || matchMedia('(prefers-reduced-motion:reduce)').matches;
    p.innerHTML = `<div class="luz"></div>${[0, 1, 2, 3].map(l => { const q = rel(l), [x, y] = lado[q]; return `<span class="nm d${q % 2}" style="left:${x}px;top:${y}px">${esc(nomeDe(l))}</span>`; }).join('')}<div class="titulo" hidden></div>`;
    let t = 350; m.mesa.forEach((j, i) => { const este = j.l === m.l && j.c === m.c, q = rel(j.l), [x, y] = lado[q], [dx, dy, r] = pouso[q], dura = calmo ? 300 : este ? 2300 : 620, ini = t; t += dura + (este ? 900 : 260);
      setTimeout(() => { if (!viva()) return; const d = document.createElement('div'); d.className = 'cc'; d.style.cssText = `width:${w}px;z-index:${este ? 9 : 2 + i}`; d.innerHTML = carta(j.c); p.append(d); const fim = em(meio[0] + dx, meio[1] + dy, r, 1);
        if (!este || calmo) { d.animate([{ transform: em(x, y, q * 90, .5), opacity: 0 }, { transform: fim, opacity: 1 }], { duration: dura, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'both' }); Som.toca('carta'); }
        else { p.classList.add('escuro'); Som.toca('coracao'); setTimeout(() => viva() && Som.toca('coracao'), 900); d.animate([{ transform: em(x, y, q * 90, .5), opacity: 0 }, { transform: em(x + (meio[0] - x) * .35, y + (meio[1] - y) * .35, q * 40, 1.500), opacity: 1, offset: .3 }, { transform: em(meio[0], meio[1] - 6, r * 2 - 5, 2), opacity: 1, offset: .82, easing: 'cubic-bezier(.9,0,1,.5)' }, { transform: fim, opacity: 1 }], { duration: dura, fill: 'both' }); }
        if (este) { d.classList.add('ganhou1'); setTimeout(() => { if (!viva()) return; p.classList.remove('escuro'); const b = p.getBoundingClientRect(), X = b.left + meio[0], Y = b.top + meio[1], T = p.querySelector('.titulo'); Som.toca(/^rele/.test(m.k) ? 'rele' : m.k === 'corte' ? 'cortarAlto' : m.k); Efeitos.tremer(18, 500); Efeitos.onda(X, Y, 200, '#ffffffcc', 0, 20); Efeitos.onda(X, Y, 130, '#ffd24a', .08, 12); for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, f = 200 + Math.random() * 420; Efeitos.solta({ tipo: 'faisca', x: X, y: Y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, g: 420, atrito: .96, s: 3, vida: .9, cor: k % 2 ? '#ffd24a' : '#fff' }); }
          T.hidden = false; T.textContent = `${LANCE(m.k)}!`; if (!calmo) T.animate([{ scale: 2.4, opacity: 0 }, { scale: .94, opacity: 1, offset: .6 }, { scale: 1 }], { duration: 380 }); }, dura); }
      }, ini); });
  },
};
Object.assign(ACOES, {
  resumo: () => abrir('resumo'),
  replay(b) { const v = mesa.v; if (b.dataset.k === 'melhor') Cinema.m = v.est.m; else { const u = v.ultima, t = u.cartas.find(j => j.l === u.l), s = u.cartas.find(j => j.c === '7' + v.trunfo); Cinema.m = { mesa: u.cartas, l: u.l, c: t.c, k: t.c === 'A' + v.trunfo && s && s.l % 2 !== t.l % 2 ? 'rele' : t.c[1] === v.trunfo && u.cartas[0].c[1] !== v.trunfo ? 'corte' : t.c[0] === 'A' && u.cartas.some(j => j.c === '7' + t.c[1]) ? 'encarteSete' : 'encarte' }; } const de = janela; abrir('replay', de); requestAnimationFrame(() => Cinema.passar()); },
  denovo: () => Cinema.passar(),
  async mandarresumo(b) {
    b.disabled = true; const x = await imagemPronta; if (b.isConnected) b.disabled = false; if (!x) return aviso('Não deu para montar a imagem aqui.'); const f = new File([x], 'bisca-resumo.png', { type: 'image/png' });
    try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Bisca', text: 'Olha como foi a partida' }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(x); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); aviso('Imagem salva. É só mandar no grupo.');
  },
});
// ----- imagem para mandar no grupo -----
const fontesDoJogo = () => [...document.querySelectorAll('style')].map(s => s.textContent.match(/@font-face\{[^}]*\}/g) || []).flat().join('');
async function cartaImg(c) {      // a carta vira imagem com as fontes do jogo dentro
  let s = Baralhos.daCarta(c, Loja.estilo); if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); s = s.replace('<svg', '<svg width="300" height="420"').replace(/(<svg[^>]*>)/, `$1<style>${fontesDoJogo()}</style>`);
  const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); await i.decode(); return i;
}
async function desenharImagem(v) {
  const r = dadosResumo(v), m = r.m, W = 1080, H = m ? 1350 : 1000, k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'), cs = getComputedStyle(document.documentElement);
  await Promise.all([document.fonts.load('80px Shrikhand'), document.fonts.load('800 40px Figtree'), document.fonts.load('500 40px Figtree')]);
  const cor = n => { const d = document.createElement('i'); d.style.color = `var(${n})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; }, C = { t1: cor('--t1'), t2: cor('--t2'), t3: cor('--t3'), p: cor('--painel'), i: cor('--ink'), f: cor('--fraco'), a: cor('--azul'), r: cor('--rosa') };
  x.fillStyle = C.t2; x.fillRect(0, 0, W, H); for (let i = 0; i * 90 < W; i++) for (let j = 0; j * 90 < H; j++) if (i % 2 === 0 || j % 2 === 0) { x.fillStyle = i % 2 === 0 && j % 2 === 0 ? C.t3 : C.t1; x.fillRect(i * 90, j * 90, 90, 90); }
  const caixa = (a, b, w, h) => { x.fillStyle = C.p; x.beginPath(); x.roundRect(a, b, w, h, 36); x.fill(); }, tx = (s, a, b, f, c, al = 'left', max = 900) => { x.font = f; x.fillStyle = c; x.textAlign = al; x.fillText(s, a, b, max); };
  caixa(60, 60, W - 120, 330); tx('Bisca', W / 2, 150, '84px Shrikhand', C.i, 'center'); const [a, b] = v.placar, A = v.lugares.map(l => l.nome);
  tx(`${a} a ${b}${v.gato ? ', cara de gato' : ''}`, W / 2, 250, `${v.gato ? 66 : 84}px Shrikhand`, C.i, 'center'); tx(`${A[0]} e ${A[2]}`, 110, 345, '800 38px Figtree', v.campeao === 0 ? C.i : C.f, 'left', 420); tx(`${A[1]} e ${A[3]}`, W - 110, 345, '800 38px Figtree', v.campeao === 1 ? C.i : C.f, 'right', 420);
  const h0 = 420; caixa(60, h0, W - 120, m ? 780 : 400); const lin = (y, t, q, s) => { tx(t, 110, y, '500 36px Figtree', C.f); tx(q, 110, y + 60, '800 54px Figtree', C.i, 'left', 560); tx(s, W - 110, y + 58, '800 40px Figtree', C.i, 'right', 330); };
  if (r.pts) lin(h0 + 70, 'Fez mais pontos', r.nomes(r.pts.l), `${r.pts.n} pontos`); lin(h0 + 230, 'Entregou mais bisca', r.ent ? r.nomes(r.ent.l) : 'Ninguém', r.ent ? `${r.ent.n} ${r.ent.n === 1 ? 'bisca' : 'biscas'}` : '');
  if (m) { lin(h0 + 390, `Melhor lance: ${LANCE(m.k).toLowerCase()}`, v.lugares[m.l].nome, `${m.pts} pontos`); const im = await Promise.all(m.mesa.map(j => cartaImg(j.c))), w = 176, g = 24, x0 = (W - (im.length * w + (im.length - 1) * g)) / 2;
    im.forEach((i, n) => { const q = m.mesa[n], este = q.l === m.l && q.c === m.c, X = x0 + n * (w + g), Y = h0 + 495 - (este ? 14 : 0); x.save(); x.beginPath(); x.roundRect(X, Y, w, w * 1.4, 13); if (este) { x.lineWidth = 16; x.strokeStyle = '#ffd24a'; x.stroke(); } x.clip(); x.drawImage(i, X, Y, w, w * 1.4); x.restore(); }); }
  caixa(60, H - 120, W - 120, 84); tx((location.host + location.pathname).replace(/\/(index\.html)?$/, ''), W / 2, H - 64, '800 38px Figtree', C.i, 'center');
  return new Promise(ok => k.toBlob(ok, 'image/png'));
}
