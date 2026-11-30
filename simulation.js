// simulation: subsystem factory. The shared runtime is private to the bootstrap.
window.DownfallGame.register('simulation', function(sharedRuntime) {
'use strict';
sharedRuntime.reset = function reset(level=sharedRuntime.startingLevel){
 sharedRuntime.startingLevel=level;sharedRuntime.audio.init();sharedRuntime.biome=level;sharedRuntime.pal=sharedRuntime.palettes[level];sharedRuntime.buildScenery();sharedRuntime.titleTransition=null;
 sharedRuntime.seed=Math.random()*10000;sharedRuntime.cam=0;sharedRuntime.generated=450;sharedRuntime.entities=[];sharedRuntime.particles=[];sharedRuntime.trails=[];sharedRuntime.labels=[];sharedRuntime.effects=[];sharedRuntime.pendingUpgrade=false;sharedRuntime.shake=0;sharedRuntime.flash=0;sharedRuntime.hitstop=0;sharedRuntime.hintStarted=-1;sharedRuntime.coachTimer=0;sharedRuntime.grazeTimer=0;sharedRuntime.show('coach',false);sharedRuntime.$('graze-notice').classList.remove('show');document.querySelector('.focus-track').classList.remove('graze');
 sharedRuntime.run={depth:level*500,deepestY:150,shards:0,collected:0,kills:0,combo:0,comboTime:0,bestCombo:0,maxHp:sharedRuntime.balance.startHp,maxCharges:sharedRuntime.balance.startCharges,recharge:sharedRuntime.balance.recharge,nextGate:level*500+250,fang:0,magnet:0,orbit:0,nova:0,vampire:false,nearHeal:false,nearCount:0,focusMod:1,comboDuration:4,chosen:[],boss:null,won:false,elapsed:0,previousBest:sharedRuntime.best};
 sharedRuntime.player={x:sharedRuntime.W/2,y:150,vx:0,vy:110,hp:sharedRuntime.balance.startHp,charges:sharedRuntime.balance.startCharges,chargeTime:0,dashing:0,invuln:.8,focus:65,focusActive:false,scarf:[],lastX:sharedRuntime.W/2};
 Object.assign(sharedRuntime.run,{cleared:level,bounces:0,uniqueBounces:0,lightning:0,frost:0,ember:0,echo:0,ward:false,wardTime:0,storm:0,bloom:0,rebound:0,leech:false,harvest:0,taught:{},echoes:0,nearBest:0});
 Object.assign(sharedRuntime.player,{boost:0,reboundTime:0,ward:false,echoPending:false,prevX:sharedRuntime.player.x,prevY:sharedRuntime.player.y});
 // A guaranteed ring introduces an upward rebound before random encounters.
 sharedRuntime.entities.push({type:'flow',x:sharedRuntime.W/2+50,y:355,used:false});
 sharedRuntime.$('hint').style.opacity='1';sharedRuntime.$('hint').innerHTML=matchMedia('(pointer:coarse)').matches?'‹ › — рух · ↓ — ривок · ◎ — фокус':'<span><kbd>A</kbd> <kbd>D</kbd> рух</span><span><kbd>SPACE</kbd> ривок крізь ворогів</span><span><kbd>SHIFT</kbd> уповільнення</span>';
 sharedRuntime.setState('playing');sharedRuntime.toast(sharedRuntime.pal.name,2.5);generate();sharedRuntime.updateHUD();
};

function effect(type,x,y,color='#d6e7c2',radius=40,duration=.5,extra={}){
 if(sharedRuntime.effects.length>=(sharedRuntime.quality?60:24))sharedRuntime.effects.shift();sharedRuntime.effects.push({type,x,y,color,radius,life:duration,duration,...extra});
};

function shoot(x,y,vx,vy,color='#e9c087',friendly=false,extra={}){
 if(sharedRuntime.entities.length>180)return;
 sharedRuntime.entities.push({type:friendly?'friendly':'bullet',x,y,vx,vy,color,age:0,life:extra.life||4,near:false,...extra});
};

function radial(x,y,n,speed,color,friendly=false,offset=0){for(let i=0;i<n;i++){const a=i*sharedRuntime.TAU/n+offset;shoot(x,y,Math.cos(a)*speed,Math.sin(a)*speed,color,friendly);}};

function detonate(x,y,r,color,source='blast'){
 effect('ring',x,y,color,r,.5);effect('star',x,y,color,r*.55,.35);burst(x,y,color,24,150);
 const victims=sharedRuntime.entities.filter(e=>e.type==='enemy'&&!e.dead&&Math.hypot(e.x-x,e.y-y)<r);
 for(const e of victims)kill(e,source);
};

function releaseEcho(){
 if(!sharedRuntime.player.echoPending)return;sharedRuntime.player.echoPending=false;
 sharedRuntime.entities.push({type:'echo',x:sharedRuntime.player.x,y:sharedRuntime.player.y-35,age:0,life:.9});effect('slash',sharedRuntime.player.x,sharedRuntime.player.y-35,'#b1cec8',40,.45);sharedRuntime.run.echoes++;
};

function kickUp(speed,grace=sharedRuntime.balance.bounceGrace){
 releaseEcho();sharedRuntime.player.vy=-speed;sharedRuntime.player.dashing=0;sharedRuntime.player.boost=0;sharedRuntime.player.reboundTime=1.5;
 sharedRuntime.player.invuln=Math.max(sharedRuntime.player.invuln,grace);
};

function bounce(e){
 if(e.dead||e.exhausted||e.used||sharedRuntime.player.vy<=0)return;
 const first=!e.rewarded;e.used=true;e.rewarded=true;e.cooldown=.85;e.bounceUses=(e.bounceUses||0)+1;sharedRuntime.run.bounces++;
 const color=e.type==='prism'?'#afc8ff':e.type==='flow'?'#9fe8d0':e.type==='rock'?'#bacdb3':'#d4b4ed';
 const speed=e.type==='spring'?sharedRuntime.balance.springJump:e.type==='prism'?sharedRuntime.balance.prismJump:e.type==='flow'?sharedRuntime.balance.flowJump:sharedRuntime.balance.rockJump;
 sharedRuntime.player.y=Math.min(sharedRuntime.player.y,e.y-18);kickUp(speed+Math.min(2,sharedRuntime.run.rebound)*25);
 if(first){sharedRuntime.run.uniqueBounces++;sharedRuntime.player.charges=Math.min(sharedRuntime.run.maxCharges,sharedRuntime.player.charges+1);}
 effect('ring',e.x,e.y,color,48,.45);effect('arrows',e.x,e.y,color,45,.5,{up:true});burst(e.x,e.y,color,16,100);sharedRuntime.shake=Math.max(sharedRuntime.shake,2.5);sharedRuntime.hitstop=.02;sharedRuntime.audio.event(e.type==='flow'?'flow':e.type==='prism'?'prism':'bounce');
 label(sharedRuntime.player.x,sharedRuntime.player.y-22,first?'ВІДСКОК ↑ · +ЗАРЯД':'ВІДСКОК ↑',color);
 if(e.bounceUses>=sharedRuntime.balance.objectBounces){e.exhausted=true;e.dead=true;burst(e.x,e.y,color,20,85);effect('star',e.x,e.y,color,32,.4);}
 if(first&&e.type==='prism')for(let i=-1;i<=1;i++)shoot(e.x,e.y,i*95,220,'#bad4ff',true,{life:1.2});
 if(first&&sharedRuntime.run.bloom){radial(e.x,e.y,6,130,'#d4b4ed',true);if(sharedRuntime.run.uniqueBounces%sharedRuntime.balance.bloomHealEvery===0)heal();}
 sharedRuntime.teach('steer','<b>Відскок підкидає вгору.</b> A / D — рух у повітрі. Об’єкт витримує 3 відскоки; заряд — лише за перший.',5);
};

function burst(x,y,color,n=16,force=80){
 const limit=sharedRuntime.quality?350:140;
 for(let i=0;i<n&&sharedRuntime.particles.length<limit;i++){const a=sharedRuntime.rand(0,sharedRuntime.TAU),s=sharedRuntime.rand(force*.15,force);sharedRuntime.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,life:sharedRuntime.rand(.25,.75),max:.75,color,size:Math.random()>.7?3:2});}
};

