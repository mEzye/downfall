// renderer: subsystem factory. The shared runtime is private to the bootstrap.
window.DownfallGame.register('renderer', function(sharedRuntime) {
'use strict';
sharedRuntime.makeCanvas = function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;};

function glow(color){if(sharedRuntime.glows[color])return sharedRuntime.glows[color];const c=sharedRuntime.makeCanvas(96,96),g=c.getContext('2d'),gr=g.createRadialGradient(48,48,0,48,48,48);gr.addColorStop(0,color);gr.addColorStop(.2,color+'88');gr.addColorStop(1,color+'00');g.fillStyle=gr;g.fillRect(0,0,96,96);return sharedRuntime.glows[color]=c;};

function light(x,y,r,color,alpha=.4){sharedRuntime.ctx.globalAlpha=alpha;sharedRuntime.ctx.drawImage(glow(color),x-r,y-r,r*2,r*2);sharedRuntime.ctx.globalAlpha=1;};

function rect(x,y,w,h,c){sharedRuntime.ctx.fillStyle=c;sharedRuntime.ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h));};

function line(x1,y1,x2,y2,c,width=1){sharedRuntime.ctx.strokeStyle=c;sharedRuntime.ctx.lineWidth=width;sharedRuntime.ctx.beginPath();sharedRuntime.ctx.moveTo(Math.round(x1),Math.round(y1));sharedRuntime.ctx.lineTo(Math.round(x2),Math.round(y2));sharedRuntime.ctx.stroke();};

function poly(points,c){sharedRuntime.ctx.fillStyle=c;sharedRuntime.ctx.beginPath();points.forEach((p,i)=>i?sharedRuntime.ctx.lineTo(p[0],p[1]):sharedRuntime.ctx.moveTo(p[0],p[1]));sharedRuntime.ctx.closePath();sharedRuntime.ctx.fill();};

function pixelSprite(rows,colors){const c=sharedRuntime.makeCanvas(Math.max(...rows.map(r=>r.length)),rows.length),g=c.getContext('2d');rows.forEach((r,y)=>[...r].forEach((p,x)=>{if(colors[p]){g.fillStyle=colors[p];g.fillRect(x,y,1,1);}}));return c;};

function rng(n){let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};

sharedRuntime.buildScenery = function buildScenery(){
 sharedRuntime.backCache=sharedRuntime.makeCanvas(sharedRuntime.W,820);const g=sharedRuntime.backCache.getContext('2d');g.fillStyle=sharedRuntime.pal.bg;g.fillRect(0,0,sharedRuntime.W,820);
 // Distant cut-stone architecture. Repeating vertically without a hard seam.
 for(let layer=0;layer<2;layer++){
  const spacing=layer?145:205,off=layer?62:10;
  g.fillStyle=layer?sharedRuntime.pal.back:sharedRuntime.pal.column;
  for(let x=off-60;x<sharedRuntime.W+80;x+=spacing){g.fillRect(x,0,18,820);g.fillRect(x+29,0,8,820);for(let y=100;y<820;y+=205){g.fillRect(x-15,y,65,9);g.fillRect(x-7,y+9,49,6);g.fillRect(x+18,y+15,8,180);}}
 }
 for(let i=0;i<180;i++){g.fillStyle=i%3?sharedRuntime.pal.back:sharedRuntime.pal.light;g.globalAlpha=i%3?.25:.1;g.fillRect(rng(i+1)*sharedRuntime.W,rng(i+19)*820,2+rng(i+65)*5,2);}g.globalAlpha=1;
 if(sharedRuntime.biome===1){for(let i=0;i<6;i++){const x=rng(i+3)*sharedRuntime.W,y=i*136,w=35+rng(i+4)*45;g.fillStyle='#2e2b46';g.fillRect(x-5,y,10,120);g.fillRect(x-w,y,w*2,12);g.fillRect(x-w*.7,y-13,w*1.4,13);g.fillRect(x-w*.35,y-22,w*.7,9);g.fillStyle='#4b3c5f';g.fillRect(x-w+5,y+9,w*2-10,2);}}
 if(sharedRuntime.biome===2){for(let i=0;i<8;i++){const x=rng(i+17)*sharedRuntime.W,y=i*103;g.fillStyle='#493032';g.fillRect(x-3,y-45,6,90);g.fillRect(x-45,y-3,90,6);g.fillRect(x-28,y-28,56,56);g.fillStyle='#2c242e';g.fillRect(x-20,y-20,40,40);g.fillRect(x-6,y-6,12,12);}}
 sharedRuntime.wallCache=sharedRuntime.makeCanvas(110,768);const a=sharedRuntime.wallCache.getContext('2d');
 for(let y=0;y<768;y+=16){const edge=58+Math.floor(rng(y+18)*25);a.fillStyle=sharedRuntime.pal.shadow;a.fillRect(0,y,edge+10,17);a.fillStyle=sharedRuntime.pal.rock;a.fillRect(0,y,edge,16);a.fillStyle=sharedRuntime.pal.light;a.fillRect(0,y,edge-2,2);a.fillStyle=sharedRuntime.pal.back;a.fillRect(edge-5,y+6,5,10);for(let x=4;x<edge-8;x+=15){const r=rng(x+y*17);a.fillStyle=r>.5?sharedRuntime.pal.light:sharedRuntime.pal.back;a.fillRect(x,y+3+r*6,5+r*7,3);if(r>.7){a.fillStyle=sharedRuntime.pal.edge;a.fillRect(x,y+2,5,1);}}if(rng(y)> .55){a.fillStyle=sharedRuntime.pal.moss;a.fillRect(edge-6,y,7,4);a.fillRect(edge-4,y+4,3,7+rng(y+3)*12);}}
};

function resize(){
 const ratio=innerWidth/Math.max(1,innerHeight);sharedRuntime.H=Math.round(sharedRuntime.clamp(innerHeight/2.15,320,540));sharedRuntime.W=Math.round(sharedRuntime.H*ratio);
 if(sharedRuntime.W<280){sharedRuntime.W=280;sharedRuntime.H=Math.round(sharedRuntime.W/ratio);}if(sharedRuntime.W>1160){sharedRuntime.W=1160;sharedRuntime.H=Math.round(sharedRuntime.W/ratio);}
 sharedRuntime.canvas.width=sharedRuntime.W;sharedRuntime.canvas.height=sharedRuntime.H;sharedRuntime.ctx.imageSmoothingEnabled=false;sharedRuntime.dpr=innerWidth/sharedRuntime.W;
 sharedRuntime.foregroundCanvas.width=sharedRuntime.W;sharedRuntime.foregroundCanvas.height=sharedRuntime.H;
 if(sharedRuntime.state==='title'&&sharedRuntime.titleTransition){sharedRuntime.titleTransition=null;sharedRuntime.biome=sharedRuntime.selectedLevel;sharedRuntime.pal=sharedRuntime.palettes[sharedRuntime.biome];}
 sharedRuntime.buildScenery();if(sharedRuntime.player)sharedRuntime.player.x=sharedRuntime.clamp(sharedRuntime.player.x,sharedRuntime.playerEdge(),sharedRuntime.W-sharedRuntime.playerEdge());
};

