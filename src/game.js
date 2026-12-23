// Sky Courier — Mega Mendung Run
// Lively courier kid on a paper plane over a moving Cirebon skyline:
// animated mega mendung waves, parallax clouds, birds, changing weather
// (sunny / cloudy / rain / rainbow / sunset), wind effects, expressions,
// celebration + character voice. Loop: start -> play -> end -> score -> reset.
const c=document.getElementById('game'),x=c.getContext('2d'),L=window.GameLogic;
let s=L.createGame(Date.now()%100000),player={x:180,y:270,r:26,vx:0,vy:0,squash:1,tilt:0},items=[],orbs=[],keys={},last=0,spawn=0,trauma=0,hitStop=0,muted=false,audio=null,particles=[],bossShot=0,bossTimer=0,bossFlash=0,invuln=0,ended=false;
let birds=[],birdTimer=1.5,confetti=[],windLines=[],hurtT=0,happyT=0,lastWeather='',weatherToast=0,celebrateT=0,trailT=0,scrollX=0;
let paused=false,frozenT=0,hudT=0,stats=null,gameRng=Math.random,drag=null,padPrev={},toastT=0;
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
if(!CanvasRenderingContext2D.prototype.roundRect){CanvasRenderingContext2D.prototype.roundRect=function(a,b,w,h,r){r=Math.min(r,w/2,h/2);this.moveTo(a+r,b);this.arcTo(a+w,b,a+w,b+h,r);this.arcTo(a+w,b+h,a,b+h,r);this.arcTo(a,b+h,a,b,r);this.arcTo(a,b,a+w,b,r);this.closePath();return this}}
const skyGrads={},sunGrads={};let orbGrad=null;
function skyGrad(w){if(!skyGrads[w.id]){const g=x.createLinearGradient(0,0,0,540);g.addColorStop(0,w.sky[0]);g.addColorStop(.62,w.sky[1]);g.addColorStop(1,w.sky[2]);skyGrads[w.id]=g}return skyGrads[w.id]}
function showToast(txt,secs=2.4){const el=$('toast');el.textContent=txt;el.hidden=false;toastT=secs}
function updateHUD(){ $('score').textContent='⭐ '+s.score;
 $('lives').textContent='♥'.repeat(Math.max(0,s.lives))||'—';
 const tl=Math.ceil(s.timeLeft);$('time').textContent=tl;$('time').className=tl<=10&&s.state==='playing'?'danger':'';
 const f=$('timeFill');f.style.width=Math.max(0,s.timeLeft/L.GAME_SECONDS*100)+'%';f.className=tl<=10&&s.state==='playing'?'danger':'';
 const cb=$('combo');cb.hidden=!(s.combo>1);if(s.combo>1)cb.textContent='🔥 Combo x'+s.combo;
 $('bossInfo').textContent=s.bossDefeated?'👹 Bos tumbang!':L.bossActive(s)?'👹 Bos HP '+s.bossHp+'/'+L.BOSS_HP:s.elapsed>=L.BOSS_START?'👹 Bos!':'👹 Bos '+Math.max(0,Math.ceil(L.BOSS_START-s.elapsed))+'d lagi';
 $('best').textContent='Best '+Math.max(store.get('skyBest',0),s.score)}
function setPanel(show){$('panel').style.display=show?'':'none'}
function togglePause(force){if(s.state!=='playing')return;paused=force!==undefined?force:!paused;
 $('pausePanel').hidden=!paused;$('pauseBtn').hidden=paused;$('hud').style.visibility=paused?'hidden':'';
 if(paused){keys={};drag=null;if('speechSynthesis' in window)speechSynthesis.cancel();beep(440,.07)}
 else beep(660,.07)}
function toMenu(){paused=false;$('pausePanel').hidden=true;$('pauseBtn').hidden=true;
 s=L.createGame(Date.now()%100000);items=[];orbs=[];particles=[];confetti=[];ended=false;keys={};
 $('title').textContent='SKY COURIER';$('subtitle').textContent='Mega Mendung Run · 60 detik';
 $('howto').hidden=false;$('result').hidden=true;$('board').hidden=true;$('resetBoard').hidden=true;
 $('start').textContent='▶ MULAI TERBANG';setPanel(true);updateHUD()}
const $=id=>document.getElementById(id);
const WEATHERS=[
 {id:'cerah',label:'☀️ Cerah!',sky:['#4db2ec','#bdeaff','#fff3cf'],cloud:'#ffffff',dark:0},
 {id:'berawan',label:'☁️ Berawan',sky:['#6f9fc4','#c3d9e8','#f2ead8'],cloud:'#eef4f8',dark:.12},
 {id:'hujan',label:'🌧️ Hujan — angin mendorong!',sky:['#3d5a78','#7d9bb5','#c9d4d8'],cloud:'#5b7186',dark:.3},
 {id:'pelangi',label:'🌈 Pelangi!',sky:['#57b6ea','#c8f0ff','#fff6d8'],cloud:'#ffffff',dark:0},
 {id:'senja',label:'🌇 Senja di Cirebon',sky:['#3b4a8f','#e2703a','#ffd98a'],cloud:'#f7c8a0',dark:.08}];
