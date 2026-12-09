// Bench coordinates follow the rod from butt to tip. Only the transfer plate reverses the view.
let benchPatternSeq = 0;
function benchDrawing(mode, part = "") {
  const mirror = mode === "transfer";
  const split = mode === "apart";
  const dark = "#274b4e", coral = "#c26335", gold = "#ffc960";
  const paint = (key, normal) => part === key ? "#dc6b3c" : normal;
  const labelSize=mirror?27:22;
  const labelWidth=label=>(mirror?1.2:label.length)*labelSize+14;
  const leader = (x,y,tx,ty,label) => `<g><path d="M${x} ${y}L${tx} ${ty+5}" fill="none" stroke="#638081" stroke-width="1.7"/><rect x="${tx-labelWidth(label)/2}" y="${ty-labelSize+1}" width="${labelWidth(label)}" height="${labelSize+7}" rx="9" fill="#fffaf0"/><text x="${tx}" y="${ty+3}" text-anchor="middle" font-size="${labelSize}" font-weight="600" fill="#234648">${label}</text></g>`;
  const mirrorX = x => mirror ? 600-x : x;
  const rod = `<g stroke-linejoin="round">
    <path d="M44 100 Q280 91 520 68 Q315 96 45 108 Z" fill="${paint("竿",dark)}"/>
    <path d="M36 97L107 93Q113 98 107 108L37 112Q29 105 36 97Z" fill="#bc8958" stroke="${dark}" stroke-width="2.3"/>
    <path d="M44 99l5 8m11-10l5 9m13-10l4 8" stroke="#95673e" stroke-width="2"/>
    <path d="M109 96l55-4 1 11-57 4Z" fill="#728d8d" stroke="${dark}" stroke-width="2"/>
    <path d="M115 95l2 10m44-13l2 10" stroke="#d1d9cc" stroke-width="4"/>
    ${[[232,88,8],[325,83,6],[404,76,5],[466,72,4],[518,68,3]].map(([x,y,r])=>`<path d="M${x-4} ${y}l4 9" stroke="${dark}" stroke-width="2.6"/><ellipse cx="${x}" cy="${y+12}" rx="${r}" ry="${r*.69}" fill="none" stroke="${paint("导环",dark)}" stroke-width="2.4"/>`).join("")}
    </g>`;
  const shift=split?31:0;
  const reel = `<g transform="translate(0 ${shift})" stroke="${dark}" stroke-linejoin="round" stroke-width="2.7">
    <path d="M116 105l32-2 0 4-12 3q-1 11 8 18l-8 10q-13-9-10-27l-10-2Z" fill="#bdc9ba"/>
    <path d="M135 124q17-7 29 8l-4 22q-19 17-34-4-4-17 9-26Z" fill="${paint("轮","#6a9692")}"/>
    <path d="M153 132q13-15 23-11l-1 20-14 7Z" fill="#9abbb4"/>
    <path d="M164 128l24-3 2 15-25 3Z" fill="${paint("线杯",gold)}"/>
    <path d="M165 126l2 18m20-21l3 18" stroke="${dark}" stroke-width="4"/>
    <path d="M169 130l15-2m-15 6l15-2m-14 6l14-2" stroke="#947541" stroke-width="1.6"/>
    <path d="M159 144Q192 158 199 131Q199 117 189 118" fill="none" stroke="#486b6d"/>
    <circle cx="190" cy="118" r="3" fill="#c3ddcd"/>
    <path d="M142 143l-17 17-14 1" fill="none" stroke-width="4"/><rect x="102" y="156" width="12" height="11" rx="4" fill="#385c59"/>
    </g>`;
  const fishline = split ? '<path d="M213 137 Q277 177 374 147T494 142" fill="none" stroke="#167b7a" stroke-width="3.3"/>' :
    '<path d="M181 131L190 118L232 100L325 95L404 88L466 84L518 80Q549 115 544 151" fill="none" stroke="#117879" stroke-width="2.6"/>';
  const lure = `<g transform="translate(${split?530:544} ${split?179:151}) rotate(12)">
    <path d="M1 0Q12-14 35 0Q24 14 1 4Z" stroke="${dark}" stroke-width="2" fill="${paint("饵","#e5a24e")}"/>
    <path d="M22 8q5 13 10 4l-1-4" fill="none" stroke="${dark}" stroke-width="2"/><circle cx="5" cy="0" r="1.8" fill="${dark}"/></g>`;
  const shape = `<g transform="${mirror?'translate(600 0) scale(-1 1)':''}">${rod}${reel}${fishline}${lure}</g>`;
  const labels=mirror?
    [[87,103,94,51,"A"],[550,153,546,195,"B"],[144,147,129,201,"C"],[534,111,446,148,"D"]]:
    [[75,104,64,52,"鱼竿"],[141,145+shift,83,202,"渔轮"],[split?330:355,split?156:93,355,split?196:48,"鱼线"],[550,split?180:152,508,204,"拟饵"]];
  let overlay=labels.map(([x,y,tx,ty,s])=>leader(mirrorX(x),y,mirrorX(tx),ty,s)).join("");
  const traces={"线":[324,157],"线杯":[180,131],"导环":[325,95],"饵":[548,151],"竿":[84,103],"轮":[142,145]};
  if(traces[part]){
    let [x,y]=traces[part];
    if(split && part==="轮")y+=shift;
    if(split && part==="饵"){x=542;y=179}
    overlay+=`<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="${coral}" stroke-width="3" stroke-dasharray="5 4"/>`;
  }
  const patId = `bench-dots-${++benchPatternSeq}`;
  return `<svg class="bench-art" viewBox="0 0 600 230" role="img" aria-label="${mirror?'反向摆放的竿轮线饵，四个部位用 A 到 D 标出':split?'鱼竿、渔轮、鱼线、拟饵的拆解图':'从线杯穿过导环直到拟饵的完整装配'}"><defs><pattern id="${patId}" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".8" fill="#c9b98d"/></pattern></defs><rect width="600" height="230" fill="#fff5d9"/><rect width="600" height="230" fill="url(#${patId})"/>${shape}${overlay}</svg>`;
}

