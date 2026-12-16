(function(root,factory){const api=factory();if(typeof module!=='undefined')module.exports=api;root.GameLogic=api;})(typeof self!=='undefined'?self:this,function(){
const MAX_SPEED=520, GAME_SECONDS=60, BOSS_START=40, BOSS_HP=12, BOSS_BONUS=500;
function rng(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function createGame(seed){return{seed,state:'ready',score:0,lives:3,combo:0,bestCombo:0,timeLeft:GAME_SECONDS,elapsed:0,stars:0,bossHp:BOSS_HP,bossDefeated:false,bossAnnounced:false}}
function bossActive(s){return s.state==='playing'&&s.elapsed>=BOSS_START&&!s.bossDefeated&&s.bossHp>0}
function spawnPattern(seed,count){const r=rng(seed);return Array.from({length:count},(_,i)=>({lane:Math.floor(r()*5),kind:r()<0.62?'star':'storm',delay:i*0.9+r()*0.5}))}
function collect(s,kind){if(s.state!=='playing')return s;const combo=s.combo+1;let score=s.score+10+Math.min(combo,10)*2,bossHp=s.bossHp,bossDefeated=s.bossDefeated;
 if(bossActive(s)){bossHp=Math.max(0,bossHp-1);if(bossHp===0&&!bossDefeated){bossDefeated=true;score+=BOSS_BONUS}}
 return{...s,combo,bestCombo:Math.max(s.bestCombo,combo),stars:s.stars+1,score,bossHp,bossDefeated}}
function hit(s){if(s.state!=='playing')return s;const lives=s.lives-1;return{...s,lives,combo:0,state:lives<=0?'over':s.state}}
function tick(s,dt){if(s.state!=='playing')return s;const timeLeft=Math.max(0,s.timeLeft-dt);return{...s,timeLeft,elapsed:s.elapsed+dt,state:timeLeft<=0?'over':s.state}}
function bossAttack(seed,shot){const r=rng((seed^Math.imul(shot+1,2654435761))>>>0);return{angle:(r()*2-1)*0.6,speed:260+r()*140,spread:shot%3===2?3:1}}
function speedAt(elapsed){return Math.min(MAX_SPEED,240+elapsed*7)}
function collides(a,b){const dx=a.x-b.x,dy=a.y-b.y,rr=a.r+b.r;return dx*dx+dy*dy<rr*rr}
function grade(score){return score>=1000?'S':score>=700?'A':score>=400?'B':'C'}
function shakeAt(trauma,t){return Math.max(0,trauma-t*1.4)**2}
return{MAX_SPEED,GAME_SECONDS,BOSS_START,BOSS_HP,BOSS_BONUS,createGame,spawnPattern,collect,hit,tick,speedAt,collides,grade,shakeAt,rng,bossActive,bossAttack};
});
