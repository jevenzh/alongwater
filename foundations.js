// IDs 0–5 belong to the original lessons and their saved bookmarks.
const foundations = [
  {
    id: 6, name: "看懂一次抛投", title: "岸边那个人，为什么一直收线？",
    scene: "想象你第一次走到池塘边。一个人把小鱼形状的东西抛出去，摇几下把手，又把它收回来。跟着这次抛投，看清路亚到底在做什么。",
    views: [
      ["抛出去", "这种人造的假饵叫拟饵。路亚，就是由人操控拟饵，尝试引起鱼的注意和攻击。此刻他先把饵送到想探索的那片水。"],
      ["收回来", "摇轮收线，线牵着拟饵往岸边走。饵经过的位置、速度和动作，都可以由人改变。"],
      ["再抛一次", "第二次换个方向，让饵经过刚才没有搜过的水。一竿可以看成一次小小的搜索。"]
    ],
    task: "用自己的话说，一竿在做什么？",
    options: ["让拟饵走过一段想探索的水", "每次都要尽量抛得远"],
    answer: 0, yes: "对。近岸也有值得探索的地方。下一个练习跟着一条鱼，看看它对经过的拟饵会有什么反应。",
    retry: "再看第三幅图。两次抛投的方向不同，饵就经过了不同的水。"
  },
  {
    id: 7, name: "从鱼的角度看", title: "假饵没有生命，鱼为什么会追？",
    scene: "换到水下看。小鱼从草边游过，大鱼有时会跟上去。拟饵的轮廓、闪光和摆动也可能引起注意。点开三种结果，观察你究竟能从岸上判断什么。",
    views: [
      ["饵从远处过", "这一次饵离鱼很远。岸上只知道没咬口，单凭这一竿还看不出这条鱼喜不喜欢这个饵。"],
      ["鱼跟过来", "鱼跟了一段，说明它注意到了饵。追上去的鱼也可能转身离开。"],
      ["鱼追近", "鱼追到了饵边。两者挨得近，仍要观察它有没有张口碰饵。一次跟随还说不清鱼的动机。"]
    ],
    task: "看见鱼追到岸边又掉头，你能确定什么？",
    options: ["今天这种饵一定能钓到鱼", "至少有一条鱼注意到了这个饵"],
    answer: 1, yes: "正是。这是比“今天空军”更具体的一条观察。", retry: "回看“鱼跟过来”，把亲眼看到的动作和你猜测的原因分开。"
  },
  {
    id: 8, name: "竿、轮、线、饵", title: "一套装备，哪一件负责什么？",
    scene: "借来一支已经装好的竿。从手握的地方一直看到水里，先认四件东西。下次别人说“收线”，你就知道手和水里的饵是怎样连在一起的。",
    views: [
      ["竿", "握着竿柄，把饵抛出去。改变竿尖的位置，也会改变拉线的方向。"],
      ["轮", "装在竿上的线轮储存鱼线。摇把手，放出去的线就会被收回。"],
      ["线", "线从轮上出来，穿过竿上的小环，通往拟饵。这些小环叫导环。"],
      ["饵", "线的末端连接拟饵。线一动，饵就可能跟着动；松线时则要看饵自身会浮还是会沉。"]
    ],
    task: "饵已经到了水里，你要把放出去的线收回来。",
    options: ["只把竿举高，一直不摇轮", "摇动轮上的把手"],
    answer: 1, yes: "对。举竿可以牵动饵，持续把线收回线轮靠的是摇轮。", retry: "试着点“轮”，看看它的两个工作。"
  },
  {
    id: 9, name: "看懂第一盒假饵", title: "三只饵摆在桌上，你会怎样认它们？",
    scene: "打开饵盒，里面有一条柔软的虫、一条带小舌板的硬鱼，还有一片弯金属。挑一件，先从看得见的结构认识它。",
    views: [
      ["软虫", "柔软的虫形饵要配钩才能用，常能更换配重。后面会用同一条软虫比较不同装法。"],
      ["米诺", "这只是带舌板的小鱼形硬饵。收线时舌板受到水的作用，饵会摆动并下潜。停下来以后会浮、悬或沉，得看具体型号。"],
      ["勺形亮片", "弯曲的金属片在水中摆动时会反光。先在能看清的浅水观察，记住它随收线速度怎样变化。"]
    ],
    task: "哪一只适合拿来做“同一条饵，换个配重和钩的位置”的实验？",
    options: ["软虫", "带固定舌板的米诺"],
    answer: 0, yes: "对。等你理解了竿、轮、线、饵，再学“钓组”就能把这个词和实际装配联系起来。", retry: "找一找，哪种饵可以直接换一枚钩、另选配重？"
  },
  {
    id: 10, name: "第一次站到水边", title: "拿到装好的竿，先站在哪里？",
    scene: "朋友已经替你装好装备。站到陌生岸边，先把竿放低，看脚下、身后和头顶。第一次练动作可以用无钩练习塞，在允许练习的空旷区域进行。",
    views: [
      ["看岸上", "选择平稳、远离湿滑边缘的站位。查看水域管理方关于垂钓和开放区域的告示。"],
      ["看身后和上方", "抛投前确认身后和侧面无人，头顶远离电线，挥竿范围避开树枝。有人走近就停手。"],
      ["看水面", "先看清回收路线和水边障碍。穿好适合水边活动的救生衣，选一个自己能站稳、也能从容收回练习塞的位置。"]
    ],
    task: "同伴从身后走近，你已经做好抛投准备。",
    options: ["轻一点抛出去", "停下来，等挥竿范围清空"],
    answer: 1, yes: "对。每次出手前都要重新确认身边的人和障碍。", retry: "抛投准备动作也会扫过身后的空间。"
  },
  {
    id: 11, name: "收线和停顿", title: "在看得见的浅水里，给饵走一条路线",
    scene: "这次只看一只会下沉的饵。把它送到看得清的位置，缓缓收回，在半途停手，再接着收。",
    views: [
      ["缓缓收线", "保持节奏，观察饵向你的方向走。看它在表面、半水，还是靠近底部。"],
      ["停一下", "这只下沉型饵在停顿时继续下落。换成浮水型饵，停顿后的方向就可能相反。"],
      ["再收线", "恢复相近的速度，把这段路线走完。想比较效果，下次只改变停顿长短，观察同一只饵。"]
    ],
    task: "想知道停顿有什么影响，下一竿怎么比？",
    options: ["同时换饵、换位置并加快速度", "同一个位置和饵，改变停顿时间"],
    answer: 1, yes: "对。一次只改变一件事，你才容易把水里的变化和手上的动作联系起来。", retry: "同时改变三件事，回头很难解释是哪一步起了作用。"
  },
  {
    id: 12, name: "复盘一次空军", title: "十竿没口，下一竿用来验证什么？",
    scene: "十竿都从明水收回来。对照同一片岸边，先记下搜过的地方，再决定下一竿要验证什么。",
    views: [
      ["观察", "十次落点很近，回收路线几乎重叠。每次都未见跟饵，也没感觉到咬口。"],
      ["猜想", "草缘还没搜过，鱼也可能在别的水层。俯视只看平面路线，水深另看侧视。"],
      ["下一竿", "站在原处，用同一只饵和相同的收线节奏，让饵经过草缘。记下反应出现在回收的哪一段。"]
    ],
    task: "哪一句更适合写进今天的出钓记录？",
    options: ["这片水没有鱼", "同一只饵搜过明水十次，未见跟饵；草缘还没试"],
    answer: 1, yes: "这条记录留下了可重复的条件，也给下一次出钓留了一个明确问题。", retry: "没有看到鱼，能证明的只有这几次尝试的结果。"
  }
];

