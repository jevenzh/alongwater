function knotVideo(index){
 const video={1:"JA66TPi9gT4",3:"Sj7kyqzLmuw"}[index];
 return video ? ` · <a class="source" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${video}">Berkley 真人演示 ↗</a>` : "";
}
function atlasTerms(book) {
  return book.cards.map(key=>({key,name:pilotCards[key].name,text:pilotCards[key].text}));
}

function atlasSteps(book) {
  return book.steps.map((step,index)=>({
    key:"step-"+index, step:index, name:step.name, text:step.body, views:step.views
  }));
}

function atlasCourses(volume) {
  const courses=(legacyVolumeLinks[volume]||[]).map(([name,href])=>{
    if(href.startsWith("#pilot/")){
      const book=pilotLessons[href.slice(7)];
      return {name,href,items:[...atlasTerms(book),...atlasSteps(book)],sources:book.sources};
    }
    const id=Number(href.slice(1));
    const lesson=foundations.find(item=>item.id===id);
    const items=cards.flatMap(([title,text,owner,url],index)=>owner===id?[{
      key:"legacy-"+index,name:title,text,url,video:knotVideo(index)
    }]:[]);
    if(lesson){
      lesson.views.forEach(([title,caption],index)=>{
        items.push({
          key:"observation-"+index,name:title,
          views:[{name:title,caption,theory:legacyTheory(id,{view:index}),art:()=>foundationDrawing(id,index)}],
          legacyArt:true
        });
      });
    }
    return {name,href,items};
  });
  for(const book of Object.values(academyBooks)){
    if(book.volume===volume)courses.push({
      name:book.name,href:"#academy/"+book.id,sources:book.sources,
      items:[{key:"overview",name:book.volume===12?"物种辨认与地区资料":book.title,text:book.lead},...atlasSteps(book),...atlasTerms(book)]
    });
  }
  return courses;
}

function atlasDetails(host,className,title,group) {
  const entry=document.createElement("details");
  entry.className=className;
  entry.setAttribute("name",group);
  const heading=document.createElement("summary");
  heading.textContent=title;
  entry.append(heading);
  host.append(entry);
  return entry;
}

function atlasIllustration(host,card,courseHref) {
  const figure=document.createElement("figure");
  if(card.legacyArt)figure.className="atlas-legacy-art";
  const drawing=document.createElement("div");
  const caption=document.createElement("figcaption");
  const theory=document.createElement("p");
  theory.className="atlas-theory";
  figure.append(drawing,caption,theory);
  const hasStep=Number.isInteger(card.step)&&/^#(?:academy|pilot)\//.test(courseHref);
  function show(i){
    const view=card.views[i];
    drawing.replaceChildren();
    if(!view.mount){
      // A self-contained image keeps SVG pattern and gradient IDs private to this card.
      const documentSvg=new DOMParser().parseFromString(view.art(),"image/svg+xml");
      const svg=documentSvg.documentElement;
      svg.setAttribute("xmlns","http://www.w3.org/2000/svg");
      const image=document.createElement("img");
      image.alt=svg.getAttribute("aria-label")||view.name;
      image.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(new XMLSerializer().serializeToString(svg));
      drawing.append(image);
    }
    if(hasStep){
      const link=document.createElement("a");
      link.className="lesson-link";
      link.href=courseHref+"/step/"+(card.step+1)+"/view/"+(i+1);
      link.textContent=view.mount?"打开课内演示 →":"打开课内图示 →";
      drawing.append(link);
    }
    caption.textContent=view.caption;
    theory.textContent=view.theory||"";
  }
  if(card.views.length>1){
    const label=document.createElement("label");
    label.className="atlas-views";
    label.textContent="对照图";
    const select=document.createElement("select");
    card.views.forEach((view,i)=>select.add(new Option(view.name,i)));
    select.onchange=()=>show(Number(select.value));
    label.append(select);
    host.append(label);
  }
  host.append(figure);
  show(0);
}

