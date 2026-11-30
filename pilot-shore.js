const pilotShore = (() => {
  const width = 480;
  const height = 300;
  const oldRouteColor = '#3f6d74';
  const newRouteColor = '#a34918';
  const castArcColor = '#2a7d79';

  const firstBank = {
    side: 'left',
    stand: [84, 212],
    rodTip: [112, 193],
    grass: [348, 114],
    bank: 'M0 132 Q45 145 65 177 Q94 222 159 230 Q212 244 231 300 H0Z',
    shallow: 'M0 116 Q56 132 79 169 Q110 210 171 218 Q228 234 252 300 H0Z',
    far: [268, 52],
    grassEdge: [306, 140],
    unsearchedArc: 'M304 148 Q344 157 389 135',
    unsearchedLabel: [356, 174],
    standLabel: [78, 258],
    farLabel: [254, 42, 'end'],
    grassEdgeLabel: [314, 170, 'start'],
    bankTufts: [[22, 172], [44, 212], [26, 260], [148, 258], [186, 274]]
  };

  const newBank = {
    side: 'right',
    stand: [378, 220],
    rodTip: [350, 201],
    grass: [120, 118],
    bank: 'M480 154 Q436 164 409 193 Q381 219 337 235 Q283 246 270 300 H480Z',
    shallow: 'M480 138 Q426 150 395 182 Q368 208 323 222 Q267 235 249 300 H480Z',
    far: [218, 72],
    farther: [194, 46],
    grassEdge: [158, 140],
    unsearchedArc: 'M82 140 Q124 159 166 146',
    unsearchedLabel: [120, 178],
    standLabel: [384, 266],
    farLabel: [232, 74, 'start'],
    fartherLabel: [208, 44, 'start'],
    grassEdgeLabel: [150, 172, 'middle'],
    bankTufts: [[454, 196], [428, 236], [448, 270], [332, 266], [298, 280]]
  };

  const repeatOffsets = [[-11, -6], [-6, 6], [0, 0], [7, 7], [11, -5]];

  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOut = t => 1 - (1 - t) * (1 - t);
  const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function pointOnLine(start, end, t) {
    return [lerp(start[0], end[0], t), lerp(start[1], end[1], t)];
  }

  function castControl(start, end) {
    const mx = (start[0] + end[0]) / 2;
    const my = (start[1] + end[1]) / 2;
    const lift = Math.max(42, Math.hypot(end[0] - start[0], end[1] - start[1]) * 0.24);
    return [mx, Math.max(16, my - lift)];
  }

  function quadPoint(p0, p1, p2, t) {
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
    ];
  }

  function quadTangent(p0, p1, p2, t) {
    return [
      2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]),
      2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])
    ];
  }

  function quadSubPath(p0, p1, p2, t) {
    const k = clamp(t);
    const q0 = [lerp(p0[0], p1[0], k), lerp(p0[1], p1[1], k)];
    const end = quadPoint(p0, p1, p2, k);
    return `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} Q${q0[0].toFixed(1)} ${q0[1].toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}`;
  }

  function arrowHead(x, y, angleDeg, color, scale = 1) {
    return `<path d="M-6.5 -4.5 L2.5 0 L-6.5 4.5" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angleDeg.toFixed(1)}) scale(${scale})"/>`;
  }

  function routeLine(start, end, color, options = {}) {
    const [x1, y1] = start;
    const [x2, y2] = end;
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const dash = options.dashed ? `stroke-dasharray="${options.dash || '8 6'}"` : '';
    const opacity = options.opacity !== undefined ? `opacity="${options.opacity}"` : '';
    const arrows = (options.arrows || [0.54]).map(f => {
      const [ax, ay] = pointOnLine(start, end, f);
      return arrowHead(ax, ay, angle, color, options.arrowScale || 1);
    }).join('');
    return `<g ${opacity}><path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${color}" stroke-width="${options.width || 3}" ${dash} fill="none" stroke-linecap="round"/>${arrows}</g>`;
  }

  function marker(x, y, title, labelPos, accent = '#23575b') {
    const [lx, ly, anchor] = labelPos;
    return `<g class="shore-marker">
      <circle cx="${x}" cy="${y}" r="7.5" fill="#fff8d7" stroke="${accent}" stroke-width="3"/>
      <circle cx="${x}" cy="${y}" r="2.6" fill="${accent}"/>
      <text x="${lx}" y="${ly}" text-anchor="${anchor}" class="map-note">${title}</text>
    </g>`;
  }

  function reeds(x, y) {
    const blades = [
      [-33, 6, 20], [-28, 16, 15], [-17, -1, 24], [-12, 13, 28],
      [0, 6, 32], [10, -4, 21], [14, 13, 24], [25, 4, 22], [31, 14, 17]
    ];
    const paths = blades.map(([a, b, c]) =>
      `<path d="M${a} ${b} q-9 -10 -7 -${c} M${a} ${b} q1 -13 8 -${c - 2}" />`).join('');
    return `<g transform="translate(${x} ${y})">
      <ellipse rx="51" ry="22" fill="#9bcba4" opacity="0.55"/>
      <ellipse rx="44" ry="17" fill="#7eb88c"/>
      <circle cx="-24" cy="10" r="4.5" fill="#639e74"/>
      <circle cx="20" cy="-7" r="4" fill="#639e74"/>
      <g fill="none" stroke="#2d6e54" stroke-width="2.9" stroke-linecap="round">${paths}</g>
    </g>`;
  }

  function bankDecor(bank) {
    const tufts = bank.bankTufts.map(([x, y]) =>
      `<path d="M${x} ${y} l-4 -7 M${x} ${y} l1 -8 M${x} ${y} l5 -6" fill="none" stroke="#85a474" stroke-width="2" stroke-linecap="round"/>`
    ).join('');
    return `<path d="${bank.shallow}" fill="#d6ebe1" opacity="0.72"/>
      <path d="${bank.bank}" fill="#ead7a2" stroke="#7a9a76" stroke-width="3"/>
      <path d="${bank.bank}" fill="none" stroke="#d1bc82" stroke-width="1.5" stroke-dasharray="10 8"/>
      ${tufts}`;
  }

  function anglerMarkup(bank) {
    const [x, y] = bank.stand;
    const flip = bank.side === 'left' ? 1 : -1;
    return `<g class="shore-angler" transform="translate(${x} ${y}) scale(${flip} 1)">
      <ellipse cx="0" cy="11" rx="13" ry="6" fill="#c7b27a" opacity="0.65"/>
      <path d="M-5 5 l-3 9 M1 7 l1 8" stroke="#173f44" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="-1" cy="2" rx="10" ry="8.5" fill="#efab59" stroke="#173f44" stroke-width="2"/>
      <circle cx="0" cy="-6" r="6.2" fill="#f9d799" stroke="#173f44" stroke-width="2"/>
      <path d="M1 -10 l9 3 -7 2.5 Z" fill="#3a5e56"/>
      <g class="shore-rod" transform="rotate(0)">
        <path d="M4 3 L12 -3 L28 -19" fill="none" stroke="#173f44" stroke-width="2.8" stroke-linecap="round"/>
        <circle cx="11" cy="-2" r="2.6" fill="#fff7dc" stroke="#173f44" stroke-width="1.5"/>
        <circle cx="28" cy="-19" r="1.8" fill="#173f44"/>
      </g>
    </g>`;
  }

  function lureMarkup() {
    return `<g class="shore-lure" stroke="#173f44" stroke-linejoin="round" style="display:none">
      <path class="shore-wake" d="M-13 0 Q-22 -6 -29 -9 M-13 0 Q-22 6 -29 9" fill="none" stroke="#eefbf6" stroke-width="2" stroke-linecap="round" opacity="0"/>
      <path d="M-12 0 Q-2 -9.5 12 -1.5 Q7 8.5 -7 5.2 L-14 8 L-11 2 Z" fill="#ff9f50" stroke-width="2.1"/>
      <path d="M-5 -2 Q1 -4.5 7 -1.5" fill="none" stroke="#ffe1b8" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="6.2" cy="-1.6" r="1.5" fill="#173f44"/>
    </g>`;
  }

  const cycleDuration = 6400;
  const cycleTiming = {
    castEnd: 0.25,
    splashEnd: 0.375,
    retrieveStart: 0.625,
    retEnd: 0.9375
  };
  const cycleCues = [
    [0, '抛出'],
    [cycleTiming.castEnd, '落水'],
    [cycleTiming.splashEnd, '下沉', 3400 / cycleDuration],
    [cycleTiming.retrieveStart, '收回', 4600 / cycleDuration]
  ];

  const modeMeta = {
    cycle: {
      duration: cycleDuration,
      legend: [
        { cls: 'swatch-cast', text: '抛出弧线' },
        { cls: 'swatch-old', text: '水下路线' },
        { cls: 'swatch-lure', text: '同一只拟饵' }
      ]
    },
    return: {
      duration: 4200,
      legend: [
        { cls: 'swatch-old', text: '回收路线（向岸）' },
        { cls: 'swatch-pin', text: '落点' },
        { cls: 'swatch-lure', text: '拟饵沿线收回' }
      ]
    },
    repeat: {
      duration: 5400,
      legend: [
        { cls: 'swatch-old', text: '五竿明水路线' },
        { cls: 'swatch-miss', text: '未搜草缘' }
      ]
    },
    compare: {
      duration: 4400,
      legend: [
        { cls: 'swatch-old', text: '已收五竿' },
        { cls: 'swatch-new', text: '新路线（草外侧）' },
        { cls: 'swatch-lure', text: '拟饵' }
      ]
    },
    old: {
      duration: 5200,
      legend: [
        { cls: 'swatch-old', text: '已收五竿（右岸）' },
        { cls: 'swatch-miss', text: '草外侧未搜' }
      ]
    },
    farther: {
      duration: 4400,
      legend: [
        { cls: 'swatch-old', text: '原五竿路线' },
        { cls: 'swatch-new', text: '再往远处（大半重叠）' },
        { cls: 'swatch-miss', text: '草缘仍未搜' }
      ]
    },
    edge: {
      duration: 4400,
      legend: [
        { cls: 'swatch-old', text: '原五竿路线' },
        { cls: 'swatch-new', text: '试走草外侧' },
        { cls: 'swatch-lure', text: '拟饵' }
      ]
    }
  };

  const profileHeight = 150;
  const profileCast = [[125, 44], [266, -2], [389, 75]];
  const profileReturn = [[389, 115], [270, 116], [145, 95]];

  function sideProfileMarkup() {
    return `<div class="shore-profile">
      <svg viewBox="0 0 480 ${profileHeight}" role="img" aria-label="水下深浅的侧视示意">
      <rect width="480" height="${profileHeight}" fill="#f8efd9"/>
      <path d="M0 75Q100 72 195 75T480 75V150H0Z" fill="#c6e2d6"/>
      <path d="M18 92q25-4 42-1m120 12q18-3 31-1m194 22q21-2 51 0M201 86q16-3 40 0" fill="none" stroke="#81b4a6" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M0 56q61 1 86 25t65 40q53 19 118 17t211 0v12H0Z" fill="#dfcda5" stroke="#9b8a65" stroke-width="1.2"/>
      <path d="M0 68q53 2 80 27m8 6q33 27 66 32m47 12q26 3 52 2m48-1q30-2 49 0" stroke="#aa966d" stroke-width="1" stroke-dasharray="6 4" fill="none"/>
      <path d="M4 56q3-8 2-15m1 15q5-7 10-7m69 34q-3-7-2-13m2 13q3-6 7-9" stroke="#6e845b" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M90 76q57-3 93 0t110 0t186-1" stroke="#528980" stroke-width="1.4" fill="none"/>
      <path d="M29 60L53 56" stroke="#173f44" stroke-width="5" stroke-linecap="round"/>
      <path d="M49 57q31-9 76-13m-16 0v4m-21 0v4m-28 4 4 7 9-1" stroke="#173f44" stroke-width="1.6" stroke-linecap="round" fill="none"/>
      <rect x="10" y="9" width="132" height="28" rx="14" fill="#fff7dc" stroke="#c8d6c7" stroke-width="1.2"/>
      <text x="76" y="28" text-anchor="middle" class="map-key">侧看 · 看深浅</text>
      <text x="464" y="66" text-anchor="end" class="map-key">水面</text>
      <circle cx="389" cy="75" r="4.5" fill="#fff7dc" stroke="#447575" stroke-width="1.5"/>
      <path class="profile-cast" fill="none" stroke="${castArcColor}" stroke-width="2.2" stroke-dasharray="5 5" stroke-linecap="round"/>
      <path class="profile-line" fill="none" stroke="#3b645f" stroke-width="1.25" opacity=".56"/>
      <path class="profile-track" fill="none" stroke="${oldRouteColor}" stroke-width="2.7" stroke-linecap="round"/>
      ${lureMarkup()}
      </svg>
    </div>`;
  }

  function buildMarkup(bank, mode, label) {
    const meta = modeMeta[mode];
    const waterMarks = [
      [40, 56], [96, 98], [225, 64], [431, 108], [292, 188],
      [181, 162], [415, 192], [66, 108], [202, 214], [362, 46]
    ];
    const marks = waterMarks.map(([x, y]) =>
      `<path d="M${x} ${y} q6 3 12 0 m4 0 h5" fill="none" stroke="#7ab8ad" stroke-width="1.6" stroke-linecap="round"/>`
    ).join('');

    let staticOverlays = '';
    const hasRepeatContext = ['compare', 'farther', 'edge'].includes(mode);
    if (hasRepeatContext) {
      for (const [dx, dy] of repeatOffsets) {
        staticOverlays += routeLine(
          [bank.far[0] + dx, bank.far[1] + dy],
          bank.rodTip,
          oldRouteColor,
          { width: 1.8, opacity: 0.52, arrows: [0.56], arrowScale: 0.78 }
        );
      }
      staticOverlays += marker(...bank.far, '五竿落点', bank.farLabel, '#23575b');
    }

    const isCycle = mode === 'cycle';
    if (isCycle || mode === 'return') {
      staticOverlays += marker(...bank.far, '落点', bank.farLabel, '#23575b');
    }

    const showUnsearched = ['repeat', 'old', 'farther'].includes(mode);
    if (showUnsearched) {
      const missText = mode === 'old' ? '草外侧未搜' : '未搜草缘';
      staticOverlays += `<g class="shore-unsearched">
        <path d="${bank.unsearchedArc}" fill="none" stroke="#c86b28" stroke-width="14" stroke-linecap="round" opacity="0.16"/>
        <path d="${bank.unsearchedArc}" fill="none" stroke="#b35318" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round"/>
        <text x="${bank.unsearchedLabel[0]}" y="${bank.unsearchedLabel[1]}" text-anchor="middle" class="map-note map-warn">${missText}</text>
      </g>`;
    }

    if (mode === 'compare' || mode === 'edge') {
      staticOverlays += marker(...bank.grassEdge, '试走草外侧', bank.grassEdgeLabel, newRouteColor);
    }
    if (mode === 'farther') {
      staticOverlays += marker(...bank.farther, '再往远处', bank.fartherLabel, newRouteColor);
    }

    const repeatTracks = (mode === 'repeat' || mode === 'old')
      ? `<g class="shore-repeat-tracks">${repeatOffsets.map(([dx, dy], idx) => {
          const p = [bank.far[0] + dx, bank.far[1] + dy];
          return `<g class="shore-track" data-idx="${idx}" opacity="0">${routeLine(p, bank.rodTip, oldRouteColor, { width: 2.1, arrows: [0.54], arrowScale: 0.82 })}</g>`;
        }).join('')}${marker(...bank.far, '五竿落点', bank.farLabel, '#23575b')}</g>`
      : '';

    const legendHtml = meta.legend.map(item =>
      `<span class="shore-legend-item"><span class="shore-swatch ${item.cls}" aria-hidden="true"></span>${item.text}</span>`
    ).join('');

    const duration = meta.duration / 1000;
    const jumps = isCycle ? `<div class="shore-jumps" role="group" aria-label="跳到一竿的关键动作">
      ${cycleCues.map(([start, text, at = start]) => `<button type="button" data-shore-jump="${at}">${text}</button>`).join('')}
    </div>` : '';
    return `<div class="shore-stage" data-mode="${mode}">
      <div class="shore-diagrams${isCycle ? ' shore-perspectives' : ''}">
      <svg class="diagram shore-map" viewBox="0 0 ${width} ${height}" role="img" aria-label="${isCycle ? '整次抛投与回收的俯视路线' : label}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="shore-water-grad" cx="52%" cy="38%" r="72%">
            <stop offset="0%" stop-color="#c9eadf"/>
            <stop offset="100%" stop-color="#afd9cc"/>
          </radialGradient>
        </defs>
        <rect width="${width}" height="${height}" rx="12" fill="url(#shore-water-grad)"/>
        ${marks}
        ${bankDecor(bank)}
        ${reeds(bank.grass[0], bank.grass[1])}
        <text class="map-note" x="${bank.grass[0]}" y="${bank.grass[1] - 38}" text-anchor="middle">草带</text>
        ${staticOverlays}
        ${repeatTracks}
        <g class="shore-dynamic">
          <path class="shore-cast-shadow" d="" fill="none" stroke="#366c68" stroke-width="2" stroke-dasharray="3 5" opacity="0"/>
          <path class="shore-cast-arc" d="" fill="none" stroke="${castArcColor}" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" opacity="0"/>
          <g class="shore-cast-arrow" opacity="0"></g>
          <path class="shore-retrieve-guide" d="" fill="none" stroke="${oldRouteColor}" stroke-width="2.4" opacity="0"/>
          <path class="shore-retrieve-trail" d="" fill="none" stroke="${oldRouteColor}" stroke-width="3.6" stroke-linecap="round" opacity="0"/>
          <g class="shore-retrieve-arrows" opacity="0"></g>
          <path class="shore-taut-line" d="" fill="none" stroke="#164b52" stroke-width="1.6" opacity="0"/>
          <g class="shore-ripples" opacity="0">
            <ellipse class="shore-ripple-1" cx="0" cy="0" rx="8" ry="4" fill="none" stroke="#3e827a" stroke-width="2.2"/>
            <ellipse class="shore-ripple-2" cx="0" cy="0" rx="14" ry="7" fill="none" stroke="#5b9c93" stroke-width="1.6"/>
          </g>
          ${lureMarkup()}
        </g>
        ${anglerMarkup(bank)}
        <text class="map-note" x="${bank.standLabel[0]}" y="${bank.standLabel[1]}" text-anchor="middle">站位</text>
        <g class="shore-badge">
          <rect x="10" y="10" width="132" height="28" rx="14" fill="#fff7dc" stroke="#c8d6c7" stroke-width="1.2"/>
          <text x="76" y="29" text-anchor="middle" class="map-key">${isCycle ? '俯看 · 看路线' : '从正上方俯看'}</text>
        </g>
        <g class="shore-counter" opacity="0">
          <rect x="336" y="10" width="134" height="28" rx="14" fill="#fff7dc" stroke="#c8d6c7" stroke-width="1.2"/>
          <text x="403" y="29" text-anchor="middle" class="map-key shore-counter-text"></text>
        </g>
      </svg>
      ${isCycle ? sideProfileMarkup() : ''}
      </div>
      <div class="shore-legend" aria-label="图例">${legendHtml}</div>
      <div class="shore-controls" role="group" aria-label="教学动画控制">
        <div class="shore-timeline">
          <input type="range" min="0" max="${duration}" step="0.1" value="0" aria-label="演示进度">
          <span class="shore-time" aria-hidden="true">0.0 / ${duration.toFixed(1)} 秒</span>
        </div>
        <div class="shore-actions">
          <button type="button" class="shore-toggle">播放</button>
          <button type="button" class="shore-replay">重播</button>
          ${jumps}
        </div>
        <p class="shore-phase"></p>
      </div>
    </div>`;
  }

  function mountScene(container, bank, mode) {
    const stage = container.querySelector('.shore-stage');
    if (!stage) return () => {};
    const meta = modeMeta[mode];
    const toggleBtn = stage.querySelector('.shore-toggle');
    const replayBtn = stage.querySelector('.shore-replay');
    const phaseEl = stage.querySelector('.shore-phase');
    const scrub = stage.querySelector('input');
    const clock = stage.querySelector('.shore-time');
    const jumps = [...stage.querySelectorAll('[data-shore-jump]')];
    const isCycle = mode === 'cycle';
    const profile = stage.querySelector('.shore-profile');

    const castArc = stage.querySelector('.shore-cast-arc');
    const castShadow = stage.querySelector('.shore-cast-shadow');
    const castArrow = stage.querySelector('.shore-cast-arrow');
    const retrieveGuide = stage.querySelector('.shore-retrieve-guide');
    const retrieveTrail = stage.querySelector('.shore-retrieve-trail');
    const retrieveArrows = stage.querySelector('.shore-retrieve-arrows');
    const tautLine = stage.querySelector('.shore-taut-line');
    const ripples = stage.querySelector('.shore-ripples');
    const ripple1 = stage.querySelector('.shore-ripple-1');
    const ripple2 = stage.querySelector('.shore-ripple-2');
    const lure = stage.querySelector('.shore-lure');
    const wake = stage.querySelector('.shore-wake');
    const rod = stage.querySelector('.shore-rod');
    const counter = stage.querySelector('.shore-counter');
    const counterText = stage.querySelector('.shore-counter-text');
    const repeatTrackEls = [...stage.querySelectorAll('.shore-track')];

    let t = 0;
    let startedAt = 0;
    let rafId = null;

    function setLure(pos, angleDeg, scale = 1, wakeOpacity = 0) {
      lure.style.display = '';
      lure.setAttribute('transform', `translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)}) rotate(${angleDeg.toFixed(1)}) scale(${scale.toFixed(2)})`);
      wake.setAttribute('opacity', wakeOpacity.toFixed(2));
    }

    function setSplash(pos, progress) {
      if (progress >= 1) {
        ripples.setAttribute('opacity', '0');
        return;
      }
      const p = easeOut(progress);
      ripples.setAttribute('opacity', String((1 - p * 0.85).toFixed(2)));
      ripple1.setAttribute('cx', pos[0].toFixed(1));
      ripple1.setAttribute('cy', pos[1].toFixed(1));
      ripple1.setAttribute('rx', (7 + 16 * p).toFixed(1));
      ripple1.setAttribute('ry', (3.5 + 8 * p).toFixed(1));
      ripple2.setAttribute('cx', pos[0].toFixed(1));
      ripple2.setAttribute('cy', pos[1].toFixed(1));
      ripple2.setAttribute('rx', (11 + 23 * p).toFixed(1));
      ripple2.setAttribute('ry', (5.5 + 11.5 * p).toFixed(1));
    }

    function clearDynamic() {
      castArc.setAttribute('opacity', '0');
      castShadow.setAttribute('opacity', '0');
      castArrow.setAttribute('opacity', '0');
      retrieveGuide.setAttribute('opacity', '0');
      retrieveTrail.setAttribute('opacity', '0');
      retrieveArrows.setAttribute('opacity', '0');
      tautLine.setAttribute('opacity', '0');
      ripples.setAttribute('opacity', '0');
      counter.setAttribute('opacity', '0');
      lure.style.display = 'none';
      rod.setAttribute('transform', 'rotate(0)');
    }

    function renderCastRetrieve(target, progress, options) {
      const castEnd = options.castEnd;
      const splashEnd = options.splashEnd;
      const retEnd = options.retEnd;
      const retrieveStart = options.retrieveStart ?? splashEnd;
      const routeColor = options.routeColor;
      const dashed = options.dashed;
      const ctrl = castControl(bank.rodTip, target);
      const retrieveAngle = Math.atan2(bank.rodTip[1] - target[1], bank.rodTip[0] - target[0]) * 180 / Math.PI;
      const stopPt = pointOnLine(target, bank.rodTip, 0.91);

      if (progress < castEnd) {
        const p = easeInOut(progress / castEnd);
        const pos = quadPoint(bank.rodTip, ctrl, target, p);
        const [tx, ty] = quadTangent(bank.rodTip, ctrl, target, p);
        const flyAngle = Math.atan2(ty, tx) * 180 / Math.PI;
        const liftScale = 1 + 0.22 * Math.sin(Math.PI * p);

        castArc.setAttribute('d', quadSubPath(bank.rodTip, ctrl, target, p));
        castArc.setAttribute('opacity', '0.92');
        castShadow.setAttribute('d', `M${bank.rodTip[0]} ${bank.rodTip[1]} L${pointOnLine(bank.rodTip, target, p).map(v => v.toFixed(1)).join(' ')}`);
        castShadow.setAttribute('opacity', '0.35');
        if (p > 0.28) {
          const ap = quadPoint(bank.rodTip, ctrl, target, Math.min(p, 0.55));
          const [atx, aty] = quadTangent(bank.rodTip, ctrl, target, Math.min(p, 0.55));
          castArrow.innerHTML = arrowHead(ap[0], ap[1], Math.atan2(aty, atx) * 180 / Math.PI, castArcColor, 0.95);
          castArrow.setAttribute('opacity', '0.95');
        }
        rod.setAttribute('transform', `rotate(${(-14 + 26 * Math.min(1, p * 2.2)).toFixed(1)})`);
        setLure(pos, flyAngle, liftScale, 0);
        return 'cast';
      }

      if (options.keepCastArc) {
        castArc.setAttribute('d', quadSubPath(bank.rodTip, ctrl, target, 1));
        castArc.setAttribute('opacity', '0.55');
        const ap = quadPoint(bank.rodTip, ctrl, target, 0.52);
        const [atx, aty] = quadTangent(bank.rodTip, ctrl, target, 0.52);
        castArrow.innerHTML = arrowHead(ap[0], ap[1], Math.atan2(aty, atx) * 180 / Math.PI, castArcColor, 0.9);
        castArrow.setAttribute('opacity', '0.7');
      }

      if (progress < splashEnd) {
        const sp = (progress - castEnd) / (splashEnd - castEnd);
        setSplash(target, sp);
        tautLine.setAttribute('d', `M${bank.rodTip[0]} ${bank.rodTip[1]} L${target[0]} ${target[1]}`);
        tautLine.setAttribute('opacity', (0.3 + 0.5 * sp).toFixed(2));
        setLure(target, retrieveAngle, 1, 0);
        return 'splash';
      }

      if (progress < retrieveStart) {
        setLure(target, retrieveAngle, 1, 0);
        const [x, y] = pointOnLine(bank.rodTip, target, 0.58);
        tautLine.setAttribute('d', `M${bank.rodTip.join(' ')} Q${x + 9} ${y + 13} ${target.join(' ')}`);
        tautLine.setAttribute('opacity', '0.46');
        return 'sink';
      }

      const rp = clamp((progress - retrieveStart) / (retEnd - retrieveStart));
      const eased = easeInOut(rp);
      const pos = pointOnLine(target, stopPt, eased);

      retrieveGuide.setAttribute('d', `M${target[0]} ${target[1]} L${bank.rodTip[0]} ${bank.rodTip[1]}`);
      retrieveGuide.setAttribute('stroke', routeColor);
      retrieveGuide.setAttribute('stroke-dasharray', dashed ? '8 6' : 'none');
      retrieveGuide.setAttribute('opacity', dashed ? '0.5' : '0.35');

      retrieveTrail.setAttribute('d', `M${target[0]} ${target[1]} L${pos[0].toFixed(1)} ${pos[1].toFixed(1)}`);
      retrieveTrail.setAttribute('stroke', routeColor);
      retrieveTrail.setAttribute('stroke-dasharray', dashed ? '8 6' : 'none');
      retrieveTrail.setAttribute('opacity', '0.96');

      const arrowsHtml = [0.28, 0.66].filter(f => eased >= f).map(f => {
        const [ax, ay] = pointOnLine(target, stopPt, f);
        return arrowHead(ax, ay, retrieveAngle, routeColor, 1);
      }).join('');
      retrieveArrows.innerHTML = arrowsHtml;
      retrieveArrows.setAttribute('opacity', arrowsHtml ? '1' : '0');

      tautLine.setAttribute('d', `M${bank.rodTip[0]} ${bank.rodTip[1]} L${pos[0].toFixed(1)} ${pos[1].toFixed(1)}`);
      tautLine.setAttribute('opacity', '0.88');

      const rodPulse = rp < 1 ? Math.sin(rp * Math.PI * 10) * 1.8 : 0;
      rod.setAttribute('transform', `rotate(${rodPulse.toFixed(1)})`);
      setLure(pos, retrieveAngle, 1, rp < 0.98 ? 0.85 : 0.2);
      return rp < 1 ? 'retrieve' : 'hold';
    }

    const profileCastPath = profile?.querySelector('.profile-cast');
    const profileLine = profile?.querySelector('.profile-line');
    const profileTrack = profile?.querySelector('.profile-track');
    const profileBait = profile?.querySelector('.shore-lure');

    function renderProfile(progress) {
      const { castEnd, splashEnd, retrieveStart, retEnd } = cycleTiming;
      const fly = easeInOut(clamp(progress / castEnd));
      const sink = clamp((progress - splashEnd) / (retrieveStart - splashEnd));
      const home = easeInOut(clamp((progress - retrieveStart) / (retEnd - retrieveStart)));
      const [launch, apex, landing] = profileCast;
      const [turn, bend, finish] = profileReturn;
      const [x, y] = progress < castEnd
        ? quadPoint(launch, apex, landing, fly)
        : progress < retrieveStart
          ? pointOnLine(landing, turn, sink)
          : quadPoint(turn, bend, finish, home);

      profileCastPath.setAttribute('d', quadSubPath(launch, apex, landing, fly));
      profileCastPath.setAttribute('opacity', progress < castEnd ? '1' : '.45');
      const descent = sink > 0 ? `M${landing.join(' ')} L${landing[0]} ${lerp(landing[1], turn[1], sink)}` : '';
      const returnTrail = home > 0 ? quadSubPath(turn, bend, finish, home) : '';
      profileTrack.setAttribute('d', descent + returnTrail);
      const slack = 16 * Math.sin(Math.PI * sink);
      profileLine.setAttribute('d', `M${launch.join(' ')} Q${(launch[0] + x) / 2} ${(launch[1] + y) / 2 + slack} ${x} ${y}`);
      profileBait.style.display = '';
      profileBait.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${progress >= castEnd ? '-.78' : '.78'} .78)`);
    }

    function renderFrame(progress) {
      clearDynamic();
      let phaseText = '';

      if (mode === 'cycle') {
        const stageName = renderCastRetrieve(bank.far, progress, {
          ...cycleTiming, routeColor: oldRouteColor, dashed: false, keepCastArc: true
        });
        renderProfile(progress);
        phaseText = {
          cast: '抛出 · 橙色拟饵从竿尖飞向水面',
          splash: '落水 · 白圈标出这次的落点',
          sink: '下沉 · 俯看仍在落点，从侧面能看到饵往下走',
          retrieve: '收回 · 摇轮收线，拟饵沿实线向岸边走',
          hold: '收完一竿 · 俯看知道经过哪里，侧看知道经过哪一层'
        }[stageName];
      } else if (mode === 'return') {
        const stageName = renderCastRetrieve(bank.far, progress, {
          castEnd: 0.01, splashEnd: 0.16, retEnd: 0.88,
          routeColor: oldRouteColor, dashed: false, keepCastArc: false
        });
        phaseText = stageName === 'splash' ? '1. 拟饵落在白圈，鱼线绷紧'
          : stageName === 'retrieve' ? '2. 摇轮收线，拟饵沿实线回岸'
          : '完成一趟：从落点沿线回到站位';
      } else if (mode === 'repeat' || mode === 'old') {
        const count = repeatOffsets.length;
        const activeSpan = 0.82;
        if (progress >= activeSpan) {
          repeatTrackEls.forEach(el => el.setAttribute('opacity', '0.82'));
          counter.setAttribute('opacity', '1');
          counterText.textContent = '已收 5 / 5 竿';
          phaseText = mode === 'old'
            ? '五竿都在明水，左侧草缘仍未搜过'
            : '五竿几乎重叠，草带外缘仍未搜过';
        } else {
          const scaled = (progress / activeSpan) * count;
          const idx = Math.min(count - 1, Math.floor(scaled));
          const local = scaled - idx;
          repeatTrackEls.forEach((el, i) => el.setAttribute('opacity', i < idx ? '0.68' : '0'));
          const [dx, dy] = repeatOffsets[idx];
          const target = [bank.far[0] + dx, bank.far[1] + dy];
          renderCastRetrieve(target, local, {
            castEnd: 0.24, splashEnd: 0.38, retEnd: 0.96,
            routeColor: oldRouteColor, dashed: false, keepCastArc: false
          });
          counter.setAttribute('opacity', '1');
          counterText.textContent = `第 ${idx + 1} / ${count} 竿`;
          phaseText = `第 ${idx + 1} 竿：仍沿同一段明水收回`;
        }
      } else if (mode === 'compare' || mode === 'edge') {
        const stageName = renderCastRetrieve(bank.grassEdge, progress, {
          castEnd: 0.24, splashEnd: 0.36, retEnd: 0.88,
          routeColor: newRouteColor, dashed: true, keepCastArc: false
        });
        phaseText = stageName === 'cast' ? '1. 改向草带外侧抛投'
          : stageName === 'splash' ? '2. 落在草带外侧起步'
          : stageName === 'retrieve' ? '3. 拟饵贴草缘收回，补搜盲区'
          : '新路线已覆盖原五竿漏掉的草缘';
      } else if (mode === 'farther') {
        const stageName = renderCastRetrieve(bank.farther, progress, {
          castEnd: 0.24, splashEnd: 0.36, retEnd: 0.88,
          routeColor: newRouteColor, dashed: true, keepCastArc: false
        });
        phaseText = stageName === 'cast' ? '1. 沿原方向抛得更远'
          : stageName === 'splash' ? '2. 落点在原落点外侧一点'
          : stageName === 'retrieve' ? '3. 收回时大半截仍与原路重叠'
          : '抛得更远，左侧草缘依旧没有经过';
      }

      const seconds = (progress * meta.duration / 1000).toFixed(1);
      scrub.value = seconds;
      const accessibleValue = `${seconds} 秒，${phaseText}`;
      if (scrub.getAttribute('aria-valuetext') !== accessibleValue) {
        scrub.setAttribute('aria-valuetext', accessibleValue);
        clock.textContent = `${seconds} / ${(meta.duration / 1000).toFixed(1)} 秒`;
      }
      if (phaseEl.textContent !== phaseText) phaseEl.textContent = phaseText;
      if (isCycle) {
        const cue = cycleCues.findLastIndex(([at]) => progress >= at);
        jumps.forEach((button, index) => {
          if (cue === index) button.setAttribute('aria-current', 'step');
          else button.removeAttribute('aria-current');
        });
      }
    }

    function stop() {
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      toggleBtn.textContent = '播放';
    }

    function tick(now) {
      if (!stage.isConnected) {
        stop();
        return;
      }
      t = clamp((now - startedAt) / meta.duration);
      renderFrame(t);
      if (t === 1) stop();
      else rafId = requestAnimationFrame(tick);
    }

    function play(from) {
      stop();
      t = from;
      startedAt = performance.now() - t * meta.duration;
      toggleBtn.textContent = '暂停';
      renderFrame(t);
      rafId = requestAnimationFrame(tick);
    }

    function seek(to) {
      stop();
      t = to;
      renderFrame(t);
    }

    toggleBtn.onclick = () => {
      if (rafId === null) play(t === 1 ? 0 : t);
      else stop();
    };
    replayBtn.onclick = () => play(0);
    scrub.oninput = () => seek(Number(scrub.value) * 1000 / meta.duration);
    stage.onkeydown = event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.key.toLowerCase() !== 'r') return;
      event.preventDefault();
      play(0);
    };
    jumps.forEach(button => {
      button.onclick = () => seek(Number(button.dataset.shoreJump));
    });

    renderFrame(0);
    return () => {
      stage.onkeydown = null;
      stop();
    };
  }

  const view = (name, bank, mode, caption, theory) => ({
    name,
    art: () => buildMarkup(bank, mode, caption),
    mount: container => mountScene(container, bank, mode),
    caption, theory
  });
  const answer = (label, feedback, correct = false) => ({ label, feedback, correct });

  return {
    name: '岸边一竿',
    title: '刚抛出去，为什么又收回来？',
    lead: '站在岸边，看同伴把一条小鱼形状的东西抛到水面上。它是人造的，叫拟饵，也叫假饵。你先跟着它走一趟，看看一竿能告诉你多少事。',
    cards: ['cast-cycle', 'lure'],
    steps: [
      {
        name: '跟一次回收', title: '从落点跟到竿尖',
        body: '播放完整的一竿。俯视图看拟饵从哪里经过，侧视图看它在水里有多深。点「下沉」，对照白圈和水下的橙色拟饵。',
        views: [
          view('看完整一竿', firstBank, 'cycle', '两幅图显示同一只下沉拟饵在同一时刻的位置。白圈是落点，侧视深浅为教学示意。', '白圈告诉我们拟饵从哪里开始。俯看时，饵仍然停在白圈里；从侧面看，它已经往下走了。摇轮收线以后，线牵着这只饵向岸边移动。'),
          view('看回收方向', firstBank, 'return', '小鱼形的拟饵沿实线向站位移动。图画出从上方看到的路线；它在水里有多深，要从侧面才能看清。', '线收紧以后，轮上增加的那段线会缩短竿尖到拟饵之间的距离。线松着时，先摇的几圈可能只是在收掉弯曲的余线。')
        ],
        question: '如果只看到这次落点，你已经知道饵在水下走了多深吗？',
        answers: [
          answer('还要观察它怎样下沉和回收', '对。俯视图能显示饵从哪里经过。停多久、饵本身会浮还是会沉，还会影响它所在的水层。', true),
          answer('抛得越远，饵一定越深', '再看看白圈和岸边。白圈告诉我们水平方向上的落点。即使落在同一个地方，不同的饵也可能处在不同水层。')
        ]
      },
      {
        name: '看五次空竿', title: '五次没口，草边也搜过了吗？',
        body: '“没口”是手上没感觉到、眼里没看到鱼咬饵。五次收回来都空着，这一趟没有钓获，钓友常叫它“空军”。先比较几条回收路线，再判断这条记录有什么遗漏。',
        views: [
          view('叠看五竿', firstBank, 'repeat', '五条实线落点相近，经过的明水也大致重叠。次数多，搜到的范围仍可能很窄。', '重复原路线适合比较同一段水里先后发生了什么。想检验鱼是否待在别处，需要让饵真正经过另一处；次数和覆盖范围是两件事。'),
          view('试走新路线', firstBank, 'compare', '虚线是假设中的下一竿，贴近水草外侧。它能提供另一段水的观察机会。', '同一站位换一个落点，就改变了整段回收的角度。先保留原来的饵和收线节奏，才容易判断新反应是否和路线有关。')
        ],
        question: '朋友说“这块水里一定没鱼”。这五条路线能支持哪种说法？',
        answers: [
          answer('草边的鱼也一定不吃这只饵', '看看草带外侧。已有的实线没有沿那里走，这几竿提供的是明水这条路线上的记录。'),
          answer('同一段明水搜了几次，草边还值得观察', '对。先记录搜过哪里、有没有看到跟随或咬饵。鱼是否在草边仍待验证。', true)
        ]
      },
      {
        name: '换岸试一竿', title: '人换到另一岸，你会把下一竿抛到哪里？',
        body: '这次站位和草带换了位置。假设同伴想检验“刚才可能漏搜了草边”。先在第一幅图里想一个落点，再查看两个候选方案。保留同一只饵、相近节奏，只改变回收路线。',
        views: [
          view('看陌生岸线', newBank, 'old', '人在右岸，草带在左侧。实线记录他已经收过的五竿。先用手指画出你想探索的新路线。', '先找站位和草带，再连起两点。上一幅图里的左右方向已经换了，饵与草边之间的距离仍然可以拿来比较。'),
          view('比较远处', newBank, 'farther', '虚线落得更远，大半截仍和原来的路线贴在一起。', '沿原方向加远，额外搜索到的是最远端那一小段；靠岸的一段仍从原处经过。要探草边，得检查整条线与草的相对位置。'),
          view('比较草边', newBank, 'edge', '虚线从草外侧起步，先经过原来漏掉的位置，再回到右岸。', '沿边缘收回能延长饵在草与明水交界附近的行程。一次经过没有咬口，只添了一条这次路线的记录。')
        ],
        question: '为了检验“漏搜了草边”，下一竿怎样安排？',
        answers: [
          answer('沿原方向再往远抛，同时换一种饵', '落得更远可以多搜到前端一小段，却未必探到草边。同时换饵也让结果更难比较。'),
          answer('保留原来的饵，让它经过草带外缘', '对。这次改变的是路线。即使仍然没口，也能把草边这一次的观察写进记录。接下来走近同伴，看他靠哪些装备把饵送过去、再收回来。', true)
        ]
      }
    ]
  };
})();
