const pilotLessons={shore:pilotShore,bench:pilotBench,rod:pilotRod};
const pilotCards={
  "cast-cycle":{name:"抛投与回收",text:"把拟饵送到落点，再牵引它回来，这一来一回就是一竿。从上方看能比较覆盖了哪些位置；要了解深度，还要观察拟饵的浮沉和收线方式。"},
  lure:{name:"拟饵",text:"人做出来、用来引起鱼注意或攻击的假饵。桌上这枚硬饵已经带钩，另一条裸软虫还需装配。"},
  rod:{name:"鱼竿",text:"从握把到竿尖的长杆。人通过它送出和操控拟饵，也通过它承受来自线的拉力。"},
  reel:{name:"渔轮",text:"安装在竿上的储线和收线装置。练习中用的是纺车轮，摇动手柄会带动收线机构绕线。"},
  line:{name:"鱼线",text:"沿线从轮走向导环，再沿竿尖到达拟饵。线把手的动作传给饵，也能把一部分水下信号传回。"},
  spool:{name:"线杯",text:"渔轮中用来容纳鱼线的部件。看整套装备时，先在线轮上找出一圈圈绕着线的地方。"},
  guides:{name:"导环",text:"竿身上供线通过的小环。装配时从靠近轮的一端检查到竿尖，确认鱼线都从环中穿过。"},
  "rod-parts":{name:"鱼竿的部位",text:"握把供手握持，轮座固定轮脚，分节竿通过接口连接竿节。沿竿身往前，穿线的小环叫导环，最前端的细段叫竿尖。"},
  "lure-rating":{name:"适用饵重",text:"厂家为某一具体竿型给出的抛投重量范围。比较整套抛出物的重量，核对型号和单位；加了铅和钩，要把它们算进去。"}
};
const pilotStoreKey="alongwater-pilot-v1";
function loadLessonProgress(storageKey,books){
  let raw;
  try{raw=JSON.parse(localStorage.getItem(storageKey))}catch{}
  return {
    last:Object.hasOwn(books,raw?.last)?raw.last:Object.keys(books)[0],
    started:raw?.started===true,
    done:Object.keys(books).filter(key=>Array.isArray(raw?.done)&&raw.done.includes(key)),
    scenes:raw?.scenes && typeof raw.scenes==="object" && !Array.isArray(raw.scenes)?raw.scenes:{}
  };
}
const pilotState=loadLessonProgress(pilotStoreKey,pilotLessons);
const academyStoreKey="alongwater-academy-v1";
const academyState=loadLessonProgress(academyStoreKey,academyBooks);
function pilotSummary(){return {last:pilotState.last,started:pilotState.started,done:[...pilotState.done]}}

