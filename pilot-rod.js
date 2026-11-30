// Original teaching diagrams. Dimensions and lure ratings come from the linked regional model tables.
const pilotRod = (() => {
  const ink = "#163e42", paper = "#fff5dd", mint = "#9de4ce", orange = "#ffd187";
  const sources = [
    { label: "SHIMANO 日本 · LUREMATIC (BASS) S60L", url: "https://fish.shimano.com/ja-JP/product/rod/bass/shimano/a075f000043p8k6qak.html" },
    { label: "SHIMANO 日本 · LUREMATIC (TROUT) S66UL", url: "https://fish.shimano.com/ja-JP/product/rod/trout/areatrout/a075f000043p8kzqak.html" }
  ];
  const models = {
    lesson: { model: "S60L", code: "355676", length: "1.83", min: 3, max: 10 },
    transfer: { model: "S66UL", code: "355737", length: "1.98", min: 1, max: 8 }
  };
  function path(d, color, width=3, fill="none") {
    return `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
  }
  function label(x,y,text,size,color=ink,anchor="middle") {
    return `<text x="${x}" y="${y}" fill="${color}" font-family="'PingFang SC','Microsoft YaHei',sans-serif" font-size="${size}" font-weight="650" text-anchor="${anchor}">${text}</text>`;
  }
  function board(desc,inner) {
    return `<svg role="img" aria-label="${desc}" viewBox="0 0 480 234" style="width:100%;height:auto;display:block;max-height:325px"><rect x="1" y="1" width="478" height="232" rx="15" fill="${paper}"/>${inner}</svg>`;
  }
  // Parts below the blank follow the working orientation of a spinning outfit.
  function outfit() {
    return path("M26 86L118 80L443 53",ink,5)+
      path("M32 85L91 81",ink,20)+path("M32 85L91 81","#cf9b69",14)+
      path("M220 73l14-1","#94b5a9",7)+path("M224 72l.7 6",ink,2)+
      path("M93 81L119 79",ink,13)+path("M98 80L115 79","#9fc0b5",9)+
      path("M98 87L111 104L125 106",ink,7)+
      path("M124 97Q144 89 151 105L147 120Q131 130 118 114Z",ink,3,"#e9b576")+
      path("M148 100L161 95L168 110L151 116Z",ink,3,"#87c9bb")+
      path("M126 115L115 129L103 128",ink,4)+
      path("M264 68l7 15 11-17 M350 60l6 12 9-13 M430 54l5 7 8-8",ink,2.5)+
      path("M163 100L271 84L356 73L435 62L458 75","#1c867c",2);
  }
  function part(view) {
    const frames=[
      {x:63,y:83,r:28,title:"握把",detail:"手掌握在这里",zoom:
        path("M54 187L174 175",ink,23)+path("M54 187L174 175","#d7ac77",17)+path("M57 187l2-8m10 7 3-8m11 7 3-8","#ad8156",2)},
      {x:108,y:84,r:21,title:"轮座",detail:"固定轮脚",zoom:
        path("M48 178h127",ink,12)+path("M78 177h65","#8cb1a6",15)+path("M91 182h38m-21 0 13 18",ink,6)},
      {x:273,y:77,r:24,title:"导环",detail:"让鱼线从环内穿过",zoom:
        path("M45 165L181 158",ink,7)+path("M89 164l18 32 17-13 12-22",ink,4)+
        '<ellipse cx="113" cy="195" rx="18" ry="8" stroke="#163e42" stroke-width="3" fill="none"/>'+
        path("M44 209l71-14 61-13","#20867b",3)},
      {x:430,y:57,r:23,title:"竿尖",detail:"最细的竿梢",zoom:
        path("M45 187Q112 171 168 181",ink,4)+path("M137 179l7 10 8-8m10 0 4 6 6-5",ink,2)+path("M42 200l102-10 22-3 16 6","#20867b",2)},
      {x:226,y:75,r:21,title:"竿节接合处",detail:"两段竿身在此相接",zoom:
        path("M43 187l55-6",ink,12)+path("M96 182l17-2","#77978b",7)+
        path("M132 178l48-5",ink,12)+path("M132 173l1 11","#8ba99d",4)+
        path("M114 197h15m-4-4 5 4-5 4","#9c6133",2)}
    ];
    const f=frames[view];
    return board(f.title+"在鱼竿上的位置与局部放大",outfit()+
      `<circle cx="${f.x}" cy="${f.y}" r="${f.r}" fill="none" stroke="#ae522b" stroke-width="3" stroke-dasharray="5 4"/>`+
      '<rect x="24" y="148" width="175" height="72" rx="12" fill="#e3ecdc"/>'+f.zoom+
      label(325,174,f.title,25)+label(325,205,f.detail,17));
  }
  function specs(model,field) {
    const m=models[model], isLength=field==="length";
    return board(m.model+" 厂家规格摘要，全长 "+m.length+" 米，饵重 "+m.min+" 至 "+m.max+" 克",
      label(25,38,"LUREMATIC   "+m.model,23,ink,"start")+
      label(25,65,"日本规格表摘录  /  "+m.code,15,ink,"start")+
      `<rect x="20" y="84" width="179" height="118" rx="13" fill="${isLength?orange:"#e8e9da"}"/>
       <rect x="209" y="84" width="251" height="118" rx="13" fill="${isLength?"#e8e9da":mint}"/>`+
      label(109,121,"全长",20)+label(334,121,"适用饵重",20)+
      label(109,172,m.length+" m",32)+label(334,172,m.min+"–"+m.max+" g",41)
    );
  }
  function scale(total) {
    return board(total?"软饵 7 克加铅头钩 5 克，完整抛出重量为 12 克":"单件无钩练习塞标重 5 克",
      label(240,36,total?"称一称装好的末端":"无钩练习塞",23)+
      path("M93 143h294l-13 12H106Z",ink,3,"#b3cabc")+
      path("M151 155h178l11 56H139Z",ink,3,"#88aea4")+
      '<rect x="180" y="167" width="120" height="32" rx="4" fill="#f4f4d7"/>'+
      label(240,191,total?"12 g":"5 g",23)+
      (total?
        path("M165 111q19-29 54-8t62-3q15-13 31-7",ink,15)+
        path("M165 111q19-29 54-8t62-3q15-13 31-7","#e5a57c",10)+
        '<circle cx="152" cy="114" r="15" fill="#8fb0b3" stroke="#163e42" stroke-width="3"/>'+
        path("M154 116q19 28 45 5l4-10",ink,3):
        path("M182 112q35-39 80-14l34 16q-37 19-82 16Z",ink,3,"#d69b6e")+
        '<circle cx="179" cy="113" r="7" fill="none" stroke="#163e42" stroke-width="3"/>'));
  }
  return {
    name:"拿起一支鱼竿",title:"这支竿，能抛手里的练习塞吗？",
    lead:"从桌上拿起刚才那套纺车装备。先用手从握把找到竿尖，再读一支真实型号的规格。最后换根陌生的竿，用同一套办法自己判断。",
    related:[{name:"拿自己的竿身铭文来比",href:"#academy/real-rod-photo"}],
    cards:["rod-parts","lure-rating"],sources,
    steps:[
      {
        name:"沿竿辨认",title:"手从握把出发，线从哪里走？",
        body:"握把用来持竿，轮脚由轮座夹住。沿着竿身往前看，小环一个个排到竿尖。点各个部位，找到轮、线和两段竿身各自连接的位置。",
        views:[
          {name:"握把",art:()=>part(0),caption:"握把是手掌接触的位置。换个观察角度，也可以先找竿尾较粗的握持段。",theory:"握持的位置决定你从哪里控制整支竿。练习时先找稳定握点，再观察同样幅度的手腕转动能让远端竿尖走多远。"},
          {name:"轮座",art:()=>part(1),caption:"轮脚固定在轮座中，渔轮因此能装在竿上。图中纺车轮悬在竿下。",theory:"摇柄受力时，固定好的轮脚把渔轮稳在竿身上。若轮体跟着晃，先看轮脚与轮座的接合处。"},
          {name:"导环",art:()=>part(2),caption:"出线后，鱼线依次穿过环内。沿线检查到竿尖，可以发现漏穿导环的情况。",theory:"线可以沿环前后滑动，同时在弯折处把力传给竿。逐个穿环能让原本设计来承力的部位一起工作。"},
          {name:"竿尖",art:()=>part(3),caption:"最前方较细的部分叫竿尖，线从最前端的导环穿出，继续通向拟饵。",theory:"竿尖离手最远。手腕稍一转动，竿尖就会扫过更大一段弧；当线收紧，这个移动会改变牵引拟饵的方向。"},
          {name:"竿节接合处",art:()=>part(4),caption:"这支竿由两节组成。虚线圈标出接合位置；左下放大图将两节分开展示，箭头表示它们沿竿身方向相接。实际插接结构和深度要看具体竿型。",theory:"组合后的两节在接合处传递弯曲和拉力。装配时依型号说明插接并对齐导环，才能让整条鱼线顺着竿身走。"}
        ],
        question:"装好轮以后，想检查鱼线沿竿身走得对不对，你会先看哪处？",
        answers:[
          {label:"握把的防滑纹",feedback:"握把关系到怎么持竿。顺着蓝绿色的线找，哪一排零件围在线的外面？",correct:false},
          {label:"每一个导环的环内",feedback:"对。顺着鱼线逐个检查环内是否穿线，直到竿尖。",correct:true}
        ]
      },
      {
        name:"读饵重",title:"标签上有米也有克，该看哪个数字？",
        body:"拿同系列的 S60L 做练习。厂商表中“全长”是竿的长度，“适用饵重”是选择抛出物时要核对的范围。这里的面板依官方规格重排。",
        views:[
          {name:"读长度",art:()=>specs("lesson","length"),caption:"全长 1.83 m 描述这支竿有多长。",theory:"米描述从竿尾到竿尖的距离，可用于比较竿有多长。要判断能抛多重的东西，得再找到以克为单位的饵重栏。"},
          {name:"读饵重",art:()=>specs("lesson","weight"),caption:"适用饵重 3–10 g。选练习塞时，把完整抛出物的克数和两个端点比较。",theory:"饵在抛出时随竿加速，连在一起的每个零件都会参与受力。厂家给的是整套抛出物可比较的重量区间。"},
          {name:"看练习塞",art:()=>scale(false),caption:"桌上这枚整颗无钩练习塞重 5 g，可直接比较。",theory:"练习塞已经是完整的一件。读出秤上数字即可与竿标比较，省去了逐件相加时漏掉配重的可能。"}
        ],
        question:"同一支 S60L，三枚无钩练习塞中，哪一枚落在厂家标注内？",
        answers:[
          {label:"2 g",feedback:"2 小于下限 3。过轻时可能不容易把饵送到预想位置。",correct:false},
          {label:"12 g",feedback:"12 超过上限 10。换在标注范围内的练习塞。",correct:false},
          {label:"5 g",feedback:"对。5 大于 3、小于 10，满足这个型号的饵重条件。",correct:true}
        ]
      },
      {
        name:"查漏算",title:"软饵只有 7 g，装好后还是 7 g 吗？",
        body:"有人看了软饵包装上的 7 g，就决定配这支竿抛。可软饵还要装在一枚 5 g 的铅头钩上。先猜整套有多重，再把装好的末端放上秤。",
        views:[
          {name:"回看竿标",art:()=>specs("lesson","weight"),caption:"这次仍是 S60L，上限 10 g。",theory:"先把型号和上限确定下来，再核算末端配重。换成同系列的另一型号，沿用上次记住的数字就可能选错。"},
          {name:"整套上秤",art:()=>scale(true),caption:"这个例子里只有软饵和铅头钩两件，7 加 5 是 12 g。更换配件后要重新核对。",theory:"铅头钩和软饵连在一起加速。只读软饵包装会漏掉铅头钩，整套称重能把这部分重量也算进去。"}
        ],
        question:"有人说“没有咬口，换个更重的配重就好了”。此刻你能先确认什么？",
        answers:[
          {label:"这套 12 g 已超过 10 g 上限",feedback:"对。先改用重量合适的组合。竿标能帮助判断装备匹配，今天鱼在哪里还要另找证据。",correct:true},
          {label:"附近一定没有鱼",feedback:"重量能量出来，鱼的位置还没有观察证据。先判断这套装配能否按标注使用。",correct:false}
        ]
      },
      {
        name:"换竿再判",title:"换到 S66UL，刚才太轻的 2 g 还能用吗？",
        body:"现在换到另一型号 S66UL。手里的 2 g 无钩练习塞没变。先找到这支竿自己的饵重范围，再决定。",
        views:[
          {name:"陌生竿规格",art:()=>specs("transfer","length"),caption:"从型号和商品代码确认这支竿。先自己找出比较练习塞时需要的那一栏。",theory:"全长接近的两支竿，厂家仍可能给出不同饵重范围。先核实型号，再读与当前任务相符的量和单位。"},
          {name:"核对饵重栏",art:()=>specs("transfer","weight"),caption:"S66UL 的饵重范围为 1–8 g。把 2 g 放到两个端点之间比较。",theory:"同一枚 2 克练习塞换到另一支竿，重量保持原样，比较的下限已经变化。型号适配能从表里判断，鱼会不会咬要靠水边观察。"}
        ],
        question:"朋友把同一枚 2 g 练习塞递给你，此刻哪句判断有依据？",
        answers:[
          {label:"在上一支竿上太轻，换竿也太轻",feedback:"你沿用了 S60L 的下限。对照 S66UL 的型号和饵重栏，再试一次。",correct:false},
          {label:"2 g 在这支竿的 1–8 g 内",feedback:"对。你用新型号重新完成了判断。下一次在自己的竿或官方规格表上找到同一栏，就能照此核对。",correct:true},
          {label:"2 g 符合标注，今天就能钓到鱼",feedback:"标注解决的是装备匹配。鱼的活动位置、饵经过的路线和实际反应要到水边观察。",correct:false}
        ]
      }
    ]
  };
})();
