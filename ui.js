// ui: subsystem factory. The shared runtime is private to the bootstrap.
window.DownfallGame.register('ui', function(sharedRuntime) {
'use strict';
function beginLaunch(){
 if(sharedRuntime.state!=='title'||sharedRuntime.launch)return;
 if(sharedRuntime.reduced){sharedRuntime.reset(sharedRuntime.selectedLevel);return;}
 const level=sharedRuntime.selectedLevel,startY=sharedRuntime.H*.51+Math.sin(sharedRuntime.time*1.3)*5;
 sharedRuntime.reset(level);sharedRuntime.setState('launch');sharedRuntime.show('hud',false);sharedRuntime.show('title',true);
 sharedRuntime.launch={start:sharedRuntime.time,startY,pause:false,scene:sharedRuntime.makeCanvas(sharedRuntime.W,sharedRuntime.H)};
 sharedRuntime.$('title').classList.add('launching');sharedRuntime.$('title').inert=true;sharedRuntime.keys.clear();sharedRuntime.heldTouch.clear();
};

sharedRuntime.updateLaunch = function updateLaunch(){
 if(!sharedRuntime.launch)return;
 if(sharedRuntime.time-sharedRuntime.launch.start>=.6){
  const shouldPause=sharedRuntime.launch.pause||document.hidden;sharedRuntime.launch=null;
  sharedRuntime.$('title').classList.remove('launching');sharedRuntime.$('title').inert=false;
  sharedRuntime.setState('playing');if(shouldPause)pause();
 }
};

function isUnlocked(i){return i===0||!!(sharedRuntime.completedBosses & (1<<(i-1)));};

sharedRuntime.updateLevelMenu = function updateLevelMenu(){
 sharedRuntime.$('levels').innerHTML=sharedRuntime.palettes.map((p,i)=>`<button type="button" data-level="${i}" class="level-button${i===sharedRuntime.selectedLevel?' selected':''}" aria-pressed="${i===sharedRuntime.selectedLevel}" aria-label="${p.name}${!isUnlocked(i)&&!sharedRuntime.devUnlock?' — заблоковано':''}"><span>${i+1}</span>${!isUnlocked(i)&&!sharedRuntime.devUnlock?' 🔒':''}</button>`).join('');
 sharedRuntime.$('level-requirement').textContent=!isUnlocked(1)&&!sharedRuntime.devUnlock?'II: переможи Дзвонаря':!isUnlocked(2)&&!sharedRuntime.devUnlock?'III: переможи Спорову Матір':sharedRuntime.palettes[sharedRuntime.selectedLevel].name;
 document.querySelector('.title-place span:last-child').innerHTML=sharedRuntime.palettes[sharedRuntime.selectedLevel].name+'<small>'+sharedRuntime.palettes[sharedRuntime.selectedLevel].layer+'</small>';
 sharedRuntime.$('dev-unlock').textContent=sharedRuntime.devUnlock?'Повернути блокування':'Розблокувати всі рівні';sharedRuntime.$('dev-unlock').setAttribute('aria-pressed',String(sharedRuntime.devUnlock));
};

function selectLevel(i){
 if(i<0||i>2||i===sharedRuntime.selectedLevel||(!sharedRuntime.devUnlock&&!isUnlocked(i)))return;
 sharedRuntime.selectedLevel=i;
 if(!sharedRuntime.titleTransition)sharedRuntime.changeTitleBiome();
 sharedRuntime.updateLevelMenu();
 sharedRuntime.audio.event('level-select');
};

sharedRuntime.changeTitleBiome = function changeTitleBiome(){
 if(sharedRuntime.biome===sharedRuntime.selectedLevel)return;
 const outgoing={biome:sharedRuntime.biome,pal:sharedRuntime.pal,backCache:sharedRuntime.backCache,wallCache:sharedRuntime.wallCache};
 sharedRuntime.biome=sharedRuntime.selectedLevel;sharedRuntime.pal=sharedRuntime.palettes[sharedRuntime.biome];sharedRuntime.buildScenery();
 sharedRuntime.titleTransition=sharedRuntime.reduced?null:{outgoing,start:sharedRuntime.time,scrollStart:sharedRuntime.titleScroll,distance:sharedRuntime.H*2.25+200};
 if(sharedRuntime.titleTransition)sharedRuntime.audio.wallPass(sharedRuntime.titleCrossingDuration);
};

sharedRuntime.show = function show(id,visible){sharedRuntime.$(id).hidden=!visible;};

sharedRuntime.setState = function setState(next){
 sharedRuntime.state=next;sharedRuntime.show('title',next==='title');sharedRuntime.show('pause',next==='paused');sharedRuntime.show('upgrade',next==='upgrade');sharedRuntime.show('end',next==='ended');sharedRuntime.show('countdown',next==='countdown');
 sharedRuntime.show('hud',!['title','ended'].includes(next));sharedRuntime.show('pause-button',['playing','paused','countdown'].includes(next));sharedRuntime.show('touch',matchMedia('(pointer:coarse)').matches&&next==='playing');
 sharedRuntime.keys.clear();sharedRuntime.heldTouch.clear();
};

sharedRuntime.toast = function toast(text,d=1.7){sharedRuntime.$('toast').textContent=text;sharedRuntime.$('toast').classList.add('show');sharedRuntime.toastTimer=d;};

sharedRuntime.teach = function teach(id,text,duration=5){if(sharedRuntime.run.taught[id]||(sharedRuntime.coachTimer>1&&!id.startsWith('boss')&&!id.endsWith('done')))return;sharedRuntime.run.taught[id]=true;sharedRuntime.$('coach').innerHTML=text;sharedRuntime.coachTimer=duration;sharedRuntime.show('coach',true);};

sharedRuntime.enterUpgrade = function enterUpgrade(){
 sharedRuntime.pendingUpgrade=false;sharedRuntime.player.charges=Math.min(sharedRuntime.run.maxCharges,sharedRuntime.player.charges+1);sharedRuntime.player.focus=sharedRuntime.clamp(sharedRuntime.player.focus+sharedRuntime.balance.upgradeFocus,0,100);
 const single=new Set(['blood','shield','leech','bloom','storm','echo']);
 const pool=sharedRuntime.mutations.filter(m=>(m.id!=='shell'||sharedRuntime.run.maxHp<sharedRuntime.balance.maxHp)&&(m.id!=='charge'||sharedRuntime.run.maxCharges<sharedRuntime.balance.maxCharges)&&(m.id!=='fang'||sharedRuntime.run.fang<2)&&(m.id!=='orbit'||sharedRuntime.run.orbit<2)&&(!single.has(m.id)||!sharedRuntime.run.chosen.some(c=>c.id===m.id)));
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}sharedRuntime.upgradeChoices=pool.slice(0,3);
 sharedRuntime.$('upgrade-cards').innerHTML=sharedRuntime.upgradeChoices.map((m,i)=>`<button class="upgrade-card" data-choice="${i}"><span class="choice-num">0${i+1}</span><span class="relic-icon">${m.icon}</span><h3>${m.name}</h3><p>${m.text}</p><span class="tag">${m.tag}</span></button>`).join('');
 sharedRuntime.setState('upgrade');sharedRuntime.audio.event('upgrade');sharedRuntime.$('upgrade-cards').querySelector('button').focus({preventScroll:true});
};

function choose(i){
 if(sharedRuntime.state!=='upgrade'||!sharedRuntime.upgradeChoices[i])return;const m=sharedRuntime.upgradeChoices[i];m.apply();sharedRuntime.run.chosen.push(m);sharedRuntime.run.nextGate+=250;
 sharedRuntime.audio.event('select');startCountdown(1.5);sharedRuntime.toast(m.name,2);sharedRuntime.updateHUD();
};

function startCountdown(duration=3){sharedRuntime.count=duration;sharedRuntime.setState('countdown');sharedRuntime.$('countdown').textContent=Math.ceil(sharedRuntime.count);};

function pause(){if(sharedRuntime.state==='playing'||sharedRuntime.state==='countdown'){sharedRuntime.setState('paused');sharedRuntime.$('resume').focus({preventScroll:true});}};

sharedRuntime.end = function end(won){
 sharedRuntime.run.won=won;sharedRuntime.best=Math.max(sharedRuntime.best,Math.floor(sharedRuntime.run.depth));try{localStorage.setItem('downfall-best-v2',sharedRuntime.best);}catch{}
 sharedRuntime.$('end-eyebrow').textContent=won?'СЕРЦЕ ПРІРВИ ЗНИЩЕНО':'ПРІРВА ЗАБРАЛА СВОЄ';sharedRuntime.$('end-title').textContent=won?'Ти дістався серця.':'Ще одне падіння.';
 sharedRuntime.$('end-depth').textContent=Math.floor(sharedRuntime.run.depth);sharedRuntime.$('end-kills').textContent=sharedRuntime.run.kills;sharedRuntime.$('end-shards').textContent=sharedRuntime.run.shards;sharedRuntime.$('end-combo').textContent='×'+sharedRuntime.run.bestCombo;sharedRuntime.$('end-bounces').textContent=sharedRuntime.run.bounces;sharedRuntime.$('end-bosses').textContent=sharedRuntime.run.cleared+'/3';
 sharedRuntime.$('end-record').textContent=sharedRuntime.run.depth>sharedRuntime.run.previousBest?'НОВА НАЙКРАЩА ГЛИБИНА':'РЕКОРД: '+sharedRuntime.best+' М';sharedRuntime.$('title-best').textContent=sharedRuntime.best+' м';sharedRuntime.setState('ended');sharedRuntime.audio.event(won?'upgrade':'death');sharedRuntime.$('again').focus({preventScroll:true});
};

sharedRuntime.updateHUD = function updateHUD(){
 if(!sharedRuntime.run||!sharedRuntime.player)return;
 const hearts=Array.from({length:sharedRuntime.run.maxHp},(_,i)=>`<span class="heart${i>=sharedRuntime.player.hp?' empty':''}">♥</span>`).join('');if(sharedRuntime.$('health').innerHTML!==hearts)sharedRuntime.$('health').innerHTML=hearts;
 sharedRuntime.$('health').setAttribute('aria-label',`Здоров’я: ${sharedRuntime.player.hp} з ${sharedRuntime.run.maxHp}`);sharedRuntime.$('shards').textContent=sharedRuntime.run.shards;sharedRuntime.$('depth').textContent=Math.floor(sharedRuntime.run.depth);
 sharedRuntime.$('combo').textContent=sharedRuntime.run.combo>=2?'×'+sharedRuntime.run.combo:'';
 document.querySelector('.depth>small').textContent=sharedRuntime.run.boss?'РУБІЖ БОСА':'ГЛИБИНА';
 const nextBoss=sharedRuntime.content.bosses[sharedRuntime.run.cleared];sharedRuntime.$('depth-fill').style.width=sharedRuntime.run.boss?'100%':(sharedRuntime.run.depth%250/250*100)+'%';sharedRuntime.$('next-gate').textContent=sharedRuntime.run.boss?'РИВОК У ЯДРО':sharedRuntime.run.nextGate>=1500?'СЕРЦЕ НА 1500 М':'МУТАЦІЯ НА '+sharedRuntime.run.nextGate+' М';
 sharedRuntime.show('boss-ui',!!sharedRuntime.run.boss);document.querySelector('.biome').classList.toggle('has-boss',!!sharedRuntime.run.boss);
 if(sharedRuntime.run.boss){const b=sharedRuntime.run.boss;sharedRuntime.$('boss-ui').style.setProperty('--boss-color',b.color);sharedRuntime.$('boss-name').textContent=b.name;sharedRuntime.$('boss-phase').textContent='ФАЗА '+(b.phase===1?'I':'II');sharedRuntime.$('boss-health').style.width=(b.hp/b.maxHp*100)+'%';sharedRuntime.$('boss-attack').textContent=b.attack?sharedRuntime.attackNames[b.attack.kind]:'ЯДРО ВІДКРИТЕ · SPACE';}
 const charges=Array.from({length:sharedRuntime.run.maxCharges},(_,i)=>`<i class="charge${i>=sharedRuntime.player.charges?' empty':''}"></i>`).join('');if(sharedRuntime.$('charges').innerHTML!==charges)sharedRuntime.$('charges').innerHTML=charges;
 sharedRuntime.$('focus-fill').style.width=sharedRuntime.player.focus+'%';sharedRuntime.$('biome-name').textContent=sharedRuntime.pal.name;sharedRuntime.$('biome-level').textContent=sharedRuntime.pal.layer;
 const relics=sharedRuntime.run.chosen.map(m=>m.icon).join('');if(sharedRuntime.$('relics').textContent!==relics){sharedRuntime.$('relics').textContent=relics;sharedRuntime.$('relics').title=sharedRuntime.run.chosen.map(m=>m.name).join(', ');}
 sharedRuntime.$('music-now').textContent='♪ '+(sharedRuntime.content.music[sharedRuntime.audio.theme]?.name||sharedRuntime.content.music.title.name);
};

function toggleSound(){sharedRuntime.muted=!sharedRuntime.muted&&sharedRuntime.audio.ctx?.state==='running';sharedRuntime.audio.init();if(sharedRuntime.audio.ctx&&sharedRuntime.audio.master)sharedRuntime.audio.master.gain.setTargetAtTime(sharedRuntime.muted?0:.65,sharedRuntime.audio.ctx.currentTime,.04);try{localStorage.setItem('downfall-muted',sharedRuntime.muted);}catch{}sharedRuntime.updateSoundButton();};

sharedRuntime.updateSoundButton = function updateSoundButton(){const enabled=!sharedRuntime.muted&&sharedRuntime.audio.ctx?.state==='running';sharedRuntime.$('sound').classList.toggle('muted',!enabled);sharedRuntime.$('sound').textContent=enabled?'♪':'♩';sharedRuntime.$('sound').setAttribute('aria-label',enabled?'Вимкнути звук':'Увімкнути звук');sharedRuntime.$('sound').setAttribute('aria-pressed',String(!!enabled));};

function unlockAudio(e){if(e.code==='KeyM'||e.target?.closest?.('#sound'))return;if(!sharedRuntime.muted){sharedRuntime.audio.init();sharedRuntime.updateSoundButton();}};
return function initializeUi() {
addEventListener('pointerdown',unlockAudio,{capture:true});
addEventListener('keydown',unlockAudio,{capture:true});
sharedRuntime.updateSoundButton();
sharedRuntime.$('start').onclick=beginLaunch;
sharedRuntime.$('again').onclick=()=>sharedRuntime.reset();
sharedRuntime.$('restart').onclick=()=>sharedRuntime.reset();
sharedRuntime.$('levels').onclick=e=>{const b=e.target.closest('[data-level]');if(b)selectLevel(Number(b.dataset.level));};
sharedRuntime.$('dev-unlock').onclick=()=>{sharedRuntime.devUnlock=!sharedRuntime.devUnlock;if(!sharedRuntime.devUnlock&&!isUnlocked(sharedRuntime.selectedLevel))selectLevel(0);sharedRuntime.updateLevelMenu();};
sharedRuntime.updateLevelMenu();
sharedRuntime.$('resume').onclick=()=>startCountdown();
sharedRuntime.$('pause-button').onclick=()=>sharedRuntime.state==='paused'?startCountdown():pause();
sharedRuntime.$('sound').onclick=toggleSound;
sharedRuntime.$('to-title').onclick=()=>{sharedRuntime.biome=sharedRuntime.selectedLevel;sharedRuntime.pal=sharedRuntime.palettes[sharedRuntime.biome];sharedRuntime.buildScenery();sharedRuntime.setState('title');sharedRuntime.updateLevelMenu();};
sharedRuntime.$('upgrade-cards').onclick=e=>{const b=e.target.closest('[data-choice]');if(b)choose(Number(b.dataset.choice));};
addEventListener('keydown',e=>{
 if((e.code==='Enter'||e.code==='Space')&&e.target?.closest?.('button'))return;
 if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Tab'].includes(e.code)&&e.code!=='Tab')e.preventDefault();
 if(e.repeat)return;
 if(sharedRuntime.launch)return;
 if(e.code==='KeyM'){toggleSound();return;}if(e.code==='F3'){e.preventDefault();sharedRuntime.perfVisible=!sharedRuntime.perfVisible;return;}
 if(sharedRuntime.state==='title'){if(e.code==='ArrowLeft')selectLevel(sharedRuntime.selectedLevel-1);else if(e.code==='ArrowRight')selectLevel(sharedRuntime.selectedLevel+1);else if(e.code==='Enter'||e.code==='Space')beginLaunch();return;}
 if(sharedRuntime.state==='ended'){if(e.code==='Space')sharedRuntime.reset();return;}
 if(e.code==='Escape'||e.code==='KeyP'){if(sharedRuntime.state==='playing'||sharedRuntime.state==='countdown')pause();else if(sharedRuntime.state==='paused')startCountdown();return;}
 if(sharedRuntime.state==='upgrade'){if(/^Digit[123]$/.test(e.code))choose(Number(e.code.slice(-1))-1);return;}
 if(sharedRuntime.state!=='playing')return;
 sharedRuntime.keys.add(e.code);if(e.code==='Space'||e.code==='ArrowDown'||e.code==='KeyS')sharedRuntime.dash();
});
addEventListener('keyup',e=>sharedRuntime.keys.delete(e.code));
addEventListener('blur',()=>{sharedRuntime.keys.clear();sharedRuntime.heldTouch.clear();if(sharedRuntime.launch)sharedRuntime.launch.pause=true;pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(sharedRuntime.launch)sharedRuntime.launch.pause=true;pause();}});
for(const [id,action] of [['left-touch','left'],['right-touch','right'],['focus-touch','focus'],['dash-touch','dash']]){
 const el=sharedRuntime.$(id);el.addEventListener('pointerdown',e=>{e.preventDefault();el.setPointerCapture(e.pointerId);if(action==='dash')sharedRuntime.dash();else sharedRuntime.heldTouch.add(action);});
 const release=e=>{e.preventDefault();sharedRuntime.heldTouch.delete(action);};el.addEventListener('pointerup',release);el.addEventListener('pointercancel',release);el.addEventListener('lostpointercapture',()=>sharedRuntime.heldTouch.delete(action));
}
};

});
