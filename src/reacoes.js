// ===== REAÇÕES: jogar um tomate, um chinelo ou uma flor em alguém, ou bater palma =====
const Reacoes = (() => {
  const L = '#1a1c2b', D = {
    t: ['Tomate', `<path d="M20 58C8 58 4 46 8 36 12 26 24 22 32 24 40 22 52 26 56 36 60 46 56 58 44 58 38 61 26 61 20 58Z" fill="#e8412f" stroke="${L}" stroke-width="3.500"/><path d="M14 38Q17 31 24 30" fill="none" stroke="#ff9c86" stroke-width="4" stroke-linecap="round"/><path d="M32 26L22 20 30 18 28 9 35 16 43 11 41 19 49 23Z" fill="#3f9b3f" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>`],
    c: ['Chinelo', `<path d="M22 6C34 3 42 12 42 24 42 34 47 40 46 50 45 60 32 63 25 56 18 48 21 40 17 30 13 18 13 9 22 6Z" fill="#2f8fd8" stroke="${L}" stroke-width="3.500"/><path d="M19 32Q24 22 29 15 34 22 41 30" fill="none" stroke="#ffd23f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`],
    f: ['Flor', `<path d="M32 34Q30 50 33 62M32 50Q22 50 18 42 28 40 32 50ZM33 54Q42 53 46 46 37 44 33 54Z" fill="#4caf50" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="32" cy="12" rx="8" ry="10" transform="rotate(${a} 32 23)" fill="#ff7fb0" stroke="${L}" stroke-width="3"/>`).join('')}<circle cx="32" cy="23" r="6" fill="#ffd23f" stroke="${L}" stroke-width="3"/>`],
    p: ['Palmas', `<g stroke="${L}" stroke-width="3.500" stroke-linejoin="round"><path d="M30 58C16 56 10 46 12 32L14 18Q17 12 20 18L21 28 24 10Q28 5 30 11L30 26 34 10Q38 6 40 12L37 32 42 26Q48 24 47 31L40 48Q37 58 30 58Z" fill="#f2b98a"/><path d="M38 60C28 60 22 52 24 42L27 28Q30 24 32 29L32 38 37 22Q41 18 43 24L41 38 47 25Q52 22 53 28L48 42 53 38Q59 38 57 44L49 55Q45 60 38 60Z" fill="#ffd0a6"/></g>`] };
  const svg = (k, w = 40) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" aria-hidden="true">${D[k][1]}</svg>`;
  const ehReacao = k => typeof k === 'string' && /^z[tcfp][0-3]$/.test(k);
  function sujeira(x, y) {      // o tomate escorre um pouco e some
    const d = document.createElement('div'); d.className = 'sujo'; d.innerHTML = `<svg viewBox="0 0 100 100" width="92" height="92"><path d="M50 14C60 8 66 20 72 20 84 16 90 28 82 36 94 42 90 56 80 56 86 70 74 78 66 72 64 86 50 88 46 76 36 86 22 80 26 68 12 68 8 52 20 48 10 38 18 24 30 28 32 14 44 8 50 14Z" fill="#d9301f"/><path d="M34 70V88M58 74V96M70 66V80" stroke="#d9301f" stroke-width="7" stroke-linecap="round"/><circle cx="42" cy="40" r="4" fill="#ffd9a0"/><circle cx="60" cy="50" r="4" fill="#ffd9a0"/><circle cx="46" cy="58" r="3.500" fill="#ffd9a0"/></svg>`;
    $('gestos').append(d); d.animate([{ transform: `translate(${x - 46}px,${y - 46}px) scale(.3)`, opacity: 1 }, { transform: `translate(${x - 46}px,${y - 46}px) scale(1.1)`, offset: .05 }, { transform: `translate(${x - 46}px,${y - 40}px) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(${x - 46}px,${y - 14}px) scale(1,1.15)`, opacity: 0 }], { duration: 2600, fill: 'both' }).onfinish = () => d.remove();
  }
  function mostra(de, k) {
    const t = k[1], alvo = +k[2], a = rel(de), b = rel(alvo); if (!G.placa) return; $('falado').textContent = `${nomeDe(de)}: ${D[t][0]} para ${nomeDe(alvo)}`;
    if (!Loja.efeitos) { Som.toca(t === 'p' ? 'palmas' : 'lanca'); return aviso(`${nomeDe(de)}: ${D[t][0].toLowerCase()} para ${nomeDe(alvo)}.`); }
    const [x0, y0] = G.placa[a], [x1, y1] = G.placa[b];
    if (t === 'p') { Som.toca('palmas'); [0, 1, 2].forEach(i => { const d = document.createElement('div'); d.className = 'sujo'; d.innerHTML = svg('p', 52); $('gestos').append(d); const px = Math.max(40, Math.min(G.W - 40, x1 + (i - 1) * 46)), py = b === 0 ? y1 - 40 : y1 + 34; d.animate([{ transform: `translate(${px - 26}px,${py - 10}px) scale(.3)`, opacity: 0 }, ...[.12, .3, .48, .66].flatMap(o => [{ transform: `translate(${px - 26}px,${py - 32}px) scale(1.12) rotate(-8deg)`, opacity: 1, offset: o }, { transform: `translate(${px - 26}px,${py - 28}px) scale(.94) rotate(6deg)`, opacity: 1, offset: o + .09 }]), { transform: `translate(${px - 26}px,${py - 70}px) scale(.8)`, opacity: 0 }], { duration: 1500, delay: i * 90, fill: 'both' }).onfinish = () => d.remove(); }); return; }
    const d = document.createElement('div'); d.className = 'sujo'; d.innerHTML = svg(t, 46); $('gestos').append(d); Som.toca('lanca'); const alto = Math.min(y0, y1) - 70, n = 14, q = [];
    for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * (alto + (y0 + y1) / 4 * 0) + u * u * y1; q.push({ transform: `translate(${x - 23}px,${y - 23}px) rotate(${u * (t === 'f' ? 40 : 620)}deg) scale(${1 + Math.sin(u * Math.PI) * .6})` }); }
    d.animate(q, { duration: 620, easing: 'linear', fill: 'both' }).onfinish = () => { d.remove(); const pl = $('p' + b);
      if (t === 't') { Som.toca('splash'); sujeira(x1, y1); for (let i = 0; i < 16; i++) { const a = Math.random() * 6.28; Efeitos.solta({ tipo: 'faisca', x: x1, y: y1, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260 - 80, g: 600, s: 4, vida: .5, cor: i % 3 ? '#e8412f' : '#ffd9a0' }); } }
      else if (t === 'c') { Som.toca('chinelada'); Efeitos.onda(x1, y1, 80, '#ffffffcc', 0, 9); }
      else { Som.toca('sim'); for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28; Efeitos.solta({ tipo: 'c', x: x1, y: y1, vx: Math.cos(a) * 130, vy: Math.sin(a) * 130 - 90, g: 160, s: .5 + Math.random() * .5, vida: 1.1, cor: i % 2 ? '#ff7fb0' : '#fff' }); } }
      pl.animate(t === 'f' ? [{ scale: 1 }, { scale: 1.15 }, { scale: 1 }] : [{ rotate: '0deg' }, { rotate: '-9deg' }, { rotate: '7deg' }, { rotate: '-4deg' }, { rotate: '0deg' }], { duration: 420 }); if (alvo === meuLugar() && t !== 'f') Efeitos.tremer(7, 260); };
  }
  // cardápio que abre ao tocar no nome de alguém
  let alvo = -1;
  function menu(l) { const m = $('reac'); if (l == null || l === alvo) { alvo = -1; m.hidden = true; return; } alvo = l; const q = rel(l), [x, y] = G.placa[q], w = 232;
    m.innerHTML = Object.keys(D).map(k => `<button data-a="jogarem" data-k="${k}" aria-label="${D[k][0]} para ${esc(nomeDe(l))}">${svg(k, 38)}<span>${D[k][0]}</span></button>`).join(''); m.hidden = false; m.style.left = Math.max(8, Math.min(G.W - w - 8, x - w / 2)) + 'px'; m.style.top = y + (q === 2 ? 30 : 34) + 'px'; }
  return { ehReacao, mostra, menu, get alvo() { return alvo; }, svg };
})();
