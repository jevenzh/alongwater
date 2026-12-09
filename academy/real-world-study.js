(() => {
  const commons = "https://commons.wikimedia.org/wiki/File:";
  const reelSource = {label:"竿轮近照 · JaredMcKenzie · CC0 1.0", url:commons+"A_spinning_reel_on_a_rod.jpg"};
  const outfitSource = {label:"整套实拍 · Aszazin · CC BY-SA 3.0", url:commons+"20121016-Snoek2-Fort2-5gr-Stilon16-Jan_edit1-1080.jpg"};
  const shimano = {label:"SHIMANO 日本 · LUREMATIC 盐水系列实物近照及分型号规格表", url:"https://fish.shimano.com/ja-JP/product/rod/shoresalt/other/a075f00003e2jclqay.html"};
  const rules = {label:"重庆市农业农村委员会 · 《重庆市禁捕水域休闲垂钓管理办法（试行）》全文",url:"https://nyncw.cq.gov.cn/ztzl_161/rdzt/snjy/xgzc/202403/t20240305_12995561.html"};
  const boundaries = {label:"重庆市八部门 · 重点水域禁捕范围名录，水生生物保护区第 4 项",url:"https://nyncw.cq.gov.cn/xxgk_161/zfxxgkml/zcwj/xzgfxwj/202210/t20221025_11226148.html"};

  const view = (name,art,caption,theory,mount) => ({name,art,caption,theory,mount});
  const answer = (label,feedback,correct=false) => ({label,feedback,correct});
  const svg = (title,content,box="0 0 400 172") =>
    '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+title+'" viewBox="'+box+'"><title>'+title+'</title>'+content+'</svg>';
  const text = (x,y,words,size=17) =>
    '<text x="'+x+'" y="'+y+'" fill="#193f41" font-family="sans-serif" font-size="'+size+'">'+words+'</text>';
  const paper = '<rect width="400" height="172" rx="12" fill="#f0f1e5"/>';
  function sourceLink(label,url) {
    const link=document.createElement("a");
    link.textContent=label+" ↗";
    link.href=url;
    link.target="_blank";
    link.rel="noopener";
    return link;
  }

  // Both photographs are served by this site. ViewBox zoom keeps the original perspective.
  function photo(name,file,width,height,crop,alt,caption,theory) {
    return view(name,()=>svg(alt,'<image width="'+width+'" height="'+height+'" href="media/'+file+'"/>',"0 0 "+width+" "+height),
      caption,theory,host=>{
        const drawing=host.querySelector("svg"), toggle=document.createElement("button");
        toggle.type="button";
        toggle.textContent="放大局部";
        toggle.setAttribute("aria-pressed","false");
        toggle.onclick=()=>{
          const enlarge=toggle.getAttribute("aria-pressed")==="false";
          drawing.setAttribute("viewBox",enlarge?crop:"0 0 "+width+" "+height);
          toggle.setAttribute("aria-pressed",String(enlarge));
          toggle.textContent=enlarge?"恢复全图":"放大局部";
        };
        host.append(toggle);
      });
  }
  function specs() {
    return svg("SHIMANO S76UL 与 S76ML 厂家规格摘录",paper+
      text(20,32,"厂家规格摘录 · LUREMATIC",21)+
      text(20,69,"型号")+text(130,69,"竿长")+text(236,69,"适用饵重")+
      '<path d="M18 78H380 M18 120H380" stroke="#b9c9bc"/>'+
      text(20,107,"S76UL")+text(130,107,"2.29 m")+text(236,107,"0.8–12 g")+
      text(20,149,"S76ML")+text(130,149,"2.29 m")+text(236,149,"6–32 g"));
  }
  function ownPhoto(host) {
    const controls=document.createElement("div");
    controls.style.cssText="box-sizing:border-box;width:100%;padding:12px;display:grid;gap:10px";
    const label=document.createElement("label"), input=document.createElement("input");
    label.textContent="从本机选一张竿身近照（JPEG、PNG 或 WebP）";
    input.type="file";input.accept="image/jpeg,image/png,image/webp";
    input.style.cssText="display:block;max-width:100%";
    label.append(input);
    const status=document.createElement("p");status.setAttribute("role","status");
    const viewport=document.createElement("div");
    viewport.style.cssText="max-height:420px;overflow:auto";
    const picture=document.createElement("img");
    picture.hidden=true;
    picture.alt="你临时打开的竿身照片";
    const zoom=document.createElement("button");
    zoom.type="button";zoom.textContent="放大照片";zoom.hidden=true;
    const clear=document.createElement("button");clear.type="button";clear.textContent="清除本机照片";clear.hidden=true;
    function size(enlarge) {
      picture.style.cssText="display:block;height:auto;max-width:none;width:"+(enlarge?"200%":"100%");
      zoom.setAttribute("aria-pressed",String(enlarge));zoom.textContent=enlarge?"恢复原视图":"放大照片";
    }
    zoom.onclick=()=>size(zoom.getAttribute("aria-pressed")!=="true");
    let selectedUrl="";
    function release() {
      picture.onload=null;picture.onerror=null;
      if(selectedUrl)URL.revokeObjectURL(selectedUrl);
      selectedUrl="";
      picture.removeAttribute("src");
      picture.removeAttribute("style");
      picture.hidden=true;zoom.hidden=true;clear.hidden=true;
    }
    clear.onclick=()=>{release();input.value="";status.textContent="照片已清除。";input.focus()};
    input.onchange=()=>{
      release();
      const file=input.files[0];
      if(!file){status.textContent="";return}
      if(!["image/jpeg","image/png","image/webp"].includes(file.type)){
        status.textContent="请改选 JPEG、PNG 或 WebP 图片。";return;
      }
      selectedUrl=URL.createObjectURL(file);
      picture.onload=()=>{
        picture.hidden=false;zoom.hidden=false;clear.hidden=false;size(false);
        status.textContent="照片已在本机打开。沿握把找到型号，再找带有单位的饵重。";
      };
      picture.onerror=()=>{release();input.value="";status.textContent="这张图片无法解码，请换一张照片。"};
      picture.src=selectedUrl;
    };
    viewport.append(picture);
    controls.append(sourceLink("查看厂商竿身设计近照及规格表",shimano.url),label,status,zoom,clear,viewport);
    host.append(controls);
    return release;
  }

  const gear={
    id:"real-rod-photo",volume:3,name:"在实拍中辨认竿轮与铭文",title:"换一套陌生装备，照片里的数字是谁的？",
    lead:"两张照片里钓竿朝向不同。先用手指找握把和固定其上的渔轮，再追问照片能证明哪些参数。",
    cards:["rod","reel","spool","lure-rating"],
    related:[{name:"回到桌上沿线找四件装备",href:"#pilot/bench"},{name:"练习按总重配竿",href:"#academy/rod-match-load"}],
    sources:[reelSource,outfitSource,{label:"整套照片缩放版继续使用 CC BY-SA 3.0",url:"https://creativecommons.org/licenses/by-sa/3.0/"},{label:"近照使用 CC0 1.0",url:"https://creativecommons.org/publicdomain/zero/1.0/"},shimano],
    steps:[
      {name:"从实物找连接",title:"线杯上的数字可以用来选饵吗？",body:"先看横向整套，再换到手持近照。找出储线的圆柱、摇柄和夹住轮脚的竿座；试着说出线和拟饵分别有多少能看清。",
       views:[
         photo("侧面整套","pike-outfit-cc-by-sa-3.jpg",1080,608,"335 283 745 325","草地上横放的钓竿、纺车轮和一条鱼","软木握把在右，渔轮在下侧。草色藏住了很多细节。Aszazin 摄，图经缩放，CC BY-SA 3.0。","顺着竿身能走到握把，再沿弯曲的轮脚走到轮体。鱼和竿出现在同一张照片里，仍不足以让人认出线的材质或还原完整线头。此图用于认器材。"),
         photo("正面近照","mounted-reel-cc0.jpg",834,1112,"78 295 530 460","手持黄竿，黑色纺车轮的线杯正面朝向镜头","从卷着线的圆柱往下看轮体，再跟着轮脚向右找到握把。JaredMcKenzie 摄，图经缩放，CC0 1.0。","正面仍能沿机械连接定位。轮上的数字属于轮的标识；判断这支竿能抛多重，要回到竿身或该竿型号资料。")
       ],question:"照片上能读出轮的标记，末端却出了画面。朋友递来 18 g 的练习塞，你还缺什么？",
       answers:[answer("按线杯上标的线号容积直接换算出这支竿能抛的饵重","线杯或轮体上的标记不能替代鱼竿的适用饵重。"),answer("找该竿型号、适用饵重并核总重","对。能在照片里定位渔轮之后，还要回到竿上找属于竿的参数。",true)]},
      {name:"在自己的竿上复核",title:"同样长的两支竿，都能配 18 g 吗？",body:"去握把前方寻找系列名、完整型号和带单位的标注，轻轻转动竿身读另一侧。如果一侧只写型号，就在厂家页面按系列、型号和代次核对。没有竿可先用表格做题。",
       views:[
         view("对照厂商规格",specs,"两行来自 SHIMANO 日本 LUREMATIC 盐水系列。S76UL 商品代码 355560，S76ML 为 355577。表格为重新排版的规格数据。","两支竿同为 2.29 m，适用饵重却不同。竿长用 m 或英尺标，饵重常用 g 或 oz，线的拉力常用 lb。同是克数还需区分竿自重和抛出重量。"),
         view("用我的铭文核对",()=>svg("读自己的竿身",paper+text(18,47,"先找竿身上的型号",22)+text(18,94,"再找 LURE / 饵重与单位",20)+text(18,140,"用同系列同型号规格核对",19)),
           "拍正竿身文字，转开反光；型号或单位缺一项就先记为待查。可在下方临时打开自己的照片，放大后滑动查看。","照片只在当前视图中读取。切图、离课或刷新会清除照片；没有照片也可查看厂家的实物细节并完成两型号对照。",ownPhoto)
       ],question:"已称过练习塞和连接件，总重 18 g。朋友手里是表中的 S76UL 和 S76ML，哪一支通过饵重检查？",
       answers:[answer("两支同为 2.29 m 盐水竿，18 g 均在可用范围内","钓竿相同长度并不能推出相同的饵重范围。"),answer("选 S76ML（6–32 g）","对。另一支 S76UL 的上限为 12 g。下次换竿时，应重新确认型号和该竿的规格。",true)]}
    ]
  };

  function reach(moving) {
    return svg("嘉陵江合川段保护区 · 示意",paper+
      '<path d="M0 95 Q95 73 174 98T400 78" fill="none" stroke="#88c7bf" stroke-width="23"/>'+
      '<path d="M86 85 Q135 85 174 98 T312 97" fill="none" stroke="#985029" stroke-width="6" stroke-dasharray="6 5"/>'+
      '<path d="M86 69v35 M312 77v35" stroke="#3b4340" stroke-width="3"/>'+
      text(17,52,"草街航电枢纽坝址",17)+text(248,52,"大石街道利泽社区",17)+
      '<circle cx="'+(moving?44:184)+'" cy="'+(moving?88:100)+'" r="8" fill="#123e46" stroke="white" stroke-width="3"/>'+
      text(20,151,moving?"候选点 B · 范围外还要查什么？":"候选点 A · 保护区内的干流水面",18));
  }
  function calendar() {
    return svg("重庆历史案例时间轴",paper+text(18,40,"重庆禁捕水域 · 2024",20)+
      '<rect x="25" y="68" width="185" height="31" fill="#e6b19a"/><rect x="210" y="68" width="168" height="31" fill="#a9d8cb"/>'+
      text(35,90,"3 月 1 日起")+text(220,90,"7 月 1 日起")+
      text(20,138,"9 月 · 仍要逐一排除禁钓区",19));
  }
  function catchCard(protectedFish) {
    return svg("先辨鱼种，再核对留取",paper+text(20,41,protectedFish?"鱼种条件改变":"当地留取对照",22)+
      text(20,89,protectedFish?"误钓重点保护水生野生动物":"已留 2.0 kg    拟新增 0.8 kg",19)+
      text(20,134,protectedFish?"立即放回；有明显外伤及时报告":"合计 2.8 kg    当日一般上限 2.5 kg",17));
  }
  const local={
    id:"field-local-rules",volume:9,name:"按地点和日期查当地规则",title:"到了嘉陵江合川段，九月就能下竿吗？",
    lead:"回到 2024 年 9 月 15 日。你准备在重庆嘉陵江合川段岸钓。打开本课的市级管理办法与保护区范围名录，把拟钓岸位对上水域，再决定钓具能否开包。",
    cards:[],sources:[rules,boundaries],
    related:[{name:"继续练习控鱼与钓获处置",href:"#academy/land-net-release"}],
    steps:[
      {name:"把岸位对上界线",title:"过了季节性禁钓期，为什么这段水仍不能抛？",body:"打开「延伸阅读与资料」中的范围名录，查水生生物保护区第 4 项，再读管理办法第三、四条。在图上找草街航电枢纽坝址和利泽社区，再看黑点。到现场还要核实标牌、其他禁区和临时公告。图仅表示两地标的先后，不能用于导航。",
       views:[
         view("保护区两端",()=>reach(false),"A 点在两地标之间的嘉陵江干流。第 4 项列明嘉陵江合川段国家级水产种质资源保护区，范围包含干流及其河汊。","日期和空间范围各自生效。避开重庆禁捕水域每年 3 月 1 日至 6 月 30 日的禁钓期，并不会解除常年禁钓区。"),
         view("移出本段边界",()=>reach(true),"把 A 点移出这段边界得到 B 点。仅凭这张图，不能确认 B 点可钓。","第三条涵盖水生生物保护区及市农业农村委确定的其他禁钓区。只排除一项限制，尚未完成地点核查。"),
         view("核对案例日期",calendar,"案例日为 2024 年 9 月 15 日。所引渝农规〔2022〕4 号自 2022 年 7 月 20 日起实施。","这次练习只判断指定日期和河段；另一次出行先查主管部门现行规定和临时限制，再查器具、鱼种等要求。")
       ],question:"9 月 15 日，A 点没有看到禁钓牌，同行已经抛竿。按这份办法怎样决定？",
       answers:[answer("收竿，A 点在全年禁钓保护区内","对。第三条和范围名录共同确定禁钓区，现场其他人在钓、没看到牌子都不能改变已有规定。",true),answer("已过 6 月 30 日禁钓期且现场无牌，可先试抛几竿","第四条的禁钓期结束后，第三条列出的禁钓区仍然有效。")]},
      {name:"分别判断准入与留取",title:"换到允许垂钓的岸段，钓获就可以全带走吗？",body:"保持 2024 年 9 月 15 日。假设换到市内已核实可钓的另一段禁捕水域，岸位、时段、钓法均已核实。本题先假定每尾都属于第八条计入留取总量的本地普通鱼，均已达到第九条相应规格，且单尾不超过 2.5 kg，再改变鱼种条件。",
       views:[
         view("称今日总重",()=>catchCard(false),"某人当天已留 2.0 kg，再留这尾 0.8 kg 会超过本题适用的每日 2.5 kg 上限。","第八条用每人每天的累计重量判断。单尾超过 2.5 kg 时另有只留该尾、其余放回的情形；本题的 0.8 kg 不能套用。这里的上限只用于第八条纳入管理的钓获物。"),
         view("改为重点保护种",()=>catchCard(true),"第七条要求误钓国家或重庆市级重点保护水生野生动物立即放回原水体；有明显外伤应及时报告属地渔业主管部门。","先核实鱼种及保护状态，再判断重量。每日可留数量无法授权留取保护动物；地方条文还须结合当次地点与日期查证。")
       ],question:"你当天已留 2.0 kg，刚钓获一尾 0.8 kg 的普通鱼。同行说每一尾都不到 2.5 kg，可以再拿一个鱼护装。你怎么处理？",
       answers:[answer("放回该尾，按本人当日总量核算","对。2.0 加 0.8 已达 2.8 kg；第八条一般限额看当日个人总量。",true),answer("每尾都低于 2.5 kg，分装进另一个鱼护即可分开核算","换鱼护不会改变是谁在当天留取。核查时要先明确钓者、日期和鱼种。")]}
    ]
  };
  (globalThis.academyLessons ||= []).push(gear,local);
})();
