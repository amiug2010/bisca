// ===== EFEITOS VISUAIS, do mais fraco ao mais forte =====
const Efeitos = (() => {
  const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const vibra = p => { if (Loja.efeitos && Loja.tremida && !calmo() && navigator.vibrate) try { navigator.vibrate(p); } catch {} };
  let cv, c, P = [], rodando = false, fila = [], tocando = false;
  const el = id => document.getElementById(id), R = (a, b) => a + Math.random() * (b - a);
  let DPR = 1, qual = 1, lento = 0;                       // qual: 1 = tudo; cai sozinho se o aparelho não acompanhar
  function medir() { cv = el('fx'); DPR = Math.min(qual < .7 ? 1 : 1.5, devicePixelRatio || 1); cv.width = innerWidth * DPR; cv.height = innerHeight * DPR; c = cv.getContext('2d'); }
  // cada forma e cor vira um carimbo pronto: desenhar um carimbo custa muito menos que preencher a curva
  const carimbos = {};
  function carimbo(tipo, cor) {
    const k = tipo + cor; if (carimbos[k]) return carimbos[k];
    const q = carimbos[k] = document.createElement('canvas'); q.width = q.height = 72; const x = q.getContext('2d'); x.translate(36, 36);
    if (tipo === 'pó') { const g = x.createRadialGradient(0, 0, 2, 0, 0, 36); g.addColorStop(0, cor); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(-36, -36, 72, 72); }
    else { x.scale(2.9, 2.9); x.fillStyle = cor; x.fill(new Path2D(Baralhos.F[tipo])); }
    return q;
  }
  function solta(p) {
    if (!Loja.efeitos || (calmo() && P.length > 40)) return; if (qual < 1 && P.length > 30 && Math.random() > qual && p.tipo !== 'onda' && p.tipo !== 'racha') return;
    P.push({ vx: 0, vy: 0, g: 0, r: 0, vr: 0, t: 0, atrito: 1, ...p }); if (!rodando) { rodando = true; medir(); ant = 0; requestAnimationFrame(quadro); }
  }
  let ant = 0;
  function quadro(ts) {
    const real = ant ? ts - ant : 16, dt = Math.min(.05, real / 1000), D = DPR; ant = ts;
    if (P.length > 25) { lento = lento * .9 + real * .1; if (lento > 26 && qual > .35) { qual = Math.max(.35, qual * .75); lento = 16; if (qual < .7 && DPR > 1) medir(); } }
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight); c.lineCap = 'round';
    let n = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; p.t += dt; if (p.t < 0) { P[n++] = p; continue; } const k = p.t / p.vida; if (k >= 1) continue; P[n++] = p;
      p.vy += p.g * dt; if (p.atrito !== 1) { const a = p.atrito ** (dt * 60); p.vx *= a; p.vy *= a; } p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      if (p.x < -60 || p.x > innerWidth + 60 || p.y > innerHeight + 60) { if (p.g || p.vy > 0) { n--; continue; } }
      c.globalAlpha = p.tipo === 'raio' ? (Math.random() > .3 ? 1 - k : .2) : p.tipo === 'pó' ? (1 - k) * .55 : p.tipo === 'racha' ? Math.min(1, (1 - k) * 1.6) : Math.min(1, (1 - k) * 2.2);
      if (p.tipo === 'faisca') { c.strokeStyle = p.cor; c.lineWidth = p.s; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); c.stroke(); }
      else if (p.tipo === 'onda') { c.strokeStyle = p.cor; c.lineWidth = Math.max(.5, p.l * (1 - k)); c.beginPath(); c.arc(p.x, p.y, p.raio * (1 - (1 - k) ** 3), 0, 6.29); c.stroke(); }
      else if (p.tipo === 'racha') { const f = Math.min(1, k * 9); for (const [cor, l, o] of [['#0009', p.l, 0], ['#ffffff40', p.l * .4, 1.2]]) { c.strokeStyle = cor; c.lineWidth = l; c.beginPath(); for (const g of p.pts) g.forEach(([x, y], i) => i ? c.lineTo(p.x + x * f + o, p.y + y * f + o) : c.moveTo(p.x + x * f + o, p.y + y * f + o)); c.stroke(); } }
      else if (p.tipo === 'raio') { for (const [l, a] of [[p.l * 4, .3], [p.l, 1]]) { const g = c.globalAlpha; c.globalAlpha = g * a; c.strokeStyle = p.cor; c.lineWidth = l; c.beginPath(); p.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.globalAlpha = g; } }
      else {
        const co = Math.cos(p.r) * D, si = Math.sin(p.r) * D; c.setTransform(co, si, -si, co, p.x * D, p.y * D);
        if (p.tipo === 'risco') { const w = p.raio, a = Math.min(1, k * 4); c.fillStyle = p.cor; c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -p.l * (1 - k), -w + 2 * w * a, 0); c.quadraticCurveTo(0, p.l * (1 - k), -w, 0); c.fill(); }
        else if (p.tipo === 'papel') { const h = 5 * p.s * Math.cos(p.t * 9); c.fillStyle = p.cor; c.fillRect(-4 * p.s, -h / 2, 8 * p.s, h); }
        else { const w = (p.tipo === 'pó' ? p.s * (1 + k * 1.6) : 24.8 * p.s); c.drawImage(carimbo(p.tipo, p.cor), -w / 2, -w / 2, w, w); }
        c.setTransform(D, 0, 0, D, 0, 0);
      }
    }
    P.length = n; c.globalAlpha = 1;
    if (n) requestAnimationFrame(quadro); else { rodando = false; c.clearRect(0, 0, innerWidth, innerHeight); }
  }
  const CORES = ['#ff5c8f', '#5cb4ff', '#ffffff', '#ffd24a'];
  const faiscas = (x, y, n, v, cor = CORES, at = 0) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), w = R(.25, 1) * v; solta({ tipo: 'faisca', x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w, g: 500, atrito: .97, s: R(1.5, 4), vida: R(.4, 1), cor: cor[i % cor.length], t: -at }); } };
  const naipes = (x, y, n, v, np, cor, at = 0, tam = 1) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), w = R(.3, 1) * v; solta({ tipo: np, x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w - v * .25, g: 520, atrito: .985, vr: R(-6, 6), r: R(0, 6), s: R(.5, 1.6) * tam, vida: R(1, 2.1), cor: cor[i % cor.length], t: -at }); } };
  const chuva = (n, np, cor, dur, at = 0) => { for (let i = 0; i < n; i++) solta({ tipo: np, x: R(0, innerWidth), y: -20, vx: R(-30, 30), vy: R(160, 420), vr: R(-3, 3), s: R(.5, 1.9), vida: 4, cor: cor[i % cor.length], t: -at - R(0, dur) }); };
  const onda = (x, y, raio, cor, at = 0, l = 16) => solta({ tipo: 'onda', x, y, raio, cor, l, vida: .8, t: -at });
  const confete = (n, at = 0) => { for (let i = 0; i < n; i++) { const e = i % 2; solta({ tipo: 'papel', x: e ? 0 : innerWidth, y: innerHeight * .75, vx: (e ? 1 : -1) * R(150, 700), vy: R(-950, -350), g: 750, atrito: .985, vr: R(-8, 8), s: R(.8, 1.8), vida: R(1.8, 3.2), cor: CORES[i % 4], t: -at - R(0, .4) }); } };
  const fogo = (at, np) => { const x = R(.12, .88) * innerWidth, y = R(.12, .5) * innerHeight, cor = CORES[Math.random() * 4 | 0]; onda(x, y, 90, cor, at, 6); if (np) naipes(x, y, 14, 330, np, [cor, '#fff'], at, .7); else faiscas(x, y, 34, 460, [cor, '#fff'], at); };
  function raios(n, at = 0) { for (let i = 0; i < n; i++) { let x = R(.1, .9) * innerWidth, y = -10; const pts = [[x, y]], alvo = innerHeight * R(.45, .7); while (y < alvo) { y += R(18, 52); x += R(-38, 38); pts.push([x, y]); } solta({ tipo: 'raio', x: 0, y: 0, pts, l: R(2, 5), cor: i % 2 ? '#ffd9e5' : '#fff', vida: .38, t: -at - i * .13 }); } }
  // tremida: começa forte, morre aos poucos e, com zoom, dá um "soco" na câmera
  function tremer(f, ms, at = 0, zoom = 0) {
    if (calmo() || !Loja.efeitos || !Loja.tremida) return;
    setTimeout(() => {
      const n = Math.max(4, Math.round(ms / 38)), q = []; let s = Math.random() < .5 ? 1 : -1;
      for (let i = 0; i <= n; i++) { const k = (1 - i / n) ** 1.6, a = f * k; s = -s; q.push({ transform: `translate(${s * a * R(.6, 1)}px,${R(-1, 1) * a}px) rotate(${s * a * .055}deg) scale(${1 + zoom * k})` }); }
      q[n] = { transform: 'none' }; el('palco').animate(q, { duration: ms }); if (f >= 5) vibra(f > 25 ? [90, 40, 120, 40, 160] : f > 14 ? [60, 30, 90] : Math.min(60, f * 5));
    }, at * 1000);
  }
  // mesa rachando a partir do ponto da pancada
  function rachar(x, y, n, tam, at = 0, vida = 1.5) {
    const pts = []; for (let i = 0; i < n; i++) { let a = i / n * 6.28 + R(-.3, .3), px = 0, py = 0; const g = [[0, 0]], m = 3 + (Math.random() * 3 | 0); for (let j = 0; j < m; j++) { a += R(-.5, .5); px += Math.cos(a) * tam / m * R(.6, 1.3); py += Math.sin(a) * tam / m * R(.6, 1.3); g.push([px, py]); if (Math.random() < .4) pts.push([[px, py], [px + Math.cos(a + .9) * tam * .16, py + Math.sin(a + .9) * tam * .16]]); } pts.push(g); }
    solta({ tipo: 'racha', x, y, pts, l: 2 + tam / 130, vida, t: -at });
  }
  const poeira = (x, y, n, v, at = 0, cor = '#ffffff') => { for (let i = 0; i < n; i++) { const a = R(0, 6.28); solta({ tipo: 'pó', x, y, vx: Math.cos(a) * v * R(.4, 1), vy: Math.sin(a) * v * R(.3, .8), atrito: .93, s: R(22, 52), vida: R(.45, .9), cor, t: -at }); } };
  // texto que sobe de um lugar da mesa
  function flutua(x, y, txt, cls = '') { if (!Loja.efeitos) return; const d = document.createElement('div'); d.className = 'flut ' + cls; d.textContent = txt; el('gestos').append(d); d.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(.3)`, opacity: 0 }, { transform: `translate(${x}px,${y - 18}px) translate(-50%,-50%) scale(1.25)`, opacity: 1, offset: .22 }, { transform: `translate(${x}px,${y - 28}px) translate(-50%,-50%) scale(1)`, opacity: 1, offset: .7 }, { transform: `translate(${x}px,${y - 66}px) translate(-50%,-50%) scale(.9)`, opacity: 0 }], { duration: 1250, easing: 'ease-out' }).onfinish = () => d.remove(); }
  function clarao(cor, ms, at = 0, op = .8) { if (!Loja.efeitos) return; setTimeout(() => el('clarao').animate([{ opacity: 0, background: cor }, { opacity: calmo() ? .15 : op, background: cor, offset: .15 }, { opacity: 0, background: cor }], { duration: ms }), at * 1000); }
  function faixa(titulo, sub, cls, ms, at = 0) {
    setTimeout(() => { const d = document.createElement('div'); d.className = 'faixa ' + cls; const b = document.createElement('b'), s = document.createElement('span'); b.textContent = titulo; s.textContent = sub || ''; d.append(b); if (sub) d.append(s); el('faixas').replaceChildren(d); el('falado').textContent = titulo + '. ' + (sub || '');
      setTimeout(() => { d.classList.add('sai'); setTimeout(() => d.remove(), 350); }, ms); }, at * 1000);
  }
  function gato(ms, amor, at = 0) {
    if (!Loja.efeitos) return;
    setTimeout(() => {
      const d = document.createElement('div'); d.className = 'gato' + (amor ? ' amor' : ''); const olho = x => amor ? `<path class="olho" d="${Baralhos.F.c}" transform="translate(${x} 118) scale(2.5)" fill="#ff3b6f"/>` : `<g class="olho"><ellipse cx="${x}" cy="117" rx="21" ry="23" fill="#ffe37a" stroke="#1a1c2b" stroke-width="4"/><ellipse cx="${x}" cy="117" rx="6" ry="18" fill="#1a1c2b"/><circle cx="${x + 5}" cy="108" r="4.500" fill="#fff"/></g>`;
      d.innerHTML = `<svg viewBox="0 0 300 240"><g stroke="#1a1c2b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M52 118L46 18Q48 8 58 14L116 56ZM248 118L254 18Q252 8 242 14L184 56Z" fill="#e8893a"/><path d="M62 82L60 36 92 60ZM238 82L240 36 208 60Z" fill="#ffb3c4" stroke="none"/><path d="M150 44C222 44 264 90 264 144 264 206 214 232 150 232 86 232 36 206 36 144 36 90 78 44 150 44Z" fill="#f29a4a"/><path d="M130 47Q150 78 170 47M112 52Q118 76 128 82M188 52Q182 76 172 82M40 132L72 138M38 156L70 154M260 132L228 138M262 156L230 154" fill="none" stroke="#b95f1c" stroke-width="8"/><path d="M150 150C190 146 206 172 192 194 180 212 160 210 150 202 140 210 120 212 108 194 94 172 110 146 150 150Z" fill="#fff3e2" stroke="none"/><path d="M138 154H162L150 168Z" fill="#ff6f91"/><path d="M150 168V178M150 178Q138 194 122 184M150 178Q162 194 178 184" fill="none"/><path d="M139 187Q150 216 161 187Q150 194 139 187Z" fill="#ff6f91"/><path d="M96 170L22 158M96 182L18 186M204 170L278 158M204 182L282 186" stroke-width="3" fill="none"/></g>${olho(103)}${olho(197)}<g class="pata" fill="#f29a4a" stroke="#1a1c2b" stroke-width="5"><path d="M30 246V214Q30 192 56 192 82 192 82 214V246ZM218 246V214Q218 192 244 192 270 192 270 214V246Z"/><path d="M47 206V220M65 206V220M235 206V220M253 206V220" stroke-width="4"/></g></svg>`;
      el('gatos').replaceChildren(d); setTimeout(() => { d.classList.add('sai'); setTimeout(() => d.remove(), 500); }, ms);
    }, at * 1000);
  }
  const ROSA = ['#ff2f63', '#ff7aa2', '#ffc2d3'];
  // cada efeito: (x, y do centro da mesa, textos) e quanto tempo ocupa a tela
  const FX = {
    bateu: [500, (x, y, t) => { onda(x, y, 130, '#ff5c8f'); faixa('Bateu copas!', t.quem, 'n1', 1300); }],
    espera: [230, () => {}],
    encartar: [150, (x, y) => { onda(x, y, 66, '#ffffffcc', 0, 6); poeira(x, y, 4, 90); tremer(2, 130); }],
    cortar: [250, (x, y) => { solta({ tipo: 'risco', x, y, r: -.7, raio: 85, l: 10, cor: '#fff', vida: .32 }); faiscas(x, y, 14, 330, ['#fff', '#bfe0ff']); poeira(x, y, 5, 130); tremer(5, 220); }],
    cortarAlto: [700, (x, y, t) => { solta({ tipo: 'risco', x, y, r: -.75, raio: 150, l: 20, cor: '#fff', vida: .42 }); solta({ tipo: 'risco', x, y, r: .75, raio: 130, l: 15, cor: '#8fd0ff', vida: .42, t: -.1 }); faiscas(x, y, 38, 560, ['#fff', '#8fd0ff'], .08); rachar(x, y, 6, 95, .06, 1.2); poeira(x, y, 9, 210, .06); onda(x, y, 130, '#8fd0ff', .06, 14); tremer(10, 380, .05, .02); faixa(t.carta ? `Cortou com o ${t.carta}!` : 'Cortou!', t.quem, 'n1', 1000); }],
    encarte: [900, (x, y, t) => { onda(x, y, 150, '#ffd24a', 0, 20); onda(x, y, 100, '#fff', .1, 10); naipes(x, y, 14, 380, t.np || 'e', ['#ffd24a', '#fff']); faiscas(x, y, 36, 560, ['#ffd24a', '#fff']); rachar(x, y, 7, 115, 0, 1.3); poeira(x, y, 10, 230, 0, '#ffe9a8'); tremer(13, 430, 0, .03); faixa(t.carta ? `Encartou o ${t.carta}!` : 'Encartou!', t.quem, 'n2', 1200); }],
    // logo abaixo do relé: o ás desce em cima do sete
    encarteSete: [2000, (x, y, t) => { clarao('#ffe9a8', 260, 0, .42); [0, .14].forEach(d => onda(x, y, 215 - d * 400, d ? '#fff' : '#ffd24a', .06 + d, 24)); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; solta({ tipo: 'risco', x: x + Math.cos(a) * 95, y: y + Math.sin(a) * 95, r: a, raio: 62, l: 12, cor: i % 2 ? '#ffd24a' : '#fff', vida: .5, t: -.06 }); }
      faiscas(x, y, 54, 680, ['#ffd24a', '#fff', '#ffb52e'], .06); naipes(x, y, 22, 500, t.np || 'e', ['#ffd24a', '#fff'], .08, 1.15); rachar(x, y, 8, 150, .06, 1.8); poeira(x, y, 13, 300, .06, '#ffe9a8'); tremer(17, 560, .06, .045); tremer(6, 230, .7); faixa('Ás no sete!', t.sub || t.quem, 'n35', 1800, .06); }],
    rodou: [1800, (x, y, t) => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; solta({ tipo: 'faisca', x: x + Math.cos(a) * 70, y: y + Math.sin(a) * 70, vx: -Math.sin(a) * 380, vy: Math.cos(a) * 380, atrito: .97, s: 4, vida: .9, cor: CORES[i % 4] }); } onda(x, y, 190, '#5cb4ff'); [0, .22, .44].forEach(d => tremer(8, 210, d)); naipes(x, y, 16, 430, t.np || 'e', ['#5cb4ff', '#fff'], .2); faixa('Rodou o sete!', t.sub, 'n3', 1800); }],
    rele: [2100, (x, y, t) => { clarao('#fff', 260, 0, .5); onda(x, y, 230, '#ff5c8f', .1, 26); onda(x, y, 160, '#fff', .2); faiscas(x, y, 60, 720, CORES, .1); naipes(x, y, 18, 520, t.np || 'e', ['#fff', '#5cb4ff'], .12); rachar(x, y, 9, 170, .1, 2); poeira(x, y, 14, 330, .1); tremer(20, 620, .1, .05); tremer(7, 260, .8); faixa('Relé!', t.sub, 'n4', 1900, .1); }],
    releFundo: [2700, (x, y, t) => { for (let i = 0; i < 24; i++) { const a = R(0, 6.28); solta({ tipo: 'faisca', x: x + Math.cos(a) * 280, y: y + Math.sin(a) * 280, vx: -Math.cos(a) * 540, vy: -Math.sin(a) * 540, s: 3, vida: .5, cor: '#8fd0ff' }); } clarao('#cfe8ff', 420, .5, .8); [0, .14, .28].forEach(d => onda(x, y, 260 + d * 420, d ? '#5cb4ff' : '#fff', .5 + d, 30)); faiscas(x, y, 110, 950, CORES, .5); naipes(x, y, 34, 720, t.np || 'e', ['#fff', '#5cb4ff', '#ffd24a'], .5, 1.2); tremer(3, 480); rachar(x, y, 11, 240, .5, 2.4); poeira(x, y, 18, 430, .5); tremer(27, 850, .5, .07); tremer(10, 300, 1.45); fogo(1.1, t.np); fogo(1.4); faixa('Relé de fundo!', t.sub, 'n5', 2200, .5); }],
    releCopas: [3100, (x, y, t) => { clarao('#ff2f63', 350, 0, .45); clarao('#ff2f63', 350, .5, .55); clarao('#fff', 450, 1, .85); [0, .15, .3].forEach(d => onda(x, y, 320 + d * 400, d ? '#ff2f63' : '#fff', 1 + d, 34)); naipes(x, y, 70, 900, 'c', ROSA, 1, 1.5); faiscas(x, y, 70, 900, ['#ffd24a', '#fff'], 1); chuva(55, 'c', ROSA, 1.4, 1.1); tremer(6, 170, .05); tremer(8, 170, .55); rachar(x, y, 12, 270, 1, 2.4); poeira(x, y, 18, 480, 1, '#ffb3c8'); tremer(32, 1000, 1, .09); tremer(12, 320, 2.1); for (let i = 0; i < 3; i++) fogo(1.7 + i * .3, 'c'); faixa('Relé de copas!', t.sub, 'n6', 2300, 1); }],
    gato: [4300, (x, y, t) => { clarao('#1a1036', 3800, 0, .6); gato(3500); faixa('Cara de gato!', t.sub || '4 a 0', 'n7 alto', 3500, .5); confete(130, .6); confete(80, 1.9); tremer(24, 620, .15, .05); tremer(12, 320, 1.25); tremer(16, 420, 1.85); for (let i = 0; i < 4; i++) fogo(1.3 + i * .5); }],
    releFundoCopas: [4600, (x, y, t) => { clarao('#3a0014', 1300, 0, .8); coracoes(x, y); raios(5, .5); clarao('#fff', 700, 1.1, 1); [0, .12, .24, .36].forEach(d => onda(x, y, 380 + d * 700, d === .12 ? '#ffd24a' : d ? '#ff2f63' : '#fff', 1.1 + d, 44)); naipes(x, y, 130, 1200, 'c', ROSA, 1.1, 2); faiscas(x, y, 120, 1300, ['#ffd24a', '#fff', '#ff7aa2'], 1.1); raios(6, 1.2); rachar(x, y, 15, 360, 1.1, 3); poeira(x, y, 24, 620, 1.1, '#ffb3c8'); tremer(8, 200, .1); tremer(11, 200, .45); tremer(42, 1400, 1.1, .13); [2.4, 2.7, 3, 3.3].forEach(d => tremer(13, 240, d)); chuva(110, 'c', ROSA, 2.4, 1.3); for (let i = 0; i < 5; i++) fogo(2.4 + i * .3, 'c'); faixa('Relé de fundo de copas!', t.sub, 'n8', 3300, 1.1); }],
    releFundoCopasGato: [7200, (x, y, t) => { FX.releFundoCopas[1](x, y, { sub: t.sub }); clarao('#2a0020', 3900, 3.2, .55); gato(3600, true, 3.4); faixa('Relé de fundo de copas e cara de gato!', 'Acabou: 4 a 0', 'n9 alto', 3600, 3.5); raios(8, 3.3); tremer(40, 1100, 3.4, .11); [4.5, 5.1, 5.7, 6.3].forEach(d => tremer(18, 330, d, .03)); for (let i = 0; i < 14; i++) fogo(3.6 + i * .24, i % 2 ? 'c' : ''); confete(200, 3.7); confete(160, 5); chuva(140, 'c', ROSA, 3, 3.6); }],
    revelou: [1500, (x, y, t) => { clarao('#fff', 300, 0, .4); onda(x, y, 240, '#ffd24a', 0, 26); faiscas(x, y, 70, 720, CORES); poeira(x, y, 14, 330); [0, .16, .32].forEach(d => tremer(13, 260, d, .02)); confete(50, .3); faixa('Revelou!', t.sub, 'n4', 1700); }],
    capote: [2500, (x, y, t) => { clarao('#000', 1500, 0, .45); for (let i = 0; i < 40; i++) solta({ tipo: 'papel', x: R(0, innerWidth), y: -10, vy: R(200, 500), vx: R(-40, 40), s: R(1, 2.4), vida: 2.4, cor: '#7f8aa8', t: -R(0, .8) }); tremer(8, 160); tremer(8, 160, .24); tremer(8, 160, .48); tremer(26, 700, .72, .06); poeira(x, y, 20, 420, .72, '#aab3cc'); rachar(x, y, 10, 220, .72, 2); faixa('Capote!', t.sub, 'n4', 2100); }],
    campeao: [1500, (x, y, t) => { if (!t.ganhou) { clarao('#0a1024', 1500, 0, .5); chuva(26, 'pó', ['#8f9cc0'], 1); tremer(6, 500); return; } confete(170); confete(110, .9); [0, .7, 1.05, 1.4].forEach(d => tremer(12, 300, d)); for (let i = 0; i < 9; i++) fogo(.5 + i * .3, i % 2 ? 'cope'[i % 4] : ''); }],
    thamires: [3000, (x, y) => { clarao('#ff86ab', 700, 0, .35); [0, .3, .6].forEach(d => tremer(12, 280, d, .02)); confete(130); confete(70, .8); for (let i = 0; i < 5; i++) fogo(.3 + i * .35, 'c'); naipes(x, y, 18, 460, 'c', ['#ff86ab', '#fff'], .1); faixa('Opaa, a Thamires tá jogando?', '62 a 58', 'n2 longa', 3000); }],
    // pancada da carta na mesa: f vai de 0 (lixo) a 3 (ás ou sete de trunfo)
    pancada: [0, (x, y, t) => { const f = t.f; poeira(x, y, 3 + f * 3, 80 + f * 60); if (f) tremer([0, 2, 5, 9][f], 120 + f * 60, 0, f === 3 ? .02 : 0); if (f > 1) onda(x, y, 60 + f * 26, '#ffffffaa', 0, 3 + f * 2); if (f === 3) { rachar(x, y, 6, 90, 0, 1.1); faiscas(x, y, 14, 360, ['#ffd24a', '#fff']); } }],
    decisivo: [900, (x, y, t) => { clarao('#ffd24a', 500, 0, .28); tremer(9, 420, .1); faixa('Vale a partida!', t.sub, 'n2', 1400); }],
    embalo: [600, (x, y, t) => { for (let i = 0; i < 12 + t.n * 5; i++) solta({ tipo: 'faisca', x: R(0, innerWidth), y: innerHeight + 5, vx: R(-40, 40), vy: R(-620, -260), atrito: .985, s: R(2, 4), vida: R(.8, 1.6), cor: ['#ff8a3c', '#ffd24a', '#ff5c3c'][i % 3], t: -R(0, .5) }); tremer(3 + t.n, 300); faixa(t.n >= 8 ? 'Pegando fogo!' : t.n >= 6 ? 'Embalados!' : `${t.n} seguidas!`, t.sub, 'n1', 1100); }],
    viradaAvesso: [0, () => {}], virada: [0, () => {}],
  };
  function coracoes(x, y) { for (let i = 0; i < 3; i++) solta({ tipo: 'c', x, y, s: 5 + i * 4, vida: .4, cor: '#ff2f63', t: -i * .33 }); }
  function toca(k, t = {}) { fila.push([k, t]); if (!tocando) proximo(); }
  function proximo() {
    const f = fila.shift(); if (!f) { tocando = false; Efeitos.aoAcabar && Efeitos.aoAcabar(); return; }
    tocando = true; const [k, t] = f; Som.toca(k === 'campeao' && !t.ganhou ? 'perdeu' : k); const e = FX[k]; let ms = 0;
    if (e) { const [x, y] = Efeitos.centro ? Efeitos.centro() : [innerWidth / 2, innerHeight / 2]; ms = e[0]; e[1](x, y, t); }
    setTimeout(proximo, ms);
  }
  addEventListener('resize', () => { if (rodando) medir(); });
  // roda junto com o que já estiver na tela, sem entrar na fila
  function junto(k, x, y, t = {}) { FX[k][1](x, y, t); }
  return { junto, flutua, vibra, qualidade: () => qual, tremer, onda, solta, calmo, toca, ocupado: () => tocando, limpar() { fila = []; } };
})();
