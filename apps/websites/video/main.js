/* global gsap, Cena */
// Animação "casa própria x aluguel" (a casa é uma loja em construção) no estilo da rua do site: hora azul, formas
// low-poly. Tudo é desenhado em SVG aqui e movido por uma timeline GSAP pausada,
// ancorada nas palavras da narração (TIMELINE).

Cena.start(() => {
  const c = Cena(window.TIMELINE);
  const { tl, $, $$, S, E, copyIn, item } = c;
  // textos do desenho e palavras-âncora por idioma (window.I18N vem de i18n.<lang>.js)
  const X = Object.assign({
    cues: {}, board: 'REGRAS DO CONDOMÍNIO', chart: 'ALCANCE', notice: 'BLOQUEADA',
    tags: ['seunegocio.com.br', 'meus contatos', 'meu conteúdo'], lblTower: 'atrai a visita', lblHouse: 'recebe e fecha',
    sign: 'SEU NOME', open: 'ABERTO',
  }, window.I18N || {});
  const W = (id, w, n) => c.W(id, X.cues[w] ?? w, n);

  const GY = 830; // chão
  const K = { saffron: '#ffc44a', mint: '#4fe0a5', pink: '#ff7eb6', cyan: '#6fd6f5', violet: '#8a6bff', tomato: '#ff6a4a', cream: '#fbeacb' };
  const LIT = '#ffd98a';
  const DARK = '#15123f';

  // ── desenho ─────────────────────────────────────────────────────────────
  function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

  function tower(id, x, w, h, cols, rows, front, side, roof) {
    const d = 56, top = GY - h;
    let s = `<g id="${id}">`;
    s += `<polygon points="${x + w},${top} ${x + w + d},${top - 28} ${x + w + d},${GY - 28} ${x + w},${GY}" fill="${side}"/>`;
    s += `<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="${front}"/>`;
    s += `<polygon points="${x},${top} ${x + w},${top} ${x + w},${top + h * 0.3} ${x},${top + h * 0.16}" fill="#fff" opacity=".07"/>`;
    s += `<polygon points="${x},${top + h * 0.6} ${x + w},${top + h * 0.45} ${x + w},${GY} ${x},${GY}" fill="#000" opacity=".1"/>`;
    s += `<polygon points="${x},${top} ${x + d},${top - 28} ${x + w + d},${top - 28} ${x + w},${top}" fill="${roof}"/>`;
    const mx = w * 0.1, gw = (w - 2 * mx) / cols, rh = (h - 40 - 120) / rows;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const wx = x + mx + q * gw + gw * 0.14, wy = top + 40 + r * rh + rh * 0.18, ww = gw * 0.72, wh = rh * 0.64;
      s += `<g class="wd" data-r="${r}" data-q="${q}"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="4" fill="${DARK}"/><rect class="wl" x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="4" fill="${LIT}" opacity="0"/></g>`;
    }
    s += `<rect x="${x + w / 2 - 34}" y="${GY - 112}" width="68" height="112" fill="#0b0928"/><rect x="${x + w / 2 - 34}" y="${GY - 112}" width="68" height="112" fill="${LIT}" opacity="0" class="wl door"/>`;
    return s + '</g>';
  }

  function person(col, dark) {
    return `<g class="pp"><ellipse cx="0" cy="2" rx="22" ry="6" fill="#000" opacity=".28"/>
      <polygon points="-12,-34 -2,-34 -4,0 -14,0" fill="${dark}"/><polygon points="2,-34 12,-34 14,0 4,0" fill="${dark}" opacity=".85"/>
      <polygon points="-16,-70 16,-70 12,-30 -12,-30" fill="${col}"/><polygon points="-16,-70 0,-70 0,-30 -12,-30" fill="#fff" opacity=".18"/>
      <polygon points="-9,-92 0,-98 9,-92 9,-76 -9,-76" fill="#f3c7a0"/><polygon points="-9,-92 0,-98 9,-92 9,-86 -9,-86" fill="${dark}"/></g>`;
  }

  // Loja em construção, igual à do diorama do site: terreno com tapume, planta,
  // parede subindo com andaime, toldo listrado, letreiro e vitrine acesa.
  function house(cx) {
    const y = GY, wl = cx - 200, wr = cx + 200, top = y - 300, d = 70;
    let awn = '';
    const n = 10, tw = (400 + 20) / n, bw = (400 + 68) / n;
    for (let i = 0; i < n; i++) {
      const c = i % 2 ? K.cream : '#38d9a0';
      awn += `<polygon points="${wl - 10 + i * tw},${y - 214} ${wl - 10 + (i + 1) * tw},${y - 214} ${wl - 34 + (i + 1) * bw},${y - 158} ${wl - 34 + i * bw},${y - 158}" fill="${c}"/>`;
    }
    const prod = (x, yy, c) => `<rect x="${x}" y="${yy}" width="20" height="26" rx="3" fill="${c}"/>`;
    const win = (x) => `<rect x="${x}" y="${y - 135}" width="100" height="105" rx="3" fill="${LIT}"/>
        <rect x="${x}" y="${y - 135}" width="100" height="105" rx="3" fill="#fff" opacity=".18"/>
        <rect x="${x + 6}" y="${y - 84}" width="88" height="5" fill="#b07a2c"/><rect x="${x + 6}" y="${y - 52}" width="88" height="5" fill="#b07a2c"/>
        ${prod(x + 10, y - 112, K.pink)}${prod(x + 40, y - 112, K.cyan)}${prod(x + 68, y - 112, K.violet)}${prod(x + 14, y - 80, K.tomato)}${prod(x + 46, y - 80, K.mint)}${prod(x + 72, y - 80, K.saffron)}`;
    const scaf = [-210, -70, 70, 210].map((dx) => `<rect x="${cx + dx - 3}" y="${y - 330}" width="6" height="330" fill="#c9ccf5"/>`).join('')
      + [100, 200, 300].map((h) => `<rect x="${cx - 226}" y="${y - h - 4}" width="452" height="8" fill="#c08a4a"/><rect x="${cx - 226}" y="${y - h - 14}" width="452" height="4" fill="#c9ccf5"/>`).join('')
      + `<path d="M${cx - 210},${y} L${cx + 210},${y - 300}" stroke="#c9ccf5" stroke-width="5"/>`;
    return `<g id="house">
      <g class="h-plot"><polygon points="${cx - 330},${y} ${cx + 290},${y} ${cx + 350},${y + 40} ${cx - 270},${y + 40}" fill="#7a5a47"/><polygon points="${cx - 330},${y} ${cx - 270},${y + 40} ${cx - 270},${y + 52} ${cx - 330},${y + 12}" fill="#5a4132"/></g>
      <g class="h-fence"><rect x="${cx - 190}" y="${y - 56}" width="120" height="58" fill="url(#haz)"/><rect x="${cx + 70}" y="${y - 56}" width="120" height="58" fill="url(#haz)"/>
        <polygon points="${cx - 18},${y + 24} ${cx + 18},${y + 24} ${cx + 8},${y - 26} ${cx - 8},${y - 26}" fill="${K.tomato}"/><rect x="${cx - 22}" y="${y + 24}" width="44" height="7" fill="#7a2f1b"/>
        <polygon points="${cx + 230},${y + 20} ${cx + 262},${y + 20} ${cx + 253},${y - 20} ${cx + 239},${y - 20}" fill="${K.tomato}"/></g>
      <g class="h-line" fill="none" stroke="${K.cyan}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
        <path pathLength="1" d="M${wl},${y} V${top} H${wr} V${y}"/>
        <path pathLength="1" d="M${wr},${top} L${wr + d},${top - 28} V${y - 28} L${wr},${y} M${wl},${top} L${wl + d},${top - 28} H${wr + d}"/>
        <path pathLength="1" d="M${cx - 170},${y - 285} h340 v60 h-340 Z"/>
        <path pathLength="1" d="M${wl - 10},${y - 214} H${wr + 10} L${wr + 34},${y - 158} H${wl - 34} Z"/>
        <path pathLength="1" d="M${cx - 44},${y} V${y - 140} H${cx + 44} V${y}"/>
        <path pathLength="1" d="M${cx - 160},${y - 135} h100 v105 h-100 Z M${cx + 60},${y - 135} h100 v105 h-100 Z"/>
      </g>
      <g class="h-fill">
        <polygon points="${wr},${top} ${wr + d},${top - 28} ${wr + d},${y - 28} ${wr},${y}" fill="#cfc6b0"/>
        <rect x="${wl}" y="${top}" width="400" height="300" fill="#f1ead8"/>
        <polygon points="${wl},${top} ${wr},${top} ${wr},${top + 100} ${wl},${top + 70}" fill="#fff" opacity=".28"/>
        <polygon points="${wl},${top} ${wl + d},${top - 28} ${wr + d},${top - 28} ${wr},${top}" fill="#b9b09a"/>
        <rect x="${cx - 176}" y="${y - 150}" width="352" height="150" fill="#0b0e2e"/>
        <rect x="${cx - 70}" y="${y}" width="140" height="12" fill="#b9b9f0"/>
      </g>
      <g class="h-scaf">${scaf}</g>
      <g class="h-win">${win(cx - 160)}${win(cx + 60)}
        <rect x="${cx + 70}" y="${y - 66}" width="80" height="22" rx="11" fill="#0e0b30" stroke="${K.pink}" stroke-width="3"/><text x="${cx + 110}" y="${y - 50}" font-size="13" text-anchor="middle" fill="${K.pink}">${X.open}</text></g>
      <g class="h-door"><rect x="${cx - 44}" y="${y - 140}" width="88" height="140" rx="3" fill="${K.mint}"/><rect x="${cx - 34}" y="${y - 130}" width="68" height="124" rx="2" fill="${LIT}"/><rect x="${cx - 34}" y="${y - 130}" width="68" height="124" rx="2" fill="#fff" opacity=".18"/><circle cx="${cx + 26}" cy="${y - 64}" r="5" fill="#0e0b30"/></g>
      <g class="h-awn">${awn}<polygon points="${wl - 34},${y - 158} ${wr + 34},${y - 158} ${wr + 34},${y - 150} ${wl - 34},${y - 150}" fill="#000" opacity=".25"/></g>
      <g class="h-sign"><rect x="${cx - 170}" y="${y - 285}" width="340" height="60" rx="10" fill="#0e0b30" stroke="${K.saffron}" stroke-width="4"/><text x="${cx}" y="${y - 241}" font-size="34" text-anchor="middle" fill="${K.saffron}" style="font-family:Bungee;font-weight:400">${X.sign}</text></g>
    </g>`;
  }

  const stars = (() => { const r = rng(7); let s = ''; for (let i = 0; i < 70; i++) s += `<circle cx="${r() * 1920}" cy="${r() * 520}" r="${0.8 + r() * 1.8}" fill="#fff" opacity="${0.35 + r() * 0.5}"/>`; return s; })();
  const far = (() => { const r = rng(21); let s = '', x = -40; while (x < 1960) { const w = 90 + r() * 130, h = 120 + r() * 260; s += `<rect x="${x}" y="${GY - h}" width="${w}" height="${h}" fill="#1d1a63"/><polygon points="${x},${GY - h} ${x + w},${GY - h} ${x + w},${GY - h + 18} ${x},${GY - h + 30}" fill="#27237d" opacity=".7"/>`; x += w + 8; } return s; })();
  const crowdCols = [[K.pink, '#8a2c5e'], [K.mint, '#1d6b52'], [K.cyan, '#1f5f80'], [K.saffron, '#8a6212'], [K.violet, '#3a2a99'], [K.tomato, '#8a2f1b']];
  const people = Array.from({ length: 12 }, (_, i) => `<g class="person" data-i="${i}">${person(...crowdCols[i % crowdCols.length])}</g>`).join('');

  $('#world').innerHTML = `
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f0c38"/><stop offset=".6" stop-color="#2b2a8c"/><stop offset="1" stop-color="#4b3ba8"/></linearGradient>
      <pattern id="haz" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="28" height="28" fill="#ffbe2e"/><rect width="14" height="28" fill="#0b0e2e"/></pattern>
      <radialGradient id="glow"><stop offset="0" stop-color="${K.saffron}" stop-opacity=".55"/><stop offset="1" stop-color="${K.saffron}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#sky)"/>${stars}
    <g id="far" opacity=".9">${far}</g>
    <rect y="${GY}" width="1920" height="260" fill="#0e0b30"/>
    <rect y="${GY}" width="1920" height="64" fill="#2a2670"/><rect y="${GY + 64}" width="1920" height="6" fill="#3d37a0"/>
    <g stroke="#3b3690" stroke-width="6" stroke-dasharray="60 50">${'<line x1="0" x2="1920" y1="' + (GY + 140) + '" y2="' + (GY + 140) + '"/>'}</g>
    <g id="towerC" class="tw">${tower('tC', 840, 230, 400, 3, 4, '#3a56b8', '#283c8c', '#6f5fd0')}</g>
    <g id="towerB" class="tw">${tower('tB', 1640, 190, 480, 3, 5, '#7b3fa8', '#582d80', '#b25fd0')}</g>
    <g id="towerA" class="tw">${tower('tA', 1150, 360, 640, 4, 6, '#3b3fb0', '#2a2c86', '#a13fa0')}</g>
    <g id="glowMine" opacity="0"><circle cx="0" cy="0" r="150" fill="url(#glow)"/></g>
    <g id="houseWrap"><g id="glowHouse" opacity="0"><circle cx="1330" cy="${GY - 200}" r="380" fill="url(#glow)"/></g>${house(1330)}</g>

    <g id="board" opacity="0"><rect x="880" y="${GY - 230}" width="10" height="230" fill="#7a5a3a"/><rect x="1090" y="${GY - 230}" width="10" height="230" fill="#7a5a3a"/>
      <rect x="840" y="${GY - 330}" width="300" height="190" rx="12" fill="#f6efe0"/><rect x="840" y="${GY - 330}" width="300" height="46" rx="12" fill="${K.tomato}"/>
      <text x="990" y="${GY - 297}" font-size="23" text-anchor="middle" fill="#fff">${X.board}</text>
      <g fill="#2a2670"><rect x="866" y="${GY - 266}" width="240" height="10" rx="5"/><rect x="866" y="${GY - 240}" width="200" height="10" rx="5"/><rect x="866" y="${GY - 214}" width="226" height="10" rx="5"/><rect x="866" y="${GY - 188}" width="170" height="10" rx="5"/></g></g>

    <g id="chart" opacity="0"><rect x="840" y="330" width="280" height="200" rx="14" fill="#0e0b30" stroke="${K.cyan}" stroke-width="4"/>
      <text x="980" y="368" font-size="24" text-anchor="middle" fill="${K.cyan}">${X.chart}</text>
      ${[0, 1, 2, 3, 4].map((i) => `<rect class="bar" data-i="${i}" x="${868 + i * 48}" y="${490 - (60 + i * 18)}" width="32" height="${60 + i * 18}" rx="4" fill="${K.mint}" />`).join('')}</g>

    <g id="lock" opacity="0"><path d="M-22,-8 v-22 a22,22 0 0 1 44,0 v22" fill="none" stroke="#ffd98a" stroke-width="9"/><rect x="-34" y="-10" width="68" height="54" rx="9" fill="${K.tomato}" stroke="#fff" stroke-width="4"/><circle cx="0" cy="16" r="7" fill="#fff"/></g>
    <g id="notice" opacity="0"><rect x="-150" y="-44" width="300" height="88" rx="10" fill="none" stroke="${K.tomato}" stroke-width="8"/><text x="0" y="12" font-size="42" text-anchor="middle" fill="${K.tomato}" style="font-family:Bungee;font-weight:400">${X.notice}</text></g>

    <g id="people">${people}</g>

    <g id="shield" opacity="0"><path d="M0,-90 L78,-62 V10 C78,62 40,88 0,106 C-40,88 -78,62 -78,10 V-62 Z" fill="${K.mint}" stroke="#fff" stroke-width="7"/><path d="M-34,6 L-8,34 L38,-24" fill="none" stroke="#0e0b30" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/></g>
    ${X.tags.map((t, i) => `<g class="tag" opacity="0" data-i="${i}"><rect x="-150" y="-30" width="300" height="60" rx="30" fill="#0e0b30" stroke="${[K.saffron, K.pink, K.cyan][i]}" stroke-width="5"/><text x="0" y="9" font-size="27" text-anchor="middle" fill="#fff">${t}</text></g>`).join('')}
    <g id="lblTower" opacity="0"><rect x="-140" y="-34" width="280" height="68" rx="34" fill="${K.violet}"/><text x="0" y="9" font-size="30" text-anchor="middle" fill="#fff">${X.lblTower}</text></g>
    <g id="lblHouse" opacity="0"><rect x="-170" y="-34" width="340" height="68" rx="34" fill="${K.mint}"/><text x="0" y="9" font-size="30" text-anchor="middle" fill="#0e0b30">${X.lblHouse}</text></g>
  `;

  // ── referências ─────────────────────────────────────────────────────────
  const towerA = $('#towerA'), towerB = $('#towerB'), towerC = $('#towerC'), hs = $('#houseWrap');
  const winsA = $$('#tA .wd'), wlA = $$('#tA .wl'), mine = $('#tA .wd[data-r="2"][data-q="2"] .wl');
  const wlB = $$('#tB .wl:not(.door)'), wlC = $$('#tC .wl:not(.door)');
  const persons = $$('.person');
  const O = (el, v = 1, at = 0, d = 0.6) => tl.to(el, { opacity: v, duration: d, ease: 'power1.inOut' }, at);
  const rnd = rng(3);
  const shuffled = (arr) => arr.map((a) => [rnd(), a]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

  // posição inicial
  gsap.set(['.s-head', '.copy', '.copy li', '.s-end', '.s-cta', '.cta-title', '.cta-btn', '.s-cta .end-url', '.end-name', '.end-credit'], { autoAlpha: 0 });
  gsap.set('.hw', { autoAlpha: 0, y: 28 });
  gsap.set([towerA, towerB, towerC, hs], { svgOrigin: '1330 830' });
  gsap.set(towerA, { opacity: 0 }); gsap.set([towerB, towerC], { opacity: 0, y: 40 });
  gsap.set(hs, { x: -880 });
  gsap.set(['#glowMine'], { x: 0, y: 0 });
  gsap.set('#lock', { x: 1330, y: 200 }); gsap.set('#notice', { x: 1330, y: 640, rotation: -8, svgOrigin: '1330 640' });
  gsap.set('.h-fill, .h-sign, .h-door, .h-win, .h-awn, .h-scaf, .h-fence', { opacity: 0 });
  gsap.set('.h-fill', { svgOrigin: `1330 ${GY}` }); gsap.set('.h-awn', { svgOrigin: `1330 ${GY - 214}` });
  gsap.set('.h-line path', { strokeDasharray: 1, strokeDashoffset: 1 });
  gsap.set('.h-plot', { opacity: 0 });
  gsap.set('#world > g.tag, #shield', { opacity: 0 });
  gsap.set(persons, { x: -200, y: 0, opacity: 0 });
  const sidewalk = (i) => GY + 38 + (i % 4) * 14;
  persons.forEach((p, i) => gsap.set(p, { y: sidewalk(i), scale: 1.05 + (i % 4) * 0.07, svgOrigin: '0 0' }));

  // ── 1 · Abertura ────────────────────────────────────────────────────────
  tl.set('.s-head', { autoAlpha: 1 }, 0);
  tl.to(towerA, { opacity: 0.55, duration: 1.4 }, 0.2);
  tl.to('.h-plot, .h-fill, .h-sign, .h-awn', { opacity: 0.55, duration: 1.4 }, 0.2);
  tl.to(hs, { x: -880, duration: 0.01 }, 0);
  const wA = (id, n, at) => tl.to($(`.hw:nth-child(${n})`), { autoAlpha: 1, y: 0, duration: 0.7 }, at - 0.1);
  wA('abertura', 1, W('abertura', 'aluguel'));
  wA('abertura', 2, W('abertura', 'ou'));
  wA('abertura', 3, W('abertura', 'casa'));
  wA('abertura', 4, W('abertura', 'sua'));
  tl.to(wlA.slice(0, 7), { opacity: 1, duration: 0.4, stagger: 0.12 }, W('abertura', 'aluguel'));
  tl.to('.h-win, .h-door', { opacity: 1, duration: 0.5 }, W('abertura', 'casa'));
  tl.to('.s-head', { autoAlpha: 0, y: -24, duration: 0.6, ease: 'power1.in' }, S('condominio') - 0.5);
  tl.to(wlA, { opacity: 0, duration: 0.3 }, S('condominio') - 0.4);
  tl.to([hs], { x: -1500, opacity: 0, duration: 1.0, ease: 'power2.in' }, S('condominio') - 0.6);

  // ── 2 · Condomínio ──────────────────────────────────────────────────────
  tl.to(towerA, { opacity: 1, duration: 0.8 }, S('condominio') - 0.5);
  const cond = copyIn('condominio', S('condominio') + 0.2);
  item(cond, 0, W('condominio', 'estrutura') - 0.2);
  item(cond, 1, W('condominio', 'regras') - 0.3);
  item(cond, 2, W('condominio', 'condominio') + 0.4);
  tl.to(shuffled(wlA).slice(0, 18), { opacity: 1, duration: 0.35, stagger: 0.2 }, W('condominio', 'condominio'));
  tl.to(mine, { opacity: 1, duration: 0.5, attr: { fill: K.saffron } }, W('condominio', 'voce'));
  tl.to('#glowMine', { opacity: 1, duration: 0.6 }, W('condominio', 'voce'));
  // posição do brilho na unidade
  const mw = $('#tA .wd[data-r="2"][data-q="2"] rect');
  const mx = +mw.getAttribute('x') + +mw.getAttribute('width') / 2, my = +mw.getAttribute('y') + +mw.getAttribute('height') / 2;
  gsap.set('#glowMine', { x: mx, y: my });
  tl.fromTo('#board', { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.7, immediateRender: false }, W('condominio', 'regras') - 0.2);

  // ── 3 · Despejo ─────────────────────────────────────────────────────────
  tl.to(cond, { autoAlpha: 0, y: -20, duration: 0.5, ease: 'power1.in' }, S('despejo') - 0.5);
  tl.to('#board', { opacity: 0, x: -40, duration: 0.5 }, S('despejo') - 0.3);
  const desp = copyIn('despejo', S('despejo') + 0.2);
  tl.to(mine, { duration: 0.35, attr: { fill: K.tomato } }, W('despejo', 'despejado'));
  item(desp, 0, W('despejo', 'bloqueada') - 0.2);
  tl.fromTo('#lock', { opacity: 0, y: mx * 0 + 120 }, { opacity: 1, y: my - 2, x: mx, duration: 0.6, ease: 'bounce.out', immediateRender: false }, W('despejo', 'bloqueada') - 0.1);
  tl.fromTo('#chart', { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.5, immediateRender: false }, W('despejo', 'alcance') - 0.3);
  item(desp, 1, W('despejo', 'alcance') - 0.1);
  $$('.bar').forEach((b, i) => tl.to(b, { scaleY: 0.2, svgOrigin: `${868 + i * 48 + 16} 490`, duration: 0.7, ease: 'power2.in' }, W('despejo', 'cortado') + i * 0.06));
  item(desp, 2, W('despejo', 'regra') - 0.1);
  tl.fromTo('#notice', { opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, W('despejo', 'aviso') - 0.2);
  tl.to([desp, '#chart', '#notice', '#lock'], { autoAlpha: 0, duration: 0.5 }, S('movimento') - 0.3);
  tl.to(mine, { duration: 0.4, attr: { fill: K.saffron } }, S('movimento') - 0.3);

  // ── 4 · Movimento ───────────────────────────────────────────────────────
  const mov = copyIn('movimento', S('movimento') + 0.2);
  item(mov, 0, W('movimento', 'gente') - 0.2);
  item(mov, 1, W('movimento', 'descobrem') - 0.3);
  tl.to(wlA, { opacity: 1, duration: 0.3, stagger: 0.06 }, S('movimento'));
  const t0 = S('movimento'), t1 = E('movimento');
  persons.forEach((p, i) => {
    const start = t0 + 0.3 + i * 0.55, dur = 5.2 + (i % 3) * 0.6;
    tl.fromTo(p, { x: -140, opacity: 1 }, { x: 2060, duration: dur, ease: 'none', immediateRender: false }, start);
    tl.to(p, { y: `-=${5}`, duration: 0.22, yoyo: true, repeat: Math.floor(dur / 0.22), ease: 'sine.inOut' }, start);
  });
  tl.fromTo('#glowMine', { scale: 0.6 }, { scale: 1.5, duration: 0.7, yoyo: true, repeat: 2, svgOrigin: `${mx} ${my}` }, W('movimento', 'descobrem'));

  // ── 5 · Movimento emprestado ────────────────────────────────────────────
  tl.to(mov, { autoAlpha: 0, y: -20, duration: 0.5, ease: 'power1.in' }, S('muda') - 0.5);
  const mud = copyIn('muda', S('muda') + 0.2);
  tl.to([towerB, towerC], { opacity: 1, y: 0, duration: 1.0, stagger: 0.2 }, S('muda') - 0.2);
  tl.to(wlC, { opacity: 1, duration: 0.3, stagger: 0.06 }, W('muda', 'badalado') - 0.3);
  item(mud, 0, W('muda', 'hoje') - 0.2);
  tl.to(wlC, { opacity: 0, duration: 0.3, stagger: 0.07 }, W('muda', 'esvaziar'));
  tl.to(wlA, { opacity: 0, duration: 0.3, stagger: 0.04 }, W('muda', 'esvaziar') + 0.2);
  tl.to(wlB, { opacity: 1, duration: 0.3, stagger: 0.06 }, W('muda', 'amanha') - 0.2);
  item(mud, 1, W('muda', 'amanha') - 0.2);
  tl.to(mine, { opacity: 0, duration: 0.3 }, W('muda', 'esvaziar') + 0.2);
  tl.to('#glowMine', { opacity: 0, duration: 0.5 }, W('muda', 'esvaziar'));
  // pessoas vão para o prédio da direita
  persons.slice(0, 8).forEach((p, i) => {
    const s0 = S('muda') + 0.2 + i * 0.25;
    tl.fromTo(p, { x: 900 + i * 90, opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, s0);
    tl.to(p, { x: 1700 + (i % 4) * 36, duration: 4.5, ease: 'power1.inOut' }, W('muda', 'esvaziar') - 0.2 + i * 0.1);
  });
  persons.slice(0, 8).forEach((p) => tl.to(p, { opacity: 0, duration: 0.4 }, S('casa') - 0.9));

  // ── 6 · A casa própria ──────────────────────────────────────────────────
  tl.to(mud, { autoAlpha: 0, y: -20, duration: 0.5, ease: 'power1.in' }, S('casa') - 0.5);
  tl.to([towerA, towerB, towerC], { opacity: 0, y: 90, duration: 0.9, ease: 'power2.in' }, S('casa') - 0.9);
  const cs = copyIn('casa', S('casa') + 0.2);
  tl.set(hs, { x: 0, opacity: 1 }, S('casa') - 0.2);
  tl.fromTo('#house', { opacity: 1 }, { opacity: 1, duration: 0.01 }, 0);
  tl.set('.h-plot, .h-fill, .h-sign, .h-door, .h-win, .h-awn, .h-scaf, .h-fence', { opacity: 0 }, S('casa') - 0.19);
  tl.to('.h-plot', { opacity: 1, duration: 0.6 }, S('casa') - 0.1);
  tl.to('.h-fence', { opacity: 1, duration: 0.5 }, S('casa') + 0.1);
  // planta: o desenho da loja aparece em linhas
  tl.to('.h-line path', { strokeDashoffset: 0, duration: 0.7, stagger: 0.09, ease: 'power1.inOut' }, W('casa', 'decide'));
  item(cs, 0, W('casa', 'planta') - 0.2);
  // acabamento: a parede sobe com andaime, entra o toldo, a vitrine acende
  const rise = W('casa', 'acabamento') - 0.15;
  tl.to('.h-fence', { opacity: 0, duration: 0.3 }, rise);
  tl.fromTo('.h-fill', { opacity: 1, scaleY: 0 }, { opacity: 1, scaleY: 1, duration: 0.7, ease: 'power2.out', immediateRender: false }, rise);
  tl.to('.h-scaf', { opacity: 1, duration: 0.3 }, rise);
  tl.fromTo('.h-awn', { opacity: 0, scaleY: 0.2 }, { opacity: 1, scaleY: 1, duration: 0.4, ease: 'back.out(1.5)', immediateRender: false }, rise + 0.7);
  tl.to('.h-line', { opacity: 0, duration: 0.4 }, rise + 0.6);
  tl.to('.h-scaf', { opacity: 0, duration: 0.4 }, rise + 1.0);
  tl.to('.h-win, .h-door', { opacity: 1, duration: 0.4 }, rise + 1.1);
  item(cs, 1, W('casa', 'acabamento') - 0.2);
  tl.fromTo('.h-sign', { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.6, ease: 'back.out(1.6)', immediateRender: false }, W('casa', 'regras') - 0.1);
  item(cs, 2, W('casa', 'regras') - 0.2);
  tl.to('#glowHouse', { opacity: 1, duration: 1.2 }, W('casa', 'sindico'));

  // ── 7 · Segurança ───────────────────────────────────────────────────────
  tl.to(cs, { autoAlpha: 0, y: -20, duration: 0.5, ease: 'power1.in' }, S('seguranca') - 0.5);
  const seg = copyIn('seguranca', S('seguranca') + 0.2);
  const tagPos = [[1330, 360], [1100, 520], [1560, 520]];
  $$('.tag').forEach((tg, i) => {
    const w = ['dominio', 'contatos', 'conteudo'][i];
    gsap.set(tg, { x: tagPos[i][0], y: tagPos[i][1] - 60 });
    tl.fromTo(tg, { opacity: 0, y: tagPos[i][1] - 60 }, { opacity: 1, y: tagPos[i][1] - 120 + (i === 0 ? -20 : 0), duration: 0.6, ease: 'back.out(1.8)', immediateRender: false }, W('seguranca', w) - 0.1);
    item(seg, i, W('seguranca', w) - 0.2);
  });
  gsap.set('#shield', { x: 1330, y: 560, svgOrigin: '1330 560' });
  tl.fromTo('#shield', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(2)', immediateRender: false }, W('seguranca', 'expulsa') - 0.2);
  tl.to(['#shield', '.tag'], { opacity: 0, duration: 0.5 }, S('jogada') - 0.4);

  // ── 8 · A jogada certa ─────────────────────────────────────────────────
  tl.to(seg, { autoAlpha: 0, y: -20, duration: 0.5, ease: 'power1.in' }, S('jogada') - 0.5);
  const jog = copyIn('jogada', S('jogada') + 0.2);
  // prédio pequeno à esquerda, casa à direita
  tl.to(towerA, { x: -330, y: 0, scale: 0.7, opacity: 1, duration: 1.1, ease: 'power2.inOut' }, S('jogada') - 0.3);
  tl.to(wlA, { opacity: 1, duration: 0.3, stagger: 0.03 }, S('jogada') + 0.4);
  tl.to(hs, { x: 330, scale: 0.78, duration: 1.1, ease: 'power2.inOut' }, S('jogada') - 0.3);
  tl.to('#glowHouse', { opacity: 0.6, duration: 0.5 }, S('jogada'));
  gsap.set('#lblTower', { x: 1000, y: 340 }); gsap.set('#lblHouse', { x: 1660, y: 440 });
  tl.to('#lblTower', { opacity: 1, duration: 0.5 }, W('jogada', 'atrai') - 0.1);
  item(jog, 0, W('jogada', 'atrai') - 0.2);
  // fluxo de gente: do prédio para a casa, entrando pela porta
  const dx0 = 1330 - 330 + (1330 - 1330) * 0; // centro do prédio após mover
  persons.forEach((p, i) => {
    const start = W('jogada', 'atrai') + i * 0.7, dur = 3.6;
    tl.set(p, { x: 1030 + (i % 3) * 20, opacity: 1 }, start);
    tl.to(p, { x: 1590, duration: dur, ease: 'none' }, start);
    tl.to(p, { opacity: 0, duration: 0.2 }, start + dur - 0.1);
    tl.to(p, { y: `-=${5}`, duration: 0.22, yoyo: true, repeat: Math.floor(dur / 0.22), ease: 'sine.inOut' }, start);
  });
  tl.to('#lblHouse', { opacity: 1, duration: 0.5 }, W('jogada', 'recebe') - 0.1);
  item(jog, 1, W('jogada', 'recebe') - 0.2);

  // ── 9 · Fecho ───────────────────────────────────────────────────────────
  tl.to(jog, { autoAlpha: 0, y: -20, duration: 0.5, ease: 'power1.in' }, S('fecho') - 0.5);
  tl.to(['#lblTower', '#lblHouse'], { opacity: 0, duration: 0.4 }, S('fecho') - 0.5);
  tl.to(towerA, { opacity: 0, y: 60, duration: 0.8 }, S('fecho') - 0.4);
  tl.to(hs, { x: 0, scale: 1, duration: 1.1, ease: 'power2.inOut' }, S('fecho') - 0.4);
  tl.to('#glowHouse', { opacity: 1, duration: 1.0 }, S('fecho'));
  tl.set('.s-end', { autoAlpha: 1 }, S('fecho'));
  tl.fromTo('.end-name', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.9, immediateRender: false }, W('fecho', 'construa') - 0.4);
  // ── 10 · Orçamento (CTA) ────────────────────────────────────────────────
  tl.to('.end-name', { autoAlpha: 0, y: -20, duration: 0.5, ease: 'power1.in' }, S('orcamento') - 0.4);
  tl.set('.s-cta', { autoAlpha: 1 }, S('orcamento') - 0.2);
  tl.fromTo('.cta-title', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.8, immediateRender: false }, S('orcamento'));
  tl.fromTo('.cta-btn', { autoAlpha: 0, y: 24, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, ease: 'back.out(1.6)', immediateRender: false }, W('orcamento', 'comigo') - 0.1);
  tl.fromTo('.cta-btn', { boxShadow: '0 0 0 0px rgba(255,196,74,0.5), 0 24px 50px -16px rgba(0,0,0,0.6)' }, { boxShadow: '0 0 0 22px rgba(255,196,74,0), 0 24px 50px -16px rgba(0,0,0,0.6)', duration: 1.0, repeat: 3, ease: 'power1.out', immediateRender: false }, W('orcamento', 'orcamento') - 0.1);
  tl.fromTo('.s-cta .end-url', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.7, immediateRender: false }, W('orcamento', 'orcamento') + 0.3);
  tl.fromTo('.end-credit', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 1.4, ease: 'power1.out' }, c.lastCueEnd() + 0.2);

  c.finish();
});
