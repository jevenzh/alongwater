// All drawings are original schematics. Published model values are transcribed from the linked specifications.
(() => {
  const ink = "#163e42", teal = "#087b70", copper = "#a34e24";
  const source = (label, url) => ({label, url});
  const rodScience = source("SHIMANO · 硬度与调性的定义", "https://fish.shimano.com/en-GB/content/c/rod-action-and-power-explained.html");
  const rodTable = source("SHIMANO 日本 · LUREMATIC BASS 型号和规格表", "https://fish.shimano.com/ja-JP/product/rod/bass/shimano/a075f000043p8k6qak.html");
  const castGuide = source("DAIWA Tech Tips · 食指控线与开架抛投", "https://daiwa.us/blogs/news/how-to-cast-a-spin-rod-correctly");
  const dragGuide = source("Okuma FAQ · 纺车轮泄力调整", "https://okumafishingusa.com/pages/faq");
  const partsGuide = source("Okuma · 线杯、转子、拨线架与泄力钮", "https://okumafishingusa.com/blogs/news/anatomy-of-a-spinning-reel-tune-up-tuesdays");
  const casterSetup = source("DAIWA Tech Tips · 水滴轮控杯与抛投刹车", "https://daiwa.us/blogs/news/how-to-setup-a-baitcaster-daiwa-tech-tips");
  const brakeGuide = source("SHIMANO · 水滴轮的离合和抛投刹车", "https://fish.shimano.com/en-US/product/reels/baitcast/lowprofile/a075f00003ihbm1qai.html");
  const answer = (label, feedback, correct=false) => ({label, feedback, correct});
  const view = (name, theory, art, caption) => ({name, theory, art, caption});

  function stroke(d, color=ink, width=3, fill="none") {
    return `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  function label(x,y,text,color=ink,size=19){
    return `<text x="${x}" y="${y}" fill="${color}" font-family="system-ui,sans-serif" font-weight="650" font-size="${size}" text-anchor="middle">${text}</text>`;
  }
  function board(title, drawing){
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 230" role="img" aria-label="${title}" style="width:100%;height:auto;max-height:320px;display:block"><rect width="440" height="230" rx="14" fill="#faf4de"/>${label(220,34,title)}${drawing}</svg>`;
  }
  function flex(mode){
    const curves={
      light:["相同拉力 · 较易压弯","M78 95Q230 80 308 119Q347 142 355 178","弯得较多"],
      heavy:["相同拉力 · 较难压弯","M78 95Q231 89 319 101Q349 110 371 126","弯得较少"],
      fast:["相近竿尖位移 · 快调","M78 95Q220 91 285 98Q325 102 348 160","弯曲集中在前段"],
      moderate:["相近竿尖位移 · 中调","M78 95Q220 90 280 119Q322 138 348 160","弯曲延伸到中段"]
    };
    const [heading,curve,note]=curves[mode];
    return board(heading,stroke("M78 95H377","#afbfb3",2)+stroke(curve,teal,5)+stroke("M25 96L78 95",ink,16)+stroke("M25 96L78 95","#bd8f64",10)+label(238,207,note,teal));
  }
  function modelCard(model,weight,task){
    const values={
      S60L:["纺车竿","3–10 g"], S66ML:["纺车竿","4–12 g"], B66ML:["枪柄竿","5–15 g"]
    };
    const [kind,range]=values[model];
    return board("LUREMATIC  "+model,
      '<rect x="20" y="54" width="194" height="85" rx="12" fill="#d5e8d9"/><rect x="225" y="54" width="195" height="85" rx="12" fill="#f8dca4"/>'+
      label(117,88,"轮型搭配")+label(117,120,kind,teal,23)+label(322,88,"厂家饵重")+label(322,120,range,copper,24)+
      label(220,174,weight)+label(220,205,task,teal,17));
  }
  function spinning(mode){
    const open=mode==="open";
    const body=stroke("M45 62H382",ink,7)+stroke("M130 65L154 103L185 111",ink,9)+
      stroke("M151 95Q182 80 212 101L215 129Q178 153 153 128Z",ink,3,"#e2ab70")+
      stroke("M166 130L148 150L127 146",ink,6)+
      '<rect x="211" y="89" width="49" height="39" rx="5" fill="#90bdac" stroke="#163e42" stroke-width="3"/>'+
      stroke("M218 94v27m9-27v27m9-27v27m9-27v27",teal,3)+
      stroke("M262 92v31",ink,6)+stroke("M267 99v17",copper,7);
    const wire=open?stroke("M201 127Q141 164 161 97Q176 76 212 95",ink,3):
      stroke("M201 127Q231 168 275 127Q293 99 255 88",ink,3);
    const thread=open?stroke("M250 115Q280 96 269 111Q268 120 282 107L395 76",teal,3):
      stroke("M246 113L255 88L395 76",teal,3);
    const phrases={
      open:["拨线架打开","放开食指后，线圈越过杯口"],
      close:["拨线架合上","线经过导线轮，摇把收线"],
      drag:["鱼拉线时","合着拨线架，泄力允许受力出线"]
    };
    const [heading,note]=phrases[mode];
    const dragArrow=mode==="drag"?stroke("M311 150L269 120m3 8-3-8 9 1",copper,3)+label(320,174,"前端泄力钮",copper,18):"";
    return board(heading,body+wire+thread+dragArrow+label(220,205,note,teal,17));
  }
  function caster(mode){
    const spinningSpool=mode==="leaving";
    const title=spinningSpool?"出手时：线杯随线转":"落点前：拇指控制余转";
    return board(title,stroke("M35 166H397",ink,8)+
      stroke("M98 156Q84 93 134 81Q186 64 233 93L260 147Q219 170 106 159Z",ink,3,"#e1b57e")+
      '<ellipse cx="173" cy="123" rx="48" ry="32" fill="#bddbcb" stroke="#163e42" stroke-width="4"/>'+
      stroke("M148 109Q172 91 193 112m-9-1 9 1-1-8",teal,4)+
      stroke(spinningSpool?"M185 99Q250 89 367 74":"M185 99q24-22 36 1t23-7 22 1 33-9l68-11",teal,3)+
      (spinningSpool?"":stroke("M174 42q-17 3-14 25l3 22q11 12 20-1l2-29q1-14-11-17Z",ink,2,"#f4c8a2"))+
      label(220,205,spinningSpool?"线杯与抛出的线同步放行":"饵减速，主动控杯可减少松圈",teal,17));
  }

  const lessons=[
    {
      id:"rod-power-action", volume:3, name:"硬度和调性",title:"同样写着快调，两支竿都会一样硬吗？",
      lead:"借来的两支竿，一支写 M / Fast，一支写 ML / Fast。先看测试架上的受力曲线，再读标签。图形只用于拆开两个概念，真实竿请查型号规格。",
      cards:[],sources:[rodScience],
      steps:[
        {name:"看受力大小",title:"给两支相近长度的竿同样的拉力",
          body:"Power 常译为硬度或力量等级，描述把竿压弯需要多大的力。在这组教学对照里，两支竿长度和施力位置相同。灰线是起始方向，绿线是受力后的弯曲。",
          views:[view("较易弯","拉力使竿身弯曲并储存弹性能量，撤去拉力后它会回直。比较两支竿时把握持位置、方向和负荷保持一致，才看得出哪支更容易被带弯。",()=>flex("light"),"用较小力量就容易弯曲的竿，在这次相同拉力下弯得多。"),view("较难弯","同一负荷下竿尖走的距离较短，说明在这个测试条件下竿身抵抗弯曲的能力较强。挑练习塞仍要读型号的饵重范围，单凭手感很难换算出克数。",()=>flex("heavy"),"换另一支竿，相同拉力下竿尖位移较小。")],
          question:"只给你一张竿弯了的照片，没有施力大小，你能直接判定它很软吗？",
          answers:[answer("可以，只要看竿尖偏离原轴线的弯曲幅度就能直接判断","拉得更用力也会让竿更弯。先确认比较时的力量和位置。"),answer("不能，先核对施力条件再比较弯曲","对。受力、长度和支点都会影响眼前的弯曲。可以先查厂家给这支竿的 Power。",true)]},
        {name:"找弯曲位置",title:"竿尖都落到同一位置，哪一段在弯？",
          body:"Action 指受力时竿身弯曲集中在哪里。快调 Fast 的弯曲较集中在竿尖附近；中调 Moderate 的弯曲会向竿身中段延伸。图中两条曲线让竿尖到达相近位置，以便比较弯曲分布。",
          views:[view("快调","沿整根竿看，弯曲主要集中在靠竿尖的一段。这个术语描述受力后弯在什么位置；还要另外看需要多大力量才能把它弯到这里。",()=>flex("fast"),"沿着握把往前看，大部分明显的转弯出现在前段。"),view("中调","弯曲向握把方向延伸，参与变形的竿段更长。对照时若一支轻轻带弯、另一支压得很深，即使同一支竿也会显出不同曲线。",()=>flex("moderate"),"竿身更早开始弯曲，顺着竿身中段也能看到轮廓变化。")],
          question:"另一支竿只写 Fast。朋友说今天没口一定是它太硬。你能确定什么？",
          answers:[answer("可先确认是快调，硬度与饵重另查","对。Fast 提供调性线索。判断装备匹配还要看具体参数；没有咬口也需要检查搜索路线和水层。",true),answer("快调代表重型硬竿，应换软调竿并立刻更换目标拟饵","弯得靠前的竿也可以有轻力量等级。同一标签无法回答鱼有没有经过。")]}
      ]
    },
    {
      id:"rod-match-load", volume:3,name:"读参数配竿",title:"手里有纺车轮和 11 克练习塞，配哪支竿？",
      lead:"把要抛出的整套重量、手中的轮型写在纸上，再对照厂家表。下列数据出自日本版 SHIMANO LUREMATIC BASS，仅代表列出的型号。",
      cards:[],sources:[rodTable],
      steps:[
        {name:"核对两栏",title:"先筛轮型，再筛完整抛出重量",
          body:"该系列 S 开头是纺车竿，B 开头配横向线杯的抛投轮。用练习塞时可以直接核对整颗标重。换成软饵、铅、钩，则先合计实际抛出去的各件重量。",
          views:[view("S60L","找适用饵重一栏，把打算扔出去的全部重量和上下限分别比较。轮能装上只解决了安装问题；11 g 超出这支竿的标注，应换较轻的练习塞或合适的竿。",()=>modelCard("S60L","手上是 11 g 练习塞","纺车轮已选定"),"S60L 可以装纺车轮；11 g 已超过这一型号的 10 g 上限。"),view("S66ML","同一枚 11 g 练习塞换到另一支竿，判断就要重做。先匹配轮型，再用该型号自己的饵重范围核对，两个条件在这次组合中都满足。",()=>modelCard("S66ML","手上是 11 g 练习塞","纺车轮已选定"),"S66ML 是纺车竿，11 g 落在 4–12 g 内。")],
          question:"你希望先保留纺车轮和这枚练习塞，哪支符合两个条件？",
          answers:[answer("S60L，因为它也是纺车竿","再检查饵重栏。单凭轮型还不能确定 11 g 是否处在范围内。"),answer("S66ML，轮型和饵重都符合", "对。两栏都过关。这个结论只说明这套搭配符合所查条件。",true)]},
        {name:"换一套核对",title:"同样带 ML，能直接换竿吗？",
          body:"同行带来 9 g 的软饵和 4 g 的铅头钩，想把它装在刚才的纺车装备上。他还找到一支 B66ML。先算出总重，再分别检查现有轮型与两支竿。",
          views:[view("原来的纺车竿","抛投加速的是整套末端。单独的 9 g 软饵符合标注，装上 4 g 铅头后，竿承担的却是两件加在一起的重量。",()=>modelCard("S66ML","9 g ＋ 4 g ＝ 13 g","现有轮为纺车轮"),"13 g 超过 S66ML 的 12 g 上限。"),view("朋友的 B66ML","饵重合适还留下一个问题：手里的轮采用哪种出线方式？这支竿按横向线杯抛投轮布置轮座与导环，借竿前要一并核对轮型。",()=>modelCard("B66ML","9 g ＋ 4 g ＝ 13 g","现有轮为纺车轮"),"13 g 落在 B66ML 的 5–15 g 范围里，但这是一支给横向线杯抛投轮配套的竿。")],
          question:"仍用现有纺车轮，哪一种修改可以明确满足已知条件？",
          answers:[answer("把末端调整至 11 g，使用 S66ML","对。先选合适重量能解决这次匹配问题。刚才没钓到鱼的原因，还要回看位置、操作与鱼的反应。",true),answer("只把竿换成 B66ML，理由是总重在范围内","重量合适，但没有满足手头的轮型条件。不要漏核第二栏。")]}
      ]
    },
    {
      id:"reel-spin-cycle",volume:4,name:"纺车轮怎样收放线",title:"摇柄先放着，线为什么也能出去？",
      lead:"先在桌上用没有鱼钩的练习线观察。找线杯前缘、弯曲的金属拨线架和架上的导线轮，再看手指、架子和线各动一次。",
      cards:[],sources:[castGuide,partsGuide],
      steps:[
        {name:"准备出线",title:"先用食指控线，再打开拨线架",
          body:"纺车轮抛出时，拟饵牵着鱼线一圈圈越过线杯前缘。用持竿手的食指勾住线，再用另一手拨开线架，线仍由食指控制。图中可对比开、合两个位置。",
          views:[view("拨线架合上","摇柄驱动绕着线杯转动的机构，鱼线经过导线轮一圈圈铺回线杯。若线没进入导线轮，手柄虽然能转，收线仍可能失常。",()=>spinning("close"),"金属线架把线导向导线轮，收线时绕回线杯。"),view("拨线架打开","饵向外飞时牵引鱼线越过固定线杯的前缘。开架前先用食指保住线，才能由你决定释放时机。",()=>spinning("open"),"开放的线架让线可以越过杯口；食指松开才让受牵引的线出去。")],
          question:"一打开拨线架，练习塞就自己掉下去，先回看哪个动作？",
          answers:[answer("是不是先用食指控制住线","对。打开线架前先控线，可以掌握何时让线出去。这个现象本身无法说明渔轮损坏。",true),answer("先换一只颜色更鲜艳的练习塞","颜色解释不了开架后鱼线的释放。留意控线的食指。")]},
        {name:"手动合架",title:"练习塞落下后，为什么要重新接起鱼线？",
          body:"到达落点后，手动合上拨线架，确认鱼线在导线轮的位置，再摇柄。线架随转子绕线杯转，鱼线一圈圈回到杯上。",
          views:[view("仍在放线状态","这条出线路径绕开导线轮，适合让饵带线离开杯口。准备回收时先确认线架的位置，以免只顾摇柄、线仍松在杯口。",()=>spinning("open"),"看看打开的架和离开杯口的线。"),view("切换到收线","合架后先确认鱼线已进入导线轮，再收去多余松线；有轻微张力的线更容易顺着既定路径排回线杯。",()=>spinning("close"),"在实物上找到靠近导线轮的线段，观察它怎样随摇柄回到线杯。")],
          question:"换到另一只纺车轮，落点后摇了几下还没牵动饵。第一项可见的检查是什么？",
          answers:[answer("可能已有鱼咬饵或断线，先扬竿试探再加快摇柄","还没有看到鱼、断线或空钩。眼前先能检查轮、线和是否有松线。"),answer("先查拨线架、导线轮与杯口松线","对。这些都能在轮旁直接核实，再判断饵端发生了什么。",true)]}
      ]
    },
    {
      id:"reel-drag-brake",volume:4,name:"泄力、刹车与控杯",title:"都叫“放线”，什么时候要管线杯？",
      lead:"同伴遇到两个问题：纺车轮合上架，受拉仍会出线；水滴轮抛投时，饵已经落下，杯里却冒出松圈。先辨认发生在哪一个时刻。",
      cards:[],sources:[partsGuide,dragGuide,casterSetup,brakeGuide],
      steps:[
        {name:"辨认泄力",title:"合着拨线架，有拉力就一定要把线锁死吗？",
          body:"泄力系统让线在拉力达到设定阻力时受控放出，缓冲突然增加的受力。这里看的是前泄力纺车轮。用无钩线和合适测试工具缓慢施力，观察出线是否平顺；具体设置结合实际钓线、连接结及轮的说明。",
          views:[view("看收线状态","摇柄转、绕线机构跟着转，鱼线逐圈回到线杯。这时可从放在岸边的空轮上观察动作，和下一图中由拉线引起的转动区分开。",()=>spinning("close"),"拨线架合拢，线正经过导线轮。"),view("看受拉状态","泄力机构提供可调的摩擦阻力。当外拉力超过当前阻力，线杯能受控地放线，缓和突然增大的受力。实物练习可用无钩线端平稳试拉。",()=>spinning("drag"),"线受到足够拉力时，线杯可在泄力阻力下转动放线。图示指出前端调节钮的位置。")],
          question:"换一个钓位后，同伴一拉就出线，说轮肯定坏了。哪项观察还欠缺？",
          answers:[answer("先在同样拉力下核对泄力设置与顺滑度","对。先在无钩状态下确认设置和实际表现。是否顺畅出线与现场有没有鱼属于不同问题。",true),answer("拆开轮体检查内部齿轮和轴承是不是已经打滑磨损","先从外部可调的泄力钮和出线阻力查起，避免把正常泄力设置误判为机械故障。")]},
        {name:"水滴轮出线",title:"换成水滴轮，同一套开架动作还用得上吗？",
          body:"水滴轮的线杯横放在竿上方，抛投前用拇指控杯，按离合使杯能转动。饵牵动线，杯随之旋转。抛投刹车控制旋转速度，落点时拇指帮助止住余转；操作随型号查说明。",
          views:[view("饵向外飞","横向线杯随鱼线一起转动，饵飞得越快通常需要越快供线。刹车和拇指共同帮助控制线杯转速。",()=>caster("leaving"),"出手时控制线杯释放，观察饵飞行与出线能否同步。"),view("饵已减速","饵速度下降后用线需求变小，线杯因惯性仍可能继续转。多供出的线会松在杯上；落点前观察饵的减速并逐渐控杯。",()=>caster("landing"),"若杯转得比放线需求更快，杯上会积松圈，俗称“炸线”。")],
          question:"另一枚练习塞在逆风中减速，落点前杯上出现松圈。先复核哪一组变量？",
          answers:[answer("先把中鱼泄力锁紧，再加大抛投挥竿力度压过逆风","发生在离合释放的抛投阶段，应先看抛投刹车与拇指控杯。"),answer("在安全空地逐次微调抛投刹车与控杯","对。可先按型号说明从易控的设置起步，每次只改一个因素。松圈是线杯与出线需求失配的线索，鱼情还要另行观察。",true)]}
      ]
    }
  ];
  (globalThis.academyLessons ||= []).push(...lessons);
})();
