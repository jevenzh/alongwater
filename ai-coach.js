// Alongwater AI-Era Live Textbook Engine
// Strictly dual-mode: 100% functional offline Socratic rubric + optional BYOK Gemini / OpenAI-compatible multimodal AI.
globalThis.alongwaterAI = (() => {
  const TWIN_KEY = "alongwater-tackle-twin-v1";
  const CFG_KEY = "alongwater-ai-config-v1";

  const SYSTEM_PROMPT = [
    "你是《沿水》路亚交互教材的苏格拉底式现场教练。",
    "严格遵守《沿水》的科学观察原则：",
    "1. 分清「已核实事实」「可试基准起点」「现场待验证假设」，绝不把一次空军归结为没鱼，绝不鼓吹玄学神饵。",
    "2. 永远优先单变量对照实验：帮学员明确「保持什么、只改什么、看什么证据会推翻判断」。",
    "3. 涉及禁钓区、开放时段或鱼种留取时，绝不编造当地法规，提醒以当日官方公告为准；涉及涉水、头顶电线、步道人流、鱼钩安全时优先指出隐患。",
    "4. 回答简洁克制（中文 3–6 行），不居高临下，不替学员包办结论，结尾可给出 1 个可立刻在脚边或下一竿验证的小动作。"
  ].join("\n");

  function getTackleTwin() {
    try {
      const raw = JSON.parse(localStorage.getItem(TWIN_KEY));
      return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : null;
    } catch { return null; }
  }

  function saveTackleTwin(data) {
    try {
      localStorage.setItem(TWIN_KEY, JSON.stringify(data));
      return true;
    } catch { return false; }
  }

  function getConfig() {
    try {
      const raw = JSON.parse(localStorage.getItem(CFG_KEY));
      return {
        provider: raw?.provider || "gemini",
        apiKey: typeof raw?.apiKey === "string" ? raw.apiKey.trim() : "",
        model: raw?.model || (raw?.provider === "openai" ? "gpt-4o-mini" : "gemini-2.5-flash"),
        baseUrl: raw?.baseUrl || "https://api.openai.com/v1"
      };
    } catch {
      return { provider: "gemini", apiKey: "", model: "gemini-2.5-flash", baseUrl: "https://api.openai.com/v1" };
    }
  }

  function saveConfig(cfg) {
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
      return true;
    } catch { return false; }
  }

  function isLiveEnabled() {
    return Boolean(getConfig().apiKey);
  }

  function twinSummaryText() {
    const t = getTackleTwin();
    if (!t) return "未建档（默认使用教材 S60L 3–10g 示例）";
    const parts = [];
    if (t.rodModel) parts.push(t.rodModel);
    else if (t.rodPower) parts.push(`${t.rodPower} 调竿`);
    if (t.rodMin !== undefined && t.rodMax !== undefined) parts.push(`饵重 ${t.rodMin}–${t.rodMax} g`);
    if (t.peGou) parts.push(`PE ${t.peGou} 号`);
    if (t.leaderLb) parts.push(`前导 ${t.leaderLb} lb`);
    return parts.join(" · ");
  }

  // --- Optional Live Multimodal LLM Call (Gemini native or OpenAI-compatible) ---
  async function callLiveAI(userPrompt, imageDataUrl = null) {
    const cfg = getConfig();
    if (!cfg.apiKey) return null;
    const twin = getTackleTwin();
    const twinContext = twin ? `\n【学员个人装备档案】${JSON.stringify(twin)}` : "";

    if (cfg.provider === "gemini") {
      const model = cfg.model || "gemini-2.5-flash";
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
      const parts = [{ text: userPrompt + twinContext }];
      if (imageDataUrl) {
        const m = /^data:([^;]+);base64,(.+)$/.exec(imageDataUrl);
        if (m) parts.push({ inline_data: { mime_type: m[1], data: m[2] } });
      }
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: [{ role: "user", parts }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 520 }
        })
      });
      if (!res.ok) {
        const err = await res.text().catch(() => "");
        throw new Error(`Gemini 接口返回 ${res.status}：${err.slice(0, 140)}`);
      }
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text).filter(Boolean).join("\n").trim();
      if (!text) throw new Error("模型未返回文本内容，请重试。");
      return text;
    }

    // OpenAI-compatible (DeepSeek / Qwen / SiliconFlow / OpenAI / custom proxy)
    const base = (cfg.baseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
    const content = imageDataUrl
      ? [{ type: "text", text: userPrompt + twinContext }, { type: "image_url", image_url: { url: imageDataUrl } }]
      : userPrompt + twinContext;
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${cfg.apiKey}`
      },
      body: JSON.stringify({
        model: cfg.model || "gpt-4o-mini",
        temperature: 0.4,
        max_tokens: 520,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content }
        ]
      })
    });
    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(`接口返回 ${res.status}：${err.slice(0, 140)}`);
    }
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("模型未返回文本内容。");
    return text;
  }

  // --- Deterministic Local Socratic Rubric (100% offline-capable!) ---
  function localSocraticReview(contextType, text) {
    const clean = (text || "").trim();
    if (!clean) return "先写下 1–2 句你看到的现场线索或打算，教练才能针对你的想法做复核。";
    const points = [];
    const hasEvidence = /(明水|草缘|草边|浅湾|石|坡|流|风|松线|紧线|竿尖|入水|波纹|落点|停顿|下沉|浮|跟饵|跟随|触底|磨|滑|克|g|导环|轮座|线杯|步道|行人|净空|落区)/i.test(clean);
    const hasAbsolute = /(没鱼|没有鱼|一定|肯定|绝对|永远|全塘|不可能|必然|换颜色就行|只看)/.test(clean);
    const varsChanged = [
      /(换饵|换色|换假饵|换亮片|换米诺|换软虫)/.test(clean),
      /(换位|换岸|换方向|草边|浅湾|石边|换路线)/.test(clean),
      /(加快|放慢|停顿|深一点|浅一点|换水层)/.test(clean)
    ].filter(Boolean).length;

    if (hasEvidence) {
      points.push("✓ 观察扎实：你写出了可核查的具体现场线索（位置、装备或线/竿状态），不是空泛结论。");
    } else {
      points.push("△ 建议补一条「亲眼可见」的事实：例如饵经过了哪片水、停顿了几秒、线有没有偏移。");
    }

    if (hasAbsolute) {
      points.push("⚠ 证据边界提醒：字里出现了偏绝对的判断（如「没鱼 / 一定 / 肯定」）。单次无口或单一现象只代表本次覆盖的路线与水层，给未知项留出空间。");
    }

    if (varsChanged >= 2) {
      points.push("⚠ 多变量混杂：你同时打算改变至少 2 个条件（饵/路线/节奏）。建议下一竿先锁定其余条件，只改其中 1 项，结果才能归因。");
    } else if (contextType === "field" || contextType === "outing-sixth") {
      points.push("✓ 单变量思路清晰：保持同一套装备与节奏，单独检验一个变化最容易积累可复用的经验。");
    }

    if (contextType === "outing-bank") {
      const mentionsSafety = /(步道|人|净空|身后|落区|边界|观察|等待|收竿|不抛|安全|撤)/.test(clean);
      if (mentionsSafety) {
        points.push("✓ 安全优先：你已经把步道人流或下游落区核查纳入决定——在不确定条件下选择先观察或收竿同样是高水平判断。");
      } else {
        points.push("⚠ 漏掉关键安全变量：题中明确提到「上游岸后是步道、有人间歇经过」且「下游落区边界未查清」。请先写明怎样确认净空与落区再决定是否抛竿。");
      }
    }

    if (clean.length < 10) {
      points.push("提示：记录偏短，补上一句「看到什么新证据会让我改主意」，下次复盘会更有威力。");
    }
    return points.join("\n");
  }

  // --- Mount Socratic Coach UI inside #outing/* or #field ---
  function mountSocraticWidget(host, options) {
    const box = document.createElement("div");
    box.className = "coach-box";
    const live = isLiveEnabled();
    box.innerHTML = `<div class="coach-head">
        <span class="coach-badge">✦ 沿水活教材教练 <span class="coach-mode-pill${live ? " is-live" : ""}">${live ? "AI 实时模式" : "离线规则引擎"}</span></span>
        <div class="coach-actions">
          <button type="button" class="coach-run">复核我的判断</button>
          <button type="button" data-ai-cfg>AI 设置</button>
        </div>
      </div>
      <div class="coach-reply" aria-live="polite"></div>`;
    host.append(box);

    const runBtn = box.querySelector(".coach-run");
    const replyEl = box.querySelector(".coach-reply");
    box.querySelector("[data-ai-cfg]").onclick = () => openSettingsDialog();

    runBtn.onclick = async () => {
      const text = options.getText();
      if (!text.trim()) {
        replyEl.textContent = "先在上方写下 1–2 句你的观察或决定，再点复核。";
        return;
      }
      if (!isLiveEnabled()) {
        replyEl.textContent = localSocraticReview(options.contextType, text);
        return;
      }
      runBtn.disabled = true;
      replyEl.textContent = "沿水教练正在结合教材原则复核你的记录…";
      try {
        const prompt = `【所在模块】${options.title}\n【情境背景】${options.scenario}\n【学员填写内容】\n${text}\n\n请用苏格拉底式点评：先肯定其中有观察依据的部分，再指出 1 个可能遗漏的变量、安全隐患或证据边界，最后给一个可执行的下一步小验证。`;
        replyEl.textContent = await callLiveAI(prompt);
      } catch (err) {
        replyEl.textContent = `实时 AI 调用失败（${err.message}），已自动切回离线复核：\n` + localSocraticReview(options.contextType, text);
      } finally {
        runBtn.disabled = false;
      }
    };
  }

  // --- Mount Inline Contextual "Ask Alongwater" inside Academy / Pilot Lessons ---
  function mountLessonAsk(host, book, step) {
    const details = document.createElement("details");
    details.className = "coach-box lesson-ai-trigger";
    const live = isLiveEnabled();
    const twin = getTackleTwin();
    details.innerHTML = `<summary class="coach-badge">✦ 向活教材追问本课（已结合：${twin ? twinSummaryText() : "当前页面原理"}）</summary>
      <div class="coach-ask-row">
        <input type="text" placeholder="例如：我用 L 调 2–10g 竿和 0.6 PE，这一课该怎么调整？" aria-label="向活教材追问">
        <button type="button" class="coach-run">提问</button>
        <button type="button" data-ai-cfg>${live ? "已接 AI" : "接入 AI"}</button>
      </div>
      <div class="coach-reply" aria-live="polite"></div>`;
    host.append(details);

    const input = details.querySelector("input");
    const askBtn = details.querySelector(".coach-run");
    const replyEl = details.querySelector(".coach-reply");
    details.querySelector("[data-ai-cfg]").onclick = () => openSettingsDialog();

    async function ask() {
      const q = input.value.trim();
      if (!q) { replyEl.textContent = "输入一个你手边装备或目标水域的具体问题。"; return; }
      if (!isLiveEnabled()) {
        const t = getTackleTwin();
        const gearNote = t
          ? `结合你的个人装备档案（${twinSummaryText()}）：先核对整套末端重量是否落在 ${t.rodMin}–${t.rodMax} g 区间，再只改变 1 个变量做浅水对照。`
          : "你尚未建档个人装备，可前往「装备配平工作台」(#labs/tackle) 保存你的竿轮线参数。";
        replyEl.textContent = `【离线提示 · ${book.name}】\n• 已核实基线：${step.body}\n• 个人适配：${gearNote}\n• 如需针对「${q}」获得多轮 AI 追问与拍图诊断，可点击右侧「接入 AI」配置你的 Gemini 或 OpenAI 兼容密钥。`;
        return;
      }
      askBtn.disabled = true;
      replyEl.textContent = "正在结合本课原理与你的装备档案思考…";
      try {
        const prompt = `【当前课程】${book.name} - ${book.title}\n【当前步骤】${step.name}：${step.body}\n【本步骤读图原理】${step.views.map(v => v.name + "：" + v.theory).join("；")}\n【学员追问】${q}\n请按「已核实事实 / 可试起点 / 现场待验证」三段简洁回答。`;
        replyEl.textContent = await callLiveAI(prompt);
      } catch (err) {
        replyEl.textContent = `AI 暂不可用（${err.message}）。可先对照本步骤的「读图原理」并到「交互实验室」验证。`;
      } finally {
        askBtn.disabled = false;
      }
    }
    askBtn.onclick = ask;
    input.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); ask(); } };
  }

  // --- Voice-First Bankside Logger Helper (Web Speech API + Smart Field Parser) ---
  function parseVoiceToNote(transcript) {
    const t = transcript.trim();
    const out = { observation: t, hypothesis: "", keep: "", change: "", watch: "" };
    if (/(草|木|石|岸|明水|流)/.test(t)) out.hypothesis = "鱼可能停留在相邻结构边缘或不同水层，待单变量复核。";
    else if (/(跟|追|掉头|尾)/.test(t)) out.hypothesis = "鱼注意到了拟饵，可能是回收停顿节奏或钩饵姿态未触发攻击。";
    else if (/(挂|断|磨|毛)/.test(t)) out.hypothesis = "回收路径穿过障碍或前导线局部受损。";
    else out.hypothesis = "现有观察尚不足以锁定原因，先按单变量对照缩小范围。";
    out.keep = "保留同一站位与当前主要器材（或仅保留饵型）。";
    out.change = /(没口|空军)/.test(t) ? "只改变落点路线或起收等待时长中的一项。"
      : /(跟|追)/.test(t) ? "保持路线，在靠近位置加入一次 1–2 秒短停或轻抽。"
      : "先停下检查线段与钩尖，再改走障碍外缘。";
    out.watch = "记录改变前后跟随、触底或阻力的变化；无差异则削弱该猜想。";
    return out;
  }

  function createVoiceButton(onParsed, statusEl) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "voice-btn";
    btn.textContent = "🎙 岸边语音速记";
    if (!SpeechRec) {
      btn.title = "当前浏览器不支持原生语音识别";
      btn.onclick = () => {
        if (statusEl) statusEl.textContent = "当前浏览器未开放语音识别接口，可直接用手机输入法语音转文字填入下方。";
      };
      return btn;
    }
    let rec = null, listening = false;
    btn.onclick = () => {
      if (listening && rec) { rec.stop(); return; }
      rec = new SpeechRec();
      rec.lang = "zh-CN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      listening = true;
      btn.classList.add("is-listening");
      btn.textContent = "⏹ 正在听…点击结束";
      if (statusEl) statusEl.textContent = "请用自然口语说出你刚看到的一竿现象（如「草边用 5 克亮片匀收，第三竿有鱼跟到脚边掉头」）…";
      rec.onresult = async e => {
        const transcript = e.results?.[0]?.[0]?.transcript || "";
        if (!transcript) return;
        const parsed = parseVoiceToNote(transcript);
        if (isLiveEnabled()) {
          if (statusEl) statusEl.textContent = "已听清，AI 正在整理成沿水对照实验卡…";
          try {
            const raw = await callLiveAI(`把下面这段钓手在岸边的口语速记整理为 JSON（仅输出纯 JSON，不要 markdown 代码块），字段为 observation, hypothesis, keep, change, watch：\n「${transcript}」`);
            const jsonMatch = raw.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              const obj = JSON.parse(jsonMatch[0]);
              for (const k of ["observation", "hypothesis", "keep", "change", "watch"]) {
                if (typeof obj[k] === "string" && obj[k].trim()) parsed[k] = obj[k].trim();
              }
            }
          } catch {}
        }
        onParsed(parsed, transcript);
      };
      rec.onerror = () => {
        if (statusEl) statusEl.textContent = "语音识别未拿到声音，请靠近麦克风重试或用输入法语音输入。";
      };
      rec.onend = () => {
        listening = false;
        btn.classList.remove("is-listening");
        btn.textContent = "🎙 岸边语音速记";
      };
      rec.start();
    };
    return btn;
  }

  // --- Cross-Outing Pattern Synthesis for Field Notebook ---
  function synthesizeFieldLogs(records) {
    if (!records || records.length < 2) return null;
    const topicCounts = {};
    let pendingResults = 0;
    for (const r of records) {
      topicCounts[r.topic] = (topicCounts[r.topic] || 0) + 1;
      if (!r.result || !r.result.trim()) pendingResults++;
    }
    const topTopic = Object.entries(topicCounts).sort((a, b) => b[1] - a[1])[0];
    const labMap = {
      "全程没口": { name: "水下抛投控层沙盘", href: "#labs/cast" },
      "看见鱼跟到岸边": { name: "水下抛投控层沙盘", href: "#labs/cast" },
      "持续受力后脱落": { name: "扬竿还是等一拍？辨口实战", href: "#labs/contact" },
      "反复挂底或断线": { name: "钓组水下试水槽", href: "#labs/rigs" },
      "练习塞抛不出去": { name: "装备配平与线号工作台", href: "#labs/tackle" },
      "放线时冒出松圈": { name: "水滴轮刹车与控杯实验", href: "#labs/rod-reel" }
    };
    const recLab = labMap[topTopic[0]] || { name: "沿水交互实验室", href: "#labs" };
    return {
      summary: `你已累计记下 ${records.length} 次出钓观察，其中最高频现象是「${topTopic[0]}」（${topTopic[1]} 次）${pendingResults ? `，尚有 ${pendingResults} 条待补实测结果` : "，且全部完成了闭环回填"}。`,
      recLab
    };
  }

  // --- Vision Lab (#labs/vision): Snap Rod Blank / Knot / Shoreline ---
  function renderVisionLab(container) {
    const MODES = [
      { id: "gear", name: "拍鱼竿铭文 / 渔轮 / 饵盒", prompt: "请识别照片中的路亚鱼竿型号、硬度、适用饵重(g/oz)、适用线号(PE/lb)或饵盒里的拟饵类别，给出简明建档建议，最后用一行 JSON 输出 {\"rodModel\":\"\",\"rodPower\":\"UL|L|ML|M|MH\",\"rodMin\":3,\"rodMax\":10,\"peGou\":0.8,\"leaderLb\":8}（识别不到的字段留空或给合理参考并注明待核对）。", checklist: ["找到握把前方印字：先认型号与系列，再找带单位的 LURE(g/oz) 与 LINE(lb/PE)", "区分竿自重与适用抛投饵重——两个数字都是克(g)但含义完全不同", "软饵需把「软饵 + 钩 + 铅」合并计重再与竿标比对"] },
      { id: "knot", name: "拍线结近照体检", prompt: "请仔细检查照片中路亚线结的成品外观：线圈排列是否均匀、有无交叉骑压（线压线）、短尾出口方向是否正确、结口上方主线有无磨毛或干拉卷曲（猪尾巴），明确给出「通过 / 建议剪掉重绑」及 1 条最具体的改进手法。", checklist: ["帕洛玛结：大圈是否已完整越过眼肩且双股平行不叠压？", "改良克林奇：结口上方 1 cm 主线是否出现干拉卷曲（猪尾巴）？", "Albright / 活圈：细线长端与短尾是否从同一面穿出，拉试后不缩圈？", "FG 结：是否先用拉结器稳步坐紧复查无滑移，再剪前导短尾？"] },
      { id: "shore", name: "拍实景岸线读水", prompt: "请以《沿水》读水视角分析这张实景水域照片：1) 先指出看得见的岸边安全与抛投净空隐患（电线、湿滑陡坎、树枝、人流）；2) 标出 2 个值得优先验证的结构边缘或流缝；3) 为学员设计「第 1 竿」和「第 2 竿（只改 1 个变量）」的对照搜索方案，同时说明照片看不清哪些水下信息（水深、底质、当日合规开放条件）。", checklist: ["安全扫描：脚下站位是否稳固、身后与头顶有无电线/行人/树枝？", "找边界：水草外缘、倒木梢部、石堤交界、快慢水流分界（流缝）", "标注未知项：水底深浅、底质软硬与鱼群位置在照片里均属待验证项"] }
    ];

    let activeMode = MODES[0];
    let currentImageData = null;

    container.innerHTML = `<section class="lab-panel">
      <h1>AI 活教材 · 实物识图与个人装备档案</h1>
      <p class="lab-lead">拍一张你自己的鱼竿铭文、刚打好的线结或周末常去的河湾照片。接入 Gemini / OpenAI 兼容密钥可实时多模态分析；未接密钥也可直接建立个人装备档案并用对照清单自检。</p>
      <div class="twin-banner" id="vision-twin-banner"></div>
      <div class="lab-pill-row" role="group" aria-label="选择识图模式">
        ${MODES.map((m, i) => `<button type="button" data-vmode="${m.id}" aria-pressed="${i === 0}">${m.name}</button>`).join("")}
      </div>
      <div class="vision-drop">
        <label><strong>上传或拍摄照片（JPEG / PNG / WebP，仅在当前浏览器处理）</strong>
          <input type="file" id="vision-file" accept="image/jpeg,image/png,image/webp" style="display:block;margin-top:6px;max-width:100%">
        </label>
        <img id="vision-img" class="vision-preview" hidden alt="待分析的实物照片预览">
        <label class="lab-slider-item"><span>补充一句你的现场疑问（可选）</span>
          <input type="text" id="vision-q" placeholder="例如：这支竿能抛 7g 软饵配 5g 铅头钩吗？ / 这个 FG 结能过微物导环吗？" style="padding:8px 10px;border:1.5px solid #9ab4a9;border-radius:8px;font:inherit">
        </label>
        <div class="coach-actions">
          <button type="button" class="coach-run" id="vision-analyze">开始分析照片</button>
          <button type="button" id="vision-open-cfg">配置 AI 密钥（Gemini / OpenAI 兼容）</button>
          <button type="button" id="vision-clear" hidden>清除照片</button>
        </div>
      </div>
      <div class="coach-reply" id="vision-result" role="status"></div>
      <div class="lab-readout" id="vision-checklist"></div>
    </section>`;

    const twinBanner = container.querySelector("#vision-twin-banner");
    const fileInput = container.querySelector("#vision-file");
    const imgEl = container.querySelector("#vision-img");
    const resultEl = container.querySelector("#vision-result");
    const checkEl = container.querySelector("#vision-checklist");
    const clearBtn = container.querySelector("#vision-clear");
    const analyzeBtn = container.querySelector("#vision-analyze");

    function refreshTwinBanner() {
      const live = isLiveEnabled();
      twinBanner.innerHTML = `<div><strong>我的装备档案：</strong>${twinSummaryText()}</div>
        <div class="twin-links">
          <span class="coach-mode-pill${live ? " is-live" : ""}">${live ? "AI 实时识图已就绪" : "离线自检模式"}</span>
          <a href="#labs/tackle">编辑装备档案</a>
        </div>`;
    }

    function refreshChecklist() {
      checkEl.innerHTML = `<strong>${activeMode.name} · 离线自检要点：</strong><br>` + activeMode.checklist.map(c => "• " + c).join("<br>");
    }

    container.querySelectorAll("[data-vmode]").forEach(btn => {
      btn.onclick = () => {
        activeMode = MODES.find(m => m.id === btn.dataset.vmode) || MODES[0];
        container.querySelectorAll("[data-vmode]").forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
        refreshChecklist();
      };
    });

    fileInput.onchange = () => {
      const f = fileInput.files?.[0];
      if (!f) return;
      if (f.size > 12 * 1024 * 1024) { resultEl.textContent = "图片超过 12 MB，请压缩后重试。"; return; }
      const reader = new FileReader();
      reader.onload = () => {
        currentImageData = reader.result;
        imgEl.src = currentImageData;
        imgEl.hidden = false;
        clearBtn.hidden = false;
        resultEl.textContent = "照片已在本地加载。点击「开始分析照片」，或对照下方自检清单核对细节。";
      };
      reader.readAsDataURL(f);
    };

    clearBtn.onclick = () => {
      currentImageData = null;
      imgEl.removeAttribute("src");
      imgEl.hidden = true;
      clearBtn.hidden = true;
      fileInput.value = "";
      resultEl.textContent = "照片已从本页清除。";
    };

    container.querySelector("#vision-open-cfg").onclick = () => openSettingsDialog(refreshTwinBanner);

    analyzeBtn.onclick = async () => {
      const extraQ = container.querySelector("#vision-q").value.trim();
      if (!isLiveEnabled()) {
        resultEl.textContent = "当前为离线模式（未配置 AI 密钥）。你可以对照下方清单完成自检，或点击「配置 AI 密钥」启用 Gemini / OpenAI 兼容多模态识图（密钥仅存本机浏览器）。";
        return;
      }
      if (!currentImageData) {
        resultEl.textContent = "请先选择或拍摄一张清晰照片。";
        return;
      }
      analyzeBtn.disabled = true;
      resultEl.textContent = "正在通过多模态 AI 识别实物并结合《沿水》原则分析…";
      try {
        const reply = await callLiveAI(activeMode.prompt + (extraQ ? `\n【学员补充问题】${extraQ}` : ""), currentImageData);
        resultEl.textContent = reply;
        // If gear mode returned a JSON block, offer 1-click Tackle Twin sync!
        if (activeMode.id === "gear") {
          const m = reply.match(/\{[\s\S]*?"rodPower"[\s\S]*?\}/);
          if (m) {
            try {
              const parsed = JSON.parse(m[0]);
              const applyBtn = document.createElement("button");
              applyBtn.type = "button";
              applyBtn.className = "coach-run";
              applyBtn.style.marginTop = "10px";
              applyBtn.textContent = "✓ 一键写入「我的装备档案」";
              applyBtn.onclick = () => {
                saveTackleTwin({ ...getTackleTwin(), ...parsed, updated: Date.now() });
                refreshTwinBanner();
                applyBtn.textContent = "✓ 已同步至我的装备档案";
                applyBtn.disabled = true;
              };
              resultEl.append(document.createElement("br"), applyBtn);
            } catch {}
          }
        }
      } catch (err) {
        resultEl.textContent = `识图请求失败：${err.message}。请检查密钥、模型名或网络连通性。`;
      } finally {
        analyzeBtn.disabled = false;
      }
    };

    refreshTwinBanner();
    refreshChecklist();
    return () => { currentImageData = null; };
  }

  // --- Settings Modal for BYOK AI Configuration ---
  function openSettingsDialog(onSaved) {
    let dlg = document.getElementById("ai-settings-dialog");
    if (!dlg) {
      dlg = document.createElement("dialog");
      dlg.id = "ai-settings-dialog";
      dlg.setAttribute("aria-labelledby", "ai-dlg-title");
      document.body.append(dlg);
    }
    const cfg = getConfig();
    dlg.innerHTML = `<form method="dialog"><button type="submit" autofocus>关闭 ×</button></form>
      <h2 id="ai-dlg-title">AI 活教材连接设置</h2>
      <p class="ai-modal-note">《沿水》的所有课程、物理实验和离线苏格拉底复核无需密钥即可 100% 离线使用。配置你自己的 API 密钥后，可开启多模态拍装备/线结/岸线识图与深度苏格拉底辅导。密钥仅保存在当前浏览器，不会随备份文件导出。</p>
      <div class="ai-modal-grid">
        <label>接口类型
          <select id="ai-prov">
            <option value="gemini" ${cfg.provider === "gemini" ? "selected" : ""}>Google Gemini API（推荐多模态识图）</option>
            <option value="openai" ${cfg.provider === "openai" ? "selected" : ""}>OpenAI 兼容接口（DeepSeek / Qwen / 自定义代理）</option>
          </select>
        </label>
        <label id="ai-base-wrap" ${cfg.provider === "gemini" ? "hidden" : ""}>Base URL
          <input type="url" id="ai-base" value="${cfg.baseUrl}" placeholder="https://api.openai.com/v1">
        </label>
        <label>模型名称
          <input type="text" id="ai-model" value="${cfg.model}" placeholder="gemini-2.5-flash">
        </label>
        <label>API Key（留空即切回纯离线模式）
          <input type="password" id="ai-key" value="${cfg.apiKey}" placeholder="粘贴你的 API Key" autocomplete="off">
        </label>
        <div class="coach-actions">
          <button type="button" class="coach-run" id="ai-save-btn">保存设置</button>
          <button type="button" id="ai-clear-btn">清除密钥</button>
        </div>
        <p id="ai-cfg-status" role="status" class="ai-modal-note"></p>
      </div>`;

    const provSel = dlg.querySelector("#ai-prov");
    const baseWrap = dlg.querySelector("#ai-base-wrap");
    const modelIn = dlg.querySelector("#ai-model");
    provSel.onchange = () => {
      const isGem = provSel.value === "gemini";
      baseWrap.hidden = isGem;
      modelIn.value = isGem ? "gemini-2.5-flash" : "gpt-4o-mini";
    };
    dlg.querySelector("#ai-save-btn").onclick = () => {
      saveConfig({
        provider: provSel.value,
        baseUrl: dlg.querySelector("#ai-base").value.trim() || "https://api.openai.com/v1",
        model: modelIn.value.trim() || (provSel.value === "gemini" ? "gemini-2.5-flash" : "gpt-4o-mini"),
        apiKey: dlg.querySelector("#ai-key").value.trim()
      });
      dlg.querySelector("#ai-cfg-status").textContent = isLiveEnabled() ? "✓ 已启用实时 AI 活教材模式。" : "✓ 已切换为纯离线规则引擎模式。";
      onSaved?.();
    };
    dlg.querySelector("#ai-clear-btn").onclick = () => {
      dlg.querySelector("#ai-key").value = "";
      saveConfig({ ...getConfig(), apiKey: "" });
      dlg.querySelector("#ai-cfg-status").textContent = "已清除本机密钥，恢复纯离线模式。";
      onSaved?.();
    };
    if (!dlg.open) dlg.showModal();
  }

  return {
    getTackleTwin,
    saveTackleTwin,
    twinSummaryText,
    isLiveEnabled,
    mountSocraticWidget,
    mountLessonAsk,
    createVoiceButton,
    synthesizeFieldLogs,
    renderVisionLab,
    openSettingsDialog
  };
})();