sharedRuntime.playerEdge = function playerEdge(){return sharedRuntime.W<440?58:84;};

sharedRuntime.spawnEdge = function spawnEdge(){return sharedRuntime.W<440?77:100;};

function drawBackdrop(scroll,title=false){
 drawCavernDepth(scroll,title);
 drawCavernWalls(scroll);
 drawCavernVignette();
};

function drawCavernDepth(scroll,title){
 sharedRuntime.ctx.fillStyle=sharedRuntime.pal.bg;sharedRuntime.ctx.fillRect(0,0,sharedRuntime.W,sharedRuntime.H);
 const by=-(scroll*(title?sharedRuntime.titleFarSpeed:.18))%820;
 for(let y=by;y<sharedRuntime.H;y+=820)sharedRuntime.ctx.drawImage(sharedRuntime.backCache,0,Math.floor(y));
 // Waterlit shafts of light, drawn as discrete pixel bands.
 sharedRuntime.ctx.globalAlpha=.045;for(let i=0;i<5;i++){const x=(sharedRuntime.W*.19+i*sharedRuntime.W*.2+Math.sin(sharedRuntime.time*.1+i)*5);poly([[x-12,0],[x+15,0],[x-80,sharedRuntime.H],[x-125,sharedRuntime.H]],sharedRuntime.pal.accent);}sharedRuntime.ctx.globalAlpha=1;
 const ringX=title?sharedRuntime.W*.73:sharedRuntime.W*.5;
 const ringY=title?sharedRuntime.H+135-wrap(sharedRuntime.H*.56+135+scroll*sharedRuntime.titleFarSpeed,sharedRuntime.H+270):((360-scroll*.1)%(sharedRuntime.H+350)+sharedRuntime.H+350)%(sharedRuntime.H+350)-100;
 drawRing(ringX,ringY,title?111:125,title?.9:.35);
 // Parallax broken islands and masonry.
 const sy=scroll*.43;
 for(let i=0;i<7;i++){
  const y=((i*157-sy)%(sharedRuntime.H+180)+sharedRuntime.H+180)%(sharedRuntime.H+180)-80,left=i%2===0,x=left?45:sharedRuntime.W-125,width=60+rng(i+4)*70;
  rect(x,y,width,8,sharedRuntime.pal.back);rect(x+8,y+8,width-18,9,sharedRuntime.pal.back);rect(x+18,y+17,width-35,13,sharedRuntime.pal.back);
  for(let j=0;j<3;j++)rect(x+15+j*15,y+25,4,14+rng(i+j)*26,sharedRuntime.pal.back);
 }
 // Slow luminous motes, no allocations in the render loop.
 for(let i=0;i<(sharedRuntime.quality?48:25);i++){
  const x=rng(i+52)*sharedRuntime.W+Math.sin(sharedRuntime.time*.4+i)*7,y=((rng(i+76)*sharedRuntime.H-sharedRuntime.time*(2+rng(i)*5)-scroll*.32)%sharedRuntime.H+sharedRuntime.H)%sharedRuntime.H;
  sharedRuntime.ctx.globalAlpha=.15+(Math.sin(sharedRuntime.time+i)+1)*.15;rect(x,y,i%7===0?2:1,sharedRuntime.biome===2?2:1,i%4===0?'#e3c18b':sharedRuntime.pal.accent);
 }sharedRuntime.ctx.globalAlpha=1;
 if(sharedRuntime.biome===0){for(let i=0;i<8;i++){const x=i%2?sharedRuntime.W-80-rng(i)*12:80+rng(i)*12,yy=((sharedRuntime.time*80+i*101-scroll*.6)%sharedRuntime.H+sharedRuntime.H)%sharedRuntime.H;rect(x,yy,1,7,'#69a2a344');}}
 if(sharedRuntime.biome===1){for(let i=0;i<(sharedRuntime.quality?12:5);i++){const x=rng(i+93)*sharedRuntime.W+Math.sin(sharedRuntime.time*.5+i)*12,y=((rng(i+17)*sharedRuntime.H-sharedRuntime.time*6-scroll*.25)%sharedRuntime.H+sharedRuntime.H)%sharedRuntime.H;rect(x,y,2,2,'#c6abd573');if(i%4===0)light(x,y,16,'#c7a0e4',.08);}}
 if(sharedRuntime.biome===2){for(let i=0;i<8;i++){const x=i%2?sharedRuntime.W-73:73,yy=((i*95-scroll*.5)%(sharedRuntime.H+100)+sharedRuntime.H+100)%(sharedRuntime.H+100)-50;rect(x,yy,2,25,'#ae6c4a');light(x,yy+10,35,'#eb9d64',.11);}}
};

function drawCavernWalls(scroll){
 const wy=-(scroll*sharedRuntime.titleWallSpeed)%768,wallWidth=sharedRuntime.W<440?76:110;
 for(let y=wy;y<sharedRuntime.H;y+=768){sharedRuntime.ctx.drawImage(sharedRuntime.wallCache,0,0,110,768,0,Math.floor(y),wallWidth,768);sharedRuntime.ctx.save();sharedRuntime.ctx.translate(sharedRuntime.W,Math.floor(y));sharedRuntime.ctx.scale(-1,1);sharedRuntime.ctx.drawImage(sharedRuntime.wallCache,0,0,110,768,0,0,wallWidth,768);sharedRuntime.ctx.restore();}
 for(let side=0;side<2;side++){
  for(let i=0;i<5;i++){
   const y=((i*190-scroll)%(sharedRuntime.H+190)+sharedRuntime.H+190)%(sharedRuntime.H+190)-60,wallX=sharedRuntime.W<440?46:67,x=side?sharedRuntime.W-wallX:wallX;
   if(i%2===0)drawLantern(x,y,i);else drawPlant(x,y,side?-1:1,i);
  }
 }
};

function drawCavernVignette(){
 const vignette=sharedRuntime.ctx.createLinearGradient(0,0,0,sharedRuntime.H);vignette.addColorStop(0,'#06131c77');vignette.addColorStop(.2,'#06131c00');vignette.addColorStop(.75,'#06131c00');vignette.addColorStop(1,'#06131c99');sharedRuntime.ctx.fillStyle=vignette;sharedRuntime.ctx.fillRect(0,0,sharedRuntime.W,sharedRuntime.H);
};

function drawRing(x,y,r,alpha){
 sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=alpha;
 for(let i=0;i<32;i++){
  const a=i*sharedRuntime.TAU/32,px=Math.round(x+Math.cos(a)*r),py=Math.round(y+Math.sin(a)*r);
  if(i===5||i===20)continue;
  sharedRuntime.ctx.save();sharedRuntime.ctx.translate(px,py);sharedRuntime.ctx.rotate(a);rect(-10,-10,18,20,sharedRuntime.pal.rock);rect(-9,-10,5,19,sharedRuntime.pal.light);rect(7,-8,2,15,sharedRuntime.pal.back);if(i%3===0){rect(-3,-3,6,1,sharedRuntime.pal.edge);rect(-1,-5,1,6,sharedRuntime.pal.edge);}sharedRuntime.ctx.restore();
 }
 // Suspended seal at the center.
 line(x,y-r+12,x,y-28,sharedRuntime.pal.light);line(x-1,y-r+12,x-1,y-28,sharedRuntime.pal.back);
 poly([[x,y-30],[x+18,y],[x,y+30],[x-18,y]],sharedRuntime.pal.rock);poly([[x,y-23],[x+12,y],[x,y+23],[x-12,y]],sharedRuntime.pal.edge);poly([[x,y-15],[x+6,y],[x,y+15],[x-6,y]],'#b0c4a0');
 sharedRuntime.ctx.restore();light(x,y,100,sharedRuntime.pal.accent,alpha*.12);
};