function label(x,y,text,color='#f4d9a0'){if(sharedRuntime.labels.length<12)sharedRuntime.labels.push({x,y,text,color,life:1.1});};

function generate(){
 if(!sharedRuntime.player||sharedRuntime.run.boss)return;
 while(sharedRuntime.generated<sharedRuntime.player.y+sharedRuntime.H+350){
  const edge=sharedRuntime.spawnEdge(),y=sharedRuntime.generated,depth=sharedRuntime.run.depth+Math.max(0,y-sharedRuntime.run.deepestY)/sharedRuntime.balance.worldUnitsPerMeter,difficulty=Math.min(4,depth/350),lane=sharedRuntime.rand(edge,sharedRuntime.W-edge),kind=Math.random();
  const bossDepth=sharedRuntime.content.bosses[sharedRuntime.run.cleared]?.depth||Infinity;
  if(Math.abs(depth-sharedRuntime.run.nextGate)>6&&Math.abs(depth-bossDepth)>10){
   const count=1+Math.floor(sharedRuntime.rand(0,1+difficulty*.6));
   for(let i=0;i<count;i++){
    const x=sharedRuntime.clamp(lane+(i-count/2)*70,edge-10,sharedRuntime.W-edge+10);
    const pool=sharedRuntime.content.enemies[sharedRuntime.biome],enemyKind=pool[Math.floor(Math.random()*pool.length)];
    sharedRuntime.entities.push({type:'enemy',kind:enemyKind,x,y:y+i*40,baseX:x,t:sharedRuntime.rand(0,sharedRuntime.TAU),hp:1,near:false,shot:sharedRuntime.rand(.55,1.3),frozen:0});
   }
   if(kind>.53){const left=Math.random()>.5,width=sharedRuntime.rand(35,Math.max(45,sharedRuntime.W*.2)),wall=sharedRuntime.playerEdge()-12;sharedRuntime.entities.push({type:'spikes',x:left?wall:sharedRuntime.W-wall-width,y:y+85,w:width,h:15,near:false});}
   if(kind<.32&&depth>80){const x=sharedRuntime.rand(edge,sharedRuntime.W-edge-35);sharedRuntime.entities.push({type:'rock',x,y:y+100,w:sharedRuntime.rand(35,55),h:15,near:false});}
   for(let i=0;i<5;i++)sharedRuntime.entities.push({type:'gem',x:sharedRuntime.clamp(lane+Math.sin(i*.7)*30,edge-5,sharedRuntime.W-edge+5),y:y+55+i*20,t:i*.7});
   if(Math.random()<sharedRuntime.balance.healDropChance)sharedRuntime.entities.push({type:'heal',x:sharedRuntime.rand(edge,sharedRuntime.W-edge),y:y+150});
   sharedRuntime.run.segments=(sharedRuntime.run.segments||0)+1;
   if(sharedRuntime.run.segments%2===0){
    const types=sharedRuntime.biome===1?['spring','spring','prism']:sharedRuntime.biome===2?['flow','prism','flow']:['prism','flow','spring'],type=types[Math.floor(sharedRuntime.run.segments/2)%3],bx=sharedRuntime.clamp(lane+(lane<sharedRuntime.W/2?45:-45),edge,sharedRuntime.W-edge);
    sharedRuntime.entities.push({type,x:bx,y:y+155,dir:bx<sharedRuntime.W/2?1:-1,used:false});
   }
   if(kind<.28&&depth>130){
    if(sharedRuntime.biome===0&&depth>220)sharedRuntime.entities.push({type:'beam',x:sharedRuntime.rand(edge,sharedRuntime.W-edge),y:y-60,h:260,w:13,age:0,warn:1.4,life:2,color:'#a6e2d0',dormant:true});
    if(sharedRuntime.biome===1)sharedRuntime.entities.push({type:'cloud',x:sharedRuntime.rand(edge,sharedRuntime.W-edge),y:y+100,r:27,age:0,life:8,color:'#c39dd6',dormant:true});
    if(sharedRuntime.biome===2)sharedRuntime.entities.push({type:'mine',x:sharedRuntime.rand(edge,sharedRuntime.W-edge),y:y+100,r:12,age:0,life:9,color:'#f2a073',dormant:true});
   }
  }
  sharedRuntime.generated+=sharedRuntime.rand(190,280)-difficulty*12;
 }
};

sharedRuntime.dash = function dash(){
 if(sharedRuntime.state!=='playing'||sharedRuntime.player.dashing>0)return;
 if(sharedRuntime.hintStarted<0)sharedRuntime.hintStarted=sharedRuntime.run.elapsed;
 if(sharedRuntime.player.charges<=0){sharedRuntime.audio.event('empty');return;}
 if(sharedRuntime.player.charges===sharedRuntime.run.maxCharges)sharedRuntime.player.chargeTime=0;
 sharedRuntime.player.charges--;sharedRuntime.player.dashing=sharedRuntime.balance.dashDuration+Math.min(2,sharedRuntime.run.fang)*sharedRuntime.balance.fangDuration;sharedRuntime.player.vy=sharedRuntime.balance.dashSpeed+Math.min(2,sharedRuntime.run.fang)*sharedRuntime.balance.fangSpeed;
 sharedRuntime.player.echoPending=sharedRuntime.run.echo>0;effect('slash',sharedRuntime.player.x,sharedRuntime.player.y,'#f6d8a0',35,.25);
 sharedRuntime.shake=Math.max(sharedRuntime.shake,2);sharedRuntime.audio.event('dash');burst(sharedRuntime.player.x,sharedRuntime.player.y,'#d7e5bc',10,60);
};

