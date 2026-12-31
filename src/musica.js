// ===== MÚSICA: três temas próprios, tocados por instrumentos sintetizados =====
// Cada tema é montado uma vez, fora da tela, e vira um trecho que se repete sem emenda.
const Musica = (() => {
  const SR = 32000, hz = m => 440 * 2 ** ((m - 69) / 12);
  // acordes: [baixo, quinta do baixo, notas...]
  const AC = { C7M: [48, 43, 52, 55, 59, 64], A7: [45, 40, 55, 58, 61, 64], Dm7: [50, 45, 53, 57, 60, 65], G7: [43, 50, 53, 59, 64], Em7: [40, 47, 55, 59, 62, 67], F7M: [41, 48, 57, 60, 64, 67], Fm6: [41, 48, 56, 60, 62, 65], C6: [48, 43, 52, 57, 60, 64],
    G: [43, 50, 67, 71, 74, 79], C: [48, 43, 67, 72, 76, 79], Cm: [48, 43, 67, 72, 75, 79], D7: [50, 45, 66, 69, 72, 78], E7: [40, 47, 68, 71, 74, 80], Am: [45, 40, 69, 72, 76, 81], A7m: [45, 40, 67, 73, 76, 81],
    am: [45, 40, 57, 60, 64, 69], amG: [43, 40, 57, 60, 64, 69], dm: [50, 45, 57, 62, 65, 69], e7: [40, 47, 56, 62, 64, 68], fM: [41, 48, 57, 60, 65, 69], b7: [47, 42, 57, 63, 66, 71] };
  // melodias: por compasso, "passo:nota:duração" em semicolcheias
  const TEMAS = {
    lobby: { bpm: 88, suingue: .12, acordes: 'C7M A7 Dm7 G7 Em7 A7 Dm7 G7 F7M Fm6 Em7 A7 Dm7 G7 C6 G7', voz: 'flauta',
      mel: '2:76:4 6:74:2 8:71:6|4:70:2 6:73:2 8:76:6|2:77:4 6:76:2 8:72:6|4:71:2 6:74:2 8:69:4 12:67:4|2:71:4 6:74:2 8:79:6|4:76:2 6:73:2 8:70:6|2:69:2 4:72:2 6:77:2 8:76:4 12:74:4|0:71:12|2:72:2 4:76:2 6:81:6 12:79:4|2:80:4 6:77:2 8:74:6|2:79:4 6:76:2 8:71:6|4:73:2 6:76:2 8:79:4 12:77:4|2:76:2 4:74:4 8:69:6|2:71:2 4:74:2 6:77:4 10:76:2 12:74:4|0:72:12|' },
    vitoria: { bpm: 126, suingue: .06, acordes: 'G G C D7 G E7 Am,D7 G C Cm G E7 A7m D7 G D7', voz: 'sanfona',
      mel: '0:74:2 2:79:2 4:83:3 7:81:1 8:79:2 10:74:2 12:76:2 14:79:2|0:83:3 3:83:1 4:86:4 10:83:2 12:81:2 14:79:2|0:84:3 3:83:1 4:81:2 6:79:2 8:76:4 12:79:4|0:81:2 2:78:2 4:74:4 10:76:2 12:78:2 14:81:2|0:74:2 2:79:2 4:83:3 7:81:1 8:79:2 10:74:2 12:76:2 14:79:2|0:80:3 3:83:1 4:88:4 10:86:2 12:83:2 14:80:2|0:81:2 2:84:2 4:88:4 8:86:2 10:84:2 12:81:2 14:78:2|0:79:4 4:83:2 6:86:2 8:91:6|0:88:4 4:84:2 6:88:2 8:91:4 12:88:4|0:87:4 4:84:2 6:87:2 8:91:4 12:87:4|0:86:4 4:83:2 6:86:2 8:91:4 12:86:4|0:83:2 2:80:2 4:83:2 6:86:2 8:88:7|0:85:2 2:88:2 4:85:2 6:81:2 8:79:4 12:81:4|0:78:2 2:81:2 4:84:2 6:81:2 8:78:4 12:74:4|0:79:2 4:79:2 8:83:2 10:86:2 12:91:3|0:90:2 2:86:2 4:84:2 6:81:2 8:78:2 10:81:2 12:84:2 14:78:2' },
    derrota: { bpm: 69, suingue: .3, acordes: 'am dm e7 am amG fM b7 e7 dm am e7 am,e7', voz: 'trombone',
      mel: '0:76:4 4:75:2 6:74:2 8:72:6|2:74:4 6:72:2 8:69:6|2:71:3 5:68:3 8:64:6|0:72:4 4:71:2 6:69:2 8:64:7|0:76:4 4:75:2 6:74:2 8:72:6|2:77:4 6:76:2 8:72:6|2:75:4 6:71:2 8:69:3 11:66:4|0:68:4 6:71:2 8:64:7|2:77:3 5:74:3 8:69:6|2:76:3 5:72:3 8:69:6|0:71:3 3:72:1 4:71:2 6:68:2 8:64:6|0:69:10' },
  };
  async function montar(k) {
    const T = TEMAS[k], passo = 60 / T.bpm / 4, comp = passo * 16, ac = T.acordes.split(' '), dur = comp * ac.length, cauda = 2.5;
    const x = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil((dur + cauda) * SR), SR);
    const seco = x.createGain(), sala = x.createConvolver(), molhado = x.createGain(), ir = x.createBuffer(1, SR * 1.4, SR), di = ir.getChannelData(0);
    for (let i = 0; i < di.length; i++) di[i] = (Math.random() * 2 - 1) * (1 - i / di.length) ** 3.2; sala.buffer = ir; molhado.gain.value = k === 'vitoria' ? .1 : .2; seco.connect(x.destination); seco.connect(sala).connect(molhado).connect(x.destination);
    // cordas e percussão são somadas direto numa faixa só: muito mais leve do que uma fonte de som para cada batida
    const faixa = x.createBuffer(1, Math.ceil((dur + cauda) * SR), SR), fx = faixa.getChannelData(0), batidas = {};
    const soma = (t, a, p) => { const i0 = Math.round(t * SR), n = Math.min(a.length, fx.length - i0); for (let i = 0; i < n; i++) fx[i0 + i] += a[i] * p; };
    const em = (c, p) => c * comp + p * passo + (p % 2 ? passo * T.suingue : 0);
    const cordas = {};                                     // corda dedilhada (Karplus-Strong), uma vez por nota
    const corda = (m, brilho) => cordas[m] || (cordas[m] = (() => {
      const f = hz(m), n = Math.floor(SR * (brilho ? .5 : 1.7)), d = new Float32Array(n), per = SR / f, N = Math.floor(per - .5), fr = per - .5 - N, l = new Float32Array(N + 1); let u = 0;
      for (let i = 0; i <= N; i++) { u += ((Math.random() * 2 - 1) - u) * (brilho ? .85 : .5); l[i] = u; }
      const g = .5 * (brilho ? .985 : .9965); let i0 = 0, ant = 0; for (let i = 0; i < n; i++) { const j = (i0 + 1) % (N + 1), v = l[i0] * fr + l[j] * (1 - fr); d[i] = v * Math.min(1, (n - i) / 900); l[i0] = g * (v + ant); ant = v; i0 = j; } return d;
    })());
    const dedo = (t, m, p, brilho) => soma(t, corda(m, brilho), p);
    const tom = (t, d, m, p, tipo, corte, o = {}) => {
      const a = x.createOscillator(), g = x.createGain(), f = x.createBiquadFilter(), at = o.at || .02; a.type = tipo; a.detune.value = o.des || 0; a.frequency.setValueAtTime(hz(o.de || m), t); if (o.de) a.frequency.exponentialRampToValueAtTime(hz(m), t + .09); else a.frequency.setValueAtTime(hz(m), t);
      if (o.vib) { const v = x.createOscillator(), vg = x.createGain(); v.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(o.vib, t + Math.min(d, .45)); v.connect(vg).connect(a.detune); v.start(t); v.stop(t + d + .3); }
      f.type = 'lowpass'; f.frequency.setValueAtTime(corte, t); if (o.wah) { f.Q.value = 4; f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(corte, t + d * .4); f.frequency.linearRampToValueAtTime(480, t + d); }
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p, t + at); g.gain.setValueAtTime(p, t + Math.max(at, d - .04)); g.gain.linearRampToValueAtTime(0, t + d + (o.sol || .12)); a.connect(f).connect(g).connect(seco); a.start(t); a.stop(t + d + .35);
    };
    // chocalho, tamborim, vassourinha: ruído filtrado; três variações de cada para não soar repetido
    const chia = (t, d, freq, p, q = 1) => {
      const k2 = [d, freq, q].join(), l = batidas[k2] ||= [0, 1, 2].map(() => { const n = Math.floor(SR * (d + .02)), o = new Float32Array(n), w = 2 * Math.PI * Math.min(freq, SR * .45) / SR, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0; let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
        for (let i = 0; i < n; i++) { const r = Math.random() * 2 - 1, y = b0 * (r - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = r; y2 = y1; y1 = y; o[i] = y * Math.exp(-7 * i / SR / d) * Math.min(1, i / 20) * Math.min(1, (n - i) / 60); } return o; });
      soma(t, l[Math.random() * 3 | 0], p);
    };
    const surdo = (t, p, f = 62) => soma(t, batidas['s' + f] ||= (() => { const n = Math.floor(SR * .5), o = new Float32Array(n); let a = 0; for (let i = 0; i < n; i++) { const s = i / SR; a += 6.2832 * f * (1 + .7 * Math.exp(-s / .02)) / SR; o[i] = Math.sin(a) * Math.exp(-s / .11) * Math.min(1, i / 60) * Math.min(1, (n - i) / 400); } return o; })(), p);
    for (const [c, par] of ac.entries()) {
      await new Promise(ok => setTimeout(ok, 12));       // um compasso por vez, para a tela não engasgar
      const [a1, a2 = a1] = par.split(','), acorde = p => AC[p < 8 ? a1 : a2], viola = (p, f, brilho) => acorde(p).slice(2).forEach((m, i) => dedo(em(c, p) + i * .007, m, f, brilho)), baixo = (p, q, d, f) => tom(em(c, p), d * passo, acorde(p)[q], f, 'triangle', 700, { at: .012 });
      if (k === 'lobby') {
        (c % 2 ? [2, 5, 8, 11, 14] : [0, 3, 6, 10, 13]).forEach((p, i) => viola(p, i % 2 ? .15 : .19)); baixo(0, 0, 5, .3); baixo(6, 1, 1.5, .2); baixo(8, 1, 5, .26); baixo(14, 0, 1.5, .18);
        for (let p = 0; p < 16; p++) chia(em(c, p), .05, 7500, p % 4 === 2 ? .05 : .022, .8); [3, 6, 10, 12].forEach(p => c % 2 && chia(em(c, p), .03, 1900, .09, 9)); surdo(em(c, 8), .1); surdo(em(c, 0), .05);
      } else if (k === 'vitoria') {
        [0, 3, 4, 6, 7, 10, 12, 14, 15].forEach(p => viola(p, .13, true)); baixo(0, 0, 3, .3); baixo(4, 1, 3, .3); baixo(8, 0, 3, .3); baixo(12, 1, 2, .3); baixo(14, 0, 1.5, .24);
        surdo(em(c, 4), .5); surdo(em(c, 12), .55); surdo(em(c, 0), .18, 84); surdo(em(c, 8), .18, 84); if (c % 4 === 3) [13, 14, 15].forEach(p => surdo(em(c, p), .22, 110));
        [0, 2, 4, 5, 7, 9, 11, 12, 14].forEach(p => { chia(em(c, p), .035, 2600, .2, 5); }); for (let p = 0; p < 16; p++) chia(em(c, p), .04, 8500, p % 4 === 0 ? .1 : p % 2 ? .045 : .06, .7);
        [[0, 1], [3, 0], [6, 1], [8, 1], [11, 0], [14, 0]].forEach(([p, alto]) => tom(em(c, p), .03, alto ? 93 : 88, .045, 'square', 5000, { at: .002, sol: .09 }));
      } else {
        const n = acorde(0).slice(2), n2 = acorde(8).slice(2); [0, 1, 2, 3].forEach((i, j) => dedo(em(c, 2 + j * 2), (j < 3 ? n : n2)[i % 4], .26)); [3, 2, 1].forEach((i, j) => dedo(em(c, 10 + j * 2), n2[i], .22)); baixo(0, 0, 7, .34); baixo(8, 1, 6, .28);
        [4, 12].forEach(p => chia(em(c, p), .22, 3800, .05, .5)); [0, 6, 8, 14].forEach(p => chia(em(c, p), .06, 6500, .02, .6)); if (c % 4 === 3) surdo(em(c, 12), .2, 55);
      }
    }
    T.mel.split('|').forEach((b, c) => b && b.split(' ').forEach(z => {
      const [p, m, d] = z.split(':').map(Number), t = em(c, p), s = d * passo * .94;
      if (T.voz === 'flauta') { tom(t, s, m, .15, 'sine', 4000, { at: .05, vib: 9 }); tom(t, s, m + 12, .016, 'sine', 5000, { at: .06, vib: 9 }); chia(t, .06, hz(m) * 2, .03, 3); }
      else if (T.voz === 'sanfona') { tom(t, s * .85, m, .05, 'sawtooth', 2600, { des: 7 }); tom(t, s * .85, m, .05, 'sawtooth', 2600, { des: -7 }); tom(t, s * .85, m - 12, .035, 'square', 1800); }
      else { tom(t, s, m - 12, .15, 'sawtooth', 1500, { de: m - 13.500, at: .05, vib: d > 3 ? 28 : 0, wah: true, sol: .16 }); }
    }));
    const sf = x.createBufferSource(); sf.buffer = faixa; sf.connect(seco); sf.start(0);
    const b = await x.startRendering(), d = b.getChannelData(0), n = Math.round(dur * SR), saida = Som.ctx().createBuffer(1, n, SR), o = saida.getChannelData(0); o.set(d.subarray(0, n));
    for (let i = n; i < d.length; i++) o[i - n] += d[i];                 // a cauda volta para o começo: a repetição não tem emenda
    let pico = 0, e2 = 0; for (let i = 0; i < n; i++) { pico = Math.max(pico, Math.abs(o[i])); e2 += o[i] * o[i]; } const g = Math.min(.92 / pico, .13 / Math.sqrt(e2 / n)); for (let i = 0; i < n; i++) o[i] *= g; return saida;
  }
  const prontas = {}; let atual = null, som = null, saida = null;
  function volume(v) { const x = Som.ctx(); if (saida && x) saida.gain.setTargetAtTime((v / 100) ** 1.6 * .9, x.currentTime, .05); }
  function parar(ms) { if (!som) return; const { s, g } = som, x = Som.ctx(), t = x.currentTime; som = null; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + ms / 1000); s.stop(t + ms / 1000 + .05); }
  // troca o tema com uma passagem suave; null deixa só os sons do jogo
  function toca(k) {
    const x = Som.ctx(); if (!x || k === atual) return; atual = k; parar(k ? 500 : 900); if (!k) return;
    (prontas[k] ||= montar(k)).then(b => {
      if (atual !== k || som) return; if (!saida) { saida = x.createGain(); saida.gain.value = 0; saida.connect(x.destination); volume(Loja.musica); }
      const s = x.createBufferSource(), g = x.createGain(), t = x.currentTime; s.buffer = b; s.loop = true; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (k === 'lobby' ? 1.6 : .25)); s.connect(g).connect(saida); s.start(); som = { s, g, k };
    }).catch(e => { delete prontas[k]; console.warn('musica', e.message); });
  }
  // deixa pronto antes da hora, para a música do fim entrar sem atraso
  const preparar = k => { if (Som.ctx()) prontas[k] ||= montar(k).catch(e => { delete prontas[k]; throw e; }); };
  return { toca, volume, montar, preparar, get tocando() { return som && som.k; } };
})();
