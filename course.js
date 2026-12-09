const knotSource="https://www.berkley-fishing.com/blogs/news/fishing-knots-101";
const rigSource="https://www.bassmaster.com/how-to/news/carolina-rigging-in-depth/";
const fishSource="https://www.fws.gov/species/largemouth-bass-micropterus-salmoides";
const lessons=[
 ["从线轮到拟饵","前导线到底接在哪儿？","你打开饵盒，手上只有从线轮放出来的一根线。钓友递给你一截透明线和一个八字环。先把手里的东西认清，再决定怎样连接。"],
 ["练习前导结","用两根线打出第一个前导结","取两段粗细相近、颜色不同的练习线。把一根当主线，另一根当前导线。留在手里用来绕圈的一头叫线头，通往线轮或拟饵的一侧叫长端。"],
 ["认识八字环","什么时候需要八字环？","收回一个不停打转的饵，线也跟着拧起来。打开饵盒，八字环两头各有一个闭合的眼，中间可以转动。试着比较两种连接。"],
 ["组装卡罗钓组","同一条软虫，为什么走得不一样？","在岸边浅水里试拖软虫。同行的铅坠先翻过凸起，软虫隔了一段距离才跟上。亲手排一遍零件，找出这段距离从哪里来。"],
 ["水下对照","铅和钩的位置改变了什么？","用同一条软虫比较三种钓组。先看铅坠在哪一侧，再慢慢拖动，看它和软虫谁先经过隆起。"],
 ["读水找鱼","草边有动静，下一竿往哪里抛？","这片水域有大口黑鲈。你看到小鱼沿着水草边缘游动，刚才几竿却只搜过明水中央。选一条不同的路线，给下一竿一个可以解释的理由。"]
];
const order=volumes.flatMap(volume=>volume.ids);
for(const lesson of foundations)lessons[lesson.id]=[lesson.name,lesson.title,lesson.scene];
const knotSteps=[
 ["让两根线反向搭在一起","两根线重叠约一掌宽。蓝绿色长端朝左，橙色长端朝右，两个线头各从另一侧伸出来。"],
 ["用主线线头打第一个 Uni 结","把蓝绿色线头往回弯成圈。捏住交叉处，让这个线头每次都绕过两股平行线、再穿回同一个圈，重复 6～8 圈。润湿，轻拉蓝绿色线头让线圈排紧。"],
 ["换前导线，反方向再做一次","拿起橙色线头，在另一侧回折成圈。用橙色线头围住两股线，从自己的圈内穿绕 6～8 次，润湿后轻拉线头，形成第二个小结。"],
 ["拉长端，让两个结靠紧","分别握住两根长端向外慢拉。两个结会沿线相向滑动，贴紧后逐渐加力检查。若线头滑动或线圈交叠，重新打结。确认牢固后修短余线。"]
];
const cards=[
 ["主线与前导线","线轮上绕着的是主线。按需求在它的末端另接一段线，就是前导线。常见例子是编织主线接一段耐磨的尼龙或碳线。前导是这段线的用途。",0,knotSource],
 ["双 Uni 结","用两侧各自打成的 Uni 结把两根线连接起来。这里选线径相近的练习线；线径悬殊、需要频繁过导环时，还要考虑结体大小和匹配。",1,knotSource],
 ["八字环与别针","八字环两头是闭合环眼，转动有助于减轻线扭。别针有可以打开的扣口，方便换饵。带转环别针把这两个功能装在一起。抛投前让金属件留在竿尖导环外。",2,rigSource],
 ["帕洛玛结 · 线接环","① 对折约 15 厘米线，把折出的线圈穿过环眼。② 用双股线打一个松的单结，让八字环垂在下面。③ 把大线圈整个套过八字环。④ 润湿，理顺双线，慢拉长端和线头收紧并检查。先拿空环练习。",2,knotSource],
 ["卡罗钓组","主线穿滑铅、挡珠，绑转环。转环另一端接子线、钩和软虫。铅可沿主线滑动，转环为铅珠限位，子线隔开配重和钩。",3,rigSource],
 ["德州钓组","主线上穿子弹铅，再绑钩、装软饵。铅在钩前，常能靠近饵头。把钩尖浅藏进软饵能帮助通过障碍。",4,"https://www.bassmaster.com/how-to/news/35-techniques-you-should-know/"],
 ["倒钓钓组","把钩放在铅的上方，让末端铅接触底部。实际饵离底多高，取决于钩铅间距、线的角度和张力。",4,"https://www.bassmaster.com/how-to/news/35-techniques-you-should-know/"],
 ["软虫","软塑料虫形拟饵可以换用多种钓组。同样的子线长度，换不同浮力的饵、不同重量的钩，停顿时的姿态也会变。",4,rigSource],
 ["大口黑鲈与水草","成鱼会利用沉水植物作掩护伏击猎物。草缘、缺口与倒木都能帮助形成搜索假设。鱼的位置还受饵鱼、季节和水体条件影响。",5,fishSource]
];
const $=id=>document.getElementById(id);
const saved=(()=>{try{return JSON.parse(localStorage.getItem("alongwater-v1"))||{}}catch{return {}}})();
const done=new Set(Array.isArray(saved.done)?saved.done:[]);
const assembly=["滑铅","挡珠","八字环","子线","钩和软虫"];
const state={ring:false,step:0,built:0,rig:"卡罗",length:70,travel:0,route:false};
let chapter=0;
function persist(){try{localStorage.setItem("alongwater-v1",JSON.stringify({done:[...done],chapter}))}catch{}}
function action(label,fn,host,pressed){
 const b=document.createElement("button");b.textContent=label;b.onclick=fn;
 if(pressed!==undefined)b.setAttribute("aria-pressed",pressed);host.append(b);return b;
}
function updateNav(){
 $("chapters").innerHTML=order.map((id,index)=>`<a href="#${id}" ${chapter===id?'aria-current="page"':''}><span>${done.has(id)?"✓":String(index+1).padStart(2,"0")}</span>${lessons[id][0]}</a>`).join("");
 $("progress").textContent=`已完成 ${done.size} / ${lessons.length} 项练习`;
}
const pilotMenu=Object.entries(pilotLessons).map(([slug,lesson])=>({slug,name:lesson.name}));
function message(value){$("feedback").textContent=value}
function panel(title,body){
 $("practice").innerHTML=`<h2>${title}</h2><p>${body}</p><div class="choices" id="choices"></div><p role="status" class="feedback" id="feedback"></p><div class="ref" id="refs"></div>`;
}
function ref(index){action(cards[index][0]+" ↗",()=>library(index),$("refs")).className="link"}
function quiz(items,correct,yes,no){
 items.forEach((label,i)=>action(label,()=>{message(i===correct?yes:no)},$("choices")));
}
function plate(title,desc,draw){
 $("plate").innerHTML=`<div class="plate-head"><b>${title}</b><small>${desc}</small></div><div id="figure"></div><div class="controls" id="tools"></div><div class="figure-theory"><h3>读图原理</h3><p id="legacy-principle"></p></div>`;
 $("figure").innerHTML=draw;
}
function showLegacyTheory(view=0){
 $("legacy-principle").textContent=legacyTheory(chapter,{...state,view});
}
function switches(labels,key,current,change){
 const host=$("tools");
 labels.forEach((label,i)=>action(label,()=>{state[key]=current[i];change();showLegacyTheory();[...host.querySelectorAll("button")].forEach((b,j)=>b.setAttribute("aria-pressed",current[j]===state[key]))},host,current[i]===state[key]));
}
let stopKnotStudio;
function render(){
 stopKnotStudio?.();stopKnotStudio=undefined;
 updateNav();const [name,title,body]=lessons[chapter];
 $("chapter").innerHTML=`<span class="kicker">${volumes.find(v=>v.ids.includes(chapter)).name} ／ 练习 ${order.indexOf(chapter)+1}</span><h1>${title}</h1><p>${body}</p>`;
 const foundation=foundations.find(lesson=>lesson.id===chapter);
 if(foundation){foundationLesson(foundation)}else if(chapter===0||chapter===2){
  plate("连接剖面","双色走线示意",connection(state.ring));
  switches(["线直接相接","加入八字环"],"ring",[false,true],()=>{$("figure").innerHTML=connection(state.ring)});
  if(chapter===0){
   panel("手里这一截线，该绑到哪里？","沿着图，从线轮一路看到拟饵。如果只想把两段线接起来，且希望连接处能经过竿上的小导环，你会先练哪种接法？");
   quiz(["线直接接线","中间加金属环"],0,"对。下一项练习用两段练习线，把图中间的双 Uni 结亲手打出来。","金属环应留在竿尖外。切换上方连接方式，看哪种能去掉这件金属件。");ref(0);
  }else{
   panel("三个场景，分别怎么选？","点一个场景，看看这里用不用八字环，以及它究竟承担什么工作。");
   [["长前导要经过导环","用线接线结。金属环留在竿尖外，避免收进导环。"],["旋转饵让线扭转","可在合适位置加转环减轻线扭，也要检查饵有没有装歪。"],["组卡罗钓组","用转环连接主线和钩前子线，同时挡住铅珠。先把滑铅、珠子穿到主线上，再绑第一端。"]].forEach(([s,a],i)=>action(s,()=>{state.ring=i!==0;render();message(a)},$("choices")));
   ref(3);
  }
 }else if(chapter===1){
  plate("双 Uni 结 · 走线动画","蓝绿是主线，橙色是前导线","");
  stopKnotStudio=mountKnotStudio(state.step);
  knotSteps.forEach((s,i)=>action(["① 搭线","② 绕主线","③ 绕前导","④ 拉紧"][i],()=>{state.step=i;render()},$("tools"),i===state.step));
  panel(knotSteps[state.step][0],knotSteps[state.step][1]);
  action(state.step===3?"从头再练":"看下一步",()=>{state.step=(state.step+1)%4;render()},$("choices"));ref(1);
 }else if(chapter===3){
  plate("卡罗钓组","点图上的零件，或在下方按顺序组装",carolinaBench(state.built));
  $("tools").textContent=assembly.slice(0,state.built).join(" → ")||"从线轮放出的主线开始";
  panel(state.built===5?"钓组装好了":"下一件装什么？",["主线末端还空着，哪件配重要先穿上去？","让铅和结之间多一颗缓冲件。","把主线绑到一个闭合的环眼，给铅珠限位。","转环的另一端接哪段线，才能隔开铅和钩？","在子线末端完成装饵。","拉一拉两端的结，检查铅能沿主线滑动，软虫在钩上装直。下一项练习把它放进水里试拖。"][state.built]);
  [2,0,4,1,3].forEach(i=>{const b=action(assembly[i],()=>{if(i===state.built){state.built++;render()}else message("再看看提示，沿主线从竿端向饵端装配。")},$("choices"));b.disabled=i<state.built});
  action("重新装配",()=>{state.built=0;render()},$("tools"));ref(3);
 }else if(chapter===4){
  const draw=()=>{$("figure").innerHTML=rigDiagram(state.rig,state.length,state.travel)};
  plate("水下对照","剖面示意 · 尺寸未按比例",rigDiagram(state.rig,state.length,state.travel));
  switches(["卡罗","德州","倒钓"],"rig",["卡罗","德州","倒钓"],render);
  const sliderHost=document.createElement("div");
  sliderHost.className="legacy-sliders";
  $("tools").after(sliderHost);
  function slider(label,key,min,max){const l=document.createElement("label");l.textContent=label;const r=document.createElement("input");Object.assign(r,{type:"range",min,max,value:state[key]});r.oninput=()=>{state[key]=Number(r.value);draw();showLegacyTheory()};l.append(r);sliderHost.append(l)}
  slider("拖动进度","travel",0,100);if(state.rig==="卡罗")slider("子线长度","length",20,110);
  panel("拖过同一处凸起","拖动上方滑块，实时观察铅与钩经过水底隆起的先后。切到卡罗再改变子线长度；也可前往「钓组水下试水槽」对比自由钓组与 Ned 蘑菇头。");
  ref({"卡罗":4,"德州":5,"倒钓":6}[state.rig]);
  const tankLink=document.createElement("a");tankLink.href="#labs/rigs";tankLink.textContent="打开升级版钓组试水槽 →";tankLink.style.marginLeft="14px";$("refs").append(tankLink);
 }else{
  plate("草边搜索","大口黑鲈 · 岸边案例",habitat(state.route));
  switches(["先观察","显示示例路线"],"route",[false,true],()=>{$("figure").innerHTML=habitat(state.route)});
  panel("选择下一条搜索路线","想检验“鱼可能借草边埋伏”这个判断，哪条路线能让饵在草边附近停留更久？");
  quiz(["只抛向开阔水面","沿草缘经过缺口","直接越过整片水草"],1,"沿草缘经过缺口能覆盖掩护与明水的交界。换一片水域，先找类似的交界，再决定第一竿。","想一想，哪条路线能让饵经过有掩护的位置，并沿着这个区域多走一段？");ref(8);
 }
 if(!foundation)showLegacyTheory();
 const relatedScene={6:"shore",8:"bench"}[chapter];
 if(relatedScene){
   const link=document.createElement("a");
   link.href="#pilot/"+relatedScene;
   link.textContent="打开配套练习「"+pilotMenu.find(scene=>scene.slug===relatedScene).name+"」";
   $("refs").append(link);
 }
 const position=order.indexOf(chapter);
 $("prev").textContent=position===0?"← 教材首页":"← 上一项练习";
 $("next").textContent=position===order.length-1?"完成并返回首页":"完成并进入下一项练习 →";
}
function nextOutingChapter(){
 const unfinished=outingChapters.find(([id])=>!outing.state[id]?.done);
 const last=outingChapters.find(([id])=>id===outing.state.last&&!outing.state[id]?.done);
 return last||unfinished;
}
function outline(){
 const resume=nextOutingChapter();
 const primary=resume?"#outing/"+resume[0]:"#outing/log";
 const labsHtml=(globalThis.alongwaterLabs?.LAB_LIST||[]).map(l=>`<a class="lab-card${l.id==="vision"?" ai-card":""}" href="#labs/${l.id}"><span class="lab-tag">${l.tag}</span><strong>${l.name}</strong><span>${l.desc}</span></a>`).join("");
 const twinText=globalThis.alongwaterAI?.twinSummaryText?.()||"未建档";
 const aiLive=globalThis.alongwaterAI?.isLiveEnabled?.();
 $("outline").innerHTML=`<div class="outline-intro"><div><span class="kicker">${courseCounts()} · 6 个物理与 AI 实验室</span><h1>我的第一次岸钓</h1><p>同伴五次收回空饵。跟他借一套装备，练习无钩近投，再回岸边决定第六竿怎么走。</p><a class="start" href="${primary}">${!resume?"翻开我的岸钓手记":outing.state.last?"继续 · "+resume[1]:"从岸边一竿开始 →"}</a></div><div class="cover-art" aria-hidden="true">${frame(line("M0 30Q150 45 246 100",aqua,3)+worm(244,100)+bass(417,135)+line("M0 197Q200 174 395 201T660 190","#88ae94",4),"拟饵和鱼")}</div></div>
 <section class="volume"><div class="volume-heading"><h2>入门课程</h2><p>手边没有器材也能用同伴的记录练判断。</p></div><ol>${outingLinks()}</ol></section>
 <section class="labs-showcase"><div class="labs-showcase-head"><h2>交互物理与 AI 实验室</h2><p>亲手操控水下泳层、水滴轮炸线、钓组分离与辨口挑战，把隐形力学变成直觉。</p></div><div class="labs-grid">${labsHtml}</div></section>
 <div class="twin-banner"><div><strong>我的装备档案：</strong>${twinText}</div><div class="twin-links"><span class="coach-mode-pill${aiLive?" is-live":""}">${aiLive?"AI 实时模式已启用":"离线活教材模式"}</span><a href="#labs/tackle">配平建档</a><button type="button" id="home-ai-cfg">AI 设置</button></div></div>
 <nav class="directory-links" aria-label="教材导航"><a href="#academy">查看全部课程 →</a><a href="#labs">全部交互实验室 →</a><a href="#field">出钓复盘 →</a><a href="backup.html">备份与恢复</a></nav>
`;
 const cfgBtn=document.getElementById("home-ai-cfg");
 if(cfgBtn)cfgBtn.onclick=()=>globalThis.alongwaterAI?.openSettingsDialog?.(()=>outline());
}
let disposePilot;
function route(){
 if($("book").open)$("book").close();
 let fragment=location.hash.slice(1);
 if(fragment==="start"){
   const chapter=nextOutingChapter();
   fragment="outing/"+(chapter?chapter[0]:"log");
   history.replaceState(null,"","#"+fragment);
 }
 const figureRoute=/^((?:academy|pilot)\/[^/]+)\/step\/([1-9]\d*)\/view\/([1-9]\d*)$/.exec(fragment);
 const hash=figureRoute?figureRoute[1]:fragment;
 const requested=figureRoute?{step:Number(figureRoute[2])-1,view:Number(figureRoute[3])-1}:null;
 const scene=pilotMenu.find(item=>hash==="pilot/"+item.slug);
 const academyId=hash.startsWith("academy/")?hash.slice("academy/".length):"";
 const academyBook=Object.hasOwn(academyBooks,academyId);
 const target=/^\d+$/.test(hash)?Number(hash):null;
 const reading=order.includes(target);
 const marked=outing.takeReturn();
 const returnTo=marked&&marked.to===hash?{lesson:marked.lesson,href:"#"+marked.from}:null;
 stopKnotStudio?.();stopKnotStudio=undefined;
 disposePilot?.();disposePilot=undefined;
 $("reader").hidden=!reading;
 $("pilot").hidden=!scene && !academyBook;
 $("outline").hidden=reading || Boolean(scene) || academyBook;
 const chapterIndex=outingChapters.findIndex(([id])=>hash==="outing/"+id);
 if(chapterIndex>=0){disposePilot=outing.render($("outline"),chapterIndex);return}
 if(hash==="outing/log"){outing.log($("outline"));return}
 if(hash==="atlas"){outline();library();return}
 if(hash==="field"){renderFieldNotebook($("outline"));return}
 if(hash==="labs"||hash.startsWith("labs/")){
   const labSlug=hash==="labs"?"":hash.slice(5);
   disposePilot=globalThis.alongwaterLabs?.render?.($("outline"),labSlug);
   return;
 }
 if(hash==="academy"){academyIndex();return}
 if(academyBook){disposePilot=renderPilot(academyId,"academy",requested,returnTo);return}
 if(scene){
   disposePilot=renderPilot(scene.slug,"pilot",requested,returnTo);
   return;
 }
 if(!reading){outline();return}
 chapter=target;render();persist();
 const nav=$("chapters"),current=nav.querySelector("[aria-current]");
 if(current && nav.scrollWidth>nav.clientWidth){
   current.scrollIntoView({inline:"center",block:"nearest"});
 }
}
$("prev").onclick=()=>location.hash=String(order[order.indexOf(chapter)-1]??"outline");
$("next").onclick=()=>{
 done.add(chapter);persist();
 location.hash=String(order[order.indexOf(chapter)+1]??"outline");
};
function enterPage(){
 route();
 if($("book").open)return;
 const heading=document.querySelector("#outline:not([hidden]) h1, #pilot:not([hidden]) h1, #reader:not([hidden]) h1");
 if(heading && heading.getClientRects().length){
   heading.tabIndex=-1;
   heading.focus({preventScroll:true});
 }
 window.scrollTo(0,0);
}
window.addEventListener("hashchange",enterPage);
document.addEventListener("DOMContentLoaded",()=>{
 enterPage();
 if("serviceWorker" in navigator && (location.protocol==="https:" || location.hostname==="localhost" || location.hostname==="127.0.0.1")){
   navigator.serviceWorker.register("./sw.js").catch(()=>{});
 }
},{once:true});