function kill(e,source='dash'){
 if(e.dead)return;e.dead=true;sharedRuntime.run.kills++;sharedRuntime.run.combo++;sharedRuntime.run.comboTime=sharedRuntime.run.comboDuration;sharedRuntime.run.bestCombo=Math.max(sharedRuntime.run.bestCombo,sharedRuntime.run.combo);
 const multi=1+Math.floor(sharedRuntime.run.combo/5);sharedRuntime.run.shards+=2*multi;
 if(source==='dash')sharedRuntime.player.charges=Math.min(sharedRuntime.run.maxCharges,sharedRuntime.player.charges+1);
 sharedRuntime.player.focus=sharedRuntime.clamp(sharedRuntime.player.focus+sharedRuntime.balance.focusOnKill,0,100);const color=e.frozen>0?'#bbdeff':sharedRuntime.biome===1?'#dab2e6':'#f1c583';burst(e.x,e.y,color,20,125);burst(e.x,e.y,'#9bcbbb',8,85);effect('slash',e.x,e.y,color,32,.26);
 sharedRuntime.shake=Math.max(sharedRuntime.shake,Math.min(7,2+sharedRuntime.run.combo*.3));sharedRuntime.hitstop=.035;sharedRuntime.audio.event('kill',sharedRuntime.run.combo);label(e.x,e.y-15,sharedRuntime.run.combo>1?'×'+sharedRuntime.run.combo:'+'+2*multi);
 if(sharedRuntime.run.vampire&&sharedRuntime.run.kills%sharedRuntime.balance.vampireHealEvery===0)heal();
 if(sharedRuntime.run.nova&&sharedRuntime.run.kills%3===0&&source!=='nova'){
  detonate(e.x,e.y,70+sharedRuntime.run.nova*15,'#ffdf9d','nova');
 }
 if(e.frozen>0){sharedRuntime.audio.event('frost');effect('star',e.x,e.y,'#b9e4ff',40,.4);for(let i=-1;i<=1;i++)shoot(e.x,e.y,i*95,190,'#b9e4ff',true,{life:1});}
 if(e.kind==='spore'){radial(e.x,e.y,6,65,'#caa5db',false,.3);effect('ring',e.x,e.y,'#caa5db',32,.4);}
 if(sharedRuntime.run.ember&&sharedRuntime.entities.length<160)sharedRuntime.entities.push({type:'flame',x:e.x,y:e.y,r:24+sharedRuntime.run.ember*6,life:2,age:0});
 if(sharedRuntime.run.lightning&&source!=='lightning'){
  const target=sharedRuntime.entities.find(o=>o.type==='enemy'&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<80+sharedRuntime.run.lightning*25);
  if(target){effect('lightning',e.x,e.y,'#b6dfff',40,.28,{tx:target.x,ty:target.y});sharedRuntime.audio.event('lightning');kill(target,'lightning');}
 }
 if(sharedRuntime.run.harvest)for(let i=0;i<2+sharedRuntime.run.harvest;i++)sharedRuntime.entities.push({type:'gem',x:e.x+sharedRuntime.rand(-14,14),y:e.y+sharedRuntime.rand(-5,20),t:i});
};

function heal(){if(sharedRuntime.player.hp<sharedRuntime.run.maxHp){sharedRuntime.player.hp++;label(sharedRuntime.player.x,sharedRuntime.player.y-25,'+1 ♥','#a8e0b9');sharedRuntime.audio.event('gem');}};

function hurt(piercesDash=false){
 if(sharedRuntime.player.invuln>0||(sharedRuntime.player.dashing>0&&!piercesDash))return;
 if(sharedRuntime.player.ward){sharedRuntime.player.ward=false;sharedRuntime.run.wardTime=0;sharedRuntime.player.invuln=.4;effect('hex',sharedRuntime.player.x,sharedRuntime.player.y,'#f6d39a',65,.5);sharedRuntime.audio.event('shield');label(sharedRuntime.player.x,sharedRuntime.player.y-25,'ЩИТ');return;}
 if(sharedRuntime.run.leech&&sharedRuntime.player.focus>=sharedRuntime.balance.leechCost){sharedRuntime.player.focus-=sharedRuntime.balance.leechCost;sharedRuntime.player.invuln=.4;effect('ring',sharedRuntime.player.x,sharedRuntime.player.y,'#bce8df',55,.45);sharedRuntime.audio.event('shield');label(sharedRuntime.player.x,sharedRuntime.player.y-25,'−65 ФОКУСУ','#bce8df');return;}
 releaseEcho();sharedRuntime.player.dashing=0;sharedRuntime.player.vy=Math.min(sharedRuntime.player.vy,sharedRuntime.balance.fallSpeed);
 sharedRuntime.player.hp--;sharedRuntime.player.invuln=sharedRuntime.balance.hurtGrace;sharedRuntime.run.combo=0;sharedRuntime.run.comboTime=0;sharedRuntime.shake=9;sharedRuntime.flash=.3;sharedRuntime.hitstop=.07;sharedRuntime.audio.event('hurt');burst(sharedRuntime.player.x,sharedRuntime.player.y,'#ed8c7a',24,150);
 if(sharedRuntime.player.hp<=0)sharedRuntime.end(false);
};

function near(e,d,hit=false){
 if(e.near||e.dead)return;
 const radius=e.type==='bullet'?11:20;
 if(hit){e.grazeFailed=true;return;}
 if((sharedRuntime.player.dashing>0||sharedRuntime.player.invuln>0)&&d<radius+23&&Math.abs(e.y-sharedRuntime.player.y)<40){e.grazeFailed=true;return;}
 if(!e.grazeFailed&&d>radius+3&&d<radius+23&&Math.abs(e.y-sharedRuntime.player.y)<38)e.grazeArmed=true;
 if(e.grazeArmed&&!e.grazeFailed&&e.y<sharedRuntime.player.y-12){
  e.near=true;sharedRuntime.player.focus=sharedRuntime.clamp(sharedRuntime.player.focus+20,0,100);sharedRuntime.player.chargeTime+=.35;sharedRuntime.run.nearCount++;sharedRuntime.run.nearBest++;
  effect('ring',e.x,e.y,'#a9f2d3',48,.5);effect('link',e.x,e.y,'#a9f2d3',20,.5,{tx:sharedRuntime.player.x,ty:sharedRuntime.player.y});label(sharedRuntime.player.x,sharedRuntime.player.y-25,'+20 ФОКУСУ','#b7f8da');sharedRuntime.audio.event('near');
  sharedRuntime.grazeTimer=1.5;sharedRuntime.$('graze-notice').classList.add('show');document.querySelector('.focus-track').classList.add('graze');
  if(sharedRuntime.run.nearHeal&&sharedRuntime.run.nearCount%sharedRuntime.balance.nearHealEvery===0)heal();
  if(sharedRuntime.run.storm){for(let i=-1;i<=1;i++)shoot(sharedRuntime.player.x,sharedRuntime.player.y,i*90,220,'#c8edff',true,{homing:true,life:2});sharedRuntime.audio.event('lightning');}
  sharedRuntime.teach('graze-done','<b>Ухилення: +20 фокусу.</b> Утримуй Shift, щоб сповільнити небезпеки.',5);
 }
};