function drawLantern(x,y,i){
 rect(x-4,y-11,8,2,'#6b785e');rect(x-3,y-9,6,15,'#263f3b');rect(x-2,y-7,4,9,'#d9b36c');rect(x-1,y-6,2,6,'#ffdf9c');rect(x-5,y+6,10,3,'#4f6551');
 light(x,y,45,'#edba6e',.23+Math.sin(sharedRuntime.time*6+i)*.025);
};

function drawPlant(x,y,dir,i){
 const col=sharedRuntime.biome===1?'#ac91bb':sharedRuntime.pal.moss;
 for(let j=0;j<3;j++){const xx=x+dir*j*6,yy=y+Math.sin(j+i)*5;rect(xx,yy,2,11+j*3,col);rect(xx-3,yy,8,3,col);rect(xx-5,yy+2,12,2,col);if(sharedRuntime.biome===1)rect(xx-3,yy-1,8,1,'#d2bbcf');else rect(xx-2,yy-1,6,1,sharedRuntime.pal.edge);}
 if(sharedRuntime.biome===1)light(x,y,35,'#ca92e3',.18);
};

function drawHero(x,y,scale=1.3,title=false){
 const dashActive=!title&&sharedRuntime.player.dashing>0,inv=!title&&sharedRuntime.player.invuln>0;
 const sway=Math.sin(sharedRuntime.time*5)*2;
 light(x,y,45*scale,dashActive?'#f4d999':'#b6e2c5',dashActive?.45:.13);
 // Segmented scarf follows wind and horizontal inertia.
 for(let i=7;i>=0;i--){const xx=x-4*scale+Math.sin(sharedRuntime.time*6-i*.55)*2*scale-(title?0:sharedRuntime.player.vx*.01*i),yy=y-(6+i*3)*scale*(!title&&sharedRuntime.player.vy<0?-1:1);
  rect(xx,yy,5*scale,4*scale,i%2?'#d09a62':'#e1b878');rect(xx+scale,yy,scale,3*scale,'#f6d498');}
 if(inv&&Math.floor(sharedRuntime.time*12)%3===0)sharedRuntime.ctx.globalAlpha=.4;
 sharedRuntime.ctx.save();sharedRuntime.ctx.translate(Math.round(x),Math.round(y));if(!sharedRuntime.reduced)sharedRuntime.ctx.rotate(title?-.08:sharedRuntime.clamp(sharedRuntime.player.vx*.0006,-.12,.12));
 sharedRuntime.ctx.drawImage(sharedRuntime.sprites.hero,-sharedRuntime.sprites.hero.width*scale/2,(-12+sway*.25)*scale,sharedRuntime.sprites.hero.width*scale,sharedRuntime.sprites.hero.height*scale);sharedRuntime.ctx.restore();sharedRuntime.ctx.globalAlpha=1;
 if(dashActive){rect(x-7,y+13,14,4,'#f9dfaa');rect(x-3,y+17,6,8,'#fff1be');}
 if(!title&&sharedRuntime.player.ward){sharedRuntime.ctx.strokeStyle='#f1ce8c';sharedRuntime.ctx.globalAlpha=.55+Math.sin(sharedRuntime.time*3)*.12;sharedRuntime.ctx.beginPath();for(let i=0;i<=6;i++){const a=i*sharedRuntime.TAU/6+Math.PI/6;const xx=x+Math.cos(a)*23,yy=y+Math.sin(a)*27;i?sharedRuntime.ctx.lineTo(xx,yy):sharedRuntime.ctx.moveTo(xx,yy);}sharedRuntime.ctx.stroke();sharedRuntime.ctx.globalAlpha=1;}
};

function drawEntity(e){
 const y=Math.round(e.y-sharedRuntime.cam),x=Math.round(e.x);
 if(!['gem','heal','enemy','bullet','rock','spikes'].includes(e.type)){drawSpecial(e,x,y);return;}
 if(y<-50||y>sharedRuntime.H+60)return;
 if(e.type==='gem'){const sy=Math.round(y+Math.sin(sharedRuntime.time*3+(e.t||0))*2);light(x,sy,15,'#e6b467',.2);sharedRuntime.ctx.drawImage(sharedRuntime.sprites.gem,x-4,sy-4);}
 if(e.type==='heal'){light(x,y,25,'#ec9a8a',.3);sharedRuntime.ctx.drawImage(sharedRuntime.sprites.heart,x-7,y-6,14,12);}
 if(e.type==='enemy'){
  drawGrazeZone(e,x,y,33);
  const s=sharedRuntime.sprites[e.kind],wing=e.kind==='moth'?1+Math.sin(sharedRuntime.time*12+e.t)*.13:1,size=1.35;
  if(e.kind==='eye')light(x,y,23,'#f1957e',.2);
  sharedRuntime.ctx.drawImage(s,x-s.width*wing*size/2,y-s.height*size/2,s.width*wing*size,s.height*size);
  if(e.kind==='jelly'){for(let j=0;j<3;j++)rect(x-5+j*5+Math.sin(sharedRuntime.time*4+j)*2,y+5+j%2*2,1,7,'#8fb8bd');}
  if(e.frozen>0){sharedRuntime.ctx.globalAlpha=.55;rect(x-9,y-9,18,18,'#a2d4eb');sharedRuntime.ctx.globalAlpha=1;for(let j=0;j<4;j++){const a=j*sharedRuntime.TAU/4+sharedRuntime.time*.3,xx=x+Math.cos(a)*14,yy=y+Math.sin(a)*14;rect(xx,yy,3,3,'#d6f3ff');}}
  if(e.lockX!==undefined){sharedRuntime.ctx.globalAlpha=.4;line(x,y,e.lockX,y,'#e1b6d9');sharedRuntime.ctx.globalAlpha=1;rect(e.lockX-2,y-3,4,6,'#efc6e7');}
  if(['eye','sentinel','turret'].includes(e.kind)&&e.shot<.65)light(x,y,25,'#ffba89',.45);
 }
 if(e.type==='bullet'){const color=e.color||'#f3a07e';drawGrazeZone(e,x,y,25);if(e.meteor){line(x-e.vx*.16,y-e.vy*.16,x,y,'#c76b4c',5);line(x-e.vx*.1,y-e.vy*.1,x,y,color,2);}light(x,y,e.meteor?22:13,color,.27);rect(x-3,y-3,6,6,'#85535a');rect(x-2,y-2,4,4,color);rect(x-1,y-1,2,2,'#fff0c7');}
 if(e.type==='spikes'){
  rect(x,y+3,e.w,9,'#4f4545');rect(x,y+11,e.w,5,'#2a3339');
  for(let i=0;i<e.w-5;i+=9){poly([[x+i,y+4],[x+i+4,y-8],[x+i+8,y+4]],'#b16c63');rect(x+i+4,y-5,1,8,'#e8a18a');}rect(x,y+4,e.w,2,'#bd8270');
 }
 if(e.type==='rock'){
  rect(x,y,e.w,12,sharedRuntime.pal.rock);rect(x+3,y+12,e.w-7,5,sharedRuntime.pal.back);rect(x,y,e.w,2,sharedRuntime.pal.edge);rect(x+e.w*.4,y+2,1,8,sharedRuntime.pal.back);rect(x+e.w*.7,y+5,1,7,sharedRuntime.pal.back);
  for(let j=0;j<3;j++)rect(x+5+j*9,y-2,5,2,sharedRuntime.pal.moss);
  if(!e.used){poly([[x+e.w/2-4,y+21],[x+e.w/2,y+16],[x+e.w/2+4,y+21]],'#9ebbaa');}
 }
};

