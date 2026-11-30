// game: subsystem factory. The shared runtime is private to the bootstrap.
window.DownfallGame.register('game', function(sharedRuntime) {
'use strict';
function frame(stamp){
 const realDt=sharedRuntime.last?Math.min((stamp-sharedRuntime.last)/1000,.04):1/60;sharedRuntime.last=stamp;const start=performance.now();
 sharedRuntime.update(realDt);sharedRuntime.updateLaunch();
 if((sharedRuntime.state==='title'||sharedRuntime.launch)&&!sharedRuntime.reduced){
  if(sharedRuntime.titleTransition){
   const progress=sharedRuntime.clamp((sharedRuntime.time-sharedRuntime.titleTransition.start)/sharedRuntime.titleCrossingDuration,0,1);
   // Integral of a raised cosine speed pulse, with idle speed at both ends.
   const travel=progress-Math.sin(progress*sharedRuntime.TAU)/sharedRuntime.TAU;
   sharedRuntime.titleScroll=sharedRuntime.titleTransition.scrollStart+sharedRuntime.titleIdleSpeed*sharedRuntime.titleCrossingDuration*progress+
    (sharedRuntime.titleTransition.distance-sharedRuntime.titleIdleSpeed*sharedRuntime.titleCrossingDuration)*travel;
  }else sharedRuntime.titleScroll+=realDt*sharedRuntime.titleIdleSpeed;
 }
 sharedRuntime.render();const cost=performance.now()-start;
 sharedRuntime.sampleTime+=realDt;sharedRuntime.sampleFrames++;sharedRuntime.sampleCpu+=cost;sharedRuntime.metrics.frames++;sharedRuntime.metrics.maxEntities=Math.max(sharedRuntime.metrics.maxEntities,sharedRuntime.entities.length);sharedRuntime.metrics.maxParticles=Math.max(sharedRuntime.metrics.maxParticles,sharedRuntime.particles.length);
 if(sharedRuntime.sampleTime>=1){sharedRuntime.metrics.cpuMs=sharedRuntime.sampleCpu/sharedRuntime.sampleFrames;sharedRuntime.metrics.fps=Math.round(sharedRuntime.sampleFrames/sharedRuntime.sampleTime);if(sharedRuntime.metrics.cpuMs>13)sharedRuntime.quality=0;else if(sharedRuntime.metrics.cpuMs<6)sharedRuntime.quality=1;sharedRuntime.sampleTime=0;sharedRuntime.sampleFrames=0;sharedRuntime.sampleCpu=0;}
 requestAnimationFrame(frame);
};
return function initializeGame() {
sharedRuntime.metrics = {cpuMs:0,fps:0,maxEntities:0,maxParticles:0,frames:0};
Object.defineProperty(window,'downfall',{value:{get state(){return sharedRuntime.state;},get metrics(){return {...sharedRuntime.metrics,effects:sharedRuntime.effects.length,audioVoices:sharedRuntime.audio.active,music:sharedRuntime.audio.theme};},get run(){return sharedRuntime.run?{depth:sharedRuntime.run.depth,elapsed:sharedRuntime.run.elapsed,hp:sharedRuntime.player.hp,kills:sharedRuntime.run.kills,shards:sharedRuntime.run.shards,combo:sharedRuntime.run.combo,mutations:sharedRuntime.run.chosen.map(m=>m.id),bossHp:sharedRuntime.run.boss?.hp,bossId:sharedRuntime.run.boss?.id,bosses:sharedRuntime.run.cleared,bounces:sharedRuntime.run.bounces,grazes:sharedRuntime.run.nearCount,won:sharedRuntime.run.won}:null;},get scene(){return sharedRuntime.player?{width:sharedRuntime.W,height:sharedRuntime.H,player:{x:sharedRuntime.player.x,y:sharedRuntime.player.y,charges:sharedRuntime.player.charges,dashing:sharedRuntime.player.dashing,focus:sharedRuntime.player.focus,vx:sharedRuntime.player.vx,vy:sharedRuntime.player.vy,invuln:sharedRuntime.player.invuln},boss:sharedRuntime.run.boss?{x:sharedRuntime.run.boss.x,y:sharedRuntime.run.boss.y,hp:sharedRuntime.run.boss.hp,phase:sharedRuntime.run.boss.phase,attack:sharedRuntime.run.boss.attack?.kind}:null,objects:sharedRuntime.entities.map(e=>({type:e.type,kind:e.kind,x:e.x,y:e.y,w:e.w||0}))}:null;}}});
sharedRuntime.sampleTime = 0;
sharedRuntime.sampleFrames = 0;
sharedRuntime.sampleCpu = 0;
if(!sharedRuntime.muted)sharedRuntime.audio.init();
sharedRuntime.updateSoundButton();
requestAnimationFrame(frame);
};

});
