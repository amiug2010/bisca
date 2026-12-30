// ===== EFEITOS VISUAIS, do mais fraco ao mais forte =====
const Efeitos = (() => {
  const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  let cv, c, P = [], rodando = false, fila = [], tocando = false;
  const el = id => document.getElementById(id), R = (a, b) => a + Math.random() * (b - a);
  function medir() { cv = el('fx'); const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); }
  const cam = {}; const forma = n => cam[n] || (cam[n] = new Path2D(Baralhos.F[n]));
  function solta(p) { if (calmo() && P.length > 40) return; P.push({ vx: 0, vy: 0, g: 0, r: 0, vr: 0, t: 0, atrito: 1, ...p }); if (!rodando) { rodando = true; medir(); requestAnimationFrame(quadro); } }
  let ant = 0;
  function quadro(ts) {
    const dt = Math.min(.04, (ts - ant) / 1000 || .016); ant = ts;
    c.clearRect(0, 0, innerWidth, innerHeight);
    P = P.filter(p => {
      p.t += dt; if (p.t < 0) return true; const k = p.t / p.vida; if (k >= 1) { p.fim && p.fim(p); return false; }
      p.vy += p.g * dt; p.vx *= p.atrito; p.vy *= p.atrito; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      c.save(); c.globalAlpha = p.tipo === 'raio' ? (Math.random() > .3 ? 1 - k : .2) : Math.min(1, (1 - k) * 2.2);
      if (p.tipo === 'onda') { c.strokeStyle = p.cor; c.lineWidth = p.l * (1 - k); c.beginPath(); c.arc(p.x, p.y, p.raio * (1 - (1 - k) ** 3), 0, 7); c.stroke(); }
      else if (p.tipo === 'risco') { c.translate(p.x, p.y); c.rotate(p.r); const w = p.raio, a = Math.min(1, k * 4); c.fillStyle = p.cor; c.beginPath(); c.moveTo(-w, 0); c.quadraticCurveTo(0, -p.l * (1 - k), -w + 2 * w * a, 0); c.quadraticCurveTo(0, p.l * (1 - k), -w, 0); c.fill(); }
      else if (p.tipo === 'raio') { c.strokeStyle = p.cor; c.lineWidth = p.l; c.shadowColor = p.cor; c.shadowBlur = 14; c.beginPath(); p.pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }
      else if (p.tipo === 'faisca') { c.strokeStyle = p.cor; c.lineWidth = p.s; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); c.stroke(); }
      else { c.translate(p.x, p.y); c.rotate(p.r); c.scale(p.s, p.s); c.fillStyle = p.cor; if (p.tipo === 'papel') c.fillRect(-4, -2.5 * Math.cos(p.t * 9), 8, 5 * Math.cos(p.t * 9)); else c.fill(forma(p.tipo)); }
      c.restore(); return true;
    });
    if (P.length) requestAnimationFrame(quadro); else { rodando = false; c.clearRect(0, 0, innerWidth, innerHeight); }
  }
  const CORES = ['#ff5c8f', '#5cb4ff', '#ffffff', '#ffd24a'];
  const faiscas = (x, y, n, v, cor = CORES, at = 0) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), w = R(.25, 1) * v; solta({ tipo: 'faisca', x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w, g: 500, atrito: .97, s: R(1.5, 4), vida: R(.4, 1), cor: cor[i % cor.length], t: -at }); } };
  const naipes = (x, y, n, v, np, cor, at = 0, tam = 1) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), w = R(.3, 1) * v; solta({ tipo: np, x, y, vx: Math.cos(a) * w, vy: Math.sin(a) * w - v * .25, g: 520, atrito: .985, vr: R(-6, 6), r: R(0, 6), s: R(.5, 1.6) * tam, vida: R(1, 2.1), cor: cor[i % cor.length], t: -at }); } };
  const chuva = (n, np, cor, dur, at = 0) => { for (let i = 0; i < n; i++) solta({ tipo: np, x: R(0, innerWidth), y: -20, vx: R(-30, 30), vy: R(160, 420), vr: R(-3, 3), s: R(.5, 1.9), vida: 4, cor: cor[i % cor.length], t: -at - R(0, dur) }); };
  const onda = (x, y, raio, cor, at = 0, l = 16) => solta({ tipo: 'onda', x, y, raio, cor, l, vida: .8, t: -at });
  const confete = (n, at = 0) => { for (let i = 0; i < n; i++) { const e = i % 2; solta({ tipo: 'papel', x: e ? 0 : innerWidth, y: innerHeight * .75, vx: (e ? 1 : -1) * R(150, 700), vy: R(-950, -350), g: 750, atrito: .985, vr: R(-8, 8), s: R(.8, 1.8), vida: R(1.8, 3.2), cor: CORES[i % 4], t: -at - R(0, .4) }); } };
  const fogo = (at, np) => { const x = R(.12, .88) * innerWidth, y = R(.12, .5) * innerHeight, cor = CORES[Math.random() * 4 | 0]; onda(x, y, 90, cor, at, 6); if (np) naipes(x, y, 14, 330, np, [cor, '#fff'], at, .7); else faiscas(x, y, 34, 460, [cor, '#fff'], at); };
  function raios(n, at = 0) { for (let i = 0; i < n; i++) { let x = R(.1, .9) * innerWidth, y = -10; const pts = [[x, y]], alvo = innerHeight * R(.45, .7); while (y < alvo) { y += R(18, 52); x += R(-38, 38); pts.push([x, y]); } solta({ tipo: 'raio', x: 0, y: 0, pts, l: R(2, 5), cor: i % 2 ? '#ffd9e5' : '#fff', vida: .38, t: -at - i * .13 }); } }
  function tremer(f, ms, at = 0) { if (calmo()) return; setTimeout(() => el('palco').animate([...Array(Math.round(ms / 45))].map((_, i, a) => { const k = f * (1 - i / a.length); return { transform: `translate(${R(-k, k)}px,${R(-k, k)}px) rotate(${R(-k, k) * .06}deg)` }; }).concat({ transform: 'none' }), { duration: ms }), at * 1000); }
  function clarao(cor, ms, at = 0, op = .8) { setTimeout(() => el('clarao').animate([{ opacity: 0, background: cor }, { opacity: calmo() ? .15 : op, background: cor, offset: .15 }, { opacity: 0, background: cor }], { duration: ms }), at * 1000); }
  function faixa(titulo, sub, cls, ms, at = 0) {
    setTimeout(() => { const d = document.createElement('div'); d.className = 'faixa ' + cls; const b = document.createElement('b'), s = document.createElement('span'); b.textContent = titulo; s.textContent = sub || ''; d.append(b); if (sub) d.append(s); el('faixas').replaceChildren(d); el('falado').textContent = titulo + '. ' + (sub || '');
      setTimeout(() => { d.classList.add('sai'); setTimeout(() => d.remove(), 350); }, ms); }, at * 1000);
  }
  function gato(ms, amor, at = 0) {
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
    encartar: [150, (x, y) => onda(x, y, 62, '#ffffffcc', 0, 5)],
    cortar: [250, (x, y) => { solta({ tipo: 'risco', x, y, r: -.7, raio: 85, l: 10, cor: '#fff', vida: .32 }); faiscas(x, y, 7, 220, ['#fff', '#bfe0ff']); }],
    cortarAlto: [700, (x, y, t) => { solta({ tipo: 'risco', x, y, r: -.75, raio: 150, l: 20, cor: '#fff', vida: .42 }); solta({ tipo: 'risco', x, y, r: .75, raio: 130, l: 15, cor: '#8fd0ff', vida: .42, t: -.1 }); faiscas(x, y, 24, 430, ['#fff', '#8fd0ff'], .08); tremer(4, 200); faixa(t.carta ? `Cortou com o ${t.carta}!` : 'Cortou!', t.quem, 'n1', 1000); }],
    encarte: [900, (x, y, t) => { onda(x, y, 150, '#ffd24a', 0, 20); onda(x, y, 100, '#fff', .1, 10); naipes(x, y, 14, 380, t.np || 'e', ['#ffd24a', '#fff']); faiscas(x, y, 18, 420, ['#ffd24a', '#fff']); tremer(6, 260); faixa(t.carta ? `Encartou o ${t.carta}!` : 'Encartou!', t.quem, 'n2', 1200); }],
    rodou: [1800, (x, y, t) => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28; solta({ tipo: 'faisca', x: x + Math.cos(a) * 70, y: y + Math.sin(a) * 70, vx: -Math.sin(a) * 380, vy: Math.cos(a) * 380, atrito: .97, s: 4, vida: .9, cor: CORES[i % 4] }); } onda(x, y, 190, '#5cb4ff'); faixa('Rodou o sete!', t.sub, 'n3', 1800); }],
    rele: [2100, (x, y, t) => { clarao('#fff', 260, 0, .5); onda(x, y, 230, '#ff5c8f', .1, 26); onda(x, y, 160, '#fff', .2); faiscas(x, y, 60, 720, CORES, .1); naipes(x, y, 18, 520, t.np || 'e', ['#fff', '#5cb4ff'], .12); tremer(12, 480, .1); faixa('Relé!', t.sub, 'n4', 1900, .1); }],
    releFundo: [2700, (x, y, t) => { for (let i = 0; i < 24; i++) { const a = R(0, 6.28); solta({ tipo: 'faisca', x: x + Math.cos(a) * 280, y: y + Math.sin(a) * 280, vx: -Math.cos(a) * 540, vy: -Math.sin(a) * 540, s: 3, vida: .5, cor: '#8fd0ff' }); } clarao('#cfe8ff', 420, .5, .8); [0, .14, .28].forEach(d => onda(x, y, 260 + d * 420, d ? '#5cb4ff' : '#fff', .5 + d, 30)); faiscas(x, y, 110, 950, CORES, .5); naipes(x, y, 34, 720, t.np || 'e', ['#fff', '#5cb4ff', '#ffd24a'], .5, 1.2); tremer(18, 720, .5); faixa('Relé de fundo!', t.sub, 'n5', 2200, .5); }],
    releCopas: [3100, (x, y, t) => { clarao('#ff2f63', 350, 0, .45); clarao('#ff2f63', 350, .5, .55); clarao('#fff', 450, 1, .85); [0, .15, .3].forEach(d => onda(x, y, 320 + d * 400, d ? '#ff2f63' : '#fff', 1 + d, 34)); naipes(x, y, 70, 900, 'c', ROSA, 1, 1.5); faiscas(x, y, 70, 900, ['#ffd24a', '#fff'], 1); chuva(55, 'c', ROSA, 1.4, 1.1); tremer(20, 850, 1); faixa('Relé de copas!', t.sub, 'n6', 2300, 1); }],
    gato: [4300, (x, y, t) => { clarao('#1a1036', 3800, 0, .6); gato(3500); faixa('Cara de gato!', t.sub || '4 a 0', 'n7 alto', 3500, .5); confete(130, .6); confete(80, 1.9); tremer(10, 400, .15); }],
    releFundoCopas: [4600, (x, y, t) => { clarao('#3a0014', 1300, 0, .8); coracoes(x, y); raios(5, .5); clarao('#fff', 700, 1.1, 1); [0, .12, .24, .36].forEach(d => onda(x, y, 380 + d * 700, d === .12 ? '#ffd24a' : d ? '#ff2f63' : '#fff', 1.1 + d, 44)); naipes(x, y, 130, 1200, 'c', ROSA, 1.1, 2); faiscas(x, y, 120, 1300, ['#ffd24a', '#fff', '#ff7aa2'], 1.1); raios(6, 1.2); tremer(32, 1300, 1.1); chuva(110, 'c', ROSA, 2.4, 1.3); for (let i = 0; i < 5; i++) fogo(2.4 + i * .3, 'c'); faixa('Relé de fundo de copas!', t.sub, 'n8', 3300, 1.1); }],
    releFundoCopasGato: [7200, (x, y, t) => { FX.releFundoCopas[1](x, y, { sub: t.sub }); clarao('#2a0020', 3900, 3.2, .55); gato(3600, true, 3.4); faixa('Relé de fundo de copas e cara de gato!', 'Acabou: 4 a 0', 'n9 alto', 3600, 3.5); raios(8, 3.3); tremer(24, 900, 3.4); for (let i = 0; i < 14; i++) fogo(3.6 + i * .24, i % 2 ? 'c' : ''); confete(200, 3.7); confete(160, 5); chuva(140, 'c', ROSA, 3, 3.6); }],
    revelou: [1500, (x, y, t) => { clarao('#fff', 300, 0, .4); onda(x, y, 240, '#ffd24a', 0, 26); faiscas(x, y, 50, 620, CORES); tremer(8, 300); faixa('Revelou!', t.sub, 'n4', 1700); }],
    capote: [2500, (x, y, t) => { clarao('#000', 1500, 0, .45); for (let i = 0; i < 40; i++) solta({ tipo: 'papel', x: R(0, innerWidth), y: -10, vy: R(200, 500), vx: R(-40, 40), s: R(1, 2.4), vida: 2.4, cor: '#7f8aa8', t: -R(0, .8) }); tremer(9, 400, .7); faixa('Capote!', t.sub, 'n4', 2100); }],
    campeao: [1500, () => { confete(150); for (let i = 0; i < 5; i++) fogo(.7 + i * .35); }],
    viradaAvesso: [0, () => {}], virada: [0, () => {}],
  };
  function coracoes(x, y) { for (let i = 0; i < 3; i++) solta({ tipo: 'c', x, y, s: 5 + i * 4, vida: .4, cor: '#ff2f63', t: -i * .33 }); }
  function toca(k, t = {}) { fila.push([k, t]); if (!tocando) proximo(); }
  function proximo() {
    const f = fila.shift(); if (!f) { tocando = false; Efeitos.aoAcabar && Efeitos.aoAcabar(); return; }
    tocando = true; const [k, t] = f; Som.toca(k); const e = FX[k]; let ms = 0;
    if (e) { const [x, y] = Efeitos.centro ? Efeitos.centro() : [innerWidth / 2, innerHeight / 2]; ms = e[0]; e[1](x, y, t); }
    setTimeout(proximo, ms);
  }
  addEventListener('resize', () => { if (rodando) medir(); });
  return { tremer, onda, solta, calmo, toca, ocupado: () => tocando, limpar() { fila = []; } };
})();
