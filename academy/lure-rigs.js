// Original schematic artwork. Package data and field references are linked per lesson.
(() => {
  const ink = "#214947", teal = "#277775", orange = "#cf8255";
  const stroke = (d, color = ink, width = 3, fill = "none") =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const label = (x, y, value) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="18" font-family="system-ui, sans-serif" fill="${ink}">${value}</text>`;
  const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${ink}" stroke-width="3"/>`;
  const at = (x, y, scale, shapes) => `<g transform="translate(${x} ${y}) scale(${scale})">${shapes}</g>`;
  const view = (name, theory, caption, illustration) => ({
    name, theory, caption, art: () => `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${caption}" viewBox="0 0 400 180"><rect width="400" height="180" rx="12" fill="#fbf3dc"/>${illustration}</svg>`
  });
  const answer = (label, feedback, correct = false) => ({label, feedback, correct});
  const source = (label, url) => ({label, url});

  function worm() {
    return stroke("M0 0q19 -10 45 0t42 2q16 -11 26 -2", orange, 14)
      + stroke("M6 -2l1 5m8 -8 1 6m8 -7 1 7m8 -5 1 7", "#975a3b", 2);
  }
  function hardbait() {
    return stroke("M-48 0q17 -26 63 -12l35 14q-49 13 -84 9Z", ink, 3, "#f3bb66")
      + stroke("M-39 9l-17 15 7 3 21 -16", ink, 2, "#bbdad2") + ring(-32,-4,2)
      + stroke("M-2 12v16q7 11 13 -2m-12 3q-9 4 -11 -5", ink, 2)
      + stroke("M45 4v14q4 7 9 0", ink, 2);
  }
  function spoon() {
    return stroke("M-50 -7Q-17 -30 36 -3Q56 9 35 15Q-10 23 -50 3Z", ink, 3, "#adc0bd")
      + stroke("M-36 -3Q-8 -12 27 5", "#f9f6e3", 4) + ring(-44,-2,2)
      + stroke("M39 11l12 7q12 10 14 -6", ink, 3);
  }
  function spinner() {
    return stroke("M-63 4H48q17 14 20 -4",ink,3)
      + ring(-62,4,4)+stroke("M-36 3l8 -16",ink,3)
      + stroke("M-29 -11Q-17 -38 24 -29Q34 -11 -6 -8Z",ink,3,"#dcb46a")
      + stroke("M-6 4h34","#548c80",10);
  }
  const specimens = [
    view("带舌板米诺","让水相对舌板流动才会产生持续作用力。收线速度、竿尖角度和型号设计共同影响实际泳层；在清浅水域观察比仅凭外形猜深度更可靠。","看头部透明的小舌板。收线牵引时舌板受水，饵体会下潜、摆动；具体深度要看型号和操作。",
      at(195,88,1.7,hardbait()) + label(192,155,"舌板在头部")),
    view("裸软虫","柔软的饵身可以随牵拉变形，装钩的位置和重量会改变重心。先把饵装直再观察，歪斜的装法本身就可能造成旋转。","这条软虫可以弯曲。它还没有钩，能否靠近底部取决于后来装上的钩和配重。",
      at(86,83,2,worm()) + label(200,155,"可弯的饵身")),
    view("勺形亮片","弯曲的金属片摆动时，反光面的方向随之变化，出现一闪一暗。观察摆幅和速度能帮助找到这枚亮片稳定工作的收线节奏。","弧形金属片本身就是饵体。收回时观察金属片怎样左右摆、反光。",
      at(186,88,1.7,spoon())+label(200,155,"弧面就是饵身")),
    view("旋转亮片","叶片和中心轴之间有活动连接，受水后叶片才有空间绕轴转。若叶片贴轴或被杂草卡住，可先清理再在可见水域试收。","一片独立叶片装在金属轴上。用稳定速度牵引时，叶片可以围绕轴转动。",
      at(193,96,1.6,spinner())+label(200,155,"独立叶片与中轴"))
  ];

  function pool(endY, title) {
    return stroke("M8 35Q50 31 94 35T182 35T270 35T390 35",teal,3)
      + stroke("M8 161Q106 145 207 159T390 158","#889882",4)
      + `<path d="M65 87Q135 89 195 ${endY}" stroke="#418e91" stroke-width="3" stroke-dasharray="6 5" fill="none"/>`
      + ring(65,87,5) + at(203,endY,.55,hardbait()) + label(310,89,title);
  }
  function fit(gap, word) {
    const shankY=72+gap;
    const body=stroke("M88 85Q124 77 158 85T236 83Q259 77 283 86",orange,23);
    const hook=ring(70,84,6)+stroke(`M76 84h12l5 11 8 -3L132 ${shankY}H193Q217 ${shankY} 208 ${shankY-14}L179 72l4 9`,ink,4);
    return body+hook+label(200,167,word);
  }
  function scaleView(piece, weight) {
    return at(107,69,.88,worm()) + (piece?at(257,70,.5,ring(0,-13,5)+stroke("M4 0h40q21 20 22 -9",ink,5)+'<circle r="13" fill="#81968e"/>'):"")
      + stroke("M61 96H338L322 133H74Z",ink,3,"#c4dbd0")+label(197,122,weight);
  }
  const sinker='<path d="M-20 0q19 -19 32 -10v20Q0 13 -20 0Z" fill="#829793" stroke="#294842" stroke-width="2"/>';
  function rig(kind) {
    const bed=stroke("M0 128Q77 118 150 130T300 129T400 124","#7e9180",4);
    const bait=at(241,kind==="drop"?65:109,.95, worm()+stroke("M0 0l15 9q20 21 28 3l-1 -11",ink,3));
    if(kind==="drop")return bed+bait+stroke("M142 14L241 65v54",teal,3)+at(241,119,.8,sinker)+label(167,157,"钩在上，铅在末端");
    const carolina=kind==="carolina", x=carolina?107:221;
    const hardware=carolina?ring(133,102,4)+ring(148,103,4)+stroke("M136 102l9 1",ink,4)+'<circle cx="125" cy="100" r="4" fill="#d58b57"/>':"";
    return bed+stroke("M15 43L107 99 241 109",teal,3)+at(x,carolina?99:107,.85,sinker)+hardware+bait
      +label(200,160,carolina?"铅珠 → 转环 → 子线 → 饵":"主线穿铅 → 钩和软饵");
  }
  const texas = view("德州","滑铅位于主线上，靠近钩时铅和饵能以较紧凑的姿态通过障碍。若铅可自由滑动，两者也能暂时分开，观察时留意铅有没有固定。","主线先穿子弹铅，再系钩。图中铅靠着钩前，钩尖浅藏于软饵表面，以减少通过遮蔽物时勾挂。",rig("texas"));
  const carolina = view("卡罗","转环挡住铅珠，钩在另一端的子线上，所以铅先碰底时饵还有活动余地。子线加长会改变两者间距，不能据此直接算出饵离底的高度。","铅珠止于转环。转环后另接子线通往钩和软饵，铅钩之间的距离由这段线隔开。",rig("carolina"));
  const drop = view("倒钓","钩在末端铅上方，铅接触底部后仍可用线的张力微动钩饵。线越倾斜，同样钩铅间距对应的垂直高度就越小。","铅固定在线末端，钩位于上方。线较直时饵可以离底；实际高度还受线与底部的夹角影响。",rig("drop"));
  const hooksSource=source("John Crews 配钩示范与说明","https://www.bassmaster.com/go-outside-category/news/five-hooks-you-need-for-bass-fishing/");
  const floatSource=source("Rapala · Original Floating","https://www.rapala.com/us_en/original-floating");

  (globalThis.academyLessons ||= []).push(
    {
      id:"lure-families",volume:6,name:"从结构认拟饵",title:"打开饵盒，先看颜色还是结构？",
      lead:"桌上一排饵都涂成银白色。把注意力放在舌板、软身和金属片上，你会发现它们下水后的动作各有来源。",
      cards:["lure"], sources:[floatSource,source("Mepps 技术答疑 · 勺形与旋转叶片","https://www.mepps.com/customer-service/ask-shep/"),hooksSource],
      steps:[
        {name:"找到动作的来源",title:"同样是小鱼轮廓，收回来会怎样动？",body:"拿起三种不同结构的饵，先猜哪一处会受水，再点图核对。",views:specimens.slice(0,3),
         question:"软虫还躺在盒里，能从它的颜色判断将来一定贴底吗？",
         answers:[answer("可以，暗色软虫下水后大多会自然贴着底部移动","颜色是眼前能看到的属性。钩、配重和操作尚未确定，泳层也仍待观察。"),answer("先看钩铅装配，再观水下路线","对。裸软虫可以有不同装法，先确定钩和配重更有意义。",true)]},
        {name:"辨认陌生亮片",title:"金属都会闪，该检查哪一处？",body:"同伴收回一只亮片，没见到它旋转，就断言这饵坏了。把勺形亮片和旋转亮片侧放在桌上，分别找出会动的部位。",views:[specimens[2],specimens[3]],
         question:"陌生饵只有一片弯曲金属，尾端接钩，浅水中会左右摆，你会怎样判断？",
         answers:[answer("先按勺形结构观察摆动和反光","对。金属片整体摆动符合这种结构。转叶能否起转，要用有独立叶片的饵来检验。",true),answer("没见到叶片绕轴转，马上换掉","仔细找中轴。这个结构靠弧形金属片动作，无需另有一片叶片起转。")]}
      ]
    },
    {
      id:"lure-depth",volume:6,name:"看懂浮沉与泳层",title:"都叫米诺，停下手以后会去哪？",
      lead:"先在看得清的浅水里观察。被线牵引时的泳层，和停止牵引后饵的浮沉倾向，是两件可以分别记录的事。",
      cards:["lure"],sources:[floatSource,source("Rapala · Husky Jerk 悬停型","https://www.rapala.com/us_en/husky-jerk"),source("Rapala · CountDown 下沉型","https://www.rapala.com/us_en/countdown")],
      steps:[
        {name:"读三种浮力标注",title:"同一深度停收，下一刻谁会往上走？",body:"白圈是停收位置，虚线表示接下来的趋势。横向错开是为了看清前后位置；图中未标实际距离与时间。",views:[
          view("浮水","下潜时舌板受水；停收、放松牵引后，浮力可以把这种饵带回水面方向。观察它浮到哪，有助于决定再次起收的时机。","Original Floating 属于浮水型。浅潜后松开牵引，观察饵往上浮。",pool(52,"向上浮")),
          view("悬停","饵体在水中的浮力与整套重量较接近，停顿时才可能短暂留在原水层。更换钩或别针后应在可见水域复试。","Husky Jerk 标注为悬停型。停收时可在原水层附近停留；换钩、配件和水温会影响眼前这只饵的状态。",pool(87,"近似停层")),
          view("下沉","停收后，重力超过浮力会让这种饵继续下降。线若被拉紧还会限制轨迹，所以比较两次停顿时也要留意松线程度。","CountDown 属于下沉型。停止牵引并放松线后，观察饵是否继续向下。",pool(127,"继续下沉"))],
         question:"一只浮水米诺收线时进了水下，这两条观察矛盾吗？",answers:[
           answer("不矛盾，收线时舌板受水下潜","对。可以分别记录牵引下潜和停收上浮。",true),answer("矛盾，标着浮水型的硬饵收线时应保持在水面附近","观察条件变了。下潜的是被牵引的饵，浮力分类关注它停下来时的倾向。")]},
        {name:"换一片浅草",title:"刚才停三秒没挂底，换饵后还能照搬吗？",body:"下一片水的草尖离水面很近。你从浮水型换成下沉型，想验证新饵停顿时会不会触草。",views:[
          view("原先的饵","停收让这只浮水型硬饵逐渐远离下方障碍。记住它从停顿到重新收线前的位置，作为本次对照的起点。","停顿后，原浮水饵朝远离底部的方向移动。",pool(52,"原饵上浮")),
          view("换上的饵","下沉型在停顿期间可能更靠近草。到浅草区先缩短观察间隔，看看饵和草顶之间还有多少余地，再调整停顿。","从相同起点停收，新饵有机会继续接近草顶。水深、线的松紧和等待时间都会影响实际位置。",pool(127,"新饵下沉")+stroke("M140 159q-9 -12 -4 -21m17 21q-4 -15 5 -23m14 24q2 -18 9 -25","#598f6e",4))],
         question:"还没咬口，新饵却反复带草，下一竿先怎么试？",answers:[
           answer("保持原来的停顿秒数，换成更醒目的亮色再试几竿","颜色不能单独检验触草原因，同时换饵还会混入不同浮沉条件。"),answer("同位置先缩短停顿，再看带草","对。把可检验的问题缩小到饵有没有经过预想水层，草上方是否有鱼还要另外观察。",true)]}
      ]
    },
    {
      id:"rig-hook-weight",volume:8,name:"软饵配钩与配重",title:"软虫变厚，旧钩还能露出钩尖吗？",
      lead:"把钩平放在软饵侧面比一比。从侧面看，钩柄和钩尖之间的开口叫钩门。饵的厚度会占掉一部分空间。",
      cards:["lure","lure-rating"],sources:[hooksSource,source("Kevin VanDam · 同一软虫的配重与装法","https://www.bassmaster.com/how-to/news/6-finesse-worm-techniques/")],
      steps:[
        {name:"比钩门",title:"钩尖浅藏进饵里，鱼咬时靠什么露出来？",body:"看剖面图的钩弯。钓手让钩尖浅藏以减少勾草，饵身受压后还要有让位空间。装配时先把软饵顺直、比对穿钩位置。",views:[
           view("空间偏小","软饵被咬压后需要往钩弯处让位。若厚饵几乎塞满钩门，钩尖较难充分外露，实物装配时应放松线、避开尖端检查空间。","厚饵占据较多钩门，受压后的让位空间小。钩号本身无法说明实物配合情况。",fit(28,"厚饵挤占开口")),
           view("换宽钩门","钩弯留下空间，饵身受压时才有地方移动。对照饵长、饵厚和钩门，同时确认钩尖回到合适位置，避免软饵被装弯。","选择与饵体匹配的钩型，留出压缩空间。图中步骤是选配对照，装好后仍需检查钩尖位置。",fit(52,"钩弯处留出余量"))],
         question:"换了一条更厚的软饵，看到跟随却没挂住鱼，桌上能先查什么？",answers:[
           answer("查钩门压缩余量与穿钩直度","对。能查到的是装配条件；跟随本身仍不足以证明鱼咬住了饵。",true),answer("先按经验直接升两个钩号并加粗主线再回到草边试","跟随和咬入是两种观察，钩型是否适合还要看实物尺寸。")]},
        {name:"称完整末端",title:"换重铅头钩，沿用软饵包装的克数够吗？",body:"换到陌生河段，同伴希望增加配重。练习用竿标注 3–10 g，软饵重 6 g，备选铅头钩实际称得 6 g。先把整个抛出物放上秤。",views:[
           view("只有软饵","饵盒上的净重只覆盖盒里那条软饵。读竿标前先列出随饵一起飞出的零件，这样换钩、加铅时就知道要重算哪几项。","盒上 6 g 是软饵自身重量。",scaleView(false,"6 g")),
           view("软饵加铅头钩","抛投中竿要加速整套装配，钩和铅的重量也在其中。比较完整重量与竿标后，再去水边观察下沉速度或触底感。","练习题只安装两件，6 + 6 = 12 g。配重改变总重，也可能改变下沉和触底感受。",scaleView(true,"6 + 6 = 12 g"))],
         question:"想让饵快点下沉，能直接用这套装配去抛吗？",answers:[
           answer("可以，把 6 g 软饵和竿标比较就够了","铅头钩也随饵一起被抛出去，漏算它会低估总重。"),answer("先调整到总重落在标注范围内，再做水下观察","对。先把已知的 12 g 与竿标核对。对于这个组合，总重已经超过 10 g 上限。",true)]}
      ]
    },
    {
      id:"rig-layout",volume:8,name:"从铅和钩辨认钓组",title:"为什么同一条虫，有时跟着铅走，有时留在铅上面？",
      lead:"从主线顺到钩和铅。钩铅的位置与之间的连接方式，能解释软虫在底部附近怎样移动。",
      cards:["line","lure"],related:[{name:"动手组装卡罗钓组",href:"#3"},{name:"拖动比较三种钓组",href:"#4"}],
      sources:[hooksSource,source("Boyd Duckett · 倒钓的钩位与末端铅","https://www.bassmaster.com/how-to/news/boyd-duckett-drop-shot/"),source("Bassmaster · 卡罗子线与饵的实际离底状态","https://www.bassmaster.com/how-to/news/carolina-rigging-in-depth/")],
      steps:[
        {name:"顺线看结构",title:"铅在钩前，就能直接叫出钓组名吗？",body:"从每幅图的左上方顺线走。先找铅和钩，再看中间有没有转环和一段子线，最后找线的尽头。",views:[texas,carolina,drop],
         question:"一副陌生钓组，主线上的铅珠被转环挡住，软虫系在转环后方的子线上。你认出了什么？",answers:[
           answer("德州钓组，因为子弹铅和珠子都穿在钩前方主线上","两种装配都可能把铅放在钩前。再看铅珠后方的转环和子线。"),answer("卡罗钓组，转环和子线隔开铅钩","对。子线提供可活动距离，饵悬起多高还取决于饵体浮力与操作。",true)]},
        {name:"新水底选呈现",title:"想让铅停着，钩饵在它上方轻动，线该接到哪里？",body:"水下刚发现一小块裸底。你想尽量让铅留在这个位置，先观察轻动竿尖时软饵会怎样。选结构前，先想要让哪一件接触底。",views:[drop,carolina],
         question:"同伴把卡罗子线加长，断定停顿时钩饵就会悬在铅正上方。你怎么检验？",answers:[
           answer("改用末端铅倒钓对照并看线角","对。倒钓的钩设在铅上方。卡罗的子线给饵留下距离，无法单凭长度确定饵的高度。",true),answer("只要子线加长到足够距离，停顿时软虫就会自然浮起","水里的子线可以倾斜或松弛。即使铅贴底，软虫也可能沉到附近。")]}
      ]
    }
  );
})();
