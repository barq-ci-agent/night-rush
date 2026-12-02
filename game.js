(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var canvas=$('c');
var renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:true,powerPreference:'high-performance'});
var lowEnd=(navigator.hardwareConcurrency||4)<=4 && /Android|iPhone|iPad/i.test(navigator.userAgent);
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, lowEnd?1.5:2));

var scene=new THREE.Scene();
var SKY=0x070a1c;
scene.background=new THREE.Color(SKY);
scene.fog=new THREE.Fog(SKY,40,210);
var camera=new THREE.PerspectiveCamera(62,1,0.1,400);
scene.add(new THREE.HemisphereLight(0x6f86ff,0x151020,0.9));
var moon=new THREE.DirectionalLight(0x9db4ff,0.7);moon.position.set(-20,40,10);scene.add(moon);
var headL=new THREE.PointLight(0xfff2cc,1.1,38);scene.add(headL);

var LANES=[-3.6,-1.2,1.2,3.6], ROAD_W=9.8;
var CAR_COLORS=[0xe53935,0x19a8ff,0xffc107,0x00e676,0xab47bc,0xffffff];
var CAR_COST=[0,0,150,300,500,800];

/* ---------- textures ---------- */
function canvasTex(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t}
var roadTex=canvasTex(256,512,function(g,w,h){
  g.fillStyle='#14161f';g.fillRect(0,0,w,h);
  for(var i=0;i<2500;i++){g.fillStyle='rgba('+(30+Math.random()*30|0)+','+(30+Math.random()*30|0)+','+(40+Math.random()*30|0)+',.35)';g.fillRect(Math.random()*w,Math.random()*h,2,2)}
  g.fillStyle='#f2f2f2';g.fillRect(6,0,6,h);g.fillRect(w-12,0,6,h);
  g.fillStyle='#ffd24a';
  for(var k=1;k<4;k++){var x=k*w/4-3;for(var y=0;y<h;y+=128){g.fillStyle='#d9dde8';g.fillRect(x,y,6,64)}}
});
roadTex.repeat.set(1,40);
var road=new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W,400),new THREE.MeshStandardMaterial({map:roadTex,roughness:.55,metalness:.25}));
road.rotation.x=-Math.PI/2;road.position.z=-150;scene.add(road);
var ground=new THREE.Mesh(new THREE.PlaneGeometry(400,400),new THREE.MeshStandardMaterial({color:0x0b0d16,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.set(0,-0.05,-150);scene.add(ground);
[-1,1].forEach(function(s){var curb=new THREE.Mesh(new THREE.BoxGeometry(.5,.25,400),new THREE.MeshStandardMaterial({color:0x2a2f45}));curb.position.set(s*(ROAD_W/2+.25),.1,-150);scene.add(curb);
 var rail=new THREE.Mesh(new THREE.BoxGeometry(.12,.5,400),new THREE.MeshStandardMaterial({color:0x8892b8,metalness:.8,roughness:.3}));rail.position.set(s*(ROAD_W/2+.9),.55,-150);scene.add(rail)});

/* stars */
(function(){var g=new THREE.BufferGeometry(),p=[];for(var i=0;i<500;i++){p.push((Math.random()-.5)*500,40+Math.random()*120,-Math.random()*380-20)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));scene.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.2,fog:false})))})();

/* ---------- buildings ---------- */
function winTex(rx,ry){var t=canvasTex(128,256,function(g,w,h){g.fillStyle='#0d1020';g.fillRect(0,0,w,h);for(var y=6;y<h;y+=16)for(var x=6;x<w;x+=16){var r=Math.random();g.fillStyle=r<.55?'#10162b':(r<.8?'#ffd98a':(r<.93?'#7fe7ff':'#ff7ab8'));g.fillRect(x,y,9,9)}});t.repeat.set(rx,ry);return t}
var bTypes=[];[[14,22,5],[10,34,4],[16,48,5],[12,64,4]].forEach(function(a,i){var w=a[0],h=a[1],rx=Math.round(w/6),ry=Math.round(h/8);var tx=winTex(rx,ry);bTypes.push({w:w,h:h,mat:new THREE.MeshStandardMaterial({color:0x222740,map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.85,roughness:.8})})});
var buildings=[];var BSEG=34;
function addBuilding(side,z){var t=bTypes[Math.random()*bTypes.length|0];var m=new THREE.Mesh(new THREE.BoxGeometry(t.w,t.h,t.w),t.mat);m.position.set(side*(ROAD_W/2+7+t.w/2+Math.random()*10),t.h/2,z);m.userData.side=side;scene.add(m);buildings.push(m)}
for(var z=20;z>-330;z-=BSEG){addBuilding(-1,z+Math.random()*8);addBuilding(1,z+Math.random()*8)}

