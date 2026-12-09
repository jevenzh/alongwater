// Timed field-note reconstructions. All three observations within a frame refer to the same instant.
(() => {
  const samples = [
    [
      ["竿尖平静","线稍松","水面平静",0,0,0],
      ["竿尖轻点","线稍松","水面平静",1,0,0],
      ["竿尖回位","线停在原位","水面平静",0,0,0],
      ["竿尖平静","线停在原位","水面平静",0,0,0]
    ],
    [
      ["竿尖平静","线稍松","水面平静",0,0,0],
      ["竿尖轻点","线弧变小","水面平静",1,1,0],
      ["竿尖微弯","入水点向右移","右侧有小波纹",2,2,1],
      ["弯曲仍在","入水点继续移","波纹扩散",2,3,2]
    ]
  ];
  const time=["0.0 秒","0.5 秒","1.0 秒","1.5 秒"];
  const stroke=(d,color,width=3)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  const label=(x,y,s)=>`<text x="${x}" y="${y}" font-size="14" fill="#204a48">${s}</text>`;
  function snapshot(sample,index){
    const [tip,line,water,bend,shift,wave]=samples[sample][index];
    const ink="#294f4b", green="#1e807c", x=165+shift*16;
    return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${time[index]}，${tip}，${line}，${water}" viewBox="0 0 365 198"><rect width="365" height="198" rx="12" fill="#fcf4de"/>`+
      label(14,24,"岸边观察记录　"+time[index])+stroke("M10 73H355 M10 128H355","#d0d8c7",1)+
      label(14,57,"竿尖")+stroke(`M63 63Q134 30 190 ${40+bend*10}`,ink,4)+label(235,57,tip)+
      label(14,107,"鱼线")+stroke(`M64 88Q122 ${shift?96:143} ${x} 108`,green)+stroke("M75 112h149","#9dbab6",1)+label(235,108,line)+
      label(14,163,"水面")+stroke("M61 163q20 -3 41 0t41 0t41 0t39 0","#76a7ab",2)+
      (wave?`<ellipse cx="${x}" cy="162" rx="${wave*8}" ry="${wave*2}" fill="none" stroke="#cc8542" stroke-width="2"/>`:"")+
      label(235,163,water)+"</svg>";
  }
  function recording(name,sample,caption,theory){
    return {name,caption,theory,art:()=>'<div class="contact-stage">'+snapshot(sample,0)+'</div>',
      mount(host){
        const stage=host.querySelector(".contact-stage");
        const frame=stage.firstElementChild;
        const display=document.createElement("div");
        frame.replaceWith(display); display.append(frame);
        const controls=document.createElement("div");
        controls.className="contact-controls";
        const play=document.createElement("button");
        play.type="button";
        const scrub=document.createElement("input");
        scrub.type="range";scrub.min=0;scrub.max=time.length-1;scrub.value=0;
        scrub.setAttribute("aria-label","逐帧查看观察记录");
        let timer=null, position=0;
        function draw(i){
          position=i;scrub.value=i;scrub.setAttribute("aria-valuetext",time[i]+"，"+samples[sample][i].slice(0,3).join("，"));
          display.innerHTML=snapshot(sample,i);
        }
        function stop(){
          clearInterval(timer);timer=null;
          play.textContent=position===time.length-1?"重播记录":"播放记录";
          play.setAttribute("aria-pressed","false");
        }
        play.onclick=()=>{
          if(timer){stop();return}
          if(position===time.length-1)draw(0);
          play.textContent="暂停";play.setAttribute("aria-pressed","true");
          timer=setInterval(()=>{
            draw(position+1);
            if(position===time.length-1)stop();
          },500);
        };
        scrub.oninput=()=>{draw(Number(scrub.value));stop()};
        controls.append(play,scrub);stage.append(controls);draw(0);stop();
        return stop;
      }};
  }
  (globalThis.academyLessons ||= []).push({
    id:"contact-replay",volume:13,name:"三路同步辨口练习",title:"竿尖动了一下。你还有哪两条线索？",
    lead:"和同伴还原两段近岸经历。一个人看竿尖，一个人看鱼线入水点和水面。两段都是教学重建；先用进度条停在半秒处，再看接下来一秒发生了什么。",
    sources:[{label:"Bassmaster · 钩型与受力判断",url:"https://www.bassmaster.com/how-to/news/setting-the-hook/"}],cards:[],
    steps:[{name:"比较两段记录",title:"同样轻点一下，后续变化相同吗？",body:"两段开始时都没有摇轮。橙色波纹只表示水面扰动。先说出三处具体变化，再提出一种仍可能成立的其他解释。",
      views:[
        recording("记录甲",0,"同时盯住竿尖与线入水的位置。先只记你看到的动作。","线、钩、饵和竿是连在一起的。孤立的一次点动可以来自触底、碰草或鱼触饵；知道当时的饵深和前一竿的触底位置，解释才有依据。"),
        recording("记录乙",1,"逐帧记下竿尖开始弯、入水点偏移和水面出现扰动的先后。","在没有主动收线时，持续位移给了你另一条观察。水流、风压和漂浮物也会带线移动；还需要结合流向、后续张力与同一路径的重复观察。")
      ],question:"换一片有横流的水，松线也向侧方走。哪种做法能帮你判断？",
      answers:[{label:"先对无异常漂向，再查持续拉力",feedback:"对。先有当地的参照，才能看出哪一段运动偏离了平常的轨迹。",correct:true},{label:"松线一侧移就立刻扬竿刺鱼，免得错过横流中的轻口",feedback:"横流本身就可能移线。记录里的竿尖和水面能提供更多线索。"}]}]
  });
})();
