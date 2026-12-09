// Alongwater Explorable Physics Micro-Labs
// Offline-first HTML5 Canvas physics labs for cast/retrieve, rod/baitcaster, rigs, contact detection, and tackle balance.
globalThis.alongwaterLabs = (() => {
  const LAB_LIST = [
    { id: "cast", tag: "实验 01 · 控层与路线", name: "水下抛投控层沙盘", desc: "点水面抛投，按住收线、短抽或停顿，同步观察俯视路线、水下泳层、风肚松线与鱼的跟随反应。" },
    { id: "rod-reel", tag: "实验 02 · 竿轮物理", name: "鱼竿调性与水滴轮刹车", desc: "给不同硬度/调性鱼竿挂重测弯曲，并在逆风中亲手用刹车与拇指控杯，体会为何会炸线。" },
    { id: "rigs", tag: "实验 03 · 钓组解剖", name: "钓组水下试水槽", desc: "对比德州滑动/固定铅、卡罗、倒钓、自由钓组与 Ned 蘑菇头，实时观察铅饵分离与防挂代价。" },
    { id: "contact", tag: "实验 04 · 辨口实战", name: "扬竿还是等一拍？", desc: "先遮住水下画面，只看竿尖、鱼线入水点与水面变化做判断，再掀开帘子核对水下真相。" },
    { id: "tackle", tag: "实验 05 · 装备配平", name: "装备配平与线号工作台", desc: "按目标鱼种一键配平竿、轮、PE号/mm/lb、前导与拟饵，实时校验饵重、单圈收线与过环结。" },
    { id: "vision", tag: "实验 06 · AI 活教材", name: "拍装备、拍线结、读实景", desc: "导入或拍摄你的鱼竿铭文、线结近照或实景岸线，建立个人装备档案并获得苏格拉底式复核。" }
  ];

  const AUDIO = (() => {
    let ctx = null;
    function ping(freq = 440, dur = 0.08, type = "sine", vol = 0.05) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!ctx) ctx = new AC();
        if (ctx.state === "suspended") ctx.resume();
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type; o.frequency.value = freq;
        g.gain.setValueAtTime(vol, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.0008, ctx.currentTime + dur);
        o.connect(g); g.connect(ctx.destination);
        o.start(); o.stop(ctx.currentTime + dur);
      } catch {}
    }
    return { ping };
  })();

  function navMarkup(activeId) {
    return `<div class="labs-shell"><a class="resume" href="#outline">← 教材首页</a>
      <nav class="labs-nav" aria-label="交互实验室切换">
        <a href="#labs" ${!activeId ? 'aria-current="page"' : ""}>全部实验室</a>
        ${LAB_LIST.map(l => `<a href="#labs/${l.id}" ${activeId === l.id ? 'aria-current="page"' : ""}>${l.name}</a>`).join("")}
      </nav><div class="lab-body"></div></div>`;
  }

  function renderHub(host) {
    host.innerHTML = `<div class="labs-shell">
      <a class="resume" href="#outline">← 教材首页</a>
      <div class="academy-title"><h1>沿水交互物理实验室</h1><p>把水下看不见的浮沉、风肚、线杯惯性、钓组分离与咬口信号变成可亲手操控的实时实验。</p></div>
      <div class="labs-grid">
        ${LAB_LIST.map(l => `<a class="lab-card${l.id === "vision" ? " ai-card" : ""}" href="#labs/${l.id}">
          <span class="lab-tag">${l.tag}</span>
          <strong>${l.name}</strong>
          <span>${l.desc}</span>
        </a>`).join("")}
        <a class="lab-card" href="#1"><span class="lab-tag">经典动画 · 卷 07</span><strong>双 Uni 前导结逐帧工坊</strong><span>支持半速、进度条拖拽与左右手镜像翻转。</span></a>
        <a class="lab-card" href="#academy/knot-fg"><span class="lab-tag">线结实验室 · 卷 07</span><strong>FG / 帕洛玛 / 活圈分步室</strong><span>真穿压层次、捏点标注、失败对照与镜像模式。</span></a>
      </div>
    </div>`;
    return () => {};
  }

  // =========================================================================
  // LAB 1: INTERACTIVE UNDERWATER CAST & RETRIEVE SANDBOX
  // =========================================================================
  function renderCastLab(container) {
    const LURES = [
      { id: "f-minnow", name: "浮水米诺 (5g)", sinkRate: -0.34, maxDepth: 1.05, diveGain: 0.72, snagRisk: 0.45, wobble: 1.0, dart: 1.4, note: "收线时靠舌板压入约 1 m；停收后浮力带动上浮，适合浅草上方抽停。" },
      { id: "s-minnow", name: "悬停米诺 (6g)", sinkRate: 0.02, maxDepth: 1.35, diveGain: 0.78, snagRisk: 0.5, wobble: 0.9, dart: 1.8, note: "停收后近似悬停在原水层，短抽后停 2–3 秒容易触发跟随鱼攻击。" },
      { id: "crank", name: "浮水摇滚 Crank (9g)", sinkRate: -0.52, maxDepth: 2.35, diveGain: 1.25, snagRisk: 0.25, wobble: 1.8, dart: 0.5, note: "长舌板快速压深，撞石后立刻停收会上浮绕障；注意观察它碰石回弹。" },
      { id: "vib", name: "沉水 VIB (11g)", sinkRate: 0.78, maxDepth: 3.4, diveGain: -0.35, snagRisk: 0.9, wobble: 2.4, dart: 1.1, note: "无舌板高频振动，停收立刻下沉；在明水斜坡好用，但在石堆停顿极易挂底。" },
      { id: "senko", name: "无铅含盐软虫 (9g)", sinkRate: 0.26, maxDepth: 3.4, diveGain: -0.22, snagRisk: 0.2, wobble: 0.5, dart: 0.8, note: "松线时水平颤沉，侧风强时容易吹出大风肚导致感底不清。" },
      { id: "jighead", name: "铅头钩桨尾 (8g)", sinkRate: 0.62, maxDepth: 3.4, diveGain: -0.38, snagRisk: 0.55, wobble: 1.2, dart: 1.3, note: "前重心清晰探底，适合「挑跳—落底—短停」搜索坎底与石堆外缘。" }
    ];
    const LINES = {
      pe: { name: "PE 编织线", drag: 1.25, stretch: 0.08, note: "低延展高传导，但较轻且迎风易出风肚。" },
      fluoro: { name: "碳线", drag: 0.72, stretch: 0.22, note: "比重高于水、切风切水稳，适合贴底感底。" },
      mono: { name: "尼龙线", drag: 0.95, stretch: 0.4, note: "轻浮且有延展缓冲，适合水面与浅层硬饵。" }
    };

    container.innerHTML = `<section class="lab-panel">
      <h1>水下抛投控层沙盘</h1>
      <p class="lab-lead">点击上方俯视水面任意位置抛投，再按住「收线」、轻点「短抽 / 挑跳」或松手「停顿」，同时对照俯视路线与水下深度剖面。</p>
      <div class="lab-pill-row" role="group" aria-label="选择拟饵">
        ${LURES.map((l, i) => `<button type="button" data-lure="${l.id}" aria-pressed="${i === 0}">${l.name}</button>`).join("")}
      </div>
      <div class="lab-stage-wrap">
        <canvas class="lab-canvas" width="960" height="470" aria-label="俯视路线与水下侧视实时物理沙盘"></canvas>
        <div class="lab-controls">
          <button type="button" class="lab-primary lab-hold-btn" data-act="reel">按住收线（Space）</button>
          <button type="button" data-act="twitch">短抽一下（J）</button>
          <button type="button" data-act="hop">挑竿跳底（H）</button>
          <button type="button" data-cast="grass">抛向草缘</button>
          <button type="button" data-cast="rock">抛向石坡</button>
          <button type="button" data-cast="open">抛向明水</button>
          <button type="button" data-act="sound" aria-pressed="false">音效：关</button>
        </div>
        <div class="lab-sliders">
          <label class="lab-slider-item"><span>侧风强度<b data-val="wind">轻风 6 km/h</b></span><input type="range" data-k="wind" min="0" max="24" value="6"></label>
          <label class="lab-slider-item"><span>收线速度<b data-val="speed">中速 1.0x</b></span><input type="range" data-k="speed" min="4" max="20" value="10"></label>
          <label class="lab-slider-item"><span>线材选择</span>
            <select data-k="line"><option value="pe">PE 编织线（高敏感 · 易受风）</option><option value="fluoro">碳线（沉水切风 · 感底清）</option><option value="mono">尼龙线（微浮缓冲）</option></select>
          </label>
        </div>
      </div>
      <div class="lab-telemetry">
        <div class="lab-stat"><small>离岸距离</small><strong data-stat="dist">—</strong></div>
        <div class="lab-stat"><small>当前水深 / 水底</small><strong data-stat="depth">—</strong></div>
        <div class="lab-stat"><small>线弧风肚</small><strong data-stat="slack">—</strong></div>
        <div class="lab-stat"><small>状态与鱼情</small><strong data-stat="state">点击水面或按钮开始</strong></div>
      </div>
      <div class="lab-readout" role="status" data-note></div>
      <div class="lab-related-links">
        <a href="#academy/lure-crank-vib">延伸阅读：摇滚 Crank 与振动 VIB →</a>
        <a href="#academy/cast-retrieve">延伸阅读：控饵节奏与泳层 →</a>
        <a href="#academy/field-no-bites">延伸阅读：十竿没口如何对照 →</a>
      </div>
    </section>`;

    const canvas = container.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const noteEl = container.querySelector("[data-note]");
    let lure = LURES[0];
    let lineType = "pe";
    let wind = 6;
    let reelSpeed = 1.0;
    let soundOn = false;
    let reeling = false;
    let raf = 0;
    let lastTs = performance.now();

    // State in normalized water coords: x in [0..35] meters from bank, y in [0..1] across top-down bank width, z in [0..3.6] meters depth
    const sim = {
      phase: "ready", // ready | flying | water | snagged | landed
      castT: 0,
      targetX: 24,
      targetY: 0.62,
      x: 24,
      y: 0.62,
      z: 0.15,
      vz: 0,
      vx: 0,
      slack: 0.12,
      twitchTimer: 0,
      snagCooldown: 0,
      trail: [],
      history: [],
      fish: [
        { x: 22.5, y: 0.78, z: 1.25, homeX: 22.5, homeY: 0.78, homeZ: 1.25, mood: "patrol", label: "草缘伏击鱼", interest: 0 },
        { x: 16.5, y: 0.34, z: 2.45, homeX: 16.5, homeY: 0.34, homeZ: 2.45, mood: "patrol", label: "石坡近底鱼", interest: 0 }
      ],
      eventMsg: "选好拟饵，点水面或「抛向草缘 / 石坡 / 明水」抛第一竿。"
    };

    function bedDepth(distM, laneY) {
      // Shore drops smoothly, steeper drop-off around 13–18m, rock mound near (16m, y<0.45), shallower weed flat near (y>0.68)
      let base = 0.35 + Math.min(2.85, Math.pow(distM / 22, 1.35) * 2.55);
      if (laneY > 0.66) base = Math.max(0.55, base - 0.55);
      const rockDist = Math.hypot(distM - 16.5, (laneY - 0.32) * 18);
      if (rockDist < 3.6) base -= (1 - rockDist / 3.6) * 0.65;
      return Math.max(0.35, Math.min(3.5, base));
    }

    function hasGrass(distM, laneY) {
      return distM > 14 && distM < 28 && laneY > 0.68;
    }

    function nearRock(distM, laneY) {
      return Math.hypot(distM - 16.5, (laneY - 0.32) * 18) < 3.3;
    }

    function castTo(distM, laneY) {
      sim.targetX = Math.max(6, Math.min(33, distM));
      sim.targetY = Math.max(0.12, Math.min(0.88, laneY));
      sim.phase = "flying";
      sim.castT = 0;
      sim.x = 1.5;
      sim.y = 0.52;
      sim.z = 0;
      sim.vx = 0;
      sim.vz = 0;
      sim.slack = 0.08 + wind * 0.02;
      sim.trail = [];
      sim.eventMsg = `抛向离岸 ${sim.targetX.toFixed(0)} m（${sim.targetY > 0.65 ? "草带外缘" : sim.targetY < 0.42 ? "石坡区" : "中央明水"}）…`;
      if (soundOn) AUDIO.ping(320, 0.09, "triangle", 0.04);
      updateNote();
    }

    function updateNote(cls = "") {
      noteEl.className = "lab-readout" + (cls ? " " + cls : "");
      noteEl.textContent = `${lure.name}：${lure.note} ｜ 当前：${sim.eventMsg}`;
    }

    function stepPhysics(dt) {
      const lineCfg = LINES[lineType];
      if (sim.phase === "flying") {
        sim.castT += dt * 1.45;
        if (sim.castT >= 1) {
          sim.phase = "water";
          sim.x = sim.targetX;
          sim.y = sim.targetY;
          sim.z = 0.08;
          sim.trail.push({ x: sim.x, z: sim.z });
          sim.eventMsg = "已落水！可先松手观察它自然浮沉，再按住「收线」或「短抽 / 挑跳」。";
          if (soundOn) AUDIO.ping(190, 0.14, "sine", 0.07);
          updateNote();
        } else {
          sim.x = 1.5 + (sim.targetX - 1.5) * sim.castT;
          sim.y = 0.52 + (sim.targetY - 0.52) * sim.castT;
        }
        return;
      }

      if (sim.phase !== "water") return;

      const bed = bedDepth(sim.x, sim.y);
      const speedVal = reeling ? 2.4 * reelSpeed : 0;
      if (sim.twitchTimer > 0) sim.twitchTimer = Math.max(0, sim.twitchTimer - dt);
      if (sim.snagCooldown > 0) sim.snagCooldown = Math.max(0, sim.snagCooldown - dt);

      // Wind bow / slack dynamics
      const windPush = (wind / 24) * 0.65 * lineCfg.drag;
      if (reeling || sim.twitchTimer > 0) {
        sim.slack = Math.max(0.02, sim.slack - dt * (1.25 * reelSpeed));
      } else {
        sim.slack = Math.min(1.0, sim.slack + dt * (0.28 + windPush * 0.55));
      }

      // Effective pull lags when slack is large
      const tautFactor = Math.max(0, 1 - sim.slack * 0.85);
      const pull = (speedVal + (sim.twitchTimer > 0 ? 2.6 : 0)) * tautFactor;

      if (pull > 0.08) {
        sim.x = Math.max(1.2, sim.x - pull * dt);
        sim.y += (0.52 - sim.y) * Math.min(1, dt * 0.25 * (pull / Math.max(4, sim.x)));
        // Diving or rising under retrieve
        if (lure.diveGain > 0) {
          const targetZ = Math.min(bed - 0.08, lure.maxDepth * Math.min(1.15, reelSpeed * 0.92));
          sim.z += (targetZ - sim.z) * Math.min(1, dt * lure.diveGain * 1.4);
        } else {
          // Sinking/lipless/softbait rises slightly with fast pull
          sim.z = Math.max(0.12, sim.z + (lure.sinkRate * 0.35 + lure.diveGain * pull * 0.28) * dt);
        }
        if (soundOn && lure.id === "vib" && Math.random() < dt * 8) AUDIO.ping(145, 0.03, "square", 0.015);
      } else {
        // Paused: buoyancy / sink takes over
        sim.z += lure.sinkRate * dt;
      }

      // Vertical bounds & obstacle checks
      sim.z = Math.max(0.05, Math.min(bed - 0.04, sim.z));

      // Rock deflection vs snag
      if (nearRock(sim.x, sim.y) && sim.z > bed - 0.22 && sim.snagCooldown === 0) {
        if (lure.id === "crank" && pull > 0.1) {
          sim.z = Math.max(0.2, sim.z - 0.28);
          sim.snagCooldown = 1.0;
          sim.eventMsg = "舌板撞石弹偏！现在松手停收，浮水 Crank 会借浮力上浮绕过石缝。";
          if (soundOn) AUDIO.ping(280, 0.06, "triangle", 0.05);
          updateNote("is-ok");
        } else if (lure.id === "vib" && !reeling) {
          sim.phase = "snagged";
          sim.eventMsg = "挂底了！无舌板沉水 VIB 在石堆停顿容易让腹钩卡进石缝。换浮水 Crank 或提早起收试试！";
          if (soundOn) AUDIO.ping(110, 0.2, "sawtooth", 0.06);
          updateNote("is-warn");
          return;
        } else if (pull > 0.1) {
          sim.snagCooldown = 1.2;
          sim.eventMsg = "感到清晰的碰石触底！注意保持张力区分碰底与咬口。";
          updateNote();
        }
      }

      // Weed check
      if (hasGrass(sim.x, sim.y) && sim.z > bed - 0.52 && sim.snagCooldown === 0) {
        if (lure.snagRisk > 0.48 && pull > 0.1) {
          sim.snagCooldown = 1.4;
          sim.eventMsg = "饵尖挂到水草阻力发沉！浮水饵可缩短回收停顿，或改走草外缘 / 换防挂软虫。";
          updateNote("is-warn");
        }
      }

      // Trail recording
      const lastPt = sim.trail[sim.trail.length - 1];
      if (!lastPt || Math.hypot(sim.x - lastPt.x, (sim.z - lastPt.z) * 5) > 0.35) {
        sim.trail.push({ x: sim.x, z: sim.z });
        if (sim.trail.length > 140) sim.trail.shift();
      }

      // Fish behavior simulation (grounded in encounter radius + depth match + pause/change trigger)
      for (const f of sim.fish) {
        const dHoriz = Math.hypot(sim.x - f.x, (sim.y - f.y) * 16);
        const dVert = Math.abs(sim.z - f.z);
        if (dHoriz < 4.8 && dVert < 0.85 && sim.x > 4) {
          f.interest = Math.min(1, f.interest + dt * (reeling ? 0.55 : 0.32) + (sim.twitchTimer > 0 ? 0.25 : 0));
          f.mood = f.interest > 0.78 ? "strike" : "follow";
          f.x += (sim.x + 0.8 - f.x) * Math.min(1, dt * 1.9);
          f.y += (sim.y - f.y) * Math.min(1, dt * 1.9);
          f.z += (sim.z - f.z) * Math.min(1, dt * 1.7);
          if (f.mood === "follow" && f.interest > 0.35 && f.interest < 0.75) {
            sim.eventMsg = `${f.label}注意到了你的饵并正在跟随！试着「短抽」或停顿一拍改变节奏。`;
            updateNote("is-ok");
          }
          if (f.mood === "strike") {
            sim.eventMsg = `中鱼信号！${f.label}在离岸 ${sim.x.toFixed(1)} m、深 ${sim.z.toFixed(1)} m 处攻击了拟饵！记录下这条路线与水层。`;
            if (soundOn) AUDIO.ping(660, 0.16, "triangle", 0.08);
            f.interest = 0.25;
            f.mood = "patrol";
            updateNote("is-ok");
          }
        } else {
          f.interest = Math.max(0, f.interest - dt * 0.25);
          f.mood = "patrol";
          f.x += (f.homeX - f.x) * dt * 0.6;
          f.y += (f.homeY - f.y) * dt * 0.6;
          f.z += (f.homeZ - f.z) * dt * 0.6;
        }
      }

      if (sim.x <= 1.6) {
        sim.phase = "landed";
        sim.history.push({ tx: sim.targetX, ty: sim.targetY });
        if (sim.history.length > 8) sim.history.shift();
        sim.eventMsg = `已收回岸边（本轮共搜索 ${sim.history.length} 竿）。点水面换一个未搜过的区域或水层对比！`;
        updateNote();
      }
    }

    function draw() {
      const W = 960, H = 470, splitY = 225;
      ctx.clearRect(0, 0, W, H);

      // --- TOP PANEL: OVERHEAD BANK VIEW ---
      ctx.fillStyle = "#c4e4d9";
      ctx.fillRect(0, 0, W, splitY);
      // Left bank
      ctx.fillStyle = "#e8d7a6";
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(105, 0); ctx.quadraticCurveTo(132, 110, 96, splitY); ctx.lineTo(0, splitY); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#859b75"; ctx.lineWidth = 3; ctx.stroke();

      // Weed bed (bottom-right area: y > 0.68, x 14..28m)
      const mx = m => 110 + (m / 35) * (W - 140);
      const my = y => 18 + y * (splitY - 34);
      ctx.fillStyle = "rgba(104, 162, 115, 0.45)";
      ctx.beginPath();
      ctx.ellipse(mx(21), my(0.81), 165, 32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#3c7c57"; ctx.lineWidth = 2;
      for (let i = 0; i < 11; i++) {
        const rx = mx(15 + i * 1.2), ry = my(0.76 + (i % 3) * 0.05);
        ctx.beginPath(); ctx.moveTo(rx, ry + 7); ctx.quadraticCurveTo(rx - 4, ry - 4, rx + 2, ry - 8); ctx.stroke();
      }
      // Rock pile (top-mid area: x~16.5, y~0.32)
      ctx.fillStyle = "rgba(128, 146, 138, 0.55)";
      ctx.beginPath(); ctx.ellipse(mx(16.5), my(0.32), 54, 24, -0.2, 0, Math.PI * 2); ctx.fill();

      // Labels on top map
      ctx.fillStyle = "#173f44"; ctx.font = "600 15px sans-serif";
      ctx.fillText("俯看 · 点任意水面抛投", 18, 26);
      ctx.fillStyle = "#2b5e41"; ctx.fillText("水草带（浅）", mx(21) - 42, my(0.83));
      ctx.fillStyle = "#415954"; ctx.fillText("水下石堆", mx(16.5) - 30, my(0.32) + 5);
      ctx.fillStyle = "#31686b"; ctx.fillText("中央明水", mx(26) - 30, my(0.45));

      // Previous cast tracks
      const anglerX = 96, anglerY = my(0.52);
      ctx.strokeStyle = "rgba(48, 102, 108, 0.35)"; ctx.lineWidth = 2;
      for (const h of sim.history) {
        ctx.beginPath(); ctx.moveTo(anglerX, anglerY); ctx.lineTo(mx(h.tx), my(h.ty)); ctx.stroke();
      }

      // Fish silhouettes on top map (subtle shadow when patrolling, clearer when following)
      for (const f of sim.fish) {
        ctx.save();
        ctx.translate(mx(f.x), my(f.y));
        ctx.fillStyle = f.mood === "follow" ? "rgba(38, 92, 62, 0.78)" : "rgba(42, 86, 82, 0.24)";
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Current line & lure on overhead view
      if (sim.phase !== "ready") {
        const lx = mx(sim.x), ly = my(sim.y);
        const bowY = (anglerY + ly) / 2 + sim.slack * (22 + wind * 1.4);
        ctx.strokeStyle = sim.phase === "flying" ? "#267c78" : "#184d52";
        ctx.lineWidth = 2.2;
        ctx.setLineDash(sim.phase === "flying" ? [6, 5] : []);
        ctx.beginPath(); ctx.moveTo(anglerX, anglerY); ctx.quadraticCurveTo((anglerX + lx) / 2, bowY, lx, ly); ctx.stroke();
        ctx.setLineDash([]);
        // Lure dot
        ctx.fillStyle = sim.phase === "snagged" ? "#c94322" : "#ff9944";
        ctx.strokeStyle = "#163e42"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // Angler icon
      ctx.fillStyle = "#efab59"; ctx.strokeStyle = "#173f44"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(anglerX, anglerY, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Divider
      ctx.fillStyle = "#b0c6bc"; ctx.fillRect(0, splitY, W, 2);

      // --- BOTTOM PANEL: UNDERWATER CROSS-SECTION ---
      const botTop = splitY + 2, botH = H - botTop;
      const surfaceY = botTop + 44;
      const depthToY = z => surfaceY + (z / 3.7) * (botH - 64);

      // Sky & water
      ctx.fillStyle = "#f9f1dc"; ctx.fillRect(0, botTop, W, surfaceY - botTop);
      const waterGrad = ctx.createLinearGradient(0, surfaceY, 0, H);
      waterGrad.addColorStop(0, "#cde8df"); waterGrad.addColorStop(1, "#9bc6be");
      ctx.fillStyle = waterGrad; ctx.fillRect(0, surfaceY, W, H - surfaceY);

      // Bed contour for current lane Y
      ctx.fillStyle = "#d9c496";
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, surfaceY - 12);
      ctx.lineTo(95, surfaceY - 8);
      for (let m = 0; m <= 35; m += 0.7) {
        ctx.lineTo(mx(m), depthToY(bedDepth(m, sim.y)));
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#8a7b58"; ctx.lineWidth = 2.2; ctx.stroke();

      // Weeds or rocks in side profile along current lane
      if (sim.y > 0.65) {
        ctx.strokeStyle = "#3f7d58"; ctx.lineWidth = 3;
        for (let m = 15; m <= 27; m += 1.4) {
          const bx = mx(m), by = depthToY(bedDepth(m, sim.y));
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx - 6, by - 24, bx + 3, by - 40); ctx.stroke();
        }
      }
      if (sim.y < 0.46) {
        const rx = mx(16.5), ry = depthToY(bedDepth(16.5, sim.y));
        ctx.fillStyle = "#8a9a90"; ctx.strokeStyle = "#485952"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(rx - 32, ry + 14); ctx.lineTo(rx - 14, ry - 12); ctx.lineTo(rx + 18, ry - 9); ctx.lineTo(rx + 36, ry + 14); ctx.closePath(); ctx.fill(); ctx.stroke();
      }

      // Surface wave line
      ctx.strokeStyle = "#3d857d"; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 95; x <= W; x += 12) {
        const wy = surfaceY + Math.sin(x * 0.04 + lastTs * 0.004) * (1.2 + wind * 0.12);
        x === 95 ? ctx.moveTo(x, wy) : ctx.lineTo(x, wy);
      }
      ctx.stroke();

      // Depth guide ticks
      ctx.fillStyle = "#2b5c58"; ctx.font = "600 13px sans-serif";
      for (const dm of [1, 2, 3]) {
        const gy = depthToY(dm);
        ctx.strokeStyle = "rgba(43,92,88,0.18)"; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(110, gy); ctx.lineTo(W - 14, gy); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillText(dm + " m", W - 44, gy - 4);
      }
      ctx.fillStyle = "#173f44"; ctx.font = "600 15px sans-serif";
      ctx.fillText("侧看 · 实时泳层与线弧", 18, botTop + 26);

      // Rod tip on left bank (bends slightly when reeling or twitching)
      const tipX = 114, tipY = surfaceY - 24 + (reeling ? 4 : 0) - (sim.twitchTimer > 0 ? 11 : 0);
      ctx.strokeStyle = "#173f44"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(64, surfaceY - 14); ctx.quadraticCurveTo(92, surfaceY - 22, tipX, tipY); ctx.stroke();

      // Underwater trail
      if (sim.trail.length > 1) {
        ctx.strokeStyle = "#a34918"; ctx.lineWidth = 2.6; ctx.setLineDash([5, 4]);
        ctx.beginPath();
        sim.trail.forEach((pt, idx) => {
          const px = mx(pt.x), py = depthToY(pt.z);
          idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        });
        ctx.stroke(); ctx.setLineDash([]);
      }

      // Fish in side profile if near current lane
      for (const f of sim.fish) {
        if (Math.abs(f.y - sim.y) > 0.25) continue;
        const fx = mx(f.x), fy = depthToY(f.z);
        ctx.save(); ctx.translate(fx, fy);
        ctx.fillStyle = f.mood === "follow" ? "#6d9868" : "rgba(109, 152, 104, 0.52)";
        ctx.strokeStyle = "#1d4239"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(0, 0, 22, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(31, -8); ctx.lineTo(29, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-11, -2, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Lure + underwater line slack curve
      if (sim.phase !== "ready") {
        const lx = mx(sim.x);
        const ly = sim.phase === "flying"
          ? surfaceY - 24 - Math.sin(Math.PI * sim.castT) * 28 + sim.castT * 24
          : depthToY(sim.z);
        ctx.strokeStyle = "#195c5e"; ctx.lineWidth = 2;
        const sag = sim.slack * 46;
        ctx.beginPath(); ctx.moveTo(tipX, tipY); ctx.quadraticCurveTo((tipX + lx) / 2, (tipY + ly) / 2 + sag, lx, ly); ctx.stroke();
        // Lure body
        ctx.save(); ctx.translate(lx, ly);
        const tilt = reeling ? (lure.diveGain > 0 ? -0.25 : 0.12) : (lure.sinkRate > 0 ? 0.18 : -0.15);
        ctx.rotate(tilt);
        ctx.fillStyle = sim.phase === "snagged" ? "#c94322" : "#ff9b42";
        ctx.strokeStyle = "#173f44"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 0, 12, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (reeling && lure.wobble > 1.5) {
          ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(0, 0, 16 + Math.sin(lastTs * 0.03) * 3, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }

      // Telemetry DOM update
      const curBed = bedDepth(sim.x, sim.y);
      container.querySelector('[data-stat="dist"]').textContent = sim.phase === "ready" ? "未抛出" : sim.x.toFixed(1) + " m";
      container.querySelector('[data-stat="depth"]').textContent = sim.phase === "water" || sim.phase === "snagged"
        ? `${sim.z.toFixed(2)} m / 底 ${curBed.toFixed(1)} m` : "—";
      container.querySelector('[data-stat="slack"]').textContent = sim.slack > 0.55 ? "偏松（风肚明显）" : sim.slack > 0.25 ? "适中" : "紧绷直传";
      container.querySelector('[data-stat="state"]').textContent =
        sim.phase === "snagged" ? "已挂底" :
        sim.phase === "flying" ? "飞行中" :
        sim.phase === "water" ? (reeling ? "收线牵引中" : lure.sinkRate < 0 ? "停顿上浮" : lure.sinkRate < 0.08 ? "近似悬停" : "停顿下沉") :
        "待抛投";
    }

    function loop(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      stepPhysics(dt);
      draw();
      raf = requestAnimationFrame(loop);
    }

    // Bind controls
    container.querySelectorAll("[data-lure]").forEach(btn => {
      btn.onclick = () => {
        lure = LURES.find(l => l.id === btn.dataset.lure) || LURES[0];
        container.querySelectorAll("[data-lure]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
        updateNote();
      };
    });
    const reelBtn = container.querySelector('[data-act="reel"]');
    const setReel = v => { reeling = v; reelBtn.setAttribute("aria-pressed", String(v)); };
    reelBtn.onpointerdown = e => { e.preventDefault(); setReel(true); };
    reelBtn.onpointerup = () => setReel(false);
    reelBtn.onpointerleave = () => setReel(false);
    reelBtn.onpointercancel = () => setReel(false);

    container.querySelector('[data-act="twitch"]').onclick = () => {
      if (sim.phase !== "water") return;
      sim.twitchTimer = 0.22;
      sim.z = Math.max(0.1, sim.z - 0.14 * lure.dart);
      sim.eventMsg = "短抽竿尖！拟饵突然加速偏移，松手停顿 1–2 秒观察跟随鱼。";
      if (soundOn) AUDIO.ping(420, 0.05, "triangle", 0.05);
      updateNote();
    };
    container.querySelector('[data-act="hop"]').onclick = () => {
      if (sim.phase !== "water") return;
      sim.twitchTimer = 0.28;
      sim.z = Math.max(0.12, sim.z - 0.65);
      sim.eventMsg = "挑竿离底！松手让饵沿斜线再次落底，留意落底时线弧停顿。";
      if (soundOn) AUDIO.ping(350, 0.07, "sine", 0.05);
      updateNote();
    };
    const soundBtn = container.querySelector('[data-act="sound"]');
    soundBtn.onclick = () => {
      soundOn = !soundOn;
      soundBtn.textContent = soundOn ? "音效：开" : "音效：关";
      soundBtn.setAttribute("aria-pressed", String(soundOn));
      if (soundOn) AUDIO.ping(520, 0.08, "sine", 0.05);
    };
    container.querySelector('[data-cast="grass"]').onclick = () => castTo(25, 0.74);
    container.querySelector('[data-cast="rock"]').onclick = () => castTo(21, 0.32);
    container.querySelector('[data-cast="open"]').onclick = () => castTo(28, 0.50);

    canvas.onclick = e => {
      const rect = canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * 960;
      const cy = ((e.clientY - rect.top) / rect.height) * 470;
      if (cy <= 225 && cx > 110) {
        castTo(((cx - 110) / (960 - 140)) * 35, (cy - 18) / (225 - 34));
      }
    };

    container.querySelector('[data-k="wind"]').oninput = e => {
      wind = Number(e.target.value);
      container.querySelector('[data-val="wind"]').textContent = wind === 0 ? "无风 0 km/h" : `${wind < 10 ? "轻风" : wind < 18 ? "中风" : "强侧风"} ${wind} km/h`;
    };
    container.querySelector('[data-k="speed"]').oninput = e => {
      reelSpeed = Number(e.target.value) / 10;
      container.querySelector('[data-val="speed"]').textContent = `${reelSpeed < 0.8 ? "慢收" : reelSpeed > 1.3 ? "快收" : "中速"} ${reelSpeed.toFixed(1)}x`;
    };
    container.querySelector('[data-k="line"]').onchange = e => {
      lineType = e.target.value;
      sim.eventMsg = `已换 ${LINES[lineType].name}：${LINES[lineType].note}`;
      updateNote();
    };

    const onKeyDown = e => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (e.code === "Space") { e.preventDefault(); setReel(true); }
      if (e.key.toLowerCase() === "j") container.querySelector('[data-act="twitch"]').click();
      if (e.key.toLowerCase() === "h") container.querySelector('[data-act="hop"]').click();
    };
    const onKeyUp = e => { if (e.code === "Space") setReel(false); };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    castTo(25, 0.74);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }

  // =========================================================================
  // LAB 2: ROD POWER/ACTION BEAM BENCH & BAITCASTER BACKLASH SIMULATOR
  // =========================================================================
  function renderRodReelLab(container) {
    const POWERS = {
      UL: { name: "UL 超轻", min: 1, max: 7, stiff: 0.42 },
      L:  { name: "L 轻型", min: 2, max: 10, stiff: 0.62 },
      ML: { name: "ML 中轻", min: 4, max: 14, stiff: 0.85 },
      M:  { name: "M 中等", min: 7, max: 21, stiff: 1.15 },
      MH: { name: "MH 中重", min: 10, max: 28, stiff: 1.5 }
    };
    const ACTIONS = {
      fast: { name: "Fast 快调", exp: 3.1, note: "弯曲集中在前段约 1/4，传递轻顿和瞬时刺鱼更直接。" },
      modfast: { name: "Mod-Fast 中快调", exp: 2.35, note: "前中段平滑过渡，泛用性高，兼顾操控与中鱼缓冲。" },
      mod: { name: "Moderate 中调", exp: 1.65, note: "弯曲延伸至竿身中段，缓冲三本钩硬饵洗鳃脱钩更柔顺。" }
    };

    container.innerHTML = `<section class="lab-panel">
      <h1>鱼竿调性与水滴轮刹车实验室</h1>
      <p class="lab-lead">上部实测不同「硬度 Power」与「调性 Action」的弯曲分布和饵重甜区；下部亲手调试水滴轮磁力刹车与拇指控杯，直观看懂逆风炸线的物理根源。</p>
      <div class="lab-split">
        <div>
          <h2>A · 鱼竿受力弯曲与饵重甜区</h2>
          <div class="lab-stage-wrap">
            <canvas class="lab-canvas" id="rod-canvas" width="480" height="250" aria-label="鱼竿弯曲受力曲线模拟"></canvas>
            <div class="lab-sliders">
              <label class="lab-slider-item"><span>硬度 Power</span>
                <select id="rod-power">${Object.entries(POWERS).map(([k, v]) => `<option value="${k}" ${k === "L" ? "selected" : ""}>${v.name}（${v.min}–${v.max} g）</option>`).join("")}</select>
              </label>
              <label class="lab-slider-item"><span>调性 Action</span>
                <select id="rod-action">${Object.entries(ACTIONS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join("")}</select>
              </label>
              <label class="lab-slider-item"><span>完整抛出重量（含钩铅配件）<b id="rod-wt-val">6 g</b></span>
                <input type="range" id="rod-wt" min="1" max="32" value="6">
              </label>
            </div>
          </div>
          <div class="lab-readout" id="rod-note"></div>
        </div>
        <div>
          <h2>B · 水滴轮线杯惯性与炸线模拟</h2>
          <div class="lab-stage-wrap">
            <canvas class="lab-canvas" id="bc-canvas" width="480" height="250" aria-label="水滴轮线杯转速与炸线实时模拟"></canvas>
            <div class="lab-controls">
              <button type="button" class="lab-primary" id="bc-cast">1. 按离合抛投</button>
              <button type="button" class="lab-warn lab-hold-btn" id="bc-thumb">2. 按住拇指控杯</button>
            </div>
            <div class="lab-sliders">
              <label class="lab-slider-item"><span>磁力刹车档位<b id="bc-brake-val">5 档</b></span><input type="range" id="bc-brake" min="1" max="10" value="5"></label>
              <label class="lab-slider-item"><span>逆风风速<b id="bc-wind-val">10 km/h</b></span><input type="range" id="bc-wind" min="0" max="26" value="10"></label>
            </div>
          </div>
          <div class="lab-readout" id="bc-note"></div>
        </div>
      </div>
      <div class="lab-related-links">
        <a href="#academy/rod-power-action">延伸阅读：硬度与调性 →</a>
        <a href="#academy/reel-drag-brake">延伸阅读：泄力、刹车与控杯 →</a>
        <a href="#academy/cast-caster">延伸阅读：水滴轮与侧抛 →</a>
      </div>
    </section>`;

    // Part A: Rod beam simulation
    const rCanvas = container.querySelector("#rod-canvas");
    const rCtx = rCanvas.getContext("2d");
    const pSel = container.querySelector("#rod-power");
    const aSel = container.querySelector("#rod-action");
    const wSlider = container.querySelector("#rod-wt");
    const wVal = container.querySelector("#rod-wt-val");
    const rNote = container.querySelector("#rod-note");

    function drawRod() {
      const p = POWERS[pSel.value], a = ACTIONS[aSel.value], wt = Number(wSlider.value);
      wVal.textContent = wt + " g";
      rCtx.clearRect(0, 0, 480, 250);
      rCtx.fillStyle = "#fbf5e2"; rCtx.fillRect(0, 0, 480, 250);
      // Grid
      rCtx.strokeStyle = "rgba(35, 84, 80, 0.08)"; rCtx.lineWidth = 1;
      for (let x = 40; x < 480; x += 30) { rCtx.beginPath(); rCtx.moveTo(x, 0); rCtx.lineTo(x, 250); rCtx.stroke(); }
      for (let y = 30; y < 250; y += 30) { rCtx.beginPath(); rCtx.moveTo(0, y); rCtx.lineTo(480, y); rCtx.stroke(); }

      // Neutral reference axis
      rCtx.strokeStyle = "#b5c6be"; rCtx.lineWidth = 2; rCtx.setLineDash([5, 5]);
      rCtx.beginPath(); rCtx.moveTo(76, 68); rCtx.lineTo(432, 68); rCtx.stroke(); rCtx.setLineDash([]);

      // Deflection calculation
      const loadRatio = wt / (p.stiff * 15);
      const maxDrop = Math.min(138, 12 + loadRatio * 74);
      const pts = [];
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const drop = maxDrop * Math.pow(u, a.exp);
        const foreshorten = (drop * drop) / 900;
        pts.push([76 + u * 356 - foreshorten, 68 + drop]);
      }

      // Draw grip
      rCtx.strokeStyle = "#173f44"; rCtx.lineWidth = 14; rCtx.lineCap = "round";
      rCtx.beginPath(); rCtx.moveTo(22, 68); rCtx.lineTo(76, 68); rCtx.stroke();
      rCtx.strokeStyle = "#c89664"; rCtx.lineWidth = 9;
      rCtx.beginPath(); rCtx.moveTo(24, 68); rCtx.lineTo(72, 68); rCtx.stroke();

      // Draw bent blank (tapered)
      const zone = wt < p.min ? "under" : wt > p.max ? "over" : "sweet";
      rCtx.strokeStyle = zone === "over" ? "#c1441e" : zone === "under" ? "#5c8480" : "#12756c";
      for (let i = 0; i < pts.length - 1; i++) {
        rCtx.lineWidth = 6.5 - (i / pts.length) * 4.2;
        rCtx.beginPath(); rCtx.moveTo(pts[i][0], pts[i][1]); rCtx.lineTo(pts[i + 1][0], pts[i + 1][1]); rCtx.stroke();
      }
      // Hanging weight at tip
      const tip = pts[pts.length - 1];
      rCtx.strokeStyle = "#1a585c"; rCtx.lineWidth = 2;
      rCtx.beginPath(); rCtx.moveTo(tip[0], tip[1]); rCtx.lineTo(tip[0], tip[1] + 24); rCtx.stroke();
      rCtx.fillStyle = zone === "over" ? "#d65c33" : "#f0ad58";
      rCtx.strokeStyle = "#173f44"; rCtx.lineWidth = 2;
      rCtx.beginPath(); rCtx.arc(tip[0], tip[1] + 31, Math.min(13, 5 + wt * 0.25), 0, Math.PI * 2); rCtx.fill(); rCtx.stroke();

      rCtx.fillStyle = "#173f44"; rCtx.font = "600 14px sans-serif";
      rCtx.fillText(`${p.name} · ${a.name}`, 18, 28);
      rCtx.fillStyle = zone === "over" ? "#b83f1d" : zone === "under" ? "#547470" : "#157056";
      rCtx.fillText(zone === "over" ? "⚠ 超出建议饵重上限" : zone === "under" ? "偏轻 · 难以充分压竿蓄力" : "✓ 处于建议饵重甜区", 18, 232);

      rNote.className = "lab-readout " + (zone === "over" ? "is-warn" : zone === "sweet" ? "is-ok" : "");
      rNote.textContent = `${a.note} 当前总重 ${wt} g（${p.name} 建议 ${p.min}–${p.max} g）：` +
        (zone === "over" ? "总重越界，大力挥竿会显著增加断竿风险，请减轻配件或换更高硬度鱼竿。" :
         zone === "under" ? "饵重低于下限，抛投时竿身弹性不易充分蓄能，抛距和精度都会打折扣。" :
         "处于该竿型设计甜区，挥竿蓄力顺畅且能兼顾抛准与控饵。");
    }
    pSel.onchange = drawRod;
    aSel.onchange = drawRod;
    wSlider.oninput = drawRod;

    // Part B: Baitcaster spool inertia physics
    const bCanvas = container.querySelector("#bc-canvas");
    const bCtx = bCanvas.getContext("2d");
    const bBrake = container.querySelector("#bc-brake");
    const bWind = container.querySelector("#bc-wind");
    const bNote = container.querySelector("#bc-note");
    const thumbBtn = container.querySelector("#bc-thumb");
    let raf = 0, lastT = performance.now();

    const bc = {
      state: "idle", // idle | flying | landed | backlash
      t: 0,
      lureDist: 0,
      lureVel: 0,
      spoolVel: 0,
      spoolAngle: 0,
      slackAccum: 0,
      thumbing: false
    };

    function startCast() {
      bc.state = "flying";
      bc.t = 0;
      bc.lureDist = 0;
      bc.lureVel = 24;
      bc.spoolVel = 24.5;
      bc.slackAccum = 0;
      bNote.className = "lab-readout";
      bNote.textContent = "已出手！紧盯拟饵减速与落水瞬间，在落水前按住「拇指控杯」刹停线杯！";
    }

    function stepBC(dt) {
      const brake = Number(bBrake.value);
      const headwind = Number(bWind.value);
      if (bc.state === "flying") {
        bc.t += dt;
        const airDrag = 0.24 + headwind * 0.018;
        bc.lureVel = Math.max(0, bc.lureVel - (airDrag * bc.lureVel + 1.8) * dt);
        bc.lureDist += bc.lureVel * dt;
        // Spool slows from magnetic brake + thumb pressure
        const magDecel = 0.14 + brake * 0.068;
        const thumbDecel = bc.thumbing ? 26 : 0;
        bc.spoolVel = Math.max(0, bc.spoolVel - (magDecel * bc.spoolVel + thumbDecel) * dt);
        bc.spoolAngle += bc.spoolVel * dt * 0.85;

        // Backlash builds whenever spool surface speed outruns lure speed
        const excess = bc.spoolVel - bc.lureVel;
        if (excess > 1.8) bc.slackAccum += excess * dt * 0.42;
        else bc.slackAccum = Math.max(0, bc.slackAccum - dt * 0.5);

        if (bc.slackAccum > 2.4) {
          bc.state = "backlash";
          bNote.className = "lab-readout is-warn";
          bNote.textContent = `炸线了（炒粉）！逆风 ${headwind} km/h 下拟饵已减速，但 ${brake} 档刹车 + 控杯不足导致线杯供线快于拟饵飞速。试着调高刹车档位，并在落水前提前轻触拇指！`;
          return;
        }
        // Splashdown after flight arc (~1.65s)
        if (bc.t >= 1.65 || bc.lureVel <= 0.5) {
          if (bc.spoolVel > 5.5 && !bc.thumbing) {
            bc.state = "backlash";
            bNote.className = "lab-readout is-warn";
            bNote.textContent = "落水炸线！拟饵已经入水停住，但未用拇指刹停线杯，惯性空转瞬间吐出一团松圈。下次在落水前 0.3 秒按住「拇指控杯」！";
          } else {
            bc.state = "landed";
            bc.spoolVel = 0;
            bNote.className = "lab-readout is-ok";
            bNote.textContent = `漂亮！顺利落水，抛距约 ${bc.lureDist.toFixed(1)} m，零炸线。现在试着调大逆风或调低 2 档刹车，感受刹车与拇指的配合。`;
          }
        }
      }
    }

    function drawBC() {
      bCtx.clearRect(0, 0, 480, 250);
      bCtx.fillStyle = "#fbf5e2"; bCtx.fillRect(0, 0, 480, 250);
      // Water strip on right
      bCtx.fillStyle = "#c4e3da"; bCtx.fillRect(195, 165, 275, 70);
      bCtx.strokeStyle = "#4c8982"; bCtx.lineWidth = 2;
      bCtx.beginPath(); bCtx.moveTo(195, 165); bCtx.lineTo(470, 165); bCtx.stroke();

      // Zoomed spool on left
      const sx = 95, sy = 128, sr = 48;
      bCtx.fillStyle = "#d9c297"; bCtx.strokeStyle = "#173f44"; bCtx.lineWidth = 3;
      bCtx.beginPath(); bCtx.arc(sx, sy, sr + 10, 0, Math.PI * 2); bCtx.fill(); bCtx.stroke();
      bCtx.fillStyle = "#a4cfc3";
      bCtx.beginPath(); bCtx.arc(sx, sy, sr, 0, Math.PI * 2); bCtx.fill(); bCtx.stroke();
      // Rotating spokes
      bCtx.save(); bCtx.translate(sx, sy); bCtx.rotate(bc.spoolAngle);
      bCtx.strokeStyle = "#185a59"; bCtx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3;
        bCtx.beginPath(); bCtx.moveTo(0, 0); bCtx.lineTo(Math.cos(ang) * (sr - 6), Math.sin(ang) * (sr - 6)); bCtx.stroke();
      }
      bCtx.restore();

      // Backlash puff loops when slackAccum rises
      if (bc.slackAccum > 0.25) {
        const loops = Math.min(12, Math.ceil(bc.slackAccum * 4.5));
        bCtx.strokeStyle = bc.state === "backlash" ? "#c93d1b" : "#d07827";
        bCtx.lineWidth = 2.4;
        for (let i = 0; i < loops; i++) {
          bCtx.beginPath();
          bCtx.ellipse(sx + 6 + (i % 3) * 7, sy - 20 - i * 2.5, 24 + i * 3, 14 + i * 2, i * 0.4, 0, Math.PI * 2);
          bCtx.stroke();
        }
      }

      // Thumb indicator
      if (bc.thumbing) {
        bCtx.fillStyle = "#f2bf96"; bCtx.strokeStyle = "#173f44"; bCtx.lineWidth = 2.4;
        bCtx.beginPath(); bCtx.roundRect(sx - 18, sy - sr - 28, 36, 26, 12); bCtx.fill(); bCtx.stroke();
        bCtx.fillStyle = "#173f44"; bCtx.font = "600 12px sans-serif"; bCtx.fillText("控杯中", sx - 18, sy - sr - 34);
      }

      // Lure trajectory on right
      const frac = Math.min(1, bc.t / 1.65);
      const lx = 205 + Math.min(245, bc.lureDist * 8.2);
      const ly = bc.state === "idle" ? 130 : 165 - Math.sin(Math.PI * frac) * 92;
      bCtx.strokeStyle = "#186e6c"; bCtx.lineWidth = 2;
      bCtx.beginPath(); bCtx.moveTo(sx + sr, sy - 10); bCtx.quadraticCurveTo(185, 85 + bc.slackAccum * 12, lx, ly); bCtx.stroke();
      bCtx.fillStyle = "#ff9a40"; bCtx.strokeStyle = "#173f44"; bCtx.lineWidth = 2;
      bCtx.beginPath(); bCtx.arc(lx, ly, 7, 0, Math.PI * 2); bCtx.fill(); bCtx.stroke();

      // Speed bars
      bCtx.fillStyle = "#173f44"; bCtx.font = "600 13px sans-serif";
      bCtx.fillText(`线杯供线速 ${bc.spoolVel.toFixed(1)}`, 18, 24);
      bCtx.fillText(`拟饵飞行速 ${bc.lureVel.toFixed(1)}`, 18, 44);
      bCtx.fillStyle = bc.spoolVel > bc.lureVel + 1.8 ? "#c23f1d" : "#157a65";
      bCtx.fillRect(128, 13, Math.min(110, bc.spoolVel * 4.2), 11);
      bCtx.fillStyle = "#2b7a80";
      bCtx.fillRect(128, 33, Math.min(110, bc.lureVel * 4.2), 11);
      if (bc.state === "backlash") {
        bCtx.fillStyle = "#b83617"; bCtx.font = "700 16px sans-serif";
        bCtx.fillText("炸线！线杯超速吐圈", 230, 34);
      }
    }

    container.querySelector("#bc-cast").onclick = startCast;
    const setThumb = v => { bc.thumbing = v; thumbBtn.setAttribute("aria-pressed", String(v)); };
    thumbBtn.onpointerdown = e => { e.preventDefault(); setThumb(true); };
    thumbBtn.onpointerup = () => setThumb(false);
    thumbBtn.onpointerleave = () => setThumb(false);
    thumbBtn.onpointercancel = () => setThumb(false);
    bBrake.oninput = () => container.querySelector("#bc-brake-val").textContent = bBrake.value + " 档";
    bWind.oninput = () => container.querySelector("#bc-wind-val").textContent = bWind.value + " km/h";

    // Sync Tackle Twin rod power if user configured one!
    const twin = globalThis.alongwaterAI?.getTackleTwin?.();
    if (twin?.rodPower && POWERS[twin.rodPower]) {
      pSel.value = twin.rodPower;
      wSlider.value = Math.round((POWERS[twin.rodPower].min + POWERS[twin.rodPower].max) / 2);
    }

    drawRod();
    bNote.textContent = "先点击「1. 按离合抛投」，在拟饵快落水时按住「2. 拇指控杯」。也可以把刹车调低至 2 档、调大逆风体验炸线。";
    function loop(ts) {
      const dt = Math.min(0.05, (ts - lastT) / 1000); lastT = ts;
      stepBC(dt); drawBC();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }

  // =========================================================================
  // LAB 3: INTERACTIVE RIG BUILDER & SHALLOW-WATER TEST TANK
  // =========================================================================
  function renderRigLab(container) {
    const RIGS = [
      { id: "tx-free", name: "德州 · 滑动铅", hasLeader: false, weedless: 72, hookset: 62, natural: 82, desc: "不加挡豆时，子弹铅可沿主线滑动；过开阔底鱼就饵异物感小，但在密草枝桠处可能出现铅饵分叉卡枝。" },
      { id: "tx-peg", name: "德州 · 挡豆固定铅", hasLeader: false, weedless: 94, hookset: 56, natural: 64, desc: "用太空豆/止挡顶紧子弹铅，铅与软饵合为一体钻穿密草与倒木；浅埋钩尖需配足够竿腰刺鱼。" },
      { id: "carolina", name: "卡罗钓组", hasLeader: true, weedless: 68, hookset: 66, natural: 90, desc: "滑铅与挡珠止于八字环，转环后留独立子线；铅先翻过凸起，软虫延迟跟随，适合大片缓坡扫底。" },
      { id: "dropshot", name: "倒钓钓组", hasLeader: true, weedless: 42, hookset: 92, natural: 88, desc: "钩绑在末端铅上方，可把软虫定在离底固定高度轻抖；线角越斜，实际离底高度越小。" },
      { id: "freerig", name: "自由钓组 Free Rig", hasLeader: false, weedless: 78, hookset: 68, natural: 95, desc: "主线穿过带环细长铅，给松线时铅直落触底、软饵延迟无铅飘落；收紧拖行时两者重新聚拢。" },
      { id: "ned", name: "Ned 蘑菇头", hasLeader: false, weedless: 32, hookset: 95, natural: 92, desc: "平底蘑菇头配正浮力短虫静止直立，外露细钩轻扬即刺入；若误用负浮力软虫则会横躺底面。" }
    ];

    container.innerHTML = `<section class="lab-panel">
      <h1>钓组水下试水槽</h1>
      <p class="lab-lead">切换六种经典软饵钓组，改变软虫浮力、子线长度与松紧线，亲手拖动它们经过石坡与水草，观察铅饵分离与防挂代价。</p>
      <div class="lab-pill-row" role="group" aria-label="选择钓组">
        ${RIGS.map((r, i) => `<button type="button" data-rig="${r.id}" aria-pressed="${i === 0}">${r.name}</button>`).join("")}
      </div>
      <div class="lab-stage-wrap">
        <canvas class="lab-canvas" width="900" height="310" aria-label="钓组水下地形拖动试水槽"></canvas>
        <div class="lab-sliders">
          <label class="lab-slider-item"><span>拖动进度<b data-v="pos">15%</b></span><input type="range" data-k="pos" min="0" max="100" value="15"></label>
          <label class="lab-slider-item"><span>子线 / 钩铅间距<b data-v="len">60 cm</b></span><input type="range" data-k="len" min="20" max="110" value="60"></label>
          <label class="lab-slider-item"><span>软虫材质浮力</span>
            <select data-k="buoy"><option value="float">正浮力材质（如 ElaZtech）</option><option value="sink">高含盐沉水 PVC</option></select>
          </label>
          <label class="lab-slider-item"><span>当前线态</span>
            <select data-k="tension"><option value="slack">停顿给松线（观察自然姿态）</option><option value="taut">持续绷线平拖</option></select>
          </label>
        </div>
      </div>
      <div class="lab-meters">
        <div class="lab-meter"><span>防挂通过性</span><div class="lab-meter-track"><i data-m="weed"></i></div><b data-mt="weed"></b></div>
        <div class="lab-meter"><span>轻扬刺鱼轻松度</span><div class="lab-meter-track"><i data-m="hook"></i></div><b data-mt="hook"></b></div>
        <div class="lab-meter"><span>铅饵分离自然度</span><div class="lab-meter-track"><i data-m="nat"></i></div><b data-mt="nat"></b></div>
      </div>
      <div class="lab-readout" data-note></div>
      <div class="lab-related-links">
        <a href="#academy/rig-free-peg">延伸阅读：自由钓组与固定/滑动铅 →</a>
        <a href="#academy/rig-wacky-neko-ned">延伸阅读：Wacky / Neko / Ned →</a>
        <a href="#academy/rig-weedless-tradeoff">延伸阅读：防挂结构与刺鱼代价 →</a>
      </div>
    </section>`;

    const canvas = container.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    let rig = RIGS[0], pos = 15, len = 60, buoy = "float", tension = "slack";

    function bedY(x) {
      // Smooth lake bed with rock hump at x=430 and weed patch around x=260
      const hump = 56 * Math.exp(-Math.pow((x - 450) / 72, 2));
      return 244 - hump;
    }

    function renderTank() {
      const W = 900, H = 310;
      ctx.clearRect(0, 0, W, H);
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "#d7eee7"); grad.addColorStop(1, "#a7cfc7");
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);

      // Bed polygon
      ctx.fillStyle = "#ccb88e";
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 8) ctx.lineTo(x, bedY(x));
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#7a6e51"; ctx.lineWidth = 3; ctx.stroke();

      // Weed patch around x=210..310
      ctx.strokeStyle = "#487f5a"; ctx.lineWidth = 4; ctx.lineCap = "round";
      for (let x = 205; x <= 305; x += 14) {
        const y0 = bedY(x);
        ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x - 10, y0 - 38, x + 6, y0 - 66); ctx.stroke();
      }
      ctx.fillStyle = "#295439"; ctx.font = "600 14px sans-serif";
      ctx.fillText("水草区", 232, 286);
      ctx.fillText("硬石隆起", 422, 286);
      ctx.fillText("平坦硬底", 640, 286);

      // Compute lead and bait coordinates as rig moves right-to-left with pos (0..100)
      const leadX = 720 - pos * 5.2;
      const leadY = bedY(leadX) - 9;
      let baitX = leadX + 42, baitY = bedY(baitX) - 12;
      const isSlack = tension === "slack";
      const isFloat = buoy === "float";

      if (rig.id === "tx-peg") {
        baitX = leadX + 20;
        baitY = bedY(baitX) - 10;
      } else if (rig.id === "tx-free") {
        const sep = isSlack ? 58 : 22;
        baitX = leadX + sep;
        baitY = bedY(baitX) - (isSlack && isFloat ? 26 : 12);
      } else if (rig.id === "carolina") {
        baitX = leadX + 52 + len * 1.15;
        baitY = bedY(baitX) - (isFloat ? 38 : 11);
      } else if (rig.id === "dropshot") {
        baitX = leadX - (isSlack ? 12 : 42);
        baitY = Math.max(48, leadY - (isSlack ? len * 1.05 : len * 0.65));
      } else if (rig.id === "freerig") {
        const sep = isSlack ? 96 : 24;
        baitX = leadX + sep;
        baitY = isSlack ? Math.max(76, bedY(baitX) - (isFloat ? 74 : 48)) : bedY(baitX) - 12;
      } else if (rig.id === "ned") {
        baitX = leadX + 8;
        baitY = leadY;
      }

      // Draw mainline from top-left rod direction
      ctx.strokeStyle = "#166f70"; ctx.lineWidth = 3;
      ctx.beginPath();
      if (rig.id === "dropshot") {
        ctx.moveTo(0, 42);
        ctx.quadraticCurveTo(baitX * 0.5, isSlack ? baitY * 0.65 + 22 : (42 + baitY) / 2, baitX, baitY);
        ctx.lineTo(leadX, leadY);
      } else {
        ctx.moveTo(0, 42);
        ctx.quadraticCurveTo(leadX * 0.5, isSlack ? leadY * 0.55 + 34 : (42 + leadY) / 2, leadX, leadY);
      }
      ctx.stroke();

      // Leader / connecting line between lead and bait
      if (rig.id !== "dropshot" && rig.id !== "ned") {
        ctx.strokeStyle = rig.id === "carolina" ? "#bf5b28" : "#166f70";
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(leadX, leadY);
        ctx.quadraticCurveTo((leadX + baitX) / 2, Math.min(leadY, baitY) - (isSlack ? 10 : 0), baitX, baitY);
        ctx.stroke();
      }

      // Draw weight / hardware
      ctx.fillStyle = "#798e8d"; ctx.strokeStyle = "#173f44"; ctx.lineWidth = 2.4;
      if (rig.id === "ned") {
        ctx.beginPath(); ctx.roundRect(leadX - 11, leadY - 2, 22, 12, 5); ctx.fill(); ctx.stroke();
      } else if (rig.id === "freerig") {
        ctx.beginPath(); ctx.ellipse(leadX, leadY - 2, 8, 15, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.ellipse(leadX, leadY, 16, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (rig.id === "tx-peg") {
        ctx.fillStyle = "#c94b24"; ctx.beginPath(); ctx.arc(leadX - 20, leadY, 5, 0, Math.PI * 2); ctx.fill();
      }
      if (rig.id === "carolina") {
        ctx.fillStyle = "#e38c52"; ctx.beginPath(); ctx.arc(leadX + 22, leadY, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#c9d9d5"; ctx.strokeStyle = "#173f44"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(leadX + 32, leadY - 5, 16, 10, 4); ctx.fill(); ctx.stroke();
      }

      // Draw soft bait + hook
      ctx.save();
      ctx.translate(baitX, baitY);
      if (rig.id === "ned") {
        // Upright with positive buoyancy + slack; flat when salted sinking PVC!
        const angle = isFloat ? (isSlack ? -Math.PI / 2 : -0.75) : -0.06;
        ctx.rotate(angle);
        ctx.strokeStyle = "#d97b49"; ctx.lineWidth = 12; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(54, 0); ctx.stroke();
        ctx.strokeStyle = "#173f44"; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(24, 0); ctx.quadraticCurveTo(32, 0, 28, -11); ctx.stroke();
      } else {
        const tilt = isFloat && isSlack ? -0.22 : 0.04;
        ctx.rotate(tilt);
        ctx.strokeStyle = "#d97b49"; ctx.lineWidth = 11; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(28, -9, 58, 2); ctx.quadraticCurveTo(72, 7, 84, -3); ctx.stroke();
        ctx.strokeStyle = "#173f44"; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(14, 18, 34, 8); ctx.lineTo(30, -2); ctx.stroke();
      }
      ctx.restore();

      // Callout labels
      ctx.fillStyle = "#173f44"; ctx.font = "600 14px sans-serif";
      ctx.fillText(rig.id === "ned" ? "蘑菇头铅" : "配重铅", leadX - 20, leadY - 24);
      ctx.fillStyle = "#9c431b";
      ctx.fillText("软虫", baitX + 8, Math.max(24, baitY - 24));

      // Update meters & diagnostic note
      const weedScore = rig.weedless;
      const hookScore = rig.hookset;
      const natScore = Math.min(100, rig.natural + (isSlack ? 6 : -14) + (rig.id === "ned" && !isFloat ? -42 : 0));
      container.querySelector('[data-m="weed"]').style.width = weedScore + "%";
      container.querySelector('[data-mt="weed"]').textContent = weedScore + "%";
      container.querySelector('[data-m="hook"]').style.width = hookScore + "%";
      container.querySelector('[data-mt="hook"]').textContent = hookScore + "%";
      container.querySelector('[data-m="nat"]').style.width = Math.max(10, natScore) + "%";
      container.querySelector('[data-mt="nat"]').textContent = Math.max(10, natScore) + "%";

      const noteEl = container.querySelector("[data-note]");
      let extra = "";
      let cls = "";
      if (rig.id === "ned" && !isFloat) {
        extra = " ⚠ 注意：你选了负浮力含盐软虫，Ned 静止时直接横躺在水底，失去了标志性的尾部直立姿态！切回「正浮力材质」对比。";
        cls = "is-warn";
      } else if (rig.id === "tx-free" && leadX < 305 && leadX > 205 && isSlack) {
        extra = " ⚠ 铅已进入水草区而软虫仍在后方分离，容易形成跨草卡挂；切到「德州 · 挡豆固定铅」看一体穿草效果。";
        cls = "is-warn";
      } else if (rig.id === "freerig" && !isSlack) {
        extra = " 提示：当前持续绷线平拖，铅与软饵紧挨在一起；切回「停顿给松线」才能看到自由钓组的延迟飘落分离。";
      } else if (rig.id === "dropshot" && !isSlack) {
        extra = " 观察线角：绷线斜拉后，即使钩铅间距没变，软虫的实际离底高度也明显压低了。";
      }
      noteEl.className = "lab-readout " + cls;
      noteEl.textContent = rig.desc + extra;
    }

    container.querySelectorAll("[data-rig]").forEach(btn => {
      btn.onclick = () => {
        rig = RIGS.find(r => r.id === btn.dataset.rig) || RIGS[0];
        container.querySelectorAll("[data-rig]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
        renderTank();
      };
    });
    container.querySelector('[data-k="pos"]').oninput = e => { pos = Number(e.target.value); container.querySelector('[data-v="pos"]').textContent = pos + "%"; renderTank(); };
    container.querySelector('[data-k="len"]').oninput = e => { len = Number(e.target.value); container.querySelector('[data-v="len"]').textContent = len + " cm"; renderTank(); };
    container.querySelector('[data-k="buoy"]').onchange = e => { buoy = e.target.value; renderTank(); };
    container.querySelector('[data-k="tension"]').onchange = e => { tension = e.target.value; renderTank(); };

    renderTank();
    return () => {};
  }

  // =========================================================================
  // LAB 4: "SET THE HOOK OR WAIT?" TACTILE CONTACT CHALLENGE
  // =========================================================================
  function renderContactLab(container) {
    const CASES = [
      { id: "rock", name: "场景 A · 缓坡石块轻顿", best: "wait",
        summary: "竿尖短促轻点一次后立刻回正，入水点不持续横移，水面无异常——水下是配重擦过石棱。",
        tipFn: t => (t > 0.35 && t < 0.48 ? Math.sin((t - 0.35) / 0.13 * Math.PI) * 14 : 0),
        lineShift: () => 0, waterWave: () => 0, underLabel: "铅头擦过石棱（无鱼）", underKind: "rock" },
      { id: "weed", name: "场景 B · 渐沉阻力挂草", best: "check",
        summary: "竿尖缓慢压弯且无弹跳抖动，入水点停在原处不偏移——先收紧余线确认负荷，避免大力猛扬挂死草团。",
        tipFn: t => (t > 0.3 ? Math.min(18, (t - 0.3) * 32) : 0),
        lineShift: () => 0, waterWave: () => 0, underLabel: "钩挂入沉水草茎", underKind: "weed" },
      { id: "bite-run", name: "场景 C · 轻点后持续侧移", best: "hook",
        summary: "竿尖先轻点一下，0.4 秒后入水点明显向右持续移动并带起水面微纹——鱼已含饵横走，收掉余线顺势刺鱼！",
        tipFn: t => (t > 0.28 && t < 0.4 ? 10 : t >= 0.48 ? 16 + Math.sin(t * 24) * 4 : 0),
        lineShift: t => (t > 0.42 ? (t - 0.42) * 110 : 0),
        waterWave: t => (t > 0.55 ? (t - 0.55) * 2.2 : 0),
        underLabel: "大口黑鲈含饵横游！", underKind: "bite" },
      { id: "tail", name: "场景 D · 连续轻啄软饵拖尾", best: "check",
        summary: "竿尖连续两次急促轻抖，但线没有持续走偏与稳定负重——小鱼在啄软饵尾巴，先微收松线感应真实重量，贸然猛扬常拉回空饵。",
        tipFn: t => ((t > 0.3 && t < 0.39) || (t > 0.58 && t < 0.67) ? 9 : 0),
        lineShift: t => (t > 0.58 && t < 0.67 ? 8 : 0),
        waterWave: () => 0, underLabel: "小鱼轻啄软虫尾部（未碰钩）", underKind: "tail" },
      { id: "crossflow", name: "场景 E · 匀速横流带弧", best: "wait",
        summary: "入水点随水流匀速向下游漂移，但竿尖始终平稳无点动、无加速突变——横流自然移线，先建立流向参照再区分异常。",
        tipFn: () => 2,
        lineShift: t => t * 55,
        waterWave: () => 0, underLabel: "表层横流均匀吹动鱼线", underKind: "flow" },
      { id: "drop-bite", name: "场景 F · 下落途中突然停顿并反拉", best: "hook",
        summary: "原本松线下落，中途线弧突然瞬间拉直并反向抖弯竿尖——典型的下落截口，立刻压低收余线并稳健扬竿！",
        tipFn: t => (t > 0.45 ? 22 + Math.sin(t * 30) * 5 : 0),
        lineShift: t => (t > 0.45 ? -(t - 0.45) * 75 : 0),
        waterWave: t => (t > 0.5 ? (t - 0.5) * 2 : 0),
        underLabel: "鳜鱼在半水下落阶段截口！", underKind: "bite" }
    ];

    container.innerHTML = `<section class="lab-panel">
      <h1>扬竿还是等一拍？辨口实战挑战</h1>
      <p class="lab-lead">水下画面已被遮帘盖住。播放并观察「竿尖」「鱼线入水点」「水面」三路同步信号，做出决定后再掀开水下真相。</p>
      <div class="lab-telemetry">
        <div class="lab-stat"><small>当前题目</small><strong data-st="idx">1 / 6</strong></div>
        <div class="lab-stat"><small>判断准确</small><strong data-st="score">0 题</strong></div>
        <div class="lab-stat"><small>水下真相</small><strong data-st="curtain">已遮盖（先判断）</strong></div>
      </div>
      <div class="lab-stage-wrap">
        <canvas class="lab-canvas" width="820" height="330" aria-label="竿尖、鱼线、水面三路同步辨口画面"></canvas>
        <div class="lab-controls">
          <button type="button" class="lab-primary" data-a="replay">▶ 重播这一竿</button>
          <button type="button" data-a="hook">立刻扬竿刺鱼</button>
          <button type="button" data-a="check">收掉松线试负荷</button>
          <button type="button" data-a="wait">继续控饵不扬竿</button>
          <button type="button" data-a="next">下一道场景 →</button>
        </div>
      </div>
      <div class="lab-readout" data-note>观察三路信号后，点击你的现场决定。</div>
      <div class="lab-related-links">
        <a href="#academy/contact-replay">延伸阅读：三路同步辨口练习 →</a>
        <a href="#academy/land-read-contact">延伸阅读：从触感到判断 →</a>
      </div>
    </section>`;

    const canvas = container.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    const noteEl = container.querySelector("[data-note]");
    let idx = 0, score = 0, revealed = false, t = 0, playing = true, last = performance.now(), raf = 0;

    function loadCase(newIdx) {
      idx = (newIdx + CASES.length) % CASES.length;
      revealed = false; t = 0; playing = true;
      container.querySelector('[data-st="idx"]').textContent = `${idx + 1} / ${CASES.length}`;
      container.querySelector('[data-st="curtain"]').textContent = "已遮盖（先判断）";
      noteEl.className = "lab-readout";
      noteEl.textContent = `${CASES[idx].name}：盯住竿尖、入水点与水面变化，做出你的判断！`;
    }

    function decide(choice) {
      const c = CASES[idx];
      if (!revealed) {
        revealed = true;
        container.querySelector('[data-st="curtain"]').textContent = "已掀开真相";
        if (choice === c.best) {
          score++;
          container.querySelector('[data-st="score"]').textContent = score + " 题";
          noteEl.className = "lab-readout is-ok";
          noteEl.textContent = `判断准确！${c.summary}`;
          AUDIO.ping(580, 0.1, "triangle", 0.05);
        } else {
          noteEl.className = "lab-readout is-warn";
          const mapName = { hook: "立刻扬竿刺鱼", check: "收掉松线试负荷", wait: "继续控饵不扬竿" };
          noteEl.textContent = `复盘：更稳妥的处理是「${mapName[c.best]}」。${c.summary}`;
          AUDIO.ping(210, 0.14, "sine", 0.05);
        }
      }
      t = 0; playing = true;
    }

    function drawFrame() {
      const c = CASES[idx];
      const W = 820, H = 330;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#fbf5e2"; ctx.fillRect(0, 0, W, H);

      // Left 3 stacked signal rows (x: 16..460), Right underwater panel (x: 480..804)
      const rows = ["① 竿尖状态", "② 鱼线入水点", "③ 水面与流向"];
      for (let i = 0; i < 3; i++) {
        const y0 = 16 + i * 102;
        ctx.fillStyle = "#fffdf6"; ctx.strokeStyle = "#cfdcd5"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(16, y0, 446, 92, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#2b5652"; ctx.font = "600 14px sans-serif";
        ctx.fillText(rows[i], 28, y0 + 24);
      }

      // Row 1: Rod tip bend
      const bend = c.tipFn(t);
      ctx.strokeStyle = "#173f44"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(135, 76); ctx.quadraticCurveTo(260, 42, 395, 50 + bend); ctx.stroke();
      ctx.fillStyle = bend > 12 ? "#b84b22" : "#3a6662"; ctx.font = "600 13px sans-serif";
      ctx.fillText(bend > 12 ? "明显弯曲受力" : bend > 5 ? "轻点微动" : "平稳", 365, 38);

      // Row 2: Line entry shift
      const shift = c.lineShift(t);
      const entryX = 275 + shift;
      ctx.strokeStyle = "#95b9b4"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(135, 192); ctx.lineTo(445, 192); ctx.stroke();
      ctx.strokeStyle = "#127b78"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(135, 144); ctx.quadraticCurveTo(205, c.best === "hook" && t > 0.45 ? 166 : 186, entryX, 192); ctx.stroke();
      ctx.fillStyle = "#b84b22"; ctx.beginPath(); ctx.arc(entryX, 192, 5, 0, Math.PI * 2); ctx.fill();

      // Row 3: Surface ripples & wind/flow indicator
      ctx.strokeStyle = "#5b9896"; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 135; x <= 445; x += 12) {
        const y = 278 + Math.sin(x * 0.08 + t * 8) * 2.5;
        x === 135 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      const wave = c.waterWave(t);
      if (wave > 0.05) {
        ctx.strokeStyle = "#c96e32"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(entryX, 278, wave * 28, wave * 8, 0, 0, Math.PI * 2); ctx.stroke();
      }
      if (c.id === "crossflow") {
        ctx.fillStyle = "#356d72"; ctx.font = "600 13px sans-serif";
        ctx.fillText("横流向右 → →", 145, 256);
      }

      // Right Panel: Underwater Truth Curtain
      ctx.fillStyle = revealed ? "#c7e5dc" : "#1c4b50";
      ctx.strokeStyle = "#173f44"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(480, 16, 324, 296, 12); ctx.fill(); ctx.stroke();

      if (!revealed) {
        ctx.fillStyle = "#e6f5f0"; ctx.font = "700 20px sans-serif"; ctx.textAlign = "center";
        ctx.fillText("水下真相遮帘", 642, 146);
        ctx.font = "500 14px sans-serif"; ctx.fillStyle = "#b7dbd4";
        ctx.fillText("先根据左侧三路信号判断", 642, 176);
        ctx.fillText("点击下方按钮后立刻揭晓", 642, 200);
        ctx.textAlign = "start";
      } else {
        ctx.fillStyle = "#d5c092"; ctx.fillRect(482, 245, 320, 65);
        ctx.fillStyle = "#173f44"; ctx.font = "700 16px sans-serif";
        ctx.fillText("水下真相：" + c.underLabel, 498, 46);
        const bx = 635 + shift * 0.45, by = c.underKind === "rock" ? 232 : c.underKind === "weed" ? 220 : 178;
        if (c.underKind === "rock") {
          ctx.fillStyle = "#82948b"; ctx.beginPath(); ctx.moveTo(590, 248); ctx.lineTo(632, 212); ctx.lineTo(680, 248); ctx.closePath(); ctx.fill();
        } else if (c.underKind === "weed") {
          ctx.strokeStyle = "#417a54"; ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(600 + i * 16, 248); ctx.quadraticCurveTo(595 + i * 16, 205, 610 + i * 16, 178); ctx.stroke(); }
        }
        // Lure
        ctx.fillStyle = "#eb8b4c"; ctx.beginPath(); ctx.ellipse(bx, by, 14, 6, 0, 0, Math.PI * 2); ctx.fill();
        // Fish if bite or tail
        if (c.underKind === "bite" || c.underKind === "tail") {
          const fx = c.underKind === "bite" ? bx + 12 : bx + 34;
          ctx.fillStyle = "#6f9968"; ctx.strokeStyle = "#183e36"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(fx, by, 30, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      }
      // Progress bar along top
      ctx.fillStyle = "#227a72";
      ctx.fillRect(16, 4, (W - 32) * t, 5);
    }

    container.querySelector('[data-a="replay"]').onclick = () => { t = 0; playing = true; };
    container.querySelector('[data-a="hook"]').onclick = () => decide("hook");
    container.querySelector('[data-a="check"]').onclick = () => decide("check");
    container.querySelector('[data-a="wait"]').onclick = () => decide("wait");
    container.querySelector('[data-a="next"]').onclick = () => loadCase(idx + 1);

    loadCase(0);
    function loop(ts) {
      const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
      if (playing) {
        t += dt * 0.48;
        if (t >= 1) { t = 1; playing = false; }
      }
      drawFrame();
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }

  // =========================================================================
  // LAB 5: TACKLE BALANCE & JDM/USDM SPEC WORKBENCH
  // =========================================================================
  function renderTackleLab(container) {
    const PE_TABLE = [
      { gou: 0.4, mm: 0.104, lb: 8 },
      { gou: 0.6, mm: 0.128, lb: 12 },
      { gou: 0.8, mm: 0.148, lb: 16 },
      { gou: 1.0, mm: 0.165, lb: 20 },
      { gou: 1.2, mm: 0.185, lb: 24 },
      { gou: 1.5, mm: 0.205, lb: 28 },
      { gou: 2.0, mm: 0.235, lb: 35 },
      { gou: 3.0, mm: 0.285, lb: 50 }
    ];
    const PRESETS = [
      { name: "溪流马口（微物）", rod: "UL", reel: "1000", ratio: 5.2, pe: 0.4, leaderLb: 4, lureG: 2.5, extraG: 0.3, cover: "open", baseline: "基准起点：1.5–1.8m UL 纺车 + 1000 型浅杯 + 0.4 PE + 4 lb 碳前导 + 2–3.5 g 亮片/小米诺。注意换装大别针会压沉 2 g 悬浮米诺。" },
      { name: "城市翘嘴（远投）", rod: "ML", reel: "2500", ratio: 6.2, pe: 0.8, leaderLb: 8, lureG: 9, extraG: 1, cover: "open", baseline: "基准起点：2.1–2.4m ML 纺车 + 2500HG + 0.8 PE + 8–10 lb 前导 + 7–12 g 亮片/米诺/VIB。以单圈收线 cm 控制中上层匀收节奏。" },
      { name: "石堆鳜鱼（感底）", rod: "M", reel: "2500", ratio: 6.2, pe: 1.0, leaderLb: 10, lureG: 5, extraG: 5, cover: "rock", baseline: "基准起点：M 快调 + 1.0 PE + 10–12 lb 耐磨碳前导 + 3.5–7 g 铅头/德州 + 3 寸软饵。记得把铅头与软饵合并计重，碰石后高频查前导磨损。" },
      { name: "草缘黑鲈（泛用）", rod: "ML", reel: "2500", ratio: 6.2, pe: 0.8, leaderLb: 8, lureG: 6, extraG: 3.5, cover: "weed", baseline: "基准起点：ML/M + 0.8–1.0 PE + 8–10 lb 碳前导；开阔草缘用无铅/倒钓/米诺，入草改浅埋德州。" },
      { name: "重草乌鳢（强障）", rod: "MH", reel: "bc", ratio: 7.2, pe: 2.0, leaderLb: 20, lureG: 14, extraG: 5, cover: "heavy", baseline: "基准起点：MH–H 强腰竿 + 高速比水滴轮 + 2.0–3.0 PE 直绑或粗前导 + 防挂雷蛙/固定铅德州。重草区切勿用 UL 软竿硬拼。" },
      { name: "河口黑棘鲷（底栖）", rod: "L", reel: "2000", ratio: 5.8, pe: 0.6, leaderLb: 8, lureG: 3, extraG: 5, cover: "rock", baseline: "基准起点：L/ML 长竿 + 2000/2500 浅杯 + 0.6 PE + 8 lb 耐磨碳前导 + 3–7 g 自由钓组/虾形软饵贴底慢拖。回家务必低压淡水冲洗保养。" }
    ];
    const RODS = {
      UL: { label: "UL（1–7 g）", min: 1, max: 7, maxPe: 0.6 },
      L:  { label: "L（2–10 g）", min: 2, max: 10, maxPe: 0.8 },
      ML: { label: "ML（4–14 g）", min: 4, max: 14, maxPe: 1.2 },
      M:  { label: "M（7–21 g）", min: 7, max: 21, maxPe: 1.5 },
      MH: { label: "MH（10–28 g）", min: 10, max: 28, maxPe: 3.0 }
    };
    const REELS = {
      "1000": { label: "1000 纺车（杯径 40mm）", spoolMm: 40 },
      "2000": { label: "2000 纺车（杯径 43mm）", spoolMm: 43 },
      "2500": { label: "2500 纺车（杯径 47mm）", spoolMm: 47 },
      "3000": { label: "3000 纺车（杯径 49mm）", spoolMm: 49 },
      "bc":   { label: "水滴轮（杯径 34mm）", spoolMm: 34 }
    };

    container.innerHTML = `<section class="lab-panel">
      <h1>装备配平与线号换算工作台</h1>
      <p class="lab-lead">先点一个常见目标鱼种载入「基准起点（仍需按当地水域修正）」，再任意微调竿、轮、日标 PE 号、前导磅数与完整末端重量，即时做全套系统校验。</p>
      <div class="lab-pill-row" role="group" aria-label="目标鱼种预设">
        ${PRESETS.map((p, i) => `<button type="button" data-preset="${i}">${p.name}</button>`).join("")}
      </div>
      <div class="lab-stage-wrap">
        <div class="lab-sliders">
          <label class="lab-slider-item"><span>鱼竿硬度</span><select id="tb-rod">${Object.entries(RODS).map(([k, r]) => `<option value="${k}">${r.label}</option>`).join("")}</select></label>
          <label class="lab-slider-item"><span>渔轮规格</span><select id="tb-reel">${Object.entries(REELS).map(([k, r]) => `<option value="${k}">${r.label}</option>`).join("")}</select></label>
          <label class="lab-slider-item"><span>速比<b id="tb-ratio-v">6.2:1</b></span><input type="range" id="tb-ratio" min="48" max="85" value="62"></label>
          <label class="lab-slider-item"><span>PE 主线（日标号数）</span><select id="tb-pe">${PE_TABLE.map(r => `<option value="${r.gou}">PE ${r.gou} 号（约 ${r.mm} mm / ~${r.lb} lb）</option>`).join("")}</select></label>
          <label class="lab-slider-item"><span>碳/尼龙前导拉力<b id="tb-lead-v">8 lb（≈0.24 mm）</b></span><input type="range" id="tb-lead" min="2" max="25" value="8"></label>
          <label class="lab-slider-item"><span>拟饵净重<b id="tb-lure-v">6.0 g（0.21 oz）</b></span><input type="range" id="tb-lure" min="10" max="260" value="60"></label>
          <label class="lab-slider-item"><span>钩 / 铅 / 别针附加重<b id="tb-extra-v">3.5 g</b></span><input type="range" id="tb-extra" min="0" max="150" value="35"></label>
          <label class="lab-slider-item"><span>目标障碍环境</span><select id="tb-cover"><option value="open">开阔明水 / 浅滩</option><option value="rock">碎石坡 / 礁沙</option><option value="weed">稀草 / 草外缘</option><option value="heavy">重草 / 密倒木</option></select></label>
        </div>
        <div class="lab-controls">
          <button type="button" class="lab-primary" id="tb-save-twin">保存为「我的装备档案」</button>
          <button type="button" id="tb-load-twin">载入已存装备档案</button>
        </div>
      </div>
      <div class="lab-telemetry">
        <div class="lab-stat"><small>完整抛出总重</small><strong id="tb-total">—</strong></div>
        <div class="lab-stat"><small>估算单圈收线 IPT</small><strong id="tb-ipt">—</strong></div>
        <div class="lab-stat"><small>推荐前导结</small><strong id="tb-knot">—</strong></div>
        <div class="lab-stat"><small>综合配平状态</small><strong id="tb-verdict">—</strong></div>
      </div>
      <ul class="lab-audit-list" id="tb-audit"></ul>
      <div class="lab-readout" id="tb-baseline"></div>
      <div class="lab-related-links">
        <a href="#academy/rod-match-load">延伸阅读：读参数配竿 →</a>
        <a href="#academy/line-label-wear">延伸阅读：读线盒与查损伤 →</a>
        <a href="#labs/vision">拍自己的竿身铭文自动填入 →</a>
      </div>
    </section>`;

    const els = {
      rod: container.querySelector("#tb-rod"),
      reel: container.querySelector("#tb-reel"),
      ratio: container.querySelector("#tb-ratio"),
      pe: container.querySelector("#tb-pe"),
      lead: container.querySelector("#tb-lead"),
      lure: container.querySelector("#tb-lure"),
      extra: container.querySelector("#tb-extra"),
      cover: container.querySelector("#tb-cover")
    };
    let activeBaseline = "提示：换算数值为常见参考区间，不同品牌的实际线径与拉力标注仍有差异（如 Seaguar 同为 8 lb 线径可差 0.025 mm），实装前以手头产品标为准。";

    function evaluate() {
      const rod = RODS[els.rod.value];
      const reel = REELS[els.reel.value];
      const ratio = Number(els.ratio.value) / 10;
      const pe = PE_TABLE.find(x => x.gou === Number(els.pe.value)) || PE_TABLE[2];
      const leadLb = Number(els.lead.value);
      const leadMm = (0.105 + Math.sqrt(leadLb) * 0.048).toFixed(2);
      const lureG = Number(els.lure.value) / 10;
      const extraG = Number(els.extra.value) / 10;
      const totalG = Number((lureG + extraG).toFixed(1));
      const totalOz = (totalG / 28.35).toFixed(2);
      const ipt = Math.round((Math.PI * (reel.spoolMm * 0.92) * ratio) / 10);

      container.querySelector("#tb-ratio-v").textContent = ratio.toFixed(1) + ":1";
      container.querySelector("#tb-lead-v").textContent = `${leadLb} lb（≈${leadMm} mm）`;
      container.querySelector("#tb-lure-v").textContent = `${lureG.toFixed(1)} g（${(lureG / 28.35).toFixed(2)} oz）`;
      container.querySelector("#tb-extra-v").textContent = `${extraG.toFixed(1)} g`;
      container.querySelector("#tb-total").textContent = `${totalG} g (${totalOz} oz)`;
      container.querySelector("#tb-ipt").textContent = `约 ${ipt} cm / 圈`;

      const diamRatio = Number(leadMm) / pe.mm;
      const recKnot = diamRatio >= 1.7 ? "FG 结（过环顺滑）" : diamRatio >= 1.3 ? "Albright 或 FG 结" : "双 Uni / FG 结";
      container.querySelector("#tb-knot").textContent = recKnot;

      const checks = [];
      let fails = 0, warns = 0;

      if (totalG > rod.max) {
        fails++; checks.push({ cls: "audit-fail", head: "饵重超限", body: `完整末端 ${totalG} g（饵 ${lureG} + 配件 ${extraG}）超过 ${rod.label} 上限，抛投易伤竿；请减轻配重或升级竿型。` });
      } else if (totalG < rod.min) {
        warns++; checks.push({ cls: "audit-warn", head: "饵重偏轻", body: `${totalG} g 低于 ${rod.label} 下限，抛投不易压竿蓄力，逆风抛距会明显缩水。` });
      } else {
        checks.push({ cls: "", head: "饵重匹配", body: `完整总重 ${totalG} g 落在 ${rod.label} 建议区间内。` });
      }

      if (pe.gou > rod.maxPe) {
        warns++; checks.push({ cls: "audit-warn", head: "主线偏粗", body: `PE ${pe.gou} 号高于 ${els.rod.value} 竿常见建议上限（≤${rod.maxPe} 号），导环摩擦增大且强风易吹出大风肚。` });
      } else {
        checks.push({ cls: "", head: "主线适配", body: `PE ${pe.gou} 号（约 ${pe.mm} mm / ~${pe.lb} lb）与 ${els.rod.value} 竿导环及前导 ${leadLb} lb 协调。` });
      }

      if (leadLb > pe.lb * 1.1) {
        warns++; checks.push({ cls: "audit-warn", head: "前导拉力高于主线", body: `前导 ${leadLb} lb 高于 PE 估算拉力（~${pe.lb} lb）；挂底扯断时可能从主线中部断裂损失大片 PE，通常前导略低于主线更易控断点。` });
      }

      if (els.cover.value === "heavy" && (els.rod.value === "UL" || els.rod.value === "L")) {
        fails++; checks.push({ cls: "audit-fail", head: "障碍与竿腰失配", body: `重草 / 密倒木需要足够竿腰穿透防挂结构并控鱼离障，${els.rod.value} 软竿容易打不透钩或被鱼钻草。` });
      } else if (els.cover.value === "rock" && leadLb < 6) {
        warns++; checks.push({ cls: "audit-warn", head: "石区耐磨提醒", body: `碎石 / 礁沙环境使用 ${leadLb} lb 细前导磨损较快，每次碰底回收后务必手指摸线查伤。` });
      } else {
        checks.push({ cls: "", head: "场地适配", body: `当前硬度与防磨条件基本贴合所选水域障碍特征。` });
      }

      if (lureG <= 3 && extraG >= 0.4) {
        warns++; checks.push({ cls: "audit-warn", head: "微物配件压重", body: `${lureG} g 微物小饵加上 ${extraG} g 配件占比过高，可能让悬浮米诺直接变沉水，建议改直绑防滑活圈结。` });
      }

      container.querySelector("#tb-verdict").textContent = fails ? `发现 ${fails} 处硬冲突` : warns ? `基本可用（${warns} 项提醒）` : "✓ 全套配平均衡";
      container.querySelector("#tb-audit").innerHTML = checks.map(c => `<li class="${c.cls}"><strong>${c.head}</strong>${c.body}</li>`).join("");
      container.querySelector("#tb-baseline").textContent = activeBaseline;
    }

    function applyPreset(p) {
      els.rod.value = p.rod; els.reel.value = p.reel; els.ratio.value = Math.round(p.ratio * 10);
      els.pe.value = String(p.pe); els.lead.value = String(p.leaderLb);
      els.lure.value = Math.round(p.lureG * 10); els.extra.value = Math.round(p.extraG * 10);
      els.cover.value = p.cover;
      activeBaseline = p.baseline;
      evaluate();
    }

    container.querySelectorAll("[data-preset]").forEach(btn => {
      btn.onclick = () => {
        const p = PRESETS[Number(btn.dataset.preset)];
        container.querySelectorAll("[data-preset]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
        applyPreset(p);
      };
    });
    Object.values(els).forEach(el => { el.oninput = evaluate; el.onchange = evaluate; });

    container.querySelector("#tb-save-twin").onclick = () => {
      const rod = RODS[els.rod.value];
      const saved = globalThis.alongwaterAI?.saveTackleTwin?.({
        rodPower: els.rod.value,
        rodMin: rod.min,
        rodMax: rod.max,
        reel: REELS[els.reel.value].label,
        peGou: Number(els.pe.value),
        leaderLb: Number(els.lead.value),
        typicalLureG: Number((Number(els.lure.value) / 10 + Number(els.extra.value) / 10).toFixed(1)),
        updated: Date.now()
      });
      container.querySelector("#tb-baseline").textContent = saved
        ? "已保存到「我的装备档案」！现在你在鱼竿实验、出钓复盘和 AI 教练中都会自动带入这套真实装备参数。"
        : "已在当前页面生效（浏览器禁用了本地存储）。";
    };
    container.querySelector("#tb-load-twin").onclick = () => {
      const twin = globalThis.alongwaterAI?.getTackleTwin?.();
      if (!twin) {
        container.querySelector("#tb-baseline").textContent = "还没有保存个人装备档案。可以先在上方选配后点保存，或前往「AI 拍装备实验室」拍竿身铭文自动建档。";
        return;
      }
      if (RODS[twin.rodPower]) els.rod.value = twin.rodPower;
      if (twin.peGou) els.pe.value = String(twin.peGou);
      if (twin.leaderLb) els.lead.value = String(twin.leaderLb);
      activeBaseline = `已载入你的个人装备档案：${twin.rodModel || twin.rodPower + " 竿"}（${twin.rodMin}–${twin.rodMax} g），PE ${twin.peGou || "—"} 号。`;
      evaluate();
    };

    applyPreset(PRESETS[1]);
    return () => {};
  }

  function render(host, labId) {
    if (!labId) return renderHub(host);
    host.innerHTML = navMarkup(labId);
    const body = host.querySelector(".lab-body");
    if (labId === "cast") return renderCastLab(body);
    if (labId === "rod-reel") return renderRodReelLab(body);
    if (labId === "rigs") return renderRigLab(body);
    if (labId === "contact") return renderContactLab(body);
    if (labId === "tackle") return renderTackleLab(body);
    if (labId === "vision" && globalThis.alongwaterAI?.renderVisionLab) return globalThis.alongwaterAI.renderVisionLab(body);
    return renderHub(host);
  }

  return { render, LAB_LIST };
})();
