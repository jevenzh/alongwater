// The first outing follows one borrowed outfit. The specialist library keeps its own order.
const outingChapters = [
  ["shore","同伴五竿没口，你看出了什么？"],
  ["bench","把借来的装备摆上桌"],
  ["rig","让这套装备能做无钩练习"],
  ["cast","把练习塞送到近处目标"],
  ["sixth","回到岸边，接过第六竿"],
  ["bank","换一片水，自己做决定"]
];
// Only these beginner reference links offer a verified way back to their lesson.
const outingReferenceReturns={rig:["pilot/rod","academy/knot-palomar"],cast:["academy/reel-spin-cycle"]};
const outing = (() => {
  const key="alongwater-first-outing-v1";
  let state={};
  let pendingReturn=null;
  try {
    const stored=JSON.parse(localStorage.getItem(key));
    if(stored && typeof stored==="object" && !Array.isArray(stored))state=stored;
  } catch {}
  function save(){
    try{
      let latest;
      try{latest=JSON.parse(localStorage.getItem(key))}catch{}
      // A different tab may have updated another chapter since this page opened.
      if(latest && typeof latest==="object"){
        for(const [slug] of outingChapters){
          if(slug!==state.last && latest[slug])state[slug]=latest[slug];
        }
      }
      localStorage.setItem(key,JSON.stringify(state));
    }
    catch{const note=document.querySelector(".outing-storage");if(note)note.hidden=false}
  }
  function render(host,index){
    const [slug,title]=outingChapters[index];
    state.last=slug;
    const page=state[slug] && typeof state[slug]==="object"?state[slug]:{};
    state[slug]=page;
    host.innerHTML='<article class="field-notebook outing"><a href="#outline">← 教材首页</a><p class="kicker"></p><h1></h1><section class="field-panel"></section><p class="outing-storage" hidden>当前浏览器无法保存，离开前请抄下需要的记录。</p></article>';
    host.querySelector(".outing").dataset.chapter=slug;
    host.querySelector(".kicker").textContent='第一次岸钓 ／ 第 '+(index+1)+' 课';
    host.querySelector("h1").textContent=title;
    const panel=host.querySelector("section");
    const form=document.createElement("form");
    panel.append(form);
    const cleanup=[];
    function add(tag,copy,parent=form){
      const el=document.createElement(tag);el.textContent=copy;parent.append(el);return el;
    }
    function write(id,label,options){
      const wrap=add("label",label);
      const input=document.createElement(options?"select":"textarea");
      if(options){
        input.add(new Option("请选择",""));
        for(const opt of options)input.add(new Option(opt,opt));
      }else{input.rows=2;input.maxLength=600}
      input.required=true;input.name=id;input.value=typeof page[id]==="string"?page[id]:"";
      wrap.append(input);
      input.oninput=()=>{page[id]=input.value;input.setCustomValidity("");save()};
      return input;
    }
    function figure(view){
      const fig=add("figure",""),drawing=add("div","",fig);
      drawing.innerHTML=view.art();
      if(view.mount)cleanup.push(view.mount(drawing));
      for(const control of drawing.querySelectorAll("button"))control.type="button";
      if(slug==="shore"){
        const stage=drawing.querySelector(".shore-stage");
        const play=stage.querySelector(".shore-toggle");
        stage.prepend(play);
        play.classList.add("outing-play");
      }
      add("figcaption",view.caption,fig);
    }
    function reading(text,route){
      const a=add("a",text);a.href="#"+route;a.className="outing-reference";
      if((outingReferenceReturns[slug]||[]).includes(route))
        a.onclick=event=>{
          if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
          pendingReturn={to:route,from:"outing/"+slug,lesson:index+1};
        };
    }
    function map(){
      const svg=add("div","");
      svg.innerHTML='<svg viewBox="0 0 360 145" role="img" aria-label="岸位在左下。五条旧线通向中央明水，草缘在右侧，近岸浅湾在左上。"><rect width="360" height="145" fill="#dceeea"/><path d="M0 0Q75 45 36 83L69 145H0" fill="#d8c99a"/><path d="M295 0Q251 38 267 71T335 105L360 102V0" fill="#88ae88"/><g stroke="#467d80" fill="none"><path d="M48 107L188 48 M48 107L196 50 M48 107L193 55 M48 107L184 51 M48 107L190 58"/></g><circle cx="48" cy="107" r="4"/><g fill="#214244" font-size="15"><text x="8" y="132">岸位</text><text x="83" y="28">浅湾</text><text x="163" y="81">明水</text><text x="276" y="48">草缘</text></g></svg>';
      return svg.firstElementChild;
    }
    let check=()=>true;
    const shore=pilotShore.steps,bench=pilotBench.steps;
    if(slug==="shore"){
      add("p","同伴把拟饵抛出去，又收回来。播放这一竿，跟着它看落点和回来的路线。");
      figure(shore[0].views[0]);
      add("h2","同伴又抛了四次");map();
      add("p","五次都没见鱼碰饵。图里的每条线代表一次回收。");
      const places=["近岸浅湾","明水中央","草缘"];
      const covered=write("covered","五条回收线都经过了哪里？",places);
      const untried=write("untried","选一片还没有搜过的水。",places);
      const feedback=add("p","");
      feedback.setAttribute("role","status");
      function compare(){
        covered.setCustomValidity("");
        untried.setCustomValidity("");
        if(covered.value && covered.value!=="明水中央")
          covered.setCustomValidity("沿着五条线再看一次，它们重叠经过哪片水？");
        if(untried.value==="明水中央")
          untried.setCustomValidity("这片明水已经搜过，试着找一块线还没经过的水。");
        feedback.textContent=covered.validationMessage && covered.value?covered.validationMessage:
          untried.validationMessage && untried.value?untried.validationMessage:
          covered.value && untried.value?"对，五竿都经过明水，"+untried.value+"还没搜过。没见到咬口，仍不能断定这里没有鱼。":"";
      }
      covered.addEventListener("input",compare);
      untried.addEventListener("input",compare);
      compare();
      write("observation","留给第六竿的便条：已经看见了什么？哪一片水还没有搜过？");
    }else if(slug==="bench"){
      add("p","同伴把刚才用的装备递给你。沿着线从储线处走到末端，找出手的动作怎样传到水里。");
      figure(bench[0].views[0]);figure(bench[1].views[3]);
      const labels=bench[1].match.map(([prompt,letter],i)=>[write("part"+i,prompt,["A","B","C","D"]),letter]);
      check=()=>{
        const wrong=labels.find(([el,letter])=>el.value!==letter);
        if(!wrong)return true;
        wrong[0].setCustomValidity("再沿反向图核对这个部件，留意线连接的两个端点。");
        wrong[0].reportValidity();return false;
      };
      write("motion","摇柄转动以后，什么被收回？线松着时，饵会立刻动吗？");
    }else if(slug==="rig"){
      add("p","借到的 S60L 标注为 3–10 g。桌上有一枚 5 g 无钩练习塞，另一枚 9 g 塞已经加了 3 g 配件。先核对整套抛出物。");
      figure(pilotRod.steps[1].views[1]);
      const weight=write("load","今天拿哪一套练习？",["5 g 整塞","9 g 塞加 3 g 配件"]);
      check=()=>{if(weight.value==="5 g 整塞")return true;weight.setCustomValidity("把配件也算进去，12 g 超过这支竿的上限。");weight.reportValidity();return false};
      add("h2","从轮上的线走到空环");
      figure(academyBooks["reel-spin-cycle"].steps[1].views[1]);
      add("p","确认轮脚固定、导环对齐，沿线检查每一环。用适配的练习线和可容双股的闭合空环练连接，再将同一做法用在无钩塞上。");
      figure(academyBooks["knot-palomar"].steps[0].views[0]);
      add("p","润湿、慢慢收紧，查看线圈是否整齐，逐渐拉紧检查有没有滑动。有磨损或滑动就停下重接。");
      write("rigCheck","用实物走一遍，或在桌面推演：如果连接检查没有通过，你会看到什么，又会怎样处理？");
    }else if(slug==="cast"){
      const lesson=academyBooks["cast-spinning"];
      add("p",lesson.lead);
      for(const step of lesson.steps){add("h2",step.name);add("p",step.body)}
      add("p","有人进入落区就取消这一投。有器材时，用相同站位、近处软目标和同一枚塞，先做三次记录。没有器材时读同伴的三投：目标左侧约一步、左侧半步、左侧一步。");
      write("mode","这是谁的落点？",["我的无钩实练","同伴的课堂记录"]);
      for(let i=1;i<=3;i++)write("cast"+i,"第 "+i+" 投相对目标的位置",["左侧","目标内","右侧","偏近","偏远"]);
      const chart=add("div","");
      chart.setAttribute("aria-live","polite");
      function plot(){
        const spots={"左侧":[68,71],"目标内":[135,71],"右侧":[202,71],"偏近":[135,109],"偏远":[135,31]};
        const counts={};
        const marks=[1,2,3].map(i=>{
          const v=page["cast"+i];if(!Object.hasOwn(spots,v))return "";
          const [x,y]=spots[v],n=counts[v]||0;counts[v]=n+1;
          return '<text x="'+(x-10+12*n)+'" y="'+y+'">'+i+'</text>';
        });
        chart.innerHTML='<svg viewBox="0 0 270 140" role="img" aria-label="三次落点示意，数字表示投次"><rect width="270" height="140" fill="#eff5ef"/><circle cx="135" cy="68" r="22" fill="none" stroke="#557e77"/><g fill="#873f23" font-size="15">'+marks.join("")+'</g><text x="9" y="132" font-size="12">从这里向前抛 ↑</text></svg>';
      }
      plot();form.addEventListener("input",plot);
      write("adjust","三次落点有什么规律？下一轮你会固定什么、检查什么？");
    }else if(slug==="sixth"){
      add("p","回到开场那片允许岸钓的水域，站位和落区已确认净空。同伴换回原先的下沉饵。五竿都经过明水，现在由你选第六竿。");
      const chart=map();
      if(state.shore?.observation)add("blockquote","我的开场记录："+state.shore.observation);
      const routeOptions=["再走明水","沿草外缘","探近岸浅湾"];
      const points=[[192,51],[264,58],[93,35]];
      const track=document.createElementNS("http://www.w3.org/2000/svg","line");
      track.setAttribute("x1",48);track.setAttribute("y1",107);
      track.setAttribute("stroke","#a84325");track.setAttribute("stroke-width",3);
      track.setAttribute("stroke-dasharray","5 3");chart.append(track);
      function drawRoute(value){
        const point=points[routeOptions.indexOf(value)];
        track.setAttribute("visibility",point?"visible":"hidden");
        if(point){track.setAttribute("x2",point[0]);track.setAttribute("y2",point[1])}
      }
      drawRoute(page.route);
      if(!page.revealed){
        const routeChoice=write("route","选一个落点，在图上查看整条回收路线",routeOptions);
        routeChoice.addEventListener("input",()=>drawRoute(routeChoice.value));
        write("predict","保留哪些条件？你选的路线和停收时机会让饵经过哪里？");
        add("p","回收中途，竿尖轻点了一下。");
        write("first","在看到后续之前，记下你此刻敢肯定的一件事。");
      }else{
        add("blockquote",page.route+" · "+page.predict+"。刚才的记录："+page.first);
        add("p",({"再走明水":"这一竿重复了原先的走廊，可比较同一路线先后的变化。","沿草外缘":"这一竿增加了草与明水交界处的覆盖。","探近岸浅湾":"这一竿补上了岸边浅湾的观察，水层仍需另行核对。"})[page.route]);
        add("h2","同一个开头，两种后续");
        for(const view of academyBooks["contact-replay"].steps[0].views)figure(view);
        write("result","播放两段记录。哪段出现持续位移？补写一句观察，并给出一个仍有可能的解释。");
      }
    }else{
      add("p","换到一条陌生小河。上游窄弯的岸后是步道，有人间歇经过；下游有一段开阔缓流，落区边界还没查清。借来的仍是同一套轻型装备。水面偶尔有小波纹。");
      write("decision","你打算在哪里做什么？也可以补观察或今天收竿。");
      write("reason","哪条现场证据支持这个决定？抛之前还有什么条件必须确认？");
      write("revise","如果现场发生什么变化，你会改主意？");
    }
    const submit=add("button",slug==="sixth"&&!page.revealed?"锁定判断，查看后续记录":slug==="bank"?"保存决定，看我的出钓页":"记下这次练习，继续 →");
    submit.type="submit";
    form.onsubmit=e=>{
      e.preventDefault();
      for(const el of form.querySelectorAll("textarea"))if(!el.value.trim()){el.setCustomValidity("请写下自己的观察。");el.reportValidity();return}
      if(!check())return;
      if(slug==="sixth"&&!page.revealed){page.revealed=true;save();route();window.scrollTo(0,0);return}
      page.done=true;save();location.hash=index===5?"outing/log":"outing/"+outingChapters[index+1][0];
    };
    if(slug==="sixth"&&page.revealed){
      const retry=add("button","重新推演这一竿");retry.type="button";
      retry.onclick=()=>{page.revealed=false;page.done=false;page.result="";save();route();window.scrollTo(0,0)};
    }
    if(slug==="rig"){reading("竿身参数与型号资料","pilot/rod");reading("帕洛玛结的限制与资料","academy/knot-palomar")}
    if(slug==="cast")reading("复习纺车轮怎样放线与收线","academy/reel-spin-cycle");
    if(globalThis.alongwaterAI?.mountSocraticWidget){
      const slot=document.createElement("div");
      slot.className="outing-coach-slot";
      panel.append(slot);
      globalThis.alongwaterAI.mountSocraticWidget(slot,{
        contextType:"outing-"+slug,
        title:"第一次岸钓 · 第 "+(index+1)+" 课："+title,
        scenario:slug==="bank"?"陌生小河，上游岸后步道有行人，下游落区边界未查清，水面偶有波纹。":title,
        getText:()=>[...form.querySelectorAll("textarea,select")].map(el=>el.value.trim()).filter(Boolean).join(" / ")
      });
    }
    save();
    return ()=>cleanup.forEach(stop=>stop?.());
  }
  function log(host){
    host.innerHTML='<article class="field-notebook outing"><a href="#outline">← 教材首页</a><h1>我的第一次岸钓手记</h1><section class="field-panel"></section><a href="#field">继续记一次实际出钓 →</a></article>';
    host.querySelector(".outing").dataset.chapter="log";
    const panel=host.querySelector("section");
    const rows=[
      ["shore","开场观察",["covered","untried","observation"]],["bench","装备的传力路线",["motion"]],
      ["rig","连接检查",["load","rigCheck"]],["cast","三投落点与下一轮练习",["mode","cast1","cast2","cast3","adjust"]],
      ["sixth","第六竿与后续证据",["route","predict","first","result"]],["bank","陌生小河的决定",["decision","reason","revise"]]
    ];
    if(state.bank?.done){const feedback=document.createElement("p");feedback.textContent="对照你的决定：步道人流会改变身后的净空，下游的落区仍需核实。小波纹本身不能确定鱼种。若你决定等待或收竿，写清重新评估的条件，这同样是一份完整决定。";panel.append(feedback)}
    for(const [slug,label,keys] of rows){
      const a=document.createElement("a");a.href="#outing/"+slug;a.textContent=label;
      const p=document.createElement("p");p.textContent=keys.map(k=>state[slug]?.[k]).filter(Boolean).join(" · ")||"尚未记录";
      panel.append(a,p);
    }
    if(outingChapters.every(([id])=>state[id]?.done)){
      const next=document.createElement("section");
      next.className="field-panel outing-next";
      const heading=document.createElement("h2");
      heading.textContent="六课完成，接下来按需要选";
      const list=document.createElement("ul");
      for(const [id,need] of [
        ["field-borrow","想换一片水域，或先核对场地与装备再开口借："],
        ["cast-spinning","接着练无钩基础抛，把同一枚塞连续送到近处目标："],
        ["water-structure","到陌生岸线先画两条路线，学会看地形与遮蔽物："],
        ["field-no-bites","十竿没口时，用搜过的面积和现场证据决定下一步："]
      ]){
        const book=academyBooks[id];
        if(!book)continue;
        const li=document.createElement("li");
        li.append(document.createTextNode(need));
        const a=document.createElement("a");a.href="#academy/"+id;a.textContent=book.name;
        li.append(a);
        list.append(li);
      }
      next.append(heading,list);
      panel.after(next);
    }
  }
  return {render,log,state,takeReturn(){const r=pendingReturn;pendingReturn=null;return r}};
})();