function beginBoss(){
 const def=sharedRuntime.content.bosses[sharedRuntime.run.cleared];if(!def)return;
 sharedRuntime.run.depth=def.depth;sharedRuntime.run.boss={...def,x:sharedRuntime.W/2,y:sharedRuntime.player.y+115,hp:def.hp,maxHp:def.hp,t:0,shot:1.7,hurt:0,phase:1,attackIndex:0,attack:null};
 sharedRuntime.entities=sharedRuntime.entities.filter(e=>e.type==='gem');sharedRuntime.toast(def.name,3);sharedRuntime.audio.event('boss');sharedRuntime.player.charges=Math.min(sharedRuntime.run.maxCharges,sharedRuntime.player.charges+1);sharedRuntime.player.focus=sharedRuntime.clamp(sharedRuntime.player.focus+15,0,100);sharedRuntime.player.invuln=Math.max(sharedRuntime.player.invuln,.8);
 effect('ring',sharedRuntime.W/2,sharedRuntime.player.y+155,def.color,120,1);sharedRuntime.teach('boss-'+def.id,def.subtitle,7);sharedRuntime.updateHUD();
 sharedRuntime.$('hint').style.opacity='0';sharedRuntime.hintStarted=sharedRuntime.run.elapsed-8;
};

function prepareAttack(b){
 const kind=b.attacks[b.attackIndex++%b.attacks.length],warn=b.phase===2?.75:1;
 b.attack={kind,timer:warn,targetX:sharedRuntime.player.x};
 if(kind==='columns'||kind==='lances'){
  const n=kind==='columns'?(b.phase===2?3:2):2;
  for(let i=0;i<n;i++){
   const x=kind==='lances'?sharedRuntime.clamp(sharedRuntime.player.x+(i?52:-52),sharedRuntime.playerEdge()+12,sharedRuntime.W-sharedRuntime.playerEdge()-12):sharedRuntime.playerEdge()+25+(sharedRuntime.W-2*sharedRuntime.playerEdge()-50)*(i+.4)/n;
   sharedRuntime.entities.push({type:'beam',x,y:sharedRuntime.player.y-sharedRuntime.H*.3,h:sharedRuntime.H*1.7,w:kind==='lances'?18:13,age:0,warn,life:warn+.42,color:b.color});
  }
 }
 if(kind==='seeds')for(let i=0;i<3;i++)sharedRuntime.entities.push({type:'bomb',x:sharedRuntime.clamp(sharedRuntime.player.x+(i-1)*85,sharedRuntime.spawnEdge()-10,sharedRuntime.W-sharedRuntime.spawnEdge()+10),y:sharedRuntime.player.y+130+i%2*40,age:0,warn:1.2,life:1.3,color:b.color});
 if(kind==='firewall'){const gapWidth=sharedRuntime.W<440?72:105;sharedRuntime.entities.push({type:'wave',x:sharedRuntime.playerEdge(),y:b.y+45,w:sharedRuntime.W-2*sharedRuntime.playerEdge(),gap:sharedRuntime.clamp(sharedRuntime.player.x+(sharedRuntime.player.x<sharedRuntime.W/2?50:-50),sharedRuntime.playerEdge()+gapWidth/2+10,sharedRuntime.W-sharedRuntime.playerEdge()-gapWidth/2-10),gapWidth,vy:-100,age:0,warn:.85,life:4,color:b.color});}
 sharedRuntime.audio.event(b.id==='bell'?'bell':b.id==='mother'?'spores':'boss');
};

function fireAttack(b){
 const kind=b.attack.kind,targetX=b.attack.targetX,color=b.color,aim=Math.atan2(sharedRuntime.player.y-b.y,targetX-b.x);
 if(kind==='peal')for(let i=-1-b.phase+1;i<=b.phase;i++)shoot(b.x,b.y-25,Math.cos(aim+i*.18)*115,Math.sin(aim+i*.18)*115,color);
 if(kind==='resonance'){radial(b.x,b.y,8+b.phase*2,100,color,false,b.t);effect('ring',b.x,b.y,color,105,.7);}
 if(kind==='spores'||kind==='spiral'){
  const n=b.phase===2?12:8;for(let i=0;i<n;i++){const a=-Math.PI+i*sharedRuntime.TAU/n+b.t*.4;shoot(b.x,b.y,Math.cos(a)*105,Math.sin(a)*105,color,false,{curve:kind==='spiral'?.6:0});}
 }
 if(kind==='brood')for(let i=0;i<2+b.phase;i++){const x=sharedRuntime.clamp(b.x+(i-1)*45,sharedRuntime.spawnEdge(),sharedRuntime.W-sharedRuntime.spawnEdge());sharedRuntime.entities.push({type:'enemy',kind:'spore',x,y:b.y-15,baseX:x,t:i,shot:2,frozen:0,near:false});}
 if(kind==='meteors')for(let i=0;i<4+b.phase;i++)shoot(sharedRuntime.rand(sharedRuntime.spawnEdge(),sharedRuntime.W-sharedRuntime.spawnEdge()),sharedRuntime.player.y-100,sharedRuntime.rand(-55,55),265,'#ffbc7f',false,{meteor:true,life:2.4});
 if(kind==='columns'||kind==='lances')sharedRuntime.audio.event('laser');
 effect('star',b.x,b.y,color,65,.4);b.attack=null;b.shot=b.phase===2?.85:1.2;
};

function defeatBoss(){
 const b=sharedRuntime.run.boss;detonate(b.x,b.y,150,b.color,'boss');effect('ring',b.x,b.y,b.color,230,1.1);sharedRuntime.audio.event('victory');sharedRuntime.shake=12;sharedRuntime.player.invuln=1;sharedRuntime.player.charges=Math.min(sharedRuntime.run.maxCharges,sharedRuntime.player.charges+1);sharedRuntime.player.focus=sharedRuntime.clamp(sharedRuntime.player.focus+20,0,100);sharedRuntime.player.hp=Math.min(sharedRuntime.run.maxHp,sharedRuntime.player.hp+sharedRuntime.balance.bossRewardHeal);sharedRuntime.run.shards+=35;
 sharedRuntime.run.cleared++;if(b.id==='bell'||b.id==='mother'){sharedRuntime.completedBosses|=b.id==='bell'?1:2;try{localStorage.setItem('downfall-bosses-v1',String(sharedRuntime.completedBosses));}catch{}sharedRuntime.updateLevelMenu();}sharedRuntime.run.boss=null;sharedRuntime.run.deepestY=sharedRuntime.player.y;sharedRuntime.entities=sharedRuntime.entities.filter(e=>['gem','heal'].includes(e.type));
 if(sharedRuntime.run.cleared===3){sharedRuntime.end(true);return;}
 sharedRuntime.biome=sharedRuntime.run.cleared;sharedRuntime.pal=sharedRuntime.palettes[sharedRuntime.biome];sharedRuntime.buildScenery();sharedRuntime.generated=sharedRuntime.player.y+240;
 for(let i=0;i<12;i++)sharedRuntime.entities.push({type:'gem',x:sharedRuntime.W/2+Math.sin(i)*45,y:sharedRuntime.player.y+60+i*17,t:i});
 sharedRuntime.toast(b.name+' ПОДОЛАНО · +1 ♥',3.3);sharedRuntime.teach('biome-'+sharedRuntime.biome,sharedRuntime.pal.name+' · Нові істоти й небезпеки',4);sharedRuntime.updateHUD();
};