/* ---------- lamps ---------- */
var lamps=[];var lampMat=new THREE.MeshBasicMaterial({color:0xffe9a8});var poleMat=new THREE.MeshStandardMaterial({color:0x30354f,metalness:.6,roughness:.5});
function addLamp(side,z){var g=new THREE.Group();var p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,7,6),poleMat);p.position.y=3.5;var a=new THREE.Mesh(new THREE.BoxGeometry(1.6,.1,.1),poleMat);a.position.set(-side*.8,7,0);var l=new THREE.Mesh(new THREE.BoxGeometry(.6,.12,.3),lampMat);l.position.set(-side*1.5,6.92,0);g.add(p,a,l);g.position.set(side*(ROAD_W/2+1.4),0,z);scene.add(g);lamps.push(g)}
for(var z2=10;z2>-330;z2-=22){addLamp(-1,z2);addLamp(1,z2-11)}

/* ---------- cars ---------- */
var wheelGeo=new THREE.CylinderGeometry(.42,.42,.35,14);wheelGeo.rotateZ(Math.PI/2);
var wheelMat=new THREE.MeshStandardMaterial({color:0x0a0a0a,roughness:.9});
var glassMat=new THREE.MeshStandardMaterial({color:0x0c1424,metalness:.9,roughness:.1});
var tailMat=new THREE.MeshBasicMaterial({color:0xff2030});var headMat=new THREE.MeshBasicMaterial({color:0xfff6d0});
function makeCar(color,type){
  var g=new THREE.Group();
  var paint=new THREE.MeshStandardMaterial({color:color,metalness:.4,roughness:.3});
  var long=type==='truck'?6.2:4.3;
  var body=new THREE.Mesh(new THREE.BoxGeometry(1.9,.7,long),paint);body.position.y=.65;g.add(body);
  var hood=new THREE.Mesh(new THREE.BoxGeometry(1.8,.25,long*.3),paint);hood.position.set(0,.95,-long*.33);hood.rotation.x=.12;g.add(hood);
  if(type==='truck'){var cab=new THREE.Mesh(new THREE.BoxGeometry(1.9,1.3,1.7),paint);cab.position.set(0,1.5,-long/2+1.1);g.add(cab);
    var box=new THREE.Mesh(new THREE.BoxGeometry(2,1.9,3.9),new THREE.MeshStandardMaterial({color:0xcfd4e0,roughness:.7}));box.position.set(0,1.7,1.0);g.add(box)}
  else{var cab2=new THREE.Mesh(new THREE.BoxGeometry(1.6,.6,long*.42),glassMat);cab2.position.set(0,1.28,.2);g.add(cab2);
    var roof=new THREE.Mesh(new THREE.BoxGeometry(1.55,.12,long*.36),paint);roof.position.set(0,1.62,.2);g.add(roof);
    if(type==='sport'){var sp=new THREE.Mesh(new THREE.BoxGeometry(1.9,.08,.5),paint);sp.position.set(0,1.45,long/2-.1);g.add(sp)}}
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(a){var w=new THREE.Mesh(wheelGeo,wheelMat);w.position.set(a[0]*.98,.42,a[1]*long*.32);g.add(w)});
  [-1,1].forEach(function(s){var t=new THREE.Mesh(new THREE.BoxGeometry(.5,.18,.08),tailMat);t.position.set(s*.62,.78,long/2+.02);g.add(t);
    var h=new THREE.Mesh(new THREE.BoxGeometry(.45,.18,.08),headMat);h.position.set(s*.62,.78,-long/2-.02);g.add(h)});
  g.userData.len=long;g.userData.wheels=g.children.filter(function(c){return c.geometry===wheelGeo});
  return g}

