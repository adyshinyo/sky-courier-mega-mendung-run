const c=document.getElementById('game'),x=c.getContext('2d'),L=window.GameLogic;
let s=L.createGame(Date.now()%100000),player={x:180,y:270,r:26,vy:0,squash:1},items=[],keys={},last=0,spawn=0,trauma=0,hitStop=0,muted=false,audio=null,particles=[];
const $=id=>document.getElementById(id);
function beep(f,d=.08,type='sine'){if(muted)return;audio??=new (window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.type=type;g.gain.setValueAtTime(.12,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}
function start(){s=L.createGame(Date.now()%100000);s.state='playing';items=[];particles=[];player={x:180,y:270,r:26,vy:0,squash:1};spawn=0;$('title').textContent='Fly!';$('msg').textContent='Collect stars, build combo, dodge storms.';$('start').textContent='Restart';beep(660,.12)}
function end(){const best=Math.max(+localStorage.skyBest||0,s.score);localStorage.skyBest=best;$('best').textContent='Best '+best;$('title').textContent='Grade '+L.grade(s.score)+' — '+s.score;$('msg').textContent=`Stars ${s.stars} · Best combo x${s.bestCombo}. Press Start to fly again.`;beep(880,.2)}
function addItem(){const r=Math.random();items.push({x:1010,y:60+Math.random()*420,r:r<.62?20:34,kind:r<.62?'star':'storm',spin:Math.random()*6})}
function burst(px,py,color){for(let i=0;i<16;i++)particles.push({x:px,y:py,vx:(Math.random()-.3)*260,vy:(Math.random()-.5)*260,life:.55,color})}
function update(dt){if(s.state!=='playing')return;if(hitStop>0){hitStop-=dt;return}s=L.tick(s,dt);if(s.state==='over'){end();return}
 const ax=(keys.ArrowRight?1:0)-(keys.ArrowLeft?1:0),ay=(keys.ArrowDown?1:0)-(keys.ArrowUp?1:0);
 player.x=Math.max(50,Math.min(760,player.x+ax*430*dt));player.y=Math.max(45,Math.min(495,player.y+ay*430*dt));player.squash+=(1-player.squash)*dt*10;
 spawn-=dt;if(spawn<=0){addItem();spawn=Math.max(.38,.85-s.elapsed*.008)}
 const sp=L.speedAt(s.elapsed);items.forEach(i=>{i.x-=sp*dt;i.spin+=dt*3});items=items.filter(i=>i.x>-60);
 for(const i of [...items])if(L.collides(player,i)){items.splice(items.indexOf(i),1);
   if(i.kind==='star'){s=L.collect(s);player.squash=1.28;burst(i.x,i.y,'#ffd23f');beep(620+s.combo*35,.07)}else{s=L.hit(s);trauma=1;hitStop=.07;player.squash=.72;burst(i.x,i.y,'#334155');beep(130,.18,'sawtooth');if(s.state==='over')end()}}
 particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt});particles=particles.filter(p=>p.life>0);trauma=Math.max(0,trauma-dt*1.6);
 $('score').textContent='Score '+s.score;$('lives').textContent='♥'.repeat(Math.max(0,s.lives))||'—';$('time').textContent=Math.ceil(s.timeLeft);$('combo').textContent=s.combo>1?'Combo x'+s.combo:''}
function cloud(cx,cy,scale,color){x.fillStyle=color;x.beginPath();for(let i=0;i<5;i++){x.arc(cx+i*34*scale,cy-Math.sin(i)*12*scale,(28-Math.abs(i-2)*4)*scale,Math.PI,0)}x.fill();x.fillRect(cx-28*scale,cy-4,190*scale,18*scale)}
function draw(t){x.save();const sh=L.shakeAt(trauma,0)*18;x.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 const g=x.createLinearGradient(0,0,0,540);g.addColorStop(0,'#5fb7e8');g.addColorStop(.65,'#cdefff');g.addColorStop(1,'#fff3cf');x.fillStyle=g;x.fillRect(-30,-30,1020,600);
 x.fillStyle='#fff8';for(let i=0;i<7;i++)cloud(((i*210-t*.025)%1150+1150)%1150-100,55+i*58,.75,'#ffffffbb');
 // mega mendung waves
 x.strokeStyle='#155e9c';x.lineWidth=7;for(let row=0;row<3;row++){x.beginPath();for(let px=0;px<=960;px+=16){const py=478+row*22+Math.sin(px/58+t/450+row)*10;px?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
 for(const i of items){if(i.kind==='star'){x.save();x.translate(i.x,i.y);x.rotate(i.spin);x.fillStyle='#ffd23f';x.strokeStyle='#b77900';x.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5,r=k%2?9:21;x[k?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill();x.stroke();x.restore()}else cloud(i.x-62,i.y,.72,'#334155')}
 particles.forEach(p=>{x.globalAlpha=Math.max(0,p.life*1.8);x.fillStyle=p.color;x.beginPath();x.arc(p.x,p.y,5,0,7);x.fill()});x.globalAlpha=1;
 // courier paper plane + scarf, squash/stretch
 x.save();x.translate(player.x,player.y);x.scale(player.squash,2-player.squash);x.fillStyle='#fff';x.strokeStyle='#155e9c';x.lineWidth=4;x.beginPath();x.moveTo(48,0);x.lineTo(-38,-28);x.lineTo(-18,0);x.lineTo(-38,30);x.closePath();x.fill();x.stroke();x.fillStyle='#e63946';x.beginPath();x.moveTo(-18,0);x.lineTo(-58,16+Math.sin(t/90)*5);x.lineTo(-52,-8);x.closePath();x.fill();x.fillStyle='#17202b';x.beginPath();x.arc(12,-7,5,0,7);x.fill();x.restore();
 if(s.state==='ready'){x.fillStyle='#071426cc';x.fillRect(0,0,960,540);x.fillStyle='#fff';x.textAlign='center';x.font='900 58px system-ui';x.fillText('SKY COURIER',480,240);x.font='700 25px system-ui';x.fillText('60 seconds · stars · storms · combo',480,292)}
 x.restore()}
function loop(ts){const dt=Math.min(.033,(ts-last)/1000||0);last=ts;update(dt);draw(ts);requestAnimationFrame(loop)}
addEventListener('keydown',e=>{keys[e.key]=true;if(e.key===' '){e.preventDefault();start()}});addEventListener('keyup',e=>keys[e.key]=false);
function pointer(e){const r=c.getBoundingClientRect();player.x=(e.clientX-r.left)*960/r.width;player.y=(e.clientY-r.top)*540/r.height}
c.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)pointer(e)});c.addEventListener('pointerdown',pointer);
$('start').onclick=start;$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'Sound off':'Sound on'};
$('best').textContent='Best '+(localStorage.skyBest||0);requestAnimationFrame(loop);