function updateBoss(dt){
 const b=sharedRuntime.run.boss;if(!b)return;b.t+=dt;b.hurt=Math.max(0,b.hurt-dt);b.y+=sharedRuntime.balance.fallSpeed*dt;
 if(sharedRuntime.player.dashing<=0)b.y+=(sharedRuntime.player.y+110-b.y)*(1-Math.exp(-dt*2.5));
 b.y=Math.min(b.y,sharedRuntime.player.y+190);
 const amplitude=Math.max(15,(sharedRuntime.W-240)*(b.id==='bell'?.23:.32));b.x=sharedRuntime.W/2+Math.sin(b.t*(b.id==='mother'?.5:.37))*amplitude;
 if(b.hp<=b.maxHp*.5&&b.phase===1){b.phase=2;sharedRuntime.toast(b.name+' · ФАЗА II',2);effect('ring',b.x,b.y,b.color,110,.7);sharedRuntime.audio.event('boss');}
 if(b.attack){b.attack.timer-=dt;if(b.attack.timer<=0)fireAttack(b);}else{b.shot-=dt;if(b.shot<=0)prepareAttack(b);}
 const swept=sharedRuntime.player.dashing>0&&Math.abs(sharedRuntime.player.x-b.x)<41&&sharedRuntime.player.prevY<b.y+40&&sharedRuntime.player.y>b.y-45;
 if(swept||Math.hypot(sharedRuntime.player.x-b.x,(sharedRuntime.player.y-b.y)*.8)<43){
  if(sharedRuntime.player.dashing>0&&b.hurt<=0){
   const impactY=b.y;b.hp=Math.max(0,b.hp-(1+Math.min(2,sharedRuntime.run.fang)+(sharedRuntime.player.reboundTime>0?Math.min(2,sharedRuntime.run.rebound):0)));b.hurt=.65;b.y=sharedRuntime.player.y+110;sharedRuntime.player.charges=Math.min(sharedRuntime.run.maxCharges,sharedRuntime.player.charges+1);kickUp(sharedRuntime.balance.bossJump,sharedRuntime.balance.bossHitGrace);
   sharedRuntime.entities=sharedRuntime.entities.filter(e=>e.type!=='bullet'||Math.hypot(e.x-sharedRuntime.player.x,e.y-sharedRuntime.player.y)>75);
   burst(b.x,impactY,b.color,38,210);effect('slash',b.x,impactY,b.color,70,.4);effect('ring',b.x,impactY,b.color,85,.5);sharedRuntime.shake=8;sharedRuntime.hitstop=.06;sharedRuntime.audio.event('kill',4);label(b.x,impactY-35,'−'+(1+sharedRuntime.run.fang),'#fff0c8');if(b.hp<=0)defeatBoss();
  }else if(sharedRuntime.player.dashing<=0&&b.hurt<=0)hurt();
 }
};

