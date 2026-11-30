// Volume numbers match the approved curriculum. Keep routes stable as more lessons are published.
const academyVolumes=[
  "第一次看路亚","第一次打开装备包","鱼竿","渔轮","鱼线","拟饵","连接件与线结","钩、铅与钓组",
  "组合与第一次出钓","抛投与控饵","读水与环境","鱼种与行为","咬口到收竿","空军与现场判断","专项水域与深化"
];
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
function academyIndex(){
  const host=document.getElementById("outline");
  const books=Object.values(academyBooks);
  host.innerHTML=`<div class="academy-title"><a class="resume" href="#outline">← 入门路线</a><h1>路亚教材总目</h1><p>第一次来水边，可以从<a href="#pilot/shore">交互样章</a>开始。手上有器材就按卷查，刚出钓回来也可以<a href="#field">从观察到的现象查课</a>。</p></div>
    <p class="outline-progress">专题课程共 ${books.length} 课 · 已完成 ${academyState.done.length} 课</p>`;
  for(const [index,title] of academyVolumes.entries()){
    const number=index+1;
    const entries=books.filter(book=>book.volume===number);
    const section=document.createElement("section");
    section.className="volume academy-volume";
    const links=entries.map(book=>`<li><a href="#academy/${book.id}">${book.title}<b>${academyState.done.includes(book.id)?"✓":"›"}</b></a></li>`).join("");
    const examples=(legacyVolumeLinks[number]||[]).map(([name,href])=>`<li><a href="${href}"><small>入门示例</small> ${name}<b>›</b></a></li>`).join("");
    section.innerHTML=`<div class="volume-heading"><small>卷 ${String(number).padStart(2,"0")}</small><h2>${title}</h2></div>${links||examples?`<ol>${examples}${links}</ol>`:"<p>专题规划中</p>"}`;
    host.append(section);
  }
}