function library(index=-1,termId,requestedCourse) {
  const book=$("book"), entries=$("entries");
  const currentHash=location.hash.split("/step/")[0];
  const quickKey=termId || (index>=0?"legacy-"+index:null);
  const volumes=academyVolumes.map((name,i)=>({name,number:i+1,courses:atlasCourses(i+1)}));
  const courses=volumes.flatMap(volume=>volume.courses);
  const current=courses.find(course=>course.href===currentHash);
  const containsKey=course=>course.items.some(card=>card.key===quickKey);
  const target=requestedCourse?courses.find(course=>course.href===requestedCourse):quickKey && !(current && containsKey(current))?courses.find(containsKey):current;
  entries.replaceChildren();
  const root=document.createElement("div");
  root.className="atlas-shelves";
  entries.append(root);
  atlasLookup(entries,root,volumes);
  let focusTarget;
  for(const volume of volumes){
    if(!volume.courses.length)continue;
    const shelf=atlasDetails(root,"atlas-volume",volume.name,"atlas-volumes");
    shelf.dataset.volume=volume.number;
    for(const course of volume.courses){
      const section=atlasDetails(shelf,"atlas-lesson",course.name,"atlas-lessons-"+volume.number);
      section.dataset.href=course.href;
      if(course===target){
        shelf.open=true;
        section.open=true;
        focusTarget=section.firstElementChild;
      }
      const toCourse=document.createElement("a");
      toCourse.className="lesson-link";
      toCourse.href=course.href;
      toCourse.textContent=course.href===currentHash?"返回当前内容":course.href.startsWith("#academy/")?"阅读这一课 →":"打开练习 →";
      section.append(toCourse);
      for(const item of course.items){
        const card=atlasDetails(section,"atlas-card",item.name,"atlas-cards-"+course.href);
        card.dataset.key=item.key;
        const fill=()=>{
          if(card.childElementCount>1)return;
          if(item.text){
            const text=document.createElement("p");
            text.textContent=item.text;
            card.append(text);
          }
          if(item.views)atlasIllustration(card,item,course.href);
          if(item.url)card.insertAdjacentHTML("beforeend",`<a class="source" target="_blank" rel="noopener" href="${item.url}">阅读资料 ↗</a>${item.video||""}`);
        };
        card.ontoggle=()=>{if(card.open)fill()};
        if(course===target && quickKey===item.key){
          card.open=true;
          fill();
          focusTarget=card.firstElementChild;
        }
      }
      if(course.sources?.length){
        const refs=document.createElement("div");
        refs.className="atlas-sources";
        for(const {label,url} of course.sources){
          const link=document.createElement("a");
          link.className="source";link.href=url;link.target="_blank";link.rel="noopener";
          link.textContent=label+" ↗";
          refs.append(link);
        }
        section.append(refs);
      }
    }
  }
  if(!book.open)book.showModal();
  book.scrollTop=0;
  if(focusTarget){
    focusTarget.focus({preventScroll:true});
    focusTarget.scrollIntoView({block:"nearest"});
  }
}
$("entries").onclick=e=>{
  const link=e.target.closest(".lesson-link");
  if(!link)return;
  $("book").close();
  if(link.hash===location.hash && link.hash.includes("/step/"))route();
};
$("library").onclick=()=>library();
$("book").addEventListener("close",()=>{
  if(location.hash==="#atlas" && !$("book").open)history.replaceState(null,"","#outline");
});