function drawGrazeZone(e,x,y,r){
 if(!sharedRuntime.player||sharedRuntime.run.boss||e.near||e.grazeFailed||Math.abs(e.y-sharedRuntime.player.y)>85||Math.abs(e.x-sharedRuntime.player.x)>100)return;
 sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=e.grazeArmed?.8:.27;sharedRuntime.ctx.strokeStyle='#a9e9cd';sharedRuntime.ctx.lineWidth=1;sharedRuntime.ctx.setLineDash([3,4]);sharedRuntime.ctx.beginPath();sharedRuntime.ctx.arc(x,y,r,0,sharedRuntime.TAU);sharedRuntime.ctx.stroke();sharedRuntime.ctx.restore();
 if(e.grazeArmed){line(x,y,sharedRuntime.player.x,sharedRuntime.player.y-sharedRuntime.cam,'#b5eed366');light(x,y,42,'#a8e6ce',.1);}
};

function drawSpecial(e,x,y){
 if(e.type==='beam'){
  if(y>sharedRuntime.H||y+e.h<0)return;const warning=e.age<e.warn;
  sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=warning?.18+Math.sin(sharedRuntime.time*16)*.08:.2;rect(x-e.w,y,e.w*2,e.h,e.color);sharedRuntime.ctx.globalAlpha=1;
  if(warning){sharedRuntime.ctx.setLineDash([4,5]);line(x,y,x,y+e.h,e.color);sharedRuntime.ctx.setLineDash([]);poly([[x-4,sharedRuntime.clamp(y,15,sharedRuntime.H-20)],[x+4,sharedRuntime.clamp(y,15,sharedRuntime.H-20)],[x,sharedRuntime.clamp(y,15,sharedRuntime.H-20)+7]],e.color);}
  else{rect(x-e.w/2,y,e.w,e.h,e.color);rect(x-2,y,4,e.h,'#fff5d9');}
  sharedRuntime.ctx.restore();return;
 }
 if(y<-90||y>sharedRuntime.H+100)return;
 if(['spring','prism','flow'].includes(e.type)){
  const col=e.type==='spring'?'#d5afea':e.type==='prism'?'#b6d3ff':'#a8e7cf';sharedRuntime.ctx.save();if(e.used)sharedRuntime.ctx.globalAlpha=.3;
  if(!e.used)light(x,y,38,col,.2);
  if(e.type==='spring'){
   rect(x-5,y+3,10,14,'#7b6686');rect(x-2,y+4,3,12,'#c0a5c4');rect(x-19,y-2,38,6,'#8a709c');rect(x-15,y-7,30,5,'#b29ac2');rect(x-9,y-11,18,4,'#d3bbdf');rect(x-17,y+2,34,2,'#e2c9e7');rect(x-10,y-5,3,3,'#f5e1e2');rect(x+6,y-3,4,2,'#f3dcd8');
  }else if(e.type==='prism'){
   poly([[x,y-21],[x+15,y],[x,y+21],[x-15,y]],'#445d80');poly([[x,y-17],[x+11,y],[x,y+17],[x-11,y]],'#aac6e9');poly([[x,y-17],[x,y+17],[x-11,y]],'#e1eddf');line(x,y-13,x+7,y,col);
  }else{
   sharedRuntime.ctx.strokeStyle=col;sharedRuntime.ctx.lineWidth=3;sharedRuntime.ctx.beginPath();sharedRuntime.ctx.ellipse(x,y,17,22,0,0,sharedRuntime.TAU);sharedRuntime.ctx.stroke();sharedRuntime.ctx.strokeStyle='#456d68';sharedRuntime.ctx.lineWidth=1;sharedRuntime.ctx.beginPath();sharedRuntime.ctx.ellipse(x,y,21,26,0,0,sharedRuntime.TAU);sharedRuntime.ctx.stroke();
  }
  if(!e.used)poly([[x-6,y+4],[x,y-4],[x+6,y+4],[x,y]],'#eef3d1');
  for(let i=0;i<sharedRuntime.balance.objectBounces;i++)rect(x-8+i*6,y+30,4,2,i<sharedRuntime.balance.objectBounces-(e.bounceUses||0)?col:'#405456');
  sharedRuntime.ctx.restore();return;
 }
 if(e.type==='friendly'){
  const col=e.color||'#c8ddfa';line(x-e.vx*.035,y-e.vy*.035,x,y,col,2);poly([[x,y-5],[x+3,y],[x,y+5],[x-3,y]],col);light(x,y,14,col,.18);return;
 }
 if(e.type==='echo'){
  sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=Math.min(.5,e.age*2);sharedRuntime.ctx.drawImage(sharedRuntime.sprites.hero,x-12,y-15,24,30);rect(x-2,y+15,4,20,'#badbd2');sharedRuntime.ctx.restore();return;
 }
 if(e.type==='cloud'){
  const col=e.color||'#caa9df';light(x,y,e.r*1.6,col,.15);sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=.24;
  for(let i=0;i<7;i++){const a=i*sharedRuntime.TAU/7+sharedRuntime.time*.3;rect(x+Math.cos(a)*e.r*.45-10,y+Math.sin(a)*e.r*.45-7,20,14,col);}sharedRuntime.ctx.globalAlpha=.65;
  for(let i=0;i<5;i++){const a=i*1.4+sharedRuntime.time;rect(x+Math.cos(a)*e.r*.7,y+Math.sin(a)*e.r*.7,2,2,col);}sharedRuntime.ctx.restore();return;
 }
 if(e.type==='flame'){
  light(x,y,e.r*1.6,'#ffc582',.25);for(let i=0;i<7;i++){const xx=x+(i-3)*6,hh=8+(Math.sin(sharedRuntime.time*9+i*3)+1)*8;rect(xx,y-hh,4,hh,'#c77b50');rect(xx+1,y-hh*.6,2,hh*.6,'#f4c27e');}return;
 }
 if(e.type==='mine'||e.type==='bomb'){
  const col=e.color||'#f6b78b',r=e.type==='bomb'?22:14;sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=.25+Math.sin(sharedRuntime.time*14)*.1;sharedRuntime.ctx.strokeStyle=col;sharedRuntime.ctx.setLineDash([3,3]);sharedRuntime.ctx.beginPath();sharedRuntime.ctx.arc(x,y,r+8,0,sharedRuntime.TAU);sharedRuntime.ctx.stroke();sharedRuntime.ctx.restore();
  for(let i=0;i<6;i++){const a=i*sharedRuntime.TAU/6;line(x+Math.cos(a)*5,y+Math.sin(a)*5,x+Math.cos(a)*r,y+Math.sin(a)*r,col,2);}rect(x-5,y-5,10,10,sharedRuntime.biome===1?'#736080':'#905744');rect(x-2,y-2,4,4,col);light(x,y,30,col,e.fuse!==undefined?.4:.18);return;
 }
 if(e.type==='wave'){
  const left=e.gap-e.gapWidth/2,right=e.gap+e.gapWidth/2,warn=e.age<e.warn;
  if(warn){sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=.35;sharedRuntime.ctx.setLineDash([5,5]);line(e.x,y,left,y,e.color);line(right,y,e.x+e.w,y,e.color);sharedRuntime.ctx.restore();}
  else{rect(e.x,y-5,left-e.x,10,'#d98458');rect(right,y-5,e.x+e.w-right,10,'#d98458');rect(e.x,y-1,left-e.x,3,'#ffe1a0');rect(right,y-1,e.x+e.w-right,3,'#ffe1a0');for(let xx=e.x;xx<e.x+e.w;xx+=10)if(xx<left-5||xx>right+2)poly([[xx,y-4],[xx+4,y-14-Math.sin(sharedRuntime.time*10+xx)*4],[xx+8,y-4]],e.color);}
  line(left+3,y-10,left+3,y+10,'#c9e9c5');line(right-3,y-10,right-3,y+10,'#c9e9c5');sharedRuntime.ctx.fillStyle='#d5eccc';sharedRuntime.ctx.font='7px monospace';sharedRuntime.ctx.textAlign='center';sharedRuntime.ctx.fillText('ПРОХІД',e.gap,y+3);sharedRuntime.ctx.textAlign='left';
 }
};

