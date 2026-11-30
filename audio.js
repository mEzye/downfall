// audio: subsystem factory. The shared runtime is private to the bootstrap.
window.DownfallGame.register('audio', function(sharedRuntime) {
'use strict';

return function initializeAudio() {
sharedRuntime.audio = {ctx:null,master:null,music:null,wind:null,next:0,step:0,active:0,theme:'',noiseBuffer:null,
 init(){
  if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});return;}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  try{
   this.ctx=new AC();const a=this.ctx;a.addEventListener('statechange',sharedRuntime.updateSoundButton);
   this.master=a.createGain();this.master.gain.value=sharedRuntime.muted?0:.65;
   const compressor=a.createDynamicsCompressor();compressor.threshold.value=-20;compressor.ratio.value=5;compressor.knee.value=15;
   this.master.connect(compressor);compressor.connect(a.destination);
   this.music=a.createGain();this.music.gain.value=.33;this.music.connect(this.master);
   const delay=a.createDelay(.8),feedback=a.createGain(),wet=a.createGain();delay.delayTime.value=.28;feedback.gain.value=.23;wet.gain.value=.14;this.music.connect(delay);delay.connect(feedback);feedback.connect(delay);delay.connect(wet);wet.connect(this.master);
   this.noiseBuffer=a.createBuffer(1,a.sampleRate,a.sampleRate);const white=this.noiseBuffer.getChannelData(0);for(let i=0;i<white.length;i++)white[i]=sharedRuntime.rand(-1,1);
   const b=a.createBuffer(1,a.sampleRate*3,a.sampleRate),d=b.getChannelData(0);let brown=0;
   for(let i=0;i<d.length;i++){brown=(brown+sharedRuntime.rand(-.025,.025))*.99;d[i]=brown;}
   const noise=a.createBufferSource();noise.buffer=b;noise.loop=true;
   const filter=a.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1000;
   this.wind=a.createGain();this.wind.gain.value=.12;noise.connect(filter);filter.connect(this.wind);this.wind.connect(this.music);noise.start();
   [55,82.4069,110.15].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;g.gain.value=[.12,.04,.025][i];o.connect(g);g.connect(this.music);o.start();});
   this.next=a.currentTime+.3;
  }catch{this.ctx=null;this.master=null;}
 },
 tone(f,d=.15,type='sine',vol=.1,to=0,delay=0,musical=false){
  if(!this.ctx||sharedRuntime.muted||this.active>44)return;const a=this.ctx,t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();this.active++;
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(Math.max(15,to),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.001,vol),t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(musical?this.music:this.master);o.start(t);o.stop(t+d+.015);o.onended=()=>{o.disconnect();g.disconnect();this.active--;};
 },
 noise(d=.15,vol=.1,f=1700){
  if(!this.ctx||sharedRuntime.muted||this.active>44)return;const a=this.ctx,t=a.currentTime;
  const s=a.createBufferSource(),filter=a.createBiquadFilter(),g=a.createGain();s.buffer=this.noiseBuffer;filter.type='lowpass';filter.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(filter);filter.connect(g);g.connect(this.master);this.active++;s.start(t,0,Math.min(d,.95));s.onended=()=>{s.disconnect();filter.disconnect();g.disconnect();this.active--;};
 },
 wallPass(duration){
  if(!this.ctx||sharedRuntime.muted||this.active>=44)return;
  const context=this.ctx;
  const start=context.currentTime+duration*.12;
  const nearest=context.currentTime+duration*.43;
  const end=context.currentTime+duration*.94;
  const air=context.createBufferSource();
  const filter=context.createBiquadFilter();
  const gain=context.createGain();
  air.buffer=this.noiseBuffer;
  air.loop=true;
  filter.type='lowpass';
  filter.frequency.value=560;
  filter.Q.value=.15;
  gain.gain.setValueAtTime(.001,start);
  gain.gain.linearRampToValueAtTime(.075,nearest);
  gain.gain.linearRampToValueAtTime(.04,nearest+duration*.17);
  gain.gain.exponentialRampToValueAtTime(.001,end);
  air.connect(filter);filter.connect(gain);gain.connect(this.master);
  this.active++;
  air.onended=()=>{air.disconnect();filter.disconnect();gain.disconnect();this.active--;};
  air.start(start);air.stop(end);
  this.tone(68,.16,'triangle',.1,56,duration*.40);
  this.tone(48,.22,'triangle',.063,42,duration*.47);
 },
 event(name,n=0){
  if(name==='dash'){this.noise(.16,.14,2600);this.tone(210,.19,'sawtooth',.055,42);}
  if(name==='kill'){this.noise(.13,.16,1400);this.tone(90,.14,'triangle',.2,28);this.tone(330*Math.pow(1.075,Math.min(n,12)),.17,'square',.035,550);}
  if(name==='gem'){this.tone(660*Math.pow(1.059,Math.min(n,10)),.13,'sine',.075,1000);}
  if(name==='hurt'){this.noise(.33,.25,650);this.tone(130,.3,'sawtooth',.12,33);}
  if(name==='near'){this.tone(440,.22,'sine',.06,880);}
  if(name==='empty'){this.tone(85,.08,'triangle',.07,60);}
  if(name==='level-select'){this.noise(.045,.085,1900);this.tone(245,.07,'triangle',.065,140);}
  if(name==='upgrade'){[220,277.18,329.63,440,659.25].forEach((f,i)=>this.tone(f,.7,'sine',.09,0,i*.085));}
  if(name==='select'){[440,659.25,880].forEach((f,i)=>this.tone(f,.25,'triangle',.09,0,i*.08));}
  if(name==='death'){this.tone(165,1.5,'triangle',.15,28);this.noise(.8,.2,650);}
  if(name==='boss'){this.tone(55,1.2,'sawtooth',.13,35);this.noise(.6,.19,700);}
  if(name==='bounce'){[330,494,660].forEach((f,i)=>this.tone(f,.18,'triangle',.095,0,i*.035));this.noise(.07,.065,2200);}
  if(name==='prism'){[880,1175,1568].forEach((f,i)=>this.tone(f,.3,'sine',.055,0,i*.035));}
  if(name==='flow'){this.noise(.3,.1,1800);this.tone(165,.35,'sine',.1,660);}
  if(name==='frost'){this.noise(.16,.065,7000);this.tone(1700,.28,'sine',.04,900);}
  if(name==='lightning'){this.noise(.1,.12,5000);this.tone(70,.12,'sawtooth',.04,25);}
  if(name==='shield'){this.tone(550,.36,'sine',.1,220);this.noise(.14,.08,3400);}
  if(name==='bell'){this.tone(147,.8,'sine',.13);this.tone(440,.55,'sine',.045);}
  if(name==='spores'){this.noise(.2,.08,800);this.tone(277,.3,'triangle',.07,130);}
  if(name==='laser'){this.tone(740,.3,'sawtooth',.04,110);this.noise(.3,.1,3200);}
  if(name==='victory'){[220,277.18,329.63,440,554.37,659.25,880].forEach((f,i)=>this.tone(f,1.2,'triangle',.065,0,i*.12));}
 },
 score(theme){
  const a=this.ctx,c=sharedRuntime.content.music[theme],midi=n=>440*Math.pow(2,(n-69)/12),s=this.step++,beat=s%16,bar=Math.floor(s/16),root=c.root+c.chords[bar%4],wait=Math.max(0,this.next-a.currentTime);
  if(beat===0){[0,3,7].forEach((n,i)=>this.tone(midi(root+n+12),3.2,'sine',.055,0,wait+i*.025,true));}
  if(beat%4===0)this.tone(midi(root+(beat===8?7:0)),.32,c.boss?'triangle':'sine',.15,0,wait,true);
  if(s%2===0)this.tone(midi(root+12+c.arp[(s/2)%8]),c.boss?.2:.36,'triangle',c.boss?.055:.045,0,wait,true);
  const note=c.lead[(beat+(Math.floor(bar/4)%2)*4)%16];
  if(note>=0&&(theme!=='title'||beat%4===0))this.tone(midi(root+note+12),.25,theme==='grove'?'sine':'triangle',c.boss?.085:.065,0,wait,true);
  // Percussion is synthesized once per scheduled step, never by frame count.
  if(theme!=='title'){
   if(beat%4===0)this.tone(100,.13,'sine',c.boss?.1:.055,33,wait,true);
   if(beat%8===4)this.tone(150,.07,'triangle',.06,85,wait,true);
   if(beat%(c.hat||4)===0)this.tone(5200,.025,'square',.006,3100,wait,true);
  }
 },
 update(){
  if(!this.ctx)return;const a=this.ctx,playing=sharedRuntime.state==='playing';
  this.music.gain.setTargetAtTime(playing?.4:sharedRuntime.state==='title'?.27:.07,a.currentTime,.25);
  this.wind.gain.setTargetAtTime(sharedRuntime.player&&sharedRuntime.player.dashing>0?.65:playing?.2:.1,a.currentTime,.2);
  const theme=sharedRuntime.state==='title'?'title':sharedRuntime.run?.boss?(sharedRuntime.run.boss.id==='forge'?'heart':sharedRuntime.run.boss.id==='mother'?'mother':'bell'):['temple','grove','forge'][sharedRuntime.biome];
  if(this.theme!==theme){this.theme=theme;this.step=0;this.next=a.currentTime+.05;}
  if(!playing&&sharedRuntime.state!=='title'){this.next=a.currentTime+.1;return;}
  if(this.next<a.currentTime-.1)this.next=a.currentTime;
  let scheduled=0;while(this.next<a.currentTime+.08&&scheduled++<3){this.score(theme);this.next+=60/sharedRuntime.content.music[theme].bpm/4;}
 }
};
};

});