// Search objects, teaching terms, view names, angler slang, and field symptoms.
const atlasSynonyms = [
  ["抛不出去","练习塞抛不出去","不出线","抛不出","抛投","纺车轮","拨线架","食指控线","竿标"],
  ["炸线","炒粉","爆线","松圈","水滴轮","控杯","抛投刹车","鸟巢"],
  ["打龟","空军","没口","无口","全程没口","咬口","复盘"],
  ["挂底","挂地球","卡挂","挂草","防挂","倒木","断线"],
  ["黑鱼","生鱼","雷鱼","乌鳢","channa"],
  ["桂鱼","桂花鱼","鳜","鳜鱼","siniperca"],
  ["白鱼","翘嘴","翘嘴鲌","翘嘴红鲌","culter","chanodichthys"],
  ["宽口","牛仔鱼","溪哥","马口","马口鱼","opsariichthys"],
  ["加州鲈","黑鲈","大口黑鲈","micropterus","bass"],
  ["黑鲷","黑棘鲷","acanthopagrus"],
  ["乌鱼","鲻","mugil"],
  ["太空豆","挡豆","止挡","滑铅","固定铅","德州"],
  ["卡罗","卡罗莱纳","转环","八字环","子线"],
  ["倒钓","drop shot","dropshot"],
  ["自由钓组","free rig","freerig"],
  ["无铅","weightless","senko","棒虫"],
  ["微物","ul","溪流","小饵","2 g","1–8 g"],
  ["摇滚","胖子","crank","crankbait","舌板"],
  ["振动","颤泳","vib","rippin","平额"],
  ["波爬","popper","水面","撞水"],
  ["铅笔","pencil","溜狗","walk-the-dog"],
  ["亮片","勺形亮片","旋转亮片","复合亮片","spinnerbait","spoon"],
  ["铁板","岸抛铁板","jig","重心"],
  ["卷尾","桨尾","虾形","软虫","软饵","t尾"],
  ["前导","前导线","主线","pe","编织线","碳线","尼龙","线径","号数"],
  ["fg","fg结","albright","双uni","帕洛玛","克林奇","活圈","线结"],
  ["跑鱼","脱钩","洗鳃","泄力","刺鱼","咬口","跟饵","追饵"],
  ["风肚","线弧","松线","侧风","读水","流缝","回流","等深线","水温"]
];
function expandAtlasTerms(terms){
  const groups = terms.map(term => {
    const alts = new Set([term]);
    for(const syn of atlasSynonyms){
      if(syn.some(word => word === term || (term.length >= 2 && word.includes(term)) || (word.length >= 2 && term.includes(word)))){
        for(const word of syn) alts.add(word);
      }
    }
    return [...alts];
  });
  return groups;
}
function atlasLookup(entries,root,volumes){
  const field=document.createElement("input");
  field.type="search";
  field.placeholder="搜部件、鱼种、俗称或现象：八字环、炸线、抛不出去、黑鱼…";
  const label=document.createElement("label");
  label.className="atlas-search";
  label.append("查知识点",field);
  const results=document.createElement("ul");
  results.className="atlas-results";
  results.hidden=true;
  const count=document.createElement("p");
  count.setAttribute("role","status");
  entries.prepend(label,count,results);
  const items=volumes.flatMap(volume=>volume.courses.flatMap(course=>course.items.map(card=>({
    course,card,context:volume.name+" · "+course.name,
    title:(card.name+" "+course.name).normalize("NFKC").toLowerCase(),
    text:[volume.name,course.name,card.name,card.text,...(card.views||[]).flatMap(v=>[v.name,v.caption,v.theory])].filter(Boolean).join(" ").normalize("NFKC").toLowerCase()
  }))));
  const quickRoutes=[
    {name:"抛不出去 / 不出线排查与练习",context:"交互实验室 · 纺车轮与出线",href:"#academy/reel-spin-cycle",text:"抛不出去 练习塞抛不出去 不出线 拨线架 食指控线 纺车轮 抛投"},
    {name:"炸线 / 炒粉 · 水滴轮刹车与拇指控杯模拟",context:"交互实验室 · 物理模拟",href:"#labs/rod-reel",text:"炸线 炒粉 爆线 松圈 水滴轮 刹车 控杯 拇指 鱼竿 调性 硬度"},
    {name:"水下抛投控层沙盘 · 浮沉/抽停/风肚实时模拟",context:"交互实验室 · 物理模拟",href:"#labs/cast",text:"控饵 泳层 下沉 浮水 悬停 米诺 摇滚 vib 软虫 抽停 停顿 风肚 搜索路线"},
    {name:"钓组水下试水槽 · 德州/卡罗/倒钓/自由/Ned 对比",context:"交互实验室 · 物理模拟",href:"#labs/rigs",text:"钓组 德州 卡罗 倒钓 自由钓组 ned wacky 挡豆 太空豆 止挡 滑铅 防挂"},
    {name:"咬口判定挑战 · 辨别触底、挂草、横流与真咬口",context:"交互实验室 · 实时模拟",href:"#labs/contact",text:"咬口 触底 挂草 挂底 刺鱼 跑鱼 脱钩 扬竿 竿尖 线动"},
    {name:"装备配平与线号换算工作台（PE号 / lb / mm / g / oz）",context:"交互实验室 · 装备配平",href:"#labs/tackle",text:"配竿 装备搭配 线号 pe 号数 拉力 线径 换算 预算 马口 翘嘴 鳜鱼 黑鲈 黑鱼 黑鲷"},
    {name:"按现象排查出钓问题（空军 / 跟饵 / 跑鱼 / 挂底 / 抛不出去）",context:"出钓复盘 · 现场诊断",href:"#field",text:"空军 打龟 全程没口 没口 抛不出去 挂底 挂地球 断线 跑鱼 脱钩 炸线 松圈 复盘"}
  ];
  field.oninput=()=>{
    const terms=field.value.normalize("NFKC").toLowerCase().match(/\p{Script=Han}+|[a-z0-9]+|[^\s\p{P}\p{S}]/gu) || [];
    const searching=terms.length>0;
    root.hidden=searching;
    results.hidden=!searching;
    results.replaceChildren();
    count.textContent="";
    if(!searching)return;
    const directMatches=items.filter(item=>terms.every(term=>item.text.includes(term)));
    const expandedGroups=expandAtlasTerms(terms);
    const synonymMatches=directMatches.length?directMatches:items.filter(item=>expandedGroups.every(alts=>alts.some(a=>item.text.includes(a))));
    const scored=synonymMatches.map(item=>{
      let score=0;
      for(const t of terms){
        if(item.title.includes(t))score+=10;
        else if(item.text.includes(t))score+=4;
        else score+=1;
      }
      return {item,score};
    }).sort((a,b)=>b.score-a.score).map(x=>x.item);
    const labMatches=quickRoutes.filter(r=>terms.every(t=>r.text.includes(t)) || (!directMatches.length && expandedGroups.every(alts=>alts.some(a=>r.text.includes(a)))));
    const total=scored.length+labMatches.length;
    count.textContent=total?"找到 "+total+" 个相关知识点与实验":"没有找到相关知识点，可换一个部件名、鱼种俗称或现场现象再查。";
    for(const {course,card,context} of scored.slice(0,30)){
      const li=document.createElement("li");
      const button=document.createElement("button");
      const trail=document.createElement("small");
      trail.textContent=context;
      button.append(card.name,trail);
      button.onclick=()=>library(-1,card.key,course.href);
      li.append(button);
      results.append(li);
    }
    for(const route of labMatches){
      const li=document.createElement("li");
      const link=document.createElement("a");
      link.className="lesson-link atlas-lab-result";
      link.href=route.href;
      const trail=document.createElement("small");
      trail.textContent=route.context;
      link.append(route.name,trail);
      li.append(link);
      results.append(li);
    }
  };
}
