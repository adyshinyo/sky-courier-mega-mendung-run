const c=document.getElementById('game'),x=c.getContext('2d'),L=window.GameLogic;
let s=L.createGame(Date.now()%100000),player={x:180,y:270,r:26,vy:0,squash:1},items=[],orbs=[],keys={},last=0,spawn=0,trauma=0,hitStop=0,muted=false,audio=null,particles=[],bossShot=0,bossTimer=0,bossFlash=0,invuln=0,ended=false;
const $=id=>document.getElementById(id);
function beep(f,d=.08,type='sine'){if(muted)return;audio??=new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.type=type;g.gain.setValueAtTime(.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
function start(){s=L.createGame(Date.now()%100000);s.state='playing';items=[];orbs=[];particles=[];bossShot=0;bossTimer=1.2;bossFlash=0;invuln=0;trauma=0;hitStop=0;keys={};ended=false;player={x:180,y:270,r:26,vy:0,squash:1};spawn=0;$('score').textContent='Score 0';$('lives').textContent='♥♥♥';$('time').textContent=L.GAME_SECONDS;$('combo').textContent='';$('title').textContent='Fly!';$('msg').textContent='Collect stars, build combo, dodge storms. At 0:20 left, Paksi Naga Liman appears — stars wound the boss!';$('start').textContent='Restart';beep(660,.12)}
function end(){if(ended)return;ended=true;$('score').textContent='Score '+s.score;$('lives').textContent='♥'.repeat(Math.max(0,s.lives))||'—';$('time').textContent=Math.ceil(s.timeLeft);$('combo').textContent='';const best=Math.max(+localStorage.skyBest||0,s.score);localStorage.skyBest=best;$('best').textContent='Best '+best;$('title').textContent='Game over — Grade '+L.grade(s.score);$('msg').textContent=`Final score ${s.score} · Stars ${s.stars} · Best combo x${s.bestCombo}${s.bossDefeated?' · Paksi Naga Liman defeated!':''}. Press Play again for the next player.`;$('start').textContent='Play again';beep(880,.2)}
function addItem(){const r=Math.random();items.push({x:1010,y:60+Math.random()*420,r:r<.62?20:34,kind:r<.62?'star':'storm',spin:Math.random()*6})}
function burst(px,py,color){for(let i=0;i<16;i++)particles.push({x:px,y:py,vx:(Math.random()-.3)*260,vy:(Math.random()-.5)*260,life:.55,color})}
function update(dt){if(s.state!=='playing')return;if(hitStop>0){hitStop-=dt;return}s=L.tick(s,dt);if(s.state==='over'){end();return}
 const ax=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ay=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
 player.x=Math.max(50,Math.min(760,player.x+ax*430*dt));player.y=Math.max(45,Math.min(495,player.y+ay*430*dt));player.squash+=(1-player.squash)*dt*10;
 spawn-=dt;if(spawn<=0){addItem();spawn=Math.max(.38,.85-s.elapsed*.008)}
 const sp=L.speedAt(s.elapsed);items.forEach(i=>{i.x-=sp*dt;i.spin+=dt*3});items=items.filter(i=>i.x>-60);
 for(const i of [...items])if(L.collides(player,i)){items.splice(items.indexOf(i),1);
   if(i.kind==='star'){const wasBoss=L.bossActive(s);s=L.collect(s);if(wasBoss){bossFlash=1;burst(790,210,'#ffd23f');if(s.bossDefeated){$('title').textContent='PAKSI NAGA LIMAN DEFEATED +'+L.BOSS_BONUS;trauma=1;for(let k=0;k<5;k++)burst(720+Math.random()*160,140+Math.random()*240,'#f59e0b');beep(1046,.4)}}player.squash=1.28;burst(i.x,i.y,'#ffd23f');beep(620+s.combo*35,.07)}else{s=L.hit(s);trauma=1;hitStop=.07;player.squash=.72;burst(i.x,i.y,'#334155');beep(130,.18,'sawtooth');if(s.state==='over')end()}}
 // Paksi Naga Liman boss phase (final 20s): shoots flame orbs, stars wound it
 if(L.bossActive(s)){if(!s.bossAnnounced){s.bossAnnounced=true;$('title').textContent='⚠ PAKSI NAGA LIMAN';$('msg').textContent='Collect stars to wound the boss. Dodge its flame orbs!';trauma=1;beep(98,.5,'sawtooth')}
  bossTimer-=dt;if(bossTimer<=0){const a=L.bossAttack(s.seed,bossShot++),bx=788,by=262+Math.sin(s.elapsed*1.7)*52;
   for(let k=0;k<a.spread;k++){const ang=Math.PI+a.angle+(k-(a.spread-1)/2)*0.22;orbs.push({x:bx-120,y:by-40,r:15,vx:Math.cos(ang)*a.speed,vy:Math.sin(ang)*a.speed})}
   bossTimer=Math.max(.55,1.05-(s.elapsed-L.BOSS_START)*.025);beep(220,.15,'square')}}
 bossFlash=Math.max(0,bossFlash-dt*4);invuln=Math.max(0,invuln-dt);
 orbs.forEach(o=>{o.x+=o.vx*dt;o.y+=o.vy*dt});orbs=orbs.filter(o=>o.x>-50&&o.y>-50&&o.y<590);
 for(const o of [...orbs])if(invuln<=0&&L.collides(player,o)){orbs.splice(orbs.indexOf(o),1);s=L.hit(s);invuln=1;trauma=1;hitStop=.07;burst(o.x,o.y,'#f59e0b');beep(130,.18,'sawtooth');if(s.state==='over')end()}
 if(L.bossActive(s)&&invuln<=0&&L.collides(player,{x:788,y:262+Math.sin(s.elapsed*1.7)*52,r:95})){s=L.hit(s);invuln=1.2;trauma=1;hitStop=.07;beep(110,.2,'sawtooth');if(s.state==='over')end()}
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt});particles=particles.filter(p=>p.life>0);trauma=Math.max(0,trauma-dt*1.6);
 $('score').textContent='Score '+s.score;$('lives').textContent='♥'.repeat(Math.max(0,s.lives))||'—';$('time').textContent=Math.ceil(s.timeLeft);$('combo').textContent=s.combo>1?'Combo x'+s.combo:''}