function weather(){if(s.state==='over')return WEATHERS[3];if(s.state!=='playing')return WEATHERS[0];return WEATHERS[Math.floor(s.elapsed/12)%WEATHERS.length]}
function beep(f,d=.08,type='sine'){if(muted)return;audio??=new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.type=type;g.gain.setValueAtTime(.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
// Courier voice: young man, cheerful (anak muda lelaki)
function speak(text){if(muted||!('speechSynthesis' in window))return;try{const u=new SpeechSynthesisUtterance(text);u.lang='id-ID';u.pitch=1.05;u.rate=1.08;
 const v=speechSynthesis.getVoices().find(v=>/^id/i.test(v.lang));if(v)u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function start(){paused=false;$('pausePanel').hidden=true;
 s=L.createGame(Date.now()%100000);s.state='playing';gameRng=L.rng(s.seed);
 stats={starPts:0,bossBonus:0,hits:0};
 items=[];orbs=[];particles=[];confetti=[];windLines=[];bossShot=0;bossTimer=1.2;bossFlash=0;invuln=0;trauma=0;hitStop=0;keys={};drag=null;ended=false;hurtT=0;happyT=0;celebrateT=0;lastWeather='';player={x:180,y:270,r:26,vx:0,vy:0,squash:1,tilt:0};spawn=0;
 setPanel(false);$('pauseBtn').hidden=false;$('toast').hidden=true;updateHUD();beep(660,.12);speak('Gas! Antar paketnya!')}
function end(){if(ended)return;ended=true;celebrateT=0;paused=false;$('toast').hidden=true;toastT=0;$('pausePanel').hidden=true;$('pauseBtn').hidden=true;
 const best=Math.max(store.get('skyBest',0),s.score);store.set('skyBest',best);
 const board=store.get('skyBoard',[]);board.push({score:s.score,grade:L.grade(s.score),date:new Date().toISOString().slice(0,10)});
 board.sort((a,b)=>b.score-a.score);const top=board.slice(0,5);store.set('skyBoard',top);
 const st=stats||{starPts:0,bossBonus:0,hits:0};
 const base=s.stars*10,comboBonus=Math.max(0,st.starPts-base);
 const acc=s.stars+st.hits?Math.round(s.stars/(s.stars+st.hits)*100):100;
 $('title').textContent='GAME OVER · GRADE '+L.grade(s.score);
 $('subtitle').textContent='Skor akhir '+s.score+(s.bossDefeated?' · 👹 Paksi Naga Liman tumbang!':'');
 $('howto').hidden=true;
 const r=$('result');r.hidden=false;
 r.innerHTML='⭐ Bintang '+s.stars+' = <b>'+base+'</b> · 🔥 Bonus combo <b>+'+comboBonus+'</b> (terbaik x'+s.bestCombo+')'+
  (st.bossBonus?' · 👹 Bonus bos <b>+'+st.bossBonus+'</b>':'')+
  '<br>♥ Sisa nyawa '+Math.max(0,s.lives)+' · 🎯 Akurasi '+acc+'% · Best <b>'+best+'</b>';
 const b=$('board');b.hidden=false;
 b.innerHTML='<b>🏆 Papan Skor</b><br>'+top.map((e,i)=>(i+1)+'. '+e.score+' · Grade '+e.grade+' · '+e.date).join('<br>');
 $('resetBoard').hidden=false;$('start').textContent='▶ MAIN LAGI — PEMAIN BERIKUTNYA';setPanel(true);updateHUD();beep(880,.2);
 for(let i=0;i<90;i++)confetti.push({x:Math.random()*960,y:-20-Math.random()*220,vx:(Math.random()-.5)*70,vy:90+Math.random()*130,rot:Math.random()*6,vr:(Math.random()-.5)*9,color:['#ffd23f','#e63946','#2a9d8f','#4361ee','#f72585'][i%5]});
 const g=L.grade(s.score);speak(g==='S'?'Luar biasa! Kurir legenda!':g==='A'?'Mantap! Paket terkirim!':g==='B'?'Bagus! Terus semangat!':'Tetap semangat, coba lagi ya!')}
function addItem(){const r=gameRng();items.push({x:1010,y:60+gameRng()*420,r:r<.62?20:34,kind:r<.62?'star':'storm',spin:Math.random()*6,bob:Math.random()*6})}
function burst(px,py,color){for(let i=0;i<14&&particles.length<140;i++)particles.push({x:px,y:py,vx:(Math.random()-.3)*260,vy:(Math.random()-.5)*260,life:.55,color})}
function update(dt,t){ // ambient life runs in every state
 scrollX+=dt*(s.state==='playing'?L.speedAt(s.elapsed)*.55:36);
 birdTimer-=dt;if(birdTimer<=0){birdTimer=2.5+Math.random()*3.5;const by=50+Math.random()*150,n=2+Math.floor(Math.random()*3);
  for(let i=0;i<n;i++)birds.push({x:990+i*34,y:by+Math.abs(i-(n-1)/2)*14,v:120+Math.random()*50,ph:Math.random()*6})}
 if(birds.length>14)birds.length=14;birds.forEach(b=>{b.x-=b.v*dt;b.y+=Math.sin(t/300+b.ph)*14*dt});birds=birds.filter(b=>b.x>-50);
 confetti.forEach(p=>{p.x+=p.vx*dt+Math.sin(t/240+p.rot)*26*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt});confetti=confetti.filter(p=>p.y<580);
 windLines.forEach(w=>{w.x-=w.v*dt});windLines=windLines.filter(w=>w.x>-90);
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt});particles=particles.filter(p=>p.life>0);
 hurtT=Math.max(0,hurtT-dt);happyT=Math.max(0,happyT-dt);weatherToast=Math.max(0,weatherToast-dt);
 if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').hidden=true}
 if(s.state==='over'){celebrateT+=dt;player.y=372+Math.abs(Math.sin(celebrateT*5))*-30;player.x+=(480-player.x)*dt*2;player.tilt=Math.sin(celebrateT*5)*.14;return}
 if(s.state!=='playing'){player.x=300;player.y=270+Math.sin(t/420)*16;player.tilt=Math.sin(t/420+1)*.08;return}
 if(hitStop>0){hitStop-=dt;return}
 s=L.tick(s,dt);if(s.state==='over'){end();return}
 const w=weather();if(w.id!==lastWeather){if(lastWeather)weatherToast=2.2;lastWeather=w.id}
 let ax=((keys.ArrowRight||keys.d)?1:0)-((keys.ArrowLeft||keys.a)?1:0),ay=((keys.ArrowDown||keys.s)?1:0)-((keys.ArrowUp||keys.w)?1:0);
 const pad=pollPad();ax+=pad.x;ay+=pad.y;ax=Math.max(-1,Math.min(1,ax));ay=Math.max(-1,Math.min(1,ay));
 const px=player.x,py=player.y;
 // rain wind gusts push the courier around (gentle, fair)
 const gust=w.id==='hujan'?Math.sin(t/620)*95:(w.id==='pelangi'?Math.sin(t/900)*40:0);
 player.x=Math.max(50,Math.min(760,player.x+ax*430*dt));
 player.y=Math.max(45,Math.min(495,player.y+ay*430*dt+gust*dt));
 if(dt>0){player.vx=(player.x-px)/dt;player.vy=(player.y-py)/dt}
 player.tilt+=((Math.max(-.42,Math.min(.42,player.vy*.00075))+Math.sin(t/380)*.035)-player.tilt)*Math.min(1,dt*7);
 player.squash+=(1-player.squash)*dt*10;
 // wind streaks + sparkle trail
 if(windLines.length<36&&Math.random()<.55)windLines.push({x:980,y:Math.random()*500,v:520+Math.random()*420,len:36+Math.random()*60});
 trailT-=dt;if(trailT<=0){trailT=.05;if(particles.length<140)particles.push({x:player.x-44,y:player.y+8,vx:-150-Math.random()*70,vy:(Math.random()-.5)*36,life:.5,color:'#ffffff'})}
 spawn-=dt;if(spawn<=0){addItem();spawn=Math.max(.38,.85-s.elapsed*.008)}
 const sp=L.speedAt(s.elapsed);items.forEach(i=>{i.x-=sp*dt;i.spin+=dt*3;i.y+=Math.sin(t/340+i.bob)*16*dt});items=items.filter(i=>i.x>-60);
 for(const i of [...items])if(L.collides(player,i)){items.splice(items.indexOf(i),1);
   if(i.kind==='star'){const wasBoss=L.bossActive(s),before=s.score,wasDef=s.bossDefeated;s=L.collect(s);const gained=s.score-before;if(s.bossDefeated&&!wasDef){stats.bossBonus+=L.BOSS_BONUS;stats.starPts+=gained-L.BOSS_BONUS}else stats.starPts+=gained;happyT=.45;if(wasBoss){bossFlash=1;burst(790,210,'#ffd23f');if(s.bossDefeated){showToast('👹 PAKSI NAGA LIMAN TUMBANG +'+L.BOSS_BONUS+'!',3);trauma=1;for(let k=0;k<5;k++)burst(720+Math.random()*160,140+Math.random()*240,'#f59e0b');beep(1046,.4);speak('Bos tumbang! Mantap!')}}player.squash=1.28;burst(i.x,i.y,'#ffd23f');beep(620+s.combo*35,.07)}else if(invuln<=0){s=L.hit(s);stats.hits++;invuln=1;trauma=1;hitStop=.07;hurtT=.7;player.squash=.72;burst(i.x,i.y,'#334155');beep(130,.18,'sawtooth');if(s.state==='over')end()}}
 // Paksi Naga Liman boss phase (final 20s): shoots flame orbs, stars wound it
 if(L.bossActive(s)){if(!s.bossAnnounced){s.bossAnnounced=true;showToast('⚠ PAKSI NAGA LIMAN! Kumpulkan ⭐ buat melukainya!',3);trauma=1;beep(98,.5,'sawtooth');speak('Awas! Paksi Naga Liman!')}
  bossTimer-=dt;if(bossTimer<=0){const a=L.bossAttack(s.seed,bossShot++),bx=788,by=262+Math.sin(s.elapsed*1.7)*52;
   for(let k=0;k<a.spread;k++){const ang=Math.PI+a.angle+(k-(a.spread-1)/2)*0.22;orbs.push({x:bx-120,y:by-40,r:15,vx:Math.cos(ang)*a.speed,vy:Math.sin(ang)*a.speed})}
   bossTimer=Math.max(.55,1.05-(s.elapsed-L.BOSS_START)*.025);beep(220,.15,'square')}}
 bossFlash=Math.max(0,bossFlash-dt*4);invuln=Math.max(0,invuln-dt);
 orbs.forEach(o=>{o.x+=o.vx*dt;o.y+=o.vy*dt});orbs=orbs.filter(o=>o.x>-50&&o.y>-50&&o.y<590);
 for(const o of [...orbs])if(invuln<=0&&L.collides(player,o)){orbs.splice(orbs.indexOf(o),1);s=L.hit(s);stats.hits++;invuln=1;trauma=1;hitStop=.07;hurtT=.7;burst(o.x,o.y,'#f59e0b');beep(130,.18,'sawtooth');if(s.state==='over')end()}
 if(L.bossActive(s)&&invuln<=0&&L.collides(player,{x:788,y:262+Math.sin(s.elapsed*1.7)*52,r:95})){s=L.hit(s);stats.hits++;invuln=1.2;trauma=1;hitStop=.07;hurtT=.7;beep(110,.2,'sawtooth');if(s.state==='over')end()}
 trauma=Math.max(0,trauma-dt*1.6);
 hudT-=dt;if(hudT<=0){hudT=.2;updateHUD()}}
// ---- drawing helpers ----
function cloud(cx,cy,scale,color){x.fillStyle=color;x.beginPath();for(let i=0;i<5;i++){x.arc(cx+i*34*scale,cy-Math.sin(i)*12*scale,(28-Math.abs(i-2)*4)*scale,Math.PI,0)}x.fill();x.fillRect(cx-28*scale,cy-4,190*scale,18*scale)}
function spiral(cx,cy,r,rot,color,lw){x.save();x.translate(cx,cy);x.rotate(rot);x.strokeStyle=color;x.lineWidth=lw;x.lineCap='round';x.beginPath();
 for(let a=0;a<Math.PI*3.4;a+=.18){const rr=r*(1-a/(Math.PI*4.2));const px=Math.cos(a)*rr,py=Math.sin(a)*rr*.72;a?x.lineTo(px,py):x.moveTo(px,py)}x.stroke();x.restore()}
// Cirebon skyline tile: houses, mosque dome+minaret, keraton gate, port crane, tower
const CITY=[['house',70,54],['house',52,74],['dome',96,86],['house',60,48],['gate',110,92],['house',54,66],['minaret',40,128],['house',66,52],['crane',120,104],['house',58,80],['tower',56,110],['house',72,58]];
const CITY_W=CITY.reduce((a,b)=>a+b[1]+14,0);
function drawCity(off,baseY,color,winColor,t){let startX=-((off%CITY_W)+CITY_W)%CITY_W;
 for(let rep=0;rep<2;rep++){let cx=startX+rep*CITY_W;
  for(const[type,w,h]of CITY){const top=baseY-h;x.fillStyle=color;
   if(type==='house'){x.fillRect(cx,top+16,w,h-16);x.beginPath();x.moveTo(cx-4,top+18);x.lineTo(cx+w/2,top-6);x.lineTo(cx+w+4,top+18);x.closePath();x.fill()}
   else if(type==='dome'){x.fillRect(cx,top+30,w,h-30);x.beginPath();x.arc(cx+w/2,top+32,w*.34,Math.PI,0);x.fill();x.fillRect(cx+w/2-2,top-12,4,20);x.beginPath();x.arc(cx+w/2,top-14,5,0,7);x.fill()}
   else if(type==='minaret'){x.fillRect(cx+w/2-9,top+22,18,h-22);x.fillRect(cx+w/2-16,top+34,32,7);x.beginPath();x.moveTo(cx+w/2-13,top+22);x.lineTo(cx+w/2,top-8);x.lineTo(cx+w/2+13,top+22);x.closePath();x.fill()}
   else if(type==='gate'){x.fillRect(cx,top+26,20,h-26);x.fillRect(cx+w-20,top+26,20,h-26);x.fillRect(cx-4,top+12,w+8,18);
    for(let k=0;k<5;k++)x.fillRect(cx+4+k*(w-16)/4,top-2-(k===2?10:0),10,16); // keraton stepped crest
    x.beginPath();x.arc(cx+w/2,baseY,w*.26,Math.PI,0);x.fill()}
   else if(type==='crane'){x.fillRect(cx+14,top+18,10,h-18);x.fillRect(cx+w-30,top+18,10,h-18);x.fillRect(cx,top+8,w,10);
    const sway=Math.sin(t/900+cx)*8;x.strokeStyle=color;x.lineWidth=3;x.beginPath();x.moveTo(cx+w*.62,top+18);x.lineTo(cx+w*.62+sway,top+52);x.stroke();x.fillStyle=color;x.fillRect(cx+w*.62+sway-13,top+52,26,16)}
   else{x.fillRect(cx+6,top+18,w-12,h-18);x.beginPath();x.moveTo(cx,top+20);x.lineTo(cx+w/2,top-10);x.lineTo(cx+w,top+20);x.closePath();x.fill()}
   if(winColor){x.fillStyle=winColor;for(let wy=top+30;wy<baseY-12;wy+=18)for(let wx=cx+9;wx<cx+w-12;wx+=17)if(((wx*7+wy*13)|0)%3)x.fillRect(wx,wy,6,8)}
   cx+=w+14}}}
function drawMegaMendung(t,w){ // living layered cloud waves with spiral curls
 const rows=[{y:462,c:'#7cc4ee',a:9},{y:486,c:'#3f8fd2',a:11},{y:512,c:'#155e9c',a:12}];
 for(let r=0;r<rows.length;r++){const row=rows[r];x.fillStyle=row.c;x.beginPath();x.moveTo(-30,570);
  for(let px=-30;px<=990;px+=14){const py=row.y+Math.sin(px/62+t/520+r*1.9)*row.a;x.lineTo(px,py)}
  x.lineTo(990,570);x.closePath();x.fill();
  x.strokeStyle='#ffffff55';x.lineWidth=3;x.beginPath();
  for(let px=-30;px<=990;px+=14){const py=row.y+Math.sin(px/62+t/520+r*1.9)*row.a;px<0?x.moveTo(px,py):x.lineTo(px,py)}x.stroke();
  for(let i=0;i<6;i++){const sx=((i*190+r*80-scrollX*(.25+r*.16))%1140+1140)%1140-90;
   spiral(sx,row.y+16+Math.sin(t/600+i+r)*4,17-r*2,t/1600*(r%2?-1:1)+i,'#ffffff88',3.4)}}}
function drawCourier(t){const celebrating=s.state==='over',blink=(t%3400)<130;
 x.save();x.translate(player.x,player.y);x.rotate(player.tilt);x.scale(player.squash,2-player.squash);
 // scarf: fluttering segmented ribbon behind the neck
 const flut=6+Math.min(14,Math.abs(player.vy)*.02)+(weather().id==='hujan'?7:0);
 x.fillStyle='#e63946';x.beginPath();x.moveTo(-6,-34);
 for(let i=1;i<=4;i++)x.lineTo(-6-i*15,-34+Math.sin(t/95-i*1.15)*flut+i*2.4);
 for(let i=4;i>=1;i--)x.lineTo(-6-i*15,-24+Math.sin(t/95-i*1.15)*flut+i*2.4);
 x.closePath();x.fill();x.fillStyle='#c1273a';x.fillRect(-12,-38,13,15); // scarf knot band
 // paper plane
 x.fillStyle='#fff';x.strokeStyle='#155e9c';x.lineWidth=4;x.lineJoin='round';
 x.beginPath();x.moveTo(56,2);x.lineTo(-42,-26);x.lineTo(-20,2);x.lineTo(-42,32);x.closePath();x.fill();x.stroke();
 x.strokeStyle='#bcd9f2';x.lineWidth=2.4;x.beginPath();x.moveTo(56,2);x.lineTo(-20,2);x.stroke();
 x.fillStyle='#ffd23f';x.beginPath();x.moveTo(56,2);x.lineTo(30,-4);x.lineTo(32,8);x.closePath();x.fill(); // golden nose
 // dangling legs kicking
 const kick=Math.sin(t/150)*7;
 x.strokeStyle='#2b50aa';x.lineWidth=8;x.lineCap='round';
 x.beginPath();x.moveTo(-2,-4);x.quadraticCurveTo(4,12,10+kick*.4,20+kick);x.stroke();
 x.beginPath();x.moveTo(-14,-2);x.quadraticCurveTo(-10,13,-4-kick*.4,21-kick);x.stroke();
 x.fillStyle='#e63946';x.beginPath();x.arc(12+kick*.4,21+kick,5.4,0,7);x.fill();x.beginPath();x.arc(-2-kick*.4,22-kick,5.4,0,7);x.fill(); // shoes
 // body leaning into the flight
 x.save();x.translate(-6,-8);x.rotate(player.tilt*.55);
 x.fillStyle='#ffb703';x.beginPath();x.ellipse(0,-14,13,17,.18,0,7);x.fill(); // jacket
 x.fillStyle='#fb8500';x.fillRect(-13,-6,26,6); // belt
 // satchel with letter
 x.fillStyle='#8a5a2b';x.fillRect(-24,-18,15,13);x.fillStyle='#fff';x.fillRect(-22,-23,11,8);
 x.strokeStyle='#155e9c';x.lineWidth=1.6;x.strokeRect(-22,-23,11,8);
 // arms: holding on, or up celebrating / waving
 x.strokeStyle='#f2b183';x.lineWidth=7;
 if(celebrating){const wv=Math.sin(t/110)*6;
  x.beginPath();x.moveTo(6,-24);x.quadraticCurveTo(20,-40,26+wv,-54);x.stroke();
  x.beginPath();x.moveTo(-8,-24);x.quadraticCurveTo(-22,-38,-28-wv,-52);x.stroke()}
 else{x.beginPath();x.moveTo(8,-20);x.quadraticCurveTo(20,-12,30,-4+Math.sin(t/200)*2);x.stroke();
  x.beginPath();x.moveTo(-10,-20);x.quadraticCurveTo(-20,-12,-16,-2);x.stroke()}
 // head
 x.fillStyle='#f2b183';x.beginPath();x.arc(2,-44,15,0,7);x.fill();
 x.fillStyle='#f7c59f';x.beginPath();x.arc(-12,-42,4.4,0,7);x.fill(); // ear
 // hair spikes fluttering in the wind
 x.fillStyle='#33241a';x.beginPath();x.moveTo(-13,-50);
 for(let i=0;i<5;i++){const hx=-13+i*7.4,hy=-58-Math.sin(i*1.2)*3+Math.sin(t/85+i*1.4)*2.6;x.lineTo(hx+2,hy);x.lineTo(hx+6,-52)}
 x.quadraticCurveTo(4,-46,-13,-50);x.closePath();x.fill();
 // face: expressions
 x.strokeStyle='#33241a';x.fillStyle='#33241a';x.lineWidth=2.2;x.lineCap='round';
 if(hurtT>0){ // >_< dizzy
  for(const ex of[-3,10]){x.beginPath();x.moveTo(ex-3,-48);x.lineTo(ex+3,-44);x.moveTo(ex+3,-48);x.lineTo(ex-3,-44);x.stroke()}
  x.beginPath();x.arc(4,-34,3.6,0,7);x.stroke();
  spiral(-16,-62,6,t/300,'#ffd23f',2);spiral(22,-64,5,-t/300,'#ffd23f',2)}
 else if(happyT>0||celebrating){ // ^ ^ joyful
  for(const ex of[-3,10]){x.beginPath();x.arc(ex,-43,3.6,Math.PI*1.08,Math.PI*1.92);x.stroke()}
  x.beginPath();x.arc(4,-37,5.4,.15*Math.PI,.85*Math.PI);x.closePath();x.fillStyle='#8a3b2e';x.fill();
  x.fillStyle='#ff9e9e88';x.beginPath();x.arc(-8,-38,4,0,7);x.fill();x.beginPath();x.arc(15,-38,4,0,7);x.fill()}
 else{ // focused flying, blinking
  if(blink){for(const ex of[-3,10]){x.beginPath();x.moveTo(ex-3,-45);x.lineTo(ex+3,-45);x.stroke()}}
  else{for(const ex of[-3,10]){x.beginPath();x.arc(ex,-45,2.5,0,7);x.fill()}}
  if(L.bossActive(s)){x.beginPath();x.moveTo(-7,-51);x.lineTo(1,-48.4);x.moveTo(14,-51);x.lineTo(6,-48.4);x.stroke()} // determined brows
  x.beginPath();x.arc(4,-38,4.6,.2*Math.PI,.8*Math.PI);x.stroke()}
 x.restore();x.restore()}
function draw(t){x.save();const sh=L.shakeAt(trauma,0)*11;x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 const w=weather();x.fillStyle=skyGrad(w);x.fillRect(-30,-30,1020,600);
 // sun / setting sun with slow rays
 const sunY=w.id==='senja'?330:92,sunX=842;
 if(w.id!=='hujan'){x.save();x.translate(sunX,sunY);x.rotate(t/9000);x.fillStyle='#ffd23f55';
  for(let i=0;i<8;i++){x.rotate(Math.PI/4);x.beginPath();x.moveTo(0,-16);x.lineTo(9,-64);x.lineTo(-9,-64);x.closePath();x.fill()}x.restore();
  const sk=w.id==='senja'?'senja':'day';if(!sunGrads[sk]){const sg=x.createRadialGradient(sunX,sunY,4,sunX,sunY,44);sg.addColorStop(0,'#fff7cc');sg.addColorStop(1,sk==='senja'?'#ff8c42':'#ffd23f');sunGrads[sk]=sg}
  x.fillStyle=sunGrads[sk];x.beginPath();x.arc(sunX,sunY,w.id==='senja'?40:32,0,7);x.fill()}
 if(w.id==='pelangi'){x.lineWidth=13;['#ef476f','#ffd166','#06d6a0','#118ab2'].forEach((col,i)=>{
   x.strokeStyle=col+'bb';x.beginPath();x.arc(480,520,430-i*14,Math.PI*1.12,Math.PI*1.88);x.stroke()})}
 // parallax clouds (far small, near big) + decorative mega mendung spirals
 for(let i=0;i<6;i++)cloud(((i*230-scrollX*.14)%1200+1200)%1200-120,44+i*36,.5,w.cloud+'99');
 for(let i=0;i<4;i++)spiral(((i*330-scrollX*.2)%1250+1250)%1250-110,120+i*74,26,t/2400*(i%2?-1:1),'#155e9c33',5);
 for(let i=0;i<5;i++)cloud(((i*280-scrollX*.34)%1250+1250)%1250-130,66+i*66,.85,w.cloud+'dd');
 // birds flapping across
 x.strokeStyle='#274156';x.lineWidth=3;x.lineCap='round';
 for(const b of birds){const f=Math.sin(t/95+b.ph)*7;x.beginPath();
  x.moveTo(b.x-13,b.y-f);x.quadraticCurveTo(b.x-4,b.y+3,b.x,b.y);x.quadraticCurveTo(b.x+4,b.y+3,b.x+13,b.y-f);x.stroke()}
 // Cirebon skyline, two parallax layers
 drawCity(scrollX*.3,486,w.id==='senja'?'#5b3a6e88':'#7fb6d988',null,t);
 drawCity(scrollX*.62,512,w.id==='senja'?'#33244d':'#2e6ea6',w.id==='senja'||w.id==='hujan'?'#ffd98a':'#ffffff66',t);
 drawMegaMendung(t,w);
 if(w.dark){x.fillStyle=`rgba(20,34,52,${w.dark})`;x.fillRect(-30,-30,1020,600)}
 // wind streaks
 x.strokeStyle='#ffffff88';x.lineWidth=2.6;x.lineCap='round';
 for(const wl of windLines){x.beginPath();x.moveTo(wl.x,wl.y);x.lineTo(wl.x+wl.len,wl.y+3);x.stroke()}
 for(const i of items){if(i.kind==='star'){x.save();x.translate(i.x,i.y);x.rotate(i.spin);x.fillStyle='#ffd23f';x.strokeStyle='#b77900';x.lineWidth=2.4;x.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5,r=k%2?9:21;x[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.stroke();
   x.fillStyle='#fff7cc';x.beginPath();x.arc(0,0,4.6,0,7);x.fill();x.restore()}
  else{cloud(i.x-62,i.y,.72,'#334155');spiral(i.x,i.y+2,15,t/420,'#94a3b8',3);
   x.strokeStyle='#facc15';x.lineWidth=3;x.beginPath();const lx=i.x+Math.sin(t/70+i.bob)*8;
   x.moveTo(lx,i.y+16);x.lineTo(lx-7,i.y+32);x.lineTo(lx+2,i.y+32);x.lineTo(lx-6,i.y+48);x.stroke()}} // storm cloud w/ lightning
 if(L.bossActive(s)||(s.bossDefeated&&s.elapsed>=L.BOSS_START&&s.state==='playing'))drawBoss(t);
 if(!orbGrad){orbGrad=x.createRadialGradient(0,0,2,0,0,20);orbGrad.addColorStop(0,'#fff7cc');orbGrad.addColorStop(.45,'#f59e0b');orbGrad.addColorStop(1,'#dc262600')}
 orbs.forEach(o=>{x.save();x.translate(o.x,o.y);x.fillStyle=orbGrad;x.beginPath();x.arc(0,0,20,0,7);x.fill();x.restore()});
 if(L.bossActive(s)){x.strokeStyle='#dc262655';x.lineWidth=2.5;x.setLineDash([8,8]);x.beginPath();x.arc(788,262+Math.sin(s.elapsed*1.7)*52,95,0,7);x.stroke();x.setLineDash([])}
 particles.forEach(p=>{x.globalAlpha=Math.max(0,p.life*1.8);x.fillStyle=p.color;x.beginPath();x.arc(p.x,p.y,5,0,7);x.fill()});x.globalAlpha=1;
 if(invuln>0&&Math.floor(t/90)%2)x.globalAlpha=.65; // blink while invulnerable
 drawCourier(t);x.globalAlpha=1;
 if(w.id==='hujan'&&s.state==='playing'){x.strokeStyle='#dbeafeaa';x.lineWidth=2;x.lineCap='round';x.beginPath();
  for(let i=0;i<46;i++){const rx=(i*137+t*.55)%1010-25,ry=(i*89+t*1.15)%580-20;x.moveTo(rx,ry);x.lineTo(rx-7,ry+20)}x.stroke()}
 if(weatherToast>0&&s.state==='playing'){x.fillStyle='#071426bb';const label=w.label;x.font='800 21px system-ui';
  const tw=x.measureText(label).width+38;x.beginPath();x.roundRect(480-tw/2,16,tw,40,20);x.fill();
  x.fillStyle='#fff';x.textAlign='center';x.fillText(label,480,43)}
 confetti.forEach(p=>{x.save();x.translate(p.x,p.y);x.rotate(p.rot);x.fillStyle=p.color;x.fillRect(-6,-3.4,12,6.8);x.restore()});
 if(s.state==='ready'||s.state==='over'){x.fillStyle='#07142640';x.fillRect(0,0,960,540)}
 x.restore()}
function pollPad(){let px=0,py=0;try{const gp=navigator.getGamepads&&[...navigator.getGamepads()].find(g=>g&&g.connected);
 if(gp){const dz=v=>Math.abs(v)>.22?v:0;px=dz(gp.axes[0]||0);py=dz(gp.axes[1]||0);
  const b=i=>!!(gp.buttons[i]&&gp.buttons[i].pressed);
  if(b(14))px-=1;if(b(15))px+=1;if(b(12))py-=1;if(b(13))py+=1;
  const edge=i=>{const v=b(i),was=padPrev[i];padPrev[i]=v;return v&&!was};
  if(edge(9))togglePause();
  if(edge(0)){if(paused)togglePause(false);else if(s.state!=='playing')start()}}}catch(e){}
 return{x:px,y:py}}
function loop(ts){const dt=Math.min(.033,(ts-last)/1000||0);last=ts;
 if(paused){draw(frozenT)}else{frozenT=ts;pollPad();update(dt,ts);draw(ts)}
 requestAnimationFrame(loop)}
addEventListener('keydown',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
 if(k==='Escape'||k==='p'){if(s.state==='playing')togglePause();return}
 if(e.key===' '||e.key==='Enter'){if(paused)togglePause(false);else if(s.state!=='playing')start();return}
 keys[k]=true});
addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false});
addEventListener('blur',()=>{keys={};if(s.state==='playing'&&!paused)togglePause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){keys={};if(s.state==='playing'&&!paused)togglePause(true)}});
addEventListener('gamepadconnected',()=>showToast('🎮 Controller terhubung!'));
function canvasPos(e){const r=c.getBoundingClientRect();return{x:(e.clientX-r.left)*960/r.width,y:(e.clientY-r.top)*540/r.height}}
c.addEventListener('pointerdown',e=>{if(s.state!=='playing'||paused)return;const p=canvasPos(e);
 drag={id:e.pointerId,sx:p.x,sy:p.y,px:player.x,py:player.y,touch:e.pointerType!=='mouse'};
 try{c.setPointerCapture(e.pointerId)}catch(err){}});
