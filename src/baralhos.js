// ===== BARALHOS desenhados em SVG =====
const Baralhos = (() => {
  const F = {
    c: 'M0 9.5C-3 5-10 1-10-4.4-10-8-7.4-10-4.8-10-2.4-10-.8-8.6 0-6.4.8-8.6 2.4-10 4.8-10 7.4-10 10-8 10-4.4 10 1 3 5 0 9.5Z',
    o: 'M0-11.5C2.4-7 5.2-3.2 8.4 0 5.2 3.2 2.4 7 0 11.5-2.4 7-5.2 3.2-8.4 0-5.2-3.2-2.4-7 0-11.5Z',
    e: 'M0-11C3-5.6 10-2.4 10 3.2 10 6.4 7.6 8 5.2 8 3.3 8 1.7 7 .9 5.4 1.1 8 1.9 9.6 3.6 11H-3.6C-1.9 9.6-1.1 8-.9 5.4-1.7 7-3.3 8-5.2 8-7.6 8-10 6.4-10 3.2-10-2.4-3-5.6 0-11Z',
    p: 'M-4.7-5.9a4.7 4.7 0 1 0 9.4 0a4.7 4.7 0 1 0-9.4 0ZM-10 2a4.7 4.7 0 1 0 9.4 0a4.7 4.7 0 1 0-9.4 0ZM.6 2a4.7 4.7 0 1 0 9.4 0a4.7 4.7 0 1 0-9.4 0ZM-2.4-3V4H2.4V-3ZM-1 1C-1 6.4-1.8 9.4-3.6 11H3.6C1.8 9.4 1 6.4 1 1Z',
  };
  const NOME = { c: 'copas', o: 'ouros', p: 'paus', e: 'espadas' };
  const VALOR = { A: 'Ás', K: 'Rei', Q: 'Dama', J: 'Valete' };
  const POS = { 2: [[50, 30], [50, 110]], 3: [[50, 30], [50, 70], [50, 110]], 4: [[33, 30], [67, 30], [33, 110], [67, 110]],
    5: [[33, 30], [67, 30], [50, 70], [33, 110], [67, 110]], 6: [[33, 30], [67, 30], [33, 70], [67, 70], [33, 110], [67, 110]],
    7: [[33, 30], [67, 30], [50, 50], [33, 70], [67, 70], [33, 110], [67, 110]] };
  const naipe = (n, x, y, s, cor, extra = '') => `<path d="${F[n]}" transform="translate(${x} ${y}) scale(${s})" fill="${cor}" ${extra}/>`;
  const giro = g => g + `<g transform="rotate(180 50 70)">${g}</g>`;
  const txt = (t, x, y, s, cor, f, p = 800) => `<text x="${x}" y="${y}" font-size="${s}" fill="${cor}" text-anchor="middle" font-family="${f}" font-weight="${p}">${t}</text>`;

  // ----- figuras (meio corpo, espelhado) -----
  function chapeu(v, p, cow) {
    if (cow) return `<path d="M40 25C39 13 45 10 50 14 55 10 61 13 60 25Z" fill="${p.a}" stroke="${p.l}"/><path d="M40 21H60V25H40Z" fill="${p.b}"/><path d="M31 23C38 28 62 28 69 23 66 30 34 30 31 23Z" fill="${p.a}" stroke="${p.l}"/>`
      + (v === 'K' ? `<path d="M50 14.5l1.4 2.8 3 .4-2.2 2.1.6 3-2.8-1.5-2.8 1.5.6-3-2.2-2.1 3-.4Z" fill="${p.ouro}"/>` : v === 'Q' ? `<circle cx="60" cy="21" r="3.6" fill="${p.b}" stroke="${p.l}"/><circle cx="60" cy="21" r="1.2" fill="${p.ouro}"/>` : '');
    if (v === 'K') return `<path d="M39 27L36 13 43.5 19 50 9 56.5 19 64 13 61 27Z" fill="${p.ouro}" stroke="${p.l}"/><circle cx="36" cy="12.5" r="1.7" fill="${p.b}"/><circle cx="50" cy="8.5" r="1.9" fill="${p.b}"/><circle cx="64" cy="12.5" r="1.7" fill="${p.b}"/><path d="M39.3 23.5H60.7" stroke="${p.a}" stroke-width="1.6"/>`;
    if (v === 'Q') return `<path d="M39 27C39 21 43 18 45 20L50 12 55 20C57 18 61 21 61 27Z" fill="${p.ouro}" stroke="${p.l}"/><circle cx="50" cy="11.5" r="2" fill="${p.b}"/><circle cx="44" cy="23.6" r="1.1" fill="${p.a}"/><circle cx="50" cy="23.6" r="1.1" fill="${p.a}"/><circle cx="56" cy="23.6" r="1.1" fill="${p.a}"/>`;
    return `<path d="M38 27C35 17 46 12 64 19L61.5 27Z" fill="${p.a}" stroke="${p.l}"/><path d="M38 24H62.4V28H38Z" fill="${p.ouro}" stroke="${p.l}"/><path d="M60 20C70 17 73 11 72 6 66 8 60 12 58 18" fill="${p.b}" stroke="${p.l}"/>`;
  }
  function meioCorpo(v, n, p, cow) {
    const L = `stroke="${p.l}" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"`;
    let g = '';
    if (v === 'Q') g += `<path d="M38 27C32 40 36 52 40 56H60C64 52 68 40 62 27Z" fill="${p.cab}"/>`;
    else g += `<path d="M39 26C36 35 37 43 39.5 45H60.5C63 43 64 35 61 26Z" fill="${p.cab}"/>`;
    g += `<path d="M21 71C22 56 32 50 42 47.5H58C68 50 78 56 79 71Z" fill="${p.a}"/>`;
    g += `<path d="M27 71C28 62 31 57 35 53M73 71C72 62 69 57 65 53" fill="none" stroke="${p.ouro}" stroke-width="2.2"/>`;
    g += [[28.5, 64], [71.5, 64], [33, 58], [67, 58]].map(([x, y]) => naipe(n, x, y, .16, p.ouro, 'stroke="none"')).join('');
    g += `<path d="M42 47.5L50 71 58 47.5Z" fill="${p.b}"/><path d="M47 62H53M46 57H54M44.6 52H55.4" stroke="${p.ouro}"/>`;
    g += `<path d="M45 42H55V48.5L50 53 45 48.5Z" fill="${p.pele}"/>`;
    g += `<path d="M41 28C41 41 45 46.5 50 46.5 55 46.5 59 41 59 28 57 25 43 25 41 28Z" fill="${p.pele}"/>`;
    if (v === 'K') g += `<path d="M41 33C40.5 47 46 53 50 54 54 53 59.500 47 59 33 57 39 54 39.500 50 38.500 46 39.500 43 39 41 33Z" fill="${p.cab}"/><path d="M47.500 42.300Q50 43.600 52.500 42.300" stroke="${p.b}" stroke-width="1.300" fill="none"/>`;
    else g += `<path d="M47.6 41.6Q50 ${v === 'Q' ? 43.8 : 42.6} 52.4 41.6" stroke="${p.boca}" stroke-width="1.7" fill="none"/>`;
    if (v === 'J') g += `<path d="M46 39.4Q50 37.6 54 39.4" stroke="${p.cab}" stroke-width="1.2" fill="none"/>`;
    g += `<path d="M44 31.4Q46 30 48 31.4M52 31.4Q54 30 56 31.4" stroke="${p.cab}" stroke-width="1.1" fill="none"/><circle cx="46.2" cy="33.7" r="1.05" fill="${p.l2}" stroke="none"/><circle cx="53.8" cy="33.7" r="1.05" fill="${p.l2}" stroke="none"/><path d="M50 33.5L49 37.4H50.6" fill="none" stroke-width=".8"/>`;
    g += chapeu(v, p, cow);
    if (v === 'K') g += `<path d="M71.6 20L74 14 76.400 20V54H71.600Z" fill="${p.aco}"/><path d="M67.500 54H80.500V57H67.500Z" fill="${p.ouro}"/><path d="M72.600 57H75.400V64H72.600Z" fill="${p.b}"/><circle cx="74" cy="60.500" r="3.400" fill="${p.pele}"/>`;
    if (v === 'Q') g += `<path d="M71 62C71 52 73 46 73 38" fill="none" stroke="${p.verde}" stroke-width="1.8"/><path d="M72.6 50C77 49 78 46 78 44 74 44.500 72.600 47 72.600 50Z" fill="${p.verde}"/><g fill="${p.b}">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="73" cy="29.800" rx="3" ry="4.200" transform="rotate(${a} 73 34)"/>`).join('')}</g><circle cx="73" cy="34" r="2.200" fill="${p.ouro}"/><circle cx="71.200" cy="61" r="3.300" fill="${p.pele}"/>`;
    if (v === 'J') g += `<path d="M73 14V66" stroke="${p.cabo}" stroke-width="2.4"/><path d="M73 8L77 17 73 21 69 17Z" fill="${p.aco}"/><path d="M74.300 23C80 22 82 28 80 34 78 31 76.500 30.500 74.300 31Z" fill="${p.aco}"/><circle cx="73" cy="58" r="3.300" fill="${p.pele}"/>`;
    return `<g ${L}>${g}</g>`;
  }
  function figura(v, n, p, cow) {
    const id = 'k' + Math.random().toString(36).slice(2, 8);
    const m = `<g clip-path="url(#${id})">${meioCorpo(v, n, p, cow)}</g>`;
    return `<clipPath id="${id}"><path d="M20 0H80V70H20Z"/></clipPath><rect x="20" y="8" width="60" height="124" rx="3" fill="${p.quadro}" stroke="${p.moldura}" stroke-width="1"/>`
      + giro(naipe(n, 29, 20, .5, p.pip)) + giro(m) + `<path d="M21 70H79" stroke="${p.ouro}" stroke-width="2"/>`;
  }
  // ----- cantos -----
  const cantos = (v, n, cor, f, tam = 19) => giro(txt(v, 11, 19, tam, cor, f) + naipe(n, 11, 29.5, .52, cor));
  const pips = (v, n, cor, s, extra) => POS[v].map(([x, y]) => `<g${y > 70 ? ` transform="rotate(180 ${x} ${y})"` : ''}>${naipe(n, x, y, s, cor, extra)}</g>`).join('');
  const SERIF = "Rockwell,'Roboto Slab','Noto Serif',Georgia,serif", SANS = "Figtree,system-ui,sans-serif", LETRA = "Shrikhand,Georgia,serif";
  const verm = n => n === 'c' || n === 'o';

  const E = {
    faroeste: { nome: 'Velho oeste', papel: '#e6d3aa', borda: '#b89a66',
      grao: `<path d="M0 0H100V140H0Z" fill="none" stroke="#a27a3e" stroke-opacity=".34" stroke-width="11"/><path d="M8 92Q20 96 17 108M83 22Q92 30 88 41M60 128Q70 122 78 129" stroke="#a27a3e" stroke-opacity=".3" fill="none"/>`,
      cor: n => verm(n) ? '#b3271e' : '#231f1c',
      pal: n => verm(n) ? { a: '#a5281f', b: '#e0a243', ouro: '#e9c778' } : { a: '#28476a', b: '#b98035', ouro: '#e2c081' },
      base: { l: '#231c16', l2: '#231c16', cab: '#4a2c1a', pele: '#edc79c', boca: '#8c2a20', aco: '#c9c4b4', verde: '#4c6133', cabo: '#6d4526', quadro: '#efe0bd', moldura: '#8d6f3f' },
      face(v, n) { const c = this.cor(n);
        if (v === 'A') return `<circle cx="50" cy="70" r="27" fill="none" stroke="${c}" stroke-width="1"/><circle cx="50" cy="70" r="24" fill="none" stroke="${c}" stroke-width="2.4" stroke-dasharray="1.5 3"/>` + naipe(n, 50, 70, 1.7, c) + cantos(v, n, c, SERIF);
        if (POS[v]) return pips(v, n, c, .88) + cantos(v, n, c, SERIF);
        return figura(v, n, { ...this.base, ...this.pal(n), pip: c }, true) + cantos(v, n, c, SERIF); },
      verso: () => `<path d="M0 0H100V140H0Z" fill="#e6d3aa"/><path d="M7 7H93V133H7Z" fill="#8f2a20"/>${[...Array(13)].map((_, i) => `<path d="M7 ${2 + i * 11}L93 ${-18 + i * 11}" stroke="#e6d3aa" stroke-width="${i % 2 ? 1.4 : 3.4}"/>`).join('')}<path d="M7 7H93V133H7Z" fill="none" stroke="#5d1a13" stroke-width="2"/><circle cx="50" cy="70" r="19" fill="#e6d3aa" stroke="#5d1a13" stroke-width="2"/><path d="M50 55l4.300 9.200 10 1.200-7.400 6.900 2 9.900L50 77.300l-8.900 4.900 2-9.900-7.400-6.900 10-1.200Z" fill="#8f2a20"/>` },
    classico: { nome: 'Clássico', papel: '#fff', borda: '#c9ced6', cor: n => verm(n) ? '#d8232f' : '#15171c',
      pal: n => verm(n) ? { a: '#d8232f', b: '#2557a8' } : { a: '#2557a8', b: '#d8232f' },
      base: { l: '#15171c', l2: '#15171c', cab: '#d99a2b', pele: '#ffe3cb', boca: '#d8232f', ouro: '#ffd23f', aco: '#dfe6ee', verde: '#2f8b4a', cabo: '#9a6a34', quadro: '#fffdf4', moldura: '#2557a8' },
      face(v, n) { const c = this.cor(n); if (v === 'A') return naipe(n, 50, 70, 2, c) + cantos(v, n, c, SANS); if (POS[v]) return pips(v, n, c, .95) + cantos(v, n, c, SANS);
        return figura(v, n, { ...this.base, ...this.pal(n), pip: c }) + cantos(v, n, c, SANS); },
      verso: () => `<path d="M0 0H100V140H0Z" fill="#fff"/><rect x="7" y="7" width="86" height="126" rx="4" fill="#1f56ad"/>${[...Array(40)].map((_, i) => `<path d="M${14.500 + (i % 5) * 17.750} ${11 + (i / 5 | 0) * 15.200}l6.500 6.500-6.500 6.500-6.500-6.500Z" fill="none" stroke="#fff" stroke-width="1.500"/><circle cx="${14.500 + (i % 5) * 17.750}" cy="${17.500 + (i / 5 | 0) * 15.200}" r="1.700" fill="#fff"/>`).join('')}` },
    emblemas: { nome: 'Emblemas', papel: '#fdfdfb', borda: '#c8cedb', cor: n => verm(n) ? '#dc2433' : '#17204f',
      face(v, n) { const c = this.cor(n), t = `fill="none" stroke="${c}" stroke-width="2.400" stroke-linejoin="round" stroke-linecap="round"`; let m;
        if (POS[v]) m = pips(v, n, c, .9);
        if (v === 'A') m = verm(n) ? naipe(n, 50, 70, 1.500, c) + giroH(`<path d="M33 66C24 62 18 55 16 47 25 50 33 54 37 60M33 73C26 72 20 68 17.500 62M35 80C29 80 24 78 21 73" ${t}/>`)
          : naipe(n, 50, 66, 1.500, c) + giroH(`<path d="M46 98C32 97 22 87 21 71" ${t}/>` + [[23, 84, -35], [28.500, 91, -55], [36, 97, -75], [21.500, 75, -10]].map(([x, y, a]) => `<ellipse cx="${x - 3}" cy="${y}" rx="2.200" ry="5" transform="rotate(${a} ${x - 3} ${y})" fill="${c}"/>`).join(''));
        if (v === 'J') m = `<path d="M50 38C58 45 68 46 74 46 75 74 68 92 50 102 32 92 25 74 26 46 32 46 42 45 50 38Z" ${t}/><path d="M50 45C57 50 63 51.500 68 52 68 73 63 87 50 95 37 87 32 73 32 52 37 51.500 43 50 50 45Z" fill="${c}" fill-opacity=".12"/>` + naipe(n, 50, 70, 1.250, c);
        if (v === 'Q') m = `<path d="M50 70V106M50 96C41 96 36 90 35 83 43 83 49 88 50 96ZM50 90C59 90 64 84 65 77 57 77 51 82 50 90Z" ${t}/><path d="M34 44C40 44 44 47 50 38 56 47 60 44 66 44 67 60 60 70 50 70 40 70 33 60 34 44Z" ${t}/>` + naipe(n, 50, 56, .72, c);
        if (v === 'K') m = `<path d="M50 28L55.500 37V84H44.500V37ZM50 38V78M34 84H66V90H34ZM47 90H53V104H47Z" ${t}/><circle cx="50" cy="108.500" r="4.200" ${t}/><path d="M34 58C27 62 25 70 28 77M66 58C73 62 75 70 72 77" ${t}/>` + `<circle cx="50" cy="60" r="12.500" fill="#fdfdfb"/>` + naipe(n, 50, 60, 1, c);
        return m + cantos(v, n, c, SANS); },
      verso: () => `<path d="M0 0H100V140H0Z" fill="#fdfdfb"/><rect x="7" y="7" width="86" height="126" rx="5" fill="#17204f"/>${[...Array(28)].map((_, i) => { const x = 18 + (i % 4) * 21.300, y = 17 + (i / 4 | 0) * 17.700; return `<g fill="none" stroke="#fff" stroke-width="1.400"><circle cx="${x}" cy="${y}" r="6.800"/><path d="M${x - 6.800} ${y}Q${x} ${y - 5} ${x + 6.800} ${y}Q${x} ${y + 5} ${x - 6.800} ${y}Z"/></g>`; }).join('')}` },
    gigante: { nome: 'Letra gigante', papel: '#fff', borda: '#bfc3c9', cor: n => verm(n) ? '#e01f26' : '#0c0c0d',
      face(v, n) { const c = this.cor(n);
        const topo = txt(v, 27, 48, 52, c, SANS, 900) + naipe(n, 70, 28, 1.150, c);
        if (v === 'A') return txt(v, 27, 48, 52, c, SANS, 900) + `<g transform="rotate(-14 66 98)">${naipe(n, 66, 98, 3.900, c)}</g>`;
        if (POS[v]) return topo + naipe(n, 55, 98, 3, c);
        const p = { l: '#0c0c0d', l2: '#0c0c0d', cab: verm(n) ? '#8a4b1f' : '#2a2320', pele: '#ffdcc0', boca: '#e01f26', ouro: '#ffc629', aco: '#d9dee5', verde: '#2f8b4a', cabo: '#80552a', ...(verm(n) ? { a: '#e01f26', b: '#1c4f9c' } : { a: '#1c4f9c', b: '#e01f26' }) };
        return topo + `<svg x="8" y="54" width="86" height="84" viewBox="20 5 60 66">${meioCorpo(v, n, p)}</svg>`; },
      verso: () => `<path d="M0 0H100V140H0Z" fill="#fff"/><rect x="6" y="6" width="88" height="128" rx="4" fill="#d3222a"/>${[...Array(54)].map((_, i) => naipe(['c', 'p', 'o', 'e'][(i + (i / 6 | 0)) % 4], 14.500 + (i % 6) * 14.200, 15 + (i / 6 | 0) * 13.800, .42, '#fff')).join('')}` },
    noite: { nome: 'Noite dourada', papel: '#121314', borda: '#3b3426', cor: n => verm(n) ? '#d0703a' : '#f0c265',
      pal: n => verm(n) ? { a: '#8e2f2c', b: '#1f6468', pip: '#d0703a' } : { a: '#1f6468', b: '#8e2f2c', pip: '#f0c265' },
      base: { l: '#e2b45c', l2: '#121314', cab: '#3a2a1c', pele: '#e8bf8c', boca: '#8e2f2c', ouro: '#e2b45c', aco: '#8fa7a5', verde: '#4d8a63', cabo: '#7c5a2c', quadro: '#1b1c1d', moldura: '#e2b45c' },
      face(v, n) { const c = this.cor(n);
        if (v === 'A') return `<path d="M50 34L77 70 50 106 23 70Z" fill="none" stroke="${c}" stroke-width="1.400"/><path d="M50 27L82 70 50 113 18 70Z" fill="none" stroke="${c}" stroke-width=".7"/>` + naipe(n, 50, 70, 1.500, c) + cantos(v, n, c, SERIF);
        if (POS[v]) return pips(v, n, c, .92) + cantos(v, n, c, SERIF);
        return figura(v, n, { ...this.base, ...this.pal(n) }) + cantos(v, n, c, SERIF); },
      verso: () => `<path d="M0 0H100V140H0Z" fill="#17474b"/><g stroke="#e2b45c" fill="none"><rect x="7" y="7" width="86" height="126" rx="4" stroke-width="1.600"/><rect x="11" y="11" width="78" height="118" rx="2" stroke-width=".7"/>${[...Array(24)].map((_, i) => `<path d="M50 70L50 ${i % 2 ? 26 : 16}" transform="rotate(${i * 15} 50 70)" stroke-width="${i % 2 ? .8 : 1.500}"/>`).join('')}</g><circle cx="50" cy="70" r="16" fill="#17474b" stroke="#e2b45c" stroke-width="1.600"/>` + naipe('e', 50, 70, .9, '#e2b45c') },
    brasa: { nome: 'Brasa', papel: '#0b0b0c', borda: '#4a2317', cor: n => verm(n) ? '#ff4a38' : '#ffa52e',
      face(v, n) { const c = this.cor(n), o = verm(n) ? '#ffa52e' : '#ff4a38', ex = `stroke="${c}" stroke-width="2" fill-opacity=".24"`; let m;
        if (POS[v]) m = POS[v].map(([x, y]) => `<g${y > 70 ? ` transform="rotate(180 ${x} ${y})"` : ''}>${naipe(n, x, y, .86, c, ex)}</g>`).join('');
        else if (v === 'A') m = naipe(n, 50, 70, 2.300, c, `stroke="${c}" stroke-width="1" fill-opacity=".2"`) + naipe(n, 50, 70, 1.350, c);
        else { const q = { K: 8, Q: 6, J: 4 }[v];
          m = `<g fill="none" stroke="${c}" stroke-width="1.500">${[...Array(q)].map((_, i) => `<path d="M50 70C40 52 42 40 50 27 58 40 60 52 50 70Z" transform="rotate(${i * 360 / q} 50 70)" stroke="${i % 2 ? o : c}"/>`).join('')}<circle cx="50" cy="70" r="45" stroke-dasharray="2 5"/></g><circle cx="50" cy="70" r="22" fill="#0b0b0c" stroke="${o}" stroke-width="2.400"/>` + txt(v, 50, 82.500, 35, c, LETRA, 400); }
        return m + cantos(v, n, c, LETRA, 18).replaceAll('font-weight="800"', 'font-weight="400"'); },
      verso: () => `<path d="M0 0H100V140H0Z" fill="#0b0b0c"/><g fill="none" stroke-width="1.800">${[...Array(7)].map((_, i) => `<path d="M50 ${14 + i * 8}L${86 - i * 5} 70 50 ${126 - i * 8} ${14 + i * 5} 70Z" stroke="${i % 2 ? '#ffa52e' : '#ff4a38'}"/>`).join('')}<rect x="7" y="7" width="86" height="126" rx="4" stroke="#ff4a38"/></g>` },
  };
  function giroH(g) { return g + `<g transform="translate(100 0) scale(-1 1)">${g}</g>`; }
  const guarda = {};
  const V = {};                                             // versos: um por baralho e mais os avulsos
  const daCarta = (carta, est) => guarda[est + carta] || (guarda[est + carta] = `<svg viewBox="0 0 100 140" aria-hidden="true"><path d="M0 0H100V140H0Z" fill="${E[est].papel}"/>${E[est].grao || ''}${E[est].face(carta[0], carta[1])}</svg>`);
  // o verso vira uma imagem pronta: o navegador pinta uma vez só e reaproveita em todas as cartas
  const doVerso = k => guarda['v' + k] || (guarda['v' + k] = `<img alt="" draggable="false" decoding="sync" src="data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 100 140">${V[k].verso()}</svg>`)}">`);
  const nome = c => `${VALOR[c[0]] || c[0]} de ${NOME[c[1]]}`;
  const icone = (n, cls = '') => `<svg class="np ${n === 'c' || n === 'o' ? 'verm' : 'pret'} ${cls}" viewBox="-12 -12 24 24" aria-hidden="true"><path d="${F[n]}"/></svg>`;
  return { E, V, F, NOME, daCarta, doVerso, nome, icone, naipe, giro, giroH, txt, pips, cantos, POS, verm };
})();