var player=makeCar(CAR_COLORS[0],'sport');scene.add(player);
var carLight=new THREE.PointLight(0xaec8ff,1.4,16);carLight.position.set(0,4,5);player.add(carLight);
var glow=new THREE.Mesh(new THREE.PlaneGeometry(2.6,6),new THREE.MeshBasicMaterial({color:0x19e3ff,transparent:true,opacity:0,depthWrite:false}));glow.rotation.x=-Math.PI/2;glow.position.set(0,.06,2);player.add(glow);
var flameL=new THREE.Mesh(new THREE.ConeGeometry(.25,1.8,8),new THREE.MeshBasicMaterial({color:0x6bd6ff,transparent:true,opacity:0}));flameL.rotation.x=-Math.PI/2;flameL.position.set(.5,.6,3.1);
var flameR=flameL.clone();flameR.position.x=-.5;player.add(flameL,flameR);

/* ---------- state ---------- */
var save=JSON.parse(localStorage.getItem('nightrush')||'{}');
save.best=save.best||0;save.coins=save.coins||0;save.owned=save.owned||[0,1];save.color=save.color==null?0:save.color;save.deaths=save.deaths||0;save.mute=!!save.mute;
function persist(){localStorage.setItem('nightrush',JSON.stringify(save))}
var state='menu',speed=0,dist=0,coinsRun=0,lane=1,targetX=LANES[1],nitro=1,nitroOn=false,revived=false,shake=0,time=0;
var traffic=[],coinsArr=[],spawnT=0,coinT=0;
var BASE=26,MAXS=62;

function setColor(i){save.color=i;persist();player.children[0].material.color.setHex(CAR_COLORS[i]);player.children[1].material.color.setHex(CAR_COLORS[i]);player.children.forEach(function(c){if(c.material&&c.material.metalness===.4)c.material.color.setHex(CAR_COLORS[i])})}
function buildGarage(){var el=$('garage');el.innerHTML='';CAR_COLORS.forEach(function(c,i){var d=document.createElement('div');var owned=save.owned.indexOf(i)>=0;d.className='sw'+(save.color===i?' on':'')+(owned?'':' lock');d.style.background='#'+('000000'+c.toString(16)).slice(-6);d.title=owned?'':CAR_COST[i]+' عملة';if(!owned)d.textContent='🔒';d.style.fontSize='16px';d.style.lineHeight='32px';
  d.onclick=function(){if(save.owned.indexOf(i)<0){if(save.coins>=CAR_COST[i]){save.coins-=CAR_COST[i];save.owned.push(i);}else{$('coinTotal').textContent='محتاج '+CAR_COST[i]+' عملة لفتح اللون ده';return}}setColor(i);persist();buildGarage();menuInfo()};el.appendChild(d)})}
function menuInfo(){$('best').textContent=save.best;$('coinTotal').textContent='🪙 '+save.coins+' عملة (افتح ألوان جديدة)'}

/* ---------- audio ---------- */
var AC=null,eng=null,engG=null;
function audioInit(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();eng=AC.createOscillator();eng.type='sawtooth';engG=AC.createGain();engG.gain.value=0;var f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=500;eng.connect(f);f.connect(engG);engG.connect(AC.destination);eng.start()}catch(e){AC=null}}
function beep(freq,dur,type,vol){if(!AC||save.mute)return;var o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=freq;g.gain.value=vol||.12;g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);o.connect(g);g.connect(AC.destination);o.start();o.stop(AC.currentTime+dur)}
function crashSound(){if(!AC||save.mute)return;var n=AC.sampleRate*.5|0,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);var s=AC.createBufferSource();s.buffer=b;var g=AC.createGain();g.gain.value=.5;s.connect(g);g.connect(AC.destination);s.start()}
function updAudio(){if(!AC)return;var on=state==='play'&&!save.mute;engG.gain.value=on?.05+.04*(speed/MAXS):0;eng.frequency.value=55+speed*2.4+(nitroOn?25:0)}