c.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||s.state!=='playing'||paused)return;const p=canvasPos(e);
 player.x=Math.max(50,Math.min(760,drag.px+(p.x-drag.sx)*1.15));
 player.y=Math.max(45,Math.min(495,drag.py+(p.y-drag.sy)*1.15-(drag.touch?46:0)))});
const endDrag=e=>{if(drag&&e.pointerId===drag.id)drag=null};
c.addEventListener('pointerup',endDrag);c.addEventListener('pointercancel',endDrag);
function setMute(m){muted=m;$('mute').textContent=muted?'🔇 Senyap':'🔊 Suara';$('pauseMuteBtn').textContent=muted?'🔇 SUARA MATI':'🔊 SUARA';
 if(muted&&'speechSynthesis' in window)speechSynthesis.cancel()}
$('start').onclick=start;
$('mute').onclick=()=>setMute(!muted);
$('pauseMuteBtn').onclick=()=>setMute(!muted);
$('pauseBtn').onclick=()=>togglePause(true);
$('resumeBtn').onclick=()=>togglePause(false);
$('restartBtn').onclick=()=>start();
$('menuBtn').onclick=toMenu;
let resetArm=false,resetTimer=0;
$('resetBoard').onclick=()=>{if(!resetArm){resetArm=true;$('resetBoard').textContent='⚠ Tap lagi buat hapus';
  clearTimeout(resetTimer);resetTimer=setTimeout(()=>{resetArm=false;$('resetBoard').textContent='🗑 Reset Skor'},2600);return}
 resetArm=false;store.set('skyBoard',[]);store.set('skyBest',0);$('board').innerHTML='<b>🏆 Papan Skor</b><br>— kosong —';
 $('resetBoard').textContent='🗑 Reset Skor';updateHUD()};
