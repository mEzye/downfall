// runtime: subsystem factory. The shared runtime is private to the bootstrap.
window.DownfallGame.register('runtime', function(sharedRuntime) {
'use strict';

return function initializeRuntime() {
sharedRuntime.$ = id => document.getElementById(id);
sharedRuntime.canvas = sharedRuntime.$('world');
sharedRuntime.ctx = sharedRuntime.canvas.getContext('2d', { alpha:false });
sharedRuntime.foregroundCanvas = sharedRuntime.$('title-foreground');
sharedRuntime.foregroundCtx = sharedRuntime.foregroundCanvas.getContext('2d');
sharedRuntime.TAU = Math.PI * 2;
sharedRuntime.clamp = (n,a,b) => Math.max(a,Math.min(b,n));
sharedRuntime.rand = (a,b) => a+Math.random()*(b-a);
sharedRuntime.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
sharedRuntime.content = window.DownfallContent;
sharedRuntime.balance = sharedRuntime.content.balance;
sharedRuntime.W = 960;
sharedRuntime.H = 540;
sharedRuntime.dpr = 1;
sharedRuntime.state = 'title';
sharedRuntime.time = 0;
sharedRuntime.last = 0;
sharedRuntime.cam = 0;
sharedRuntime.shake = 0;
sharedRuntime.flash = 0;
sharedRuntime.hitstop = 0;
sharedRuntime.toastTimer = 0;
sharedRuntime.count = 0;
sharedRuntime.entities = [];
sharedRuntime.particles = [];
sharedRuntime.labels = [];
sharedRuntime.trails = [];
sharedRuntime.generated = 0;
sharedRuntime.seed = 0;
sharedRuntime.run = null;
sharedRuntime.player = null;
sharedRuntime.upgradeChoices = [];
sharedRuntime.pendingUpgrade = false;
sharedRuntime.menuSelection = 0;
sharedRuntime.keys = new Set();
sharedRuntime.heldTouch = new Set();
sharedRuntime.hintStarted = -1;
sharedRuntime.hudClock = 0;
sharedRuntime.quality = 1;
sharedRuntime.frameCosts = [];
sharedRuntime.perfVisible = false;
sharedRuntime.best = 0;
sharedRuntime.muted = false;
try { sharedRuntime.best=Number(localStorage.getItem('downfall-best-v2'))||0; sharedRuntime.muted=localStorage.getItem('downfall-muted')==='true'; } catch {}
sharedRuntime.$('title-best').textContent=sharedRuntime.best+' м';
sharedRuntime.palettes = [
 {name:'ЗАТОНУЛИЙ ХРАМ',layer:'ШАР I',bg:'#091e25',column:'#0c252d',back:'#102c33',shadow:'#091c23',rock:'#1d3c40',light:'#34564f',edge:'#668375',moss:'#59806a',accent:'#99d6b1',fog:'#183f40'},
 {name:'ГРИБНЕ СЕРЦЕ',layer:'ШАР II',bg:'#17192d',column:'#1e2036',back:'#25283e',shadow:'#121424',rock:'#373b51',light:'#4b5264',edge:'#7a8190',moss:'#8e839b',accent:'#cf9ce3',fog:'#383450'},
 {name:'ВУГІЛЬНА БЕЗОДНЯ',layer:'ШАР III',bg:'#291a24',column:'#322029',back:'#39272e',shadow:'#22151c',rock:'#503332',light:'#704a40',edge:'#aa7860',moss:'#b47f51',accent:'#f2aa6c',fog:'#58332b'}
];
sharedRuntime.biome = 0;
sharedRuntime.pal = sharedRuntime.palettes[0];
sharedRuntime.backCache = null;
sharedRuntime.wallCache = null;
sharedRuntime.glows = {};
sharedRuntime.effects = [];
sharedRuntime.coachTimer = 0;
sharedRuntime.grazeTimer = 0;
sharedRuntime.selectedLevel = 0;
sharedRuntime.startingLevel = 0;
sharedRuntime.completedBosses = 0;
sharedRuntime.devUnlock = false;
sharedRuntime.titleTransition = null;
sharedRuntime.titleScroll = 0;
sharedRuntime.launch = null;
sharedRuntime.titleCrossingDuration = 1.25;
sharedRuntime.titleIdleSpeed = 34;
sharedRuntime.titleFarSpeed = .54;
sharedRuntime.titleWallSpeed = .98;
try { sharedRuntime.completedBosses=Number(localStorage.getItem('downfall-bosses-v1'))||0; } catch {}
};

});
