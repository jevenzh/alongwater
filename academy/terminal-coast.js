// Original schematics. Fin silhouettes emphasize shape and separation, not individual spine counts.
(() => {
  const src=(label,url)=>({label,url});
  const rigs=src("Bassmaster · 德州钓组的铅、珠与止挡","https://www.bassmaster.com/bass-basics/news/the-texas-rig-part-4-variable-changes/");
  const hooks=src("OWNER · 5635 型三本钩安装方向（查找 5635）","https://www.ownerhooks.com/about.pdf");
  const rings=src("OWNER · 实心环表面及用途","https://english.owner.co.jp/search/1078/");
  const snap=src("OWNER · 快拆别针外形","https://english.owner.co.jp/search/1050/");
  const tuning=src("Bassmaster · 换尾钩与环后的沉降姿态","https://www.bassmaster.com/how-to/news/deeper-into-lure-tinkering/");
  const tangles=src("Bassmaster · 换钩后检查浮沉及互搭","https://www.bassmaster.com/how-to/news/aaron-martens-talks-hooks/");
  const bream=src("台湾鱼类资料库 · 黑棘鲷的形态、食物与栖所","https://fishdb.sinica.edu.tw/mobi/species.php?science=Acanthopagrus+schlegelii");
  const mullet=src("台湾鱼类资料库 · 鲻的形态、食物与河口栖境","https://fishdb.sinica.edu.tw/chi/species.php?id=381182");
  const ink="#173f45",accent="#b85a31",teal="#157a76",silver="#b7cdc8";
  const p=(d,c=ink,w=3,f="none")=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const oval=(x,y,rx,ry,c,fill="none",w=4)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="${c}" fill="${fill}" stroke-width="${w}"/>`;
  const label=(x,y,s,n=19)=>`<text x="${x}" y="${y}" font-size="${n}" font-family="sans-serif" font-weight="650" text-anchor="middle" fill="${ink}">${s}</text>`;
  const panel=(title,d)=>`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}" viewBox="0 0 420 188" style="width:100%;height:auto;display:block;max-height:300px"><rect width="420" height="188" rx="12" fill="#fff5df"/>${label(210,29,title,22)}${d}</svg>`;
  const v=(name,caption,theory,art)=>({name,caption,theory,art});
  const a=(label,feedback,correct=false)=>({label,feedback,correct});
  const step=(name,title,body,views,question,answers)=>({name,title,body,views,question,answers});
  const lesson=(id,volume,name,title,lead,sources,steps)=>({id,volume,name,title,lead,sources,steps,cards:[]});

  function ring(kind){
    const shapes={
      split:p("M232 75C204 44 157 67 157 101S198 149 231 128 268 69 225 60 153 96 177 119s55 11 65-15",ink,6)+dot(232,75,5,accent)+dot(242,104,5,accent),
      solid:oval(208,101,51,40,ink,"none",7)+p("M48 88q90-9 110 7l4 8q-15 8-10-8",teal,4),
      snap:p("M160 76q-10-27 18-25l64 22q28 15 7 36l-53 29q-35 14-37-12 0-9 15-19l32-23 5 5",ink,5)+dot(211,89,5,accent)
    };
    const words={split:["开口环","双层钢丝有端口"],solid:["实心环","闭环作为系线点"],snap:["别针","活动扣口用于拆装"]};
    return panel(words[kind][0],shapes[kind]+label(210,167,words[kind][1]));
  }
  function plug(x,y,tilt=0){
    return `<g transform="translate(${x} ${y}) rotate(${tilt})">${p("M-74 0q26-28 76-15l66 12q-41 23-104 18-29-1-38-15Z",ink,2,"#dbae74")}${dot(-50,-5,3,ink)}${p("M-41 9l-21 13-9-3 13-14",ink,2,"#bed5cd")}</g>`;
  }
  function orientation(long) {
    const len=long?33:19;
    const hook=(x,sign)=>`<g transform="translate(${x} 96) scale(${sign} 1)">${oval(0,0,5,7,ink,"none",2)}${p(`M0 7v8q-2 37 -${len} 13l3-8m${len-3} -5q3 26 15 13l-2-7`,ink,3)}</g>`;
    return panel(long?"相邻钩的摆动范围":"识别前后安装方向",plug(207,80)+hook(190,1)+hook(255,-1)+
      (long?p("M182 137q33-48 66-3",accent,2)+label(205,170,"摆到最近处，看是否互搭"):label(210,166,"此示例：腹钩单尖向头，尾钩单尖向尾",16)));
  }
  function buoyancy(down){
    const y=down?126:93;
    return panel(down?"换配件 · 同一起点复测":"原厂状态 · 停顿参照",'<rect x="11" y="48" width="398" height="126" rx="8" fill="#c4e1d8"/>'+
      '<path d="M19 91H400" stroke="#6c9996" stroke-dasharray="5 5"/>'+plug(228,y,down?11:0)+
      (down?p("M340 93v33l-6-9m6 9 6-9",accent,3):p("M340 91h28",teal,4)));
  }
  function weight(mode){
    const x=mode==="free"?127:246;
    return panel(mode==="free"?"活动铅 · 可产生间距":mode==="peg"?"止挡靠近 · 限制移动":"挡珠 · 位于铅与连接点之间",
      p("M29 92H282",teal,3)+p(`M${x-21} 92q14-25 38-12v24q-24 12-38-12Z`,ink,2,"#99ada8")+
      (mode==="peg"?oval(x-26,92,7,6,accent,accent,2):"")+(mode==="bead"?dot(x+29,92,8,"#cf8056"):"")+
      p("M282 93q-7 8 0 14l10 14q15 19 31-1l-1-11",ink,3)+p("M280 91q25-5 48 1t35 1",accent,8)+
      label(208,157,mode==="free"?"比较铅与饵之间的距离":mode==="peg"?"止挡在铅前，铅靠近饵头":"珠子与滑铅是不同部件",17));
  }
  function fishShape(name,focus=false){
    const isBream=name==="bream";
    const body=isBream?"M67 107Q102 67 163 64Q207 54 280 93l25 5 34-22-10 27 12 27-39-14-29 3q-65 45-131 27-48-12-75-39Z":
      "M52 103q16-20 62-25 64-10 165 13l26 5 36-22-9 28 11 25-36-15-28 2q-103 23-174 13-39-6-53-24Z";
    const fins=isBream?
      p("M124 73l13-26 7 15 10-23 8 18 11-21 7 20 11-16 6 20q29-11 64 23l-8 9Z",ink,2,"#788e85"):
      p("M141 79l14-30 12 15 8 14Zm64 0 17-22q14 4 22 26Z",ink,2,"#778d84");
    const flank=isBream?
      p("M145 102l-20 25q20-4 36-20",ink,2,"#d0b174"):
      [0,1,2].map(i=>p(`M111 ${91+i*7}q81-9 167 3`,"#80948e",2)).join("");
    return fins+p(body,ink,3,silver)+flank+dot(isBream?93:80,95,5,ink)+p(isBream?"M77 109l13-2m18-15q-4 17 6 26":"M53 107l17 1m27-19q-6 13 4 22",ink,2)+
       (focus?isBream?p("M133 49q44-28 104 5",accent,3):p("M154 46h21m39 7h29",accent,4):"");
  }
  function animal(kind,focus){
    return panel(kind==="bream"?"黑棘鲷 · Acanthopagrus schlegelii":"鲻 · Mugil cephalus",(focus?'<svg x="14" y="38" width="392" height="110" viewBox="101 29 171 62">'+fishShape(kind,true)+'</svg>':fishShape(kind,false))+label(208,174,kind==="bream"?"高而侧扁 · 背缘隆起 · 单一背鳍":"延长纺锤形 · 小口 · 两个分离背鳍",16));
  }
  function estuary(kind){
    const reef=kind==="reef", water='<rect x="8" y="48" width="404" height="126" rx="9" fill="#bdded4"/>';
    const bottom=p("M11 152q78-16 161-6t159-1l79 1v23H11Z","#a49375",2,"#d5c49a");
    const structure=reef?
      p("M56 147l21-37 35 3 17 34m-8-2 28-28 25 28",ink,3,"#98a39a"):
      [60,90,120,148,243].map((x,i)=>dot(x,146+i%3,3,"#7d906a")).join("");
    return panel(reef?"岸下剖面 · 礁沙交界":"岸下剖面 · 泥沙浅滩",water+bottom+structure+
      (reef?p("M333 111q-91 4-157 22",accent,3)+label(301,81,"观察近底通道",17):
        p("M81 116q74-14 143 0",teal,3)+label(254,81,"观察群游与觅食位置",17)));
  }
  function retrieve(wobbles) {
    let track = '';
    for(let i=0;i<3;i++){
      const y=wobbles?[101,98,109][i]:100;
      track+= '<g transform="translate('+ (64+i*132)+' '+y+') scale(.53)">'+plug(0,0,wobbles?[0,16,-18][i]:0)+'</g>';
    }
    return panel(wobbles?"轻拉复测 · 姿态失稳":"轻拉参照 · 正常游姿",
      '<rect x="8" y="47" width="404" height="123" rx="8" fill="#c4e1d8"/>'+
      '<path d="M18 100H400" stroke="#55827e" stroke-dasharray="5 5"/>'+track+
      label(210,154,wobbles?"同样拉速，留意侧翻与偏游":"先记下原配件时的游姿",17));
  }
  const shapeView=(kind,feature)=>v((kind==="bream"?"黑棘鲷":"鲻")+(feature?"背鳍":"体形"),
    kind==="bream"?(feature?"橙线沿同一背鳍标出前后两段。":"黑棘鲷的背部隆起，身躯高而侧扁。"):
      (feature?"两处橙线分别标出第一和第二背鳍。":"鲻的头较宽，侧面看体形细长。"),
    kind==="bream"?(feature?"前段由硬棘支撑，后段由软条支撑，两段间缺刻不明显。逆光时硬棘倒伏会改变轮廓，最好再看清一次。":"银灰色在水中容易随反光改变。先看头、背和腹部连起来有多高，再用背鳍和嘴的位置交叉判断。"):
      (feature?"两个背鳍的基部中间隔着一段裸露背缘。鲻科许多鱼都有这对背鳍，确认到种还要核对头部、眼睑等细节。":"鱼体横截面前部近圆，背缘较平，嘴小而靠近吻端下方。用几个形状一起判断，比单看鱼身的银色更可靠。"),
    ()=>animal(kind,feature));
  const reefView=v("礁沙交界","礁块旁接着沙底，弧线标出能从侧边观察的近底区域。","硬底的缝隙和旁边的沙地可容纳不同底栖动物。把交界当成可以验证的觅食地点，还要看水流和鱼是否在那里停留。",()=>estuary("reef"));
  const flatView=v("泥沙浅滩","浅滩横向展开，散点代表可调查的底质。","河口混入的细颗粒会沉积在流速较低处。观察鱼嘴是在接触底面，还是始终朝向另一群鱼，可给同一片水纹两种不同解释。",()=>estuary("sand"));
  const freeView=v("铅可滑动","线穿过子弹铅的小孔，铅和饵之间留有空间。","松线时两者受阻不同，较重的铅可以先到底，软饵稍后下落。绷紧线或贴底平拖时，间距可能又合上。",()=>weight("free"));
  const pegView=v("止挡靠拢","小止挡在铅的竿端一侧，铅的宽口贴近饵头。","把止挡推近，铅和软饵更容易一起穿过草缝。移动范围变小，失去了部分分开飘落的效果；若止挡打滑还会重新拉开。",()=>weight("peg"));
  const beadView=v("铅后加珠","圆珠位于滑铅和钩眼之间，橙色细长部分是软饵。","可让珠承接铅的碰撞；硬珠与铅相碰还可能发声。它也增加长度和材料接触面，先摸清孔口是否有毛刺。",()=>weight("bead"));
  const baseline=v("原配件","停收后，虚线记录饵在这一刻的起始深度。","接近悬停的饵，重力和浮力本来就很接近。先在同一水体用同一段线记录停顿姿态，才知道换件使它改变了多少。",()=>buoyancy(false));
  const retest=v("换后再测","同一停顿时长后，这枚示例饵的尾部低于参照线。","尾端增加重量既会增加总重，也会使重心后移。轻微尾沉、整体下沉和基本悬停是几个可能结果，应让实测决定。",()=>buoyancy(true));

  (globalThis.academyLessons ||= []).push(
    lesson("knot-terminal-hardware",7,"环、扣与换钩方向","拿起两枚金属环，哪一枚能把钩装进饵眼？",
      "硬饵腹部有个固定小眼。先辨认可以打开的部件，再让新钩回到正确位置。",[hooks,rings,snap],[
      step("分辨开口","沿着钢丝走一圈，寻找入口","把钩尖套好护套，把开口环、实心环和别针摊开。摸不准开口时用眼睛找端头，不用指甲撬。",[
        v("开口环","橙点是绕成双层的钢丝两端。","用开口环钳分开一小段，把饵眼或钩眼绕过双层钢丝。装好后两层应弹回贴合，长期张口的环应换掉。",()=>ring("split")),
        v("实心环","从侧边系入的线结落在一整圈圆滑金属上。","闭合的环可让线结有连续的受力面。两个固定闭眼不能直接互套，如需拆装可在它们之间另加适配的可开连接件。",()=>ring("solid")),
        v("别针","图中的橙点标出活动扣端。","别针靠扣端卡回锁位。能否用在饵头要看尺寸、空间和饵的动作；扣端未入位，受力时可能张开。",()=>ring("snap"))
      ],"要把固定钩眼接到固定饵眼，盒中只有圆实心环和合适的开口环，选哪件？",[
        a("用尖嘴钳把圆实心环撬开一小口，挂入后再夹回原形","掰闭环会破坏它的结构，仍缺少能可靠复位的接口。"),
        a("用开口环绕入，并查闭合复位","两只闭眼都能沿开口绕进环内。再确认它们未卡在双层端头之间。",true)]),
      step("复原朝向","先认饵头，再认三本钩的单尖方向","把原钩拍下，逐枚更换。以 OWNER 5635 为例，两尖之间张得更开，余下一尖给安装提供方向；其他钩型以各自说明为准。",[
        v("原型方向","饵头在左。侧投影强调腹钩单尖朝前、尾钩单尖朝后。","三本钩的三尖绕钩柄分布，投影会重叠。转动实物找出单独的一尖，再与厂方示例比对，别从侧影误数钩尖。",()=>orientation(false)),
        v("活动空间","弧线标出腹钩和尾钩可能靠近的区域。","环的直径、钩柄长度和两挂点距离共同决定钩能摆到哪里。用钳夹住饵并控制钩尖，轻摆到最靠近处，检查看两钩能否互挂。",()=>orientation(true))
      ],"换了另一型号，按原方向装好后腹钩和尾钩还能互搭，怎么办？",[
        a("换回原配或尺寸合适且不会互搭的组合","朝向和活动间隙都要合适。换好后还要在近处验证游姿。",true),
        a("把连接环拧死，禁止钩摆动","会改变承力和摆动方式，还可能损伤环。")])
    ]),
    lesson("lure-pause-retest",6,"换件后的浮沉复验","换了一枚尾钩，原先能悬停的饵还会停住吗？",
      "借一段看得见饵的浅水。先留下原样记录，再只换一个配件，把静止和游动分开观察。",[tuning,tangles],[
      step("停收对照","用相同的水和线观察停顿","用同一前导和连接件把饵轻拉到同一深度，停收并给一点余线。记下同样时长后的升沉和头尾姿态，然后仅替换目标部件。",[
        baseline,retest
      ],"新钩装好后缓沉，但原样在淡水测，新样在河口测，能归因于尾钩吗？",[
        a("可以，淡水与河口都是水体，换钩变重才是缓沉主因","盐度会改变水的密度，两次测量还差一个条件。"),
        a("先在同一水域重测原样与新样","重测保留钩这一个主要变量，更容易判断修改效果。",true)]),
      step("试游复原","停得住的饵，收回来时也游得正吗？","沿岸短距离轻拉，在脚下观察原样和换件后的摆动。留意钩是否挂线或互搭，逐步试到平常的收线速度。",[
        v("原样路线","同一枚饵的三个时刻，沿线平稳前行。","留一段足以起泳的距离，记住它本来的摆幅和偏向。不同型号本就可能翻闪，原样是更合适的参照。",()=>retrieve(false)),
        v("换件试游","三个姿态提示要检查持续偏游和翻侧。","若换件后只在加速时失稳，先检查挂点活动空间，再恢复原件于同一速度复测。停顿测量无法反映游动时的水阻。",()=>retrieve(true))
      ],"换了粗环和尾钩后，停顿合意却在快收时侧翻，怎样定位？",[
        a("恢复原组合确定基线，再只换环或钩各试一次","一次换一个并保持拉速相同，可以找出哪个变化影响最大。",true),
        a("再换前钩、饵唇、前导同时试","几个因素会一起改变，难以判断应保留哪项修改。")])
    ]),
    lesson("rig-bead-stop",8,"滑铅、挡珠与止挡（挡豆）","草洞外好用的活动铅，为什么进草就散开？",
      "拿一段线、子弹铅、软饵、圆珠和软止挡（常称挡豆或太空豆），在桌上移动它们，然后到浅水验证下落先后。",[rigs],[
      step("活动与限位","你想让铅和饵同时通过哪道缝？","先在无障碍处试滑铅，再把止挡（挡豆）推近铅头，让整组通过同一道草缝。记下有无铅先穿过、饵却停在缝外的情况。",[
        freeView,pegView
      ],"铅已钻过草缝，软饵却常留在另一侧，优先试哪项改变？",[
        a("保留铅饵自由间距，改换更细窄的软饵和亮色涂装","颜色无法解释铅和饵分到两侧的机械问题。"),
        a("推近止挡（挡豆），缩短铅饵距","让铅和饵更像一个整体，再用同一草缝验证改善程度。",true)]),
      step("判断珠子用途","有了圆珠，铅就不会滑动了吗？","把珠穿在线上，再来回移动铅。如果珠孔能在线上滑动，珠本身不会限定铅向竿端滑开的距离。",[
        beadView,pegView
      ],"移到开阔沙底，想保留分开下落又想试碰珠声，怎样组装？",[
        a("保持铅可滑，在铅与钩眼之间试加合适的珠","珠负责接触和声音，能否吸引鱼还需在相同区域对照。",true),
        a("只把软止挡紧贴铅头就一定会有碰珠声","软止挡限制行程，不能代替两个硬件碰撞。")])
    ]),
    lesson("species-black-seabream",12,"河口鱼档案 · 黑棘鲷","石堤边的银灰色高身鱼，会贴在哪里找食？",
      "黑棘鲷也叫黑鲷，学名 Acanthopagrus schlegelii。借区域鱼类资料的形态与栖所记录，区分鱼形线索和可验证的钓点。",[bream],[
      step("辨认轮廓","先看身体有多高，再看背鳍是否连续","黑棘鲷侧面较高，身体扁，胸鳍带黄橙色。若只瞥见一抹银光，先留在“未知鱼”这一级；相似鲷类还需更多可见特征。",[
        shapeView("bream",false),shapeView("bream",true)
      ],"逆光下只看到银灰鱼身和叉尾，怎样记观察笔记？",[
        a("结合石堤生境与银灰叉尾特征，直接登记为黑棘鲷","许多海鱼有叉尾和银色体表，这两项不足以定种。"),
        a("只记轮廓，等侧身与背鳍再判","保留原始观察，下一次才能核对遗漏的特征。",true)]),
      step("由食物找位置","为什么先查礁块旁边的沙底？","黑棘鲷颌侧有臼齿，可处理底栖甲壳、贝类等食物。台湾沿岸记录包含礁沙、港湾和河口泥沙底；幼鱼和亚成鱼也会进入半咸水。",[
        reefView,flatView
      ],"陌生河口没有岩礁，沙底旁有较缓的水道，黑鲷假设还能保留吗？",[
        a("可保留，先观底质与近底活动","河口沙泥底也在记录内。缺少岩礁仅改变候选位置。",true),
        a("可以排除，黑棘鲷主要依附礁石缝隙，纯沙泥底很少停留","该种能用多种沿岸栖境，单一地貌不能排除。")])
    ]),
    lesson("species-flathead-mullet",12,"河口鱼档案 · 鲻","浅滩上整群细长银鱼，真的在追小鱼吗？",
      "鲻也叫乌鱼，学名 Mugil cephalus。地方记录把体形、背鳍和食物分开描述，在现场也分开观察。",[mullet],[
      step("辨认分鳍","一条平顺的背缘上，哪里出现第二个背鳍？","鲻体形延长，头较宽，嘴小，两个背鳍前后分离。侧身经过时同时找两个基部，别把水面反光当成分鳍。",[
        shapeView("mullet",false),shapeView("mullet",true)
      ],"同一群鱼几次翻身，只有一次看见短短一片鳍，能具体判到鲻吗？",[
        a("证据有限，继续看双背鳍和头部","鱼鳍可能贴伏，也有近似种。多种特征相符才提高把握。",true),
        a("能，成群的银色鱼都属于这个种","群游和体色在河口很常见，无法区分近似鱼。")]),
      step("解读取食","翻动泥沙和合围饵鱼，水面都可能起纹","区域资料记载鲻会取食泥沙里的碎屑、藻类和小型生物。看到鱼群时看嘴朝哪里、有没有向同一处逃散的小鱼，再判断是否追猎。",[
        flatView,shapeView("mullet",false)
      ],"一群疑似鲻鱼在浅滩缓慢移动、鱼嘴反复向下，你的表层饵无人追，如何记录？",[
        a("马上认定这片水里没有鱼","目视已记录鱼群；问题是鱼群的行为与你的呈现是否匹配。"),
        a("记录可能在底面取食，另找主动追逐证据","这种行为与在沉积物中觅食相符；仅凭水纹不能判定追猎。",true)]),
    ]),
    lesson("case-estuary-two-feeders",15,"河口专项 · 水面与底缘","同一河口有两群鱼，你要验证哪一种觅食行为？",
      "一个岸段同时有泥滩和碎石交界。把区域鱼类记录当成候选解释，设计一趟能区分它们的观察。",[bream,mullet],[
      step("建立两种解释","远处有水纹，近处有壳屑，两者能说明什么？","泥滩上的细长鱼群让人想到鲻；礁沙交界有底栖食物，使黑棘鲷成为另一候选。水纹、壳屑和鱼种名单都无法单独证明谁正在吃什么。",[
        flatView,reefView
      ],"只看到碎壳，看不到鱼，当场最扎实的结论是什么？",[
        a("岸边碎壳正是黑棘鲷啃食贝类留下的直接觅食痕迹","碎壳可能来自其他动物、水流搬运或更早的事件。"),
        a("有食物线索，值得试近底通道","观察鱼形和行为，或在能看清的路径验证饵所处水层。",true)]),
      step("设计下一趟","换一条河，还能带走哪些观察方法？","在新岸段分别记录鱼体高低、背鳍能否看清、嘴朝向、底质和所在水层。选一个假设，先固定一段路径和观察时长；换区域后单独记一条记录。",[
        shapeView("bream",true),shapeView("mullet",true)
      ],"新岸段只有一群细长鱼缓游，没有追逐；近底路径也没出现鱼讯。下一条笔记怎么写？",[
        a("分记鱼群行为与近底无讯，留未知项","有鱼、鱼种、在吃什么、呈现是否经过它，四个问题需要各自证据。",true),
        a("表层与近底都已验证无口，说明黑棘鲷和鲻都拒绝了此饵","两组观察都没有证明这两种鱼各自看到了饵。")])
    ])
  );
})();