function drawEffects(){
 for(const f of sharedRuntime.effects){
  const p=1-f.life/f.duration,x=f.x,y=f.y-sharedRuntime.cam,r=f.radius*(.3+p*.7);if(y<-250||y>sharedRuntime.H+250)continue;
  sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=Math.min(1,f.life*4);sharedRuntime.ctx.strokeStyle=f.color;sharedRuntime.ctx.fillStyle=f.color;sharedRuntime.ctx.lineWidth=1;
  if(f.type==='ring'){sharedRuntime.ctx.beginPath();sharedRuntime.ctx.arc(x,y,r,0,sharedRuntime.TAU);sharedRuntime.ctx.stroke();sharedRuntime.ctx.globalAlpha*=.3;sharedRuntime.ctx.beginPath();sharedRuntime.ctx.arc(x,y,r*.8,0,sharedRuntime.TAU);sharedRuntime.ctx.stroke();}
  if(f.type==='slash'){const spread=r*.65;poly([[x-spread,y-spread*.6],[x+spread,y+spread*.35],[x+spread*.2,y+spread*.1]],f.color);poly([[x-spread*.5,y+spread*.8],[x+spread*.8,y-spread],[x,y-spread*.1]],f.color);}
  if(f.type==='star')for(let j=0;j<8;j++){const a=j*sharedRuntime.TAU/8;line(x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4,x+Math.cos(a)*r,y+Math.sin(a)*r,f.color,j%2?1:2);}
  if(f.type==='lightning'||f.type==='link'){
   const tx=f.tx,ty=f.ty-sharedRuntime.cam;sharedRuntime.ctx.beginPath();sharedRuntime.ctx.moveTo(x,y);for(let j=1;j<=9;j++){const t=j/9,jitter=f.type==='lightning'?Math.sin(j*19+f.x)*10*(1-t):0;sharedRuntime.ctx.lineTo(x+(tx-x)*t+jitter,y+(ty-y)*t-jitter);}sharedRuntime.ctx.lineWidth=f.type==='lightning'?2:1;sharedRuntime.ctx.stroke();
  }
  if(f.type==='hex'){sharedRuntime.ctx.beginPath();for(let j=0;j<=6;j++){const a=j*sharedRuntime.TAU/6;const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r;j?sharedRuntime.ctx.lineTo(xx,yy):sharedRuntime.ctx.moveTo(xx,yy);}sharedRuntime.ctx.stroke();}
  if(f.type==='arrows'){const sign=f.up?-1:1,xx=x,yy=y+sign*p*38;for(let j=0;j<3;j++)poly([[xx-8,yy-sign*j*13-sign*5],[xx,yy-sign*j*13+sign*3],[xx+8,yy-sign*j*13-sign*5],[xx,yy-sign*j*13+sign*8]],f.color);}
  sharedRuntime.ctx.restore();
 }
};

