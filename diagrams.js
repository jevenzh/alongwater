const aqua = "#a0ecd7", amber = "#ffba84", silver = "#d7e6e9";
function line(d,color,width=4) {
  return `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function caption(x,y,text,color=silver) {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-size="18" fill="${color}">${text}</text>`;
}
let diagramSequence = 0;
function frame(content,label) {
  // Inline SVGs share document IDs, including diagrams in hidden sections.
  const prefix = `alongwater-diagram-${++diagramSequence}`;
  const gridId = `${prefix}-grid`;
  const steelId = `${prefix}-steel`;
  const artwork = content.replaceAll("url(#steel)", `url(#${steelId})`);
  return `<svg class="diagram" role="img" aria-label="${label}" viewBox="0 0 660 230">
    <defs>
      <pattern id="${gridId}" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#9dc9c6" opacity=".11"/></pattern>
      <linearGradient id="${steelId}" x2=".3" y2="1"><stop stop-color="#e0eaed"/><stop offset=".43" stop-color="#799296"/><stop offset=".6" stop-color="#f4f4e2"/><stop offset="1" stop-color="#647f85"/></linearGradient>
    </defs><rect width="660" height="230" fill="url(#${gridId})"/>${artwork}</svg>`;
}
function swivel(x,y) {
  return `<g transform="translate(${x} ${y})"><g fill="none" stroke="url(#steel)" stroke-width="5"><ellipse cx="-23" rx="12" ry="9"/><ellipse cx="23" rx="12" ry="9"/></g><rect x="-13" y="-10" width="26" height="20" rx="7" fill="url(#steel)"/></g>`;
}
function coils(x,y,color,count=6) {
  return Array.from({length:count},(_,i)=>line(`M${x+i*5} ${y-6}q-5 6 1 12`,color,3)).join("");
}
function reel(x,y) {
  return `<g transform="translate(${x} ${y}) rotate(-12)" stroke="#223e41" stroke-width="3">
    <rect x="-16" y="-22" width="33" height="43" rx="8" fill="#f7ce7b"/>
    <rect x="-21" y="-20" width="43" height="7" rx="3" fill="#94c8bb"/>
    <rect x="-21" y="13" width="43" height="7" rx="3" fill="#94c8bb"/>
    <path d="M-15 -8H16 M-15 -2H16 M-15 4H16 M-15 9H16" stroke="#387775" stroke-width="3"/>
  </g>`;
}
function bass(x,y) {
  return `<g transform="translate(${x} ${y})" stroke="#183b39" stroke-width="2.6" stroke-linejoin="round">
    <path d="M-36 1L-55 -12Q-50 0 -56 13L-36 6" fill="#95ab74"/>
    <path d="M-19 -8l6 -13 5 6 5 -9 7 9 6 -2 8 13" fill="#9cac78"/>
    <path d="M-40 3Q-23 -13 0 -12Q23 -13 36 1L27 4 35 7Q11 23 -18 12Z" fill="#b9c689"/>
    <path d="M-34 4Q-6 -1 13 4" stroke="#525f42" stroke-dasharray="5 2" fill="none"/>
    <path d="M14 -6Q10 3 17 9" fill="none"/><circle cx="22" cy="-2" r="3.3" fill="#fff1ae"/>
    <circle cx="23" cy="-2" r="1.4" fill="#223b3a" stroke="none"/>
  </g>`;
}
function connection(withSwivel) {
  return frame(reel(29,153)+line("M54 153C120 153 145 103 300 103",aqua,5)+line("M355 103C443 103 524 150 648 98",amber,5)+
    (withSwivel?swivel(328,103):line("M298 103h60",silver)+coils(302,103,aqua,5)+coils(329,103,amber,5))+
    caption(115,185,"主线 · 通往线轮",aqua)+caption(322,64,withSwivel?"八字环 · 两端各一个结":"双 Uni 结 · 线接线")+caption(536,185,"前导线 · 通往饵",amber),"主线与前导线的两种连接");
}
function worm(x,y) {
  return `<g transform="translate(${x} ${y})">${line("M0 0q6 33 23 21q6-5 3-16","#d1e5e3",3)}${line("M0 0C22 -8 36 8 54 4S75 -7 81 2","#d8936b",10)}${line("M10 -2l1 5m6-5l1 5m7-3l1 5m7-3l1 5","#835640",2)}</g>`;
}
function rigDiagram(type,length,travel) {
  const baitX=type==="卡罗"?264+length*1.3:340;
  const leadX=type==="卡罗"?202:type==="德州"?baitX-18:baitX;
  const offset=travel*3.3;
  const bottom=x=>172-26*Math.exp(-Math.pow((x-146)/36,2));
  const y=bottom(leadX-offset)-8, baitY=type==="倒钓"?100:bottom(baitX-offset)-14;
  const parts=line(`M-8 58L${leadX} ${type==="倒钓"?baitY:y}`,aqua,3)+
    (type==="倒钓"?line(`M${baitX} ${baitY}V${y}`,amber):line(`M${leadX} ${y}L${baitX} ${baitY}`,amber,3))+
    `<ellipse cx="${leadX}" cy="${y}" rx="15" ry="8" fill="url(#steel)"/>`+
    (type==="卡罗"?`<circle cx="224" cy="${y}" r="5" fill="#ee9569"/><g transform="translate(245 ${y}) scale(.49)">${swivel(0,0)}</g>`:"")+worm(baitX,baitY);
  // The ridge moves right as a rig is drawn to the left. Keep its height aligned with the tackle.
  const bed=Array.from({length:85},(_,i)=>`${i*8},${bottom(i*8-offset)}`).join(" ");
  return frame(`<polygon points="0,230 ${bed} 672,230" fill="#52726b"/><polyline points="${bed}" stroke="#9eb6a4" fill="none"/>`+parts+caption(leadX,65,"铅坠")+caption(baitX+44,94,"软虫",amber),type+"钓组拖动示意");
}
function habitat(show) {
  let grass="";
  for(let i=0;i<24;i++){const x=60+i*7;grass+=line(`M${x} 195q-20 -35 2 -${55+(i%6)*9}`,"#75aa85",5);}
  return frame(line("M0 198Q300 182 660 207","#a9b599",4)+grass+caption(120,52,"水草带")+caption(291,52,"草缘缺口")+caption(528,52,"开阔水面")+(show?bass(195,152)+line("M490 117Q335 115 218 134",amber,4)+caption(364,169,"示例搜索路线",amber):""),"水草带、草缘和开阔水面的教学剖面");
}

