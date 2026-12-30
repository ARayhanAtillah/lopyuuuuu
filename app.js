"use strict";
(() => {
  const cfg = window.HEART_CONFIG;
  const $ = id => document.getElementById(id);
  const canvas = $("heart"), ctx = canvas.getContext("2d");
  const query = new URLSearchParams(location.search);
  const validColor = value => /^#[0-9a-f]{6}$/i.test(value || "");
  const clean = (value, max) => String(value || "").trim().slice(0,max);
  const state = {
    name: clean(query.get("to") ?? cfg.recipient,45),
    message: clean(query.get("message") ?? cfg.message,180),
    color: validColor(query.get("color")) ? query.get("color") : (validColor(cfg.color) ? cfg.color : "#f69abe")
  };

  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let paused = reduced, angle = 0, elapsed = reduced ? cfg.introSeconds : 0;
  let width = 0, height = 0, last = 0, toastTimer, drag = null, sprites = [];
  const TAU = Math.PI*2;
  const clamp = (n,a=0,b=1) => Math.max(a,Math.min(b,n));
  const ease = t => 1 - Math.pow(1-clamp(t),3);
  const lerp = (a,b,t) => a+(b-a)*t;
  const random = (() => {let seed=21403;return () => {seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};})();
  const outline = Array.from({length:300},(_,i)=>{
    const t=i/300*TAU;
    return {x:Math.pow(Math.sin(t),3),y:-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/16-.14};
  });
  function inside(x,y){
    let yes=false;
    for(let i=0,j=outline.length-1;i<outline.length;j=i++){
      const a=outline[i],b=outline[j];
      if((a.y>y)!==(b.y>y) && x<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x) yes=!yes;
    }
    return yes;
  }
  function nearEdge(x,y){
    let min=18;
    for(const p of outline){const d=(p.x-x)**2+(p.y-y)**2;if(d<min)min=d;}
    return Math.sqrt(min);
  }
  const points=[];
  const phrases=cfg.phrases.length ? cfg.phrases : ["I love you"];
  // Dua lapisan cembung yang membentuk volume, bukan sekadar bidang datar.
  for(let y=-.9;y<1.02;y+=.055){
    for(let x=-1.01;x<1.02;x+=.077){
      const px=x+(random()-.5)*.045, py=y+(random()-.5)*.022;
      if(!inside(px,py))continue;
      const depth = .045+.28*Math.sqrt(clamp(nearEdge(px,py)/.6));
      for(const side of [-1,1]){
        points.push({
          x:px,y:py,z:side*depth*(.92+random()*.16),
          fromX:(random()-.5)*3.75,fromY:(random()-.5)*3,fromZ:(random()-.5)*2.8,
          delay:random()*.46, size:.8+random()*.4, light:.58+random()*.42,
          phrase:Math.floor(random()*phrases.length),phase:random()*TAU
        });
      }
    }
  }
  const stars=Array.from({length:72},()=>({
    x:(random()-.5)*2.8,y:(random()-.5)*2.5,z:(random()-.5)*1.2,
    phase:random()*TAU,speed:.5+random()*1.4,size:1+random()*4
  }));
  const flecks=Array.from({length:95},()=>({x:random(),y:random(),a:.08+random()*.32,r:.25+random()*.75,phase:random()*TAU}));

  function buildSprites(){
    sprites=phrases.map(word=>{
      const sprite=document.createElement("canvas");
      const s=sprite.getContext("2d");
      const font='400 34px "Segoe UI", Arial, "Noto Sans", sans-serif';
      s.font=font;
      sprite.width=Math.ceil(s.measureText(word).width+34);sprite.height=65;
      s.font=font;s.textBaseline="middle";s.textAlign="center";
      s.shadowColor=state.color;s.shadowBlur=12;s.fillStyle=state.color;
      s.fillText(word,sprite.width/2,sprite.height/2);
      s.shadowBlur=0;s.fillStyle="#fff3fa";s.globalAlpha=.72;
      s.fillText(word,sprite.width/2,sprite.height/2);
      return sprite;
    });
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    const ratio=Math.min(devicePixelRatio||1,2);
    width=rect.width;height=rect.height;
    canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio));
    ctx.setTransform(ratio,0,0,ratio,0,0);
    draw();
  }
  function project(x,y,z,yaw){
    const c=Math.cos(yaw),s=Math.sin(yaw);
    const rx=x*c+z*s, rz=z*c-x*s;
    const tilt=.075;
    const ry=y*Math.cos(tilt)-rz*Math.sin(tilt);
    const zz=y*Math.sin(tilt)+rz*Math.cos(tilt);
    const perspective=4/(4-zz);
    const scale=Math.min(width*.415,height*.43);
    return {x:width/2+rx*scale*perspective,y:height*.485+ry*scale*perspective,z:zz,p:perspective,scale};
  }
  function sparkle(x,y,size,alpha){
    if(alpha<.02)return;
    ctx.save();ctx.globalAlpha=alpha;
    const glow=ctx.createRadialGradient(x,y,0,x,y,size*3.4);
    glow.addColorStop(0,"#fff6fc");glow.addColorStop(.13,state.color);glow.addColorStop(1,"transparent");
    ctx.fillStyle=glow;ctx.fillRect(x-size*3.5,y-size*3.5,size*7,size*7);
    ctx.fillStyle="#fff6fd";
    ctx.beginPath();ctx.moveTo(x-size*2.2,y);ctx.quadraticCurveTo(x-.8,y-.8,x,y-size*2.2);
    ctx.quadraticCurveTo(x+.8,y-.8,x+size*2.2,y);
    ctx.quadraticCurveTo(x+.8,y+.8,x,y+size*2.2);ctx.quadraticCurveTo(x-.8,y+.8,x-size*2.2,y);ctx.fill();
    ctx.restore();
  }
  function draw(){
    if(!width||!height)return;
    ctx.clearRect(0,0,width,height);
    for(const p of flecks){
      ctx.globalAlpha=p.a*(.7+.3*Math.sin(elapsed*.55+p.phase));
      ctx.fillStyle=state.color;ctx.beginPath();ctx.arc(p.x*width,p.y*height,p.r,0,TAU);ctx.fill();
    }
    ctx.globalAlpha=1;
    const intro=clamp(elapsed/cfg.introSeconds);
    const beat=1+.021*Math.sin(elapsed*3.4);
    const visible=points.map(p=>{
      const g=ease((intro-p.delay)/(1-p.delay));
      const pr=project(lerp(p.fromX,p.x*beat,g),lerp(p.fromY,p.y*beat,g),lerp(p.fromZ,p.z,g),angle);
      return {p,pr,g};
    }).sort((a,b)=>a.pr.z-b.pr.z);
    // Urutan kedalaman membuat lapisan tulisan belakang lebih redup.
    for(const {p,pr,g} of visible){
      if(g<.01)continue;
      const front=clamp((p.z*Math.cos(angle)-p.x*Math.sin(angle)+.35)/.7);
      const orientation=clamp(Math.abs(Math.cos(angle))*.65+.35);
      const alpha=clamp((.15+.8*front)*p.light*(.22+.78*g)*(.94+.06*Math.sin(elapsed+p.phase)));
      const sprite=sprites[p.phrase];if(!sprite)continue;
      const fontSize=clamp(pr.scale*.049,7,18)*p.size*pr.p;
      const scale=fontSize/34;
      const sw=sprite.width*scale*orientation,sh=sprite.height*scale;
      ctx.globalAlpha=alpha;
      ctx.drawImage(sprite,pr.x-sw/2,pr.y-sh/2,sw,sh);
    }
    ctx.globalAlpha=1;
    for(const star of stars){
      const p=project(star.x,star.y,star.z,angle*.29);
      const twinkle=Math.pow(.5+.5*Math.sin(elapsed*star.speed*2.4+star.phase),6);
      sparkle(p.x,p.y,star.size*clamp(p.scale/240,.55,1.3),twinkle*.85*intro);
    }
    ctx.globalAlpha=1;
  }
  function tick(now){
    const dt=last?Math.min(.05,(now-last)/1000):0;last=now;
    if(!paused){
      elapsed+=dt;
      if(!drag && elapsed>cfg.introSeconds*.72)angle+=dt*cfg.rotationSpeed;
      if(angle>TAU||angle<-TAU)angle%=TAU;
      draw();
    }
    requestAnimationFrame(tick);
  }
  function toggle(){
    paused=!paused;updatePause();draw();
  }
  function updatePause(){
    $("pause-label").textContent=paused?"Putar":"Jeda";
    $("pause-icon").textContent=paused?"▶":"Ⅱ";
    $("pause").setAttribute("aria-pressed",String(paused));
  }
  function updateContent(){
    $("headline").textContent=state.name?"For "+state.name+".":"For you.";
    $("message").textContent=state.message;
    document.documentElement.style.setProperty("--accent",state.color);
    document.title=state.name?"A Heart for "+state.name:"A Heart for You";
    buildSprites();draw();
  }
  function toast(text){
    clearTimeout(toastTimer);$("toast").textContent=text;$("toast").hidden=false;
    toastTimer=setTimeout(()=>$("toast").hidden=true,4200);
  }
  function startDrag(e){
    if(e.pointerType==="mouse" && e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:false};
  }
  function moveDrag(e){
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(!drag.active){
      if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy))return;
      drag.active=true;canvas.setPointerCapture(e.pointerId);canvas.classList.add("dragging");
    }
    angle+=dx*.009;drag.x=e.clientX;drag.y=e.clientY;draw();
  }
  function endDrag(e){
    if(drag && drag.id===e.pointerId){drag=null;canvas.classList.remove("dragging");}
  }
  canvas.addEventListener("pointerdown",startDrag);
  canvas.addEventListener("pointermove",moveDrag);
  canvas.addEventListener("pointerup",endDrag);
  canvas.addEventListener("pointercancel",endDrag);
  canvas.addEventListener("lostpointercapture",endDrag);
  $("pause").addEventListener("click",toggle);
  $("replay").addEventListener("click",()=>{angle=0;elapsed=0;paused=false;updatePause();draw();});
  $("fullscreen").addEventListener("click",async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
      else toast("Mode layar penuh tidak didukung oleh browser ini.");
    }catch{toast("Mode layar penuh tidak tersedia.");}
  });
  // Musik latar independen dari kontrol jeda animasi.
  const music = $("background-music");
  const musicButton = $("music-toggle");
  let autoStartMusic = cfg.autoplayMusic !== false;
  music.volume = clamp(Number.isFinite(cfg.musicVolume) ? cfg.musicVolume : 0.65);
  function updateMusicButton(){
    const playing = !music.paused;
    const label = playing ? "Matikan musik" : "Nyalakan musik";
    musicButton.setAttribute("aria-pressed",String(playing));
    musicButton.setAttribute("aria-label",label);
    musicButton.title = label;
  }
  async function playMusic(showError){
    try {
      await music.play();
      autoStartMusic = false;
    } catch {
      if(showError) toast("Musik belum dapat diputar. Coba tekan tombol musik kembali.");
    }
    updateMusicButton();
  }
  music.addEventListener("play",updateMusicButton);
  music.addEventListener("pause",updateMusicButton);
  music.addEventListener("error",updateMusicButton);
  musicButton.addEventListener("click",()=>{
    autoStartMusic = false;
    if(music.paused) playMusic(true);
    else music.pause();
  });
  // Banyak browser HP menolak autoplay bersuara sampai pengguna menyentuh halaman.
  document.addEventListener("click",event=>{
    if(autoStartMusic && music.paused && !event.target.closest("#music-toggle")){
      playMusic(false);
    }
  });
  updateMusicButton();
  if(autoStartMusic) playMusic(false);
  updateContent();updatePause();
  new ResizeObserver(resize).observe(canvas);resize();requestAnimationFrame(tick);
})();
