// ===== SONS: tudo gerado na hora, sem arquivos =====
const Som = (() => {
  let x, mestre, ruidoBuf;
  function ligar() {
    if (x) { if (x.state === 'suspended') x.resume(); return; }
    try {
      x = new (window.AudioContext || window.webkitAudioContext)();
      const c = x.createDynamicsCompressor(); mestre = x.createGain(); mestre.connect(c); c.connect(x.destination); volume(Loja.volume);
      ruidoBuf = x.createBuffer(1, x.sampleRate, x.sampleRate); const d = ruidoBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch { x = null; }
  }
  function volume(v) { if (mestre) mestre.gain.value = (v / 100) ** 1.6 * .9; }
  const env = (g, t, a, d, p) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  function chiado(t, d, f1, f2, p, q = 1, tipo = 'bandpass') {
    const s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); s.buffer = ruidoBuf; s.loop = true; f.type = tipo; f.Q.value = q;
    f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, .006, d, p); s.connect(f).connect(g).connect(mestre); s.start(t, Math.random() * .5); s.stop(t + d + .1);
  }
  function nota(t, f1, d, p, tipo = 'triangle', f2 = f1, corte) {
    const o = x.createOscillator(), g = x.createGain(); o.type = tipo; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, .008, d, p);
    if (corte) { const f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corte; o.connect(f).connect(g); } else o.connect(g);
    g.connect(mestre); o.start(t); o.stop(t + d + .1);
  }
  const grave = (t, p = .9, d = .6) => { nota(t, 130, d, p, 'sine', 34); chiado(t, .09, 900, 200, p * .5); };
  const metal = (t, fs, d, p) => fs.forEach(f => { nota(t, f, d, p, 'sawtooth', f, 1700); nota(t, f * 1.004, d, p * .6, 'square', f * 1.004, 1200); });
  const batidaMesa = t => { nota(t, 190, .13, .8, 'sine', 80); chiado(t, .05, 1500, 500, .5, .8); };
  const espada = (t, p = .35) => { chiado(t, .2, 1800, 7500, p, 2.5); [2600, 3900, 5300].forEach(f => nota(t + .05, f, .4, p * .12, 'sine')); };
  function miado(t, tom = 1, d = .8, p = .5) {
    const o = x.createOscillator(), v = x.createOscillator(), vg = x.createGain(), g = x.createGain(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(430 * tom, t); o.frequency.linearRampToValueAtTime(780 * tom, t + d * .35); o.frequency.linearRampToValueAtTime(390 * tom, t + d);
    v.frequency.value = 7; vg.gain.value = 13; v.connect(vg).connect(o.frequency);
    [[700, 1500, 650, 5, 1], [1700, 2500, 1100, 7, .6]].forEach(([a, b, c, q, k]) => { const f = x.createBiquadFilter(), fg = x.createGain(); f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(a, t); f.frequency.linearRampToValueAtTime(b, t + d * .4); f.frequency.linearRampToValueAtTime(c, t + d); fg.gain.value = k; o.connect(f).connect(fg).connect(g); });
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p * 2, t + d * .2); g.gain.setValueAtTime(p * 2, t + d * .6); g.gain.linearRampToValueAtTime(.0001, t + d);
    g.connect(mestre); o.start(t); v.start(t); o.stop(t + d + .05); v.stop(t + d + .05);
  }
  const coracao = t => { nota(t, 75, .16, .9, 'sine', 42); nota(t + .2, 65, .2, .7, 'sine', 38); };
  const fogos = (t, n) => { for (let i = 0; i < n; i++) { const a = t + i * .42; nota(a, 500, .3, .07, 'sine', 1900); chiado(a + .32, .5, 2600, 500, .4, .6); nota(a + .32, 95, .25, .4, 'sine', 40); } };
  const T = {
    carta: t => chiado(t, .09, 3200, 900, .4, .9),
    cartas: t => { for (let i = 0; i < 12; i++) chiado(t + i * .1, .06, 3000, 1100, .26, .9); },
    embaralha: t => { for (let i = 0; i < 16; i++) chiado(t + i * .034, .035, 2400 + i * 90, 1500, .22, 1.3); },
    recolhe: t => { chiado(t, .22, 900, 2600, .26, .8); for (let i = 0; i < 4; i++) chiado(t + .2 + i * .13, .06, 3000, 1100, .2, .9); },
    tique: t => nota(t, 980, .045, .22, 'square', 900, 2500),
    tempo: t => { nota(t, 300, .16, .3, 'square', 210, 900); nota(t + .17, 210, .3, .3, 'square', 130, 900); },
    vez: t => { nota(t, 660, .12, .16, 'sine'); nota(t + .1, 880, .18, .16, 'sine'); },
    toque: t => nota(t, 520, .06, .13, 'sine', 700),
    nao: t => { nota(t, 190, .1, .2, 'square', 170, 700); nota(t + .11, 150, .15, .2, 'square', 130, 700); },
    fala: t => { nota(t, 430, .07, .2, 'triangle', 620); nota(t + .07, 620, .09, .16, 'triangle', 560); },
    cochicho: t => { [0, .12, .22].forEach(d => chiado(t + d, .09, 5200, 3600, .16, 1.2)); },
    provoca: t => { [560, 500, 560, 500, 440].forEach((f, i) => nota(t + i * .085, f, .07, .2, 'square', f * .86, 1500)); },
    sim: t => { nota(t, 523, .09, .2); nota(t + .09, 784, .16, .2); },
    nao2: t => { nota(t, 392, .1, .2); nota(t + .1, 262, .18, .2); },
    bateu: t => { batidaMesa(t); batidaMesa(t + .17); },
    virada: t => { chiado(t, .14, 700, 3600, .35); nota(t + .5, 440, .25, .2); nota(t + .62, 660, .4, .2); },
    viradaAvesso: t => { chiado(t, .14, 700, 3600, .35); nota(t + .55, 440, .3, .22); nota(t + 1.15, 700, .6, .22, 'triangle', 180); nota(t + 1.65, 330, .3, .22); nota(t + 1.8, 495, .5, .24); T.embaralha(t + 2.5); },
    encartar: t => { nota(t, 330, .07, .22, 'triangle', 300); chiado(t, .06, 2200, 900, .25); },
    faca: t => { chiado(t, .26, 700, 5200, .45, 1.6); chiado(t + .34, .24, 5200, 800, .4, 1.6); [3100, 4650].forEach(f => nota(t + .08, f, .5, .035, 'sine')); },
    tapa: t => { batidaMesa(t + .2); grave(t + .2, .85, .35); chiado(t + .2, .1, 2600, 500, .8, .5); nota(t + .3, 90, .3, .3, 'sine', 50); },
    tapinha: t => { [.2, .86].forEach((d, i) => { nota(t + d, i ? 240 : 170, .09, .45, 'sine', 90); chiado(t + d, .05, i ? 2600 : 1700, 600, .32, .7); }); },
    pancada1: t => { nota(t, 150, .1, .4, 'sine', 70); chiado(t, .05, 1200, 400, .22, .8); },
    pancada2: t => { nota(t, 135, .16, .7, 'sine', 55); chiado(t, .07, 1500, 350, .42, .7); },
    pancada3: t => { grave(t, .95, .4); chiado(t, .12, 2400, 300, .65, .6); nota(t + .02, 1250, .3, .06, 'sine', 900); },
    coracao: t => { nota(t, 72, .15, .55, 'sine', 42); nota(t + .19, 62, .18, .42, 'sine', 38); },
    lanca: t => chiado(t, .4, 500, 2600, .28, 1.4),
    splash: t => { chiado(t, .16, 1600, 260, .7, .6); nota(t, 210, .14, .5, 'sine', 70); [.06, .11, .17].forEach(d => chiado(t + d, .05, 2400, 900, .25, 1.2)); },
    chinelada: t => { chiado(t, .07, 3200, 900, .8, .7); nota(t, 260, .09, .5, 'sine', 110); },
    palmas: t => { for (let i = 0; i < 16; i++) chiado(t + i * .085 + Math.random() * .03, .045, 1900 + Math.random() * 1400, 900, .3 + Math.random() * .15, .9); },
    moeda: t => { nota(t, 988, .08, .16, 'square', 988, 4000); nota(t + .08, 1319, .32, .16, 'square', 1319, 4000); },
    decisivo: t => { grave(t, .8, .6); metal(t + .05, [196, 294], .35, .1); metal(t + .42, [220, 330], .9, .11); },
    embalo: t => { [392, 494, 587, 784].forEach((f, i) => nota(t + i * .07, f, .2, .17, 'square', f, 2200)); chiado(t, .6, 400, 2600, .22, .7); },
    cortar: t => espada(t, .25),
    cortarAlto: t => { espada(t, .5); espada(t + .09, .3); batidaMesa(t + .06); },
    encarte: t => { batidaMesa(t); nota(t + .06, 392, .18, .2, 'square', 392, 1800); nota(t + .16, 523, .18, .2, 'square', 523, 1800); nota(t + .26, 784, .45, .22, 'square', 784, 2200); },
    encarteSete: t => { batidaMesa(t); grave(t + .06, .85, .5); [392, 523, 659, 784].forEach((f, i) => nota(t + .1 + i * .08, f, .18, .2, 'square', f, 2000)); metal(t + .46, [392, 523, 659], .75, .1); },
    rele: t => { espada(t, .4); grave(t + .12, .9); metal(t + .2, [294, 370, 440], .22, .1); metal(t + .45, [392, 494, 587], .8, .12); },
    releFundo: t => { nota(t, 60, .5, .5, 'sawtooth', 240, 500); grave(t + .5, 1, .8); espada(t + .5, .5); metal(t + .55, [262, 330, 392], .2, .11); metal(t + .77, [330, 415, 494], .2, .11); metal(t + 1, [392, 494, 587, 784], 1.1, .11); },
    releCopas: t => { coracao(t); coracao(t + .5); grave(t + 1, 1, .9); [523, 659, 784, 1047, 1319].forEach((f, i) => nota(t + 1.05 + i * .09, f, .7, .2)); metal(t + 1.1, [262, 392, 523, 659], 1.4, .09); },
    gato: t => { miado(t + .1, 1, .9); miado(t + 1.25, 1.25, .5, .4); miado(t + 1.8, .85, 1.1, .5); [392, 370, 349, 330].forEach((f, i) => nota(t + 1.2 + i * .28, f, .26, .15, 'square', f, 1100)); },
    releFundoCopas: t => { nota(t, 45, 1.1, .6, 'sawtooth', 420, 700); coracao(t + .1); coracao(t + .55); grave(t + 1.1, 1, 1.4); grave(t + 1.28, .8); chiado(t + 1.1, 1.5, 3500, 220, .6, .5); metal(t + 1.2, [262, 330, 392, 523], .3, .1); metal(t + 1.55, [349, 440, 523, 698], .3, .1); metal(t + 1.9, [392, 523, 659, 784, 1047], 2, .1); fogos(t + 2.4, 3); },
    rodou: t => { [330, 415, 494, 659].forEach((f, i) => nota(t + i * .1, f, .35, .22)); chiado(t, .5, 500, 3200, .2, 1.4); },
    revelou: t => { T.cartas(t); metal(t + .1, [392, 494, 587], .25, .1); metal(t + .4, [523, 659, 784], .9, .1); },
    capote: t => { [440, 415, 392, 370].forEach((f, i) => metal(t + i * .24, [f * .75, f], i === 3 ? .9 : .2, .1)); grave(t + .72, .8); },
    fimMao: t => { nota(t, 392, .2, .2); nota(t + .14, 523, .4, .2); },
    thamires: t => { [523, 659, 784, 659, 1047].forEach((f, i) => nota(t + i * .11, f, .2, .18, 'square', f, 2600)); chiado(t + .5, .5, 500, 3000, .18, .7); },
    perdeu: t => { [392, 370, 330, 262].forEach((f, i) => nota(t + i * .24, f, .34, .2, 'triangle')); grave(t + .72, .5, .8); },
    campeao: t => { metal(t, [392, 494], .15, .1); metal(t + .18, [392, 494], .15, .1); metal(t + .36, [523, 659, 784], 1.2, .11); fogos(t + .8, 3); },
  };
  T.releFundoCopasGato = t => { T.releFundoCopas(t); miado(t + 3.4, 1, 1, .6); miado(t + 4.5, 1.3, .6, .5); miado(t + 5.1, .8, 1.3, .6); fogos(t + 3.8, 6); metal(t + 4.6, [392, 523, 659, 784, 1047], 2.2, .09); };
  return { ligar, volume, ctx: () => x, toca(k) { if (!x || !T[k] || !Loja.volume) return; try { T[k](x.currentTime + .02); } catch (e) { console.warn(e); } }, tem: k => k in T };
})();