// Enlarged Carolina assembly. Each label and its component form one keyboard-accessible link.
function carolinaBench(built) {
  function component(href,title,x,y,width,drawing,labelY){
    const left=x-width/2;
    return `<a href="${href}" aria-label="学习${title}"><title>${title}</title>${drawing}
      <path d="M${x} ${y}V${labelY}" fill="none" stroke="#dac48c" stroke-width="1.5"/>
      <rect class="rig-label" x="${left}" y="${labelY-12}" width="${width}" height="24" rx="6"/>
      <text x="${x}" y="${labelY+5}" text-anchor="middle" fill="#233f3b" font-size="14">${title}</text></a>`;
  }
  const lead='<ellipse cx="105" cy="91" rx="24" ry="11" fill="#93a9a8" stroke="#f7f0d4" stroke-width="2"/>';
  const ring='<g stroke="#f6d9a3" stroke-width="3" fill="none"><ellipse cx="182" cy="91" rx="9" ry="6"/><path d="M190 91h21"/><ellipse cx="219" cy="91" rx="8" ry="6"/></g><rect x="194" y="85" width="13" height="12" rx="4" fill="#c9d6cd"/>';
  const hook='<path d="M365 91l8 9 13 0q25 25 36 5l2 -11" fill="none" stroke="#fcf0cf" stroke-width="4"/><path d="M374 99q19 -12 35 0t33 3" fill="none" stroke="#df9b68" stroke-width="9" stroke-linecap="round"/>';
  return `<svg viewBox="0 0 470 178" role="group" aria-label="卡罗钓组零件拆解，可选择部件上课" class="rig-explorer">
    <rect width="470" height="178" rx="12" fill="#214f52"/>
    <text x="14" y="22" fill="#e1ede4" font-size="13">竿端 → 饵端　已依序装入 ${built}/5 件</text>
    ${line("M15 66L79 91h95",aqua,3)}${line("M226 91q64 16 139 0",amber,3)}
    ${component("#academy/rig-bead-stop","滑铅",105,78,62,lead,51)}
    ${component("#academy/rig-bead-stop","挡珠",150,100,55,'<circle cx="150" cy="91" r="7" fill="#e9a473"/>',139)}
    ${component("#academy/knot-swivel-snap","转环",202,84,60,ring,51)}
    ${component("#academy/knot-palomar","环眼线结",222,97,80,'<path d="M226 89l9 5m-7 -7 10 5" stroke="#f9b95f" stroke-width="3"/>',152)}
    ${component("#academy/line-materials","子线",299,96,57,"",51)}
    ${component("#academy/rig-hook-weight","钩和软虫",396,109,78,hook,139)}
  </svg>`;
}