function benchTray(kind) {
  const hard=kind==="硬饵", kit=kind==="工具";
  const illustration=kit?
    '<g stroke="#365453" stroke-width="6" stroke-linejoin="round"><path d="M199 72l21 45-42 58 20 9 40-61 62-35-7-14-62 26Z" fill="#b4cebe"/><path d="M211 134l-26 39m45-40l24 39" stroke="#ce7446" stroke-width="13"/><circle cx="226" cy="118" r="6" fill="#f8cf75"/></g>':
    hard?'<g stroke="#344c4b" stroke-width="3.4"><path d="M170 108Q205 61 319 106Q263 150 174 122Z" fill="#e6aa60"/><path d="M211 130q-1 38 17 20l-1-11m39-13q2 34 17 16l-2-10" fill="none"/><circle cx="191" cy="102" r="5" fill="#344c4b"/></g>':
    '<path d="M167 109Q196 84 245 112T312 100q15-24 26-10" stroke="#b65f42" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M185 102l2 9m10-12 2 9m10-10 2 10m11-7 1 9m11-5 1 9" stroke="#884732" stroke-width="4"/>';
  return `<svg viewBox="0 0 480 214" role="img" aria-label="${kind}结构示意"><rect width="480" height="214" fill="#fff5d9"/><rect x="30" y="24" width="420" height="166" rx="21" stroke="#c9bca2" stroke-dasharray="8 4" fill="none"/>${illustration}<text x="240" y="55" text-anchor="middle" font-size="19" fill="#395457">${kit?'控钩用长嘴钳':hard?'带钩硬饵':'尚未装钩的软虫'}</text></svg>`;
}
const pilotBench={
  name:"桌上一整套",title:"刚才那一竿，是哪四件东西一起完成的？",
  lead:"回到桌边，把刚才那套纺车装备放平。先认整套，再拆开；从线杯出发，用手指沿着线一直追到饵。",
  related:[{name:"在真实照片上找轮座和线杯",href:"#academy/real-rod-photo"}],
    cards:["rod","reel","line","spool","guides","lure"],
  steps:[
    {name:"拆开装备",title:"手摇的是轮，水里动的是饵，中间经过了什么？",
      body:"从装好的状态开始。切到拆解视图，再逐件找回它的位置。",
      views:[
        {name:"看整套",art:()=>benchDrawing("whole"),caption:"手握鱼竿，渔轮安在竿的下方。沿青绿色鱼线往右看，末端的硬饵已经带钩。",theory:"可以把这套装备看作一条传力路线。手改变竿尖的位置，渔轮改变放在外面的线长，绷紧的鱼线再把动作传到饵。"},
        ...[["竿","长竿借助弯曲和回弹把饵送出去。握把前面留给渔轮安装的位置叫轮座。","把竿尖抬高只会牵近一段距离。想连续回收几十米的线，需要竿上的渔轮配合。"],["轮","纺车轮靠轮脚装在轮座上。线绕在线杯上，摇柄带动收线机构把线绕回线杯。","纺车轮的线杯储线，摇柄带动绕线的机构转动。把线收紧以后再摇，力量才会传向水里的饵。"],["线","把线单独摊开，可以看出它是一整段连接。图中用颜色突出实际很细的鱼线。","柔软的线能传递拉力。线弯得松松的，举竿时要先消除余量，所以手动了，饵可能稍后才动。"],["饵","这只模仿小鱼的硬饵拖在整套装备末端。收线可以牵动它，改变竿尖动作也能影响它的路线。","饵的外形让它受水流影响。收线时它受到牵引，停手后又会随自身浮沉改变姿态。"]].map(([key,caption,theory])=>({name:"拆看"+key,art:()=>benchDrawing("apart",key),caption,theory}))
      ],
      question:"如果举起竿尖就能把饵牵近一点，为什么还要摇轮？",
      answers:[{label:"举竿会把线自动绕回线杯",feedback:"看看轮和竿的连接处。举竿改变的是竿尖位置，线杯上的线量不会因此增加。"}, {label:"摇轮能把放出的线持续收回",correct:true,feedback:"对。举竿牵动饵的距离有限；摇轮可以持续收线，把饵一路带回岸边。"}]},
    {name:"顺线找部件",title:"从线杯出发，这根线下一站经过哪里？",
      body:"图中是已经装好的纺车装备。沿着三个标记找线；最后换个方向，把名称遮起来再认一遍。",
      views:[
        {name:"线杯",art:()=>benchDrawing("whole","线杯"),caption:"线绕在线杯上。收线时，线经过拨线架上的导线轮，再被收回线杯。",theory:"线杯能储存比竿长得多的鱼线，所以饵可以去到竿尖够不到的地方；要把远处的饵带回来，仍要把放出的线慢慢收回。"},
        {name:"导环",art:()=>benchDrawing("whole","导环"),caption:"沿线向竿尖看，鱼线依次经过竿上的小环。最后一个在竿尖。",theory:"鱼线在每个小环都可以滑动，受力时又会把拉力传给竿身。漏穿一个环，即使饵还能动，竿身受力的位置也会改变。"},
        {name:"拟饵",art:()=>benchDrawing("whole","饵"),caption:"出了竿尖导环的线才通向拟饵。水里的饵受到牵引，竿和轮的动作就在这里产生效果。",theory:"饵同时受到线的牵引和水的阻力。相同的竿尖动作，换不同外形的饵，走出的路线和摆动幅度可能不同。"},
        {name:"反向辨认",art:()=>benchDrawing("transfer"),caption:"把整套装备掉个方向，收起名称。下面的练习均以这张字母图为准。",theory:"换个方向仍可按连接关系寻找部件。先找固定在竿上的渔轮，再沿着离开渔轮的细线，看哪件东西只连在线的最末端。"}
      ],
      question:"换个方向，你还能辨认四件装备吗？",matchView:3,
      match:[["手握的长竿","A"],["装在线末的拟饵","B"],["负责储线与收线的渔轮","C"],["通往饵的鱼线","D"]]},
    {name:"打开饵盒",title:"两只假饵都可能引来鱼，哪一只能靠现有装配挂住鱼？",
      body:"把一只带钩硬饵、一条裸软虫和一把长嘴钳放回桌上。分清抛投的部分、仍需装上的部件，以及摘钩时才用的工具。",
      views:[
        {name:"带钩硬饵",art:()=>benchTray("硬饵"),caption:"眼前这只硬饵已经带钩。实际使用前还要检查连接和钩况。",theory:"一只拟饵要先让鱼注意并靠近，钩才有机会挂住鱼。带钩能满足后一个条件，能否引来鱼仍取决于它经过哪里、怎样运动。"},
        {name:"裸软虫",art:()=>benchTray("软虫"),caption:"这条软虫还没装钩。要用于垂钓，需要给它另外配钩或钩组。",theory:"软虫的形状和运动可以吸引注意，但光滑柔软的饵体缺少钩尖。如果出现跟随却没有挂鱼，先查装配中承担这两项工作的部件。"},
        {name:"长嘴钳",art:()=>benchTray("工具"),caption:"长嘴钳可以辅助安全摘钩。它随身带，用完放回，并不接在抛出去的线上。",theory:"摘钩时，钳口夹住钩体，手可以隔着钳柄调整方向。它服务的是收鱼后的操作，因此可以留在身边，出钓前确认伸手就能取到。"}],
      question:"看到鱼追一条没有装钩的裸软虫，却没把鱼带回来，先查什么？",
      answers:[{label:"先核对钩和软虫的装配",correct:true,feedback:"裸软虫缺少依靠钩挂住鱼的条件。追饵说明鱼注意到了它；下次先在桌上核对钩组。"}, {label:"据此判断这一片水里没有鱼",feedback:"这一次已经观察到跟随。先找装配中看得见的差异，再解释为什么留不住鱼。"}]}
  ]
};