function sweptDistance(e){
 const ax=(e.prevX??e.x)-sharedRuntime.player.prevX,ay=(e.prevY??e.y)-sharedRuntime.player.prevY,bx=e.x-sharedRuntime.player.x,by=e.y-sharedRuntime.player.y,dx=bx-ax,dy=by-ay;
 const t=sharedRuntime.clamp(-(ax*dx+ay*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(ax+t*dx,ay+t*dy);
};

function updateEnemy(e,dt,realDt){
 e.frozen=Math.max(0,(e.frozen||0)-realDt);const step=dt*(e.frozen>0?.1:1);e.t+=step;
 if(sharedRuntime.run.frost&&sharedRuntime.player.dashing>0&&Math.hypot(e.x-sharedRuntime.player.x,e.y-sharedRuntime.player.y)<75+sharedRuntime.run.frost*10&&e.frozen<=0){e.frozen=1.5+sharedRuntime.run.frost*.5;effect('star',e.x,e.y,'#b9dfff',25,.3);}
 if(e.kind==='moth')e.x=e.baseX+Math.sin(e.t*2)*28;
 if(e.kind==='jelly'){e.x=e.baseX+Math.sin(e.t)*45;e.y-=step*12;}
 if(e.kind==='spore'){e.x=e.baseX+Math.sin(e.t*1.4)*20;e.y-=step*9;}
 if(e.kind==='wisp'){e.x+=(sharedRuntime.player.x-e.x)*step*.38;e.y-=step*18;}
 if(e.kind==='beetle')e.x=e.baseX+Math.sin(e.t*2.7)*42;
 e.x=sharedRuntime.clamp(e.x,sharedRuntime.playerEdge()+4,sharedRuntime.W-sharedRuntime.playerEdge()-4);
 if(e.y>sharedRuntime.player.y+55&&e.y<sharedRuntime.player.y+sharedRuntime.H*.85&&e.frozen<=0){
  e.shot-=step;
  if(e.kind==='stalker'){
   if(e.shot<.6&&e.lockX===undefined)e.lockX=sharedRuntime.player.x;
   if(e.shot<=0){e.rush=.45;e.rushV=Math.sign(e.lockX-e.x)*185;e.lockX=undefined;e.shot=2.7;}
  }else if(['eye','sentinel','turret'].includes(e.kind)&&e.shot<=0){
   e.shot=e.kind==='turret'?2.5:3.1;const aim=Math.atan2(sharedRuntime.player.y-e.y,sharedRuntime.player.x-e.x),n=e.kind==='eye'?1:e.kind==='turret'?3:2;
   for(let j=0;j<n;j++){const angle=aim+(j-(n-1)/2)*.2;shoot(e.x,e.y,Math.cos(angle)*100,Math.sin(angle)*100,sharedRuntime.biome===2?'#ffb17f':sharedRuntime.biome===0?'#a4dfcf':'#cf9fdd');}
   effect('ring',e.x,e.y,sharedRuntime.biome===2?'#ffb17f':'#a8d5c4',18,.25);
  }
 }
 if(e.rush>0){e.rush-=step;e.x=sharedRuntime.clamp(e.x+e.rushV*step,sharedRuntime.playerEdge()+4,sharedRuntime.W-sharedRuntime.playerEdge()-4);e.baseX=e.x;}
 if(Math.abs(e.y-sharedRuntime.player.y)<95&&!sharedRuntime.run.taught.graze&&!sharedRuntime.run.boss)sharedRuntime.teach('graze','<b>Світлий обідок = ризик.</b> Промини його край без дотику: +20 фокусу.',6);
};

function updateHazard(e,dt){
 if(e.dormant&&e.y>sharedRuntime.player.y+(e.type==='beam'?180:sharedRuntime.H*.75))return;e.dormant=false;
 e.age=(e.age||0)+dt;
 if(e.life!==undefined&&e.age>=e.life){
  if(e.type==='bomb'){sharedRuntime.entities.push({type:'cloud',x:e.x,y:e.y,r:33,age:0,life:3.5,color:'#cfa9e2'});effect('ring',e.x,e.y,'#cfa9e2',48,.5);sharedRuntime.audio.event('spores');}
  e.dead=true;return;
 }
 const dx=e.x-sharedRuntime.player.x,dy=e.y-sharedRuntime.player.y;
 if(['spring','prism','flow'].includes(e.type)&&!e.used){
  if(sharedRuntime.player.vy>0&&sharedRuntime.player.prevY<e.y&&sweptDistance(e)<(e.type==='flow'?25:24))bounce(e);
  else if(dy>20&&dy<sharedRuntime.H*.65)sharedRuntime.teach('bounce','<b>Гриб, призма й кільце підкидають угору.</b> Рухайся A / D, щоб обрати місце наступного падіння.',5);
 }
 if(e.type==='beam'&&e.age>=e.warn&&sharedRuntime.player.y>e.y&&sharedRuntime.player.y<e.y+e.h&&Math.abs(dx)<e.w/2+8)hurt(true);
 if(e.type==='wave'){
  if(e.age>=e.warn){e.y+=e.vy*dt;const crossed=e.y<sharedRuntime.player.y+10&&e.prevY>sharedRuntime.player.prevY-10;
   if((Math.abs(e.y-sharedRuntime.player.y)<16||crossed)&&Math.abs(sharedRuntime.player.x-e.gap)>e.gapWidth/2-8)hurt(true);
  }
 }
 if(e.type==='cloud'&&Math.hypot(dx,dy)<e.r){
  if(sharedRuntime.player.dashing>0){e.dead=true;burst(e.x,e.y,e.color,18,85);effect('ring',e.x,e.y,e.color,45,.4);}else if(Math.hypot(dx,dy)<e.r*.72)hurt();
 }
 if(e.type==='flame'){
  e.tick=(e.tick||0)-dt;if(e.tick<=0){e.tick=.15;for(const other of sharedRuntime.entities)if(other.type==='enemy'&&!other.dead&&Math.hypot(other.x-e.x,other.y-e.y)<e.r)kill(other,'fire');}
 }
 if(e.type==='mine'){
  if(Math.hypot(dx,dy)<27&&sharedRuntime.player.dashing>0){e.dead=true;detonate(e.x,e.y,85,'#ffba7b','mine');sharedRuntime.audio.event('kill');}
  else if(Math.hypot(dx,dy)<105){e.fuse=(e.fuse??.7)-dt;if(e.fuse<=0){e.dead=true;radial(e.x,e.y,8,100,'#ffac75');effect('ring',e.x,e.y,'#ffac75',60,.5);if(Math.hypot(dx,dy)<45)hurt();sharedRuntime.audio.event('kill');}}
 }
 if(e.type==='echo'){
  if(e.age>.24){e.y+=520*dt;for(const enemy of sharedRuntime.entities)if(enemy.type==='enemy'&&!enemy.dead&&Math.abs(enemy.x-e.x)<23&&enemy.y>e.prevY-15&&enemy.y<e.y+20)kill(enemy,'echo');}
 }
};

sharedRuntime.update = function update(realDt){
 sharedRuntime.time+=realDt;sharedRuntime.audio.update();
 if(sharedRuntime.toastTimer>0){sharedRuntime.toastTimer-=realDt;if(sharedRuntime.toastTimer<=0)sharedRuntime.$('toast').classList.remove('show');}
 if(sharedRuntime.state==='countdown'){sharedRuntime.count-=realDt;sharedRuntime.$('countdown').textContent=Math.ceil(sharedRuntime.count);if(sharedRuntime.count<=0)sharedRuntime.setState('playing');return;}
 if(sharedRuntime.state!=='playing')return;
 if(sharedRuntime.coachTimer>0){sharedRuntime.coachTimer-=realDt;if(sharedRuntime.coachTimer<=0)sharedRuntime.show('coach',false);}
 if(sharedRuntime.grazeTimer>0){sharedRuntime.grazeTimer-=realDt;if(sharedRuntime.grazeTimer<=0){sharedRuntime.$('graze-notice').classList.remove('show');document.querySelector('.focus-track').classList.remove('graze');}}
 for(const fx of sharedRuntime.effects)fx.life-=realDt;sharedRuntime.effects=sharedRuntime.effects.filter(fx=>fx.life>0);
 for(const p of sharedRuntime.particles){p.life-=realDt;p.x+=p.vx*realDt;p.y+=p.vy*realDt;p.vy+=80*realDt;p.vx*=1-realDt*2;}sharedRuntime.particles=sharedRuntime.particles.filter(p=>p.life>0);
 for(const l of sharedRuntime.labels){l.life-=realDt;l.y-=realDt*18;}sharedRuntime.labels=sharedRuntime.labels.filter(l=>l.life>0);
 sharedRuntime.shake*=Math.exp(-realDt*18);sharedRuntime.flash=Math.max(0,sharedRuntime.flash-realDt);
 if(sharedRuntime.hitstop>0){sharedRuntime.hitstop-=realDt;return;}
 sharedRuntime.run.elapsed+=realDt;
 if(sharedRuntime.hintStarted>=0&&sharedRuntime.run.elapsed-sharedRuntime.hintStarted>7)sharedRuntime.$('hint').style.opacity='0';
 sharedRuntime.player.focusActive=(sharedRuntime.keys.has('ShiftLeft')||sharedRuntime.keys.has('ShiftRight')||sharedRuntime.heldTouch.has('focus'))&&sharedRuntime.player.focus>1;
 const slow=sharedRuntime.player.focusActive?.37:1,dt=realDt*slow;
 sharedRuntime.player.focus=sharedRuntime.clamp(sharedRuntime.player.focus+(sharedRuntime.player.focusActive?-sharedRuntime.balance.focusDrain*sharedRuntime.run.focusMod:sharedRuntime.balance.focusRegen)*realDt,0,100);
 const move=(sharedRuntime.keys.has('KeyD')||sharedRuntime.keys.has('ArrowRight')||sharedRuntime.heldTouch.has('right')?1:0)-(sharedRuntime.keys.has('KeyA')||sharedRuntime.keys.has('ArrowLeft')||sharedRuntime.heldTouch.has('left')?1:0);
 if(move&&sharedRuntime.hintStarted<0)sharedRuntime.hintStarted=sharedRuntime.run.elapsed;
 sharedRuntime.player.prevX=sharedRuntime.player.x;sharedRuntime.player.prevY=sharedRuntime.player.y;
 sharedRuntime.player.vx+=(move*235-sharedRuntime.player.vx)*(1-Math.exp(-realDt*13));sharedRuntime.player.x=sharedRuntime.clamp(sharedRuntime.player.x+sharedRuntime.player.vx*realDt,sharedRuntime.playerEdge(),sharedRuntime.W-sharedRuntime.playerEdge());
 const wasDash=sharedRuntime.player.dashing>0;sharedRuntime.player.dashing=Math.max(0,sharedRuntime.player.dashing-dt);sharedRuntime.player.invuln=Math.max(0,sharedRuntime.player.invuln-realDt);sharedRuntime.player.boost=Math.max(0,sharedRuntime.player.boost-dt);sharedRuntime.player.reboundTime=Math.max(0,sharedRuntime.player.reboundTime-dt);
 if(wasDash&&sharedRuntime.player.dashing<=0)releaseEcho();
 if(sharedRuntime.player.dashing<=0){if(wasDash&&sharedRuntime.player.vy>sharedRuntime.balance.fallSpeed)sharedRuntime.player.vy=sharedRuntime.balance.fallSpeed;sharedRuntime.player.vy=Math.min(sharedRuntime.balance.fallSpeed,sharedRuntime.player.vy+sharedRuntime.balance.gravity*dt);}
 sharedRuntime.player.y+=sharedRuntime.player.vy*dt;
 if(!sharedRuntime.run.boss){const nextBoss=sharedRuntime.content.bosses[sharedRuntime.run.cleared]?.depth||1500;sharedRuntime.run.depth=Math.min(nextBoss,sharedRuntime.run.depth+Math.max(0,sharedRuntime.player.y-sharedRuntime.run.deepestY)/sharedRuntime.balance.worldUnitsPerMeter);sharedRuntime.run.deepestY=Math.max(sharedRuntime.run.deepestY,sharedRuntime.player.y);}
 sharedRuntime.cam+=(sharedRuntime.player.y-sharedRuntime.H*.29-sharedRuntime.cam)*(1-Math.exp(-realDt*(sharedRuntime.player.dashing>0?18:8)));sharedRuntime.cam=Math.max(0,sharedRuntime.cam);
 if(sharedRuntime.player.charges<sharedRuntime.run.maxCharges){sharedRuntime.player.chargeTime+=realDt;if(sharedRuntime.player.chargeTime>=sharedRuntime.run.recharge){sharedRuntime.player.chargeTime-=sharedRuntime.run.recharge;sharedRuntime.player.charges++;}}else sharedRuntime.player.chargeTime=0;
 if(sharedRuntime.run.ward&&!sharedRuntime.player.ward){sharedRuntime.run.wardTime+=realDt;if(sharedRuntime.run.wardTime>=sharedRuntime.balance.wardCooldown){sharedRuntime.player.ward=true;effect('hex',sharedRuntime.player.x,sharedRuntime.player.y,'#f2ce9c',40,.5);sharedRuntime.audio.event('shield');}}
 sharedRuntime.trails.unshift({x:sharedRuntime.player.x,y:sharedRuntime.player.y,dash:sharedRuntime.player.dashing>0,color:sharedRuntime.player.reboundTime>0?'#c3b3ed':'#f4d49b'});if(sharedRuntime.trails.length>20)sharedRuntime.trails.pop();
 sharedRuntime.run.comboTime=Math.max(0,sharedRuntime.run.comboTime-realDt);if(sharedRuntime.run.comboTime<=0)sharedRuntime.run.combo=0;
 generate();
 const entityCount=sharedRuntime.entities.length;
 for(let i=0;i<entityCount;i++){
  const e=sharedRuntime.entities[i];if(e.dead)continue;e.prevX=e.x;e.prevY=e.y;
  if(e.used&&e.rewarded&&!e.exhausted){e.cooldown=Math.max(0,(e.cooldown||0)-dt);if(e.cooldown<=0&&sharedRuntime.player.y<e.y-30)e.used=false;}
  if(e.type==='enemy')updateEnemy(e,dt,realDt);
  if(e.type==='bullet'||e.type==='friendly'){
   e.age=(e.age||0)+dt;if(e.age>(e.life||4)){e.dead=true;continue;}
   if(e.curve){const a=e.curve*dt,vx=e.vx;e.vx=vx*Math.cos(a)-e.vy*Math.sin(a);e.vy=vx*Math.sin(a)+e.vy*Math.cos(a);}
   if(e.homing){const target=sharedRuntime.entities.find(o=>o.type==='enemy'&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<230);if(target){const a=Math.atan2(target.y-e.y,target.x-e.x);e.vx+=(Math.cos(a)*250-e.vx)*dt*7;e.vy+=(Math.sin(a)*250-e.vy)*dt*7;}}
   e.x+=e.vx*dt;e.y+=e.vy*dt;
  }
  const dx=e.x-sharedRuntime.player.x,dy=e.y-sharedRuntime.player.y;
  if(e.type==='gem'||e.type==='heal'){
   const radius=e.type==='gem'?34+sharedRuntime.run.magnet*60:25;
   if(Math.hypot(dx,dy)<radius){e.x-=dx*realDt*8;e.y-=dy*realDt*8;}
   if(sweptDistance(e)<17){e.dead=true;if(e.type==='heal')heal();else{sharedRuntime.run.shards++;sharedRuntime.run.collected++;sharedRuntime.player.focus=sharedRuntime.clamp(sharedRuntime.player.focus+sharedRuntime.balance.focusOnGem,0,100);if(sharedRuntime.run.harvest)sharedRuntime.player.chargeTime+=.04*sharedRuntime.run.harvest;burst(e.x,e.y,'#eac17a',5,32);sharedRuntime.audio.event('gem',sharedRuntime.run.shards%6);if(sharedRuntime.run.magnet&&sharedRuntime.run.collected%sharedRuntime.balance.magnetHealEvery===0)heal();}}
  }else if(e.type==='enemy'||e.type==='bullet'){
   const distance=sweptDistance(e),hit=distance<(e.type==='bullet'?11:18);
   if(hit){if(sharedRuntime.player.dashing>0){if(e.type==='enemy'){kill(e);kickUp(sharedRuntime.balance.enemyJump);}else{e.dead=true;burst(e.x,e.y,e.color||'#f1bc93',7,45);effect('star',e.x,e.y,e.color||'#f1bc93',15,.25);}}else hurt();}
   near(e,distance,hit);
   if(sharedRuntime.run.orbit&&!e.dead)for(let j=0;j<sharedRuntime.run.orbit;j++){const a=sharedRuntime.time*4+j*sharedRuntime.TAU/sharedRuntime.run.orbit,ox=sharedRuntime.player.x+Math.cos(a)*39,oy=sharedRuntime.player.y+Math.sin(a)*29;if(Math.hypot(e.x-ox,e.y-oy)<18){if(e.type==='enemy')kill(e,'orbit');else{e.dead=true;effect('star',e.x,e.y,'#e8d7a3',20,.25);}break;}}
  }else if(e.type==='spikes'||e.type==='rock'){
   const hit=sharedRuntime.player.x>e.x-9&&sharedRuntime.player.x<e.x+e.w+9&&(Math.abs(dy)<17||(sharedRuntime.player.y>e.y&&sharedRuntime.player.prevY<e.y));
   if(hit){if(e.type==='rock'){if(sharedRuntime.player.dashing>0){e.dead=true;detonate(sharedRuntime.player.x,e.y,52,'#b6cab0','rock');kickUp(sharedRuntime.balance.rockJump);sharedRuntime.audio.event('kill');}else if(sharedRuntime.player.prevY<e.y&&sharedRuntime.player.vy>0)bounce(e);}else hurt(true);}
   near(e,Math.hypot(sharedRuntime.player.x-sharedRuntime.clamp(sharedRuntime.player.x,e.x,e.x+e.w),dy),hit);
  }else if(e.type==='friendly'){
   for(const enemy of sharedRuntime.entities){if(enemy.type==='enemy'&&!enemy.dead&&Math.hypot(enemy.x-e.x,enemy.y-e.y)<18){e.dead=true;kill(enemy,'shard');break;}}
   if(sharedRuntime.run.boss&&Math.hypot(sharedRuntime.run.boss.x-e.x,sharedRuntime.run.boss.y-e.y)<35){e.dead=true;effect('star',e.x,e.y,sharedRuntime.run.boss.color,12,.2);}
  }else updateHazard(e,dt);
 }
 sharedRuntime.entities=sharedRuntime.entities.filter(e=>!e.dead&&e.y+(e.h||0)>sharedRuntime.cam-120&&e.y<sharedRuntime.player.y+sharedRuntime.H+600&&e.x>-80&&e.x<sharedRuntime.W+80);
 if(sharedRuntime.run.boss)updateBoss(dt);
 if(sharedRuntime.state!=='playing')return;
 if(!sharedRuntime.run.boss){
  if(sharedRuntime.run.depth>=sharedRuntime.run.nextGate&&sharedRuntime.run.nextGate<1500){sharedRuntime.enterUpgrade();}
  else if(sharedRuntime.run.depth>=sharedRuntime.content.bosses[sharedRuntime.run.cleared]?.depth)beginBoss();
 }
 sharedRuntime.hudClock+=realDt;if(sharedRuntime.hudClock>.075){sharedRuntime.updateHUD();sharedRuntime.hudClock=0;}
};
return function initializeSimulation() {
sharedRuntime.mutations = [
 {id:'fang',icon:'⋔',name:'Ікло прірви',text:'Ривок довший і швидший. +1 шкода ядрам босів.',tag:'РИВОК · АТАКА',apply(){sharedRuntime.run.fang++;}},
 {id:'magnet',icon:'⟡',name:'Золота орбіта',text:'Уламки притягуються здалеку. Кожні 30 зібраних лікують на 1.',tag:'ЗБІР · ВІДНОВЛЕННЯ',apply(){sharedRuntime.run.magnet++;}},
 {id:'charge',icon:'ϟ',name:'Другий подих',text:'+1 заряд ривка, до 4. Відновлення швидше на 8%.',tag:'РИВОК · ЕНЕРГІЯ',apply(){sharedRuntime.run.maxCharges=Math.min(sharedRuntime.balance.maxCharges,sharedRuntime.run.maxCharges+1);sharedRuntime.player.charges=Math.min(sharedRuntime.run.maxCharges,sharedRuntime.player.charges+1);sharedRuntime.run.recharge*=.92;}},
 {id:'orbit',icon:'✦',name:'Зірка-супутник',text:'Навколо тебе обертається лезо. Знищує ворогів і снаряди.',tag:'ЗАХИСТ · ОРБІТА',apply(){sharedRuntime.run.orbit++;}},
 {id:'focus',icon:'◎',name:'Тихий час',text:'Фокус витрачається на 25% повільніше. Кожне восьме ухилення лікує.',tag:'ФОКУС · УХИЛЕННЯ',apply(){sharedRuntime.run.focusMod*=.75;sharedRuntime.run.nearHeal=true;}},
 {id:'shell',icon:'⬡',name:'Кам’яне серце',text:'+1 максимальне здоров’я, до 6. Лікує на 1 серце.',tag:'ЗАХИСТ · ЗДОРОВ’Я',apply(){sharedRuntime.run.maxHp=Math.min(sharedRuntime.balance.maxHp,sharedRuntime.run.maxHp+1);sharedRuntime.player.hp=Math.min(sharedRuntime.run.maxHp,sharedRuntime.player.hp+1);}},
 {id:'nova',icon:'☀',name:'Сонячний уламок',text:'Кожне третє вбивство запускає вибух, що знищує сусідніх ворогів.',tag:'АТАКА · ЛАНЦЮГ',apply(){sharedRuntime.run.nova++;}},
 {id:'blood',icon:'◇',name:'Жага глибини',text:'Комбо живе вдвічі довше. Кожне дванадцяте вбивство лікує на 1.',tag:'КОМБО · ВІДНОВЛЕННЯ',apply(){sharedRuntime.run.comboDuration=8;sharedRuntime.run.vampire=true;}},
 {id:'lightning',icon:'ϟ',name:'Нерв грози',text:'Убивства запускають блискавку в сусіднього ворога. Повторний вибір збільшує дальність.',tag:'БЛИСКАВКА · ЛАНЦЮГ',apply(){sharedRuntime.run.lightning++;}},
 {id:'frost',icon:'❄',name:'Крижаний слід',text:'Ривок заморожує сусідів на 2 секунди. Заморожені вороги розлітаються крижаними уламками.',tag:'КРИГА · КОНТРОЛЬ',apply(){sharedRuntime.run.frost++;}},
 {id:'ember',icon:'♨',name:'Живий попіл',text:'Убиті вороги залишають дружній вогонь, що спалює інших потвор.',tag:'ВОГОНЬ · ЗОНА',apply(){sharedRuntime.run.ember++;}},
 {id:'echo',icon:'⋮',name:'Луна падіння',text:'Після ривка з’являється примарне лезо, яке повторює удар униз.',tag:'ЛУНА · АТАКА',apply(){sharedRuntime.run.echo++;}},
 {id:'shield',icon:'⬢',name:'Бурштиновий оберіг',text:'Щит поглинає одну атаку й відновлюється кожні 18 секунд.',tag:'ЩИТ · ЗАХИСТ',apply(){sharedRuntime.run.ward=true;sharedRuntime.player.ward=true;sharedRuntime.run.wardTime=0;}},
 {id:'storm',icon:'✺',name:'Іскра ризику',text:'Близьке ухилення випускає три самонавідні іскри в потвор.',tag:'УХИЛЕННЯ · АТАКА',apply(){sharedRuntime.run.storm++;}},
 {id:'bloom',icon:'✿',name:'Серце грибниці',text:'Кожен п’ятий новий об’єкт для відскоку лікує. Перший відскок випускає дружні спори.',tag:'ВІДСКОК · ЗЦІЛЕННЯ',apply(){sharedRuntime.run.bloom++;}},
 {id:'rebound',icon:'↯',name:'Пружна кров',text:'Відскоки підкидають вище. Удар після відскоку завдає +1 шкоду босу.',tag:'ВІДСКОК · ІМПУЛЬС',apply(){sharedRuntime.run.rebound++;}},
 {id:'leech',icon:'◈',name:'Пожирач часу',text:'При ударі витрачає 65 фокусу замість здоров’я. Працює, поки вистачає фокусу.',tag:'ФОКУС · ЗАХИСТ',apply(){sharedRuntime.run.leech=true;}},
 {id:'harvest',icon:'⁕',name:'Золотий дощ',text:'Кожне вбивство залишає додаткові уламки. Підбір частково відновлює ривок.',tag:'ЗДОБИЧ · ЕНЕРГІЯ',apply(){sharedRuntime.run.harvest++;}}
];
sharedRuntime.attackNames = {peal:'ПРИЦІЛЬНИЙ ПЕРЕДЗВІН',columns:'ЗВУКОВІ СТОВПИ',resonance:'КІЛЬЦЕ РЕЗОНАНСУ',spores:'СПОРОВА СПІРАЛЬ',seeds:'ОТРУЙНЕ НАСІННЯ',brood:'ПОКЛИК ЗГРАЇ',lances:'ПРИЦІЛЬНІ ПРОМЕНІ',firewall:'ВОГНЯНИЙ ЗАСЛІН',spiral:'СПІРАЛЬ ЖАРУ',meteors:'МЕТЕОРНИЙ ДОЩ'};
};

});
