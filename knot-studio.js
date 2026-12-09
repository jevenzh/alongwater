// An overhead view. Each turn alternates behind and in front of both strands.
function mountKnotStudio(step) {
  const host = document.getElementById("figure");
  host.innerHTML = `<div class="knot-stage"><canvas role="img" aria-label="双色练习线的俯视动画，黄色标记跟随当前线头"></canvas>
    <p class="motion-caption"></p></div>
    <div class="transport"><button type="button" class="play"></button><button type="button" class="restart">从头重播</button>
    <button type="button" class="slow" aria-pressed="false">半速</button>
    <button type="button" class="flip" aria-pressed="false">左右镜像</button>
    <label>动作进度<input type="range" min="0" max="1000" value="0"></label></div>`;
  const canvas = host.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const labelFont = "16px " + getComputedStyle(canvas).fontFamily;
  const subtitle = host.querySelector(".motion-caption");
  const play = host.querySelector(".play");
  const scrub = host.querySelector("input");
  const colors = ["#087771", "#b74a23"];
  const ink = "#223e41";
  const duration = [5200, 17000, 17000, 7000][step];
  const clamp = n => Math.max(0, Math.min(1, n));
  let speed = 1, flipped = false;
  let fraction = 0, last = 0, frameId = 0, running = false;
  function stroke(points, color, width = 5, dash = []) {
    ctx.beginPath();
    points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function dot(x,y,r,color) {
    ctx.beginPath(); ctx.arc(x,y,r,0,2*Math.PI); ctx.fillStyle=color; ctx.fill();
  }
  function note(x,y,text,color=ink) {
    ctx.save();
    if(flipped){ctx.translate(x,y);ctx.scale(-1,1);ctx.translate(-x,-y)}
    ctx.fillStyle=color;
    ctx.font=labelFont;
    ctx.textAlign="center";ctx.fillText(text,x,y);
    ctx.restore();
  }
  function marker(x,y) {
    dot(x,y,9,ink);dot(x,y,6,"#ffdc63");
  }
  function tightKnot(x,y,color) {
    for(let i=0;i<6;i++) {
      const start=x+i*4;
      stroke([[start,y+7],[start+3,y-7]],ink,6);
      stroke([[start,y+7],[start+3,y-7]],color,4);
    }
  }
  function overlap(t) {
    const x=160+t*232, y=70+t*35;
    stroke([[14,y],[x,y]],colors[0]);
    stroke([[498,184-y+38],[512-x,184-y+38]],colors[1]);
    marker(x,y);marker(512-x,222-y);
    note(78,y-18,"主线长端",colors[0]); note(430,250-y,"前导长端",colors[1]);
    return "把两个黄色线头错开，留出约 15 厘米重叠。";
  }
  function wrap(t, mirrored) {
    const fold=clamp(t/.24), turns=6*clamp((t-.24)/.59), cinch=clamp((t-.83)/.17);
    const active=colors[mirrored?1:0], other=colors[mirrored?0:1];
    const start=242, radius=17-9*cinch, pitch=15-11*cinch;
    const bend=390-115*cinch;
    const point=(u)=>[
      start+pitch*u+8*(1-cinch)*Math.sin(2*Math.PI*u),
      114-radius*Math.cos(2*Math.PI*u)
    ];
    ctx.save();
    if(mirrored){ctx.translate(512,227);ctx.scale(-1,-1)}
    // The tag folds back over the two parallel strands to form an open working loop.
    const foldPoints=[];
    for(let n=0;n<=60;n++){
      const a=Math.PI*n/60*fold;
      foldPoints.push([(bend+start)/2+(bend-start)/2*Math.cos(a)+13*Math.sin(a),
        104-(65-56*cinch)*Math.sin(a)+(10-radius)*(1-Math.cos(a))/2]);
    }
    stroke(foldPoints,active);
    const back=[],front=[];
    for(let half=0;half<Math.ceil(2*turns);half++){
      const arc=[point(half/2)];
      const end=Math.min(turns,(half+1)/2);
      for(let u=half/2+1/32;u<end;u+=1/32)arc.push(point(u));
      arc.push(point(end));
      (half%2?back:front).push(arc);
    }
    back.forEach(seg=>stroke(seg,active,5));
    stroke([[12,104],[bend,104]],active);
    stroke([[mirrored?154:72,123],[500,123]],other);
    if(mirrored)tightKnot(148,114,other);
    front.forEach(seg=>{stroke(seg,"#fff5db",8);stroke(seg,active,5)});
    const tip=turns>0?point(turns):foldPoints[foldPoints.length-1];
    marker(...tip);
    ctx.restore();
    if(fold===1 && cinch<1){
      const pin=mirrored?512-start:start;
      stroke([[pin,136],[pin-9,161]],ink,2);
      note(pin-9,180,"捏住这里");
    }
    note(256,25,mirrored?"换橙线头，反向绕":"蓝绿线头往回折",active);
    if(t<.24)return "跟住黄点，把线头折回，留出一个能穿线的圈。";
    if(turns<1 && t<.83)return turns<.5?"第一圈：黄点从两股线前面绕过去。":`第一圈：从两股线后面绕回，穿进${mirrored?"下方":"上方"}的大圈。`;
    if(t<.83)return `第 ${Math.min(6,Math.floor(turns)+1)} 圈：绕过两股直线，再从大圈里穿回来。`;
    return "润湿线圈，轻拉这根短线头，让六圈并拢。";
  }
  function seat(t){
    const x=139+94*t, second=349-92*t;
    stroke([[12,111],[second+23,111],[second+40,94]],colors[0]);
    stroke([[500,120],[x,120],[x-17,139]],colors[1]);
    tightKnot(x,115,colors[1]);tightKnot(second,115,colors[0]);
    note(87,77,"← 拉主线",colors[0]);note(425,78,"拉前导 →",colors[1]);
    return t<.98?"润湿，两手分别握长端向外拉，看两个小结沿线靠近。":"两个小结已经相抵。逐渐加力，确认线头没有滑动，再修短余线。";
  }
  function draw(){
    const ratio=Math.min(3,window.devicePixelRatio||1);
    const width=Math.max(1,Math.round(canvas.clientWidth*ratio));
    const height=Math.round(width*205/512);
    if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height}
    ctx.setTransform(width/512,0,0,height/205,0,0);
    ctx.clearRect(0,0,512,205);ctx.lineCap="round";ctx.lineJoin="round";
    ctx.save();
    if(flipped){ctx.translate(512,0);ctx.scale(-1,1)}
    const text=step===0?overlap(fraction):step===3?seat(fraction):wrap(fraction,step===2);
    ctx.restore();
    if(subtitle.textContent!==text)subtitle.textContent=text;
    scrub.value=Math.round(1000*fraction);
    play.textContent=running?"Ⅱ 暂停":fraction===1?"▶ 再看一次":"▶ 播放动作";
  }
  function pause(){running=false;cancelAnimationFrame(frameId);draw()}
  function tick(now){
    if(!running)return;
    fraction=Math.min(1,fraction+speed*(now-last)/duration);last=now;
    if(fraction===1)running=false;
    draw();if(running)frameId=requestAnimationFrame(tick);
  }
  function start(){
    cancelAnimationFrame(frameId);
    if(fraction===1)fraction=0;
    running=true;last=performance.now();draw();frameId=requestAnimationFrame(tick);
  }
  play.onclick=()=>running?pause():start();
  host.querySelector(".restart").onclick=()=>{fraction=0;start()};
  const slow=host.querySelector(".slow");
  slow.onclick=()=>{
    speed = speed === 1 ? 0.5 : 1;
    slow.setAttribute("aria-pressed",String(speed===.5));
  };
  const flip=host.querySelector(".flip");
  flip.onclick=()=>{
    flipped = !flipped;
    flip.setAttribute("aria-pressed",String(flipped));
    draw();
  };
  scrub.oninput=()=>{fraction=Number(scrub.value)/1000;pause()};
  const observer=new ResizeObserver(draw);observer.observe(canvas);
  draw();
  document.fonts.ready.then(()=>{if(canvas.isConnected)draw()});
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)start();
  return ()=>{running=false;cancelAnimationFrame(frameId);observer.disconnect()};
}