const volumes = [
  {name:"看懂路亚", goal:"从岸上跟到水下，看完一次抛投和鱼的反应。", ids:[6,7]},
  {name:"认清手里的装备", goal:"认出竿、轮、线、饵，能说出各自负责什么。", ids:[8,9]},
  {name:"体验第一竿", goal:"借一套装好的装备，选站位，观察收线和停顿。", ids:[10,11]},
  {name:"亲手接好线", goal:"分清线接线、线接环，再跟着动画练前导结。", ids:[0,1,2]},
  {name:"让同一条饵换个走法", goal:"装一套卡罗钓组，比较铅与钩的位置怎样影响饵。", ids:[3,4]},
  {name:"自己决定下一竿", goal:"从鱼的习性选路线，把一次空军写成下次能验证的问题。", ids:[5,12]}
];

function recapMap(view) {
  const oldRoute = "#245c65";
  const newRoute = "#994623";
  const details = [
    "十次明水回收从相近的落点回到左侧同一站位，草缘还没搜过。",
    "明水旧路线和站位不变。草带外缘标为待试，鱼位与水层待验证。",
    "明水旧路线保留。草缘新路线从右侧落点向左，回到同一岸边站位。"
  ];
  const label = (x,y,word,color="#173d3e",anchor="middle") =>
    `<text x="${x}" y="${y}" fill="${color}" text-anchor="${anchor}" font-size="18" font-weight="600" paint-order="stroke" stroke="#edf5df" stroke-width="2" stroke-linejoin="round">${word}</text>`;
  const returnTraces = Array.from({length:10},(_,i)=>`<path d="M${275+(i%3)*4} ${53+i*1.6} Q154 ${87+i*1.3} 78 151"/>`).join("");
  const reeds = Array.from({length:9},(_,i)=>{
    const x=204+i*14, y=[199,191,185,182,185,188,189,194,196][i];
    return `<path d="M${x-5} ${y+7}q6 -7 0 -13m4 13q6 -8 9 -11 M${x+13} ${y+19}q6 -7 1 -12m4 11q4 -6 10 -8"/>`;
  }).join("");
  return `<svg class="recap-map" viewBox="0 0 360 226" role="img" aria-label="俯视示意。${details[view]}">
    <rect width="360" height="226" fill="#cae5df"/>
    <path d="M0 0H44C34 29 64 46 49 77S82 126 78 151Q70 168 105 185T143 226H0Z" fill="#e8d6a7"/>
    <path d="M44 0C34 29 64 46 49 77S82 126 78 151Q70 168 105 185T143 226" fill="none" stroke="#8b805d" stroke-width="2.4"/>
    <path d="M57 9C53 33 79 50 62 79S91 128 91 151Q90 165 116 175T158 226" fill="none" stroke="#79ada0" stroke-width="1.4"/>
    <path d="M182 208C198 181 222 165 253 171S325 176 360 202V226H192Z" fill="#a3bf8c"/>
    <g fill="none" stroke="#4d785a" stroke-width="2.2" stroke-linecap="round">${reeds}</g>
    ${view===1?`<path d="M168 196C187 167 214 153 253 159S323 163 348 181" fill="none" stroke="${newRoute}" stroke-width="2.4" stroke-dasharray="2 5" stroke-linecap="round"/>${label(248,147,"待试草缘",newRoute)}`:""}
    <g fill="none" stroke="${oldRoute}" stroke-width="1.2" opacity=".32">${returnTraces}</g>
    <path d="M280 60Q154 94 78 151" fill="none" stroke="${oldRoute}" stroke-width="2.4"/>
    <path d="M171 92l-9 10 14 1" fill="none" stroke="${oldRoute}" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="280" cy="60" r="5" fill="#f5f7e7" stroke="${oldRoute}" stroke-width="2.4"/>
    ${view===2?`<path data-recap-route d="M312 148Q196 153 78 151" fill="none" stroke="${newRoute}" stroke-width="3" stroke-dasharray="7 5"/>
      <path d="M255 145l-12 5.5 12 5" fill="none" stroke="${newRoute}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="312" cy="148" r="5" fill="#f5f7e7" stroke="${newRoute}" stroke-width="2.4"/>
      ${label(312,133,"草缘落点",newRoute)}
      <circle data-recap-lure r="6" visibility="hidden" fill="${newRoute}" stroke="#fff4d8" stroke-width="2"/>`:""}
    <path d="M69 151h-18v-19" fill="none" stroke="#725f39" stroke-width="1.7"/>
    <circle cx="78" cy="151" r="7" fill="#fff5db" stroke="#173d3e" stroke-width="2.3"/>
    <circle cx="78" cy="151" r="2.6" fill="#173d3e"/>
    ${label(12,126,"岸边站位","#503c24","start")}
    ${label(151,62,"明水")}
    ${label(277,39,"明水落点",oldRoute)}
    ${label(206,123,"10 次回收",oldRoute)}
    ${label(242,212,"草带","#294d2f")}
  </svg>`;
}

