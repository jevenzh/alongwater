// Each record has its own storage key so adding an entry cannot overwrite a different outing.
globalThis.renderFieldNotebook = (() => {
  const prefix = "alongwater-field-v1/";
  const session = new Map();
  const fields = [
    ["observation","亲眼看见或手上感觉到什么？"],
    ["hypothesis","我的猜想"],
    ["keep","这次保持什么？"],
    ["change","只改变什么？"],
    ["watch","看到什么会改变我的判断？"],
    ["result","试过之后，实际发生了什么？"]
  ];
  const plan = (cue, hypothesis, keep, change, watch, course, href) =>
    ({cue,hypothesis,keep,change,watch,course,href});
  const paths = [
    {name:"全程没口", question:"回想落点和回收路线，哪些水域确实搜过？", plans:[
      plan("多竿都经过同一片明水","可能漏搜了草带外侧。","同一只饵、站位和收线节奏。","改一个落点，让饵经过此前没搜过的边缘。","分别记两条路线的跟随、触碰和空竿；若两边反复都没反应，再考虑水层。","草边的搜索路线","#5"),
      plan("落点换过，起收时机始终相同","饵可能多次走在相近水层。","确认是下沉型饵，在同一落点用相近速度收线。","在可控浅水对照一段不同的停顿。","记触底、带草或跟随出现的位置。缺少可见差异时先重看饵的实际轨迹。","浮沉与泳层","#academy/lure-depth")]},
    {name:"看见鱼跟到岸边", question:"最后看清的是鱼靠近，还是已经碰到了饵？",plans:[
      plan("只看到跟随和掉头","鱼注意到了饵，但这次回收节奏可能不合适。","保留饵、路线和大致水层。","在相近位置加入一次短停。","记录掉头位置和是否出现实际接触；多次无差异就削弱这项猜想。","从鱼的角度看","#7"),
      plan("碰到软饵尾部，未看清碰钩","鱼可能只接触到了拖尾；先核查饵钩装配。","保留同一套钩、饵和过水路线。","在岸上对照饵体和钩位，若装歪则只修正装配。","记录下一次接触的是尾部、钩附近，还是看不清；一次尾碰无法判断钩尖是否刺入。","软饵配钩与配重","#academy/rig-hook-weight")]},
    {name:"持续受力后脱落",question:"回收时，末端的钩、饵还在吗？",plans:[
      plan("钩和饵都还在","可能在控鱼途中松过线，也可能钩没有挂牢。","在装配和钩况确认正常后，保留原器材与路线。","只检查并改进竿轮衔接，避免主动送出多余松线。","记录持续受力、变松、脱落的先后；若始终保持张力仍脱落，再查钩位等因素。","渔轮的泄力与受力","#academy/reel-drag-brake"),
      plan("钩或整套末端已经丢失","线或连接处可能失效，断因仍待核实。","记录原线材、连接方式与发生位置。","停止抛投，检查导环与余线，替换受损段并无钩检查新连接。","先记录实物损伤与连接检查结果。缺失的断端不能独自证明原结滑脱。","鱼线标注与磨损检查","#academy/line-label-wear")]},
    {name:"反复挂底或断线",question:"重复遇阻的是同一位置，还是不同地方？",plans:[
      plan("在相近的位置反复卡住","回收路径可能穿过石缝或枝杈。","保持饵、配重和收法；先核对线段完整。","从安全岸位改扫障碍外缘。","记录新旧路径发生卡顿的位置；多处仍卡住时，再查钩型与泳层。","从铅钩位置辨认钓组","#academy/rig-layout"),
      plan("余线局部有磨毛或缺口","线段可能在接触障碍时受损。","保留原线材信息和可复述的擦碰位置。","停止使用受损线段。剪除并重新连接，先在无钩状态下检查。","回看损伤是否又集中在同一段；如果更换后不同位置仍受损，检查导环等接触点。","识别磨损线段","#academy/line-label-wear")]},
    {name:"练习塞抛不出去",question:"在无钩、四周净空的练习场景中，线究竟有没有放出去？",plans:[
      plan("纺车轮出手后几乎没放线","拨线架或控线手指可能尚未完成释放动作。","用同一枚符合竿标的无钩练习塞。","先在静止状态分解开架与控线：观察哪个动作让线可以越过杯口。","写出线能自由放出的那一步；若操作正确仍受阻，再查导环路径。","纺车轮怎样收放线","#academy/reel-spin-cycle"),
      plan("有出线，末端重量没核对过","完整抛出物的重量可能不在竿标范围。","在桌上使用同一支竿并核对型号。","称练习塞和全部连接件，只选范围内的组合再练。","若重量原本就在范围内，把这个猜想记为未获支持，另查轮和抛投动作。","核对竿与抛出物","#academy/rod-match-load")]},
    {name:"放线时冒出松圈",question:"是哪一种轮，线圈出现在抛出还是收回时？",plans:[
      plan("水滴轮，饵已减速而线杯还在转","线杯可能转得比饵拉走线的速度快。","排好线后，保留同一枚无钩练习塞与安全站位。","按该轮说明，只逐步调整抛投刹车或拇指控杯中的一项。","记录松圈出现在出手、中途还是落地；不同阶段复现时重新判断。","刹车、泄力与控杯","#academy/reel-drag-brake"),
      plan("纺车轮，收线前已有明显松线","松弛的线圈可能被直接收进了线杯。","保留同一套轮线，先在岸上无钩练习。","手动合架后先确认线到导线轮，处理松线后再慢摇柄。","观察收回时线圈是否仍松散；若持续出现，检查线量与线况。","观察纺车轮收线","#academy/reel-spin-cycle")]}
  ];

  function make(tag, text, className) {
    const node=document.createElement(tag);
    if(text!==undefined)node.textContent=text;
    if(className)node.className=className;
    return node;
  }
  function makeButton(text, handler) {
    const button=make("button",text);button.type="button";button.onclick=handler;
    return button;
  }
  function valid(value) {
    return value && typeof value.id==="string" && Number.isFinite(value.created) &&
      typeof value.topic==="string" && fields.every(([key])=>typeof value[key]==="string");
  }
  function entries() {
    const found=new Map();
    let readable=true;
    try{
      for(const key of Object.keys(localStorage)){
        if(!key.startsWith(prefix))continue;
        try{
          const record=JSON.parse(localStorage.getItem(key));
          if(valid(record) && key===prefix+record.id)found.set(record.id,record);
        }catch{ /* Continue reading other entries if one record is damaged. */ }
      }
    }catch{readable=false}
    for(const [id,record] of session)found.set(id,record);
    return {records:[...found.values()].sort((a,b)=>b.created-a.created),readable};
  }
  function save(record) {
    try{
      localStorage.setItem(prefix+record.id,JSON.stringify(record));
      session.delete(record.id);
      return true;
    }catch{
      session.set(record.id,record);
      return false;
    }
  }
  function newId() {
    return [...crypto.getRandomValues(new Uint32Array(4))].map(n=>n.toString(16).padStart(8,"0")).join("");
  }
  return function renderFieldNotebook(host) {
    const root=make("section",undefined,"field-notebook");
    host.replaceChildren(root);
    const back=make("a","← 教材首页");back.href="#outline";
    root.append(back,make("h1","这一竿，告诉了你什么？"),make("p","从亲眼看到的最后一个现象开始。选一条能用下一竿检验的猜想，出钓回来再补上结果。"));
    if(outing.state.last){const journal=make("a","翻开我的第一次岸钓手记");journal.href="#outing/log";root.append(journal)}
    const choices=make("section",undefined,"field-panel");
    root.append(choices);
    choices.append(make("h2","你遇到了什么？"));
    const topics=make("div",undefined,"field-options");
    const cues=make("div",undefined,"field-cues");
    const planHost=make("div",undefined,"field-plan");
    choices.append(topics,cues,planHost);
    const editor=make("section",undefined,"field-panel");
    editor.hidden=true;root.append(editor);
    const history=make("section",undefined,"field-history");root.append(history);
    const status=make("p",undefined,"field-status");
    status.setAttribute("role","status");root.append(status);
    let draft=null;
    function selectedButton(host,index){
      [...host.children].forEach((button,i)=>button.setAttribute("aria-pressed",String(i===index)));
    }
    function chooseTopic(index){
      const item=paths[index];selectedButton(topics,index);
      planHost.replaceChildren();
      const prompt=make("h3",item.question);
      const buttons=make("div",undefined,"field-options");cues.replaceChildren(prompt,buttons);
      item.plans.forEach((p,i)=>buttons.append(makeButton(p.cue,()=>{
        selectedButton(buttons,i);showPlan({topic:item.name,...p});
      })));
      selectedButton(buttons,-1);
    }
    function showPlan(p){
      const hypothesis=make("h3","可检验的猜想"),list=make("dl");
      for(const [title,body] of [["保持",p.keep],["改变",p.change],["观察",p.watch]]){
        list.append(make("dt",title),make("dd",body));
      }
      const lesson=make("a","回教材看「"+p.course+"」");lesson.href=p.href;
      const begin=makeButton("用这条线索写记录",()=>{
        if(draft){
          status.textContent="先保存或收起下方正在编辑的记录，然后可以用新线索另写一条。";
          editor.scrollIntoView({block:"start"});return;
        }
        const record={id:newId(),created:Date.now(),topic:p.topic,observation:p.cue,hypothesis:p.hypothesis,
          keep:p.keep,change:p.change,watch:p.watch,result:""};
        edit(record);
      });
      planHost.replaceChildren(hypothesis,make("p",p.hypothesis),list,lesson,begin);
    }
    paths.forEach((item,index)=>topics.append(makeButton(item.name,()=>chooseTopic(index))));
    selectedButton(topics,-1);
    function edit(record){
      draft={...record};editor.hidden=false;
      const heading=make("h2","我的出钓记录");heading.tabIndex=-1;
      const form=make("form");
      const voiceWrap=make("div",undefined,"coach-actions");
      voiceWrap.style.marginBottom="10px";
      editor.replaceChildren(heading,make("p","把示例改成自己的经过，或直接点语音速记。结果可先空着，回来再补。记录保存在当前浏览器，请勿填写身份或详细地点。"),voiceWrap,form);
      const inputs={};
      for(const [key,prompt] of fields){
        const label=make("label",prompt),input=make("textarea");
        input.value=draft[key];input.rows=2;input.maxLength=2000;input.required=key==="observation";inputs[key]=input;
        label.append(input);form.append(label);
      }
      if(globalThis.alongwaterAI?.createVoiceButton){
        voiceWrap.append(globalThis.alongwaterAI.createVoiceButton((parsed,raw)=>{
          for(const [k,val] of Object.entries(parsed)){
            if(inputs[k] && val) inputs[k].value=val;
          }
          status.textContent="语音已转为结构化对照卡（原文：「"+raw.slice(0,40)+"」），确认后点保存记录。";
        },status));
      }
      const submit=make("button","保存记录");submit.type="submit";
      const cancel=makeButton("取消此次编辑",()=>{draft=null;editor.hidden=true;status.textContent="已取消此次编辑。";history.querySelector("h2").focus()});
      form.append(submit,cancel);
      if(globalThis.alongwaterAI?.mountSocraticWidget){
        const coachSlot=make("div");
        editor.append(coachSlot);
        globalThis.alongwaterAI.mountSocraticWidget(coachSlot,{
          contextType:"field",
          title:"出钓复盘 · "+draft.topic,
          scenario:"钓手正在填写现场单变量对照实验记录。",
          getText:()=>fields.map(([k,lbl])=>inputs[k].value.trim()?lbl+"："+inputs[k].value.trim():"").filter(Boolean).join("\n")
        });
      }
      form.onsubmit=event=>{
        event.preventDefault();
        for(const [key] of fields)draft[key]=inputs[key].value.trim();
        if(!draft.observation){inputs.observation.focus();return}
        const stored=save(draft);
        draft=null;editor.hidden=true;showHistory();
        status.textContent=stored?"记录已保存在当前浏览器，可随时回来补结果。":"浏览器未能保存。记录暂留在当前页面，刷新前请复制需要的文字。";
        history.querySelector("h2").focus();
      };
      status.textContent="";heading.focus();
    }
    function showHistory(){
      const {records,readable}=entries(),title=make("h2","已记下的出钓");title.tabIndex=-1;
      history.replaceChildren(title);
      if(!readable)history.append(make("p","当前浏览器无法读取本机记录。仍可练习并在本次页面内记录。"));
      if(!records.length){history.append(make("p","还没有记录。先从上方选择遇到的现象。"));return}
      const synth=globalThis.alongwaterAI?.synthesizeFieldLogs?.(records);
      if(synth){
        const banner=make("div",undefined,"lab-readout");
        banner.style.marginBottom="12px";
        banner.append(document.createTextNode("跨次复盘洞察："+synth.summary+" 推荐专项练习："));
        const labA=make("a",synth.recLab.name+" →");labA.href=synth.recLab.href;
        banner.append(labA);
        history.append(banner);
      }
      for(const record of records){
        const entry=make("details"),date=new Date(record.created);
        const name=make("summary",date.toLocaleDateString("zh-CN")+" · "+record.topic+" · "+(record.result?"已补结果":"待补结果"));
        const data=make("dl");
        for(const [key,label] of fields)data.append(make("dt",label),make("dd",record[key]||"待记录"));
        const change=makeButton("编辑或补结果",()=>{
          if(draft){status.textContent="已有一条记录正在编辑，请先保存或取消。";editor.querySelector("h2").focus();return}
          edit(record);
        });
        entry.append(name,data,change);history.append(entry);
      }
    }
    showHistory();
  };
})();