function drawBoss(){
 const b=sharedRuntime.run.boss;if(!b)return;const x=Math.round(b.x),y=Math.round(b.y-sharedRuntime.cam);
 light(x,y,100,b.color,.24+(b.attack?.1:0));
 if(b.id==='bell'){
  for(let i=0;i<2;i++){const xx=x+(i?34:-34);line(xx,y-90,xx,y-30,'#4b6f68',2);for(let j=0;j<6;j++)rect(xx-2,y-90+j*10,4,5,'#77998a');}
  rect(x-8,y-56,16,10,'#b3c3a0');rect(x-20,y-46,40,9,'#829f8c');rect(x-29,y-37,58,13,'#67877b');rect(x-35,y-24,70,22,'#4b6d67');rect(x-42,y-2,84,12,'#8ba28a');rect(x-45,y+10,90,7,'#b4c29a');rect(x-37,y+17,74,6,'#355553');
  for(let i=0;i<5;i++){rect(x-29+i*14,y-20,4,22,'#a3b493');rect(x-28+i*14,y-19,1,21,'#d2d9b0');}
  rect(x-20,y-23,40,39,'#1a363c');rect(x-16,y-19,32,33,'#2f5656');
  for(let i=0;i<3;i++){const xx=x+(i-1)*42,yy=y+42+Math.sin(b.t*2+i)*6;rect(xx-4,yy-5,8,10,'#98bca1');rect(xx-1,yy-2,2,4,b.color);}
 }else if(b.id==='mother'){
  for(let i=0;i<6;i++){
   const base=x-32+i*13;sharedRuntime.ctx.strokeStyle=i%2?'#9c7ca9':'#6c5a80';sharedRuntime.ctx.lineWidth=i%2?4:3;sharedRuntime.ctx.beginPath();sharedRuntime.ctx.moveTo(base,y+8);for(let j=1;j<=5;j++)sharedRuntime.ctx.lineTo(base+Math.sin(b.t*2+i+j*.5)*9,y+8+j*10);sharedRuntime.ctx.stroke();rect(base+Math.sin(b.t*2+i+2.5)*9-2,y+56,4,6,'#d0acd8');
  }
  rect(x-42,y-21,84,11,'#765c88');rect(x-35,y-33,70,12,'#a484b4');rect(x-24,y-44,48,11,'#c0a2cd');rect(x-11,y-50,22,6,'#e5c3e4');rect(x-46,y-10,92,7,'#d2addc');rect(x-35,y-3,70,6,'#473b60');
  for(let i=0;i<5;i++)rect(x-30+i*15,y-25+Math.sin(i*5)*7,5,4,'#ead4dd');
  poly([[x-26,y],[x+26,y],[x+20,y+26],[x,y+39],[x-20,y+26]],'#5b4b72');
  for(let i=0;i<4;i++){const a=b.t*.4+i*sharedRuntime.TAU/4;const xx=x+Math.cos(a)*60,yy=y+Math.sin(a)*37;rect(xx-2,yy-2,4,4,'#dab7e4');}
 }else{
  for(let i=0;i<8;i++){
   const a=i*sharedRuntime.TAU/8+b.t*(b.phase===2?.22:.08),xx=x+Math.cos(a)*55,yy=y+Math.sin(a)*40;
   line(x+Math.cos(a)*25,y+Math.sin(a)*20,xx,yy,'#976d5d',3);rect(xx-7,yy-9,14,18,'#704f43');rect(xx-7,yy-9,14,3,'#b28b6a');rect(xx-2,yy-4,4,6,b.color);
  }
  for(let j=0;j<4;j++){const xx=x-31+j*20;line(xx,y+20,xx+Math.sin(b.t*2+j)*18,y+65,'#956d58',2);rect(xx+Math.sin(b.t*2+j)*18-2,y+62,4,8,'#e8ad77');}
  sharedRuntime.ctx.save();sharedRuntime.ctx.translate(x,y);sharedRuntime.ctx.rotate(Math.PI/4);rect(-25,-25,50,50,'#8c624c');rect(-21,-21,42,42,'#3a3031');sharedRuntime.ctx.restore();
 }
 // Every boss exposes the same bright, readable dash target.
 const core=b.hurt>0?'#fff6d7':b.color;poly([[x,y-21],[x+15,y],[x,y+21],[x-15,y]],'#263541');poly([[x,y-16],[x+11,y],[x,y+16],[x-11,y]],core);poly([[x,y-8],[x+5,y],[x,y+8],[x-5,y]],'#fff4cf');
 if(b.attack){sharedRuntime.ctx.save();sharedRuntime.ctx.strokeStyle=b.color;sharedRuntime.ctx.globalAlpha=.4+Math.sin(sharedRuntime.time*18)*.2;sharedRuntime.ctx.setLineDash([4,5]);sharedRuntime.ctx.beginPath();sharedRuntime.ctx.arc(x,y,69,0,sharedRuntime.TAU);sharedRuntime.ctx.stroke();sharedRuntime.ctx.restore();}
};

function wrap(n,span){return (n%span+span)%span;};

function drawTitleCavern(scroll){
 drawCavernDepth(scroll,true);
 for(let i=0;i<12;i++){
  const x=sharedRuntime.W*(.12+rng(i+191)*.78),y=sharedRuntime.H+24-wrap(i*61+scroll*.66,sharedRuntime.H+65);
  const width=10+rng(i+195)*25;
  rect(x,y,width,6,sharedRuntime.pal.rock);rect(x,y,width,2,sharedRuntime.pal.edge);rect(x+3,y+6,width*.6,4,sharedRuntime.pal.back);
 }
};

function drawOutgoingLayer(drawLayer,scroll,outgoing){
 const nextBiome=sharedRuntime.biome,nextPalette=sharedRuntime.pal,nextBackground=sharedRuntime.backCache,nextWall=sharedRuntime.wallCache;
 ({biome:sharedRuntime.biome,pal:sharedRuntime.pal,backCache:sharedRuntime.backCache,wallCache:sharedRuntime.wallCache}=outgoing);
 drawLayer(scroll);
 sharedRuntime.biome=nextBiome;sharedRuntime.pal=nextPalette;sharedRuntime.backCache=nextBackground;sharedRuntime.wallCache=nextWall;
};

function seamHeight(x,y){
 const step=Math.floor(x/20);
 const arch=Math.pow(x/sharedRuntime.W*2-1,2)*54;
 return y+Math.round((arch+Math.sin(step*.49)*11+(rng(step+462)-.5)*24)/3)*3;
};

function drawBiomeSeam(y){
 const layer=sharedRuntime.foregroundCtx;
 const thickness=sharedRuntime.H*.54;
 sharedRuntime.foregroundCanvas.hidden=y>sharedRuntime.H+96||y+thickness+130<0;
 if(sharedRuntime.foregroundCanvas.hidden)return;
 layer.clearRect(0,0,sharedRuntime.W,sharedRuntime.H);
 const slabs=[];
 for(let x=-18,i=0;x<sharedRuntime.W+18;i++){
  const width=18+Math.floor(rng(i+513)*9)*4;
  const basin=Math.sin(x/sharedRuntime.W*Math.PI*2-.7)*sharedRuntime.H*.075;
  const top=y+Math.round((basin+(rng(i+120)-.5)*64)/4)*4;
  const bottom=y+thickness+Math.round((basin+(rng(i+220)-.5)*96)/4)*4;
  slabs.push({x,width,top,bottom});
  x+=width;
 }
 const shelf=new Path2D();
 shelf.moveTo(slabs[0].x,slabs[0].top);
 for(const slab of slabs){
  shelf.lineTo(slab.x,slab.top);shelf.lineTo(slab.x+slab.width,slab.top);
 }
 for(let i=slabs.length-1;i>=0;i--){
  const slab=slabs[i];
  shelf.lineTo(slab.x+slab.width,slab.bottom);shelf.lineTo(slab.x,slab.bottom);
 }
 shelf.closePath();
 layer.save();
 // Feather the shadow beyond the stone without rounding off the pixel ledges.
 layer.lineJoin='round';
 for(const width of [28,19,11,5]){
  layer.lineWidth=width;layer.strokeStyle='#04050919';layer.stroke(shelf);
 }
 const shade=layer.createLinearGradient(0,y-40,0,y+thickness+56);
 shade.addColorStop(0,'#10131acc');shade.addColorStop(.24,'#080b11f5');
 shade.addColorStop(.72,'#07090ff5');shade.addColorStop(1,'#181b22d9');
 layer.fillStyle=shade;layer.fill(shelf);
 layer.clip(shelf);
 for(let i=0;i<slabs.length;i++){
  const {x,width,top,bottom}=slabs[i];
  const joint=top+(bottom-top)*(.25+rng(i+331)*.42);
  layer.fillStyle=i%3===0?'#25293879':'#191e2966';
  layer.fillRect(x,top,width-4,7+i%3*4);
  layer.fillRect(x,top+8,8,joint-top);
  layer.fillStyle='#02040788';
  layer.fillRect(x+width-5,joint,5,bottom-joint);
  layer.fillRect(x+width*.42,joint,Math.ceil(width*.58),4);
  layer.fillRect(x+width*.42,joint-17,4,17);
  layer.fillStyle=sharedRuntime.pal.rock+'72';
  layer.fillRect(x+3,bottom-9,width-11,5);
  if(i%3===0)layer.fillRect(x+12,bottom-16,Math.ceil(width*.36),4);
 }
 layer.restore();
};