updateHUD();requestAnimationFrame(loop);
// Paksi Naga Liman — original code-drawn boss inspired by Cirebon keraton motif:
// garuda wings (paksi), dragon body (naga), elephant trunk (liman) holding a trisula,
// black-and-gold with flames. Simplified shapes only; no copied artwork.
function drawBoss(t){const bx=788,by=262+Math.sin(s.elapsed*1.7)*52,flap=Math.sin(t/180)*0.18,flash=bossFlash>0.4;
 x.save();x.translate(bx,by);x.scale(.82,.82);if(s.bossDefeated)x.globalAlpha=.25;
 // flames behind
 for(let i=0;i<9;i++){const fx=-90+i*26,fh=90+Math.sin(t/130+i*1.7)*38;x.fillStyle=i%2?'#f59e0bcc':'#dc2626aa';x.beginPath();x.moveTo(fx,120);x.quadraticCurveTo(fx-26,20,fx+Math.sin(t/90+i)*16,-fh);x.quadraticCurveTo(fx+30,30,fx+18,120);x.closePath();x.fill()}
 const ink=flash?'#fff7cc':'#1c1917',gold='#d4a017',cream='#f5e6c4';
 // big wings (paksi): layered feather arcs, flapping
 for(const side of[-1,1]){x.save();x.scale(side,1);x.rotate(-flap*side);
  for(let row=0;row<3;row++){x.fillStyle=row?'#292524':ink;x.strokeStyle=gold;x.lineWidth=2;
   x.beginPath();x.moveTo(10,-40+row*28);
   for(let f=0;f<6;f++){const fx=40+f*26,fy=-150+row*34+f*22;x.quadraticCurveTo(fx,fy-38,fx+34,fy+26);x.quadraticCurveTo(fx+8,fy+8,fx-6,fy+34)}
   x.quadraticCurveTo(60,30,10,10+row*24);x.closePath();x.fill();x.stroke()}
  x.restore()}
 // dragon body (naga): scaled serpent curve + curled tail with lotus tip
 x.fillStyle=ink;x.strokeStyle=gold;x.lineWidth=3;x.beginPath();
 x.moveTo(-70,-30);x.quadraticCurveTo(30,-70,70,0);x.quadraticCurveTo(95,70,30,105);x.quadraticCurveTo(-40,135,-75,80);x.quadraticCurveTo(-95,20,-70,-30);x.closePath();x.fill();x.stroke();
 x.strokeStyle='#57534e';x.lineWidth=2;for(let r=0;r<4;r++)for(let cix=0;cix<5;cix++){x.beginPath();x.arc(-45+cix*26,-15+r*30,13,0.15*Math.PI,0.85*Math.PI);x.stroke()}
 x.strokeStyle=ink;x.lineWidth=17;x.lineCap='round';x.beginPath();x.moveTo(65,85);x.quadraticCurveTo(140,110,128,35);x.quadraticCurveTo(122,-5,150,-28);x.stroke();
 x.strokeStyle=gold;x.lineWidth=2;x.beginPath();x.moveTo(65,85);x.quadraticCurveTo(140,110,128,35);x.stroke();
 x.fillStyle=gold;x.beginPath();x.moveTo(150,-58);x.quadraticCurveTo(132,-28,150,-14);x.quadraticCurveTo(168,-28,150,-58);x.fill(); // lotus tail tip
 // clawed legs
 x.strokeStyle=ink;x.lineWidth=15;for(const lx of[-45,35]){x.beginPath();x.moveTo(lx,95);x.quadraticCurveTo(lx-18,140,lx-30,162);x.stroke();
  x.strokeStyle=cream;x.lineWidth=4;for(let claw=-1;claw<=1;claw++){x.beginPath();x.moveTo(lx-30,162);x.quadraticCurveTo(lx-44+claw*14,178,lx-34+claw*18,190);x.stroke()}x.strokeStyle=ink;x.lineWidth=15}
 // head: dragon face, crown, angry eye, fangs
 x.fillStyle=ink;x.strokeStyle=gold;x.lineWidth=3;x.beginPath();
 x.moveTo(-118,-72);x.quadraticCurveTo(-70,-112,-28,-88);x.quadraticCurveTo(-6,-50,-30,-18);x.quadraticCurveTo(-70,8,-112,-8);x.quadraticCurveTo(-138,-38,-118,-72);x.closePath();x.fill();x.stroke();
 x.fillStyle=gold;x.beginPath();for(let k=0;k<5;k++){const cx=-108+k*19;x.moveTo(cx,-92);x.lineTo(cx+8,-122-(k===2?14:0));x.lineTo(cx+16,-90)}x.closePath();x.fill(); // crown
 x.fillStyle='#fff';x.beginPath();x.arc(-82,-58,10,0,7);x.fill();x.fillStyle='#dc2626';x.beginPath();x.arc(-86,-58,4.5,0,7);x.fill();
 x.strokeStyle=gold;x.lineWidth=5;x.beginPath();x.moveTo(-100,-76);x.lineTo(-64,-66);x.stroke(); // angry brow
 x.fillStyle=cream;for(let k=0;k<4;k++){x.beginPath();const tx=-118+k*17;x.moveTo(tx,-16);x.lineTo(tx+6,2);x.lineTo(tx+12,-16);x.closePath();x.fill()} // fangs
 // elephant trunk (liman) curling up, holding golden trisula
 x.strokeStyle=ink;x.lineWidth=19;x.lineCap='round';x.beginPath();x.moveTo(-104,-46);x.quadraticCurveTo(-158,-70,-146,-128);x.quadraticCurveTo(-140,-158,-116,-166);x.stroke();
 x.strokeStyle='#78716c';x.lineWidth=2;for(let k=0;k<4;k++){x.beginPath();x.arc(-132+k*4,-84-k*22,11,0,7);x.stroke()}
 x.save();x.translate(-116,-166);x.rotate(-0.5);x.strokeStyle=gold;x.lineWidth=6;x.beginPath();x.moveTo(0,66);x.lineTo(0,-66);x.stroke();
 x.lineWidth=5;for(const px of[-24,0,24]){x.beginPath();x.moveTo(px*0.4,-40);x.quadraticCurveTo(px,-66,px,-92);x.stroke();
  x.fillStyle=gold;x.beginPath();x.moveTo(px,-108);x.lineTo(px-7,-88);x.lineTo(px+7,-88);x.closePath();x.fill()}
 x.beginPath();x.moveTo(0,66);x.lineTo(-12,92);x.lineTo(12,92);x.closePath();x.fillStyle=gold;x.fill();x.restore();
 x.restore();
 // boss health bar
 if(!s.bossDefeated){x.fillStyle='#1c1917cc';x.fillRect(560,60,380,34);x.strokeStyle='#d4a017';x.strokeRect(560,60,380,34);
  x.fillStyle='#dc2626';x.fillRect(566,80,368*Math.max(0,s.bossHp)/L.BOSS_HP,8);
  x.fillStyle='#f5e6c4';x.textAlign='center';x.font='900 15px system-ui';x.fillText('PAKSI NAGA LIMAN',750,75)}}


