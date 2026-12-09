// Volume numbers match the approved curriculum. Keep routes stable as more lessons are published.
const academyVolumes=[
  "第一次看路亚","第一次打开装备包","鱼竿","渔轮","鱼线","拟饵","连接件与线结","钩、铅与钓组",
  "组合与第一次出钓","抛投与控饵","读水与环境","鱼种与行为","咬口到收竿","空军与现场判断","专项水域与深化"
];
const academyNextVolumeReasons={
  1:"看懂落点和回收路线后，顺着鱼线认识让拟饵动起来的整套装备。",
  2:"认齐整套装备后，从竿身标注开始判断这一套能抛多重。",
  3:"会看竿标后，再看渔轮怎样放线、收线和应对拉力。",
  4:"弄清轮的出线与排线方式后，比较不同线材在这条路径上的用途。",
  5:"会选线与查磨损后，去浅水观察不同拟饵怎样游动。",
  6:"选好拟饵后，按连接对象练习把线牢靠地接上。",
  7:"会连接和检查后，再比较钩、铅和饵在水中的相对位置。",
  8:"知道各种钓组的取舍后，用手边装备配出第一套组合。",
  9:"完成装配与检查后，拿无钩练习塞练落点和回收。",
  10:"能重复走一条回收路线后，到陌生岸线选择值得对照的两条。",
  11:"知道哪里值得观察后，结合鱼种习性提出下一条搜索路线。",
  12:"带着鱼种和路线假设，练习区分咬口、挂草和触底。",
  13:"分清发生了什么之后，用下一竿检验一个现场猜想。",
  14:"会用证据调整下一竿后，到陌生水域重新核对条件和准备。"
};
const academyBooks=Object.fromEntries((globalThis.academyLessons || []).map(book=>[book.id,book]));
const legacyVolumeLinks={
  1:[["岸边一竿","#pilot/shore"],["看懂一次抛投","#6"],["从鱼的角度看","#7"]],
  2:[["桌上一整套","#pilot/bench"],["竿、轮、线、饵","#8"]],
  3:[["拿起一支鱼竿","#pilot/rod"]],
  5:[["从线轮到拟饵","#0"]],
  6:[["看懂第一盒假饵","#9"]],
  7:[["练习前导结","#1"],["认识八字环","#2"]],
  8:[["组装卡罗钓组","#3"],["水下对照","#4"]],
  9:[["第一次站到水边","#10"]],
  10:[["收线和停顿","#11"]],
  12:[["读水找鱼","#5"]],
  14:[["复盘一次空军","#12"]]
};
const directoryTopics=[
  ["认识与搭配装备",[1,2,3,4,5,9]],
  ["拟饵、连接与钓组",[6,7,8]],
  ["抛投、控饵与收竿",[10,13]],
  ["读水与辨鱼",[11,12]],
  ["现场判断与专项水域",[14,15]]
];
function courseCounts(){
  const intro=outingChapters.length, specialist=Object.keys(academyBooks).length;
  return `共 ${intro+specialist} 课 · 入门 ${intro} 课，专题 ${specialist} 课`;
}
function outingLinks(){
  return outingChapters.map(([id,title],i)=>`<li><a href="#outing/${id}"><span>第 ${i+1} 课</span>${title}<b>${outing.state[id]?.done?"✓":"›"}</b></a></li>`).join("");
}
function academyIndex(){
  const host=document.getElementById("outline");
  const books=Object.values(academyBooks);
  const completed=academyState.done.length+outingChapters.filter(([id])=>outing.state[id]?.done).length;
  host.innerHTML=`<div class="academy-title"><a class="resume" href="#outline">← 教材首页</a><h1>课程目录</h1><p>${courseCounts()} · 已完成 ${completed} 课</p></div>
    <details class="volume directory-group"><summary>入门 · 第一次岸钓</summary><ol>${outingLinks()}</ol></details>`;
  for(const [title,numbers] of directoryTopics){
    const entries=numbers.flatMap(number=>books.filter(book=>book.volume===number));
    const links=entries.map(book=>`<li><a href="#academy/${book.id}">${book.title}<b>${academyState.done.includes(book.id)?"✓":"›"}</b></a></li>`).join("");
    const section=document.createElement("details");
    section.className="volume directory-group academy-volume";
    section.innerHTML=`<summary>${title}</summary><ol>${links}</ol>`;
    host.append(section);
  }
  const exercises=document.createElement("details");
  exercises.className="volume directory-group";
  const links=Object.values(legacyVolumeLinks).flat().map(([name,href])=>{
    const complete=href.startsWith("#pilot/")?pilotState.done.includes(href.slice(7)):done.has(Number(href.slice(1)));
    return `<li><a href="${href}">${name}<b>${complete?"✓":"›"}</b></a></li>`;
  }).join("");
  exercises.innerHTML=`<summary>配套练习</summary><ol>${links}</ol>`;
  host.append(exercises);
}