function playRecapRoute(map,button) {
  if(button.getAttribute("aria-disabled")==="true") return;
  const route=map.querySelector("[data-recap-route]");
  const lure=map.querySelector("[data-recap-lure]");
  const length=route.getTotalLength();
  const started=performance.now();
  button.setAttribute("aria-disabled","true");
  button.textContent="正在回收";

  function draw(now) {
    if(!map.isConnected) return;
    const progress=Math.min((now-started)/2200,1);
    const {x,y}=route.getPointAtLength(progress*length);
    lure.setAttribute("transform",`translate(${x} ${y})`);
    lure.setAttribute("visibility","visible");
    if(progress<1) requestAnimationFrame(draw);
    else {
      button.removeAttribute("aria-disabled");
      button.textContent="重播新路线";
    }
  }

  draw(started);
}

function foundationDrawing(id, view) {
  if(id===12) return recapMap(view);
  const bed=line("M0 187Q150 174 330 195T660 184","#98b6a1",4);
  const minnow=(x,y)=>`<g transform="translate(${x} ${y})"><path d="M-31 0Q-9 -19 28 -2Q12 15 -31 4L-40 12L-38 -8Z" fill="#e4c881" stroke="#253e41" stroke-width="3"/><circle cx="18" cy="-3" r="3" fill="#18383b"/><path d="M25 3l13 9 -4 3 -15 -9" fill="#a4d9df"/></g>`;
  let art;
  if(id===8) {
    const points=[[162,111],[112,150],[404,83],[540,142]];
    const [x,y]=points[view];
    art=line("M44 155L110 128",amber,12)+line("M112 128Q199 85 292 65",silver,6)+reel(110,151)+line("M117 138L286 72Q411 72 518 142",aqua,3)+minnow(546,142)+`<circle cx="${x}" cy="${y}" r="35" fill="none" stroke="#ffdf74" stroke-dasharray="6 5" stroke-width="3"/>`+caption(x,32,foundations[2].views[view][0],amber);
  } else if(id===9){
    const samples=[worm(73,119),minnow(332,118),'<ellipse cx="537" cy="115" rx="36" ry="13" transform="rotate(-22 537 115)" fill="url(#steel)"/>'];
    art=samples.map((sample,i)=>`<g opacity="${i===view?1:.45}">${sample}</g>`).join("")+caption([111,330,534][view],178,["软虫","米诺","勺形亮片"][view],amber);
  } else if(id===7){
    art=bed+bass([135,321,414][view],125)+minnow([474,438,476][view],124)+caption(330,55,["拟饵从远处经过","鱼跟着拟饵移动","鱼追到饵旁"][view]);
  } else if(id===10) {
    art=line("M10 154H308L395 193H650","#a8b59e",7)+line("M387 146Q480 137 650 146",aqua,3)+
      '<circle cx="165" cy="83" r="12" fill="#f3ca8d"/>'+line("M164 97v32m0-21l27 4m-27 17l-11 23m11-23 13 23",silver,6)+line("M190 114l59-56",amber)+caption([150,300,492][view],36,["脚下能否站稳？","挥竿空间够吗？","饵会经过哪里？"][view]);
  } else {
    const points=[[460,90],[449,146],[288,126]];
    const [x,y]=points[view];
    art=bed+line(`M35 47Q140 74 ${x-12} ${y}`,aqua,3)+minnow(x,y)+caption(329,35,foundations.find(f=>f.id===id).views[view][0],amber);
  }
  return frame(art,foundations.find(f=>f.id===id).views[view][1]);
}

function foundationLesson(lesson) {
  const recap=lesson.id===12;
  plate(lesson.name,recap?"俯视 · 箭头指向岸边":"按顺序点图下的动作","");
  const explanation=document.createElement("p");
  explanation.className="scene-note";
  $("figure").after(explanation);
  const playback=recap?document.createElement("div"):null;
  if(playback){
    playback.className="recap-playback";
    $("tools").after(playback);
  }
  const select=i=>{
    $("figure").innerHTML=foundationDrawing(lesson.id,i);
    explanation.textContent=lesson.views[i][1];
    showLegacyTheory(i);
    [...$("tools").children].forEach((button,index)=>button.setAttribute("aria-pressed",index===i));
    if(playback){
      playback.replaceChildren();
      if(i===2 && !matchMedia("(prefers-reduced-motion: reduce)").matches){
        const map=$("figure").querySelector("svg");
        const button=action("播放新路线",()=>playRecapRoute(map,button),playback);
      }
    }
  };
  lesson.views.forEach(([label],i)=>action(label,()=>select(i),$("tools")));
  select(0);
  panel(lesson.task,"");
  quiz(lesson.options,lesson.answer,lesson.yes,lesson.retry);
}