function drawCrossingLayer(drawLayer,scroll,boundary,outgoing,step){
 sharedRuntime.ctx.save();sharedRuntime.ctx.beginPath();sharedRuntime.ctx.moveTo(0,0);
 for(let x=0;x<sharedRuntime.W;x+=20){
  const y=seamHeight(x,boundary);
  sharedRuntime.ctx.lineTo(x,y);sharedRuntime.ctx.lineTo(Math.min(x+20,sharedRuntime.W),y);
 }
 sharedRuntime.ctx.lineTo(sharedRuntime.W,0);sharedRuntime.ctx.closePath();
 if(step==='walls'){
  // Each texture gets its own slice. Transparent parts of a wall reveal the deep cavern.
  sharedRuntime.ctx.save();sharedRuntime.ctx.clip();drawOutgoingLayer(drawLayer,scroll,outgoing);sharedRuntime.ctx.restore();
  sharedRuntime.ctx.rect(0,0,sharedRuntime.W,sharedRuntime.H);sharedRuntime.ctx.clip('evenodd');
  drawLayer(scroll);
 }else{
  sharedRuntime.ctx.clip();
  drawOutgoingLayer(drawLayer,scroll,outgoing);
 }
 sharedRuntime.ctx.restore();
};

function drawTitle(withHero=true){
 let progress=sharedRuntime.titleTransition?(sharedRuntime.time-sharedRuntime.titleTransition.start)/sharedRuntime.titleCrossingDuration:0;
 if(progress>=1){sharedRuntime.titleTransition=null;sharedRuntime.changeTitleBiome();progress=0;}
 const scroll=sharedRuntime.reduced?0:sharedRuntime.titleScroll;
 drawTitleCavern(scroll);
 let foregroundY=0;
 if(sharedRuntime.titleTransition){
  const traveled=scroll-sharedRuntime.titleTransition.scrollStart;
  const farBoundary=sharedRuntime.H+18-traveled*sharedRuntime.titleFarSpeed;
  const wallBoundary=sharedRuntime.H+64-traveled*sharedRuntime.titleWallSpeed;
  foregroundY=wallBoundary;
  drawCrossingLayer(drawTitleCavern,scroll,farBoundary,sharedRuntime.titleTransition.outgoing,'depth');
  drawCrossingLayer(drawCavernWalls,scroll,wallBoundary,sharedRuntime.titleTransition.outgoing,'walls');
 }else drawCavernWalls(scroll);
 drawCavernVignette();
 const x=sharedRuntime.W*.73,y=sharedRuntime.H*.51+Math.sin(sharedRuntime.time*1.3)*5;
 if(withHero)drawHero(x,y,2.2,true);
 if(!sharedRuntime.reduced){
  const rush=Math.sin(progress*Math.PI);
  for(let i=0;i<22;i++){
   const px=rng(i+102)*sharedRuntime.W,py=sharedRuntime.H+20-wrap(i*79+scroll*(1.1+rng(i+191)*.7),sharedRuntime.H+50);
   sharedRuntime.ctx.globalAlpha=.14+(.12+rng(i+71)*.17)*rush;
   rect(px,py,1+i%2,4+i%5+13*rush,'#c7e4c5');
  }
  sharedRuntime.ctx.globalAlpha=1;
 }
 if(sharedRuntime.titleTransition)drawBiomeSeam(foregroundY);else sharedRuntime.foregroundCanvas.hidden=true;
};

function drawLaunch(){
 const t=sharedRuntime.clamp((sharedRuntime.time-sharedRuntime.launch.start)/.6,0,1),e=t*t*(3-2*t);
 const titleX=sharedRuntime.W*.73,titleY=sharedRuntime.launch.startY,targetX=sharedRuntime.player.x,targetY=sharedRuntime.player.y-sharedRuntime.cam;
 const heroX=titleX+(targetX-titleX)*e,heroY=titleY+(targetY-titleY)*e;
 // Gameplay fills the frame while its camera pulls back to normal scale.
 sharedRuntime.ctx.fillStyle=sharedRuntime.pal.bg;sharedRuntime.ctx.fillRect(0,0,sharedRuntime.W,sharedRuntime.H);
 sharedRuntime.ctx.save();const zoom=1+.38*(1-e);const tx=sharedRuntime.clamp(heroX-targetX*zoom,sharedRuntime.W*(1-zoom),0),ty=sharedRuntime.clamp(heroY-targetY*zoom,sharedRuntime.H*(1-zoom),0);sharedRuntime.ctx.translate(tx,ty);sharedRuntime.ctx.scale(zoom,zoom);drawBackdrop(sharedRuntime.cam);sharedRuntime.ctx.restore();
 // The live title cave shares the hero's camera path and recedes into the gameplay cave.
 const main=sharedRuntime.ctx;sharedRuntime.ctx=sharedRuntime.launch.scene.getContext('2d');sharedRuntime.ctx.imageSmoothingEnabled=false;drawTitle(false);sharedRuntime.ctx=main;
 sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=1-sharedRuntime.clamp((e-.55)/.45,0,1);sharedRuntime.ctx.translate(heroX,heroY);sharedRuntime.ctx.scale(1-.3*e,1-.3*e);sharedRuntime.ctx.translate(-titleX,-titleY);sharedRuntime.ctx.drawImage(sharedRuntime.launch.scene,0,0);sharedRuntime.ctx.restore();
 // Reveal the actual starting objects before controls are enabled.
 if(e>.5){
  sharedRuntime.ctx=sharedRuntime.launch.scene.getContext('2d');sharedRuntime.ctx.clearRect(0,0,sharedRuntime.W,sharedRuntime.H);for(const entity of sharedRuntime.entities)drawEntity(entity);sharedRuntime.ctx=main;
  sharedRuntime.ctx.save();sharedRuntime.ctx.globalAlpha=sharedRuntime.clamp((e-.5)*2,0,1);sharedRuntime.ctx.drawImage(sharedRuntime.launch.scene,0,0);sharedRuntime.ctx.restore();
 }
 drawHero(heroX,heroY,2.2+(1.3-2.2)*e,true);
};

