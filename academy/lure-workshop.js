// Original schematic artwork for Volumes 6 and 8 workshop expansion.
// Official tackle specifications and field references are cited per lesson.
(() => {
  const ink = "#214947", teal = "#277775", orange = "#cf8255", gold = "#f3bb66";
  const metal = "#adc0bd", lead = "#829793", lip = "#bbdad2", weed = "#598f6e", bedColor = "#889882", warn = "#b84c3a";
  const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const path = (d, color = ink, width = 3, fill = "none", extra = "") =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
  const dash = (d, color = "#418e91", width = 3, pattern = "6 5") =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${pattern}" fill="none" stroke-linecap="round"/>`;
  const label = (x, y, value, size = 16, color = ink) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-family="system-ui, sans-serif" fill="${color}">${esc(value)}</text>`;
  const ring = (x, y, r, color = ink, width = 2.5) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  const dot = (x, y, r, color = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
  const at = (x, y, scale, shapes, rot = 0) =>
    `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ""} scale(${scale})">${shapes}</g>`;
  const waterLine = (y = 36) => path(`M8 ${y}Q50 ${y - 4} 94 ${y}T182 ${y}T270 ${y}T392 ${y}`, teal, 3);
  const lakeBed = (y = 148) => path(`M8 ${y}Q98 ${y - 8} 196 ${y}T392 ${y - 2}`, bedColor, 4);
  const grass = (x, y) =>
    path(`M${x} ${y}q-8 -16 -3 -28m14 28q-3 -20 6 -31m12 31q3 -22 10 -32`, weed, 3.5);
  const view = (name, theory, caption, illustration) => ({
    name,
    theory,
    caption,
    art: () => `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(caption)}" viewBox="0 0 400 180"><rect width="400" height="180" rx="12" fill="#fbf3dc"/>${illustration}</svg>`
  });
  const answer = (text, feedback, correct = false) => ({ label: text, feedback, correct });
  const source = (text, url) => ({ label: text, url });

  // --- Shared structural lure & rig primitives ---
  function treble(x, y, s = 1) {
    return at(x, y, s, path("M0 0v13q7 9 11 -3M0 13q-7 9 -11 -3M0 13v5", ink, 2.2));
  }
  function crankBody(deepLip = true) {
    const bill = deepLip
      ? path("M-34 8L-64 25l8 5L-22 14Z", ink, 2.5, lip)
      : path("M-34 7L-49 18l6 4L-25 12Z", ink, 2.5, lip);
    return bill
      + path("M-36 0Q-14 -24 26 -14Q46 -8 52 2Q38 14 14 15Q-18 16 -36 0Z", ink, 3, gold)
      + dot(-21, -4, 3, ink) + ring(deepLip ? -56 : -45, deepLip ? 22 : 16, 3.5, ink, 2)
      + treble(2, 15, 0.9) + treble(51, 3, 0.85);
  }
  function vibBody() {
    return path("M-40 4L-24 -18Q6 -22 46 -3Q32 16 -8 17Q-30 17 -40 4Z", ink, 3, "#e4b86b")
      + path("M-40 4L-24 -18", warn, 4)
      + ring(-8, -19, 4, ink, 2.5)
      + dot(-25, -2, 3, ink)
      + dot(4, -3, 2.5, "#7e5534") + dot(12, 2, 2.5, "#7e5534") + dot(20, -1, 2.5, "#7e5534")
      + treble(0, 17, 0.9) + treble(44, -2, 0.85);
  }
  function popperBody() {
    return path("M-42 -14Q-32 0 -42 14L-26 12Q6 15 44 4Q28 -14 -26 -12Z", ink, 3, "#f1c26b")
      + path("M-42 -14Q-32 0 -42 14", warn, 3.5)
      + ring(-39, 0, 3.5, ink, 2) + dot(-24, -4, 3, ink)
      + treble(-2, 13, 0.85)
      + path("M44 4l18 -5m-18 5l20 3m-20 -3l16 10", orange, 2.5)
      + treble(45, 5, 0.85);
  }
  function pencilBody() {
    return path("M-48 0Q-20 -11 28 -9Q48 -6 52 0Q48 8 28 10Q-20 12 -48 0Z", ink, 3, "#d8e3da")
      + path("M-26 9Q8 13 38 7", teal, 2.5)
      + dot(32, 3, 5, lead)
      + ring(-51, 0, 3.5, ink, 2) + dot(-34, -2, 2.5, ink)
      + treble(-2, 10, 0.8) + treble(51, 1, 0.8);
  }
  function metalJig(tailHeavy = false) {
    const cogX = tailHeavy ? 26 : 0;
    return path("M-46 0Q-14 -14 32 -9L48 0L32 9Q-14 14 -46 0Z", ink, 3, metal)
      + path("M-32 -3Q0 -8 34 -2", "#f9f6e3", 3)
      + ring(-50, 0, 3.5, ink, 2) + ring(51, 0, 3.5, ink, 2)
      + path("M-48 2q-6 14 8 18q9 2 8 -8", ink, 2.5)
      + dot(cogX, 0, 5.5, warn);
  }
  function paddleTail() {
    return path("M-58 -2Q-28 -16 14 -8L42 -3L54 -13L58 13L42 4L14 9Q-28 15 -58 2Z", ink, 2.8, orange)
      + path("M-34 -10v20m11 -19v19m11 -18v18m11 -16v16", "#9a5735", 2)
      + path("M54 -13L58 13", warn, 4);
  }
  function curlyTail() {
    return path("M-56 -2Q-34 -14 -4 -8L4 -6Q24 -22 46 -10Q62 2 38 14Q24 19 32 5Q38 -4 18 -2L-4 8Q-34 13 -56 2Z", ink, 2.8, "#d98d54")
      + path("M-38 -8v16m10 -16v16m10 -15v15", "#9a5735", 2);
  }
  function crawBody() {
    return path("M-52 0Q-34 -13 -8 -10L6 -8Q-2 -14 16 -24Q42 -28 52 -14Q34 -10 22 -4Q34 4 52 14Q42 28 16 24Q-2 14 6 8L-8 10Q-34 13 -52 0Z", ink, 2.8, "#b7633b")
      + path("M-34 -8v16m10 -17v18m10 -17v18", "#7d3d22", 2);
  }
  function spinnerbait(colorado = true) {
    const blade = colorado
      ? path("M22 -42Q46 -56 54 -34Q46 -12 22 -26Z", ink, 2.5, gold)
      : path("M18 -38Q48 -52 68 -34Q48 -18 18 -30Z", ink, 2.5, "#e6ecf0");
    return path("M-48 0L8 -34L22 -34M-48 0L-8 18", ink, 3)
      + ring(-50, 0, 4, ink, 2.5)
      + path("M-12 18Q2 4 16 14Q6 29 -12 18Z", ink, 2.5, lead)
      + path("M14 15h24q14 0 12 -14l-7 3", ink, 3)
      + path("M12 12l34 -4m-34 8l38 3m-38 3l34 11m-30 -6l30 16", orange, 3)
      + blade;
  }
  function skirtedJig(trimmed = false) {
    const guard = trimmed
      ? path("M-12 4L26 -15m-36 20L29 -10", "#3a4d47", 2.5)
      : path("M-12 4L24 -22m-34 27L28 -16m-36 22L26 -10", "#3a4d47", 3.2);
    return path("M-32 8Q-18 -6 -2 4Q-8 20 -32 8Z", ink, 3, lead)
      + ring(-24, -1, 4, ink, 2.5)
      + path("M-2 10h24q16 0 14 -18l-8 4", ink, 3.5)
      + guard
      + path("M-4 6l40 -8m-40 12l44 2m-44 6l40 12m-36 -6l34 18", "#70563f", 3);
  }
  function chatterBait() {
    return path("M-52 -16L-36 -22L-26 -4L-36 16L-52 10L-58 -4Z", ink, 2.8, metal)
      + ring(-52, -4, 3.5, ink, 2)
      + path("M-26 -4L-18 0", warn, 3.5)
      + path("M-20 4Q-6 -10 10 2Q4 18 -20 4Z", ink, 2.8, lead)
      + path("M10 6h24q15 0 13 -16l-7 4", ink, 3.2)
      + path("M6 2l42 -6m-42 10l46 2m-46 5l42 11m-38 -5l36 15", teal, 3);
  }
  function stickWorm(len = 100, color = orange) {
    return path(`M0 0Q${len * 0.25} -4 ${len * 0.5} 0T${len} 0`, color, 13)
      + path(`M${len * 0.15} -3v6m${len * 0.15} -6v6m${len * 0.15} -6v6m${len * 0.15} -6v6m${len * 0.15} -6v6`, "#8f4f30", 1.8);
  }
  function ewgHook(x, y, buried = 0) {
    // buried: 0 = exposed/texposed, 1 = deep buried
    const tipY = buried ? y + 4 : y - 5;
    return ring(x - 6, y, 4, ink, 2.2)
      + path(`M${x - 2} ${y}h9l4 9l6 -3L${x + 26} ${y + 22}H${x + 56}Q${x + 70} ${y + 22} ${x + 65} ${y + 6}L${x + 52} ${tipY}`, ink, 3);
  }
  const bullet = (x, y, s = 1) =>
    at(x, y, s, path("M-16 0Q-2 -14 14 -8v16Q-2 14 -16 0Z", ink, 2.2, lead));
  const freeWeight = (x, y, s = 1) =>
    at(x, y, s, ring(0, -14, 4, ink, 2.2) + path("M-5 -10L-8 10Q0 18 8 10L5 -10Z", ink, 2.2, lead));

  // --- Official / authoritative sources ---
  const srcDT = source("Rapala · DT 系列各型号浮性与参考潜深", "https://www.rapala.fi/eu_fi/dt-dives-to-series");
  const srcRippin = source("Rapala · Rippin' Rap 无舌板振动饵规格", "https://www.rapala.com/us_en/rippin-rap");
  const srcPop = source("Rapala · Skitter Pop 波爬结构与规格", "https://www.rapala.com/us_en/skitter-pop");
  const srcSkitterV = source("Rapala · Skitter V 铅笔 V 形船底说明", "https://www.rapala.com/us_en/skitter-v");
  const srcJigging = source("Major Craft · Jigpara Short 中重心岸抛铁板", "https://www.majorcraft.co.jp/lure/jps/");
  const srcKeitech = source("Keitech · Swing Impact FAT 桨尾动作与滚身", "https://keitech.co.jp/pages/57/");
  const srcChatter = source("Bassmaster · Davis 谈初代 ChatterBait 六角板", "https://www.bassmaster.com/gear/news/lets-chat-about-chatterbaits/");
  const srcBlades = source("Bassmaster · 科罗拉多片与柳叶片的振感与升力", "https://www.bassmaster.com/how-to/news/get-more-from-your-spinnerbaits/");
  const srcWeedguard = source("Wired2Fish · Greg Hackney 示范剪疏防草刷", "https://www.wired2fish.com/tackle-tips/make-skirted-bass-fishing-jigs-better-with-these-modifications");
  const srcVmcInline = source("VMC · 7237 硬饵替换用单钩", "https://www.rapala.com/us_en/7237-inline-single-1x");
  const srcSenko = source("Yamamoto · 5 英寸高含盐 Senko 无铅规格", "https://www.yamamotobaits.com/products/5-senko");
  const srcFreeRig = source("Bassmaster · 自由钓组圆环及松线分离", "https://www.bassmaster.com/how-to/news/free-rig-insights/");
  const srcTRD = source("Ned Kehde · Finesse TRD 与蘑菇头钩的搭配与操控", "https://www.bassmaster.com/gear/news/the-real-ned-rig-please-step-forward/");
  const srcVmcNeko = source("VMC · NK Neko 专用钩", "https://www.rapala.com/us_en/nk-neko");
  const srcVmcHalfMoon = source("VMC · HMWW 端部插铅", "https://www.rapala.com/us_en/hmww-half-moon-wacky-weight");
  const srcHooks = source("Bassmaster · 常见路亚钩型与防挂选配", "https://www.bassmaster.com/go-outside-category/news/five-hooks-you-need-for-bass-fishing/");

  (globalThis.academyLessons ||= []).push(
    // ===================== VOLUME 6: LURES =====================
    {
      id: "lure-crank-vib",
      volume: 6,
      name: "摇滚 Crank 与振动 VIB",
      title: "同样宽身摇摆，舌板和平额差在哪里？",
      lead: "把一只带大舌板的摇滚 Crank 和一只无舌板、系线环在背上的 VIB 并排放在桌上。看清受水面和系线点，就能预判它们在浅水里谁会撞障回浮、谁会停收直沉。",
      cards: ["lure"],
      sources: [srcDT, srcRippin],
      steps: [
        {
          name: "看受水部位",
          title: "舌板在下巴，平额在脑门：水推着哪里动？",
          body: "Crank 靠前端舌板受水下潜并大幅左右摆动；VIB 没有舌板，靠平直的前额受水和背部系线环形成高频细振。切换负例，看收速不足时 VIB 为什么只拖不振。",
          views: [
            view(
              "摇滚 Crank（带舌板）",
              "以 Rapala DT 系列为例，薄聚碳酸酯舌板配合轻木高浮身，收线时水流压住舌板把饵带向标称深度（如 DT06 约 1.8 m），停收后浮力让饵上浮。舌板尺寸和角度直接影响下潜倾角与摆幅。",
              "舌板在头部下方，系线环在嘴端或舌板上。水流压过舌板产生下潜与摇摆。",
              at(215, 84, 1.35, crankBody(true))
                + dash("M65 86L122 104", teal, 2.5) + label(82, 74, "水流压舌板", 14, teal)
                + label(200, 160, "舌板决定下潜倾角与摆幅")
            ),
            view(
              "振动 VIB（无舌板）",
              "以 Rapala Rippin' Rap 为例，饵体窄高无舌板，系线环设在背部上方。牵引时平额切水把重心拉稳，内置响珠与高频细振同步传回竿尖；因自身为沉水型，泳层随读秒和收速变化，没有固定下潜上限。",
              "红线标出平额受水面，系线环位于背部。内置响珠随高频振动发声。",
              at(210, 88, 1.4, vibBody())
                + path("M199 61L155 28", teal, 2.5) + label(118, 42, "背部系线环", 14, teal)
                + label(200, 160, "无舌板 · 靠平额切水高频振动")
            ),
            view(
              "负例：慢收拉不起振感",
              "水相对饵体的流速太低时，有些振动饵难以起振；松线也会让手上感觉变弱。先在看得见饵的水边慢慢提速，分辨饵真的不起振，还是线没绷起来。",
              "负例：收速过慢时 VIB 失去平额受水，振感消失且腹部三本钩贴底拖挂。",
              lakeBed(132) + at(220, 114, 1.15, vibBody())
                + path("M211 92L95 72", warn, 2.5)
                + label(200, 162, "负例：速度不足 → 无振感且腹钩拖底", 15, warn)
            )
          ],
          question: "从杂物盒里摸出一只无舌板、系线环在背上的沉水硬饵，它最可能属于哪类结构？",
          answers: [
            answer("振动 VIB，应先在浅水试出起振速度并控制沉底读秒", "对。无舌板 + 背部系线环 + 平额受水是 VIB 的典型结构，泳层靠读秒与收速控制。", true),
            answer("浅潜 Crank，只要匀速收线就会停在固定深度", "Crank 靠舌板控制下潜深度；这只无舌板沉水饵会随停顿继续下沉。")
          ]
        },
        {
          name: "浅水撞障与停收对照",
          title: "前方有一块石头，同样停收时两只饵会去哪？",
          body: "在能看清的碎石旁留出余量。把浮水 Crank 和沉水 VIB 依次拉到同一位置，停收相同时间，比较谁上浮、谁下沉。",
          views: [
            view(
              "Crank 撞石停收",
              "浮水摇滚 Crank 下潜时呈俯首姿态，长舌板先碰到石块或树枝，挡开腹钩并产生弹偏；此时立刻停收，浮力会把饵向上带离障碍。这是浅中层碎石与倒木区使用浮水 Crank 的核心条件。",
              "舌板先触石面，停收后浮力将饵托起，减少三本钩直接挂石。",
              waterLine(30) + lakeBed(148)
                + path("M170 148Q195 112 230 148Z", ink, 2.5, "#a4b0a2")
                + dash("M70 72Q130 96 178 122", teal, 2.5)
                + dash("M178 122Q225 96 268 74", orange, 3)
                + at(276, 72, 0.72, crankBody(true), -16)
                + label(200, 170, "舌板挡钩 → 停收上浮绕障")
            ),
            view(
              "VIB 停收下沉",
              "沉水 VIB 没有前端舌板护钩，停收后会带着摇摆直接下沉（Rippin' Rap 具有飘落泳姿）。在明水斜坡或草顶上方做“抽起—飘落”很有效，但在乱石缝里停收极易让裸露三本钩卡死。",
              "无舌板护钩，停收后向石缝飘落，易挂底但适合明水阶梯搜索。",
              waterLine(30) + lakeBed(148)
                + path("M170 148Q195 112 230 148Z", ink, 2.5, "#a4b0a2")
                + dash("M78 68L178 68Q218 82 240 124", warn, 3)
                + at(246, 126, 0.72, vibBody(), 20)
                + label(200, 170, "停收即下沉 · 乱石区防挂能力弱", 15, warn)
            ),
            view(
              "浅水对照实验",
              "在同一段清浅水中选一个能看清的位置。先用同一条线观察浮水 Crank 停收后的上浮，再观察沉水 VIB 的下落。保持停顿时间相同，另记触底所需时间。",
              "浅水对照：先记浮水 Crank 回浮距离，再测沉水 VIB 的读秒触底节奏。",
              waterLine(30) + lakeBed(146)
                + dash("M70 116Q128 84 185 68", teal, 3) + label(126, 62, "Crank 停收↑", 14, teal)
                + dash("M215 68Q265 95 310 132", orange, 3) + label(285, 62, "VIB 停收↓", 14, orange)
                + label(200, 170, "同水深同线组 · 单独比较停收方向")
            )
          ],
          question: "水底布满 1 米深的碎石堆，你想贴近石面搜鱼又尽量少挂底，先拿哪只做浅水试探？",
          answers: [
            answer("换重型 VIB 贴底慢拖并反复长停顿", "VIB 无舌板且停收下沉，在碎石堆慢拖停顿很容易把腹钩卡进石缝。"),
            answer("选下潜范围与实际水深相配的浮水 Crank，接近碎石先观察回浮", "图中浮水型号停收后能上升。舌板和回浮可能帮它避开障碍，但钩仍可能挂石。", true)
          ]
        }
      ]
    },
    {
      id: "lure-topwater-jig",
      volume: 6,
      name: "水面饵与金属铁板",
      title: "水面波爬、铅笔和金属铁板，动作从哪来？",
      lead: "水面饵贴着水皮制造水花或折线轨迹，金属铁板则靠高密度远投并借重心控制落姿。这四类结构都省去了潜泳舌板，操作节奏直接决定它们像不像猎物。",
      cards: ["lure", "cast-cycle"],
      sources: [srcPop, srcSkitterV, srcJigging, source("Major Craft · Jigpara Jet 尾重心岸抛铁板","https://www.majorcraft.co.jp/lure/jps-jet/")],
      steps: [
        {
          name: "水面波爬与铅笔",
          title: "都是浮在水面的硬饵，为什么要换抽竿节奏？",
          body: "波爬靠凹口瞬间撞水发声，适合“短抽—停顿”；铅笔靠尾重心和船底轮廓，在有节奏的“抽—松线”里走出左右 Z 字。点开负例，看铅笔匀速直收会发生什么。",
          views: [
            view(
              "波爬 Popper（凹口推水）",
              "以 Rapala Skitter Pop 为例，前端塑料凹唇配合轻木浮身，短促抽竿时凹口兜住表层水推出水花与闷响，停顿后尾部羽饰三本钩仍在水中轻晃。适用条件：水面较平或微浪、鱼愿上浮攻击的时段。",
              "前端凹口撞水喷溅，抽停节奏比连续快收更容易看清水花与停顿效果。",
              waterLine(92) + at(215, 90, 1.3, popperBody())
                + path("M154 78q-14 -16 -26 -8m24 14q-18 -8 -30 4", teal, 2.5)
                + label(112, 62, "凹口撞水花", 14, teal)
                + label(200, 162, "短抽发声 + 停顿留饵")
            ),
            view(
              "铅笔 Pencil（尾重溜狗）",
              "以 Rapala Skitter V 为例，尾部配重利于远投并让饵静止时尾沉头翘，V 形船底切水迅速。每次轻抽竿尖后立刻回送半拍松线，饵头才会借惯性左右交替滑出“溜狗（Walk-the-Dog）”折线。",
              "俯视折线示意：抽竿后立刻给松线，尾重心铅笔才会左右滑出 Z 字。",
              path("M20 90H380", "#d9d2ba", 2)
                + dash("M330 90L265 56L205 122L145 56L85 112", teal, 3)
                + at(195, 92, 0.85, pencilBody(), -24)
                + label(200, 162, "有节奏的“抽—松线”走出 Z 字轨迹")
            ),
            view(
              "负例：铅笔匀速直收",
              "铅笔没有舌板也没有凹口。若像米诺一样绷紧鱼线匀速直收，水面只拖出一条笔直水纹，既没有左右折返也没有停顿诱惑。在岸边浅水练铅笔时，先紧盯饵头，确认每抽一下都转向另一侧。",
              "本例绷线直收只留下直线水痕，观察抽后回送能否增加横移。",
              waterLine(92) + dash("M340 92H70", warn, 3)
                + at(210, 92, 1.1, pencilBody())
                + label(200, 162, "负例：缺松线节拍 → 笔直硬拖无摆动", 15, warn)
            )
          ],
          question: "在岸边浅水试抛一只铅笔，抽竿时它只是笔直往前窜，不肯左右摆头。先检查哪件事？",
          answers: [
            answer("每次抽竿后是否立刻向前送一点松线，让饵头有转弯余地", "对。铅笔转向靠抽后那一瞬的松线滑行，线一直绷死就会把它拉成直线。", true),
            answer("把铅笔换成更重的铁板，因为水面饵都需要高速直收", "波爬和铅笔都靠停顿或松线节奏出动作，高速直收反而不利。")
          ]
        },
        {
          name: "铁板的重心与落姿",
          title: "两块同重的岸抛铁板，为什么一块平飘、一块直坠？",
          body: "高密度金属让铁板抗风远投，但水下表现主要看重心位置与扁平截面。中重心松线时水平飘落反光，尾重心则像箭一样远投快沉。比较两种落姿和浅滩盲沉的负例。",
          views: [
            view(
              "中重心铁板（平飘）",
              "重心落在饵身中段且侧面较宽的铁板，抽起后松线会横向翻摆、缓慢飘落，适合中层慢搜或让鱼在下落瞬间截口。岸边清浅水可直接目视它松线后的翻身节奏。",
              "红点为中重心：松线后呈水平晃动飘落，下落速度较缓。",
              waterLine(28) + lakeBed(152)
                + dash("M110 56Q165 82 225 94T315 128", teal, 3)
                + at(205, 86, 1.1, metalJig(false), 12)
                + label(200, 170, "中重心 · 水平翻摆飘落")
            ),
            view(
              "尾重心铁板（快沉远投）",
              "靠尾配重的岸抛铁板如 Jigpara Jet 优先追求飞行稳定。沉速还要看截面、总重和线的牵引。图中画的是一枚紧凑铁板松线时尾部先下的实例。",
              "红点标出偏尾重心；能否及时到达目标层，还要用实物试沉。",
              waterLine(28) + lakeBed(152)
                + dash("M120 48Q175 88 215 142", orange, 3)
                + at(190, 96, 1.1, metalJig(true), 48)
                + label(200, 170, "尾重心 · 偏尾重心利于飞行稳定")
            ),
            view(
              "负例：浅滩盲等触底",
              "浅石滩留给铁板下落的距离很短。按深水的等待时间停放，钩可能进入石缝。先在平坦、看得见底的地方试出沉速，进浅障碍区时提前开始控饵。",
              "负例：高密度铁板在浅乱石区长松线，很快沉底卡钩。",
              waterLine(28) + lakeBed(142)
                + grass(220, 142) + grass(255, 142)
                + dash("M125 46L228 134", warn, 3)
                + at(234, 134, 0.95, metalJig(true), 52)
                + label(200, 170, "负例：浅水长松线 → 铁板直扎障碍", 15, warn)
            )
          ],
          question: "顶风站在深水防波堤，需要把饵投远并尽快压过表层急流，哪类铁板结构更对路？",
          answers: [
            answer("轻木浮水波爬，因为体积大更抗风", "轻木浮水饵密度低，顶风抛距短，也无法下沉切过表层急流。"),
            answer("尾重心铁板，兼顾逆风稳定飞行与快速切流下沉", "对。尾重心减少空中翻转且下沉更快，但到浅水区要及时缩短读秒。", true)
          ]
        }
      ]
    },
    {
      id: "lure-soft-shapes",
      volume: 6,
      name: "软饵三型：桨尾、卷尾与虾形",
      title: "都是软塑料，尾巴形状怎样改变水阻和动作？",
      lead: "软饵自身没有舌板，动作来自柔软尾部的受水面积与厚度。把桨尾、卷尾和虾形摆在一起，再放到脚边浅水里用同样慢速拖行，差别一眼可见。",
      cards: ["lure"],
      sources: [srcKeitech, srcHooks],
      steps: [
        {
          name: "尾巴与附肢怎样动",
          title: "推水、轻摆还是减速滑落？先看尾端造型",
          body: "桨尾有厚实的 T 形尾掌，需要一定水流推开才踢动；卷尾是一片极薄的镰刀弯尾，微弱牵引就能摆动；虾形靠一对宽螯制造阻力，下沉更慢并在触底时撑开轮廓。",
          views: [
            view(
              "桨尾（Paddle Tail）",
              "以 Keitech Swing Impact FAT 为例，带螺纹的饵身配合宽大 T 形尾掌。平收时水流顶住尾掌左右交替踢水，并带动饵身微滚；尾掌会不会摆起来要用自己的钩和收速验证。",
              "红线处为迎水尾掌。平收时尾掌推水摆动，适合均匀搜索中下层。",
              at(200, 88, 1.5, paddleTail())
                + dash("M296 68Q316 88 296 108", teal, 2.5)
                + label(200, 160, "T 形尾掌推水踢动 · 适合均匀平收")
            ),
            view(
              "卷尾（Curly Tail）",
              "薄而柔软的弯尾在水流中会舒展并摆动。不同材料、尾厚和装钩方式会改变起摆的速度；慢收前先在岸边观察自己的样品。",
              "注意弯尾是否随水流舒展开，在低速和稍快两次牵引中比较。",
              at(200, 88, 1.5, curlyTail())
                + dash("M278 60Q305 85 275 112", orange, 2.5)
                + label(200, 160, "薄镰刀尾 · 低速也能轻松启动")
            ),
            view(
              "虾形（Craw）",
              "宽大的双螯与侧须显著增大迎水面积，使整饵在跳底后的下落阶段减速并产生拍水阻力，触底时双螯受水或浮力支撑呈现防御轮廓。常搭配德州、自由钓组或作裙摆 Jig 拖尾。",
              "双螯提供额外水阻与轮廓，擅长跳底慢落和贴底短距拖停。",
              at(200, 88, 1.45, crawBody())
                + dash("M285 60L310 52M285 116L310 124", teal, 2.5)
                + label(200, 160, "双螯增阻减速 · 适合跳底与障碍搜底")
            )
          ],
          question: "要在草缘慢速平收，怎样从盒里的卷尾、桨尾、虾形中选出一条？",
          answers: [
            answer("先试一条薄而柔软的卷尾，再看它能否在预定收速下摆动", "弯尾可以低速起摆；最灵敏的也可能是另一个型号，实际试游更可靠。", true),
            answer("越大越厚的双螯虾形，因为螯大所以平收阻力小", "宽双螯阻力更大，更适合跳底慢落而非低阻力平收。")
          ]
        },
        {
          name: "浅水低速与装歪对照",
          title: "软饵下水像螺旋桨一样转圈，是饵坏了吗？",
          body: "很多时候问题不在软饵，而在穿钩不直。把同一条桨尾软饵分别穿直和穿歪，在脚边浅水里平收 2 米对比，再顺便测出它刚好起摆的最低收速。",
          views: [
            view(
              "装直对称游动",
              "从上方和侧面确认钩柄沿中轴、软饵没有挤皱。桨尾会带动一些自然滚身；持续整圈旋转、线被拧紧才值得检查装配。",
              "尾掌能持续踢动，饵身可轻微滚摆，观察是否整圈打转。",
              at(198, 86, 1.35, paddleTail())
                + path("M110 86H196q16 0 14 -16", ink, 3.5)
                + dash("M65 86H106", teal, 2.5)
                + label(200, 162, "中轴对齐 · 看尾摆与整圈旋转")
            ),
            view(
              "负例：穿偏导致旋转",
              "如果软饵在钩柄上被挤皱或偏出中轴，弯曲的饵身就会像螺旋桨叶片一样迎水旋转，不但动作失真，还会把鱼线拧成麻花。发现打转应立刻退钩重穿，不要硬钓。",
              "负例：软饵穿皱偏轴，收线时整条饵绕轴狂转并严重拧线。",
              at(198, 88, 1.3, paddleTail(), -14)
                + path("M110 86H192q16 0 14 -16", warn, 3.5)
                + path("M272 54A28 28 0 1 1 256 116", warn, 2.5)
                + label(200, 162, "负例：穿钩歪斜 → 整饵打转且拧线", 15, warn)
            ),
            view(
              "浅水慢速对比",
              "在同一铅头和同一段水里，分别把卷尾与桨尾由慢到快牵引。记下各自开始稳定摆动的速度。不同大小和材质的样品可能改变先后顺序。",
              "同铅头钩、同路线慢收：对比卷尾与桨尾开始规律摆动的最低速度。",
              waterLine(30)
                + at(145, 76, 0.8, curlyTail()) + label(275, 80, "慢速已摆尾", 15, teal)
                + at(145, 126, 0.8, paddleTail()) + label(285, 130, "比较尾掌起摆时机", 15, orange)
                + label(200, 166, "浅水 2 米试收 · 先找起泳阈值")
            )
          ],
          question: "刚装好的桨尾软饵一收线就绕着主线打转，下一分钟最先做什么？",
          answers: [
            answer("加一只更大的铅坠把转速压住", "加铅不能修正偏心外形，反而会让你继续把鱼线拧坏。"),
            answer("把软饵拉出水面检查是否穿皱偏轴，重新顺直穿钩再试", "对。穿偏是软饵打转最常见的原因，先排除装配误差再判断其他因素。", true)
          ]
        }
      ]
    },
    {
      id: "lure-wire-skirt",
      volume: 6,
      name: "复合亮片、裙摆 Jig 与振动板",
      title: "钢丝臂、防草刷和六角舌板，分别解决什么问题？",
      lead: "这三类饵都带着飘动的裙丝，但前端结构完全不同：复合亮片靠上方叶片旋闪，裙摆 Jig 靠防草刷钻障碍，振动板把六角金属片直接连在铅头前面猛烈震动。",
      cards: ["lure"],
      sources: [srcChatter, srcBlades, srcWeedguard],
      steps: [
        {
          name: "拆开三种复合结构",
          title: "三只都有裙丝，先找它最前端的机关",
          body: "分别观察金属丝臂、倾斜的纤维防草刷，以及直连铅头的六角金属板。前部机关决定了它擅长平收巡航、障碍跳底，还是强振搜索。",
          views: [
            view(
              "复合亮片（Spinnerbait）",
              "L 形或 V 形钢丝臂把旋转叶片架在钩的斜上方，下臂装铅头、裙丝和朝上的单钩。钢丝臂在通过树枝和稀疏水草时充当保险杠，适合大面积平收或慢滚搜索。",
              "上臂挂旋转叶片，下臂挂裙丝与朝上单钩，钢丝臂帮助拨开稀疏障碍。",
              at(198, 94, 1.3, spinnerbait(true))
                + label(200, 162, "钢丝臂护钩 + 独立叶片旋闪")
            ),
            view(
              "裙摆 Jig（Skirted Jig）",
              "配重铅头 + 硅胶裙丝 + 朝上粗钩，前方有一束倾斜的纤维防草刷遮挡钩尖。它本身不靠平收出强振，而是搭配虾形等拖尾，在倒木、草丛和石堆里跳底、拖停。",
              "倾斜的纤维防草刷护住钩尖，裙丝在停顿触底时蓬松张开。",
              at(192, 92, 1.45, skirtedJig(false))
                + label(200, 162, "铅头 + 纤维防草刷 + 硅胶裙丝")
            ),
            view(
              "振动板（ChatterBait）",
              "以 Z-Man Original ChatterBait 为例，六角形金属板直接与铅头环眼相连（直连结构），平收时水流压迫六角板左右猛摆并撞击铅头，同时带动裙丝高频颤动，兼具强振和半防挂巡航能力。",
              "六角金属板直连铅头，收线时高频左右摆动并向竿尖传回清晰脉冲。",
              at(204, 92, 1.4, chatterBait())
                + dash("M118 66Q108 86 118 106", warn, 2.5)
                + label(200, 162, "六角板直连铅头 · 高频强振与不规则偏移")
            )
          ],
          question: "需要把饵直接投入倒木缝隙到底部轻跳停顿，三种带裙丝结构中哪一种最贴合任务？",
          answers: [
            answer("裙摆 Jig，配纤维防草刷与拖尾在障碍底部短距跳停", "对。裙摆 Jig 的防草刷和紧凑重心专门应对障碍底部短距操控。", true),
            answer("大叶片复合亮片，因为叶片停在底上不动时也会猛烈旋转", "复合亮片的叶片需要水流牵引才起转，原地停顿并非它的防挂强项。")
          ]
        },
        {
          name: "叶片升力与直连振动对照",
          title: "换一片叶子或挂上一丝水草，手感怎么变？",
          body: "在浅水里分别试收科罗拉多圆片与柳叶窄片，感受竿尖的振感和上浮趋势；再看振动板一旦挂上一根草丝后，为什么手感会瞬间发沉、失去节奏。",
          views: [
            view(
              "科罗拉多片 vs 柳叶片",
              "在头重、叶片大小和收速相近时，杯形科罗拉多片通常推水更强，饵也较易往上走。柳叶片较窄，闪光明显、升力较小。选择时同时看振感和实测泳层。",
              "左为圆形科罗拉多片，通常更有振感；右为柳叶片，通常闪光更明显、升力较小。",
              at(112, 86, 0.95, spinnerbait(true)) + label(112, 146, "科罗拉多 · 强振慢搜", 14, orange)
                + at(282, 86, 0.95, spinnerbait(false)) + label(282, 146, "柳叶片 · 强闪快收", 14, teal)
            ),
            view(
              "振动板直连撞击",
              "振动板起振时竿尖会传回规律的“哒哒”高频震动，并偶发不规则侧偏（Hunting）。在浅水做对照时，尝试轻抽竿尖加速半圈，观察它如何瞬间侧切再回正。",
              "六角板受水急摆撞击铅头，手感像规律脉冲；抽竿可触发突然侧偏。",
              at(204, 86, 1.35, chatterBait())
                + path("M118 56q-10 26 0 52m-12 -44q-8 18 0 36", teal, 2.5)
                + label(200, 162, "手感规律脉冲 = 振动板正常工作")
            ),
            view(
              "负例：草丝卡板失振",
              "板的活动连接处卡草后，振感可能变弱或断续。也检查收速、松线和碰底等解释。收回看清卡点，清理后用原速重试。",
              "负例：细草卡住板头连接处，六角板锁死，振动完全消失。",
              at(204, 88, 1.35, chatterBait())
                + path("M142 62q12 22 4 44m14 -40q-6 20 8 42", weed, 4)
                + label(200, 162, "负例：草丝卡住连接环 → 失振发闷", 15, warn)
            )
          ],
          question: "收回振动板到半程时，竿尖原本清晰的脉冲突然变成沉闷死拉，最合理的现场反应是？",
          answers: [
            answer("保持死拉慢拖，因为没振感说明饵已经自动变成软虫", "卡草锁死的振动板既失泳姿又挂着杂物，通常需要清理后再继续。"),
            answer("先放慢并收回检查板和连接环，清理后用原速再试", "若原有脉冲恢复，支持杂物限制摆动这一解释。", true)
          ]
        }
      ]
    },
    {
      id: "lure-color-hooks",
      volume: 6,
      name: "轮廓颜色与单钩替换",
      title: "换色和把三本钩换单钩，各自改变了什么？",
      lead: "把一只透明色硬饵和一只深黑硬饵放到浑水与清水里看轮廓，再把原厂三本钩换成纵眼单钩放回脚边浅水——颜色改变可见度，钩型替换则会直接改写饵的重量和平衡。",
      cards: ["lure", "lure-rating"],
      sources: [srcVmcInline, source("Rapala · Husky Jerk 悬停与配重说明", "https://www.rapala.com/us_en/husky-jerk")],
      steps: [
        {
          name: "先看轮廓剪影，再看颜色",
          title: "清水、浑水和逆光下，鱼先看清哪一个？",
          body: "颜色不是独立魔法，它依赖光线与水体透明度发挥作用。在浅水用肉眼做可见度对照：清水里半透明自然色边缘柔和，把饵放在不同背景前，观察能否看清外缘。",
          views: [
            view(
              "清水自然反光",
              "水体清澈、光线充足时，半透明或银白仿生色会借鳞片反光融入背景，减少近距离惊吓。此时轮廓大小和泳层贴合度往往比夸张涂装更重要。",
              "清水中半透明银白贴近小鱼反光，近看自然不易突兀。",
              '<rect x="24" y="24" width="352" height="114" rx="8" fill="#dfeee9"/>'
                + at(200, 82, 1.25, path("M-46 0Q-14 -18 32 -9L48 0L32 9Q-14 18 -46 0Z", teal, 2.5, "#f5f8f6") + dot(-28, -3, 2.5, ink))
                + label(200, 162, "清水强光 → 自然半透明与细腻反光")
            ),
            view(
              "浑水与逆光剪影",
              "浑水能见度低，或鱼从水下抬头逆光看水面时，细节花纹几乎消失，真正突出的是深色（黑、深紫、深蓝）剪影或高对比亮色。先用实景看水色，再决定选自然色还是强剪影。",
              "浑水或逆光环境下，深色实体形成清晰剪影，比淡色细节更容易被辨认。",
              '<rect x="24" y="24" width="352" height="114" rx="8" fill="#c9bfa0"/>'
                + at(200, 82, 1.25, path("M-46 0Q-14 -18 32 -9L48 0L32 9Q-14 18 -46 0Z", ink, 2.5, "#233635") + dot(-28, -3, 2.5, gold))
                + label(200, 162, "明暗对比 · 留意水色与背景")
            ),
            view(
              "负例：水层不对只换色",
              "若观察到鱼沿底活动而饵一路走在浅层，可以先改变路径或水层。目标鱼究竟能看多远还受浊度和光照影响，单次无口无法断定它没看见。",
              "负例：饵全程走在上层，再怎么换色也够不到底层目标水层。",
              waterLine(30) + lakeBed(146)
                + dash("M55 56H345", warn, 2.5)
                + at(140, 56, 0.5, crankBody(false)) + at(250, 56, 0.5, crankBody(false))
                + path("M265 130q18 -10 38 0q-16 10 -38 0l-12 7 2 -14Z", ink, 2, "#87a39b")
                + label(200, 168, "负例：水层未覆盖 → 连换多色也无效", 15, warn)
            )
          ],
          question: "雨后河水明显变浑，能见度不到 30 厘米，你想让同款摇滚饵更容易被鱼发现，优先怎么调整？",
          answers: [
            answer("先保持水层、饵形和收速，仅改变明暗对比来观察", "这样能单独测试轮廓是否更易被观察。试响珠要另开一组对照。", true),
            answer("换成极度透明的细鳞色，因为越透明越逼真", "能见度极低时半透明配色容易隐没在浑水中，反而不易被察觉。")
          ]
        },
        {
          name: "三本钩换纵眼单钩的平衡代价",
          title: "为了减少挂草和伤鱼把三本钩换单钩，为什么饵浮起来了？",
          body: "用硬饵替换用单钩减少外露尖端时，要检查钩眼与挂点是否匹配，以及钩尖摆动的空间。最后在同一处清水对照原配件的浮沉和游姿。",
          views: [
            view(
              "三本钩原厂配重",
              "硬饵出厂时的浮水、悬停或慢沉姿态，是连同原厂三本钩与路亚环一起调校出来的。以一只悬停米诺为例，原厂两枚三本钩贡献了关键的下坠配重。",
              "记录原配钩环时的平衡状态，作为后续对照。",
              at(200, 82, 1.25, path("M-46 0Q-14 -18 34 -8L50 0Q24 14 -46 4Z", ink, 2.8, gold) + treble(-4, 10, 1) + treble(48, 2, 0.95))
                + label(200, 162, "原厂三本钩 = 既定配重与平衡基准")
            ),
            view(
              "纵眼单钩替换（减重）",
              "VMC 7237 是厂方推荐的硬饵三本钩替换钩。先试装，看它是否能沿饵身纵向自由摆动，再比较新旧钩环的实重。同为一个号数，形状和重量也可以不同。",
              "纵眼单钩眼面与钩弯同向，挂上路亚环端正垂挂；换装后需在浅水复测浮沉。",
              at(198, 78, 1.25, path("M-46 0Q-14 -18 34 -8L50 0Q24 14 -46 4Z", ink, 2.8, gold)
                + ring(-4, 12, 3.5, teal, 2) + path("M-4 16v14q-8 8 -12 -4", teal, 3)
                + ring(50, 4, 3.5, teal, 2) + path("M50 8v14q8 8 12 -4", teal, 3))
                + label(200, 162, "纵眼对齐路亚环 · 减重后须浅水复测")
            ),
            view(
              "负例：用横眼钩导致偏转",
              "图中这枚钩的钩眼与挂点组合不合适，垂下时钩身偏横。检查它摆动时是否挤住饵体或另一枚钩，按具体挂点选替换件。",
              "负例：横眼钩套在路亚环上被迫横歪，破坏泳姿且容易别住饵体。",
              at(198, 78, 1.25, path("M-46 0Q-14 -18 34 -8L50 0Q24 14 -46 4Z", ink, 2.8, gold)
                + ring(-4, 12, 3.5, warn, 2) + path("M-4 16l18 6q8 3 4 -8", warn, 3)
                + ring(50, 4, 3.5, warn, 2) + path("M50 8l16 8q6 4 2 -8", warn, 3))
                + label(200, 162, "负例：横眼钩别歪 → 泳姿偏转易缠饵", 15, warn)
            )
          ],
          question: "把一只悬停米诺的原厂 #6 三本钩换成同号轻线径纵眼单钩后，停收时它开始明显上浮。原因和下一步验证是？",
          answers: [
            answer("纵眼单钩都会让硬饵永远无法下潜，只能改回三本钩", "通过匹配钩重（如升号或加配重贴）可以恢复接近原厂的浮沉平衡。"),
            answer("比较新旧钩环重量和活动空间，在同一水域复测", "上浮与减轻配重相符。选择质量合适且不会互搭的替换件，无需按号数固定换算。", true)
          ]
        }
      ]
    },

    // ===================== VOLUME 8: HOOKS, WEIGHTS & RIGS =====================
    {
      id: "rig-jighead-weightless",
      volume: 8,
      name: "铅头钩与无铅钓组",
      title: "把配重固定在钩头上，还是干脆不加铅？",
      lead: "铅头钩和无铅钓组站在软饵配重的两端：前者把重心锁死在最前端、方便控层和感底，后者不加外挂铅，本例的棒形软饵配钩后仍能慢沉。先在浅水里比清两者的落姿和适用边界。",
      cards: ["lure", "lure-rating"],
      sources: [srcSenko, srcHooks],
      steps: [
        {
          name: "固定重心 vs 零外挂铅",
          title: "入水松线后，谁头朝下钻，谁水平颤沉？",
          body: "比较铅头钩、高含盐无铅软虫，以及低比重软虫强行无铅的负例。注意看重心位置怎样决定软饵是俯冲还是平落。",
          views: [
            view(
              "铅头钩（固定前重心）",
              "配重固定在钩前端，软饵穿好后与铅头一起下落。头重组合通常较容易探底，落角仍随饵形与线的牵引变化。外露单钩经过枝缝容易挂住。",
              "铅头与钩一体，穿直软饵后钩尖朝上外露；入水头先斜沉、触底反馈清晰。",
              waterLine(28) + lakeBed(148)
                + dash("M85 48L188 112", teal, 2.5)
                + at(196, 114, 1.0, dot(0, 0, 10, lead) + ring(0, -13, 3.5, ink, 2) + path("M8 0h44q14 0 12 -14", ink, 3) + at(10, 0, 0.85, stickWorm(95)), 24)
                + label(200, 170, "前重心一体 · 控层稳但外露钩易挂草")
            ),
            view(
              "无铅钓组（含盐水平慢沉）",
              "以 5 英寸 Yamamoto Senko 为例，厂方描述它在无铅装配下能缓慢颤沉。用同一枚钩在熟悉水深试落，记录自己的到层时间；钩重、线和水流都会影响结果。",
              "仅配曲柄钩、不加外挂铅，高含盐软虫水平慢落并伴随细微抖动。",
              waterLine(28) + lakeBed(148)
                + dash("M140 52v72", teal, 2.5) + dash("M250 52v72", teal, 2.5)
                + at(148, 92, 0.95, stickWorm(105) + ewgHook(2, 0, 0))
                + label(200, 170, "零外挂铅 · 本例缓慢颤沉")
            ),
            view(
              "负例：低比重软虫无铅浮水",
              "正浮力软饵加上钩后，整组仍可能下沉。若要慢搜中下层，先观察这套钩饵是否在可用时间内到层；本例里的轻钩搭配让它停在水面附近。",
              "这条软虫配这枚轻钩仍靠近水面，无法按预期搜索下层。",
              waterLine(54) + lakeBed(148)
                + at(150, 56, 0.95, stickWorm(100, "#e9b678") + ewgHook(2, 0, 0))
                + path("M200 72v18", warn, 2.5) + label(200, 106, "难以靠自重下沉", 14, warn)
                + label(200, 168, "负例：轻浮软虫不具备无铅下沉条件", 15, warn)
            )
          ],
          question: "手里有一包正浮力软虫和一包 5 英寸高含盐软虫，想做无铅水平慢沉实验，先选哪一包？",
          answers: [
            answer("先试可无铅慢沉的 Senko，并带实际使用的钩试落", "有无额外铅只描述装配。能否慢沉还取决于整套钩饵的重量、浮力和水阻。", true),
            answer("只凭软饵写着正浮力就认定整组一定慢沉", "钩会增加重量，实际下落仍需测试。")
          ]
        },
        {
          name: "浅水风流对照实验",
          title: "静水里好用的无铅，为什么一起风就找不到底？",
          body: "风会把飘在水面的鱼线吹成大弧线（风肚），水流也会把轻饵冲偏。对比静水浅滩和起风水面，理解什么时候该从无铅换回铅头钩或加铅。",
          views: [
            view(
              "静水浅滩：无铅慢落",
              "在无明显风流的浅水，线的入水点相对容易观察。先目视饵实际触底时的线形变化，再决定更远处看见同样变化能支持什么推测。",
              "无风浅水时线迹干脆，盯着水面线动就能观察无铅软虫的慢落与停底。",
              waterLine(36) + lakeBed(142)
                + path("M40 22Q145 34 215 98", teal, 2.5)
                + at(215, 102, 0.85, stickWorm(95) + ewgHook(2, 0, 0))
                + label(200, 168, "静水浅滩 → 盯线观察无铅慢落")
            ),
            view(
              "起风有流：铅头钩控层",
              "有风或有流时，适当增加钩头配重常能减少线弧、加快饵到层。把铅头与软饵一起计入竿的适用饵重，再做一次看得见底的试落。",
              "配重压直线组，抵消风肚和表层水流，恢复水层控制与触底手感。",
              waterLine(36) + lakeBed(142)
                + path("M40 22L218 118", teal, 3)
                + at(220, 120, 0.9, dot(0, 0, 9, lead) + at(8, 0, 0.8, stickWorm(88)), 22)
                + label(200, 168, "风流增强 → 用铅头钩建立直线控层")
            ),
            view(
              "负例：迎风无铅找不到底",
              "在 3 米深且侧风明显的水域硬用无铅，风把轻线拉成大弯弧，线拉着轻软虫斜向上飘，钓手以为已经沉底，其实饵还悬在半水随风漂移。",
              "负例：侧风吹出大风肚，反而把轻无铅软虫拖离目标水层。",
              waterLine(36) + lakeBed(146)
                + path("M35 20Q130 8 245 48Q290 66 250 84", warn, 3)
                + at(205, 84, 0.85, stickWorm(88) + ewgHook(2, 0, 0))
                + label(180, 26, "风肚拉偏轻线", 14, warn)
                + label(200, 168, "负例：侧风深水无铅 → 找不到底也传不回信号", 15, warn)
            )
          ],
          question: "下午突然起侧风，原本在静水浅滩能看线控底的无铅软虫现在怎么等都感觉不到触底。下一竿先怎么调整？",
          answers: [
            answer("保持无铅并把竿尖高高举起，让更多鱼线暴露在风里", "举高竿尖会增大受风面积、加重风肚，更难感知轻饵位置。"),
            answer("换成克数适配竿标的铅头钩或轻加铅钓组，先压直风肚再确认触底", "对。风流改变了控层条件，适度增加配重才能让饵重新到达底层并传回信号。", true)
          ]
        }
      ]
    },
    {
      id: "rig-free-peg",
      volume: 8,
      name: "自由钓组与固定/滑动铅",
      title: "一颗铅能不能沿线滑，为什么会变成两种钓法？",
      lead: "同样把铅穿在钩前面的主线上：自由钓组用带顶环的铅让铅饵在松线时拉开距离；德州钓组则靠一颗小小挡豆决定铅是紧紧贴住软饵穿草，还是自由滑动减少鱼咬口时的阻力。",
      cards: ["line", "lure"],
      sources: [srcFreeRig, srcHooks, source("Bassmaster · 德州滑铅的活动与限位","https://www.bassmaster.com/bass-basics/news/the-texas-rig-part-4-variable-changes/")],
      steps: [
        {
          name: "自由钓组的铅饵分离",
          title: "没有转环和子线，软饵为什么还能慢半拍落下？",
          body: "自由钓组（Free Rig）用带闭合圆环的水滴铅或细长柱铅，主线直接穿环后绑曲柄钩，不锁死铅。松线入水时，铅先直落触底，水阻更大的软饵则像无铅一样延迟滑落。",
          views: [
            view(
              "自由钓组（松线分离）",
              "据 Bassmaster 自由钓组说明：细长圆环铅阻力小、先垂直砸到底部，同时让主线自由滑过圆环；后方的软饵（如虾形或扁虫）因水阻较大，在松线状态下像无铅一样缓慢飘落，制造独特的延迟追落诱惑。",
              "松线落水：带环铅先直落触底，软饵靠水阻延迟飘落，铅饵自然分离。",
              waterLine(28) + lakeBed(146)
                + path("M38 28Q135 66 218 119L252 94", teal, 2.8)
                + freeWeight(218, 132, 0.95)
                + at(256, 94, 0.85, stickWorm(88) + ewgHook(2, 0, 0), 14)
                + dash("M285 74v44", orange, 2.5)
                + label(200, 170, "给松线 → 铅先落底，软饵延迟无铅滑落")
            ),
            view(
              "自由钓组（轻挑聚拢）",
              "当软饵慢慢落到水底后，轻挑或慢拖竿尖，主线拉动软饵朝铅靠近，两者重新聚拢跳过底部；随后再次压低竿尖给松线，就能重复“铅先落、饵慢飘”的节奏。",
              "收紧拖行时软饵向铅靠拢；挑起后再松线，又恢复分离飘落。",
              waterLine(28) + lakeBed(146)
                + path("M38 38L210 119L238 132", teal, 2.8)
                + freeWeight(210, 132, 0.95)
                + at(242, 132, 0.85, stickWorm(88) + ewgHook(2, 0, 0))
                + label(200, 170, "拖行靠拢 → 挑起松线再度分离")
            ),
            view(
              "负例：下沉时绷紧主线",
              "线持续受力会牵着软饵，也可能令铅贴近钩端，缩短两者分别下落的时间。比较同一组短暂停收给线与一直拉紧的实际轨迹。",
              "示例中持续拉紧缩短了铅饵间距，观察是否还有第二段慢落。",
              waterLine(28) + lakeBed(146)
                + path("M38 34L212 110L224 130", warn, 3)
                + freeWeight(212, 123, 0.9)
                + at(228, 132, 0.85, stickWorm(88) + ewgHook(2, 0, 0), 18)
                + label(200, 170, "负例：绷紧主线 → 观察铅饵间距", 15, warn)
            )
          ],
          question: "在浅水试验自由钓组，发现铅和软饵总是肩并肩同时砸底、没有分离滑落。最先检查哪一步？",
          answers: [
            answer("观察给线后能否拉开间距，同时检查铅环是否顺滑", "若线可穿环、铅饵下落速度不同，就能观察到先后。", true),
            answer("增加铅重并一直绷紧，不检查铅环", "重铅无法消除铅环卡线，绷线也会改变两者轨迹。")
          ]
        },
        {
          name: "加不加挡豆：固定铅与滑动铅",
          title: "德州钓组前面的小胶豆，什么时候推紧，什么时候拿掉？",
          body: "子弹铅前加一颗太空豆（挡豆 Pegging）就能把铅固定在软饵头部；拿掉挡豆则允许铅沿主线自由滑动。在密草和开放硬底两种环境里，两者的得失恰好相反。",
          views: [
            view(
              "固定铅（加挡豆穿密草）",
              "在重草或密枝区，把挡豆推紧顶住子弹铅，让铅头与软饵连成流线型一体，钻过草缝和枝桠时不会一左一右岔开挂住。代价是鱼咬饵时同时拖着铅重，且洗鳃时重铅靠近钩更易甩脱。",
              "橙色挡豆顶住子弹铅，铅与软饵合为一体，顺利钻穿密集水草。",
              lakeBed(144) + grass(135, 144) + grass(230, 144)
                + path("M25 68L178 112", teal, 2.8)
                + dot(166, 108, 4.5, warn)
                + bullet(184, 113, 0.95)
                + at(204, 114, 0.9, stickWorm(95) + ewgHook(2, 0, 0))
                + label(200, 170, "加挡豆固定铅 → 密草穿障不分离")
            ),
            view(
              "滑动铅（开放底减阻）",
              "在稀疏草缘、沙石坡或开放硬底，不加挡豆（或把挡豆推远几厘米）让铅能沿线滑动。鱼就饵拉动软饵时不必立刻扛起铅重，触底后轻抖也更自然；注意滑铅频撞钩结时可留挡珠或小挡豆护结。",
              "去掉挡豆，子弹铅可沿主线滑动，鱼咬软饵时感受到的异物感更小。",
              lakeBed(144)
                + path("M25 68L150 116L228 124", teal, 2.8)
                + bullet(154, 116, 0.95)
                + at(228, 124, 0.9, stickWorm(95) + ewgHook(2, 0, 0))
                + label(200, 170, "滑动铅 → 开放水域咬口更自然")
            ),
            view(
              "负例：密草不固定铅饵分离卡枝",
              "在密枝或厚草区不固定滑铅，铅先从枝桠一侧滑落，软饵还挂在另一侧，主线勒在枝桠上形成“骑马”死挂。通过同一片浅草对比加挡豆与不加挡豆，能立刻看出卡挂频率差异。",
              "负例：未固定的滑铅垂到枝桠一侧，软饵留在另一侧，拉线即死挂。",
              lakeBed(146)
                + path("M170 146L195 92L222 146M195 92L195 62", "#6c5b43", 5)
                + path("M30 58Q50 94 172 128L195 88L222 118", warn, 2.8)
                + bullet(172, 128, 0.9)
                + at(226, 118, 0.78, stickWorm(82) + ewgHook(2, 0, 0), 22)
                + label(200, 170, "负例：密枝用滑动铅 → 铅饵跨枝卡死", 15, warn)
            )
          ],
          question: "从开阔沙底转移到密集的沉水树枝堆，你手上的德州钓组原来没加挡豆，现在容易跨枝卡住。先怎么改？",
          answers: [
            answer("把子弹铅换成更长的卡罗子线", "更长的铅钩间距在密枝里更容易把子线和铅缠绕在不同树枝上。"),
            answer("在子弹铅前加一颗挡豆推紧固定铅，让铅和软饵一体穿过树枝", "对。固定铅防止铅与软饵在枝桠两侧分叉卡死，是重障碍德州的关键调整。", true)
          ]
        }
      ]
    },
    {
      id: "rig-wacky-neko-ned",
      volume: 8,
      name: "精细三组：Wacky、Neko 与 Ned",
      title: "同一条短软虫，为什么横挂、插钉和蘑菇头姿态完全不同？",
      lead: "精细作钓常把动作缩得很小，靠重力与浮力的微小差值让软虫自己“活”起来。对照 Wacky、Neko 和 Ned 三种结构，再看看材料和钩向装反时的负例。",
      cards: ["lure", "line"],
      sources: [srcTRD, srcVmcNeko, srcVmcHalfMoon, source("Mike Iaconelli · 纵向 Neko 钩的穿入与最后朝向","https://www.bassmaster.com/mike-iaconelli/news/the-mighty-neko-rig/")],
      steps: [
        {
          name: "三种中轻精细结构对照",
          title: "横挂水平抖、插钉斜立、蘑菇头直立：差别在哪？",
          body: "分别看清配重装在哪里、钩挂在什么位置，以及软虫自身是正浮力还是负浮力。把这三项分开记，三组精细钓法就不会混成一团。",
          views: [
            view(
              "Wacky（中段横挂）",
              "把含盐棒形软虫（如 Senko）套上 O 形护圈，用短柄宽门 Wacky 钩从重心正中横挂。松线下沉时受水阻推动，软虫两头向上弯起并高频对称抖动；全程无外挂铅，适合静水浅层和结构边缘慢沉。",
              "钩挂在软虫中段 O 形环下，下沉时两头受水阻翘起颤动。",
              waterLine(28) + lakeBed(150)
                + path("M200 28V78", teal, 2.5)
                + path("M142 74Q200 108 258 74", orange, 13)
                + path("M196 84v14", ink, 4)
                + ring(200, 74, 4, ink, 2.2) + path("M200 78q12 10 8 22q-8 8 -14 -2", ink, 2.8)
                + dash("M150 96v24M250 96v24", teal, 2.2)
                + label(200, 170, "中段横挂 · 两头对称颤沉")
            ),
            view(
              "Neko（端铅斜立）",
              "以 Mike Iaconelli 示范的纵向挂法为例，一端插铅，钩沿虫体方向挂入，穿出后钩尖露在外面并指向无铅端。铅端先着底，轻牵线时可看到另一端摆起。不同挂法应分别看示范。",
              "左下为插铅端，露出的钩尖指向右上的无铅端。",
              lakeBed(146)
                + path("M108 32L196 102", teal, 2.5)
                + path("M162 132Q205 104 252 82", orange, 13)
                + path("M152 138L168 124L174 134Q160 146 152 138Z", ink, 2.2, lead)
                + ring(196, 102, 4, ink, 2.2) + path("M196 106l10 10q13 7 17-7l9-25", ink, 2.8)
                + label(200, 170, "端铅触底 + 钩尖朝无铅端 · 原地轻抖")
            ),
            view(
              "Ned（蘑菇头 + 正浮力直立）",
              "Ned Kehde 把 2.75 英寸的 Finesse TRD 与 Finesse ShroomZ 等蘑菇头搭配使用。带浮力的尾部在合适钩重和硬底上可抬起，坡度、泥底、钩重或线的拉力都会影响角度。",
              "平底蘑菇头铅锚定水底，正浮力 ElaZtech 短虫尾部自然上浮直立。",
              lakeBed(146)
                + path("M76 46L196 138", teal, 2.5)
                + path("M188 144h24v-10q-12 -8 -24 0Z", ink, 2.5, lead)
                + path("M200 134Q202 96 200 66", orange, 14)
                + path("M200 134v-30q0 -10 12 -6l-4 7", ink, 2.8)
                + label(200, 170, "平底蘑菇头 + 正浮力材质 → 静止直立")
            )
          ],
          question: "想让软虫在 2 米深的硬底上静止不动时尾巴也能自然直立朝上，哪一套结构与材料搭配成立？",
          answers: [
            answer("Ned 钓组，先将蘑菇头铅钩与带浮力短虫组合试落", "铅头接地而尾部获得浮力，有机会形成抬尾姿态。换底质后再观察。", true),
            answer("普通 Wacky 钓组，因为不加铅所以停在底上必然直立", "含盐沉水软虫做 Wacky 触底后会横躺在水底，不会主动直立。")
          ]
        },
        {
          name: "材料与方向负例实验",
          title: "为什么照着视频装了 Ned 和 Neko，下水却完全不像？",
          body: "在脚边可见底的清水中放下钓组。Ned 组看停顿时的尾部角度；Neko 组先分辨插铅端，再查装好后露出的钩尖方向。",
          views: [
            view(
              "Ned 正浮力直立对照",
              "在脚边浅水中松线，等铅头触底。观察尾巴是抬起、靠斜面还是贴底，并与换了另一条软饵的结果比较。不同软饵按原厂存放说明分装。",
              "在同一底面静置，观察尾部从下落到停稳的角度。",
              lakeBed(144)
                + path("M188 142h24v-10q-12 -8 -24 0Z", ink, 2.5, lead)
                + path("M200 132V68", orange, 14)
                + path("M200 132v-28q0 -10 12 -6", ink, 2.8)
                + path("M232 98v-24m-6 6l6 -6 6 6", teal, 2.5)
                + label(200, 168, "浅水静置核验：尾部受浮力竖起")
            ),
            view(
              "负例：普通沉水虫做 Ned 躺底",
              "如果要呈现抬尾，较沉或很软的虫体可能贴底。用同一铅头和底面换两条软虫，比较差异。Ned 也能游动或拖行，站立只是本题测试的一个姿态。",
              "负例：负浮力 PVC 软虫装上蘑菇头后，静止即横躺水底。",
              lakeBed(144)
                + path("M158 142h24v-10q-12 -8 -24 0Z", ink, 2.5, lead)
                + path("M182 136Q216 138 250 136", "#d7986d", 13)
                + path("M182 136h26q10 0 8 -10", warn, 2.8)
                + label(200, 168, "负例：负浮力虫躺底 → 失去直立姿态", 15, warn)
            ),
            view(
              "负例：Neko 钩尖装反",
              "对照本课采用的纵向挂法，先找插铅的一端。若露出的钩尖指回铅，就和所选示范相反。取下重挂，重新确认钩尖指向无铅端且有露尖空间。",
              "反例的红色钩尖指向左下的插铅端。与上一步正确视图来回对照。",
              lakeBed(146)
                + path("M108 32L196 102", warn, 2.5)
                + path("M162 132Q205 104 252 82", orange, 13)
                + path("M152 138L168 124L174 134Q160 146 152 138Z", ink, 2.2, lead)
                + ring(196, 102, 4, warn, 2.2) + path("M196 106l15-6q13-4 8 9l-15 12", warn, 3)
                + label(200, 168, "负例：钩尖指回铅端 · 与示范相反", 15, warn)
            )
          ],
          question: "在岸边清水中停住刚装好的 Ned 钓组，发现软虫每次都直接倒在石底上不肯竖起。最可能漏查了什么？",
          answers: [
            answer("主线颜色不够透明，影响了软虫在水底的站姿", "颜色不影响浮力平衡，应优先检查软饵材质浮力与钩重。"),
            answer("软虫是否是正浮力材质，或所配铅头钩线径/钩型过重压垮了浮力", "对。Ned 能否直立取决于正浮力软虫与轻线径蘑菇头钩的平衡，在浅水静置就能直接验证。", true)
          ]
        }
      ]
    },
    {
      id: "rig-weedless-tradeoff",
      volume: 8,
      name: "防挂结构与刺鱼代价",
      title: "把钩尖藏得越严实，真的就越省心吗？",
      lead: "防挂和容易刺鱼是一对天然矛盾：外露单钩一碰就刺入，却最怕草和树枝；把钩尖埋进厚软饵或挡在硬防草刷后面能钻重障碍，但咬口时必须有足够空间和力量让钩尖露出来。",
      cards: ["lure", "rod"],
      sources: [srcWeedguard, srcHooks],
      steps: [
        {
          name: "四种露钩与藏钩层级",
          title: "从完全外露到纤维防草刷，鱼咬下去时各自要压开什么？",
          body: "按防挂强度从低到高排开四种结构，同时看清刺鱼阻力的同步上升。最后点开负例，看钩尖深埋过厚时会怎样。",
          views: [
            view(
              "外露单钩（低阻力）",
              "铅头钩、Wacky、Ned 等外露单钩没有遮挡物，轻提竿就能刺入，适合微物软竿和细线。代价是进入水草或枯枝时挂底率高，需要避开密集障碍。",
              "钩尖完全外露：刺鱼所需力量最小，但通过水草与枝桠时最容易勾挂。",
              at(135, 92, 1.0, dot(0, 0, 10, lead) + at(10, 0, 1.0, stickWorm(110)) + path("M8 0h52q16 0 14 -24l-8 5", ink, 3.5))
                + label(200, 162, "外露钩尖 → 刺鱼最轻快，防挂最弱")
            ),
            view(
              "尖端浅贴表皮",
              "先使钩尖从背部穿出并让软饵顺直。可让尖贴着饵面，或轻轻勾回一层表皮以通过稀草。回勾深度随软硬和钩门而变，压缩后应仍有空间露尖。",
              "尖端轻贴或浅藏在表层；软饵能让位，钩尖才有空间露出。",
              at(142, 86, 1.0, stickWorm(120) + ewgHook(2, 0, 0))
                + dot(196, 80, 3.5, teal)
                + label(200, 162, "尖端浅贴表皮 → 兼顾防挂与露尖")
            ),
            view(
              "纤维防草刷（Jig）",
              "防草刷的细丝替钩尖挡开枝草。Hackney 示范保留刷丝长度，按需要少量剪疏；把整束剪短反而可能变得更难压弯。浓密障碍需要保留足够遮挡。",
              "先查刷丝能否挡住钩尖，再试能否压弯。需要时剪疏少量纤维。",
              at(194, 92, 1.4, skirtedJig(true))
                + label(200, 162, "纤维防草刷 → 靠压倒刷丝露出钩尖")
            ),
            view(
              "负例：钩尖深埋过厚",
              "为了绝对不挂草，把钩尖深深扎进厚软饵中段，或者用窄钩门小钩配粗厚软饵。鱼咬住后软饵被钩弯顶死、压不下去，扬竿时钩尖根本穿不出橡胶，直接空钩拉回。",
              "负例：钩尖深埋在厚实胶体内部，受压时软饵无处让位，极难刺穿。",
              at(142, 86, 1.0, path("M0 0Q60 -4 120 0", orange, 24) + ewgHook(2, 4, 1))
                + label(200, 162, "负例：深埋厚胶 → 防挂变“防中鱼”", 15, warn)
            )
          ],
          question: "把曲柄钩装进软饵时，为什么常先把钩尖完全穿出背部，再浅浅回贴表皮（尖端贴皮或浅藏）而不是直接埋在饵肚子里？",
          answers: [
            answer("表皮浅埋既能减少挂草，鱼咬压时又只需很小位移就能破皮露尖", "对。Texposed 在防挂和刺鱼阻力之间取得了实用平衡。", true),
            answer("因为直接埋在饵肚子里会让软饵浮起来", "深埋真正的问题是增大刺鱼穿透阻力、容易跑鱼，而不是改变浮力。")
          ]
        },
        {
          name: "浅水防挂与刺鱼对照实验",
          title: "为什么同一套防挂钓组，换支偏软的竿就频频跑鱼？",
          body: "防挂越强，刺鱼需要越大的瞬时传导力。把竿硬度、钩门余量和防草刷松紧放在一起对照，再在岸边做一次无鱼的浅水挂草与手压露尖测试。",
          views: [
            view(
              "匹配条件：留钩门 + 修剪防草刷",
              "用钳子夹稳钩，借钝工具从侧面轻压软饵，确认胶体能让开钩尖；再从侧面压刷丝，检查弹性与覆盖。若需降低阻力，少量剪疏，保留其长度。",
              "钩门留足压缩余量、防草刷修剪适度，配合足够竿腰才能压开障碍并刺牢。",
              at(118, 92, 0.95, stickWorm(110) + ewgHook(2, 0, 0))
                + at(282, 92, 1.0, skirtedJig(true))
                + label(200, 164, "留足钩门 + 适度修刷 + 匹配竿腰")
            ),
            view(
              "负例：软竿配厚饵硬刷打不透",
              "较软的竿在相同扬竿行程中可能先出现更大弯曲。若同时配上厚胶、粗钩或过硬的防草刷，钩尖可能尚未露出。先排除遇草、线松和钩门受阻，再决定换钩或竿。",
              "同一行程下，留意弯曲、线张力与钩尖能否露出。仅凭竿弯不能断定跑鱼原因。",
              path("M36 132Q95 36 186 42", warn, 5)
                + dash("M186 42L278 106", warn, 2.5)
                + at(286, 108, 0.85, skirtedJig(false))
                + label(200, 166, "负例：竿腰过软 → 扬竿力量无法打穿防挂结构", 15, warn)
            ),
            view(
              "浅水对照：先测挂草再测露尖",
              "浅水实验：选一片岸边浅草带，先拖外露铅头钩记录挂草次数，再换 Texposed 曲柄钩拖过同一路线比较通过率；收回后在手边确认钩尖有无移位、表皮是否撕烂需要重贴。",
              "同路线拖过浅草带：比较外露钩与浅贴皮的挂草率，收回即查钩尖复位。",
              waterLine(28) + lakeBed(142) + grass(155, 142) + grass(215, 142)
                + dash("M65 110L335 110", teal, 2.8)
                + at(140, 106, 0.65, stickWorm(95) + ewgHook(2, 0, 0))
                + label(200, 168, "同草带对照：记录挂草率与收回后钩尖状态")
            )
          ],
          question: "用 UL 超软微物竿配粗钩硬防草刷的裙摆 Jig，三次清晰咬口后都只拉回空钩。最应该调整哪一对匹配关系？",
          answers: [
            answer("把防草刷加粗一倍并把钩尖埋得更深，防止鱼把饵拽走", "更硬的防草刷和更深的埋钩只会进一步提高刺鱼阻力，跑鱼会更严重。"),
            answer("改用腰力更足的竿，或将防草刷适当修疏/换轻线径浅贴皮结构以匹配软竿", "对。防挂强度必须与竿腰和扬竿传导力匹配，不能只堆防挂不顾刺鱼。", true)
          ]
        }
      ]
    }
  );
})();
