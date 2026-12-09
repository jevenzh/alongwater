// Volume 7 Knot Lab: interactive two-color schematics with true over/under crossings,
// pinch points, cinching steps, failure checks, verified sources, and transfer exercises.
(() => {
  const INK = "#163e42";
  const TEAL = "#0b7a75";
  const OCHRE = "#c24d1e";
  const BG = "#faf5e4";
  const METAL = "#475f63";
  const GOLD = "#f7c948";
  const OK = "#1b7a58";
  const WARN = "#b63c1a";
  const MUTED = "#556d6c";

  const src = (label, url) => ({ label, url });
  const SOURCES = {
    palomar: [
      src("Berkley · 帕洛玛结双股穿眼、整钩过圈示范", "https://www.berkley-fishing.com/blogs/news/fishing-knots-101"),
      src("NetKnots · Palomar Knot 要点与线材说明", "https://www.netknots.com/fishing_knots/palomar-knot")
    ],
    clinch: [
      src("Berkley · 改良克林奇最后一次回穿", "https://www.berkley-fishing.com/blogs/news/fishing-knots-101"),
      src("NetKnots · Improved Clinch Knot 适用与限制", "https://www.netknots.com/fishing_knots/improved-clinch-knot")
    ],
    loop: [
      src("Orvis · 活圈结视频、原路回穿与圈数实例", "https://howtoflyfish.orvis.com/fly-tying-videos/techniques/783-nonslip_loop_knot"),
      src("NetKnots · Non-Slip Loop Knot 圈数与收紧", "https://www.netknots.com/fishing_knots/non-slip-loop-knot")
    ],
    albright: [
      src("Scientific Anglers · Albright 三股包绕与同面回穿", "https://scientificanglers.com/fly-fishing-knot-tying-basics/"),
      src("Orvis · Albright 教学视频与回穿步骤", "https://howtoflyfish.orvis.com/fly-fishing-knots/albright-knot-video?lang=en")
    ],
    fg: [
      src("Salt Strong · FG 八步照片，交替编织与半扣", "https://www.saltstrong.com/wp-content/uploads/FG-knot-tutorial-sheet.pdf"),
      src("Luke Simonds · FG 先坐紧再剪前导尾", "https://www.saltstrong.com/articles/fg-knot-mistake/")
    ]
  };

  function ensureStyles() {
    if (typeof document === "undefined" || document.getElementById("knot-lab-styles")) return;
    const style = document.createElement("style");
    style.id = "knot-lab-styles";
    style.textContent = `
      .klab-stage{width:100%;display:grid;background:${BG};color:${INK}}
      .klab-frame{width:100%;display:block}
      .klab-frame svg{width:100%;height:auto;max-height:330px;display:block}
      .klab-cue{margin:0;padding:8px 13px;background:#f2f7f3;border-top:1px solid #d2e2da;font-size:14px;line-height:1.45;color:#1b4542;font-weight:600}
      .klab-controls{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 12px;background:#faf8ed;border-top:1px solid #dfd9c5}
      .klab-controls button{font-size:13.5px;padding:5px 11px;min-height:34px;border-radius:9px;background:#fff;border:1px solid #9db7ae;color:${INK};font-weight:600;cursor:pointer}
      .klab-controls button[aria-pressed="true"]{background:#d7ede2;border-color:#4a8477;color:#143d39}
      .klab-controls button:disabled{opacity:.45;cursor:default}
      .klab-dots{display:inline-flex;flex-wrap:wrap;gap:4px;margin-left:auto}
      .klab-dots button{min-width:30px;padding:4px 8px;font-size:13px}
      @media(max-width:520px){
        .klab-cue{padding:7px 10px;font-size:13.5px}
        .klab-controls{padding:7px 10px;gap:5px}
        .klab-controls button{font-size:13px;padding:5px 9px;min-height:36px}
        .klab-dots{margin-left:0;width:100%}
      }
    `;
    document.head.append(style);
  }

  // ---------- Low-level SVG geometry primitives (true over/under casing) ----------
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  function strand(d, color = TEAL, width = 5.5, opts = {}) {
    const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : "";
    const halo = opts.over
      ? `<path d="${d}" fill="none" stroke="${opts.haloColor || BG}" stroke-width="${width + 6}" stroke-linecap="round" stroke-linejoin="round"/>`
      : "";
    return `${halo}<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${dash}/>`;
  }

  function label(x, y, text, opts = {}) {
    const fill = opts.color || INK;
    const size = opts.size || 14;
    const anchor = opts.anchor || "middle";
    const weight = opts.weight || 700;
    const halo = opts.halo ? ` stroke="${BG}" stroke-width="4" paint-order="stroke"` : "";
    return `<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}" font-size="${size}" font-family='"PingFang SC","Microsoft YaHei",system-ui,sans-serif' font-weight="${weight}"${halo}>${esc(text)}</text>`;
  }

  function eye(cx, cy, r = 20, shankDir = 1) {
    const shank = shankDir > 0
      ? `M${cx + r} ${cy} H${cx + r + 32}`
      : `M${cx - r} ${cy} H${cx - r - 32}`;
    return `<g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${METAL}" stroke-width="7"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#96acad" stroke-width="1.6"/>
      <path d="${shank}" fill="none" stroke="${METAL}" stroke-width="7" stroke-linecap="round"/>
    </g>`;
  }

  function tip(x, y, angleDeg = 0, color = OCHRE) {
    return `<g transform="translate(${x} ${y})">
      <circle r="7.5" fill="${INK}"/>
      <circle r="5" fill="${GOLD}"/>
      <path d="M9 -4.5 L17 0 L9 4.5" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" transform="rotate(${angleDeg})"/>
    </g>`;
  }

  function pinch(x, y, text = "捏点", dy = -30) {
    const ty = y + dy;
    const ly = dy < 0 ? y - 14 : y + 14;
    const ly2 = dy < 0 ? ty + 8 : ty - 14;
    return `<g>
      <circle cx="${x}" cy="${y}" r="14" fill="rgba(194,77,30,0.12)" stroke="${OCHRE}" stroke-width="2.2" stroke-dasharray="4 3"/>
      <line x1="${x}" y1="${ly}" x2="${x}" y2="${ly2}" stroke="${OCHRE}" stroke-width="2"/>
      <rect x="${x - 32}" y="${ty - 13}" width="64" height="22" rx="11" fill="#fff2dc" stroke="${OCHRE}" stroke-width="1.8"/>
      ${label(x, ty + 3, text, { color: OCHRE, size: 12.5 })}
    </g>`;
  }

  function pullVec(x1, y1, x2, y2, text, color = INK, textPos = "top") {
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const mx = (x1 + x2) / 2;
    const my = textPos === "top" ? Math.min(y1, y2) - 10 : Math.max(y1, y2) + 18;
    return `<g>
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M-7 -4.5 L1 0 L-7 4.5" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" transform="translate(${x2} ${y2}) rotate(${angle.toFixed(1)})"/>
      ${label(mx, my, text, { color, size: 13, halo: true })}
    </g>`;
  }

  function wetDrop(x, y, text = "润湿") {
    return `<g transform="translate(${x} ${y})">
      <path d="M0 -13 C6 -5 9 1 9 6 A9 9 0 1 1 -9 6 C-9 1 -6 -5 0 -13 Z" fill="#cdeef0" stroke="${TEAL}" stroke-width="2.2"/>
      <circle cx="-2.5" cy="5" r="2" fill="#fff"/>
      ${label(0, 28, text, { color: TEAL, size: 12.5, halo: true })}
    </g>`;
  }

  // Draws genuine helical coils split into back-arcs (under core) and front-arcs (over core with halo).
  function helicalCoils(startX, cy, turns, pitch, radius, color, width = 5) {
    let back = "";
    let front = "";
    for (let i = 0; i < turns; i++) {
      const x0 = startX + i * pitch;
      const xMid = x0 + pitch * 0.5;
      const x1 = x0 + pitch;
      // Back pass: bottom-to-top behind core
      back += strand(`M${x0.toFixed(1)} ${(cy + radius).toFixed(1)} Q${(x0 + pitch * 0.15).toFixed(1)} ${cy.toFixed(1)} ${xMid.toFixed(1)} ${(cy - radius).toFixed(1)}`, color, width);
      // Front pass: top-to-bottom over core with halo break
      front += strand(`M${xMid.toFixed(1)} ${(cy - radius).toFixed(1)} Q${(xMid + pitch * 0.35).toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${(cy + radius).toFixed(1)}`, color, width, { over: true });
    }
    return { back, front };
  }

  function shell(title, legendLeft, legendRight, body, h = 240) {
    const hasLegend = Boolean(legendLeft || legendRight);
    const barH = hasLegend ? 46 : 36;
    const rightWidth = legendRight ? legendRight.length * 11.5 + 22 : 0;
    const rightDotX = 448 - rightWidth + 8;
    const leftDotX = legendLeft ? Math.min(258, rightDotX - (legendLeft.length * 11.5 + 26)) : 258;
    return `<svg viewBox="0 0 460 ${h}" role="img" aria-label="${esc(title)}" xmlns="http://www.w3.org/2000/svg">
      <rect width="460" height="${h}" rx="12" fill="${BG}"/>
      <rect x="0" y="0" width="460" height="${barH}" rx="12" fill="#efe8d2"/>
      <rect x="0" y="24" width="460" height="${barH - 24}" fill="#efe8d2"/>
      ${label(14, hasLegend ? 20 : 24, title, { anchor: "start", size: 14.5 })}
      ${legendLeft ? `<circle cx="${Math.max(18, leftDotX).toFixed(1)}" cy="36" r="4.5" fill="${TEAL}"/>${label(Math.max(27, leftDotX + 9), 40, legendLeft, { anchor: "start", size: 12, color: TEAL })}` : ""}
      ${legendRight ? `<circle cx="${rightDotX.toFixed(1)}" cy="36" r="4.5" fill="${OCHRE}"/>${label(rightDotX + 9, 40, legendRight, { anchor: "start", size: 12, color: OCHRE })}` : ""}
      <g class="klab-art">${body}</g>
    </svg>`;
  }

  function passFailShell(title, leftTitle, leftBody, leftNote, rightTitle, rightBody, rightNote) {
    const body = `
      <rect x="12" y="44" width="212" height="184" rx="10" fill="#f3fbf6" stroke="#9bc8b2" stroke-width="1.6"/>
      <rect x="236" y="44" width="212" height="184" rx="10" fill="#fff3ee" stroke="#e0a994" stroke-width="1.6"/>
      ${label(118, 65, "✓ " + leftTitle, { color: OK, size: 14 })}
      ${label(342, 65, "✗ " + rightTitle, { color: WARN, size: 14 })}
      <g transform="translate(12 44)">${leftBody}</g>
      <g transform="translate(236 44)">${rightBody}</g>
      ${label(118, 217, leftNote, { color: OK, size: 12.5 })}
      ${label(342, 217, rightNote, { color: WARN, size: 12.5 })}
    `;
    return shell(title, "", "", body, 240);
  }

  function materialMatrix(title, rows, foot) {
    const rowHtml = rows.map((r, i) => {
      const y = 56 + i * 48;
      const badgeColor = r.status === "ok" ? OK : r.status === "warn" ? "#9e5c10" : WARN;
      const badgeBg = r.status === "ok" ? "#dff3ea" : r.status === "warn" ? "#fcebd2" : "#fbe2dc";
      return `<g>
        <rect x="16" y="${y}" width="428" height="40" rx="8" fill="#fffdf6" stroke="#d9d1bc" stroke-width="1.3"/>
        <rect x="24" y="${y + 7}" width="74" height="26" rx="13" fill="${badgeBg}"/>
        ${label(61, y + 25, r.badge, { color: badgeColor, size: 13 })}
        ${label(112, y + 25, r.line, { anchor: "start", size: 14, color: INK })}
        ${label(434, y + 25, r.note, { anchor: "end", size: 12.5, color: MUTED, weight: 600 })}
      </g>`;
    }).join("");
    return shell(title, "", "", `${rowHtml}${label(230, 224, foot, { color: TEAL, size: 13 })}`, 240);
  }

  function compareBox(title, leftHead, leftLines, rightHead, rightLines) {
    const renderLines = (items, x) => items.map((t, i) => label(x, 98 + i * 28, t, { size: 13, color: INK, weight: 600 })).join("");
    const body = `
      <rect x="14" y="48" width="210" height="176" rx="10" fill="#eff8f5" stroke="#9ec4b8" stroke-width="1.6"/>
      <rect x="236" y="48" width="210" height="176" rx="10" fill="#fdf2e8" stroke="#ddb498" stroke-width="1.6"/>
      ${label(119, 71, leftHead, { color: TEAL, size: 15 })}
      ${label(341, 71, rightHead, { color: OCHRE, size: 15 })}
      <line x1="28" y1="80" x2="210" y2="80" stroke="#c3ddd4" stroke-width="1.5"/>
      <line x1="250" y1="80" x2="432" y2="80" stroke="#e8cbb6" stroke-width="1.5"/>
      ${renderLines(leftLines, 119)}
      ${renderLines(rightLines, 341)}
    `;
    return shell(title, "", "", body, 240);
  }

  // ---------- Interactive frame-by-frame / pauseable stage ----------
  function animatedView(name, theory, caption, frames) {
    return {
      name,
      theory,
      caption,
      art: () => {
        ensureStyles();
        const dots = frames.map((f, i) =>
          `<button type="button" class="klab-dot" data-idx="${i}" aria-pressed="${i === 0 ? "true" : "false"}" title="${esc(f.label)}">${i + 1}</button>`
        ).join("");
        return `<div class="klab-stage" tabindex="0" aria-label="${esc(name)}分步图示">
          <div class="klab-frame">${frames[0].svg()}</div>
          <p class="klab-cue" role="status">第 1/${frames.length} 帧 · ${esc(frames[0].cue)}</p>
          <div class="klab-controls">
            <button type="button" class="klab-play" aria-pressed="false">▶ 自动分步</button>
            <button type="button" class="klab-prev" disabled>◀ 上一帧</button>
            <button type="button" class="klab-next">下一帧 ▶</button>
            <button type="button" class="klab-flip" aria-pressed="false">左右镜像</button>
            <span class="klab-dots" role="group" aria-label="选择帧">${dots}</span>
          </div>
        </div>`;
      },
      mount: container => {
        ensureStyles();
        const stage = container.querySelector(".klab-stage");
        if (!stage) return () => {};
        const frameHost = stage.querySelector(".klab-frame");
        const cueEl = stage.querySelector(".klab-cue");
        const playBtn = stage.querySelector(".klab-play");
        const prevBtn = stage.querySelector(".klab-prev");
        const nextBtn = stage.querySelector(".klab-next");
        const flipBtn = stage.querySelector(".klab-flip");
        const dotBtns = [...stage.querySelectorAll(".klab-dot")];

        let idx = 0;
        let timer = 0;
        let playing = false;
        let flipped = false;
        const reduceMotion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

        function render() {
          const f = frames[idx];
          frameHost.innerHTML = f.svg();
          const artEl = frameHost.querySelector(".klab-art");
          if (artEl && flipped) {
            artEl.setAttribute("transform", "translate(460 0) scale(-1 1)");
            artEl.querySelectorAll("text").forEach(t => {
              const x = Number(t.getAttribute("x") || 0);
              const y = Number(t.getAttribute("y") || 0);
              t.setAttribute("transform", `translate(${x} ${y}) scale(-1 1) translate(${-x} ${-y})`);
              if (t.textContent.includes("←")) t.textContent = t.textContent.replace("←", "→");
              else if (t.textContent.includes("→")) t.textContent = t.textContent.replace("→", "←");
            });
          }
          cueEl.textContent = `第 ${idx + 1}/${frames.length} 帧 · ${f.cue}`;
          prevBtn.disabled = idx === 0;
          nextBtn.disabled = idx === frames.length - 1;
          playBtn.textContent = playing ? "Ⅱ 暂停" : (idx === frames.length - 1 ? "↻ 重播分步" : "▶ 自动分步");
          playBtn.setAttribute("aria-pressed", String(playing));
          if (flipBtn) flipBtn.setAttribute("aria-pressed", String(flipped));
          dotBtns.forEach((b, i) => b.setAttribute("aria-pressed", String(i === idx)));
        }

        function stop() {
          playing = false;
          if (timer) {
            clearInterval(timer);
            timer = 0;
          }
          render();
        }

        function start() {
          if (idx === frames.length - 1) idx = 0;
          playing = true;
          render();
          timer = setInterval(() => {
            if (idx < frames.length - 1) {
              idx += 1;
              render();
            } else {
              stop();
            }
          }, 2600);
        }

        playBtn.onclick = () => (playing ? stop() : start());
        prevBtn.onclick = () => {
          if (idx > 0) idx -= 1;
          stop();
        };
        nextBtn.onclick = () => {
          if (idx < frames.length - 1) idx += 1;
          stop();
        };
        if (flipBtn) flipBtn.onclick = () => {
          flipped = !flipped;
          render();
        };
        dotBtns.forEach((btn, i) => {
          btn.onclick = () => {
            idx = i;
            stop();
          };
        });

        const onKey = e => {
          if (e.metaKey || e.ctrlKey || e.altKey) return;
          if (e.key === "ArrowRight") {
            e.preventDefault();
            if (idx < frames.length - 1) idx += 1;
            stop();
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            if (idx > 0) idx -= 1;
            stop();
          } else if (e.key === " ") {
            e.preventDefault();
            playing ? stop() : start();
          }
        };
        stage.addEventListener("keydown", onKey);

        render();
        if (!reduceMotion) start();

        return () => {
          if (timer) clearInterval(timer);
          timer = 0;
          playing = false;
          stage.removeEventListener("keydown", onKey);
        };
      }
    };
  }

  const staticView = (name, theory, art, caption) => ({ name, theory, art, caption });
  const answer = (labelText, feedback, correct = false) => ({ label: labelText, feedback, correct });

  // ============================================================================
  // LESSON 1: PALOMAR KNOT (帕洛玛结)
  // ============================================================================
  const palomarFrames = [
    {
      label: "对折穿环",
      cue: "把鱼线对折，留一个能套过整个物件的大圈，把折弯的一端穿过闭合环眼。",
      svg: () => shell("帕洛玛结 · 1 对折穿环", "主线股", "短尾股", `
        ${eye(310, 132, 22, 1)}
        ${strand("M30 124 H316 C358 124 358 140 316 140", TEAL, 5.5, { over: true })}
        ${strand("M316 140 H96", OCHRE, 5.5)}
        ${tip(350, 132, 0, TEAL)}
        ${label(165, 108, "双股并排穿入环眼，不要拧成麻花", { color: INK, size: 13 })}
        ${label(310, 178, "闭合环眼", { color: METAL, size: 13 })}
      `)
    },
    {
      label: "双线打松单结",
      cue: "双股线当作一根粗线，在环眼上方打一个松散的单结，饵自然垂在下方。",
      svg: () => shell("帕洛玛结 · 2 双线打松单结", "主线股", "短尾股", `
        ${eye(232, 186, 17, 1)}
        <!-- Bottom loop passing into overhand knot -->
        ${strand("M34 114 H168 C196 114 218 82 248 82 C278 82 288 118 262 142 C244 158 222 162 222 170", TEAL, 5)}
        ${strand("M56 126 H166 C198 126 222 94 248 94 C270 94 276 118 256 135 C238 150 232 162 232 170", OCHRE, 4.5)}
        <!-- Folded bight going OVER the standing pair and tucking THROUGH the loop -->
        ${strand("M222 170 C205 152 192 130 206 105 C216 86 244 62 288 68 C326 73 338 116 300 132 C282 140 264 132 258 118", TEAL, 5, { over: true })}
        ${strand("M232 170 C216 154 204 134 216 112 C226 95 248 74 286 79 C315 83 324 112 296 123 C280 129 267 124 263 114", OCHRE, 4.5, { over: true })}
        ${tip(316, 102, 45, TEAL)}
        ${label(356, 104, "留出足够套过", { color: OCHRE, size: 12.5 })}
        ${label(356, 121, "整个饵的大圈", { color: OCHRE, size: 12.5 })}
      `)
    },
    {
      label: "大圈套过整件",
      cue: "拇指食指捏住单结交叉处防双股翻叠，把前端大圈张开并完整套过整个钩/饵。",
      svg: () => shell("帕洛玛结 · 3 大圈套过整件", "主线股", "短尾股", `
        <!-- Open bight passing around the entire eye/hook -->
        ${strand("M206 112 C240 120 342 124 342 176 C342 214 252 218 232 196", TEAL, 5)}
        ${strand("M34 112 H184 C205 112 218 86 246 86 C272 86 274 118 242 128 C218 136 206 152 224 170", TEAL, 5, { over: true })}
        ${strand("M58 124 H182 C204 124 220 98 244 98 C262 98 262 116 240 122 C224 126 218 148 234 168", OCHRE, 4.5, { over: true })}
        ${eye(264, 176, 18, 1)}
        <!-- Front arc of the bight sweeping down and under the eye -->
        ${strand("M266 116 C318 122 332 154 316 184 C302 208 258 210 242 194", TEAL, 5, { over: true })}
        ${pinch(212, 104, "捏点", -32)}
        ${tip(324, 178, 130, OCHRE)}
        ${label(372, 168, "大圈完整", { color: INK, size: 13 })}
        ${label(372, 186, "套过饵/钩", { color: INK, size: 13 })}
      `)
    },
    {
      label: "润湿并均匀收紧",
      cue: "充分润湿后，同时慢拉主线与短尾，让大圈滑到环眼上方并拢，不要卡在眼肩。",
      svg: () => shell("帕洛玛结 · 4 润湿并均匀收紧", "主线股", "短尾股", `
        ${eye(306, 136, 22, 1)}
        ${wetDrop(248, 72, "充分润湿")}
        <!-- Double saddle sliding onto top of eye -->
        ${strand("M48 126 H252 C270 126 286 114 294 118", TEAL, 5.5)}
        ${strand("M88 144 H252 C270 144 286 156 294 152", OCHRE, 5.5)}
        ${strand("M258 118 C272 108 278 158 264 150", TEAL, 5.5, { over: true })}
        ${strand("M268 118 C282 110 288 158 274 150", OCHRE, 5, { over: true })}
        ${pullVec(156, 110, 68, 110, "← 拉主线", TEAL, "top")}
        ${pullVec(172, 160, 96, 160, "← 同拉短尾", OCHRE, "bottom")}
        ${label(306, 184, "大圈须滑至环眼上方坐实", { color: INK, size: 13 })}
      `)
    },
    {
      label: "坐实与留尾",
      cue: "确认套圈越过整个物件，在环眼上方与结体收拢。用无钩练习环逐渐加力，短尾没有继续缩进再修剪。",
      svg: () => shell("帕洛玛结 · 5 坐实与修尾", "主线股", "短尾股", `
        ${eye(304, 134, 22, 1)}
        ${strand("M36 130 H278", TEAL, 5.5)}
        ${strand("M278 134 C290 116 296 152 284 148", TEAL, 5.5, { over: true })}
        ${strand("M266 122 C276 116 278 150 268 148", TEAL, 5.5, { over: true })}
        ${strand("M272 138 L226 164", OCHRE, 5, { over: true })}
        <line x1="236" y1="146" x2="236" y2="174" stroke="${MUTED}" stroke-width="2" stroke-dasharray="4 3"/>
        ${label(218, 192, "验结后修尾", { color: OCHRE, size: 13 })}
        ${label(136, 112, "套圈与结体一起坐实", { color: TEAL, size: 13 })}
      `)
    }
  ];

  const palomarCinchFrames = [
    {
      label: "理顺双股",
      cue: "收紧前先松开拉平，确认蓝绿主线与橙色尾线在单结里并排，没有互相骑压。",
      svg: () => shell("帕洛玛收紧 · 1 理顺双股防线压线", "主线股", "短尾股", `
        ${eye(322, 134, 20, 1)}
        ${strand("M48 124 H284", TEAL, 5.5)}
        ${strand("M88 140 H284", OCHRE, 5.5)}
        ${strand("M244 106 C262 106 266 158 248 158", TEAL, 5, { over: true })}
        ${strand("M258 106 C276 106 280 158 262 158", OCHRE, 5, { over: true })}
        ${pinch(254, 132, "理顺双股", -46)}
        ${label(228, 205, "先松开扭叠的两股，再收紧", { color: INK, size: 13 })}
      `)
    },
    {
      label: "润湿同拉",
      cue: "润湿结体，检查大圈已经越过物件，一手固定无钩环，另一手缓慢带紧长端和短尾。",
      svg: () => shell("帕洛玛收紧 · 2 润湿并双股同拉", "主线股", "短尾股", `
        ${eye(318, 134, 20, 1)}
        ${wetDrop(268, 72, "润湿降热")}
        ${strand("M42 126 H292", TEAL, 5.5)}
        ${strand("M92 142 H292", OCHRE, 5)}
        ${strand("M276 118 C288 114 292 154 278 150", TEAL, 5.5, { over: true })}
        ${strand("M284 118 C296 114 300 154 286 150", OCHRE, 5, { over: true })}
        ${pullVec(172, 108, 78, 108, "← 慢速匀速同拉", TEAL, "top")}
        ${pullVec(172, 162, 100, 162, "← 同步带紧短尾", OCHRE, "bottom")}
      `)
    },
    {
      label: "拉试验结",
      cue: "先用无钩闭合练习环。线远离脸部，稳步加力，确认短尾没有继续缩进再修剪。",
      svg: () => shell("帕洛玛收紧 · 3 渐进拉试再剪尾", "主线股", "短尾股", `
        ${eye(304, 134, 20, 1)}
        ${strand("M42 132 H282", TEAL, 5.5)}
        ${strand("M274 120 C284 118 286 148 276 146", TEAL, 5.5, { over: true })}
        ${strand("M282 120 C292 118 294 148 284 146", OCHRE, 5, { over: true })}
        ${strand("M278 138 L224 168", OCHRE, 5, { over: true })}
        <line x1="224" y1="154" x2="224" y2="182" stroke="${OK}" stroke-width="2.2" stroke-dasharray="4 3"/>
        ${pullVec(148, 114, 62, 114, "← 稳步加力", TEAL, "top")}
        ${label(224, 200, "观察短尾是否继续缩入", { color: OK, size: 13 })}
      `)
    }
  ];

  const palomarFailSvg = () => passFailShell(
    "帕洛玛结 · 失败检查对照",
    "合格：双股贴合环眼",
    `
      ${eye(148, 92, 17, 1)}
      ${strand("M18 90 H128", TEAL, 5)}
      ${strand("M116 78 C126 76 128 106 118 104", TEAL, 5, { over: true })}
      ${strand("M124 78 C134 76 136 106 126 104", OCHRE, 4.5, { over: true })}
      ${strand("M120 96 L84 120", OCHRE, 4.5, { over: true })}
    `,
    "套圈越过眼肩，双股平行不叠压",
    "失败：套圈卡眼肩 / 交叉压线",
    `
      ${eye(148, 92, 17, 1)}
      ${strand("M18 90 H128", TEAL, 5)}
      <!-- Misplaced loop snagged on eye side & crossed X -->
      ${strand("M108 76 L136 110", OCHRE, 4.5, { over: true })}
      ${strand("M136 76 L108 110", TEAL, 5, { over: true })}
      ${strand("M128 92 C142 118 164 114 162 96", WARN, 4, { over: true, dash: "4 3" })}
      ${label(122, 134, "线压线 + 套圈卡滞", { color: WARN, size: 12 })}
    `,
    "须剪掉重绑，不可硬拽勉强使用"
  );

  // ============================================================================
  // LESSON 2: IMPROVED CLINCH KNOT (改良克林奇结)
  // ============================================================================
  const clinchFrames = [
    {
      label: "单线穿环",
      cue: "单股穿过环眼，留下足以缠绕并回穿的橙色线头。",
      svg: () => shell("改良克林奇 · 1 单线穿环", "主线长端", "活动线头", `
        ${eye(334, 130, 22, 1)}
        ${strand("M32 120 H334 C360 120 360 142 334 142", TEAL, 5.5, { over: true })}
        ${strand("M334 142 H148", OCHRE, 5.5)}
        ${tip(148, 142, 180, OCHRE)}
        ${label(190, 102, "尼龙/碳线单股即可穿小环眼", { color: INK, size: 13 })}
      `)
    },
    {
      label: "捏住小圈绕主线",
      cue: "捏住环眼旁的小圈，把橙色线头绕在蓝绿长端上。本例示范五圈。",
      svg: () => {
        const c = helicalCoils(172, 126, 5, 22, 17, OCHRE, 5);
        return shell("改良克林奇 · 2 线头绕长端", "主线长端", "活动线头", `
          ${eye(352, 126, 20, 1)}
          ${c.back}
          ${strand("M34 126 H344 C368 126 368 142 342 142 L284 143", TEAL, 5.5)}
          ${c.front}
          ${strand("M172 143 L126 160", OCHRE, 5)}
          ${tip(126, 160, 160, OCHRE)}
          ${pinch(304, 134, "捏住小圈", -44)}
          ${label(228, 178, "示例五圈，整齐排开", { color: INK, size: 12.5 })}
        `);
      }
    },
    {
      label: "穿入眼旁小圈",
      cue: "将橙色线头折回环眼方向，从环眼紧邻的第一道三角小圈中穿过。",
      svg: () => {
        const c = helicalCoils(158, 128, 5, 22, 16, OCHRE, 5);
        return shell("改良克林奇 · 3 穿入眼旁小圈", "主线长端", "活动线头", `
          ${eye(352, 128, 20, 1)}
          ${c.back}
          ${strand("M34 128 H344 C368 128 368 144 344 144 L268 144", TEAL, 5.5)}
          ${c.front}
          <!-- Tag looping back below coils and up through the eye-side triangle -->
          ${strand("M158 144 C132 162 166 190 236 184 C290 179 312 158 312 128", OCHRE, 5, { over: true })}
          ${strand("M312 128 C312 104 300 94 286 90", OCHRE, 5)}
          ${tip(286, 90, 200, OCHRE)}
          ${label(238, 208, "底部形成一个新的大圈（改良步准备）", { color: OCHRE, size: 13 })}
        `);
      }
    },
    {
      label: "再穿大圈（改良锁定）",
      cue: "关键改良步：线头穿出小圈后，顺势再穿进刚才形成的大圈里。",
      svg: () => {
        const c = helicalCoils(152, 122, 5, 21, 15, OCHRE, 5);
        return shell("改良克林奇 · 4 再穿大圈（改良步）", "主线长端", "活动线头", `
          ${eye(348, 122, 20, 1)}
          ${c.back}
          ${strand("M34 122 H340 C364 122 364 138 340 138 L258 138", TEAL, 5.5)}
          ${c.front}
          <!-- Big loop formed by return leg -->
          ${strand("M152 137 C124 156 156 190 230 186 C286 182 304 154 304 122", OCHRE, 5, { over: true })}
          <!-- Improved tuck: over top, then DOWN through the big loop -->
          ${strand("M304 122 C304 86 244 82 222 108", OCHRE, 5)}
          ${strand("M222 108 C206 128 214 166 232 198", OCHRE, 5, { over: true })}
          ${tip(232, 198, 72, OCHRE)}
          ${pinch(224, 166, "二次穿圈", 34)}
        `);
      }
    },
    {
      label: "润湿推紧",
      cue: "润湿线结，轻轻带紧短尾，使绕圈聚拢；再拉长端，让线圈滑近环眼坐实。",
      svg: () => {
        const c = helicalCoils(242, 130, 5, 13, 12, OCHRE, 4.8);
        return shell("改良克林奇 · 5 润湿收紧成品", "主线长端", "活动线头", `
          ${eye(340, 130, 20, 1)}
          ${wetDrop(272, 72, "润湿慢收")}
          ${c.back}
          ${strand("M38 130 H332", TEAL, 5.5)}
          ${c.front}
          ${strand("M242 142 L202 164", OCHRE, 4.5, { over: true })}
          ${pullVec(156, 114, 68, 114, "← 慢拉主线", TEAL, "top")}
          ${label(276, 192, "绕圈靠拢，结体贴近环眼", { color: OK, size: 13 })}
        `);
      }
    }
  ];

  const clinchCinchFrames = [
    {
      label: "确认二次穿圈",
      cue: "收紧前查短尾是否穿过刚形成的大圈；少这一步就是普通克林奇的走法。",
      svg: () => {
        const c = helicalCoils(160, 126, 5, 20, 15, OCHRE, 5);
        return shell("克林奇收紧 · 1 核对二次穿圈", "主线长端", "活动线头", `
          ${eye(346, 126, 19, 1)}
          ${c.back}
          ${strand("M36 126 H338", TEAL, 5.5)}
          ${c.front}
          ${strand("M160 141 C140 166 196 184 260 176 C294 170 302 146 302 126", OCHRE, 4.8, { over: true })}
          ${strand("M302 126 C300 94 246 92 226 116 C214 134 222 168 238 194", OCHRE, 4.8, { over: true })}
          ${pinch(228, 166, "确认锁定", 32)}
        `);
      }
    },
    {
      label: "润湿并慢推线圈",
      cue: "润湿后先轻带短尾让绕圈收拢，再缓慢拉主线，把结体送到眼边。",
      svg: () => {
        const c = helicalCoils(216, 128, 5, 15, 13, OCHRE, 4.8);
        return shell("克林奇收紧 · 2 润湿并向环眼轻推", "主线长端", "活动线头", `
          ${eye(342, 128, 19, 1)}
          ${wetDrop(252, 72, "润湿慢收")}
          ${c.back}
          ${strand("M38 128 H334", TEAL, 5.5)}
          ${c.front}
          ${strand("M216 141 L180 164", OCHRE, 4.5, { over: true })}
          ${pullVec(152, 110, 68, 110, "← 匀速拉主线", TEAL, "top")}
          ${pullVec(220, 176, 294, 176, "指尖轻推向眼 →", OCHRE, "bottom")}
        `);
      }
    },
    {
      label: "坐实与验线",
      cue: "看看两次穿圈是否完成，检查结口有无滑移、磨毛、压伤或异常卷曲。发现可疑线段，剪去后重绑。",
      svg: () => {
        const c = helicalCoils(258, 128, 5, 11, 11, OCHRE, 4.8);
        return shell("克林奇收紧 · 3 坐实与验线", "主线长端", "活动线头", `
          ${eye(344, 128, 19, 1)}
          ${c.back}
          ${strand("M38 128 H336", TEAL, 5.5)}
          ${c.front}
          ${strand("M258 139 L226 158", OCHRE, 4.5, { over: true })}
          ${label(142, 108, "检查压痕、毛伤与异常卷曲", { color: OK, size: 13 })}
          ${label(284, 186, "轻拉短尾不回缩后再剪尾", { color: INK, size: 13 })}
        `);
      }
    }
  ];

  const clinchFailSvg = () => passFailShell(
    "改良克林奇 · 失败检查对照",
    "合格：螺旋紧实、主线笔直",
    `
      ${eye(156, 94, 16, 1)}
      ${helicalCoils(90, 94, 5, 10, 10, OCHRE, 4.2).back}
      ${strand("M16 94 H146", TEAL, 4.8)}
      ${helicalCoils(90, 94, 5, 10, 10, OCHRE, 4.2).front}
      ${strand("M90 104 L68 118", OCHRE, 4, { over: true })}
    `,
    "已润湿慢收，二次穿圈坐实",
    "待重绑 · 漏穿或线段受损",
    `
      ${eye(156, 94, 16, 1)}
      <!-- Pig-tail curl on standing line from dry cinching -->
      ${strand("M16 94 Q30 74 42 94 T68 94 T94 94 H146", WARN, 4.5)}
      ${strand("M108 82 Q122 106 134 86", OCHRE, 4, { over: true })}
      ${label(60, 126, "结口出现异常卷曲", { color: WARN, size: 12 })}
    `,
    "单看卷曲无法确定原因，剪除可疑段再绑"
  );

  // ============================================================================
  // LESSON 3: NON-SLIP LOOP KNOT (防滑活圈结 / Lefty Kreh)
  // ============================================================================
  function loopGate(returning) {
    const title = returning ? "防滑活圈 · 4 从原出口穿回" : "防滑活圈 · 2 从饵眼穿回";
    // This is a section through the single overhand opening. The rear rim is drawn first.
    const gate = strand("M220 76C186 77 186 168 220 170", TEAL, 6);
    const frontRim = strand("M220 76C254 77 254 168 220 170", TEAL, 6, {over:true});
    const rig = eye(359, 119, 14, 1);
    const active = returning
      ? strand("M86 118Q113 110 146 119L216 124Q245 127 282 117L309 116", OCHRE, 5)
      : strand("M286 146Q325 157 357 129Q374 124 360 116Q324 106 285 117L219 124Q176 134 125 119", OCHRE, 5);
    return shell(title, "松单结", "活动短尾", `
      ${label(90,78,"主线侧",{size:15})}
      ${label(357,78,"饵侧",{size:15})}
      ${gate}${rig}${active}${frontRim}
      ${returning ? tip(309,116,0,OCHRE) : tip(125,119,193,OCHRE)}
      ${label(218,191,"同一个松单结的孔",{color:TEAL,size:15})}
      ${label(230,216,returning ? "第二次　主线侧 → 饵侧" : "第一次　主线侧 ← 饵侧",{size:16})}
    `);
  }

  const loopFrames = [
    {
      label: "先打松单结",
      cue: "在离线头还有足够余量的位置，先在单丝上打一个松单结。",
      svg: () => shell("防滑活圈结 · 1 先打松单结", "主线长端", "活动线头", `
        ${strand("M30 130 H149 C188 129 226 125 246 106 C276 79 245 59 212 64 C172 71 161 104 169 133", TEAL, 5.5)}
        ${strand("M169 133 C177 166 205 174 224 154 C240 139 221 126 217 106 Q216 92 238 85 L324 75", OCHRE, 5.5, { over: true })}
        ${tip(324, 75, -8, OCHRE)}
        ${label(182, 178, "单结保持张开，留给线头两次回穿", { color: INK, size: 13 })}
      `)
    },
    {
      label: "从饵眼返回单结",
      cue: "穿过饵眼后，把橙色短尾由饵侧送回松单结，朝主线一侧穿出。记住刚穿出的面，先留好圈径。",
      svg: () => loopGate(false)
    },
    {
      label: "捏点绕主线",
      cue: "捏住松单结保持圈径，把短尾绕主线。本图画四圈；NetKnots 示例为四至五圈。",
      svg: () => {
        const c = helicalCoils(72, 124, 4, 21, 16, OCHRE, 4.8);
        return shell("防滑活圈结 · 3 捏住单结、线头绕主线", "主线长端", "活动线头", `
          ${eye(374, 132, 18, 1)}
          ${c.back}
          ${strand("M22 124 H182 C204 124 222 94 196 80 C172 68 158 98 176 124", TEAL, 5.2)}
          ${c.front}
          ${strand("M176 124 C198 148 264 152 370 144 C392 142 392 120 370 120 C292 120 226 122 188 108 C176 104 166 108 156 108", OCHRE, 4.8, { over: true })}
          ${strand("M72 140 L52 162", OCHRE, 4.8)}
          ${tip(52, 162, 135, OCHRE)}
          ${pinch(188, 114, "捏住单结", -40)}
          ${label(116, 188, "图中四圈，先留出回穿的线头", { color: INK, size: 12.5 })}
        `);
      }
    },
    {
      label: "从上次出来的一面穿回",
      cue: "绕完后，短尾从上一次离开松单结的那一面重新进入，朝饵的一侧穿出；两次穿行的方向相反。",
      svg: () => loopGate(true)
    },
    {
      label: "润湿定圈成品",
      cue: "润湿后先轻拉短尾让线圈靠拢单结，再反向拉紧主线与活圈；活圈开口固定不收缩。",
      svg: () => {
        const c = helicalCoils(172, 128, 4, 12, 11, OCHRE, 4.6);
        return shell("防滑活圈结 · 5 活圈定型成品", "主线长端", "活动线头", `
          ${eye(364, 128, 18, 1)}
          ${c.back}
          ${strand("M30 128 H234", TEAL, 5.2)}
          ${c.front}
          <!-- Seated overhand stopper + crisp open loop -->
          ${strand("M224 114 C236 112 240 144 226 142", TEAL, 5.2, { over: true })}
          ${strand("M234 124 C272 104 342 104 366 122 C378 130 378 134 366 138 C340 152 272 152 234 132", OCHRE, 5)}
          ${strand("M232 134 L268 148", OCHRE, 4.5, { over: true })}
          ${label(300, 178, "固定活圈让硬饵/铅头钩自由摆动", { color: TEAL, size: 13 })}
          ${label(276, 100, "短尾朝向饵眼修剪", { color: OCHRE, size: 12.5 })}
        `);
      }
    }
  ];

  const loopCinchFrames = [
    {
      label: "先定活圈尺寸",
      cue: "在绕圈还松时调好开口。坐实以后若需改尺寸，应重绑。",
      svg: () => shell("活圈收紧 · 1 先定活圈大小", "主线长端", "活动线头", `
        ${eye(366, 130, 18, 1)}
        ${strand("M32 128 H206", TEAL, 5.2)}
        ${strand("M206 124 C252 98 344 100 368 122 C378 130 378 134 368 138 C344 158 252 160 206 132", OCHRE, 5)}
        ${pinch(206, 128, "调好圈径", -42)}
        <line x1="226" y1="130" x2="344" y2="130" stroke="${TEAL}" stroke-width="2" stroke-dasharray="5 4"/>
        ${label(286, 184, "以能活动且不易套钩为准", { color: INK, size: 13 })}
      `)
    },
    {
      label: "先拉短尾再拉主线",
      cue: "先润湿，轻带短尾让绕圈靠拢，再固定无钩练习环，与主线反向缓拉至结体就位。",
      svg: () => {
        const c = helicalCoils(170, 128, 4, 13, 12, OCHRE, 4.6);
        return shell("活圈收紧 · 2 先带短尾，再拉主线", "主线长端", "活动线头", `
          ${eye(366, 128, 18, 1)}
          ${wetDrop(208, 72, "润湿")}
          ${c.back}
          ${strand("M34 128 H234", TEAL, 5.2)}
          ${c.front}
          ${strand("M232 124 C272 104 342 104 366 122 C378 130 378 134 366 138 C340 152 272 152 234 132", OCHRE, 5)}
          ${strand("M230 134 L274 150", OCHRE, 4.6, { over: true })}
          ${pullVec(134, 110, 56, 110, "← 拉主线", TEAL, "top")}
          ${pullVec(248, 166, 316, 166, "先带紧短尾 →", OCHRE, "bottom")}
        `);
      }
    },
    {
      label: "验圈径与余线方向",
      cue: "用无钩环试拉，观察坐实后圈径是否保持。短尾朝向饵侧只是辅助线索，还要看两次回穿的路径。",
      svg: () => {
        const c = helicalCoils(176, 128, 4, 11, 11, OCHRE, 4.6);
        return shell("活圈收紧 · 3 验圈不缩、尾朝饵", "主线长端", "活动线头", `
          ${eye(366, 128, 18, 1)}
          ${c.back}
          ${strand("M34 128 H230", TEAL, 5.2)}
          ${c.front}
          ${strand("M228 124 C272 106 342 106 366 122 C378 130 378 134 366 138 C340 150 272 150 230 132", OCHRE, 5)}
          ${strand("M228 134 L256 144", OCHRE, 4.5, { over: true })}
          ${label(296, 184, "坐实后复查圈径", { color: OK, size: 13 })}
        `);
      }
    }
  ];

  const loopFailSvg = () => passFailShell(
    "防滑活圈结 · 失败检查对照",
    "合格：活圈张开、余线朝饵",
    `
      ${eye(168, 94, 15, 1)}
      ${helicalCoils(62, 94, 4, 10, 10, OCHRE, 4).back}
      ${strand("M14 94 H104", TEAL, 4.6)}
      ${helicalCoils(62, 94, 4, 10, 10, OCHRE, 4).front}
      ${strand("M102 91 C124 76 154 78 168 90 C174 94 174 97 168 100 C154 110 124 112 102 97", OCHRE, 4.4)}
      ${strand("M102 98 L124 106", OCHRE, 4, { over: true })}
    `,
    "从上次出口返回，圈径保持",
    "待重绑 · 圈径持续缩小",
    `
      ${eye(168, 94, 15, 1)}
      ${strand("M14 94 H152", TEAL, 4.6)}
      ${strand("M118 82 C130 78 132 110 120 106", OCHRE, 4.4, { over: true })}
      <!-- Tag sticking out sideways catching weeds -->
      ${strand("M116 90 L92 58", WARN, 4.5, { over: true })}
      ${label(86, 130, "拉试时圈被勒住", { color: WARN, size: 12 })}
    `,
    "重查回穿路线与收紧顺序"
  );

  // ============================================================================
  // LESSON 4: ALBRIGHT SPECIAL (Albright 结)
  // ============================================================================
  const albrightFrames = [
    {
      label: "粗前导折成 U 圈",
      cue: "折起较粗的橙色前导，留出一段双股，方便拿住绕线。",
      svg: () => shell("Albright 结 · 1 粗前导折成 U 形圈", "细 PE 主线", "粗碳/尼龙前导", `
        ${strand("M428 112 H152 C110 112 110 148 152 148 H312", OCHRE, 7.5)}
        ${label(134, 182, "图中由较粗前导折圈", { color: OCHRE, size: 13 })}
        ${label(372, 96, "前导长端 → 饵", { color: OCHRE, size: 13 })}
      `)
    },
    {
      label: "细主线穿圈并捏点",
      cue: "从 U 圈一面穿入细线，把短尾沿双股前导摆好。留出足够长度绕圈再穿回，捏稳三股。",
      svg: () => shell("Albright 结 · 2 细主线穿入 U 圈", "细 PE 主线", "粗碳/尼龙前导", `
        ${strand("M432 114 H164 C122 114 122 146 164 146 H328", OCHRE, 7.5)}
        <!-- PE enters U-loop from bottom/back to top/front -->
        ${strand("M26 130 H148", TEAL, 4.5)}
        ${strand("M148 130 C166 130 176 114 202 104 H344", TEAL, 4.5, { over: true })}
        ${tip(344, 104, 0, TEAL)}
        ${pinch(148, 130, "捏住 U 顶", 42)}
        ${label(270, 84, "记住 PE 长端留在哪一面", { color: TEAL, size: 13 })}
      `)
    },
    {
      label: "短尾朝 U 顶回绕",
      cue: "用 PE 短尾同时包住双股前导与 PE 自身长端，逐圈朝 U 顶排列。本例选十圈。",
      svg: () => {
        const c = helicalCoils(178, 130, 10, 12, 20, TEAL, 4.2);
        return shell("Albright · 3 朝 U 顶回绕三股", "细 PE 主线", "粗碳/尼龙前导", `
          ${c.back}
          ${strand("M432 118 H150 C116 118 116 142 150 142 H346", OCHRE, 7)}
          ${strand("M24 130 H292 Q315 132 298 150", TEAL, 4.2)}
          ${c.front}
          ${strand("M178 150 L152 174", TEAL, 4.2, { over: true })}
          ${tip(152, 174, 140, TEAL)}
          ${pinch(134, 130, "捏点", -42)}
          ${label(266, 186, "逐圈向 U 顶紧密排列，不叠压", { color: INK, size: 13 })}
        `);
      }
    },
    {
      label: "同侧穿出 U 圈",
      cue: "把 PE 短尾送回 U 圈。出圈后，细线长端与短尾应并排留在 U 圈同一面。",
      svg: () => {
        const c = helicalCoils(176, 130, 10, 12, 19, TEAL, 4.2);
        return shell("Albright 结 · 4 从同侧穿出 U 圈", "细 PE 主线", "粗碳/尼龙前导", `
          ${c.back}
          ${strand("M432 118 H148 C112 118 112 142 148 142 H346", OCHRE, 7)}
          ${strand("M24 130 H291 Q310 132 296 149", TEAL, 4.2)}
          ${c.front}
          <!-- Exit on exact same side as entry -->
          ${strand("M176 149 C158 158 144 150 138 132", TEAL, 4.2, { over: true })}
          ${strand("M138 132 C134 114 114 102 88 100", TEAL, 4.2)}
          ${tip(88, 100, 185, TEAL)}
          ${label(134, 82, "与主线进出同侧！", { color: OK, size: 13.5 })}
          ${label(272, 188, "两个 PE 端若分居两面，先退回重穿", { color: WARN, size: 12.5 })}
        `);
      }
    },
    {
      label: "润湿推紧并修尾",
      cue: "润湿，整理线圈并逐步带紧两条长端；复查无持续滑移，再修两个短尾。",
      svg: () => {
        const c = helicalCoils(176, 130, 10, 8.8, 13, TEAL, 4.2);
        return shell("Albright 结 · 5 坐实成品", "细 PE 主线", "粗碳/尼龙前导", `
          ${c.back}
          ${strand("M432 124 H164 C150 124 150 136 164 136 H274", OCHRE, 6.8)}
          ${strand("M26 130 H164", TEAL, 4.2)}
          ${c.front}
          ${strand("M176 143 L144 162", TEAL, 4, { over: true })}
          <line x1="276" y1="120" x2="276" y2="152" stroke="${MUTED}" stroke-width="2" stroke-dasharray="3 3"/>
          ${label(322, 168, "先验结，再修前导短尾", { color: OCHRE, size: 12.5 })}
          ${label(122, 182, "留好 PE 短尾再修剪", { color: TEAL, size: 12.5 })}
        `);
      }
    }
  ];

  const albrightCinchFrames = [
    {
      label: "先核对同侧进出",
      cue: "收紧前先看 U 圈开口处：PE 主线与 PE 短尾必须位于 U 圈的同一面。",
      svg: () => {
        const c = helicalCoils(184, 130, 10, 10.5, 18, TEAL, 4.2);
        return shell("Albright 收紧 · 1 核对进出同侧", "细 PE 主线", "粗碳/尼龙前导", `
          ${c.back}
          ${strand("M428 118 H150 C114 118 114 142 150 142 H334", OCHRE, 7)}
          ${strand("M28 130 H142", TEAL, 4.2)}
          ${c.front}
          ${strand("M184 148 C158 156 142 142 138 124 C132 106 108 100 84 100", TEAL, 4.2, { over: true })}
          ${pinch(136, 128, "同侧穿出", -44)}
        `);
      }
    },
    {
      label: "润湿并推向 U 顶",
      cue: "润湿后把绕圈理向 U 顶，别让它们越过弯头。交替轻带细线的短尾与长端，直到线圈靠拢。",
      svg: () => {
        const c = helicalCoils(178, 130, 10, 9.1, 15, TEAL, 4.2);
        return shell("Albright 收紧 · 2 润湿并先推线圈", "细 PE 主线", "粗碳/尼龙前导", `
          ${wetDrop(228, 70, "润湿前导")}
          ${c.back}
          ${strand("M428 122 H158 C136 122 136 138 158 138 H320", OCHRE, 7)}
          ${strand("M28 130 H156", TEAL, 4.2)}
          ${c.front}
          ${pullVec(256, 174, 174, 174, "← 线圈推向 U 顶", TEAL, "bottom")}
        `);
      }
    },
    {
      label: "双主干稳步拉锁",
      cue: "交替稳步拉紧 PE 主线与前导长端，直到 U 圈收小咬住 PE；确认两短尾都不回缩再修剪。",
      svg: () => {
        const c = helicalCoils(182, 130, 10, 7.7, 13, TEAL, 4.2);
        return shell("Albright 收紧 · 3 稳步拉锁双主干", "细 PE 主线", "粗碳/尼龙前导", `
          ${c.back}
          ${strand("M428 124 H168 C154 124 154 136 168 136 H276", OCHRE, 6.8)}
          ${strand("M28 130 H168", TEAL, 4.2)}
          ${c.front}
          ${pullVec(134, 108, 52, 108, "← 拉 PE 主线", TEAL, "top")}
          ${pullVec(318, 108, 404, 108, "拉前导主干 →", OCHRE, "top")}
          ${label(230, 188, "短尾位置稳定后再修剪", { color: OK, size: 13 })}
        `);
      }
    }
  ];

  const albrightFailSvg = () => passFailShell(
    "Albright 结 · 失败检查对照",
    "合格：线圈紧排、同侧穿出",
    `
      ${helicalCoils(66, 94, 7, 10, 11, TEAL, 3.8).back}
      ${strand("M194 90 H58 C46 90 46 98 58 98 H144", OCHRE, 5.8)}
      ${strand("M14 94 H58", TEAL, 3.8)}
      ${helicalCoils(66, 94, 7, 10, 11, TEAL, 3.8).front}
      ${strand("M66 105 L44 116", TEAL, 3.6, { over: true })}
    `,
    "U 圈收小锁紧，锥度匀称",
    "失败：反侧穿出 / 线圈松散",
    `
      ${strand("M194 86 H64 C44 86 44 102 64 102 H152", OCHRE, 5.8)}
      ${strand("M14 94 H54", TEAL, 3.8)}
      ${strand("M72 80 L84 110 M96 80 L108 110 M122 80 L134 110", WARN, 3.8, { over: true })}
      ${strand("M72 106 L44 74", WARN, 3.8, { over: true })}
      ${label(106, 132, "长端和短尾分处两面", { color: WARN, size: 12 })}
    `,
    "收紧前退回短尾，改正穿线面"
  );

  // ============================================================================
  // LESSON 5: FG KNOT (FG 结)
  // ============================================================================
  const fgFrames = [
    {
      label: "张紧 PE 主线",
      cue: "先用无钩线组。让一段 PE 横向绷直，保持足以排好编织的张力；不要将细线缠在裸手或手指上。",
      svg: () => shell("FG 结 · 1 全程张紧 PE 主线", "张紧 PE 主线", "碳/尼龙前导", `
        ${strand("M30 130 H430", TEAL, 4.8)}
        ${strand("M230 62 V198", OCHRE, 7, { over: true })}
        ${pullVec(110, 108, 42, 108, "← 保持绷直", TEAL, "top")}
        ${pullVec(350, 108, 418, 108, "保持绷直 →", TEAL, "top")}
        ${tip(230, 62, -90, OCHRE)}
        ${label(230, 222, "PE 松垂时停下，先恢复张力", { color: WARN, size: 13 })}
      `)
    },
    {
      label: "左右交替编织",
      cue: "橙色前导越过绷直的 PE，绕向长端一侧后回到中间；下一下改绕另一侧。Salt Strong 本例左右合计二十下，每侧一下算一次。",
      svg: () => shell("FG · 2 交替绕 PE 两侧", "张紧的 PE", "前导短尾", `
        ${label(118,66,"① 朝竿的一侧绕",{size:15})}
        ${label(343,66,"② 换另一侧绕",{size:15})}
        ${strand("M72 159Q120 137 137 118Q150 94 169 92",OCHRE,5)}
        ${strand("M16 119H214",TEAL,5)}
        ${strand("M169 92C190 91 192 118 175 135Q162 147 134 138L111 127",OCHRE,5,{over:true})}
        ${tip(111,127,-153,OCHRE)}
        ${strand("M349 159Q332 143 315 118Q303 97 285 92",OCHRE,5)}
        ${strand("M247 119H442",TEAL,5)}
        ${strand("M285 92C264 91 263 118 278 135Q292 147 316 137L335 126",OCHRE,5,{over:true})}
        ${tip(335,126,-31,OCHRE)}
        ${label(230,186,"每绕一侧，收回到中间并轻拉排齐",{size:16})}
        ${label(230,213,"一左一右算两下，示例共二十下",{color:TEAL,size:14})}
      `)
    },
    {
      label: "捏点打双线半扣",
      cue: "捏住编织末端，让 PE 短尾绕过 PE 长端与前导短尾，穿过自己刚留的小圈，拉紧成半扣。本例做两次。",
      svg: () => {
        let back = "", front = "";
        for (let i = 0; i < 8; i++) {
          const x = 196 + i * 14;
          back += strand(`M${x} 120 L${x + 7} 140`, TEAL, 4);
          front += strand(`M${x + 7} 120 L${x + 14} 140`, TEAL, 4, { over: true });
        }
        return shell("FG 结 · 3 捏点并打双线半扣", "PE 主线/线头", "碳/尼龙前导", `
          ${back}
          ${strand("M126 134 H426", OCHRE, 7)}
          ${strand("M26 125 H196", TEAL, 4.4)}
          ${front}
          <!-- Half hitch looping around BOTH leader stub and PE mainline -->
          ${strand("M196 124 C178 96 146 96 144 130 C142 158 176 156 184 134", TEAL, 4.4, { over: true })}
          ${strand("M184 134 C188 122 174 106 154 90", TEAL, 4.4)}
          ${tip(154, 90, 220, TEAL)}
          ${pinch(206, 130, "捏紧防散", 44)}
          ${label(138, 190, "PE 短尾绕双股打两个半扣", { color: TEAL, size: 13 })}
        `);
      }
    },
    {
      label: "保留前导尾，坐紧后复查",
      cue: "先保留前导短尾。用两只拉结器分别握住 PE 长端和前导长端，远离脸部，沿线平稳加力坐紧，再复查编织段有无持续滑动。",
      svg: () => {
        let back = "", front = "";
        for (let i = 0; i < 10; i++) {
          const x = 178 + i * 11;
          back += strand(`M${x} 122 L${x + 5.5} 138`, "#074f4c", 4.2);
          front += strand(`M${x + 5.5} 122 L${x + 11} 138`, "#074f4c", 4.2, { over: true });
        }
        return shell("FG · 4 先坐紧再复查", "PE 长端", "碳/尼龙前导", `
          ${back}
          ${strand("M148 130 H426", OCHRE, 6.8)}
          ${strand("M26 130 H178", TEAL, 4.4)}
          ${front}
          ${pullVec(134, 106, 46, 106, "← 稳拉 PE", TEAL, "top")}
          ${pullVec(326, 106, 414, 106, "稳拉前导 →", OCHRE, "top")}
          ${label(232, 184, "编织紧排，复查时没有持续滑动", { color: OK, size: 13.5 })}
          ${label(232, 206, "无钩练习，切勿将 PE 缠在裸手上", { color: WARN, size: 12.5 })}
        `);
      }
    },
    {
      label: "剪前导并打收尾半扣",
      cue: "确认编织已坐紧再剪前导短尾，避开相邻 PE。本例用 PE 短尾只绕 PE 长端再打两个半扣，收紧并修 PE 短尾。",
      svg: () => {
        let back = "", front = "";
        for (let i = 0; i < 10; i++) {
          const x = 204 + i * 10;
          back += strand(`M${x} 123 L${x + 5} 137`, "#074f4c", 4);
          front += strand(`M${x + 5} 123 L${x + 10} 137`, "#074f4c", 4, { over: true });
        }
        const finish = helicalCoils(174, 130, 2, 10, 8, TEAL, 3.8);
        return shell("FG 结 · 5 收尾半扣与过环成品", "PE 主线与收尾", "碳/尼龙前导", `
          ${back}
          ${strand("M198 130 H426", OCHRE, 6.6)}
          ${finish.back}
          ${strand("M26 130 H204", TEAL, 4.2)}
          ${finish.front}
          ${front}
          <line x1="198" y1="112" x2="198" y2="148" stroke="${OCHRE}" stroke-width="2" stroke-dasharray="3 3"/>
          ${label(168, 174, "两个单线半扣", { color: TEAL, size: 12.5 })}
          ${label(264, 174, "咬紧编织段", { color: "#074f4c", size: 12.5 })}
          ${label(230, 204, "前导长端保持单股；实际过环要试", { color: OK, size: 13 })}
        `);
      }
    }
  ];

  const fgCinchFrames = [
    {
      label: "先打双线半扣再放手",
      cue: "捏住编织处，用 PE 短尾在 PE 长端和前导短尾外打两个半扣，以免编织在换手时散开。",
      svg: () => {
        let back = "", front = "";
        for (let i = 0; i < 7; i++) {
          const x = 198 + i * 14;
          back += strand(`M${x} 120 L${x + 7} 140`, TEAL, 4);
          front += strand(`M${x + 7} 120 L${x + 14} 140`, TEAL, 4, { over: true });
        }
        return shell("FG 收紧 · 1 先锁双线半扣", "PE 主线", "碳/尼龙前导", `
          ${back}
          ${strand("M136 134 H420", OCHRE, 7)}
          ${strand("M28 125 H198", TEAL, 4.4)}
          ${front}
          ${strand("M198 124 C180 100 156 102 154 130 C152 156 180 154 186 134", TEAL, 4.4, { over: true })}
          ${pinch(172, 130, "双线半扣锁住", -42)}
          ${label(230, 196, "留着前导短尾，准备拉两端坐紧", { color: INK, size: 13 })}
        `);
      }
    },
    {
      label: "坐紧后复查滑移",
      cue: "两只拉结器分别握住两条长端，平稳反向拉紧，再放松、复查。第一次线圈聚拢时可以移动，坐紧后整段仍持续滑动就重绑。",
      svg: () => {
        let back = "", front = "";
        for (let i = 0; i < 10; i++) {
          const x = 180 + i * 11;
          back += strand(`M${x} 122 L${x + 5.5} 138`, "#074f4c", 4.2);
          front += strand(`M${x + 5.5} 122 L${x + 11} 138`, "#074f4c", 4.2, { over: true });
        }
        return shell("FG 收紧 · 2 稳步坐紧", "PE 主线", "碳/尼龙前导", `
          ${back}
          ${strand("M152 130 H420", OCHRE, 6.8)}
          ${strand("M28 130 H180", TEAL, 4.4)}
          ${front}
          ${pullVec(134, 108, 48, 108, "← 用拉结器稳拉", TEAL, "top")}
          ${pullVec(326, 108, 412, 108, "反向稳拉 →", OCHRE, "top")}
          ${label(230, 188, "观察线圈与前导的相对位置", { color: OK, size: 13 })}
        `);
      }
    },
    {
      label: "查看修尾与过环",
      cue: "先验结，剪前导短尾，再在 PE 长端上收尾、剪 PE 短尾。查看长端有无剪伤，在无张力下慢慢带过导环。",
      svg: () => {
        let back = "", front = "";
        for (let i = 0; i < 9; i++) {
          const x = 206 + i * 10;
          back += strand(`M${x} 123 L${x + 5} 137`, "#074f4c", 4);
          front += strand(`M${x + 5} 123 L${x + 10} 137`, "#074f4c", 4, { over: true });
        }
        const finish = helicalCoils(178, 130, 2, 10, 8, TEAL, 3.8);
        return shell("FG 收紧 · 3 检查修尾与过环", "PE 主线", "碳/尼龙前导", `
          ${back}
          ${strand("M200 130 H420", OCHRE, 6.6)}
          ${finish.back}
          ${strand("M28 130 H206", TEAL, 4.2)}
          ${finish.front}
          ${front}
          ${label(230, 188, "无负荷慢过导环，观察是否挂碰", { color: OK, size: 13 })}
        `);
      }
    }
  ];

  const fgFailSvg = () => passFailShell(
    "FG 结 · 失败检查对照",
    "示范 · 坐紧后无持续滑移",
    `
      ${strand("M92 94 H196", OCHRE, 5.6)}
      ${helicalCoils(50, 94, 4, 9, 7, TEAL, 3.4).back}
      ${strand("M14 94 H96", TEAL, 3.6)}
      ${helicalCoils(50, 94, 4, 9, 7, TEAL, 3.4).front}
      ${Array.from({ length: 8 }, (_, i) => strand(`M${96 + i * 9} 88 L${102 + i * 9} 100`, "#074f4c", 3.6, { over: true })).join("")}
    `,
    "先坐紧复查，后剪前导短尾",
    "失败：编织松弛 / 整串滑脱",
    `
      ${strand("M64 94 H196", OCHRE, 5.6)}
      ${strand("M14 94 H76", TEAL, 3.6)}
      <!-- Loose spaced rings sliding off leader like beads -->
      ${[86, 108, 132, 154].map(x => `<ellipse cx="${x}" cy="94" rx="5" ry="12" fill="none" stroke="${WARN}" stroke-width="3.2"/>`).join("")}
      ${label(116, 132, "复查时线圈继续滑动", { color: WARN, size: 12 })}
    `,
    "重新编织，保留足够短尾再验结"
  );

  // ============================================================================
  // REGISTER VOLUME 7 LESSONS
  // ============================================================================
  (globalThis.academyLessons ||= []).push(
    // --------------------------------------------------------------------------
    // 1. PALOMAR KNOT
    // --------------------------------------------------------------------------
    {
      id: "knot-palomar",
      volume: 7,
      name: "帕洛玛结",
      title: "帕洛玛结的大圈到底套过哪里？",
      lead: "用同一根线的长端和短尾打结。双股穿过闭合环眼后，前端大圈还要越过整只钩、饵或别针。先拿无钩空环练习。",
      cards: [],
      sources: SOURCES.palomar,
      related: [
        { name: "先复习：按连接对象选结", href: "#academy/knot-by-ends" },
        { name: "对比单线穿环：改良克林奇结", href: "#academy/knot-improved-clinch" },
        { name: "两根线相接：双 Uni 结动画", href: "#1" }
      ],
      steps: [
        {
          name: "穿绕与材料",
          title: "双股穿环、打松单结，再把大圈套过整个物件",
          body: "把线对折穿入闭合环眼，用双股打一个松单结，捏住交叉处把前端大圈完整套过物件，挪到眼上与结体相接的位置，再润湿收紧。大圈须够长，双股也要能顺畅通过环眼。",
          views: [
            animatedView(
              "分步动画",
              "两种颜色标的是同一根线的两段。整件穿过大圈后，大圈才能随松单结一起收拢；若圈挂在钩柄上，应先退回理顺。",
              "可点「暂停 / 上一帧 / 下一帧」或帧号逐帧核对穿绕顺序与捏点。",
              palomarFrames
            ),
            staticView(
              "材料与限制",
              "PE 编织线可用帕洛玛接环。小环眼若放不下折头，可先将单股穿入，再用短尾从反面穿回；如果两股仍放不下，改用适合实际线材的单股穿眼结。",
              () => materialMatrix(
                "帕洛玛结 · 适用材料与限制",
                [
                  { status: "ok", badge: "可用", line: "PE 编织线", note: "双股理顺，验结再修尾" },
                  { status: "ok", badge: "可用", line: "尼龙或碳线", note: "润湿后缓慢收紧" },
                  { status: "warn", badge: "检查", line: "小眼或多钩饵", note: "确认双股能过眼，整件能过圈" }
                ],
                "适用对象：鱼钩、铅头钩、八字环、别针等闭合环眼"
              ),
              "用实际线径试穿眼，用空别针试套圈。"
            )
          ],
          question: "手里是细小环眼的 1 g 根钓铅头钩，搭配较粗的 16 lb 碳线前导，双股很难穿进环眼。怎么处理更合理？",
          answers: [
            answer("强行用钳子把双股捅进环眼再打帕洛玛", "硬捅容易刮伤碳线表面，降低结口强度；遇到几何限制应换适配单股穿环的结法。"),
            answer("改用适合该单丝的单股穿眼结，并用实线验结", "单股穿眼所需空间小。先确认能穿过且线未被眼缘刮伤，再按所选结法完成。", true),
            answer("把碳线剪掉一半纤维变细再穿", "碳线是单丝结构不能拆分，切伤表面会直接导致断线。")
          ]
        },
        {
          name: "捏点与失败检查",
          title: "套圈卡在眼肩上，还能继续拉吗？",
          body: "同时缓拉长端与短尾，留意大圈能否顺着滑过眼肩。如果在钩柄或眼肩上卡死，剪去可疑段，换无钩环理顺后再练。",
          views: [
            animatedView(
              "收紧步骤",
              "两端同时带紧，便于及时发现只有一股在走、另一股仍绊着的情况。卡住时先停。",
              "按 1 理顺 → 2 润湿同拉 → 3 渐进拉试 的顺序逐帧核对。",
              palomarCinchFrames
            ),
            staticView(
              "失败检查",
              "套圈应越过整个物件，与结体贴合。若一圈还留在钩柄一侧，继续加力只会使检查更难。",
              palomarFailSvg,
              "左图为合格双股平行坐实；右图为套圈卡在眼肩且双股交叉叠压，须剪掉重绑。"
            )
          ],
          question: "用 PE 线绑完帕洛玛结，拉紧后发现前端大圈斜卡在环眼侧面，用力拽也滑不上去。下一步该做什么？",
          answers: [
            answer("继续猛拉主线，靠蛮力把它拽正", "卡滞后硬拽会让 PE 线在环眼边缘互相勒压损伤，即使拽动了也可能已埋下断线隐患。"),
            answer("剪去重绑，让套圈越过眼肩后再润湿同拉", "这个动作修正的是套圈所在的位置。用空环试拉，确认无进一步滑移再修尾。", true),
            answer("把短尾剪齐根部就能防止它滑脱", "短尾剪太短反而失去滑移余量，不能修复卡肩的结构错误。")
          ]
        },
        {
          name: "迁移练习",
          title: "大体积三本钩米诺，怎样既用帕洛玛又避免套圈挂钩？",
          body: "很多钓友喜欢 PE 线或前导用帕洛玛结，但面对 12 cm 带三枚三本钩的大米诺时，把大圈套过整只带钩硬饵既危险又费时。把“线接别针”和“别针挂饵”拆开，就能避开这个限制。",
          views: [
            staticView(
              "现场情境",
              "先把空别针套过大圈，验结后才装带钩的饵。换饵前还应查扣口是否完全闭合。",
              () => shell("迁移场景 · 帕洛玛结 + 别针", "前导/主线", "别针与硬饵", `
                ${strand("M30 128 H164", TEAL, 5.5)}
                ${strand("M158 116 C168 114 170 142 160 140", TEAL, 5.2, { over: true })}
                ${strand("M164 116 C174 114 176 142 166 140", OCHRE, 4.8, { over: true })}
                ${eye(192, 128, 16, 1)}
                <!-- Snap body -->
                ${strand("M224 128 Q248 110 276 122 Q294 130 276 142 L236 140", METAL, 4.5)}
                <!-- Minnow silhouette -->
                <path d="M294 128 Q344 102 414 126 Q344 156 294 128 Z" fill="#f3c37d" stroke="${INK}" stroke-width="2.6"/>
                <circle cx="316" cy="124" r="3.2" fill="${INK}"/>
                ${strand("M334 146 v14 q-6 8 -11 2 M376 144 v14 q-6 8 -11 2", METAL, 2.5)}
                ${label(178, 178, "帕洛玛只套小别针", { color: TEAL, size: 13 })}
                ${label(354, 186, "三本钩硬饵由别针扣挂", { color: OCHRE, size: 13 })}
              `),
              "先绑空别针，最后再挂多钩饵。"
            ),
            staticView(
              "结型对照",
              "同样是线接闭合环，帕洛玛与改良克林奇各有主场：按线材（PE vs 单丝）和环眼尺寸做选择，而不是一套结打天下。",
              () => compareBox(
                "接环结快速对照",
                "帕洛玛结",
                ["双股穿环，检查孔径", "大圈套过完整物件", "大饵可先绑空别针", "收紧前先理顺"],
                "改良克林奇结",
                ["短尾单股穿环", "本课用单丝示范", "普通版本不推荐直绑 PE", "先小圈，再大圈"]
              ),
              "PE 直绑环眼选帕洛玛；单丝小环眼或大饵直绑可选改良克林奇或活圈。"
            )
          ],
          question: "岸抛 12 cm 三本钩米诺，你用碳线前导但想保留帕洛玛结的稳定度，又不想把大圈冒险套过三枚三本钩。下面哪种做法最稳妥？",
          answers: [
            answer("用帕洛玛结绑一枚承重匹配的别针，再用别针扣挂米诺", "对。先解耦连接对象：帕洛玛只套小别针，安全高效且换饵更快。", true),
            answer("去掉大圈套饵那一步，只打双股单结直接拉紧", "省略套饵步骤就不再是帕洛玛结，双股单结受力会直接从环眼滑脱。"),
            answer("改用双 Uni 结直接把线绑死在米诺环眼上", "双 Uni 是线接线的连接结（见原 #1），用于两段线相接而非单线接环眼。")
          ]
        }
      ]
    },

    // --------------------------------------------------------------------------
    // 2. IMPROVED CLINCH KNOT
    // --------------------------------------------------------------------------
    {
      id: "knot-improved-clinch",
      volume: 7,
      name: "改良克林奇结",
      title: "改良克林奇结如何把单丝固定在环眼上？",
      lead: "单股穿环后，先绕长端，再穿过两个不同的圈。普通改良克林奇常用于单丝；NetKnots 不推荐用这一版本直绑编织线。",
      cards: [],
      sources: SOURCES.clinch,
      related: [
        { name: "PE 线接环首选：帕洛玛结", href: "#academy/knot-palomar" },
        { name: "需要饵自由摆动：防滑活圈结", href: "#academy/knot-nonslip-loop" },
        { name: "两根线相接：双 Uni 结动画", href: "#1" }
      ],
      steps: [
        {
          name: "穿绕与材料",
          title: "单股穿眼，绕长端后先穿小圈再穿大圈",
          body: "短尾单股穿过环眼，捏住眼边小圈，绕长端五圈。把短尾折回，先穿紧贴环眼的第一个小圈，再穿刚形成的大圈。",
          views: [
            animatedView(
              "分步动画",
              "最后一次穿圈把尾端带回绕圈段。润湿后先带紧短尾，再逐渐拉长端，观察线圈顺着主线滑向环眼。",
              "第 3 帧穿眼旁小圈、第 4 帧再穿大圈，缺一不可。",
              clinchFrames
            ),
            staticView(
              "材料与限制",
              "粗硬线较难把多圈同时收拢。圈数要参考线材说明和所用示范，普通改良克林奇不推荐直绑 PE。",
              () => materialMatrix(
                "改良克林奇结 · 适用材料与限制",
                [
                  { status: "ok", badge: "示例", line: "尼龙单丝", note: "图中绕五圈" },
                  { status: "warn", badge: "检查", line: "碳线单丝", note: "线越硬越需检查绕圈是否坐实" },
                  { status: "no", badge: "换结", line: "PE 编织线", note: "本版本不推荐；可练帕洛玛" }
                ],
                "适用对象：单丝直绑小环眼鱼钩、别针、八字环"
              ),
              "双股可穿眼时，可用帕洛玛接 PE；单丝示范的圈数不能直接套到 PE 上。"
            )
          ],
          question: "你把线轮换成了 1.0 号光滑 PE 编织线，准备直接绑一枚别针。还能沿用平时绑尼龙线的改良克林奇结吗？",
          answers: [
            answer("多绕到十圈并加力拉紧，靠增加摩擦来防滑", "加圈改变了示范，不能证明在手上的 PE 线上就能坐稳。"),
            answer("改用适配 PE 的结，如帕洛玛", "NetKnots 不推荐普通改良克林奇直接绑编织线，换结后仍应实线试拉。", true),
            answer("省去最后穿大圈步骤以减少光滑 PE 线缠绕打滑", "少这一步就改成另一种走法，没有解决线材适配问题。")
          ]
        },
        {
          name: "捏点与失败检查",
          title: "结口附近卷曲，能从外观认定原因吗？",
          body: "观察结上方原本平直的一段。异常卷曲、扁痕、磨毛或试拉滑移都是停下来复查的理由。单看一段卷线，无法分辨摩擦、滑脱或存放线圈等原因。",
          views: [
            animatedView(
              "收紧步骤",
              "湿润有助绕圈在主线上移动。托住线圈缓拉，比一次拉死更容易发现扭结或漏穿。",
              "确认二次穿圈 → 充分润湿慢推 → 检查主线笔直无卷曲。",
              clinchCinchFrames
            ),
            staticView(
              "失败检查",
              "把异常卷曲看作复查信号；若局部线段已明显压扁或磨伤，剪至完好处再绑，不能从照片断定断裂原因或剩余拉力。",
              clinchFailSvg,
              "左图绕圈已靠拢；右图出现可疑弯折，先检查线段。"
            )
          ],
          question: "用 8 lb 碳线打完改良克林奇，拉紧后发现结体上方约 1 cm 的主线卷成了紧绷的“猪尾巴”。能否用手捋直继续抛投？",
          answers: [
            answer("剪去可疑段，按路径重新润湿并收紧", "这样能从完好线段重新开始；凭卷曲形态无法测出损失了多少拉力。", true),
            answer("拉直后继续用，不必复查", "拉直外形不能确认它可承受原来的负荷。"),
            answer("只要短尾不动，忽略可疑线段", "短尾位置与单丝表面磨伤是两项不同的检查。")
          ]
        },
        {
          name: "迁移练习",
          title: "把 6 lb 碳线换成 30 lb 粗碳线前导，改良克林奇还顺手吗？",
          body: "两段不同粗细的线做同样的绕圈，粗硬段可能更难推到眼边。若已经卡成一团，换完好线段，重新选能坐实且符合连接目的的结。",
          views: [
            staticView(
              "现场情境",
              "比较图中两组线圈的间隙。选择结法时同时看实际硬度、环眼尺寸、是否需要饵环活动，用线标磅数无法定出统一分界。",
              () => shell("迁移场景 · 线径变粗后的收紧阻力", "细碳线 6 lb", "粗碳线 30 lb", `
                ${eye(164, 128, 16, 1)}
                ${helicalCoils(94, 128, 6, 9, 10, TEAL, 3.8).back}
                ${strand("M26 128 H152", TEAL, 4.2)}
                ${helicalCoils(94, 128, 6, 9, 10, TEAL, 3.8).front}
                ${label(104, 174, "细单丝：螺旋紧贴服帖", { color: OK, size: 13 })}

                <line x1="230" y1="54" x2="230" y2="214" stroke="#d5ccb4" stroke-width="1.8" stroke-dasharray="5 4"/>

                ${eye(400, 128, 18, 1)}
                ${helicalCoils(288, 128, 4, 19, 18, OCHRE, 7).back}
                ${strand("M248 128 H384", OCHRE, 7.5)}
                ${helicalCoils(288, 128, 4, 19, 18, OCHRE, 7).front}
                ${label(346, 174, "粗硬单丝：螺旋臃肿难收紧", { color: WARN, size: 13 })}
                ${label(346, 196, "检查绕圈间隙与环眼", { color: INK, size: 12.5 })}
              `),
              "粗硬单丝绕多圈极难推紧，容易留下虚位。"
            ),
            staticView(
              "结型对照",
              "若想给饵眼留活动余量，可改用为单丝设计的防滑活圈，再按示范与所用线材选圈数。",
              () => compareBox(
                "单丝接环：贴死 vs 活圈",
                "改良克林奇（贴死）",
                ["结体贴近眼边", "用于适合的单丝", "可绑空别针", "润湿后缓收"],
                "防滑活圈（留圈）",
                ["保留一个固定圈", "圈大小先调好", "示例用单丝", "坐实后查是否缩圈"]
              ),
              "按线径粗细与拟饵摆动需求，在贴死结与活圈结之间切换。"
            )
          ],
          question: "你换用 30 lb 粗硬碳线前导直绑一只大号水面波扒，发现改良克林奇绕 5 圈后臃肿得推不动。哪种调整更合理？",
          answers: [
            answer("改用适合单丝的防滑活圈，先练无钩环再试饵", "先确认固定圈坐实，再观察饵的动作。按所用线材和示范选圈数，不能只凭标称拉力判断。", true),
            answer("用钳子死命把干涩的 5 圈克林奇硬拽到底", "粗碳线干拽极易压伤或外圈卡死，表面看着紧其实内部存在虚位。"),
            answer("改成 PE 后照旧用改良克林奇", "这仍是普通改良克林奇的走法，不属于所引示范推荐的 PE 连接方法。")
          ]
        }
      ]
    },

    // --------------------------------------------------------------------------
    // 3. NON-SLIP LOOP KNOT (防滑活圈结)
    // --------------------------------------------------------------------------
    {
      id: "knot-nonslip-loop",
      volume: 7,
      name: "防滑活圈结",
      title: "不加别针直绑小硬饵，怎样让它保留自由摆动又不滑扣？",
      lead: "防滑活圈结（Non-Slip Mono Loop，亦称 Kreh Loop）用单丝在饵眼前保留一个固定开口。收紧后拟饵仍可在圈里转动，圈径应保持稳定。",
      cards: [],
      sources: SOURCES.loop,
      related: [
        { name: "对比贴死环眼：改良克林奇结", href: "#academy/knot-improved-clinch" },
        { name: "对比双股穿眼的帕洛玛", href: "#academy/knot-palomar" },
        { name: "了解别针与转环的取舍", href: "#academy/knot-swivel-snap" }
      ],
      steps: [
        {
          name: "穿绕与材料",
          title: "第一次向主线穿出，绕线后从原出口回穿",
          body: "在单丝上打松单结，穿饵眼，再找到短尾打完松单结时所在的一面，从这一面回穿松单结。记住短尾从哪一面出来。绕长端后从刚才的出口进入，同一孔反向返回饵侧。结还松时调圈径。",
          views: [
            animatedView(
              "分步动画",
              "两次穿过的是同一个松单结，中间隔着绕长端这一步。用手指记住短尾第一次出来的位置，比记画面上的左右更可靠。",
              "对照第 2、4 帧，第一次从饵侧到主线侧，第二次原路方向折返。",
              loopFrames
            ),
            staticView(
              "材料与限制",
              "NetKnots 的单丝示范为四至五圈。Orvis 的视频还展示了用 20 lb 单丝绕四圈。图示是起点，实际线的粗细和软硬仍须用试绑核对。",
              () => materialMatrix(
                "防滑活圈 · 单丝示范与材料",
                [
                  { status: "ok", badge: "五圈", line: "10 lb 单丝", note: "本题采用 NetKnots 的五圈" },
                  { status: "ok", badge: "四圈", line: "20 lb 单丝", note: "Orvis 视频的四圈实例" },
                  { status: "warn", badge: "换线材", line: "PE 直绑", note: "本课示范针对单丝" }
                ],
                "圈径在结仍松时调整"
              ),
              "同一动作可以按线材调整圈数，收紧后检查是否缩圈。"
            )
          ],
          question: "10 lb 单丝已穿过饵眼，从松单结的主线侧出来，又绕长端五圈。现在从哪里穿回？",
          answers: [
            answer("从刚才出来的主线侧返穿向饵侧", "进的是上次出口，所以这次通过单结的方向与第一次相反。", true),
            answer("回到饵侧再沿相同方向往主线侧多穿一次加固", "这样和上一次同向。先找上一次短尾离开松单结的位置，从那里折返。"),
            answer("绕完五圈直接润湿拉紧，省去二次回穿保持开口", "回穿是这套固定圈结的一部分，漏掉后不应照样使用。")
          ]
        },
        {
          name: "捏点与失败检查",
          title: "为什么活圈被一拉就缩死，或者余线老是外翘挂水草？",
          body: "开口大小在坐实前调。先润湿，轻带短尾使绕圈靠拢，再握住无钩环和主线反向缓拉。若坐实后圈仍缩，重绑时检查两次穿行的面及绕圈。",
          views: [
            animatedView(
              "收紧步骤",
              "先整理绕圈，再拉主线与无钩环，使松单结和绕圈一起坐实。只拽长端可能提前改变开口大小。",
              "1 定好圈径 → 2 润湿先带短尾再拉主线 → 3 验圈不缩。",
              loopCinchFrames
            ),
            staticView(
              "失败检查",
              "主判据是试拉后固定圈是否还会缩。短尾通常指向饵侧，可辅助追查路线；朝向本身不能证明结强度。",
              loopFailSvg,
              "左图开口保持，右图试拉中持续缩小，需要检查路径。"
            )
          ],
          question: "已经坐实，但复查时开口仍持续缩小。下一遍优先核查哪处走线？",
          answers: [
            answer("没有把余线留到 5 cm 以上", "余线长度不影响防滑锁止，关键在于单结与缠绕筒的穿出方向。"),
            answer("重绑并检查有没有从上次出口穿回松单结", "持续缩圈说明预期的固定圈没有形成；漏穿、方向和收紧顺序都值得回看。", true),
            answer("忘了把活圈套过整个硬饵", "套过整只饵是帕洛玛结的步骤，防滑活圈结不需要把圈套过饵体。")
          ]
        },
        {
          name: "迁移练习",
          title: "给 2 g 悬浮米诺换连接，怎样验证是否影响动作？",
          body: "实例中，加上手头这枚转环别针后，米诺停下来会低头下沉。在同一水边换成直绑活圈，保持其他条件一致，重新观察浮沉和摆动。",
          views: [
            staticView(
              "现场情境",
              "直绑改变的是新增金属件及连接活动余量。具体米诺会如何浮沉，还取决于线、钩环、饵体与水况。",
              () => shell("迁移场景 · 2 g 小米诺的连接对比", "防滑活圈直绑", "重别针压头", `
                <!-- Top: clean loop knot + level minnow -->
                ${strand("M26 86 H112", TEAL, 4.2)}
                ${strand("M112 83 C128 74 148 76 156 86 C148 96 128 98 112 89", OCHRE, 4.2)}
                <path d="M158 86 Q196 70 246 86 Q196 104 158 86 Z" fill="#a9dcc6" stroke="${INK}" stroke-width="2.2"/>
                <circle cx="174" cy="84" r="2.6" fill="${INK}"/>
                ${label(346, 90, "直绑，观察停顿姿态", { color: OK, size: 13 })}

                <line x1="20" y1="126" x2="440" y2="126" stroke="#d5ccb4" stroke-width="1.5" stroke-dasharray="5 4"/>

                <!-- Bottom: heavy snap swivel dragging nose down -->
                ${strand("M26 160 H102", TEAL, 4.2)}
                <rect x="102" y="152" width="38" height="16" rx="7" fill="#bacfc2" stroke="${METAL}" stroke-width="2.2"/>
                <path d="M144 166 Q188 156 232 184 Q182 194 144 166 Z" fill="#f3c37d" stroke="${INK}" stroke-width="2.2"/>
                ${label(346, 174, "大号转环别针压头、改变浮沉", { color: WARN, size: 13 })}
              `),
              "用同一只饵、同一段水对照，观察结果再选连接。"
            ),
            staticView(
              "结型对照",
              "不需要频繁换饵、但极度看重泳姿时选防滑活圈；需要高频率试饵且饵重足够大时，用帕洛玛绑轻量化小别针更省时。",
              () => compareBox(
                "轻硬饵连接取舍",
                "防滑活圈直绑",
                ["不另加别针", "环眼在圈内活动", "查是否套住钩", "换饵时需重绑"],
                "小别针（帕洛玛绑）",
                ["便于换饵", "鼻端增加少量重量", "先绑空别针再挂饵", "确认扣口闭合"]
              ),
              "按“泳姿敏感度”和“换饵频率”决定直绑活圈还是配轻别针。"
            )
          ],
          question: "溪流作钓 2.5 g 悬浮小米诺，加上现有的转环别针后发现饵一停就快速沉底、摆幅变僵。哪种改进最直接？",
          answers: [
            answer("拆掉转环别针，直绑固定活圈后在同处复试", "这样只改变连接，能检验额外重量与动作的关系。直接测停顿姿态才能知道是否恢复。", true),
            answer("把转环别针留着，但把结换成双 Uni 结", "双 Uni 是两段线相接的结（见 #1），并不能解决重金属件压沉小饵的问题。"),
            answer("留出很大的活圈就能减轻别针重量", "改变圈径不能移除配重，开口过大还可能套钩。")
          ]
        }
      ]
    },

    // --------------------------------------------------------------------------
    // 4. ALBRIGHT SPECIAL (Albright 结)
    // --------------------------------------------------------------------------
    {
      id: "knot-albright",
      volume: 7,
      name: "Albright 结",
      title: "细 PE 主线接粗碳线前导，粗细悬殊时为什么用 Albright 结？",
      lead: "Albright 是连接两根线的做法。直径明显不同时，把较粗线折成 U，较细线包绕双股和自己的长端；收紧前看两条细线端是否留在 U 圈同一面。",
      cards: [],
      sources: SOURCES.albright,
      related: [
        { name: "线径相近对照：双 Uni 结动画", href: "#1" },
        { name: "对照前导保持单股的 FG", href: "#academy/knot-fg" },
        { name: "复习：按连接对象选结", href: "#academy/knot-by-ends" }
      ],
      steps: [
        {
          name: "穿绕与材料",
          title: "粗线折 U，细线绕三股，再从 U 圈返回",
          body: "将较粗前导折成 U。细线从一面穿过，沿双股折回；用短尾同时绕住粗线双股和细线长端，逐圈朝 U 顶排。本例选十圈。穿回后两条细线端留在 U 圈同一面。",
          views: [
            animatedView(
              "分步动画",
              "想象 U 圈是一扇门，细线先通过，再从原门返回。收紧前把细线长端和短尾并到一起，检查它们是否留在门的同一面。",
              "第 2 帧认清长端留在哪一面，第 4 帧核对短尾也回到这一面。",
              albrightFrames
            ),
            staticView(
              "材料与限制",
              "双 Uni 的两根线各形成一个结体，Albright 的粗线只折一次。两者能否通过手上导环，用实际结体在无负荷下慢慢试。",
              () => materialMatrix(
                "Albright 结 · 适用材料与限制",
                [
                  { status: "ok", badge: "示例", line: "细 PE 接粗前导", note: "短尾包住三股" },
                  { status: "ok", badge: "可用", line: "不同直径单丝", note: "粗线折圈，细线来绕" },
                  { status: "warn", badge: "复查", line: "过小导环", note: "慢慢带过，观察有无碰挂" }
                ],
                "线径相近时也可用双 Uni 结（见双 Uni 结练习）"
              ),
              "不同直径的两根线可试 Albright，前导双股折回处也要检查。"
            )
          ],
          question: "准备用 0.8 号细 PE 主线接 16 lb 粗碳线前导，打 Albright 结时应该把哪根线折成 U 形圈？",
          answers: [
            answer("把更粗的前导折成 U 圈，用细 PE 缠绕", "本例按实际粗细选折圈的一根，缠绕时包住两股前导和 PE 自己的长端。", true),
            answer("把细 PE 折成 U 圈，用粗前导缠绕", "这与本课异径示范的折圈和绕线角色相反。"),
            answer("两根线随便哪根折都一样", "图示的区别在于较粗线保持 U 形，较细线完成绕圈。照示范核对两者位置。")
          ]
        },
        {
          name: "捏点与失败检查",
          title: "圈数对了，两端却分居 U 圈两侧，怎么办？",
          body: "收紧前拿起细线长端和短尾，检查它们是否从 U 圈同一面伸出。若分居两面，趁松退回短尾，纠正方向。随后润湿、理圈、逐步坐紧并试拉。",
          views: [
            animatedView(
              "收紧步骤",
              "线圈一边向 U 顶靠拢一边保持排列，别推过弯头。交替带紧细线的两端，再牵两条长端复查。",
              "1 核对同侧 → 2 润湿推向 U 顶 → 3 稳步拉锁双主干。",
              albrightCinchFrames
            ),
            staticView(
              "失败检查",
              "观察分别从两个方向伸出的粗前导长端与细线长端。捏稳结体复查细线两端所在的面，再看试拉后线圈、短尾是否继续滑动。",
              albrightFailSvg,
              "右图的短尾与长端分居 U 圈两面；收紧前先退回重穿。"
            )
          ],
          question: "起初从 U 圈下面穿向上面。绕后，短尾停在上面，没有回到下方的 PE 长端旁。怎样改？",
          answers: [
            answer("从上面入 U 圈向下穿出，与长端同面", "初次向上，这次向下。最终长端和短尾在同一面，这比记住图上的上下更通用。", true),
            answer("充分润湿并用力拉紧双主干，让外圈把短尾自然压牢", "润湿帮助线圈滑动，无法补上漏掉的回穿。"),
            answer("把粗前导的 U 圈弯头剪开变成单股，再重绕收紧", "剪开 U 圈就彻底失去 Albright 结的锚定结构，两根线会直接分离。")
          ]
        },
        {
          name: "迁移练习",
          title: "同样是接前导，什么时候用双 Uni（#1）、Albright 或 FG？",
          body: "先看结体抛出时是否经过导环，再看实际线径与自己能否逐步核对动作。大风使线头难控制时可以先去避风处。",
          views: [
            staticView(
              "现场情境",
              "图中上方结体起抛时留在竿尖外，下方结体要经过导环。前导长度只是影响因素，还得看实际垂下的线长与所用导环。",
              () => shell("迁移 · 结体的位置", "竿尖外", "经过导环", `
                <!-- Rod tip guide -->
                <line x1="26" y1="98" x2="178" y2="98" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <circle cx="178" cy="108" r="8" fill="none" stroke="${METAL}" stroke-width="3"/>
                ${strand("M178 116 H274", TEAL, 4.2)}
                ${strand("M274 116 H424", OCHRE, 6)}
                <rect x="260" y="109" width="28" height="14" rx="5" fill="${TEAL}" stroke="${INK}" stroke-width="1.6"/>
                ${label(274, 92, "结在竿尖外，本次不经过顶环", { color: TEAL, size: 13 })}

                <line x1="20" y1="142" x2="440" y2="142" stroke="#d5ccb4" stroke-width="1.5" stroke-dasharray="5 4"/>

                <line x1="26" y1="176" x2="290" y2="176" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
                <circle cx="290" cy="186" r="8" fill="none" stroke="${METAL}" stroke-width="3"/>
                ${strand("M120 194 H210", TEAL, 4.2)}
                ${strand("M210 194 H424", OCHRE, 6)}
                <rect x="196" y="189" width="28" height="10" rx="4" fill="#074f4c"/>
                ${label(248, 222, "结在竿尖内，需实测过环", { color: OCHRE, size: 13 })}
              `),
              "以实际起抛位置判断是否过环，再检查绕线、剪口和滑移。"
            ),
            staticView(
              "结型对照",
              "三种接线结各有操作条件。风中能否绑稳取决于手上这套线与熟练程度，可在避风处用最熟悉且能验收的做法。",
              () => compareBox(
                "接线结三选一",
                "Albright / 双 Uni（#1）",
                ["双 Uni：两边分别成结", "Albright：粗线折 U", "细线包住三股", "查两端是否同面"],
                "FG 结（下一课）",
                ["PE 编织线接单丝", "前导保持单股", "试实际导环间隙", "坐实再剪前导尾"]
              ),
              "按两线粗细落差、是否过小导环和现场风力选择接线结。"
            )
          ],
          question: "在避风处给细 PE 接粗单丝，结留在顶环外。你练熟了 Albright，以下哪个做法能完成这两线的连接？",
          answers: [
            answer("粗前导折 U，用 Albright 接线并验结", "这是两线对接的方法，符合题设的材料与熟练程度。结体留在环外不能替代验结。", true),
            answer("用帕洛玛结把细 PE 与粗前导对折穿套拉紧对接", "帕洛玛结是单线接闭合环眼的结，不是两段线的对接结。"),
            answer("将两根线端并排打两个串联单结，剪短余线直接出钓", "这个做法没有按示范形成两线连接，也跳过了验结。")
          ]
        }
      ]
    },

    // --------------------------------------------------------------------------
    // 5. FG KNOT (FG 结)
    // --------------------------------------------------------------------------
    {
      id: "knot-fg",
      volume: 7,
      name: "FG 结",
      title: "FG 结何时才能剪前导短尾？",
      lead: "FG 用编织线包住较粗的单丝前导。粗前导保持单股，能减少一道折弯。先在无钩线组练习，特别留意哪两根线拉紧、哪一根最后才剪。",
      cards: [],
      sources: SOURCES.fg,
      related: [
        { name: "对照粗线折 U 的 Albright", href: "#academy/knot-albright" },
        { name: "线径相近参照：双 Uni 结动画", href: "#1" },
        { name: "了解前导磨损检查", href: "#academy/line-label-wear" }
      ],
      steps: [
        {
          name: "编织与材料",
          title: "交替编织、半扣固住、拉两条长端，最后才剪",
          body: "横向张紧 PE，前导绕向一侧后回中间，再换另一侧。这里采用 Salt Strong 的二十下示例，每侧一下计一次。捏住编织处，用 PE 短尾绕 PE 长端和前导短尾打两个半扣。用两只拉结器稳拉两条长端，确认坐紧后不再滑，才剪前导短尾。只绕 PE 长端再打两个半扣，修 PE 短尾。",
          views: [
            animatedView(
              "分步动画",
              "编织段负责夹持前导，靠近它的两个半扣先把绕线固定住。若在坐紧前把前导尾剪掉，线圈一移动就可能滑过切口。",
              "暂停在第 4 帧，指出还不能剪的是哪根线。第 5 帧才修前导短尾。",
              fgFrames
            ),
            staticView(
              "材料与限制",
              "图中由柔软编织线在单丝外形成交替包绕。两根单丝相接是另一种材料组合，可以改练适合线径的双 Uni 或 Albright。",
              () => materialMatrix(
                "FG 结 · 适用材料与限制",
                [
                  { status: "ok", badge: "示例", line: "PE 接较粗单丝", note: "保持编织张力" },
                  { status: "no", badge: "换结", line: "两根单丝", note: "可练双 Uni 或 Albright" },
                  { status: "warn", badge: "操作", line: "环境不稳", note: "先到能稳拿线头的位置" }
                ],
                "先固定编织，坐实并复查，再剪尾"
              ),
              "仅用于 PE 编织主线接碳线/尼龙前导；单丝互接请用双 Uni（#1）或 Albright。"
            )
          ],
          question: "朋友拿了两段光滑的碳线单丝，想学网上的 FG 结把它们接起来过导环。为什么不该这样做？",
          answers: [
            answer("本示范需要编织线在单丝上收拢；两根单丝另选对接结", "不同材料不能直接套用这套穿绕与收紧步骤，可按线径选择双 Uni 或 Albright。", true),
            answer("因为 FG 只能用在一百磅以上的线", "所引示范没有这个通用门槛。先核对材料、实际直径与绑结说明。"),
            answer("可以这样绑，只要多打 20 个收尾半扣就行", "收尾半扣只负责防散和顺滑锥度，不能替代核心编织段的咬合拉力。")
          ]
        },
        {
          name: "捏点与失败检查",
          title: "收紧时线圈动了一下，何时应该重绑？",
          body: "第一次加载时线圈可稍稍移动、聚拢，这时要保留前导短尾。坐紧后用拉结器再次平稳加载；若整段仍往外滑或线材已有伤痕，重绑。颜色受线色与光照影响，不能作独立验收标准。",
          views: [
            animatedView(
              "收紧步骤",
              "两个半扣先防散，实际坐紧要牵两条长端。用拉结器分散握持，缓慢加力，避免裸手缠线、猛拽和把绷紧的线指向脸。",
              "固住双股，拉两条长端，复查不再滑，才修尾收束。",
              fgCinchFrames
            ),
            staticView(
              "失败检查",
              "在坐紧后观察编织是否紧排、复查时是否仍滑动，再检查剪口和长端是否受伤。这个现场检查不能测出断裂强度。",
              fgFailSvg,
              "两图比较的是线圈是否紧排并持续滑动，深浅颜色只是画面标记。"
            )
          ],
          question: "已用两只拉结器逐步坐紧，尚未剪前导尾。放松后再次缓慢加载，整段编织仍持续向切口方向滑。如何处理？",
          answers: [
            answer("停下，剪去可疑段，用完好线段重绑", "初次坐紧时线圈可聚拢，但坐紧后仍持续移动不能通过这次检查。不要先剪前导尾再试。", true),
            answer("再叠几个半扣，忽略持续滑移", "半扣负责收束编织末端，不能代替编织段与前导之间的夹持。"),
            answer("将细 PE 缠在裸食指上再猛拉", "细线受力集中，可割伤皮肤。用拉结器平稳加载。")
          ]
        },
        {
          name: "迁移练习",
          title: "出钓前在家绑好长前导，水边补绑该怎样配合使用？",
          body: "在家能稳住 PE 张力时，先在无钩线组上练 FG，复查后把结体慢慢带过实际导环。到水边需要补绑时，先找能稳住线头的位置，再用与线材匹配且熟悉的连接。",
          views: [
            staticView(
              "现场情境",
              "图把主线接前导、前导接饵分开。两处的检查也不同：一处检查编织段和过环，另一处检查饵眼与固定圈。",
              () => shell("迁移 · 主线到饵眼", "主线接前导", "前导接饵", `
                <!-- Mainline -> FG -> Leader -> Loop/Palomar -> Lure -->
                ${strand("M22 128 H148", TEAL, 4.4)}
                ${strand("M148 128 H314", OCHRE, 6)}
                <!-- FG sleeve -->
                <rect x="132" y="122" width="38" height="12" rx="5" fill="#074f4c"/>
                <!-- Non-slip loop to lure eye -->
                ${strand("M314 125 C330 116 348 118 356 128 C348 138 330 140 314 131", OCHRE, 4.5)}
                <path d="M358 128 Q392 112 436 128 Q392 146 358 128 Z" fill="#a9dcc6" stroke="${INK}" stroke-width="2.4"/>
                <circle cx="372" cy="126" r="2.6" fill="${INK}"/>
                ${label(76, 104, "PE 主线", { color: TEAL, size: 13 })}
                ${label(151, 162, "FG 结（过导环）", { color: "#074f4c", size: 13 })}
                ${label(238, 104, "碳线前导", { color: OCHRE, size: 13 })}
                ${label(334, 162, "前导端示例 · 活圈", { color: OCHRE, size: 13 })}
                ${label(230, 206, "前导头尾分工清晰：前段重过环，末端重泳姿或换饵", { color: INK, size: 13 })}
              `),
              "一条完整钓线通常由“接线结 + 末端接环结”组成，各自匹配材料与任务。"
            ),
            staticView(
              "结型对照",
              "先辨认连接对象，再确认实际线材和环眼。对付明确的连接任务，比背结的强弱排名更有用。",
              () => compareBox(
                "卷七线结工具箱速查",
                "线接环眼（末端）",
                ["帕洛玛：双股过眼", "改良克林奇：单丝穿眼", "防滑活圈：保留固定圈", "多钩饵可先绑空别针"],
                "线接线（接前导）",
                ["双 Uni：两边各成一结", "Albright：粗线折 U", "FG：PE 编织包住前导", "每次坐实都要验结"]
              ),
              "记住“先看两端，再看线材，再看是否过导环”，就能快速选对结。"
            )
          ],
          question: "你要配一套 0.6 号细 PE + 1.5 米 6 lb 碳线长前导的微物纺车装备，前导结每次抛投都会高速进出极小的竿尖导环，末端直绑 2.5 g 悬浮小米诺。下面哪套组合最匹配？",
          answers: [
            answer("主线接前导用 FG；前导直绑小米诺用防滑活圈", "两处连接目的都匹配。用实际线组确认结能坐实、通过导环，并观察米诺姿态。", true),
            answer("主线接前导用帕洛玛结；前导接小米诺用 Albright 结", "接法装反了：帕洛玛是接环结，Albright 是两线对接结。"),
            answer("把两段碳线按 FG 的 PE 做法编织，末端 PE 照普通改良克林奇做", "两步都偏离本课采用的材料搭配，不能根据这些示范推定可靠。")
          ]
        }
      ]
    }
  );
})();