function cloud(cx,cy,scale,color){x.fillStyle=color;x.beginPath();for(let i=0;i<5;i++){x.arc(cx+i*34*scale,cy-Math.sin(i)*12*scale,(28-Math.abs(i-2)*4)*scale,Math.PI,0)}x.fill();x.fillRect(cx-28*scale,cy-4,190*scale,18*scale)}
function draw(t){x.save();const sh=L.shakeAt(trauma,0)*18;x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 const g=x.createLinearGradient(0,0,0,540);g.addColorStop(0,'#5fb7e8');g.addColorStop(.65,'#cdefff');g.addColorStop(1,'#fff3cf');x.fillStyle=g;x.fillRect(-30,-30,1020,600);
 x.fillStyle='#fff8';for(let i=0;i<7;i++)cloud(((i*210-t*.025)%1150+1150)%1150-100,55+i*58,.75,'#ffffffbb');
 // mega mendung waves
 x.strokeStyle='#155e9c';x.lineWidth=7;for(let row=0;row<3;row++){x.beginPath();for(let px=0;px<=960;px+=16){const py=478+row*22+Math.sin(px/58+t/450+row)*10;px?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
 for(const i of items){if(i.kind==='star'){x.save();x.translate(i.x,i.y);x.rotate(i.spin);x.fillStyle='#ffd23f';x.strokeStyle='#b77900';x.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5,r=k%2?9:21;x[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.stroke();x.restore()}else cloud(i.x-62,i.y,.72,'#334155')}
 if(L.bossActive(s)||(s.bossDefeated&&s.elapsed>=L.BOSS_START&&s.state==='playing'))drawBoss(t);
 orbs.forEach(o=>{const og=x.createRadialGradient(o.x,o.y,2,o.x,o.y,20);og.addColorStop(0,'#fff7cc');og.addColorStop(.45,'#f59e0b');og.addColorStop(1,'#dc262600');x.fillStyle=og;x.beginPath();x.arc(o.x,o.y,20,0,7);x.fill()});
 particles.forEach(p=>{x.globalAlpha=Math.max(0,p.life*1.8);x.fillStyle=p.color;x.beginPath();x.arc(p.x,p.y,5,0,7);x.fill()});x.globalAlpha=1;
 // courier paper plane + scarf, squash/stretch
 x.save();x.translate(player.x,player.y);x.scale(player.squash,2-player.squash);x.fillStyle='#fff';x.strokeStyle='#155e9c';x.lineWidth=4;x.beginPath();x.moveTo(48,0);x.lineTo(-38,-28);x.lineTo(-18,0);x.lineTo(-38,30);x.closePath();x.fill();x.stroke();x.fillStyle='#e63946';x.beginPath();x.moveTo(-18,0);x.lineTo(-58,16+Math.sin(t/90)*5);x.lineTo(-52,-8);x.closePath();x.fill();x.fillStyle='#17202b';x.beginPath();x.arc(12,-7,5,0,7);x.fill();x.restore();
 if(s.state==='ready'){x.fillStyle='#071426cc';x.fillRect(0,0,960,540);x.fillStyle='#fff';x.textAlign='center';x.font='900 58px system-ui';x.fillText('SKY COURIER',480,240);x.font='700 25px system-ui';x.fillText('60 seconds · stars · storms · boss: Paksi Naga Liman',480,292)}
 if(s.state==='over'){x.fillStyle='#071426cc';x.fillRect(0,0,960,540);x.fillStyle='#fff';x.textAlign='center';x.font='900 58px system-ui';x.fillText('GAME OVER',480,230);x.font='900 34px system-ui';x.fillStyle='#ffd23f';x.fillText('Final score '+s.score+' · Grade '+L.grade(s.score),480,292);x.font='700 22px system-ui';x.fillStyle='#fff';x.fillText('Press Play again for the next player',480,338)}
 x.restore()}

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
 if(!s.bossDefeated){x.fillStyle='#1c1917cc';x.fillRect(560,18,380,34);x.strokeStyle='#d4a017';x.strokeRect(560,18,380,34);
  x.fillStyle='#dc2626';x.fillRect(566,38,368*Math.max(0,s.bossHp)/L.BOSS_HP,8);
  x.fillStyle='#f5e6c4';x.textAlign='center';x.font='900 15px system-ui';x.fillText('PAKSI NAGA LIMAN',750,33)}}


function loop(ts){const dt=Math.min(.033,(ts-last)/1000||0);last=ts;update(dt);draw(ts);requestAnimationFrame(loop)}
addEventListener('keydown',e=>{keys[e.key]=true;if(e.key===' '){e.preventDefault();start()}});addEventListener('keyup',e=>keys[e.key]=false);
function pointer(e){const r=c.getBoundingClientRect();player.x=(e.clientX-r.left)*960/r.width;player.y=(e.clientY-r.top)*540/r.height}
c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)pointer(e)});c.addEventListener('pointerdown',pointer);
$('start').onclick=start;$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'Sound off':'Sound on'};
$('best').textContent='Best '+(localStorage.skyBest||0);requestAnimationFrame(loop);
