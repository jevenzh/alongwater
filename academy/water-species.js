// Original schematic illustrations. All field measurements in the exercises are hypothetical.
(() => {
  const ink = "#163f44", teal = "#16776e", blue = "#42778b", orange = "#9c4828";
  const source = (label, url) => ({label, url});
  const habitat = source("USGS 河道调查图 4 · 深潭、浅滩与水流", "https://water.usgs.gov/nawqa/protocols/OFR-93-408/habitp17.html");
  const eddy = source("美国国家公园管理局 · 科罗拉多河回流实测与示意图", "https://irma.nps.gov/DataStore/FileSource/Get/2200587?filename=ParkScience13%281%29Winter1993_3-4_SmithAndrews_1704.pdf");
  const temperature = source("USGS · 同一湖中不同深度的季节水温曲线", "https://www.usgs.gov/water-science-school/science/temperature-and-water");
  const turbidity = source("USGS · 浑浊度与悬浮颗粒", "https://www.usgs.gov/water-science-school/science/turbidity-and-water");
  const bass = source("密歇根州自然资源部 · Largemouth Bass 的学名、外形与生境", "https://www.michigan.gov/dnr/education/michigan-species/fish-species/largemouth");
  const beijing = source("北京市水务局 · 马口鱼与翘嘴红鲌图鉴，第 3–4 页", "https://swj.beijing.gov.cn/swdt/ztzl/sstxczl/hhjl/202207/P020220705532907481290.pdf");
  const taihu = source("无锡市政府 · 太湖鱼类监测与当地所称的白鱼", "https://www.wuxi.gov.cn/doc/2025/09/12/4646866.shtml");
  const mandarin = source("内蒙古自治区农牧厅 · 鳜的形态、分布与生活习性", "https://nmt.nmg.gov.cn/yw/pzzy/scpz/202509/t20250908_2786141.html");
  const snake = source("密苏里州保护部 · 乌鳢识别、栖息地与原生地区", "https://mdc.mo.gov/discover-nature/field-guide/northern-snakehead");
  const bassPhotoSrc = source("Wikimedia Commons · 大口黑鲈实拍 · Totti · CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Micropterus_salmoides_Lake_Biwa_Museum1.jpg");
  const culterPhotoSrc = source("Wikimedia Commons · 翘嘴鲌实拍 · OpenCage · CC BY-SA 2.5", "https://commons.wikimedia.org/wiki/File:Chanodichthys_erythropterus_by_OpenCage_(cropped).jpg");
  const mandarinPhotoSrc = source("Wikimedia Commons · 鳜实拍 · Fredlyfish4 · CC BY-SA 4.0", "https://commons.wikimedia.org/wiki/File:Siniperca_chuatsi.jpg");
  const snakePhotoSrc = source("Wikimedia Commons · 乌鳢实拍 · Brian Gratwicke · CC BY 2.0", "https://commons.wikimedia.org/wiki/File:Snakehead_-_Channa_argus.jpg");
  const minnowPhotoSrc = source("Wikimedia Commons · 马口鱼属实拍（Opsariichthys uncirostris）· Σ64 · CC BY 4.0", "https://commons.wikimedia.org/wiki/File:Opsariichthys_uncirostris_01.jpg");
  const view = (name, art, caption, theory, mount) => ({name, art, caption, theory, mount});
  function photoView(name, file, width, height, crop, alt, caption, theory) {
    return view(name,
      () => `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${alt}" viewBox="0 0 ${width} ${height}"><title>${alt}</title><image width="${width}" height="${height}" href="media/species/${file}"/></svg>`,
      caption, theory, host => {
        const drawing = host.querySelector("svg"), toggle = document.createElement("button");
        toggle.type = "button";
        toggle.textContent = "放大看特征";
        toggle.setAttribute("aria-pressed", "false");
        toggle.onclick = () => {
          const enlarge = toggle.getAttribute("aria-pressed") === "false";
          drawing.setAttribute("viewBox", enlarge ? crop : `0 0 ${width} ${height}`);
          toggle.setAttribute("aria-pressed", String(enlarge));
          toggle.textContent = enlarge ? "恢复全图" : "放大看特征";
        };
        host.append(toggle);
      });
  }
  const answer = (label, feedback, correct = false) => ({label, feedback, correct});
  const path = (d, fill = "none", stroke = ink, width = 3, extra = "") =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const text = (x, y, label, anchor = "start") =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="21" font-weight="700" fill="${ink}" font-family="sans-serif">${label}</text>`;
  const board = (title, content) =>
    `<svg viewBox="0 0 440 220" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg"><title>${title}</title><rect width="440" height="220" rx="14" fill="#f5f2de"/>${content}</svg>`;
  const arrow = (x, y, end, color = blue) => {
    const side = end > x ? -1 : 1;
    return path(`M${x} ${y}H${end}m${side * 10} -6l${-side * 10} 6l${side * 10} 6`, "none", color, 4);
  };
  function contours(profile) {
    if (profile) return board("沿横线切一刀看水底，左陡右缓",
      path("M0 58H440V210H0Z", "#c5e7df", "none") +
      path("M0 57H37Q57 63 68 111T96 162Q154 186 213 158T425 58H440V220H0Z", "#d8bd89") +
      text(15, 34, "横截面") + text(16, 204, "左岸陡坎") + text(285, 191, "右岸缓坡") +
      path("M107 82V142m-6 -10l6 10l6 -10", "none", orange, 4));
    return board("俯视图，等深线从左至右先密后疏",
      path("M0 47H440V214H0Z", "#d2e9db", "none") +
      path("M40 48Q21 122 39 214H433Q405 125 431 48Z", "#acd6cf") +
      [ [57,366], [76,294], [96,218] ].map(([x,r],i) =>
        path(`M${x} 48Q${x-14} 120 ${x} 214M${r} 48Q${r-14} 120 ${r} 214`, "none", teal, 2) +
        text(r-6, 78 + 26*i, (i+1)+"米","middle")).join("") +
      path("M16 177H425", "none", orange, 3, 'stroke-dasharray="6 6"') +
      text(16,31,"等深线 · 每隔 1 米画一条") + text(5,206,"左") + text(410,206,"右"));
  }
  const weeds = x => [0,12,24,36].map((dx,i)=>path(`M${x+dx} 151q-12 -24 -6 -38m6 38q8 -21 7 -${28+i*4}`,"none","#518151",4)).join("");
  const rocks = path("M187 155l11 -17l20 -1l12 18m4 0l12 -25l14 5l12 20", "#889c8f");
  const log = path("M62 145l59 -32l6 8l-60 31Z", "#947554") + path("M93 132l-3 -17m15 12l18 2", "none", "#795c42", 5);
  const terrain = {
    grass: {feature:weeds(70), title:"草缘"},
    wood: {feature:log, title:"倒木外缘"},
    rock: {feature:rocks, title:"石堆外缘"},
    open: {feature:rocks, title:"开阔中上层"},
    creek: {feature:path("M110 111l12 -7l10 7m42 2l13 -9l17 7m56 1l11 -8l13 6m65 1l14 -8l14 6", "#a29a84"), title:"浅滩流水"},
    pocket: {feature:weeds(36) + weeds(136), title:"草间缺口"}
  };
  function section(key) {
    const land = terrain[key];
    const shallow = key === "creek";
    const bottom = shallow ? "M0 52L40 105Q126 117 198 112T440 111V199H0Z" : "M0 51L33 81L51 149L131 154L220 158L310 154L440 159V199H0Z";
    const lane = {grass:[239,87,112], wood:[218,130,144], rock:[370,139,276], open:[366,88,154], creek:[345,85,179], pocket:[128,90,88]}[key];
    return board(land.title + "的试探路线，箭头指向近岸",
      text(12,30,land.title) + text(425,30,"左侧为岸","end") +
      path("M0 58H440V195H0Z","#c4e6df","none") +
      path(bottom,"#d2b480") +
      land.feature + (shallow ? arrow(53,73,134,blue) : "") + arrow(...lane, orange) +
      (key === "open" || key === "creek" ? [265,285,306].map((x,i)=>path(`M${x} ${65+i%2*5}q5 -5 10 0q-4 5 -10 0l-4 -3v6Z`,"#517e83",ink,1)).join(""):"") +
      text(15,211,shallow ? "蓝箭头 水流　棕箭头 饵路" : "棕色箭头 · 拟饵经过的区段"));
  }
  function cove(routes) {
    const outline = path("M0 42H440V215H0Z","#bcded4","none") +
      path("M0 42H440V62Q338 56 288 75T173 83Q112 68 78 82L42 118V215H0Z","#d7c398") +
      path("M113 84q25 -12 58 2q14 6 24 18q-28 12 -62 3Z","#83a578",teal,2) +
      path("M316 72l-39 42l8 5l39 -43Z","#997750") + path("M295 98l14 1m-9 -9l-1 -12","none","#78583f",4) +
      text(108,65,"草") + text(336,68,"倒木") +
      '<circle cx="75" cy="77" r="7" fill="#773d26"/>' + text(13,34,"陌生小湾 · 俯视") + text(9,64,"站位");
    if (!routes) return board("观察岸位、可见草沿和斜伸到水中的倒木", outline +
      text(151,181,"开阔处水底待查"));
    const first=path("M245 113Q181 132 102 108l10 9m-10 -9l14 -2","none",orange,4);
    const second=path("M343 125Q282 141 242 138T113 123l8 11m-8 -11l14 -4","none",blue,4,'stroke-dasharray="8 5"');
    return board("同一站位的草外侧与木梢外侧两条回收线路",outline+first+second+
      text(107,171,"实线  草外侧") + text(198,201,"虚线  木梢外侧"));
  }
  function flow(phase) {
    const back = phase === "back", seam = phase === "seam";
    return board(back ? "突岸后方漂叶局部折回" : seam ? "对比交界两侧的搜索线" : "等时观察两片叶子的位移",
      path("M0 38H440V192H0Z","#b5dfda","none") +
      path("M0 155H64L101 98L134 108L147 171Q235 203 440 164V220H0Z","#cfbd8f") +
      text(15,29,"俯视 · 主流向右") + arrow(22,61,127) + arrow(146,61,295) +
      path("M125 96Q238 118 414 129","none",teal,3,'stroke-dasharray="8 7"') +
      (back ? path("M198 126Q267 119 290 142T223 165l10 -8m-10 8l13 3","none",orange,4) + text(255,207,"岸侧出现折返") :
        seam ? arrow(315,94,226,orange) + arrow(313,150,225,orange) + text(193,207,"分界两侧各试一条") :
        arrow(166,85,271,orange) + arrow(165,144,200,orange) + text(175,207,"同看 5 秒 · 比位移")));
  }
  function tempChart(cool) {
    const values = cool ? [17,16,16] : [25,21,17], top = 59, ys = [75,108,144];
    return board(cool ? "另一次实测，各层接近" : "三个深度分别测温",
      text(12,31,cool ? "同一点 · 入秋复测" : "同一点 · 夏日测量") +
      path("M0 50H440V174H0Z",cool ? "#c6e3df":"#cfe2d1","none") +
      path("M0 169Q137 188 245 173T440 170V220H0Z","#d4bd94") +
      ys.map((y,i) => text(12,y+6,["表层","1 米","2 米"][i]) +
        path(`M82 ${y}H${top+values[i]*9}`,"none",i === 0 ? orange : teal,5) +
        text(top+values[i]*9+9,y+5,values[i]+"℃")).join("") + text(15,208,"教学记录 · 同一支温度计"));
  }
  function clarity(rough) {
    return board(rough?"同一岸边起风，水面反光掩住轮廓":"避开反光，在相同位置对照浅水标记",
      text(12,31,rough?"迎光 · 水面有风纹":"背光角度 · 固定参照物") +
      path("M0 75H440V179H0Z",rough?"#a9cec6":"#badecf","none") +
      path("M0 157Q240 177 440 150V220H0Z","#cdb897") +
      path("M230 66V161m0 -37h20m-20 -13h20m-20 -13h20","none","#876c4e",5) +
      (rough ? [15,58,103,156,208,238,287,338,389].map((x,i)=>path(`M${x} ${79+i%3*11}q13 -12 31 0`,"none","#fff8d9",5)).join("") :
      path("M15 76Q90 73 161 76M286 76H410","none","#51877b",3)) + text(13,206,"同一点观察水下刻痕"));
  }
  const waterLessons = [
    {id:"water-structure",volume:11,name:"地形与遮蔽物",title:"在陌生岸线画出两条路线",lead:"纸上的深线、眼前的草梢和水里的倒木，各自能告诉你什么？",cards:[],sources:[source("NOAA · 怎样用水深和等深线读水底地形","https://oceanservice.noaa.gov/facts/sounding.html"),habitat,mandarin],steps:[
      {name:"读等深线",title:"同样深一米，横着走多远？",body:"假想小湾的地图把同一深度连成线。沿虚线想象横切水湾，再看侧面。两图都省略了地图比例尺。",views:[
        view("俯视等深线",()=>contours(false),"沿虚线由左岸向中央，连续穿过三条深度线。","在同一张图、相同深度间隔下，线挤得越紧，同样的水平距离里深度改变得越快。"),
        view("转到横截面",()=>contours(true),"左侧短距离内下切，右侧从深处缓缓抬高。","岸边常说的坎是坡度突然改变的区段。等深线描的是测绘时的水底地形，今天的水位、底上有没有草和鱼都须另查。")
      ],question:"若想先找坡度变化快的一段，图上哪处有依据？",answers:[answer("左岸三条线挤在一起的区段","每条线相差一米，左岸跨过三条线的水平距离短。先标观察点，再核对实际岸况。",true),answer("右岸留白最多的地方必是深洞","空白只表示图上没有更多等深线，无法凭空读出一个深洞。"),answer("线越密，那里鱼就越多","线的间距编码坡度。判断鱼还要当地物种、食物或目击记录。")]},
      {name:"走一遍边缘",title:"草和木头之间，饵实际走了哪条线？",body:"同一段岸上能见草带和倒木。先标一个能同时看清两处的稳固岸位。把看不清的底质写成待核对。",views:[
        view("路线一 · 草缘",()=>section("grass"),"箭头沿草丛外侧的明水经过。","草梢只划出了眼前这段边界。路线留在外侧，能先看饵是否挂草；回来的水草也只说明这一竿碰过草。"),
        view("路线二 · 倒木",()=>section("wood"),"另一条线从木梢的外侧靠近，绕开可见树枝。","木头改变了可通行的空间。一次碰撞可以记下位置；泥、沙、石等底质要靠清晰可见的河床或可靠调查另行核对。")
      ],question:"换到看不清底的小湾，要给同伴留哪份岸线草图？",answers:[answer("按露出的木头推断附近也是硬底，在图上补出全湾底质和深度","露出的枝条只说明有木头，无法确定水下底质。"),answer("标站位、两条边缘路线与待核项","图上保留了实际可试的区段和待查项目，同伴也能重走。",true),answer("只圈出水面露枝最密的那棵倒木作为首选标点","可见的遮蔽物支持提出试探路线，无法保证有鱼。")]},
      {name:"陌生湾迁移",title:"潮湿的低岸不能站，你会从哪里观察？",body:"图中棕点是干燥、开阔且允许垂钓的岸位。先看不带答案的俯视图，用手指沿两条不同边缘各画一条回收线，然后再切换。",views:[
        view("自己画路线",()=>cove(false),"从棕点出发，分别指出回收时能经过草和木头的区段。","把落点放在待查区段的远端，向岸收回时才有机会经过它。树梢伸向水中，岸线长度也不能直接换算成水深。"),
        view("对照两条线",()=>cove(true),"实线先过草外，虚线另过木梢外。箭头均指向近岸。","两条路线终点都朝向同一个人，各自覆盖不同边缘。记录水位、风、能见度和实际通过区段，下次才知道哪些地方还没试。")
      ],question:"必须选出能交给另一位同学照着复查的记录，选哪一份？",answers:[answer("站在棕点，两条路线经过哪里、哪段看不清底，再记今天水位","站位、覆盖区段和未知条件齐备，别人可复查，也能解释两次结果为何不同。",true),answer("这片湾今天空军，旁边都没鱼","没有指明在哪站、饵过哪里，也不能把没反应推到全湾。"),answer("只画两条最远距离，不标草和木头","距离相同的路线可以经过完全不同的水；需要标出待检验的区段。")]}
    ]},
    {id:"water-flow",volume:11,name:"流缝与回流",title:"两片叶子为什么走了不同的路？",lead:"河面一条皱纹很醒目。站在岸上，先找一个能验证水怎样流动的参照。",cards:[],sources:[eddy,habitat],steps:[
      {name:"比位移",title:"同时数五秒，哪片叶子走得远？",body:"选自然漂过、起点大致齐平的两片叶子，分别在主流和靠岸一侧观察。再换一对重复。",views:[
        view("两侧的叶子",()=>flow("drift"),"棕箭头是同样五秒内两片叶子的位移。","时间相同，沿同方向漂得更远，说明这次观察中表层沿该方向的平均速度较大。风也会推叶子，多看几次能发现偶然偏移。"),
        view("岸侧折回",()=>flow("back"),"这次岸侧的漂叶转弯，其中一段朝上游。","突出岸角下游可能形成局部循环，回流与主流间的交界常被称作流缝。慢流仍可向下游，看到速度慢本身还不能判断它在回流。")
      ],question:"陌生河道里，哪项观察直接支持岸侧有回流？",answers:[answer("水色深了一块","底色、深度和阴影都能改变观感。"),answer("好几片叶子经过岸角后，都转回上游一段","连续轨迹给出了局部流向。记录水位，下次流量变了仍要重看。",true),answer("那里比河心慢一点","慢可以与河心同向，需看漂移方向是否折返。")]},
      {name:"比较两侧",title:"拟饵跨了流缝，还是一直待在主流？",body:"站位不动，用岸上石头对齐交界两侧的参照点。图中的箭头只表示希望经过的一段。",views:[
        view("先定流缝",()=>flow("back"),"虚线附近两侧的漂移轨迹不同。","先用漂叶找表层交界，给落点和回收线找得到的岸上参照。更深处的流向、鱼是否靠边仍是未知。"),
        view("再比路线",()=>flow("seam"),"两支棕箭头分别试交界的快侧与缓侧。","同一饵进入不同速度的水，会受不同的水流推移。记下实际经过哪侧、是否被带走，再比较两次反应。")
      ],question:"连续两次饵都被冲到快侧，均无反应。能得出什么？",answers:[answer("落点瞄过交界，说明快慢两侧都已覆盖过一遍","计划落点与实际经过区段应分开记录。"),answer("缓侧水流太慢留不住饵鱼，可直接换下一个标点","这两次都没有覆盖缓侧。"),answer("只试过快侧，调落点另测缓侧","控制其他条件，先补上一直没经过的区段，再比较。",true)]}
    ]},
    {id:"water-weather",volume:11,name:"天气与水层",title:"同一口湾，起风和换季后还要量什么？",lead:"昨天看得见底，今天一片发白。先分清水面反光、水中颗粒和温度读数。",cards:[],sources:[temperature,turbidity],steps:[
      {name:"看得见多深",title:"一阵风过后，水真的变浑了吗？",body:"回到相同岸位，看同一根水下标记。把风向、光照方向、测量时间与水色分别记录。",views:[
        view("有风迎光",()=>clarity(true),"亮斑经过刻痕时，轮廓断断续续。","波面倾斜方向各异，反射的亮斑会遮住水下目标。一次迎光观察混合了水面反光和水体本身的影响。"),
        view("换观察角度",()=>clarity(false),"避开反光，再看同一水下标记的刻痕。","相同光照和位置下仍比平时看得浅，才较支持透明度变化。泥沙、藻等都可能影响透光；单凭偏黄或偏绿不能认定原因。")
      ],question:"风停后又能看到原来的刻痕。最稳妥的记录是？",answers:[answer("风起反光遮挡视线，浊度仍待测","同一标记揭示可见度受光影响。判断浑浊度还需可比较的观测或仪器。",true),answer("起风时表层晃动太大，鱼已经整体撤向较深水层","两次都只观察水面和标记，并未观测鱼。"),answer("水色泛黄说明刚才阵风已经把底泥全搅起来了","光线、底色与水中物质都可能影响看到的颜色。")]},
      {name:"分层测温",title:"气温降了，饵经过的水也降了吗？",body:"两幅图是同一观测点的模拟记录，每个深度都等温度计读数稳定再记。季节提供复测理由。",views:[
        view("夏日记录",()=>tempChart(false),"表层 25℃，1 米处 21℃，2 米处 17℃。","同一时刻不同深度可有温差。岸上的气温与饵经过的水温是两个量；一次表层读数只能描述测点表层。"),
        view("入秋复测",()=>tempChart(true),"同一处再次测得 17℃、16℃、16℃。","本例第二次观测的层间温差缩小。深浅、水体混合与地方气候都会影响这个过程，月份无法替代测量。")
      ],question:"到一座新水库，想解释今天近岸没口，哪项记录仍缺？",answers:[answer("查当日气象站气温就能反推出库湾各层大致水温","水温、鱼的活动和饵到达的深度都需要各自的证据。"),answer("补实测水温、饵层与路线反应","水温解释环境，路线记录解释覆盖范围。还可据此决定下一次只换水层复试。",true),answer("直接套用附近另一座水库同月份的历史水温记录","新水体的深浅、流入和混合情况均可能不同。")]}
    ]}
  ];
  // Draw individual side profiles with the head to the right. Feature coordinates refer to this drawing space.
  const anatomy = {
    bass:{
      name:"大口黑鲈",color:"#a5bc80",eye:[318,103],
      body:"M100 111Q152 73 219 76Q278 69 313 88L365 103L373 99L365 120Q327 146 270 152Q173 159 100 129L49 150L57 121L49 91Z",
      fins:"M153 91Q151 65 172 58Q191 53 199 77L205 60L211 68L219 48L225 62L236 46L241 65L252 52L259 77Z",
      marks:path("M104 120Q172 119 214 115T283 112","none","#5c714b",8,'stroke-dasharray="15 5"'),
      mouth:"M369 107Q348 118 297 124",tips:[["背鳍中有深缺刻",199,75],["口角超过眼后缘",299,124]]},
    culter:{
      name:"翘嘴鲌",color:"#c4d7d0",eye:[320,101],
      body:"M98 115Q176 83 240 90Q296 98 340 93L344 80L358 72L352 105Q346 133 278 144Q185 150 99 127L45 158L66 120L45 87Z",
      fins:"M157 101L173 69L189 96ZM130 136Q175 165 219 143Z",
      marks:path("M110 120Q187 128 248 121T303 114","none","#8ba7a0",2),
      mouth:"M341 88l-2 20l11 -20",tips:[["尾鳍深叉",64,120],["下颌向上翘",349,88]]},
    mandarin:{
      name:"鳜",color:"#babb83",eye:[310,98],
      body:"M101 108Q152 60 215 64Q266 59 298 78L354 99L368 94L362 116Q335 156 261 163Q174 175 102 132L52 149Q40 122 53 97Z",
      fins:"M137 86Q145 60 155 59L161 69L171 44L178 63L188 37L198 60L209 34L216 55L229 36L237 60L250 44L259 67Z",
      marks:[135,168,204,233,270].map((x,i)=>path(`M${x} ${94+i%2*11}q3 -10 14 -5l7 13l-14 7Z`,"#6f714e","none") + path(`M${x+13} ${134+i%2*5}l12 -7l5 8l-12 5Z`,"#787854","none")).join(""),
      mouth:"M363 104Q347 116 295 125",tips:[["背部高而隆起",220,65],["侧面斑块不规则",230,111]]},
    snake:{
      name:"乌鳢",color:"#adab83",eye:[334,105],
      body:"M92 115Q172 93 240 96Q287 93 321 96Q346 97 366 107L375 105L375 119Q356 133 318 137Q224 148 145 135L94 129Q55 148 44 131Q37 115 50 104Q64 101 92 115Z",
      fins:"M97 114Q109 96 138 93Q214 75 278 88L293 97ZM103 127Q156 153 222 151L241 138Z",
      marks:[111,145,184,221,258,292].map((x,i)=>path(`M${x} ${114+i%2*6}q0 -7 10 -7l12 7l-10 6Z`,"#69684e","none")).join(""),
      mouth:"M372 110Q353 120 319 122",tips:[["长背鳍一直连到近尾处",154,92],["腹下靠尾的鳍也很长",160,145]]},
    minnow:{
      name:"马口鱼",color:"#c7d5be",eye:[317,104],
      body:"M101 113Q169 89 244 92Q296 95 327 99L353 109L360 105L362 111Q351 135 279 140Q181 151 102 126L47 152L69 118L47 88Z",
      fins:"M181 98L197 74L217 94ZM148 137L144 151L177 141ZM221 143L230 152L244 140Z",
      marks:[132,153,177,200,224,248,270].map((x,i)=>path(`M${x} ${105-i%2*3}l4 26`,"none","#7899a1",5)).join(""),
      mouth:"M359 108l-7 5l-3 -3q-10 10 -24 13",tips:[["体侧可见浅色竖纹",201,119],["斜向上的口裂",343,117]]}
  };
  function portrait(key,index) {
    const a = anatomy[key], [label,x,y] = a.tips[index], [ex,ey] = a.eye;
    const guideY = index ? 170 : 48, textY = index ? 199 : 34;
    const outline = path(a.fins,"#98aa85") + path(a.body,a.color) + a.marks + path(a.mouth) +
      `<circle cx="${ex}" cy="${ey}" r="6" fill="#f8f0c9" stroke="${ink}" stroke-width="2"/><circle cx="${ex+1}" cy="${ey}" r="2.8" fill="${ink}"/>`;
    return board(a.name+" · "+label, outline +
      path(`M${x} ${guideY}V${y}`,"none",orange,2) +
      `<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${orange}" stroke-width="3"/>` +
      text(220,textY,label,"middle") + text(14,index?28:203,a.name));
  }
  function traits(key, first, second, photo) {
    return [photo, view("先看轮廓",()=>portrait(key,0),...first), view("再找特征",()=>portrait(key,1),...second)];
  }
  function tacticDiagram(key, phase) {
    const water = path("M0 48H440V188H0Z", "#c7e6df", "none");
    const bottom = path("M0 176Q140 184 260 172T440 176V220H0Z", "#d5bd8b");
    if (key === "bass") {
      if (phase === "cadence") {
        return board("大口黑鲈 · 停顿抽停与无铅缓沉轨迹",
          text(14, 30, "大口黑鲈 · 抽-抽-停 2–4 秒") + water + bottom + weeds(42) +
          path("M392 98 L332 106 L312 96 L252 104 L232 94 L170 106 L124 98", "none", orange, 4) +
          '<circle cx="292" cy="100" r="6" fill="#9c4828"/><circle cx="212" cy="99" r="6" fill="#9c4828"/>' +
          text(155, 76, "停顿悬停 · 咬口高发") + text(14, 208, "抽动触发反应，停顿给足吸食窗口"));
      }
      return board("大口黑鲈 · 压竿控洗鳃与下颌托腹",
        text(14, 30, "中鱼压竿防洗鳃 · 托腹控鱼") + water + bottom +
        path("M66 112 Q165 138 258 148 L346 130", "none", teal, 4) +
        path("M258 148 Q286 92 318 82", "none", orange, 3, 'stroke-dasharray="6 5"') +
        text(224, 72, "跳水易甩钩") + text(68, 156, "竿尖压低向侧面带离草区") + text(14, 208, "大鱼单手控下颌时，另一手托腹减颈伤"));
    }
    if (key === "culter") {
      if (phase === "cadence") {
        return board("翘嘴鲌 · 中上层扇形搜索与飘落截杀",
          text(14, 30, "翘嘴鲌 · 匀收加速 + 停收飘落") + water + bottom +
          path("M398 78 L314 78 L272 114 L196 86 L154 118 L86 84", "none", orange, 4) +
          arrow(344, 62, 260, blue) + text(220, 146, "亮片/VIB 下摆飘落") + text(14, 208, "先切中上层，按窗口期从慢匀收到变速抽停"));
      }
      return board("翘嘴鲌 · 柔和泄力与顺势横扫刺鱼",
        text(14, 30, "嘴薄防拉豁 · 顺势横扫刺鱼") + water + bottom +
        path("M66 108 Q166 96 268 112 L372 104", "none", teal, 4) +
        path("M282 108 L338 86", "none", orange, 4) +
        text(146, 82, "泄力留滑出余量，忌原地猛扬暴抽") + text(14, 208, "出线顺畅 + 抄网托起，少提鳃少干手抓鳞"));
    }
    if (key === "mandarin") {
      if (phase === "cadence") {
        return board("鳜 · 贴底慢拖与小跳停顿",
          text(14, 30, "鳜 · 贴底慢拖 + 15–30 cm 小跳") + water + bottom + rocks +
          path("M392 162 Q356 128 326 160 L294 162 Q262 126 232 158 L194 162 Q156 130 124 160", "none", orange, 4) +
          text(118, 114, "落地停 2–3 秒 · 听线变紧") + text(14, 208, "铅头钩/自由钓组始终贴近石堆外缘"));
      }
      return board("鳜 · 咬口即离石缝与控鱼器避棘刺",
        text(14, 30, "抽离石缝 · 控鱼器避开硬棘与锐鳃") + water + bottom + rocks +
        path("M218 156 Q170 116 94 94", "none", teal, 4) +
        '<circle cx="218" cy="156" r="9" fill="none" stroke="#9c4828" stroke-width="3"/>' +
        text(80, 78, "确认为鱼讯后先抬离石堆") + text(14, 208, "背鳍硬棘与鳃盖边缘锋利，摘钩用控鱼器+长嘴钳"));
    }
    if (key === "snake") {
      if (phase === "cadence") {
        return board("乌鳢 · 雷蛙过草窗停顿与炸水让线",
          text(14, 30, "乌鳢 · 草窗停 2–4 秒 + 炸水让 1–2 秒") + water + bottom + weeds(36) + weeds(148) +
          path("M390 54 L268 54 L244 58 L128 54 L112 58", "none", orange, 4) +
          '<circle cx="118" cy="56" r="11" fill="none" stroke="#9c4828" stroke-width="3"/>' +
          text(196, 86, "空窗微颤停顿") + text(14, 208, "炸水先压竿放虚线，见线走直或手感变沉再猛抽"));
      }
      return board("乌鳢 · 重竿直拔出草与开口器摘钩",
        text(14, 30, "强腰力拔出草丛 · 严禁徒手伸嘴") + water + bottom + weeds(200) +
        path("M238 112 Q162 84 74 72", "none", teal, 5) +
        text(86, 112, "MH–H 竿 + 2–3 号 PE 控离密草") + text(14, 208, "满口犬齿咬合力强，必须用控鱼器+开口器+摘钩钳"));
    }
    if (phase === "cadence") {
      return board("马口鱼 · 抛向上游斜收与轻点颤动",
        text(14, 30, "马口鱼 · 抛向上游/斜上游 + 腕部微抽") + water + bottom +
        arrow(56, 74, 152, blue) +
        path("M108 106 L158 98 L194 110 L248 96 L288 108 L352 94", "none", orange, 4) +
        text(170, 74, "顺流略快于水速收回") + text(14, 208, "UL 竿配 1.5–3.5 g 微物亮片/沉水米诺，迎着鱼头送饵"));
    }
    return board("马口鱼 · 无倒刺单钩与湿手快放",
      text(14, 30, "微物轻刺 · 无倒刺单钩湿手快放") + water + bottom +
      path("M72 114 Q174 96 276 112 L364 106", "none", teal, 4) +
      text(104, 86, "紧线即中，轻微抬腕即可无需暴力扬竿") + text(14, 208, "溪流鱼体小娇嫩，推荐改无倒刺单钩、湿手水中摘钩"));
  }
  const fishLessons = [
    {id:"species-bass",volume:12,name:"大口黑鲈",title:"大口黑鲈：草边探出的是什么鱼？",lead:"“加州鲈”是常用叫法。密歇根州图鉴列作 Micropterus nigricans；美国渔业学会 2026 年暂缓该更名，管理名录仍会见到 M. salmoides。查记录时保留水域、学名和资料年份。",cards:[],sources:[bass,bassPhotoSrc,source("美国渔业学会 · 2026 年对黑鲈名称的说明", "https://academic.oup.com/fisheries/advance-article/doi/10.1093/fshmag/vuag081/9101183"),snake],steps:[
      {name:"背鳍和口角",title:"同是大嘴，怎样与乌鳢区分？",body:"先看水下实景侧照，再用轮廓图对照密歇根州成鱼典型特征。国内引入水体里某条鱼的谱系，还要查当地记录。",views:traits("bass",
        ["背鳍前后的两段之间有一道深缺刻。","认鱼先沿背部轮廓找缺口。草边另一种候选乌鳢，背鳍很长且轮廓连续；两者都可能有深色体纹。"],
        ["闭口侧视，口角伸到眼睛后缘之后。","把眼睛后缘当作竖直参照，再比口角位置。张嘴或斜对镜头的照片会扭曲这个关系。"],
        photoView("实景照片","bass.jpg",960,394,"25 110 340 210","水下侧拍的大口黑鲈","大口黑鲈水下侧照，可见明显的体侧暗色纵带与向后延伸的上颌。Totti 摄，CC BY-SA 4.0。","点击「放大看特征」可近看吻端到眼后缘的口角延伸；背鳍平时半收时仍能看到前后两段的分界，配合体侧纵带比只看深浅色更稳。")),
        question:"只有水面一闪，看见深色背部，没看清口和鳍。怎么记？",answers:[answer("看到深色背，记为乌鳢","深浅受光线影响，两种鱼都可能呈深色。"),answer("记未辨明鱼影，等侧面轮廓再区分","交代缺失特征，比用大嘴或草边位置猜种更可靠。",true),answer("草边出的一定是大口黑鲈","草边同时符合多种鱼的生境。")]},
      {name:"草缘与开口",title:"同样的草湾，为何把第一竿放在外缘？",body:"某湖已记录大口黑鲈和乌鳢。草沿有小鱼反复进出，内侧草间也有空窗。下面每条线都只代表可检验的猜想。",views:[
        view("大口黑鲈 · 外缘",()=>section("grass"),"先让饵经过小鱼出入的草外侧。","密歇根的草湾可见大口黑鲈，它会摄食小鱼。现场反复出现小鱼，让外缘成为有理由先试的一线。"),
        view("乌鳢 · 草窗",()=>section("pocket"),"替换目标时，可另记草间缺口的一条线。","乌鳢也可利用草茂的浅静水。两种鱼可能共用同处；换目标是换优先验证的位置，不能鉴定刚才的鱼影。")
      ],question:"新草湾外缘出现反复散开的小鱼，两种目标鱼都有记录。先试外缘能验证什么？",answers:[answer("小鱼在水面惊跳，说明草外缘正是大口黑鲈在捕食","小鱼分散还有其他原因，捕食者身份尚未确认。"),answer("第一竿无追逐即可排除草外缘，直接转攻深水明区","这次只覆盖了一段、一层和一个时刻。"),answer("测该路线有无跟随，辨种另记","选择的路线有食物线索，反应和身份仍要分别观察。",true)]},
      {name:"专攻技法与节奏",title:"大口黑鲈靠吸食伏击，怎样留出入口窗口？",body:"实战起步基线：ML–M 调竿配 0.8–1.5 号 PE（加 8–12 lb 碳前导）或 8–12 lb 碳线。草缘与浅滩常用悬停米诺（抽-抽-停 2–4 秒）、无铅面条虫 Wacky 自由颤沉，重障碍换带挡豆德州钓组，硬石底用撞底摇摆饵触发偏转反应。以下参数为常见基准，水温偏低或施压大时需进一步放慢停顿。",views:[
        view("标配手法与饵路",()=>tacticDiagram("bass","cadence"),"抽动制造不规则逃逸，停顿让大口黑鲈用负压吸食入口。","大口黑鲈多在草缘、倒木与陡坎借遮蔽伏击。连续快收常让它只追不咬；在悬停米诺抽停的 2–4 秒或软虫无铅缓沉阶段，盯紧水面线腹的横移或突然绷直。"),
        view("刺鱼时机与安全控鱼",()=>tacticDiagram("bass","landing"),"中鱼后压低竿尖防洗鳃甩钩，控鱼时托住鱼腹减少下颌受力。","硬饵三本钩感受到持续拉重即稳健横扫；软虫需在见线横移或感到轻顿后先收掉虚线再果断刺鱼。大口黑鲈跳水洗鳃极易甩脱重饵，压低竿尖向侧面发力更稳；大个体切忌仅捏下颌水平悬空，应以另一只手托腹。")
      ],question:"用无铅面条虫投向草缘缓沉，水面主线突然向侧方匀速移走，此时第一步该做什么？",answers:[answer("立刻高举钓竿垂直猛抽，把鱼直接拉出水面","带着一大段虚线垂直猛抽会损失刺鱼力，还会诱发鱼立刻跳水洗鳃。"),answer("放低竿尖快收余线，感到鱼重后顺势果断刺鱼","先消除线腹虚线再发力，钩尖才能穿透软虫并扎稳，同时避免把鱼提离水面甩钩。",true),answer("继续原地松线等待十秒，让它把软虫完全吞进胃里","等太久容易深吞伤鳃，不仅难摘钩，还会显著降低放流存活率。")]}
    ]},
    {id:"species-culter",volume:12,name:"翘嘴鲌",title:"翘嘴鲌：水面那道银光从哪里来？",lead:"太湖称“白鱼”。国内资料常写 Culter alburnus，北京图鉴写翘嘴红鲌。2025 年标本研究指出中国部分资料的学名混用，提出改归 Chanodichthys erythropterus。这里以地区图鉴描述的上翘口型为观察对象。",cards:[],sources:[taihu,culterPhotoSrc,beijing,source("Chen 等 · 2025 年鲌类标本与名称复核，见讨论", "https://zenodo.org/records/17500174"),mandarin],steps:[
      {name:"尾和下颌",title:"银色、叉尾就足以认定翘嘴吗？",body:"太湖监测同时记录到翘嘴鲌与其他鲌类；北京部分水库也有相应俗称的记录。先用实景侧照认清上翘下颌，再对照结构图。",views:traits("culter",
        ["从侧面先认细长侧扁的体形和深叉尾。","马口鱼也可以银亮、有叉尾，因此这两项适合缩小范围。要再看鱼头，水面反光本身给不出口型。"],
        ["下颌厚、明显向上突起，口裂接近竖直。","观察闭口时上下颌的方向。马口鱼的口裂倾斜并有凹凸嵌合，鳜则体高背隆，不能只按远处的亮度辨认。"],
        photoView("实景照片","culter.jpg",960,577,"640 115 320 215","水下侧拍的翘嘴鲌","翘嘴鲌水下侧照，细长银体、深叉尾与显著上翘的厚下颌一目了然。OpenCage 摄，CC BY-SA 2.5。","点击「放大看特征」聚焦头部：可见下颌前端向上突出、口裂近竖直的上位口结构，这正是它习惯从下方斜向上截杀中上层小鱼的解剖基础。")),
        question:"朋友只拍到一尾银色叉尾鱼的尾部。下一张应尽量补哪里？",answers:[answer("侧面的头部，尤其上下颌与口裂","尾形由多种鱼共有，侧面清楚的口型提供另一项独立特征。",true),answer("水面亮斑的颜色","反光取决于光线和视角，不能补出颌形。"),answer("称重数字就够了","不同种和年龄的体重范围重叠。")]},
      {name:"上下两条路",title:"同一处石岸，先搜哪一层？",body:"换到有翘嘴和鳜历史记录的陌生水域。石岸外侧中上层，一群小鱼在移动；靠底还有石堆。",views:[
        view("随小鱼走",()=>section("open"),"沿移动小鱼外侧，先试中上层明水。","地区图鉴记载此类成鱼常在中上层捕食小鱼。眼前又有小鱼，这两条线索使该层值得先试。"),
        view("换目标为鳜",()=>section("rock"),"保留同一岸位，把路线移到石堆外侧的近底层。","鳜常利用缓水底层。此处石堆提供另一条靠底路线，仍要确认饵确实到了预想水层。")
      ],question:"中上层试过一次没口，钓伴立刻断言鳜也没有。漏了哪件事？",answers:[answer("同一水层改换高反光亮片或深色饵，往往能兼顾两种鱼","换色不能自动让饵经过另一水层。"),answer("石边近底还没试，两假设需分测","把实际覆盖的区段和层写出来，就知道下一竿能补哪项。",true),answer("沿原中上层路线多抛十竿覆盖时段，就能顺带排除底层","同一条上层路线再多次也不能代表石边近底。")]},
      {name:"专攻技法与节奏",title:"翘嘴视力敏锐又嘴薄，怎样找层并稳住不脱钩？",body:"实战起步基线：2.1–2.4 m L–ML 远投竿配 0.6–1.0 号 PE 加 6–10 lb 碳前导。晨昏、风口亮水与进水口是经典窗口期；常用 7–15 g 金属亮片、铅笔、细长米诺或 VIB，以扇形搜索中上层，交替试匀收、突然加速与停收飘落（许多咬口发生在收线停顿下摆的一瞬）。",views:[
        view("标配手法与饵路",()=>tacticDiagram("culter","cadence"),"先切表层与中上层，用收-停飘落与节奏变速激发截杀。","翘嘴口上位、视野偏上方，更习惯从斜下方冲刺拦截饵鱼。读秒找层时从浅到深逐层扫描：水面有追逐时试铅笔/浅泳米诺，无水面动静时用亮片或 VIB 读秒搜中层，每收几圈停顿 1–2 秒让饵闪摆飘落。"),
        view("刺鱼时机与安全控鱼",()=>tacticDiagram("culter","landing"),"泄力保持顺滑出线，顺势横扫刺鱼而非原地暴力扬竿。","翘嘴嘴唇薄而脆，发力过猛或泄力锁死极易拉豁嘴角跑鱼。中鱼瞬间顺势向侧面平扫绷紧即可，依靠竿腰弹性与柔和泄力化解冲刺；翘嘴离水极易缺氧且易掉鳞，放流时尽量水中或抄网内湿手快速摘钩。")
      ],question:"晨光风口用 10 g 亮片搜中层，连续三次刚感顿口就脱钩，最先该排查哪项？",answers:[answer("把泄力拧到最紧，下次一有顿口立刻双手猛扬","翘嘴嘴薄，锁死泄力和暴力扬竿反而会直接撕裂嘴膜。"),answer("调柔泄力、改顺势横扫，并检查钩尖是否钝或钩型偏大","柔和泄力与顺势绷紧能护住薄唇，锐利适口钩尖则提升穿透率。",true),answer("马上换 25 g 重饵沉到底部原地死拖","亮片在中层已有顿口，说明鱼层已接近，无需盲目弃层换重饵。")]}
    ]},
    {id:"species-mandarin",volume:12,name:"鳜",title:"鳜：石头旁边为什么值得慢下来？",lead:"鳜，Siniperca chuatsi，常称桂鱼、桂花鱼，在我国多条河流和湖泊有分布。地区名录能告诉你水域里曾记录过什么；石缝里的个体还要另找证据。",cards:[],sources:[mandarin,mandarinPhotoSrc,taihu,beijing],steps:[
      {name:"背高和斑块",title:"石上那团花纹到底是石头还是鱼？",body:"先看实景侧照辨认高背、大口与深色斑块，再用轮廓图核对细节。快速游过的小鱼和斜照的石面都可能反光。",views:traits("mandarin",
        ["鳜体侧扁，背部隆起，体形比翘嘴显得高。","鱼身若斜对视线，厚薄与高低容易失真。尽量观察完整侧面，将背部轮廓与口的位置一起比较。"],
        ["体侧有大小不一的深色斑块，口大。","花斑在石缝背景里容易被阴影分割。鳜属还有近似种，单块花纹不足以排除近缘鱼。"],
        photoView("实景照片","mandarin.jpg",960,720,"460 280 390 270","水下侧拍的鳜（桂花鱼）","鳜水下侧照，可见宽大的下颌、眼周暗带与体侧不规则深色云状斑块。Fredlyfish4 摄，CC BY-SA 4.0。","点击「放大看特征」近看头部：大口裂、厚下颌与从吻端穿眼向后延伸的暗纹清晰可见，结合高隆背部与体侧斑块可与翘嘴、鲈鱼明显区分。")),
        question:"石旁只露出一小块斑纹，要记录为 Siniperca chuatsi 吗？",answers:[answer("有斑点便可定种","只有局部纹理，连鱼体轮廓都可能看错。"),answer("有石堆就能补足形态证据","生境适合只支持优先观察该区段。"),answer("先记疑似鱼影，补侧面体形、口和斑块再查图鉴","把观察可信度写清楚，日后可以用新照片修订。",true)]},
      {name:"伏击路线",title:"水面没炸花，石底还值得看吗？",body:"开阔水面没有小鱼跳跃，石间倒有小鱼穿行。设想目标藏在下层，等待猎物经过。试探时让饵经过石边可通行的位置。",views:[
        view("石外的通道",()=>section("rock"),"近底箭头走石堆外侧，靠近掩体，避开石缝。","鳜常在静缓水底层活动，成鱼多摄食鱼类。小鱼穿行和石边通道组成一个可以验证的伏击假设。"),
        view("另找开水证据",()=>section("open"),"换到中上层时，先查是否真有小鱼在那一带活动。","转向翘嘴时，开阔水层的小鱼活动能支持不同的路线。两种鱼都可能移动，某天成功的深度只属于当天记录。")
      ],question:"昨日近底有跟随，今天降温换到另一石岸，要继承什么？",answers:[answer("继承查水、看小鱼与核实到层的方法","季节和温度可改变活动位置，昨天的跟随也没有确认每条石边都有鳜。",true),answer("直接继承昨天最容易引来跟随的那一层深度与固定读秒","昨天的点位、当时的个体和今天不同。"),answer("只要在石边底层感觉到轻顿，就按鳜鱼咬口立刻扬竿","饵触石也会带来碰撞。需区分挂碰和独立鱼讯。")]},
      {name:"专攻技法与节奏",title:"鳜贴石底伏击，怎样贴底搜索又少挂底、不伤手？",body:"实战起步基线：ML–M 调高感度快调竿配 0.8–1.2 号 PE 加耐磨 8–12 lb 碳前导。首选 3.5–10 g 铅头钩配 2.5–3.5 寸卷尾/T尾软鱼，乱石极易挂底处改用防挂德州或自由钓组（Free Rig）。核心原则是「慢而贴底」，在石堆外缘、坝基与陡坎脚底做 15–30 cm 小跳加 2–3 秒落地停顿。",views:[
        view("标配手法与饵路",()=>tacticDiagram("mandarin","cadence"),"紧贴石堆外缘慢拖小跳，每次落地后停顿 2–3 秒感知轻顿或线移。","鳜属于典型的底栖短距伏击猎手，几乎不会长距离追赶中上层快饵。配重以「刚能清晰触底、又不至于沉重卡缝」为佳；触石时应轻抖竿尖让饵翻过石面，切忌生拉硬拽把钩埋进石缝。"),
        view("刺鱼时机与安全控鱼",()=>tacticDiagram("mandarin","landing"),"确认独立咬口后立刻向斜上方刺鱼抬离石堆，上岸务必使用控鱼器与长嘴钳。","鳜咬口常表现为落地停顿时的突然一沉、轻啄或线侧移；一旦刺中要第一时间把鱼头抬离乱石防钻缝磨断前导。特别警示：鳜的背鳍前部硬棘与鳃盖边缘极其锋利，严禁徒手抓背或插鳃，必须用控鱼器固定下颌并用长嘴钳摘钩。")
      ],question:"在乱石坝脚用铅头钩软鱼慢跳，落地停顿 2 秒后感觉线突然变沉且横向微动，接下来怎样处理最稳妥？",answers:[answer("立刻判断为挂石，原地反复大力向正后方死扯","横移且变沉与死挂不同，死扯若是真挂会卡更紧，若是中鱼则失去抬离石堆的时机。"),answer("先收紧余线果断向斜上方刺鱼，顺势将鱼头带离乱石区","收紧余线后斜上刺鱼既能扎实贯钩，也能在第一时间防止鳜钻回石缝磨断前导。",true),answer("马上松开线杯放自由线，让鱼游进石堆深处慢慢吞饵","放任中鱼钻回石缝几乎必然导致挂石断线或伤鱼。")]}
    ]},
    {id:"species-snakehead",volume:12,name:"乌鳢",title:"乌鳢：草洞里冒头就算开口了吗？",lead:"乌鳢，Channa argus，常称黑鱼。农业农村部资料列其主要分布于长江流域以北，并列出斑鳢等近缘种。南方养殖还可见杂交鳢；“黑鱼”两字要结合地区来读。",cards:[],sources:[snake,snakePhotoSrc,source("农业农村部 · 鳢类分布、外形及养殖类群", "https://yyj.moa.gov.cn/tzgg/202412/P020241210617169387257.pdf"),bass],steps:[
      {name:"两条长鳍",title:"水面只露一截背，怎样再认一步？",body:"先看实景侧照里贴底的圆筒身形与扁平蛇形头，再对比大口黑鲈的缺刻背鳍与近缘斑鳢资料。",views:traits("snake",
        ["背鳍是一条长边，沿鱼背伸向尾柄。","对照大口黑鲈分段而有深缺刻的轮廓，线条完整程度更容易在侧照里检验。水草也会遮掉一部分边缘。"],
        ["鱼腹靠尾部的臀鳍同样很长。","两处长鳍能帮助辨认鳢类。要进一步区分乌鳢与斑鳢，还需对照体侧斑块大小排列、头背纹样和地区记录。"],
        photoView("实景照片","snakehead.jpg",960,599,"540 250 410 245","水下侧拍的乌鳢（黑鱼）","乌鳢水下侧照，可见扁平狭长的头部、连续长背鳍与体侧两列深色斑块。Brian Gratwicke 摄，CC BY 2.0。","点击「放大看特征」近看头部：吻部扁长如蛇、鳞片细密且背鳍从胸鳍后方一路连续延伸，这与大口黑鲈高额头、深缺刻背鳍完全不同。")),
        question:"只看清长背鳍、长臀鳍，如何在有多种鳢的水域记账？",answers:[answer("确定是乌鳢，其他鳢的鳍都短","这两条长鳍属于多种鳢共有的特征。"),answer("记为疑似鳢类，补头背和体侧斑纹","先排除明显不同的体形，再检验近缘种差异，记录层级与证据相称。",true),answer("一定是大口黑鲈","与大口黑鲈典型的深缺刻背鳍不合。")]},
      {name:"冒头与追饵",title:"冒头又沉了，能推断它刚才追了饵吗？",body:"浅静水里的草间有个缺口。一次冒头发生在抛饵以前。先把冒头、饵经过以及随后有无跟随分开记。",views:[
        view("草间的缺口",()=>section("pocket"),"路线穿过两丛草之间，便于观察饵附近的变化。","乌鳢能呼吸空气，也常见于有草浅水。上浮可以是换气，只有先后关系与运动方向匹配，才有依据谈跟随。"),
        view("移到外缘",()=>section("grass"),"从缺口移至外侧的小鱼通道，记录哪段实际被覆盖。","草外缘也是另一个候选，如当地的大口黑鲈也利用此处，仅凭一圈水纹无法分辨两者。")
      ],question:"再到类似草塘，见一次冒泡，却没看清鱼。下一竿最能确认哪件事？",answers:[answer("证明那团泡是乌鳢捕食","水下气体和其他动物也能形成气泡。"),answer("验证整个塘里的鱼都肯吃饵","一段岸线没有这样的代表性。"),answer("让饵经过可见缺口，观察有无鱼体随饵移动","明确检验目标，若只见水纹，可保留未辨明的记录。",true)]},
      {name:"专攻技法与节奏",title:"雷蛙炸水为什么总打空？怎样既刺透硬颚又安全摘钩？",body:"实战起步基线：MH–H 重障竿（或雷强竿）配 2.0–3.0 号强韧 PE 线（草区常直绑，少加多余接头挂草）。重草面首选空心防挂雷蛙（10–18 g），水草外缘或低活性期可改用带挡豆重铅德州软虫。核心法则只有八个字：草窗停顿，炸水让线。",views:[
        view("标配手法与饵路",()=>tacticDiagram("snake","cadence"),"雷蛙拖过荷叶或浮草到达明水缺口时停顿 2–4 秒，轻微点颤诱咬。","乌鳢在密草下从底部垂直冲顶吞蛙，空心橡胶需要被咬扁、且鱼调头下潜把蛙彻底含稳后，双钩尖才能外露刺中硬颚。水面炸花瞬间立刻抽竿，十有八九会把蛙直接从鱼嘴前抽飞。"),
        view("刺鱼时机与安全控鱼",()=>tacticDiagram("snake","landing"),"炸水后压低竿尖放虚线默数 1–2 秒，见线走直或手传沉重感后全力横扫刺鱼并强行带离密草。","乌鳢一旦钻入稠密水草团，极易缠成草球脱钩，因此刺鱼后应借重竿腰力持续加压往明水拔。安全红线：乌鳢上下颌布满尖锐犬齿且咬合力极强，严禁徒手捏下颌或伸手入嘴，必须配备控鱼器、专业开口器与长嘴摘钩钳。")
      ],question:"雷蛙停在草洞边缘突然水面剧烈炸花，雷蛙瞬间消失，此时最关键的动作顺序是什么？",answers:[answer("听到炸水声的毫秒间立刻全力向上猛抽，防止它吐钩","炸水瞬间鱼常未将空心蛙完全咬合，抢抽是雷蛙打空率最高的常见错误。"),answer("压低竿尖给 1–2 秒让线，见线走动或感沉重再全力刺鱼并带出草区","让鱼调头含稳雷蛙再收紧全力刺鱼，能显著提高刺透率并靠腰力把鱼拉离密草。",true),answer("立刻剪短泄力让鱼钻回草底，等它游累了再慢慢牵出来","乌鳢钻入密草后极易缠死草根，必须用足够强的竿线组合第一时间控制方向。")]}
    ]},
    {id:"species-opsariichthys",volume:12,name:"马口鱼",title:"马口鱼：溪滩里一道银影怎么查？",lead:"马口鱼，Opsariichthys bidens。北京图鉴也记作宽口、牛仔鱼，在永定河山峡段、潮河及部分水库有记录。外地同样的俗名可能指向当地另一种鱼。",cards:[],sources:[beijing,minnowPhotoSrc,taihu],steps:[
      {name:"看口与条纹",title:"同在上层活动，马口和翘嘴怎么分？",body:"先看同属马口鱼属的水下实拍，再对照北京图鉴记载的浅蓝竖纹与凹凸嵌合口型。繁殖期雄鱼色泽更鲜明；淡色的个体也应按结构去认。",views:traits("minnow",
        ["体形细长，体侧可见一列浅色竖纹，尾鳍深叉。","季节、性别和水下光线都会影响条纹可见度。看不到鲜艳颜色，不能据此排除当地马口鱼。"],
        ["口裂向上倾斜，颌缘带有互相嵌合的凹凸。","北京图鉴里的翘嘴，下颌显著上翘、口裂近直立；马口的凹凸嵌合要靠清晰近照才能判断。"],
        photoView("实景照片","opsariichthys.jpg",960,640,"520 205 310 200","水下侧拍的马口鱼属代表种","同属代表种（Opsariichthys uncirostris）水下侧照，展示流线体形、深叉尾与上斜口裂；中华马口鱼（O. bidens）同具该属标志性凹凸嵌合口型。Σ64 摄，CC BY 4.0。","点击「放大看特征」近看头部与口裂：实景中可直观看清大眼、斜向上口裂与修长侧线；对照本课学名时需保留具体种名，区分同属近缘种与当地记录。")),
        question:"溪口两条鱼都有叉尾，哪组细节更有助于区分？",answers:[answer("口裂斜度、上下颌形状，再看侧纹","两者可能都有叉尾和银色侧面，清晰口型能增加区分信息。",true),answer("只要鲜艳，就是马口雄鱼","颜色受年龄、季节和光线影响，其他鱼也可艳丽。"),answer("在溪里就全记成马口","同一水域可能有多种小型鱼。")]},
      {name:"溪滩与开水",title:"溪水入湖，浅滩上方和开阔水该怎么分开试？",body:"图鉴记载马口鱼可在清浅、砂石底的急滩上层活动，也见于水库，摄食小鱼和水生昆虫。假设这个入湖口同时记录到翘嘴。",views:[
        view("溪滩上方",()=>section("creek"),"先看砂石浅滩上方，小鱼是否反复拦截漂来的食物。","浅流水和上层取食线索同时出现时，可先检验马口活动的假设。漂影太远时，维持未辨种的记录。"),
        view("湖侧明水",()=>section("open"),"顺着在开阔水里移动的小鱼群，另画一条中上层路线。","翘嘴也可追小鱼。两条路线的差异是浅滩上方与湖侧明水，单凭水深不能把鱼种一分为二。")
      ],question:"新溪口一侧有虫漂过浅滩，另一侧湖面有小鱼群。想比较两种目标，怎样记？",answers:[answer("把浅滩与湖侧的所有追咬合并记录，便于统计整片溪口鱼情","丢掉路线后，下次无法复核是哪种环境出现反应。"),answer("分记两线、食源与口型，未知留空","每条路线都能追溯到现场观察和习性推测，再由形态证据确认身份。",true),answer("凡在湖侧开阔水面追小鱼的银色叉尾鱼，统一先按翘嘴登记","马口也有湖库记录，地点不能代替辨种。")]},
      {name:"专攻技法与节奏",title:"溪流鱼头朝上游，怎样逆流站位、顺流送饵并无伤放流？",body:"实战起步基线：1.5–1.8 m UL 微物竿配 1000 型轻轮、0.3–0.4 号 PE 加 3–4 lb 细碳前导。常用 1.5–3.5 g 微物亮片、复合旋转亮片或 35–45 mm 沉水米诺，优先搜浅滩流缝、砾石后缓水包与落水树荫边缘。",views:[
        view("标配手法与饵路",()=>tacticDiagram("minnow","cadence"),"优先抛向上游或斜上游，收线略快于水速并伴随轻腕微抽，让饵自然顺流切过鱼头前方。","溪流中的马口鱼几乎总是逆流面向来水方向等候漂流食物。人站在下游侧轻步隐蔽、把微物饵抛向上游再顺流带回，既不易被鱼察觉，也能让亮片或米诺以自然逃逸角度切入视野。"),
        view("刺鱼时机与安全控鱼",()=>tacticDiagram("minnow","landing"),"紧线感顿只需轻抬手腕，改用无倒刺单钩并在水中湿手快速摘钩。","微物细线轻钩切忌大力扬竿，以免把小鱼直接甩飞上岸或拉断细前导。马口鱼体小且体表黏液娇嫩，强烈建议将原厂微型三本钩更换为无倒刺单钩，全程湿手、尽量不离水摘钩放流。")
      ],question:"在清浅砾石溪流找马口，鱼群逆流面向来水方向，哪种接近与抛投方式更合理？",answers:[answer("站在上游正中大步涉水，顺流把 10 g 大饵砸向鱼群正前方","重水花和上游惊扰会直接吓散清浅溪流里的马口鱼，且大饵超出微物适口范围。"),answer("从下游或侧后方隐蔽接近，把 2 g 微物饵抛向斜上游顺流轻抽带回","避开鱼群正面视野并顺流送饵切过流缝，最贴合溪流逆流捕食习性。",true),answer("改用粗号 PE 配三本倒刺钩，中鱼后直接用力飞鱼上砾石滩","粗线难抛微物，砾石干擦与三本倒刺钩会严重损伤溪流小型鱼。")]}
    ]}
  ];
  (globalThis.academyLessons ||= []).push(...waterLessons, ...fishLessons);
})();