/* ---------- gameplay ---------- */
function reset(){traffic.forEach(function(t){scene.remove(t.m)});coinsArr.forEach(function(c){scene.remove(c.m)});traffic=[];coinsArr=[];speed=BASE;dist=0;coinsRun=0;lane=1;targetX=LANES[1];player.position.set(LANES[1],0,0);player.rotation.set(0,0,0);nitro=1;spawnT=0;coinT=0;revived=false;nitroOn=false;shake=0}
var tTypes=['sedan','sedan','sport','truck','sedan'];
var tColors=[0x8d99ae,0xd90429,0x2b9348,0xf4a261,0x3a86ff,0xb5179e,0x111111,0xeeeeee];
function spawnRow(){
  var free=[0,1,2,3].sort(function(){return Math.random()-.5});var n=Math.random()<.35?2:1;if(speed>45&&Math.random()<.25)n=3;
  for(var i=0;i<n;i++){var l=free[i];var type=tTypes[Math.random()*tTypes.length|0];var m=makeCar(tColors[Math.random()*tColors.length|0],type);m.rotation.y=0;m.position.set(LANES[l],0,-190-Math.random()*20);
    var s=type==='truck'?BASE*.55:BASE*(.6+Math.random()*.25);scene.add(m);traffic.push({m:m,s:s,l:l,len:m.userData.len,passed:false})}
  var tryCoins=Math.random()<.5;if(tryCoins){var cl=free[3];for(var k=0;k<5;k++)addCoin(cl,-190-k*5)}}
var coinGeo=new THREE.CylinderGeometry(.5,.5,.12,18);coinGeo.rotateX(Math.PI/2);var coinMat=new THREE.MeshStandardMaterial({color:0xffc400,emissive:0xff9a00,emissiveIntensity:.8,metalness:.9,roughness:.2});
function addCoin(l,z){var m=new THREE.Mesh(coinGeo,coinMat);m.position.set(LANES[l],1.1,z);scene.add(m);coinsArr.push({m:m})}
function pop(t){var p=$('pop');p.textContent=t;p.style.opacity=1;clearTimeout(pop.t);pop.t=setTimeout(function(){p.style.opacity=0},700)}
function move(d){if(state!=='play')return;lane=Math.max(0,Math.min(3,lane+d));targetX=LANES[lane];beep(d>0?420:380,.06,'square',.04)}
function startGame(){audioInit();if(AC&&AC.state==='suspended')AC.resume();reset();state='play';$('menu').classList.remove('show');$('over').classList.remove('show');$('hud').style.display='flex';$('nitroWrap').style.display='block';$('nitroBtn').style.display='block';$('muteBtn').style.display='block';Ads.showBanner(false)}
function crash(){state='over';shake=1;crashSound();navigator.vibrate&&navigator.vibrate(200);save.deaths++;var sc=Math.floor(dist/3)+coinsRun*10;if(sc>save.best)save.best=sc;save.coins+=coinsRun;persist();
  $('hud').style.display='none';$('nitroWrap').style.display='none';$('nitroBtn').style.display='none';
  setTimeout(function(){$('fScore').textContent=sc;$('fBest').textContent='أفضل نتيجة: '+save.best+' · عملات الجولة: '+coinsRun;$('reviveBtn').style.display=revived?'none':'block';$('over').classList.add('show');Ads.showBanner(true);
    if(save.deaths%Ads.cfg.interstitialEveryNDeaths===0){Ads.showInterstitial(function(){})}},650)}