function validIndex(value,items){return Number.isInteger(value)&&value>=0&&value<items.length?value:0}
function pilotButton(host,text,handler,pressed){
  const button=document.createElement("button");
  button.type="button";button.textContent=text;button.onclick=handler;
  if(pressed!==undefined)button.setAttribute("aria-pressed",String(pressed));
  host.append(button);return button;
}
function renderPilot(slug,section="pilot",requested=null,returnTo=null){
  const academy=section==="academy";
  const books=academy?academyBooks:pilotLessons;
  const state=academy?academyState:pilotState;
  const menu=academy?"academy":"outline";
  const unit=academy?"课":"项";
  const book=books[slug];
  const slugs=Object.keys(books).filter(key=>books[key].volume===book.volume);
  const heading=academy?academyVolumes[book.volume-1]:"配套练习";
  function save(){try{localStorage.setItem(academy?academyStoreKey:pilotStoreKey,JSON.stringify(state))}catch{}}

  const savedScene=state.scenes[slug];
  const scene={
    step:validIndex(savedScene?.step,book.steps),
    pages:book.steps.map((step,i)=>{
      const previous=savedScene?.pages?.[i];
      return {
        view:validIndex(previous?.view,step.views),
        answer:step.answers?.[previous?.answer] && Number.isInteger(previous.answer)?previous.answer:null,
        matches:step.match?.map((_,j)=>["A","B","C","D"].includes(previous?.matches?.[j])?previous.matches[j]:null)
      };
    })
  };
  if(requested && book.steps[requested.step]?.views[requested.view]){
    scene.step=requested.step;
    scene.pages[scene.step].view=requested.view;
  }
  state.scenes[slug]=scene;state.started=true;state.last=slug;save();
  const root=document.getElementById("pilot");
  root.innerHTML=`<nav class="pilot-route" aria-label="相关内容">${slugs.map((s,i)=>`<a href="#${section}/${s}" ${s===slug?'aria-current="page"':''}><span>${i+1}</span> ${books[s].name}</a>`).join("")}</nav>
    <header class="pilot-heading"><div class="kicker">${heading} ／ 第 ${slugs.indexOf(slug)+1} ${unit}</div><h1>${book.title}</h1><p>${book.lead}</p></header>
    <div class="pilot-work"><aside class="pilot-steps"><h2>本次练习</h2><div></div></aside><div class="pilot-content"></div></div>`;
  if(returnTo){
    const link=document.createElement("a");
    link.href=returnTo.href;
    link.textContent="返回第 "+returnTo.lesson+" 课";
    root.querySelector(".pilot-heading").prepend(link);
  }
  const content=root.querySelector(".pilot-content");
  let stopView=null;
  function clearView(){if(stopView){stopView();stopView=null}}
  function renderStep(focus=false){
    clearView();
    const step=book.steps[scene.step],page=scene.pages[scene.step];
    const stepsHost=root.querySelector(".pilot-steps div");
    stepsHost.replaceChildren();
    book.steps.forEach((s,i)=>pilotButton(stepsHost,s.name,()=>jump(i),i===scene.step));
    content.innerHTML=`<section class="pilot-board"><h2 tabindex="-1">${step.title}</h2><p>${step.body}</p><figure><div class="pilot-drawing"></div><figcaption></figcaption></figure><div class="pilot-views" aria-label="切换教学插图"></div><div class="figure-theory"><h3>读图原理</h3><p></p></div></section>
      <section class="pilot-exercise"><h3>${step.question}</h3><div class="pilot-answers"></div><p class="pilot-feedback" role="status"></p></section>
      <details class="pilot-reading"><summary>${academy?"延伸阅读与资料":"本练习的知识卡"+(book.sources?"与资料":"")}</summary><div class="pilot-cards"></div></details>
      <div class="pilot-turn"><button class="back">上一步</button><button class="forward"></button></div><p class="pilot-hint" role="status"></p>`;
    const views=content.querySelector(".pilot-views");
    function showView(i){
      clearView();
      page.view=i;save();const v=step.views[i];
      const drawing=content.querySelector(".pilot-drawing");
      drawing.innerHTML=v.art();
      if(v.mount)stopView=v.mount(drawing);
      content.querySelector("figcaption").textContent=v.caption;
      content.querySelector(".figure-theory p").textContent=v.theory;
      [...views.children].forEach((b,n)=>b.setAttribute("aria-pressed",n===i));
    }
    step.views.forEach((v,i)=>pilotButton(views,v.name,()=>showView(i),i===page.view));
    showView(page.view);
    const answers=content.querySelector(".pilot-answers"),feedback=content.querySelector(".pilot-feedback");
    if(step.match){
      const activate=pilotButton(answers,"对照字母图",()=>showView(step.matchView));
      activate.className="pilot-map-link";
      step.match.forEach(([prompt,correct],i)=>{
        const label=document.createElement("label");label.textContent=prompt;
        const select=document.createElement("select");label.append(select);answers.append(label);
        for(const value of ["","A","B","C","D"])select.add(new Option(value||"选择字母",value));
        select.value=page.matches[i]||"";
        select.onfocus=()=>showView(step.matchView);
        select.onchange=()=>{
          page.matches[i]=select.value;save();
          feedback.textContent=select.value===correct?`${prompt}在 ${correct}。再沿图核对其他部件。`:"沿线找一次，注意箭头指向的是整个部件还是线本身。";
          if(step.match.every(([,letter],j)=>letter===page.matches[j])) feedback.textContent="四件都找对了。换了视角，线的路径仍能帮你认出部件。";
        };
      });
    }else{
      const showAnswer=i=>{
        page.answer=i;save();feedback.textContent=step.answers[i].feedback;
        [...answers.children].forEach((b,n)=>b.setAttribute("aria-pressed",n===i));
      };
      step.answers.forEach((choice,i)=>pilotButton(answers,choice.label,()=>showAnswer(i),page.answer===i));
      if(page.answer!==null)feedback.textContent=step.answers[page.answer].feedback;
    }
    const cardsHost=content.querySelector(".pilot-cards");
    book.cards.forEach(id=>pilotButton(cardsHost,pilotCards[id].name,()=>library(-1,id)));
    const volumeLabMap={1:["打开水下抛投控层沙盘 →","#labs/cast"],3:["打开鱼竿调性弯曲实验 →","#labs/rod-reel"],4:["打开水滴轮刹车炸线实验 →","#labs/rod-reel"],5:["打开线号与装备配平工作台 →","#labs/tackle"],6:["在水下沙盘实测这类拟饵 →","#labs/cast"],7:["拍线结近照体检 →","#labs/vision"],8:["打开钓组水下试水槽 →","#labs/rigs"],9:["打开装备配平工作台 →","#labs/tackle"],10:["在水下沙盘实练控饵节奏 →","#labs/cast"],12:["打开实景辨鱼与专攻战术场 →","#labs/species"],13:["进入咬口判定实战挑战 →","#labs/contact"]};
    if(academy && volumeLabMap[book.volume]){
      const [label,href]=volumeLabMap[book.volume];
      const labLink=document.createElement("a");labLink.textContent=label;labLink.href=href;cardsHost.append(labLink);
    }
    for(const entry of (book.related||[])){
      const link=document.createElement("a");link.textContent=entry.name;link.href=entry.href;cardsHost.append(link);
    }
    if(book.sources)for(const source of book.sources){
      const link=document.createElement("a");link.textContent=source.label+" ↗";link.href=source.url;link.target="_blank";link.rel="noopener";cardsHost.append(link);
    }
    if(globalThis.alongwaterAI?.mountLessonAsk){
      const readingEl=content.querySelector(".pilot-reading");
      const askHost=document.createElement("div");
      readingEl.after(askHost);
      globalThis.alongwaterAI.mountLessonAsk(askHost,book,step);
    }
    const back=content.querySelector(".back"),forward=content.querySelector(".forward");
    const last=scene.step===book.steps.length-1;
    back.textContent=scene.step?"← 上一步":(academy?"← 课程目录":"← 教材首页");
    back.onclick=()=>{if(scene.step)jump(scene.step-1);else location.hash=menu};
    const nextInVolume=slugs[slugs.indexOf(slug)+1];
    const reason=academy&&!nextInVolume?academyNextVolumeReasons[book.volume]:null;
    const nextVolume=reason?Object.values(books).find(lesson=>lesson.volume===book.volume+1):null;
    const nextSlug=nextInVolume||nextVolume?.id;
    if(last&&nextVolume){
      const turn=content.querySelector(".pilot-turn");
      const why=document.createElement("p");
      why.className="pilot-next-volume";
      why.textContent=reason;
      turn.before(why);
      pilotButton(turn,"完成本课，返回目录",()=>completeLesson("#"+menu));
    }
    forward.textContent=last?(nextSlug?"完成本"+unit+"，进入"+books[nextSlug].name:(academy?"完成本课，返回目录":"完成练习，回到首页")):"下一步 →";
    function completeLesson(destination){
      const missing=book.steps.findIndex((s,i)=>{
        const p=scene.pages[i];
        return s.match?!s.match.every(([,letter],j)=>letter===p.matches[j]):!s.answers[p.answer]?.correct;
      });
      if(missing>=0){
        if(missing!==scene.step)jump(missing);
        content.querySelector(".pilot-hint").textContent="完成本"+unit+"前，再试一次「"+book.steps[missing].name+"」的练习。";
        content.querySelector(".pilot-exercise").scrollIntoView({block:"center"});return;
      }
      if(!state.done.includes(slug))state.done.push(slug);
      save();location.hash=destination;
    }
    forward.onclick=()=>{
      if(!last){jump(scene.step+1);return}
      completeLesson(nextSlug?section+"/"+nextSlug:menu);
    };
    if(focus)content.querySelector("h2").focus();
  }
  function jump(i){scene.step=i;save();renderStep(true)}
  renderStep();
  return clearView;
}
