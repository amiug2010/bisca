// ===== MAIS BARALHOS: Pixel, Rubi e Caveiras, e os versos alternativos =====
(() => {
  const { E, V, naipe, giro, giroH, txt, pips, cantos, POS, verm } = Baralhos, SANS = 'Figtree,system-ui,sans-serif', SLAB = "Rockwell,'Roboto Slab','Noto Serif',Georgia,serif";
  const f1 = n => +n.toFixed(1), vezes = (n, f) => [...Array(n)].map((_, i) => f(i)).join('');
  const quatro = g => { const h = giroH(g); return h + `<g transform="translate(0 140) scale(1 -1)">${h}</g>`; };

  // ---------- PIXEL ----------
  const N = {
    c: '.##...##.|####.####|#########|#########|#########|.#######.|..#####..|...###...|....#....',
    o: '....#....|...###...|..#####..|.#######.|#########|.#######.|..#####..|...###...|....#....',
    e: '....#....|...###...|..#####..|.#######.|#########|#########|###.#.###|....#....|..#####..',
    p: '...###...|..#####..|..#####..|.#.###.#.|#########|#########|.##.#.##.|....#....|..#####..',
  };
  const L = {
    A: '.###.|#...#|#...#|#####|#...#|#...#|#...#', K: '#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#', Q: '.###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#', J: '..###|...#.|...#.|...#.|...#.|#..#.|.##..',
    2: '.###.|#...#|....#|...#.|..#..|.#...|#####', 3: '####.|....#|....#|.###.|....#|....#|####.', 4: '...#.|..##.|.#.#.|#..#.|#####|...#.|...#.', 5: '#####|#....|####.|....#|....#|#...#|.###.', 6: '.###.|#....|#....|####.|#...#|#...#|.###.', 7: '#####|....#|...#.|..#..|..#..|.#...|.#...',
  };
  const FIG = {   // + claro, # cheio, - sombra
    K: '.......+.......|......+#-......|.+....+#-....+.|+#-..+###-..+#-|+##-.+###-.+##-|+###+#####+###-|+############--|+############--|.+##########--.|.+-+#-+#-+#-+-.|.+##########--.|.-------------.',
    Q: '.......+.......|......+#-......|...+..+#-..+...|..+#-..-..+#-..|...-..+#-..-...|+...+.+#-.+...+|#+..#++#-+#..+-|##+.##+#-##.+#-|.##+#######+#-.|.+-+#-+#-+#-+-.|..+#########-..|...---------...',
    J: '............++.|...........+##.|..........+##-.|...+++###.+#-..|..+######+##-..|..+#######+-...|.+########-#-..|.+########-#-..|.-----------...|.+-+#-+#-+#-...|+############+.|.-############-|...----------..',
  };
  function mapa(m, x, y, u, t) {   // desenha um bitmap centrado, juntando os quadradinhos vizinhos
    const l = m.split('|'), w = l[0].length, x0 = x - w * u / 2, y0 = y - l.length * u / 2, por = {};
    l.forEach((r, j) => { for (let i = 0; i < w;) { const k = r[i]; if (k === '.') { i++; continue; } let cor = k === '+' ? t[0] : k === '-' ? t[2] : t[1], n = 1;
      if (t.luz) { const pos = c => c < w * .3 ? t[1] : c < w * .56 ? t[0] : c < w * .8 ? t[1] : t[2]; cor = pos(i); while (r[i + n] === k && pos(i + n) === cor) n++; } else while (r[i + n] === k) n++;
      (por[cor] = por[cor] || []).push(`M${f1(x0 + i * u)} ${f1(y0 + j * u)}h${f1(n * u)}v${f1(u)}h${f1(-n * u)}Z`); i += n; } });
    return Object.entries(por).map(([c, d]) => `<path d="${d.join('')}" fill="${c}"/>`).join('');
  }
  const OURO = ['#ffef9c', '#ffc62e', '#d98a12'], PRATA = ['#ffffff', '#cfd4dc', '#8a919e'];
  const tom = n => Object.assign([...(verm(n) ? OURO : PRATA)], { luz: 1 });
  E.pixel = { nome: 'Pixel', papel: '#0e0f13', borda: '#4b4632', cor: n => verm(n) ? '#ffc62e' : '#cfd4dc',
    face(v, n) { const t = tom(n), liso = [t[1], t[1], t[1]], c = giro(mapa(L[v], 12, 14, 2.3, liso) + mapa(N[n], 12, 30, 1.35, liso));
      const m = v === 'A' ? mapa(N[n], 50, 70, 5, t) : POS[v] ? POS[v].map(([x, y]) => `<g${y > 70 ? ` transform="rotate(180 ${x} ${y})"` : ''}>${mapa(N[n], x, y, 2.3, t)}</g>`).join('')
        : mapa(FIG[v], 50, 76, 4.2, [t[0], t[1], t[2]]) + mapa(N[n], 50, v === 'J' ? 34 : 36, 2.3, t);
      return `<g shape-rendering="crispEdges">${m}${c}</g>`; },
    verso: () => `<path d="M0 0H100V140H0Z" fill="#0e0f13"/><g shape-rendering="crispEdges">${vezes(77, i => { const x = 11 + (i % 7) * 13, y = 10 + (i / 7 | 0) * 12; return Math.abs(x - 50) / 30 + Math.abs(y - 70) / 40 < 1 ? '' : mapa('.#.|###|.#.', x, y, 1.9, [0, '#ffc62e', 0]); })}${mapa('......+......|.....+#+.....|.....+#+.....|....+###-....|...++###--...|..+++###---..|.++++###----.|+++++#++-----|.####+++####.|..---###+++..|...--###++...|....-###+....|.....-#+.....|.....-#+.....|......-......', 50, 70, 4, ['#ffe27a', '#ff9d1f', '#d9690c'])}</g>` };

  // ---------- RUBI ----------
  const RB = { fundo: '#7c0f1b', preto: '#100c0e', coral: '#ff6b74', claro: '#fff3f0', meio: '#b3202f' };
  function rubi(v, n) {
    const p = n === 'c' || n === 'o' ? RB.coral : RB.claro; let g = `<path d="M18 72V58L36 49H64L82 58V72Z" fill="${RB.meio}"/>`;
    g += vezes(3, i => `<path d="M${22 + i * 5} 72V${60.500 - i * 2.500}L${29 + i * 5} ${57 - i * 2.500}M${78 - i * 5} 72V${60.500 - i * 2.500}L${71 - i * 5} ${57 - i * 2.500}" fill="none" stroke="${i % 2 ? RB.claro : RB.coral}" stroke-width="1.800"/>`);
    g += `<path d="M37 49L50 72 63 49Z" fill="${RB.preto}"/>` + naipe(n, 50, 57, .42, p);
    if (v === 'Q') g += `<path d="M35 24H65V50L70 56H58V44H42V56H30L35 50Z" fill="${RB.preto}"/>${vezes(4, i => `<path d="M34 ${32 + i * 6}L38.500 ${29 + i * 6}M66 ${32 + i * 6}L61.500 ${29 + i * 6}" stroke="${RB.coral}" stroke-width="1.800"/>`)}`;
    if (v === 'J') g += `<path d="M37 26H63V44L59 47H41L37 44Z" fill="${RB.preto}"/>`;
    g += `<path d="M44 42H56V50L50 55 44 50Z" fill="${RB.claro}"/><path d="M50 42H56V50L50 55Z" fill="#d9b9b6"/>`;
    g += `<path d="M40 25H60V40L55 47H45L40 40Z" fill="${RB.claro}"/><path d="M50 25H60V40L55 47H50Z" fill="#e6cbc8"/>`;
    if (v === 'K') g += `<path d="M40 37H46L50 39.500 54 37H60V44L50 55 40 44Z" fill="${RB.preto}"/>${vezes(4, i => `<path d="M${43.500 + i * 4.300} 42V${i % 3 ? 49 : 45.500}" stroke="${RB.coral}" stroke-width="1.100"/>`)}`;
    g += `<path d="M42.500 31H47.500M52.500 31H57.500" stroke="${RB.preto}" stroke-width="1.500"/><path d="M43.500 33.200H47V35H43.500ZM53 33.200H56.500V35H53Z" fill="${RB.preto}"/><path d="M50 32V37.500H52" fill="none" stroke="${RB.preto}" stroke-width="1.100"/><circle cx="43.500" cy="37.500" r="1.900" fill="${RB.coral}"/><circle cx="56.500" cy="37.500" r="1.900" fill="${RB.coral}"/>`;
    if (v !== 'K') g += `<path d="M${v === 'Q' ? '47.500 41.300L50 40 52.500 41.300 50 43.300Z' : '47.500 41H53V42.500H47.500Z'}" fill="${RB.meio}"/>`;
    if (v === 'K') g += `<path d="M37 26V12L43.500 18 50 9 56.500 18 63 12V26Z" fill="${RB.coral}"/><path d="M37 22H63V26H37Z" fill="${RB.preto}"/>${vezes(5, i => `<path d="M${40.500 + i * 4.800} 22.600l1.400 1.400-1.400 1.400-1.400-1.400Z" fill="${RB.claro}"/>`)}`;
    if (v === 'Q') g += `${vezes(5, i => `<path d="M50 27L46.800 13 50 9 53.200 13Z" fill="${i % 2 ? RB.claro : RB.coral}" transform="rotate(${(i - 2) * 27} 50 27)"/>`)}<path d="M37 23H63V27H37Z" fill="${RB.preto}" stroke="${RB.coral}" stroke-width=".8"/>`;
    if (v === 'J') g += `<path d="M35 25L39 14H66L62 25Z" fill="${RB.coral}"/><path d="M35 21.500H63V25.500H35Z" fill="${RB.preto}"/><path d="M61 20L75 8 72 19Z" fill="${RB.claro}"/>`;
    return g;
  }
  E.rubi = { nome: 'Rubi', papel: RB.fundo, borda: '#c4495a', cor: n => verm(n) ? RB.coral : RB.claro,
    face(v, n) { const c = this.cor(n), q = `<rect x="19" y="11" width="62" height="118" rx="5" fill="${RB.preto}"/>`;
      if (v === 'A') return q + `<path d="M50 24L76 70 50 116 24 70Z" fill="${RB.fundo}" stroke="${c}" stroke-width="1.200"/>` + naipe(n, 50, 70, 1.900, 'none', `stroke="${c}" stroke-width="1.300"`) + naipe(n, 50, 70, 1.350, c) + cantos(v, n, c, SANS);
      if (POS[v]) return q + pips(v, n, c, .86) + cantos(v, n, c, SANS);
      const id = 'r' + v + n + Math.random().toString(36).slice(2, 7);
      return q + `<clipPath id="${id}"><path d="M19 0H81V70H19Z"/></clipPath>` + giro(`<g clip-path="url(#${id})">${rubi(v, n)}</g>`) + `<path d="M19 70H81" stroke="${RB.claro}" stroke-width="1.600"/>` + cantos(v, n, c, SANS); },
    verso: () => `<path d="M0 0H100V140H0Z" fill="${RB.fundo}"/><rect x="7" y="7" width="86" height="126" rx="5" fill="${RB.preto}"/><g fill="none" stroke-width="2.200" stroke="${RB.coral}">${quatro(vezes(5, i => `<path d="M50 ${16 + i * 9}L${43 - i * 7 + 28} ${0}" stroke="none"/><path d="M12 ${22 + i * 10}L${22 + i * 10 - 10} 12" stroke="${i % 2 ? RB.meio : RB.coral}"/>`))}${vezes(4, i => `<path d="M50 ${36 + i * 8}L${74 - i * 5.500} 70 50 ${104 - i * 8} ${26 + i * 5.500} 70Z" stroke="${i % 2 ? RB.claro : RB.coral}"/>`)}</g>` };

  // ---------- CAVEIRAS ----------
  const T = '#26262b', B = '#fff';
  const cranio = `<path d="M50 40C34 40 26 51 27 64 27 70 30 74 34 77L36 87H64L66 77C70 74 73 70 73 64 74 51 66 40 50 40Z" fill="${B}" stroke="${T}" stroke-width="2"/><path d="M36.500 87L38 98Q50 103 62 98L63.500 87Z" fill="${B}" stroke="${T}" stroke-width="2"/><path d="M38 90.500H62M42.500 86V99M46.300 86V100M50 86V100.500M53.700 86V100M57.500 86V99" stroke="${T}" stroke-width="1.300"/><path d="M50 72L46 80.500H49L50 78.500 51 80.500H54Z" fill="${T}"/><path d="M30.500 73Q34 77 38 77M69.500 73Q66 77 62 77M31 55Q32 50 35 47.500M69 55Q68 50 65 47.500" fill="none" stroke="${T}" stroke-width="1.200"/>`;
  const olhos = `<path d="M32 62Q38 57 46.500 65 46 74 39 74 32 73 32 62ZM68 62Q62 57 53.500 65 54 74 61 74 68 73 68 62Z" fill="${T}"/>`;
  function caveira(v, n, c) {
    if (v === 'K') return `<g transform="translate(0 2)"><path d="M29 76C28 98 38 116 50 121 62 116 72 98 71 76 66 84 58 83 50 81 42 83 34 84 29 76Z" fill="${T}"/>${cranio.replace(/<path d="M36.500.*?\/><path d="M38 90.*?\/>/, '')}<path d="M31 78C30 98 40 113 50 118 60 113 70 98 69 78 63 85 56 84 50 82 44 84 37 85 31 78Z" fill="${T}"/>${vezes(7, i => `<path d="M${35 + i * 5} ${88 + (i % 2) * 2}Q${36.500 + i * 4.500} ${98} ${41 + i * 3} ${104 + (3 - Math.abs(3 - i)) * 3}" stroke="${B}" stroke-width="1" fill="none"/>`)}<path d="M43 87Q50 84 57 87 50 91 43 87Z" fill="${B}"/>${olhos}<path d="M27 50L22 25 35 35 41 20 50 33 59 20 65 35 78 25 73 50Q50 42 27 50Z" fill="${c}" stroke="${T}" stroke-width="2" stroke-linejoin="round"/><path d="M28 45.500Q50 37.500 72 45.500" fill="none" stroke="${B}" stroke-width="1.800"/><g fill="${T}"><circle cx="22" cy="24" r="2.600"/><circle cx="41" cy="19" r="2.600"/><circle cx="59" cy="19" r="2.600"/><circle cx="78" cy="24" r="2.600"/></g></g>`;
    if (v === 'J') return `<g transform="translate(0 2)">${cranio}${olhos}<path d="M26 54C24 34 36 25 50 25 64 25 76 34 74 54 60 48 40 48 26 54Z" fill="${c}" stroke="${T}" stroke-width="2"/><path d="M26 54C40 47 60 47 74 54 86 55 90 59 89 62 72 55 44 54 26 58Z" fill="${T}"/><path d="M50 25V48M38 28Q36 38 37 49M62 28Q64 38 63 49" fill="none" stroke="${T}" stroke-width="1.200"/><circle cx="50" cy="25" r="2.400" fill="${T}"/><circle cx="50" cy="38.500" r="7" fill="${B}" stroke="${T}" stroke-width="1.200"/>${naipe(n, 50, 38.500, .42, c)}</g>`;
    const flor = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r})" stroke="${T}" stroke-width="1"><g fill="${c}">${vezes(6, i => `<ellipse cy="-6" rx="4.200" ry="5" transform="rotate(${i * 60})"/>`)}</g><circle r="3.600" fill="${B}"/><circle r="1.400" fill="${T}"/></g>`;
    return `<path d="M50 30C28 30 20 48 22 66 23 84 16 96 20 112 28 118 34 114 38 104H62C66 114 72 118 80 112 84 96 77 84 78 66 80 48 72 30 50 30Z" fill="${T}"/>${[0, 1, 2].map(i => giroH(`<path d="M${25 + i * 3} ${70 + i * 5}Q${26 + i * 3} 92 ${23 + i * 4} ${108 - i}" stroke="${B}" stroke-width="1" fill="none"/>`)).join('')}${cranio}<path d="M27 60C29 42 42 41 50 41 58 41 71 42 73 60 66 50 56 50 50 44 44 50 34 50 27 60Z" fill="${T}"/><g fill="${c}">${[39, 61].map(x => vezes(8, i => `<circle cx="${f1(x + 8.200 * Math.cos(i * .785))}" cy="${f1(67 + 8.200 * Math.sin(i * .785))}" r="2.700"/>`)).join('')}</g><circle cx="39" cy="67" r="6.500" fill="${T}"/><circle cx="61" cy="67" r="6.500" fill="${T}"/>${naipe(n, 50, 56, .3, c)}${flor(30, 42, 1)}${flor(43, 34, .85)}${flor(68, 40, .8)}`;
  }
  function as(n, c) {
    const k = `stroke="${T}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
    if (n === 'c') return `<path d="M50 62C36 56 34 44 41 33 42 41 46 42 47 38 48 31 46 27 52 20 52 29 60 32 60 41 62 40 63 37 62 34 70 45 64 57 50 62Z" fill="${B}" ${k}/><path d="M50 56C44 51 45 45 50 38 55 45 56 51 50 56Z" fill="${T}"/>` + naipe(n, 50, 80, 2.500, c, k.replace('"2"', '".8"')) + `<path d="M29 74Q50 86 71 74M27 81Q50 95 71 82" fill="none" stroke="${B}" stroke-width="1.600" stroke-dasharray="1 3.500" stroke-linecap="round"/>`;
    if (n === 'e') return `<path d="M50 116L42 104V56H58V104Z" fill="${B}" ${k}/><path d="M50 58V110" stroke="${T}" stroke-width="1.600"/><path d="M27 50H73L69 57H31Z" fill="${T}" ${k}/><path d="M45.500 32H54.500V50H45.500Z" fill="${B}" ${k}/><path d="M45.500 37L54.500 34M45.500 42L54.500 39M45.500 47L54.500 44" stroke="${T}" stroke-width="1.600"/><circle cx="50" cy="26" r="7" fill="${T}"/>` + naipe('e', 50, 26, .42, B) + `<path d="M36 78C28 70 28 90 36 88 26 100 22 92 24 84M64 78C72 70 72 90 64 88 74 100 78 92 76 84" fill="none" ${k}/>`;
    if (n === 'o') return `<path d="M32 46H68L82 62 50 104 18 62Z" fill="${c}" ${k}/><path d="M32 46L40 62 50 46 60 62 68 46M18 62H82M40 62L50 104 60 62" fill="none" stroke="${B}" stroke-width="1.800" stroke-linejoin="round"/>${[[50, 32, 9], [24, 36, 6], [76, 36, 6]].map(([x, y, r]) => `<path d="M${x} ${y - r}V${y + r}M${x - r} ${y}H${x + r}" stroke="${T}" stroke-width="1.600" stroke-linecap="round"/>`).join('')}`;
    return `<path d="M28 100C14 76 18 36 50 32 82 36 86 76 72 100L60 96C70 76 68 50 50 48 32 50 30 76 40 96Z" fill="${T}" ${k}/>${[[27, 88], [24.500, 72], [28, 56], [38, 44]].map(([x, y]) => giroH(`<circle cx="${x + 1.500}" cy="${y}" r="1.900" fill="${B}"/>`)).join('')}` + naipe(n, 50, 74, 1.350, c);
  }
  const mini = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M-13 13L13 25M13 13L-13 25" stroke="#e9e6df" stroke-width="3.600" stroke-linecap="round"/><path d="M0-13C-9-13-13-7-12 0-12 4-9 6-8 7L-7 14H7L8 7C9 6 12 4 12 0 13-7 9-13 0-13Z" fill="#e9e6df" stroke="${T}" stroke-width="1.500"/><circle cx="-5" cy="1" r="3.300" fill="${T}"/><circle cx="5" cy="1" r="3.300" fill="${T}"/><path d="M0 4L-1.700 7.500H1.700ZM-3.500 10.500V14M0 10.500V14M3.500 10.500V14" fill="${T}" stroke="${T}"/></g>`;
  E.caveiras = { nome: 'Caveiras', papel: '#fdfdfc', borda: '#b9b9bd', cor: n => verm(n) ? '#b91c22' : T,
    face(v, n) { const c = this.cor(n), q = v === 'A' ? as(n, c) : POS[v] ? pips(v, n, c, .92) : `<g transform="translate(6 7) scale(.9)">${caveira(v, n, verm(n) ? c : '#8b8f99')}</g>`;
      return `<rect x="3.500" y="3.500" width="93" height="133" rx="4" fill="none" stroke="${T}" stroke-width=".8"/>` + q + cantos(v, n, c, SLAB, 16); },
    verso: () => `<path d="M0 0H100V140H0Z" fill="#fdfdfc"/><rect x="5" y="5" width="90" height="130" rx="4" fill="${T}"/><rect x="8.500" y="8.500" width="83" height="123" rx="2" fill="none" stroke="#e9e6df" stroke-width="1"/>${vezes(12, i => mini(23 + (i % 3) * 27, 24 + (i / 3 | 0) * 29, .72, i % 2 ? 180 : 0))}${vezes(6, i => naipe(['c', 'e', 'o', 'p', 'e', 'c'][i], 36.500 + (i % 2) * 27, 42 + (i / 2 | 0) * 29, .36, '#b91c22'))}` };

  // ---------- VERSOS ALTERNATIVOS ----------
  const base = (papel, cor, r = 4) => `<path d="M0 0H100V140H0Z" fill="${papel}"/><rect x="7" y="7" width="86" height="126" rx="${r}" fill="${cor}"/>`;
  // voluta: espiral que abre a partir do miolo e termina num caule
  function voluta(x, y, r, a0, voltas, lado, fim) {
    const pts = []; for (let i = 0; i <= 14; i++) { const k = i / 14, a = a0 + lado * voltas * 6.283 * k, q = r * (.12 + .88 * k); pts.push(`${f1(x + Math.cos(a) * q)} ${f1(y + Math.sin(a) * q)}`); }
    return `M${pts.join('L')}${fim || ''}`;
  }
  const folha = (x, y, a, t, cor) => `<path d="M0 0C${-t * .45} ${-t * .35} ${-t * .3} ${-t * .85} 0 ${-t * 1.2} ${t * .3} ${-t * .85} ${t * .45} ${-t * .35} 0 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="${cor}"/>`;
  function arabesco(papel, tinta, a, b, estrela) {
    const P = '#17181c', tr = (d, cor, w) => `<path d="${d}" stroke="${P}" stroke-width="${w + 1.600}"/><path d="${d}" stroke="${cor}" stroke-width="${w}"/>`;
    const g = `<g fill="none" stroke-linecap="round" stroke-linejoin="round">`
      + tr('M50 14C36 24 30 34 38 44 44 51 34 58 20 56', a, 2.600) + tr(voluta(27, 27, 8, 0, 1.250, 1, 'Q26 40 14 42'), b, 2.300) + tr(voluta(41.500, 34, 5, 3.100, 1.200, -1, 'Q44 44 50 46'), b, 2)
      + tr(voluta(19, 51, 5.500, 1.500, 1.200, -1, 'Q28 60 34 66'), b, 2) + tr(voluta(41, 20, 4, 0, 1.100, 1), a, 1.700) + '</g>'
      + folha(15, 15, 135, 11, b) + folha(23, 15, 100, 7, a) + folha(15, 24, 170, 7, a) + folha(29, 47, 40, 8, a) + folha(36, 58, -25, 9, b) + folha(14.500, 66, 60, 8, a)
      + [[33, 17, 1.500, a], [14, 34, 1.500, a], [35, 41, 1.200, b], [27, 63, 1.500, a], [46, 25, 1.300, b]].map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
    const c = estrela ? [...Array(16)].map((_, i) => { const r = i % 2 ? 15 : 20.500, t = i * Math.PI / 8; return `${f1(50 + r * Math.sin(t))} ${f1(70 - r * Math.cos(t))}`; }).join('L') : '50 46L70 70 50 94 30 70';
    return base(papel, tinta, 3) + `<rect x="10.500" y="10.500" width="79" height="119" fill="${P}"/>` + (estrela ? vezes(72, i => { const p = i < 24 ? [i % 2 ? 91.300 : 8.700, 13 + (i >> 1) * 10.400] : null; return p ? `<path d="M${p[0]} ${f1(p[1] - 1.300)}l1.300 1.300-1.300 1.300-1.300-1.300Z" fill="${b}"/>` : ''; }) : vezes(22, i => `<path d="M${i % 2 ? 93 : 7} ${f1(10.500 + (i >> 1) * 10.800)}Q${i % 2 ? 90 : 10} ${f1(15.900 + (i >> 1) * 10.800)} ${i % 2 ? 93 : 7} ${f1(21.300 + (i >> 1) * 10.800)}Z" fill="${b}"/>`))
      + quatro(g) + `<path d="M${c}Z" fill="${P}" stroke="${P}" stroke-width="6" stroke-linejoin="round"/><path d="M${c}Z" fill="${P}" stroke="${a}" stroke-width="3" stroke-linejoin="round"/>` + vezes(49, i => { const x = (i % 7) - 3, y = (i / 7 | 0) - 3; return Math.hypot(x, y) < 3.300 ? `<path d="M${f1(48.800 + x * 3.200)} ${f1(68.800 + y * 3.200)}h2.400v2.400h-2.400Z" fill="${b}"/>` : ''; });
  }
  const LARANJA = '#ff9f1c', GELO = '#dbe9f0', AZUL = '#3a9be6';
  const amarelos = {
    ladrilho: ['Ladrilho amarelo', () => base('#fff', '#f7bd0c') + `<g fill="none" stroke="#fff" stroke-width="1.300">${vezes(24, i => { const x = 18.500 + (i % 4) * 21, y = 18 + (i / 4 | 0) * 20.800; return `<path d="M${x - 10.500} ${y}L${x} ${y - 10.400} ${x + 10.500} ${y} ${x} ${y + 10.400}Z"/><path d="M${x} ${y - 5.500}L${x + 5.500} ${y} ${x} ${y + 5.500} ${x - 5.500} ${y}Z" fill="#fff"/><path d="M${x - 3} ${y - 3}L${x + 3} ${y + 3}M${x + 3} ${y - 3}L${x - 3} ${y + 3}" stroke="#f7bd0c"/>`; })}</g><path d="M50 44L70 70 50 96 30 70Z" fill="#fff" stroke="#f7bd0c" stroke-width="3"/><path d="M50 55L61.500 70 50 85 38.500 70Z" fill="#f7bd0c"/>`],
    solclaro: ['Arabesco laranja', () => arabesco('#eef5f8', LARANJA, LARANJA, GELO, true)], solescuro: ['Laranja escuro', () => arabesco('#17181c', '#17181c', GELO, LARANJA, true)] };
  const normais = {
    mandala: ['Mandala roxa', () => base('#fff', '#7a45c9') + `<g fill="none" stroke="#fff" stroke-width="1.300"><rect x="10" y="10" width="80" height="120" rx="2"/><circle cx="50" cy="70" r="34"/><circle cx="50" cy="70" r="37" stroke-dasharray="1 3" stroke-linecap="round" stroke-width="1.800"/>${vezes(10, i => `<g transform="rotate(${i * 36} 50 70)"><path d="M50 66C42 56 43 46 50 38 57 46 58 56 50 66Z" fill="${i % 2 ? '#7a45c9' : '#9a6be0'}"/><path d="M50 64V44M50 58L46.500 53M50 58L53.500 53M50 52L47.500 48M50 52L52.500 48"/></g>`)}<circle cx="50" cy="70" r="5" fill="#fff"/></g>${quatro(folha(13, 13, 135, 17, '#fff') + folha(15, 13, 100, 11, '#c9aef0') + folha(13, 15, 170, 11, '#c9aef0') + '<circle cx="42" cy="18" r="1.800" fill="#fff"/><circle cx="50" cy="22" r="2.200" fill="#fff"/><circle cx="17" cy="42" r="1.800" fill="#fff"/>')}`],
    azulejo: ['Azulejo vermelho', () => base('#fff', '#e5243f') + `<g fill="none" stroke="#fff">${vezes(24, i => { const x = 18.500 + (i % 4) * 21, y = 18 + (i / 4 | 0) * 20.800; return `<rect x="${x - 8}" y="${f1(y - 8)}" width="16" height="16" rx="4" stroke-width="1.700"/><rect x="${x - 3}" y="${f1(y - 3)}" width="6" height="6" rx="1" fill="#fff" stroke="none"/>`; })}${vezes(15, i => `<circle cx="${29 + (i % 3) * 21}" cy="${f1(28.400 + (i / 3 | 0) * 20.800)}" r="1.900" fill="#fff" stroke="none"/>`)}</g>`],
    trilha: ['Trilha marinho', () => base('#fff', '#1d2742') + `<g fill="none" stroke="#fff" stroke-width="1.400">${vezes(15, i => { const x = 23 + (i % 3) * 27, y = 20 + (i / 3 | 0) * 25; return `<path d="M${x} ${y - 10}L${x + 10} ${y} ${x} ${y + 10} ${x - 10} ${y}Z"/><circle cx="${x}" cy="${y}" r="3.600" fill="#fff"/>${i % 3 < 2 ? `<path d="M${x + 10} ${y}h7"/>` : ''}${i < 12 ? `<path d="M${x} ${y + 10}v5"/>` : ''}`; })}${vezes(8, i => `<path d="M${36.500 + (i % 2) * 27} ${28.500 + (i >> 1) * 25}l4 4-4 4-4-4Z" fill="#fff" stroke="none"/>`)}</g>`],
    marclaro: ['Arabesco azul', () => arabesco('#f3f8fa', AZUL, AZUL, GELO, false)], marescuro: ['Azul escuro', () => arabesco('#17181c', '#17181c', GELO, AZUL, false)] };
  // ordem do seletor: os normais juntos, os amarelos juntos, depois os dos outros baralhos
  const seu = k => { V[k] = { nome: E[k].nome, borda: E[k].borda, verso: E[k].verso }; };
  const avulso = (o, escuro) => { for (const k in o) V[k] = { nome: o[k][0], borda: escuro.includes(k) ? '#4b4b52' : '#c9ced6', verso: o[k][1] }; };
  seu('classico'); avulso(normais, ['marescuro']); seu('pixel'); seu('noite'); avulso(amarelos, ['solescuro']); Object.keys(E).forEach(k => V[k] || seu(k));
})();
