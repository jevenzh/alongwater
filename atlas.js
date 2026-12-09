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

// Search objects, teaching terms and view names, keeping their primary lesson visible in each result.
function atlasLookup(entries,root,volumes){
  const field=document.createElement("input");
  field.type="search";
  field.placeholder="例如：八字环、Neko、草边";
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
    text:[volume.name,course.name,card.name,card.text,...(card.views||[]).flatMap(v=>[v.name,v.caption,v.theory])].filter(Boolean).join(" ").normalize("NFKC").toLowerCase()
  }))));
  field.oninput=()=>{
    const terms=field.value.normalize("NFKC").toLowerCase().match(/\p{Script=Han}+|[a-z0-9]+|[^\s\p{P}\p{S}]/gu) || [];
    const searching=terms.length>0;
    root.hidden=searching;
    results.hidden=!searching;
    results.replaceChildren();
    count.textContent="";
    if(!searching)return;
    const matches=items.filter(item=>terms.every(term=>item.text.includes(term)));
    count.textContent=matches.length?"找到 "+matches.length+" 个知识点":"没有找到相关知识点，可换一个部件名或现象再查。";
    for(const {course,card,context} of matches){
      const li=document.createElement("li");
      const button=document.createElement("button");
      const trail=document.createElement("small");
      trail.textContent=context;
      button.append(card.name,trail);
      button.onclick=()=>library(-1,card.key,course.href);
      li.append(button);
      results.append(li);
    }
  };
}
