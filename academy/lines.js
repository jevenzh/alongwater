// All figures are original schematic drawings. The two package diagrams reproduce selected specifications.
(() => {
  const materials = {label:"Berkley · 淡水用线与材料比较",url:"https://www.berkley-fishing.com/blogs/news/berkley-freshwater-line-guide"};
  const basix = {label:"Seaguar BasiX · 08BSX200（8 lb，200 yd）",url:"https://seaguar.com/products/basix-fluoro"};
  const tatsu = {label:"Seaguar Tatsu · 08TS200（8 lb，200 yd）",url:"https://seaguar.com/products/tatsu"};
  const care = {label:"Seaguar · 触石后检查前导线磨损",url:"https://seaguar.com/blogs/media-center/seaguar-reveals-new-inshore-leader-for-the-toughest-neighborhood-in-town"};
  const knots = {label:"Berkley · 帕洛玛结与双 Uni 分步示范",url:"https://www.berkley-fishing.com/blogs/news/fishing-knots-101"};
  const terminal = {label:"VMC · 带转环别针的扣口与转动结构",url:"https://www.rapala.com/us_en/tlkss-touch-lok-snap-swivel"};
  const guide = {label:"Bassmaster · 卡罗钓组的铅、珠和转环",url:"https://www.bassmaster.com/how-to/news/carolina-rigging-in-depth/"};
  const ink="#173f44", teal="#0e7778", ochre="#ac5529";
  function path(d,c=ink,w=4,fill="none") {
    return `<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function text(x,y,value,size=21) {
    return `<text x="${x}" y="${y}" fill="${ink}" text-anchor="middle" font-size="${size}" font-family="sans-serif" font-weight="650">${value}</text>`;
  }
  function fig(title,body) {
    return `<svg viewBox="0 0 420 164" role="img" aria-label="${title}" style="display:block;width:100%;height:auto;max-height:275px"><rect width="420" height="164" rx="12" fill="#fff5de"/>${text(210,32,title)}${body}</svg>`;
  }
  function strand(braided) {
    if(!braided)return fig("单丝线 · 放大看结构",path("M45 101Q136 74 216 95T378 85","#77a7b3",16)+path("M45 98Q136 71 216 92T378 82","#d2e6e4",3));
    const wave=(sign)=>Array.from({length:15},(_,i)=>`${i?"Q":"M"}${i?47+(i-.5)*23:47} ${i?95+sign*(i%2?20:-20):95}${i?" "+(47+i*23)+" 95":""}`).join(" ");
    return fig("编织线 · 放大看结构",path(wave(1),teal,9)+path(wave(-1),ochre,9));
  }
  function segment(leader) {
    const label=leader?"主线末端另接一段前导":"一根主线直接连接拟饵";
    return fig(label,path("M32 86H206",teal,6)+path("M206 86H381",leader?ochre:teal,6)+
      (leader?path("M197 91l5-11m0 11 5-11m0 11 5-11m0 11 5-11",ink,4):"")+
      text(92,128,"通向线轮",17)+text(319,128,leader?"前导段 → 饵":"主线 → 饵",18));
  }
  function packageLabel(model,diameter) {
    return fig(model+"  /  厂家规格摘录",text(91,96,"8 lb",33)+text(218,96,diameter,30)+text(345,96,"200 yd",25)+
      text(91,135,"标称拉力",16)+text(218,135,"线径",16)+text(345,135,"整卷长度",16));
  }
  function nick(damaged) {
    const middle=damaged?"L194 83l7 15 6-14 9-1":"L215 82";
    return fig(damaged?"灯下放大 · 表面有切口":"灯下放大 · 可见表面平整",path("M43 84"+middle+"L380 84v17H43Z",teal,2,"#85c4b9")+
      (damaged?path("M186 112l13-10",ochre,3)+text(169,139,"受损段",18):text(210,136,"转动线段，逐面检查",18)));
  }
  function eye() {
    return path("M45 93H253",teal,5)+'<ellipse cx="284" cy="93" rx="29" ry="22" fill="none" stroke="#476063" stroke-width="8"/>'+path("M313 93h45",ink,7);
  }
  function proof(slips) {
    return fig(slips?"轻拉后 · 短线头缩回":"收紧前 · 留意短线头位置",eye()+
      path("M234 100l4-15m1 15 4-15m1 15 4-15m1 15 4-15",teal,4)+
      path(slips?"M239 89l-6-9":"M239 89l-33-29",ochre,4)+
      '<path d="M205 52v18" stroke="#666" stroke-width="2" stroke-dasharray="3 2"/>'+text(192,138,"虚线记录原位置",18));
  }
  function rolling(x) {
    return `<g transform="translate(${x} 91)" stroke="${ink}" stroke-width="4" fill="#bacfc2"><ellipse cx="-26" rx="11" ry="8" fill="none"/><ellipse cx="26" rx="11" ry="8" fill="none"/><rect x="-16" y="-10" width="32" height="20" rx="8"/></g>`;
  }
  function snap(x) {
    return `<g transform="translate(${x} 91)">${path("M-25 0Q-49-21-23-22L26-14Q47-6 29 8L-18 19Q-37 21-33 8L2-10 6-3",ink,4)}</g>`;
  }
  function hardware(type) {
    if(type==="clip")return fig("别针 · 寻找可以打开的一端",snap(210)+text(210,145,"用于拆装拟饵",18));
    if(type==="swivel")return fig("八字环 · 两端闭合，中部可转",rolling(210)+text(210,145,"两端各接线或连接件",18));
    if(type==="both")return fig("带转环别针 · 两种部件相连",rolling(172)+snap(245)+text(210,145,"转动的位置与开合的位置分开",18));
    return fig("示例 · 铅在转环前，钩在线段末端",path("M22 91H173",teal,4)+rolling(210)+path("M247 91H364",ochre,4)+
      '<ellipse cx="121" cy="91" rx="21" ry="10" fill="#829a95"/><circle cx="148" cy="91" r="7" fill="#d38652"/>'+
      path("M365 90v20q-7 22-18 5l3-8",ink,3)+text(108,147,"滑铅、挡珠",17)+text(306,147,"子线与钩",17));
  }
  const view=(name,theory,art,caption)=>({name,theory,art,caption});
  const answer=(label,feedback,correct=false)=>({label,feedback,correct});
  (globalThis.academyLessons ||= []).push(
    {
      id:"line-materials",volume:5,name:"认线材与用途",title:"一根线可以既是碳线，又是主线吗？",
      lead:"钓友说“我用 PE 主线，末端接碳线”。把材料、结构、安装位置三个问题拆开看，同一根线可以有几种描述。",
      cards:[],sources:[materials],related:[{name:"回到竿端，看看前导接在哪里",href:"#0"}],
      steps:[
        {name:"看结构",title:"用放大镜看两根练习线",body:"常见尼龙单丝和碳线单丝都呈一根连续丝体；PE 编织线则由多束纤维编成。尼龙通常有明显伸长，PE 编织线延伸较小；碳线也会随受力伸长。比较时还要看具体产品。",
          views:[view("看单丝","单丝的表面可以同样平滑透明，内部材料却不同。判断延伸、沉浮等表现时先确定材质，再结合该型号说明，不能靠颜色给透明线定名。",()=>strand(false),"一根连续的丝。仅凭透明外观，很难在尼龙和碳线之间作出可靠判断。"),view("看编织","交织的纤维束一起承担拉力。受牵引时常见 PE 编织线的延伸较小，饵受到的牵动容易传回来；遇到石边磨擦还要检查纤维是否起毛。",()=>strand(true),"颜色用于区分交织的纤维束。真实线的束数、颜色和涂层取决于产品。")],
          question:"从饵盒里找到一截透明的单丝，怎样确认它是什么材料？",answers:[answer("查原线盒或可靠标记","对。透明外观只给出线索，材料由产品说明确认。",true),answer("按透明且略偏硬的手感直接当碳线用","尼龙也可以是透明的。先找到这截线的出处。")]},
        {name:"换位置",title:"如果绕满线杯的也是碳线呢？",body:"主线指线轮上用于抛收的主体线。前导线是另外接在主线和末端装配之间的一段。有的组合用尼龙或碳线直接接饵，有的会为磨损、显眼程度或其他需要加一段前导。",
          views:[view("直接接饵","从拟饵往回追到线杯，中途没有另一个接点。此时整根线承担主线的角色，即使用的是碳线，也可以直接绑到饵上。",()=>segment(false),"整卷碳线绕在线杯上时，它在这里承担主线的工作。"),view("加一段线","另接一段线以后，靠近饵的材料可以单独选择和更换，同时多了一处需要检查的接点。前导的长度还关系到结体会不会经过导环。",()=>segment(true),"前导材料可以随场景变化；先说接在哪里，再说打算解决什么问题。")],
          question:"换到一支以尼龙主线直接接饵的借用竿，朋友问“前导在哪里？”",answers:[answer("离饵最近的一米透明线自然就是前导段","顺着线从饵向上找。题中整根线直接接饵，中间没有另外接入一段。"),answer("这套直绑拟饵，按需才另接前导","对。先认装配，再根据场地和手中线材作决定。",true)]}
      ]
    },
    {
      id:"line-label-wear",volume:5,name:"读线盒与查损伤",title:"同为 8 lb，为什么实际直径不同？",
      lead:"拿两卷厂商标称拉力相同的碳线对照。一卷是 Seaguar BasiX，另一卷是同品牌 Tatsu；两个货号对应两组真实规格。",
      cards:[],sources:[basix,tatsu,care],
      steps:[
        {name:"读三栏",title:"找出拉力、线径和整卷长度",body:"lb 是这两款产品的标称拉力单位，mm 表示直径，yd 表示长度。遇到以“号”为规格的线，先找对应产品表里的直径和拉力。跨材质、跨品牌直接把号数换成同一个磅数容易选错。",
          views:[view("BasiX","比较前先认单位：直径描述粗细，标称拉力描述该规格的强度档，卷长描述可用线量。读一个数字前先对应它所在的栏。",()=>packageLabel("BasiX","0.260 mm"),"08BSX200，8 lb、0.260 mm、200 yd。标称拉力无法直接预测实际磨损后或打结处的断裂负荷。"),view("Tatsu","两卷线同标 8 lb，直径仍然不同。若要估计线杯容得下多少线，应回头对照线径及轮厂容量表；只抄磅数会遗漏这个差别。",()=>packageLabel("Tatsu","0.235 mm"),"08TS200，同为 8 lb 和 200 yd，线径为 0.235 mm。规格按 Seaguar 美国货号核对。")],
          question:"换线后想比较粗细，应记录哪项差别？",answers:[answer("两卷都标着 8 lb 拉力，线径和卷线量基本相同","对照中间一栏。同一个标称拉力可以对应不同直径。"),answer("记录 0.260 与 0.235 mm 线径","对。比较线径要看直径字段，同时保留型号与标称拉力。",true)]},
        {name:"查磨损",title:"刚从碎石边收回来的线还能直接用吗？",body:"先放松线、固定带钩拟饵，再检查靠近饵的线、结，以及刚才擦过障碍的部分。转动线段找缺口、起毛或明显压痕。剪除受损段，检查余下部分并重绑；前导若已太短就更换。",
          views:[view("看正常表面","灯光只能照到眼前这一面。固定好带钩末端后放松鱼线，沿容易碰障碍的区域分段转动观察，才不容易漏掉背面的伤。",()=>nick(false),"示意图显示平整表面。仍需检查其他面和结附近，目测不能测出剩余拉力。"),view("看受损表面","切口使拉力集中在更小的完好部分，即使结还牢，线也可能从伤处断开。检查范围应越过最后一处可见损伤，再决定剪除哪一段。",()=>nick(true),"局部缺口提供具体的更换依据。断线、结滑、钩没挂牢是不同情况，事后需分别找线索。")],
          question:"陌生水域里走过贝壳边缘，收回时发现前导有明显切口。下一竿先做什么？",answers:[answer("剪除或更换受损段并重新检查","对。先处理眼前可验证的问题，再继续搜索。",true),answer("线盒的 8 lb 足够大，继续用","原规格不能告诉你这道切口还剩多少强度。")]}
      ]
    },
    {
      id:"knot-by-ends",volume:7,name:"按连接对象选结",title:"手里的一根线头，接环还是接另一根线？",
      lead:"桌上放着一个空的闭合环和一截前导。先看清要连的两端，再决定用什么结；实物练习先用空环，免去鱼钩干扰。",
      cards:[],sources:[knots],related:[{name:"用动画逐圈练双 Uni 结",href:"#1"}],
      steps:[
        {name:"认两端",title:"两个接法分别把什么固定住？",body:"线接环时让线穿环并形成可靠的结；线接线时靠两段线彼此接合。帕洛玛结常用于穿过环眼；双 Uni 是连接两根线的一种办法，先用线径相近的练习线。",
          views:[view("线接闭环","受力后，结需把线固定在环眼上。先认出环眼是否能容双线通过，也看看整件末端能否穿过帕洛玛结留下的大圈，再决定怎样操作。",()=>fig("识别闭合环眼",eye()),"练帕洛玛结：对折穿环，双线打松单结，大圈套过整个空环，润湿、理顺再缓慢收紧。"),view("线接线","两个线头都能弯曲，必须靠线圈相互束紧传递拉力。双 Uni 的两侧要各自成结，最后拉两根长端让结体相抵，缺一侧就无法形成这套接合。",()=>segment(true),"两个自由线头反向搭接，在各自一侧形成结体。用双 Uni 动画检查穿绕次序。")],
          question:"改装时拆下别针，手里留下两段线头，哪种练习与现在的对象相符？",answers:[answer("先练帕洛玛结把两段线头对折穿套","看一眼两端：这次没有需要套过的金属环。"),answer("用双 Uni 练两线对接","对。先确认两线适配；若线径相差很大，应另外选择适配的接线方法。",true)]},
        {name:"查短线头",title:"结看起来紧，拉一下怎样发现它在滑？",body:"先把线圈理顺并润湿，按所选结法收紧。暂留可观察的余线，用无钩环逐渐施力，观察短线头是否被吸进结体。不要把细线缠在手指上。通过检查后再修剪余线。",
          views:[view("拉之前","短线头是观察结是否稳定的参照。先完成正常收紧，再记住余线长度，才不会把初次收紧的位移误判为持续滑移。",()=>proof(false),"记住余线末端的位置。图中金属环和线的形状只用于演示验结。"),view("短头移动","本来已收紧的结继续吃进线头，说明继续受力时可用余线还会减少。留下更长尾巴只能延后脱出，需重新核对线材和结法。",()=>proof(true),"在已经收紧的结上继续轻拉，余线仍明显缩短，就是滑移迹象。剪去并重新绑好，再检查。")],
          question:"换了更滑的线材后，已经收紧的结在检验时仍吞入余线。能靠把余线剪短修好吗？",answers:[answer("核对结法、线材并重新收紧","对。把仍在滑动的线头剪短会让它更快脱出。",true),answer("把短尾剪齐并用打火机烫平即可防止继续滑脱","剪短不改变结的抓持方式，先重新打结并测试。")]}
      ]
    },
    {
      id:"knot-swivel-snap",volume:7,name:"拆解转环和别针",title:"你是想换饵快些，还是想减轻线扭？",
      lead:"把三个小五金摊开。一个有能开的扣口，一个两端闭合而中间能转，第三个把二者连在了一起。先找活动位置。",
      cards:[],sources:[terminal,guide],related:[{name:"对照八字环的三种使用场景",href:"#2"}],
      steps:[
        {name:"找活动处",title:"哪个零件负责开合，哪个负责旋转？",body:"别针的弹性扣口方便换饵；八字环也叫转环，能让两侧相对转动，有助于减轻线扭。若饵因挂歪持续翻转，先检查装配，再判断是否需要转环。",
          views:[view("看别针","活动扣口让带环眼的拟饵可以取下。关好后确认金属丝落在锁定位置，再检查别针大小和重量对这只饵的影响。",()=>hardware("clip"),"换饵后检查扣口完全锁好，再拉一下确认连接。"),view("看转环","两头相对转动，可以减少旋转向另一段线传递。若饵身因装歪而翻滚，调整装配能直接改变翻滚原因；一个转环不能把歪饵扶正。",()=>hardware("swivel"),"两头的闭合环眼用来连接，中间能转。只有闭合环眼时，换饵还需要其他连接方式。"),view("看组合","沿着组件从线端走到饵端，会先后遇到转轴与扣口。一个处理相对转动，一个负责拆装；微小拟饵还要考虑整件五金增加的重量。",()=>hardware("both"),"沿着组件找一遍转动处和开合处，判断额外长度、重量是否适合这只饵。")],
          question:"换到一只泳姿稳定的小硬饵，只想缩短换饵时间。先找哪项功能？",answers:[answer("尺寸合适、能锁牢的扣口","对。先考虑扣口和重量，再观察加装后泳姿。",true),answer("两个闭合环一定都能直接打开","闭合环眼不能充当可开的扣口。")]},
        {name:"换到钓组",title:"软虫没有打转，卡罗钓组为何仍用转环？",body:"沿这套装配查一遍：主线先穿滑铅和挡珠，再绑转环；另一端接子线和钩。这里的转环连接两段线，也为铅珠提供止点。收竿时让金属件留在竿尖导环外。",
          views:[view("看相对位置","挡珠和滑铅通不过转环；转环另一侧留下独立子线。拖动铅时，钩与铅的间隔由这段线提供，饵的浮沉仍受饵体、钩重和水流影响。",()=>hardware("rig"),"滑铅、珠子在转环的主线一侧，软虫装在另一侧子线的钩上。"),view("换成长前导","回收长前导时，接点可能需要进出导环。金属件容易与小导环碰撞，因此要先想清楚接点要走到哪，再选择尺寸合适的线结。",()=>segment(true),"若任务改成让长前导的连接处通过导环，可用适合两段线的连接结，并检查结体是否顺畅。")],
          question:"把上图转环照搬到很长的前导上，收线时它撞到竿尖。怎样改？",answers:[answer("放慢收线速度让小号转环顺着导环内圈慢慢挤过去","金属件碰撞导环会带来损伤。先停下，重新选择连接方式。"),answer("换适合两段线的过环接线结","对。先说明任务，再选结构。卡罗的限位作用与长前导的过环需求是两种条件。",true)]}
      ]
    }
  );
})();
