// Bench comparisons use measured specifications where named and explicitly labelled teaching schematics elsewhere.
(() => {
  const rodSheet = {label:"SHIMANO · LUREMATIC BASS 日本型号表",url:"https://fish.shimano.com/ja-JP/product/rod/bass/shimano/a075f000043p8k6qak.html"};
  const wheelSheet = {label:"SHIMANO · SUSTAIN 新加坡型号表",url:"https://fish.shimano.com/en-SG/product/reels/spinning/a075f00003vwu18qah.html"};
  const spoolGuide = {label:"SHIMANO · 按轮型和线材选择上线张力",url:"https://fish.shimano.com/ja-JP/support/c/product-related/reel/itomaki_tension_list/pdf_english.html"};
  const lineGuide = {label:"SHIMANO · 何时检查并更换鱼线",url:"https://fish.shimano.com/en-AU/content/c/Articles/how-to/how_to_know_when_its_time_to_respool.html"};
  const careGuide = {label:"SHIMANO · 海边使用后的竿轮维护",url:"https://fish.shimano.com/en-AU/content/c/Articles/how-to/reel---rod-maintenance---beach-fishing.html"};
  const ink="#19494a", green="#177f72", gold="#bf7727";
  const path=(d,color=ink,width=3)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const label=(x,y,value)=>`<text x="${x}" y="${y}" font-size="15" fill="${ink}">${value}</text>`;
  function view(name,caption,theory,content){
    return {name,caption,theory,art:()=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 166" role="img" aria-label="${name}"><rect width="400" height="166" rx="12" fill="#fbf5df"/>${content}</svg>`};
  }
  function ruler(y,length,text){
    return path(`M46 ${y}h${length}m0 -5v10m-${length} -10v10`,green,2)+label(50,y-7,text);
  }
  function rodParts(packed){
    const d=packed?path("M46 78h159",ink,5)+path("M46 112h150",ink,3):path("M46 91L357 76",ink,5);
    return d+path(packed?"M46 78h42":"M46 91l42 -2",gold,10)+ruler(47,packed?159:311,packed?"收起两节 · 最长 94.3 cm":"组装 · 全长 183 cm");
  }
  function reelMount(casting){
    const y=casting?60:106;
    return path("M30 88h330",ink,5)+path("M34 88h78",gold,13)+path(`M97 87v${casting?-12:12}`,ink,6)+
      `<ellipse cx="97" cy="${y}" rx="21" ry="14" fill="#c1dcd4" stroke="${ink}" stroke-width="3"/>`+
      [170,236,292,350].map((x,i)=>`<ellipse cx="${x}" cy="${casting?80:97}" rx="4" ry="${casting?5:11-i*2}" fill="none" stroke="${ink}" stroke-width="2"/>`).join("")+
      (casting?path("M88 90l10 16 5 -16",gold,4):"")+label(36,145,casting?"枪柄与横向线杯轮 · 导环朝上":"直柄与纺车轮 · 导环朝下");
  }
  function retrieve(cm,ratio){
    return `<circle cx="68" cy="72" r="27" fill="#d5e8dc" stroke="${ink}" stroke-width="3"/>`+
      path("M68 72l21 -20 9 4",gold,5)+label(24,140,"摇柄一圈")+label(125,56,"转子约 "+ratio+" 圈")+
      path(`M125 82h${cm*2.45}`,green,6)+label(125,115,"标称收线 "+cm+" cm");
  }
  function spool(level,backing=false){
    const lines=[];
    for(let i=0;i<level;i++)lines.push(path(`M125 ${115-i*5}h145`,backing&&i<6?gold:green,4));
    return path("M110 43h176M123 45v72h149V45",ink,4)+lines.join("")+
      label(25,31,"线杯横剖示意")+label(120,146,backing?"底线在里面，主线在外面":level>14?"多余线圈高出杯沿":"从内到外逐层收线");
  }
  function coils(kind){
    const lines={
      memory:"M36 83q22 -43 43 0t43 0t43 0t43 0t43 0t43 0t43 0",
      abrasion:"M36 83h145l7 -5 5 9 7 -7 4 5 6 -3h144",
      twist:"M36 85q34 -12 64 0c38 15 44 -60 14 -33s35 63 64 35c35 -36 -9 -66 -10 -36s58 45 91 23l96 6",
      straight:"M36 83q86 -5 164 0t155 0"
    };
    return path(lines[kind],green,4)+(kind==="abrasion"?path("M186 77l-4 -10m13 18 6 8m-2 -14 4 -10",gold,2):"")+
      label(32,140,{memory:"成段的弧形",abrasion:"局部起毛或缺口",twist:"松弛后交缠成小圈",straight:"轻轻拉直后再分段比较"}[kind]);
  }
  function searchPath(deeper){
    return path("M25 48q35 -6 70 0t70 0t70 0t70 0t70 0",green,2)+
      path("M24 143Q155 126 260 145t118 -3",ink,4)+path(deeper?"M339 52q-13 58 -41 64Q186 105 61 66":"M339 52Q285 77 228 67T61 63",gold,4)+
      label(28,31,"同一岸段 · 水下侧视")+label(175,156,deeper?"延迟起收的路径示例":"较早起收的路径示例");
  }
  const correct=(label,feedback)=>({label,feedback,correct:true});
  const wrong=(label,feedback)=>({label,feedback,correct:false});
  const lesson=(id,volume,name,title,lead,sources,steps)=>({id,volume,name,title,lead,sources,cards:[],steps});
  const bank=globalThis.academyLessons ||= [];
  bank.push(
    lesson("observe-one-cycle",1,"从落点跟到水层","明明抛在同一点，两次搜的是同一片水吗？","和同伴各投一次。在岸上你们看见相近的水花，到了浅水边才发现两只饵回来的高度不同。先用这一竿建立观察的顺序。",[{label:"Rapala · 下沉型 CountDown",url:"https://www.rapala.com/us_en/countdown"}],[
      {name:"从侧面看一竿",title:"先预测这枚下沉饵会走哪条路",body:"两人用同一只下沉型饵，站位、落点和回收节奏尽量一致。切换收线开始的时刻，跟着橙线从右向左读。",views:[
        view("入水后早收","橙线从落点转向岸边，走过较浅的一段。","饵刚入水就受到朝岸的牵引。岸上看见的水花只能标记起点；饵在水中的速度、浮沉和线的张力还会改变路径。",searchPath(false)),
        view("多等一会","这只饵在开始回收前先下落了一段。","在足够深的静水里给下沉饵更多时间，可能从较深位置开始回收。图线表示趋势；风、水流、线弧和触底都会改变实测结果。",searchPath(true))],
       question:"两竿都没有跟鱼，哪项值得记进记录？",answers:[wrong("两层都试过且无鱼跟，可判定这个标点今天没鱼","你只试过两种路径，还不知道鱼的位置。"),correct("落点相近、等待不同，均未见跟鱼","这样记录后，下一次还可以保留同一只饵再测试另一条路径。")]}
    ]),
    lesson("rod-fit-pack",3,"竿型与收纳尺寸","95 厘米的竿筒，装得下这支 1.83 米的竿吗？","带借来的 LUREMATIC S60L 出门。先判断能配哪种轮，再量竿筒可用的内部长度。", [rodSheet,careGuide],[
      {name:"辨认轮座",title:"渔轮在竿身哪一侧？",body:"把两幅横向图的握把朝同一边。观察轮、扳机状握持部和导环处于竿的哪一侧。",views:[
        view("直柄","纺车轮挂在竿下，线从杯口走向下方导环。","固定线杯出线时会形成一圈圈的线，轮座和导环一起引导这段出线。核对厂商轮型标注，比只凭竿柄外形可靠。",reelMount(false)),
        view("枪柄","抛投轮在竿上，握把下方是指托。","横置线杯转动放线，出线位置和导环相互配合。水滴轮与圆形鼓轮都可能采用这种横向布置，外壳轮廓不代表相同的刹车设计。",reelMount(true))],
       question:"这组 LUREMATIC 型号以 B 开头，同伴手里只有纺车轮，先查什么？",answers:[correct("核对厂商轮型与完整型号","同系列中 B 表示抛投轮用竿，S 表示纺车轮用竿。"),wrong("看竿长是否与原竿相同","同样的长度也能对应不同轮型。")]},
      {name:"保护竿尖",title:"收纳长度和全长各在何时有用？",body:"规格表记载 S60L 有两节。拆竿时沿接合部操作，两节分开固定，给竿尖、导环和保护套都留空间。",views:[
        view("接好使用","组装全长 1.83 m，使用时还要为挥竿与出线留空间。","较长的竿在同样角度下扫过的弧更大。树下空间受限时，先检查身后和头顶，再考虑是否换站位。",rodParts(false)),
        view("拆开运输","厂商标示收纳长度 94.3 cm；95 cm 的筒还需实测内部和端盖。","若竿尖抵住端盖，运输中的晃动可能让细尖承受局部冲击。装好后应由保护套或固定带承托竿身，避免重物压住导环。",rodParts(true))],
       question:"规格表还写有尼龙／碳线 3–6 lb、PE 最大 1 号。这组数值用来判断什么？",answers:[wrong("表示竿身可安全将 6 lb 以内的鱼直接飞提上岸","鱼的重量、竿尖角度和动态负载都与线材标注不同。"),correct("按线材核对适用线号，另查饵重","S60L 的适用饵重是另一栏 3–10 g。")]}
    ]),
    lesson("reel-retrieve-fill",4,"速比、线量和上线","两只 2500 轮，摇一圈收回的长度为什么不同？","同一张 SUSTAIN 厂商表里，2500 和 2500HG 的杯口直径都写着 47 mm。沿着表格向右，找出两行不同的数字。",[wheelSheet,spoolGuide,careGuide],[
      {name:"读单圈收线",title:"用一整圈摇柄作同一个单位",body:"图中绿色线段的长度按两行标称收线量做比例。实际比较可以在空旷处放出一段无钩线，标记后各慢摇一圈实测。",views:[
        view("2500","速比 5.3，标称每圈收线 78 cm。","纺车轮收线靠转子绕线杯转动。速比告诉你摇柄一圈带动转子几圈，实际收线长度还取决于卷线层此时的直径。",retrieve(78,"5.3")),
        view("2500HG","速比 6.0，标称每圈收线 89 cm。","相同摇柄节奏下，这个型号通常收得更快。若想保持原来的饵速，可先降低摇柄节奏，在近岸观察饵的实际运动。",retrieve(89,"6"))],
       question:"换轮后摇柄速度没变，就能照搬原来的缓收节奏吗？",answers:[wrong("可以，两只同属 2500 型且杯口直径都是 47 mm","2500 是规格系列标识，表里的收线量已有差异。"),correct("先比单圈收线，再近岸试收","把手的节奏和饵在水中的运动联系起来，才便于复现。")]},
      {name:"装轮和上线",title:"杯口附近的松圈从哪里来？",body:"先固定轮脚，检查轮座。按该轮说明书固定线头、穿过导线轮并保持适当张力。对照图中的线层，找出哪一状态适合停下来检查。",views:[
        view("卷入底线","靠杯芯的一层是底线，外层才是出钓用的主线。","底线可以占据多余容积。看线量要同时读线材和规格：此 2500 的尼龙 2.5 号栏记 150 m，PE 1.5 号栏记 220 m。",spool(14,true)),
        view("线圈越过杯沿","外层鱼线高出杯口，松开张力后可能成圈脱出。","装线太满、卷得过松、积累的线扭都可能造成乱线。停止抛投，先退掉松圈检查排线，依该型号说明确定留量。",spool(17))],
       question:"回家发现线杯有沙粒、轮体带盐，应怎样开始保养？",answers:[correct("按说明低压淡水外洗并晾干检查","避免把泥沙冲进机构，持续异响或转动不畅需检修。"),wrong("把渔轮浸入温水并摇动摇柄，借水流把内部盐沙冲干净","浸泡和带沙转动可能让污物进入机构。")]}
    ]),
    lesson("line-memory-path",5,"卷曲、线扭与磨损","放出的线卷成圈，该剪掉哪一段？","拆下末端钩饵，在干净桌面放开一段线。从整段的形状看到局部表面，区分需要重排和需要更换的情况。",[lineGuide,spoolGuide],[
      {name:"比较放松后的形状",title:"一圈圈的弧和互相缠绕的小圈怎样分？",body:"观察两段松开的线。沿线找到一个弯，再顺着它往下看，看整段是否重复同样的弧度。",views:[
        view("卷曲记忆","整段保留接近原线杯直径的弯曲。","单丝长期绕杯可能保留弧度。先拉出无钩的一段比较弧形、弹性和外观，再检查是否同时存在折痕或损伤。",coils("memory")),
        view("线扭堆积","松线时有局部拧起的小圈，线段会互相缠绕。","末端反复旋转可把扭转传回线上。先检查拟饵装得直不直、导线轮是否顺畅；用转环时仍应处理产生扭转的原因。",coils("twist"))],
       question:"刚解开杯口乱线又出现松圈，下一步怎样查？",answers:[correct("从线杯到末端分段查排线与旋转","能找出扭转和松圈出现的部位，再决定重排、处理末端或换线。"),wrong("在线结与拟饵之间加装两枚转环，彻底阻断线扭传递","随意增加连接件无法修复已有松圈，还会改变装配。")]},
      {name:"标出损伤段",title:"同样是弯曲，哪段该剪去重接？",body:"卸下钩饵再检查触过石头和障碍的线段。找出割痕、起毛或明显变细的位置，连同周边一起检查。",views:[
        view("局部磨损","一处线表面明显破损，旁边线段仍平整。","磨损把受力集中到剩余纤维或更细的截面。把新结绑在伤点前几毫米可能仍留下受损线，应退回到确认完好的位置。",coils("abrasion")),
        view("复查长段","缓慢放出更多线，顺着线检查，区分表面损伤和宽缓弧形。","若磨损反复发生在同一段，继续查导环内圈、杯口及所经障碍。更换前导以后仍需找出磨损来源。",coils("straight"))],
       question:"多次出钓都在线经过同一导环处起毛，先做哪件事？",answers:[wrong("把整卷线换成更耐磨的粗碳线，抵消导环处的摩擦","粗线也会在破损的环口继续磨损。"),correct("查该导环内圈与对应线段，有伤停用","把受损线段更换后再复查整条走线路径。")]}
    ])
  );
})();