sharedRuntime.render = function render(){
 sharedRuntime.ctx.imageSmoothingEnabled=false;
 if(sharedRuntime.launch){drawLaunch();return;}
 if(sharedRuntime.state==='title'){drawTitle();return;}
 if(!sharedRuntime.foregroundCanvas.hidden)sharedRuntime.foregroundCanvas.hidden=true;
 if(!sharedRuntime.player)return;
 sharedRuntime.ctx.save();if(sharedRuntime.shake>.2&&!sharedRuntime.reduced)sharedRuntime.ctx.translate(Math.round(sharedRuntime.rand(-sharedRuntime.shake,sharedRuntime.shake)),Math.round(sharedRuntime.rand(-sharedRuntime.shake,sharedRuntime.shake)));
 drawBackdrop(sharedRuntime.cam);
 if(sharedRuntime.player.focusActive&&sharedRuntime.state==='playing'){sharedRuntime.ctx.fillStyle='#6b9e9810';sharedRuntime.ctx.fillRect(0,0,sharedRuntime.W,sharedRuntime.H);}
 for(let i=sharedRuntime.trails.length-1;i>=0;i--){const t=sharedRuntime.trails[i];if(!t.dash&&i%3!==0)continue;sharedRuntime.ctx.globalAlpha=(1-i/sharedRuntime.trails.length)*(t.dash?.36:.07);rect(t.x-(t.dash?6:4),t.y-sharedRuntime.cam-8,t.dash?12:8,18,t.dash?(t.color||'#f4d49b'):'#b0ddc4');}sharedRuntime.ctx.globalAlpha=1;
 for(const e of sharedRuntime.entities)drawEntity(e);
 drawBoss();
 for(const p of sharedRuntime.particles){sharedRuntime.ctx.globalAlpha=Math.min(1,p.life*3);rect(p.x,p.y-sharedRuntime.cam,p.size,p.size,p.color);}sharedRuntime.ctx.globalAlpha=1;
 drawEffects();
 drawHero(sharedRuntime.player.x,sharedRuntime.player.y-sharedRuntime.cam);
 for(let i=0;i<sharedRuntime.run.orbit;i++){const a=sharedRuntime.time*4+i*sharedRuntime.TAU/sharedRuntime.run.orbit,x=sharedRuntime.player.x+Math.cos(a)*39,y=sharedRuntime.player.y-sharedRuntime.cam+Math.sin(a)*29;light(x,y,18,'#e9cc8d',.25);poly([[x,y-6],[x+3,y],[x,y+6],[x-3,y]],'#f2ddb0');}
 for(const l of sharedRuntime.labels){sharedRuntime.ctx.globalAlpha=Math.min(1,l.life*3);sharedRuntime.ctx.textAlign='center';sharedRuntime.ctx.font='bold 8px monospace';sharedRuntime.ctx.fillStyle='#071b21';sharedRuntime.ctx.fillText(l.text,Math.round(l.x)+1,Math.round(l.y-sharedRuntime.cam)+1);sharedRuntime.ctx.fillStyle=l.color;sharedRuntime.ctx.fillText(l.text,Math.round(l.x),Math.round(l.y-sharedRuntime.cam));}sharedRuntime.ctx.globalAlpha=1;sharedRuntime.ctx.textAlign='left';
 if(sharedRuntime.player.dashing>0){for(let i=0;i<8;i++){const xx=rng(i+17)*sharedRuntime.W,yy=(sharedRuntime.time*900+i*81)%sharedRuntime.H;rect(xx,yy,1,15+i%3*8,'#c1c9a64a');}}
 if(sharedRuntime.flash>0){sharedRuntime.ctx.fillStyle=`rgba(227,112,99,${sharedRuntime.flash*.55})`;sharedRuntime.ctx.fillRect(0,0,sharedRuntime.W,sharedRuntime.H);}
 sharedRuntime.ctx.restore();
 if(sharedRuntime.perfVisible){rect(7,sharedRuntime.H-22,206,15,'#00151de6');sharedRuntime.ctx.font='8px monospace';sharedRuntime.ctx.fillStyle='#b5e4c4';sharedRuntime.ctx.fillText(`CPU ${sharedRuntime.metrics.cpuMs.toFixed(1)}ms | ${sharedRuntime.metrics.fps}fps | E ${sharedRuntime.entities.length} P ${sharedRuntime.particles.length}`,12,sharedRuntime.H-12);}
};
return function initializeRenderer() {
sharedRuntime.sprites = {
 hero:pixelSprite([
 '      hhhhh       ','    hhlllllhh     ','   hllllwwlllh    ','   hllwwwwlllh    ','  hllwwwwwwlllh   ','  hllbbbbbblllh   ','  hllbteetblllh   ','   hlbbbbbbllh    ','    hlllclllh     ','   sssccccsss     ','  ssrscddcsr ss   ','  srrcddddcs  s   ','  srcddddddcs     ','   ccddddddcc     ','   ccddddddcc     ','    ccddddcc      ','    ccddddcc      ','    bkbbbbkb      ','   bkkb  bkkb     ','   bkkb  bkkb     ','  bkkkb  bkkkb    ','  bbbbb  bbbbb    '
 ],{h:'#294d50',l:'#d5d9b8',w:'#f4ecd1',b:'#123239',t:'#568f87',e:'#b7fce0',c:'#5c9586',d:'#224e50',s:'#dba669',r:'#f1ca82',k:'#28484b'}),
 moth:pixelSprite([
 ' a             a ',' aa           aa ',' abb         bba ',' abbc   d   cbba ','  abbc ddd cbba  ','  abbccdddc cbba ','   abccdddc cbba ','    bcdeedcbba   ','   abccdddcba    ','  abb cddd bba   ','  ab   ddd  ba   ','   a    d   a    '
 ],{a:'#324e53',b:'#628c83',c:'#9cbba0',d:'#dcc8a1',e:'#ee9e70'}),
 eye:pixelSprite([
 '    aaaaa    ','  aabbbbbaa  ',' abccbbbccba ',' abccdddccba ','abbcdededcbba','abbcdeeedcbba','abbcdededcbba',' abccdddccba ',' abccbbbccba ','  aabbbbbaa  ','    aaaaa    '
 ],{a:'#613d48',b:'#ae665f',c:'#e2947d',d:'#f6d9af',e:'#3c3442'}),
 jelly:pixelSprite([
 '    aaaaa    ','   abbbbba   ','  abbcccbba  ',' abccdddccba ',' abccdddccba ','abcdeeedecbba','abccdddcccbba',' abbbbbbbba  ','  ababababa  ','  a a a a a  ',' a  a a  a   ',' a   a   a   ','  a  a  a    '
 ],{a:'#43536a',b:'#768391',c:'#a2c5bd',d:'#d1ddd2',e:'#253f51'}),
 gem:pixelSprite(['   a   ','  aba  ',' abcca ','abdccca',' adcca ','  aca  ','   a   '],{a:'#ac7c48',b:'#ffe2a2',c:'#e8b76d',d:'#fff4c6'}),
 heart:pixelSprite([' aa aa ','abbbbaa','abbbbaa',' ab bba','  abba ','   aa  '],{a:'#bc6f66',b:'#f1a089'})
};
for(const [kind,rows] of Object.entries(sharedRuntime.content.spriteRows)){
 const colors=kind==='wisp'||kind==='beetle'||kind==='turret'?{a:'#513942',b:'#a85f4f',c:'#de9868',d:'#f5c88d',e:'#fff0b9',f:'#251c28'}:kind==='sentinel'?{a:'#1c353b',b:'#51746d',c:'#95b49b',d:'#cde3bd',e:'#74e6c8',f:'#253d40'}:{a:'#40334e',b:'#7d6689',c:'#b39cbe',d:'#e3bdcf',e:'#ecc999',f:'#2e2c43'};
 sharedRuntime.sprites[kind]=pixelSprite(rows,colors);
}
addEventListener('resize',resize);
resize();
};

});