function score(){return Math.floor(dist/3)+coinsRun*10}
$('playBtn').onclick=startGame;$('retryBtn').onclick=startGame;
$('menuBtn').onclick=function(){$('over').classList.remove('show');$('menu').classList.add('show');state='menu';menuInfo();buildGarage()};
$('reviveBtn').onclick=function(){Ads.showRewarded(function(ok){if(!ok)return;revived=true;traffic.forEach(function(t){if(t.m.position.z>-30&&t.m.position.z<30){scene.remove(t.m);t.dead=true}});traffic=traffic.filter(function(t){return!t.dead});save.deaths=Math.max(0,save.deaths-1);state='play';$('over').classList.remove('show');$('hud').style.display='flex';$('nitroWrap').style.display='block';$('nitroBtn').style.display='block';Ads.showBanner(false);speed=BASE+10;shake=0;pop('كمّل! 🔥')})};
$('muteBtn').onclick=function(){save.mute=!save.mute;persist();$('muteBtn').textContent=save.mute?'🔇':'🔊'};$('muteBtn').textContent=save.mute?'🔇':'🔊';

/* input */
addEventListener('keydown',function(e){var k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')move(-1);else if(k==='ArrowRight'||k==='d'||k==='D')move(1);else if(k===' '||k==='ArrowUp'||k==='Shift'){nitroOn=true;e.preventDefault()}else if(k==='Enter'&&state!=='play'){startGame()}});
addEventListener('keyup',function(e){if(e.key===' '||e.key==='ArrowUp'||e.key==='Shift')nitroOn=false});
var tx=null;
canvas.addEventListener('touchstart',function(e){var t=e.changedTouches[0];tx={x:t.clientX,t:Date.now(),done:false};e.preventDefault()},{passive:false});
canvas.addEventListener('touchmove',function(e){if(!tx||tx.done)return;var t=e.changedTouches[0];var dx=t.clientX-tx.x;if(Math.abs(dx)>28){move(dx>0?1:-1);tx.done=true}e.preventDefault()},{passive:false});
canvas.addEventListener('touchend',function(e){if(tx&&!tx.done){var t=e.changedTouches[0];move(t.clientX>innerWidth/2?1:-1)}tx=null;e.preventDefault()},{passive:false});
canvas.addEventListener('mousedown',function(e){if(e.pointerType==='touch')return;});
var nb=$('nitroBtn');['touchstart','mousedown'].forEach(function(ev){nb.addEventListener(ev,function(e){nitroOn=true;e.preventDefault();e.stopPropagation()},{passive:false})});['touchend','touchcancel','mouseup','mouseleave'].forEach(function(ev){nb.addEventListener(ev,function(e){nitroOn=false;e.preventDefault()},{passive:false})});

function resize(){var w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w/h<.8?78:(w/h<1.2?68:60);camera.updateProjectionMatrix()}
addEventListener('resize',resize);resize();

var last=performance.now(),camFov=0;
function loop(now){requestAnimationFrame(loop);var dt=Math.max(0,Math.min(.05,(now-last)/1000));if(window.__ff)dt=state==='play'?.004:.05;last=now;time+=dt;
  var playing=state==='play';
  if(playing){
    var boost=(nitroOn&&nitro>0.02);
    var target=Math.min(MAXS,BASE+dist/55);
    speed+=(target-speed)*Math.min(1,dt*.6);
    var eff=speed*(boost?1.45:1);
    if(boost)nitro=Math.max(0,nitro-dt*.28);else nitro=Math.min(1,nitro+dt*.02);
    dist+=eff*dt;
    spawnT-=eff*dt;if(spawnT<=0){spawnRow();spawnT=Math.max(16,34-speed*.25)+Math.random()*10}
    // player lateral
    var px=player.position.x;player.position.x+=(targetX-px)*Math.min(1,dt*11);player.rotation.y=-(targetX-player.position.x)*.09;player.rotation.z=(targetX-player.position.x)*.03;
    // traffic
    for(var i=traffic.length-1;i>=0;i--){var t=traffic[i];t.m.position.z+=(eff-t.s)*dt;
      var dz=t.m.position.z,dx=Math.abs(t.m.position.x-player.position.x);
      if(dx<1.75&&Math.abs(dz)<(t.len/2+2.0)){crash();break}
      if(!t.passed&&dz>2.2){t.passed=true;if(dx<3.0&&dx>=1.75){nitro=Math.min(1,nitro+.12);coinsRun+=0;dist+=30;pop('قريبة! +');beep(900,.08,'triangle',.08)}}
      if(dz>14){scene.remove(t.m);traffic.splice(i,1)}}
    for(var j=coinsArr.length-1;j>=0;j--){var c=coinsArr[j];c.m.position.z+=eff*dt;c.m.rotation.y+=dt*4;
      if(Math.abs(c.m.position.z)<1.8&&Math.abs(c.m.position.x-player.position.x)<1.5){scene.remove(c.m);coinsArr.splice(j,1);coinsRun++;nitro=Math.min(1,nitro+.04);beep(1250,.09,'sine',.1);continue}
      if(c.m.position.z>10){scene.remove(c.m);coinsArr.splice(j,1)}}
    $('score').textContent=score();$('speed').textContent=Math.round(eff*3.2)+' km/h';$('coins').textContent=coinsRun;$('nitro').style.width=(nitro*100)+'%';
    var f=boost?1:0;glow.material.opacity+=(f*.35-glow.material.opacity)*.2;flameL.material.opacity=flameR.material.opacity=f*.85;flameL.scale.y=flameR.scale.y=.8+Math.random()*.5;
    scrollWorld(eff*dt);
    player.userData.wheels.forEach(function(w){w.rotation.x-=eff*dt*2.2});
  }else if(state==='menu'||state==='over'){
    scrollWorld((state==='menu'?10:0)*dt);player.position.x+=((state==='menu'?0:player.position.x)-player.position.x)*.05;
    if(state==='menu'){player.rotation.y=Math.sin(time*.6)*.35}
    glow.material.opacity=0;flameL.material.opacity=flameR.material.opacity=0;
  }
  // camera
  var boostNow=playing&&nitroOn&&nitro>0.02;
  var fovT=(w2()<.8?78:(w2()<1.2?68:60))+(playing?(speed-BASE)*.25:0)+(boostNow?10:0);camFov+=(fovT-(camFov||fovT))*.08;if(!camFov)camFov=fovT;camera.fov=camFov;camera.updateProjectionMatrix();
  var cx=player.position.x*.55,sh=shake>0?(Math.random()-.5)*shake*.5:0;shake=Math.max(0,shake-dt*1.6);
  if(state==='menu'){camera.position.set(Math.sin(time*.4)*3,2.2,7.5);camera.lookAt(0,1,0)}
  else{var back=w2()<.8?9.5:7.6;camera.position.set(cx+sh,3.5+sh,back);camera.lookAt(cx*.8,1.1,-14)}
  headL.position.set(player.position.x,2.2,-5);
  updAudio();
  renderer.render(scene,camera)}
function w2(){return innerWidth/innerHeight}
function scrollWorld(d){roadTex.offset.y-=d/10;
  buildings.forEach(function(b){b.position.z+=d*1.0;if(b.position.z>40){b.position.z-=BSEG*10+Math.random()*10;}});
  lamps.forEach(function(l){l.position.z+=d;if(l.position.z>14)l.position.z-=330})}
roadTex.offset.y=0;
// road texture runs toward camera: plane rotated -90deg so +offset moves texture along -z; flip sign
var _sw=scrollWorld;scrollWorld=function(d){_sw(d);};
setColor(save.color);buildGarage();menuInfo();Ads.showBanner(true);
$('load').style.display='none';
requestAnimationFrame(loop);
if(location.hash==='#fast'){window.__ff=1}
if(location.hash==='#play'||location.hash==='#fast'){state='play';startGame();}
if(location.hash==='#demo'||location.hash==='#over'){window.__ff=1;startGame();
 [[0,-22,'sedan'],[2,-34,'truck'],[3,-16,'sport'],[1,-48,'sedan']].forEach(function(a,i){var m=makeCar(tColors[i+1],a[2]);m.position.set(LANES[a[0]],0,a[1]);scene.add(m);traffic.push({m:m,s:BASE*.5,l:a[0],len:m.userData.len,passed:false})});
 for(var k=0;k<6;k++)addCoin(1,-8-k*5);
 if(location.hash==='#over'){traffic.forEach(function(t){scene.remove(t.m)});traffic=[];dist=5200;coinsRun=14;save.best=Math.max(save.best,0);crash();}}
window.__nr={state:function(){return state},start:startGame};
})();
