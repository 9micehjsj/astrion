(function () {
"use strict";
window.BW=window.BW||{};
const C=window.BW.Config;
const EXTRA_FIGHTERS={tower_boss:{id:"tower_boss",name:"Tower of Gray",shortName:"Tower",standName:"Tower of Gray",standColor:"#ff5a36",specialName:"Жало-Молния",superName:"Кровавое Пике",projType:"rapier",stats:{hp:112,speed:152,power:11,range:38}}};
function createBattleSystem(charSprites,audio){
let active=false,onFinish=null,cfg=null;
const STAGE={w:480,h:270,groundY:222,left:34,right:446},keys=new Set(),justPressed=new Set();
let p1=null,p2=null,projectiles=[],particles=[],floating=[],timer=99,hitstop=0,shake=0,endTimer=0,outcome=null,flashBanner="",flashTimer=0;
function isTypingInChat(){const el=document.activeElement;return el&&(el.tagName==="INPUT"||el.tagName==="TEXTAREA");}
function onKeyDown(e){if(!active||isTypingInChat())return;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();if(!e.repeat)justPressed.add(e.code);keys.add(e.code);}
function onKeyUp(e){keys.delete(e.code);}function onBlur(){keys.clear();justPressed.clear();}
window.addEventListener("keydown",onKeyDown,{passive:false});window.addEventListener("keyup",onKeyUp);window.addEventListener("blur",onBlur);
function getFighterMeta(id){return C.CHARACTER_META[id]||EXTRA_FIGHTERS[id]||C.CHARACTER_META.jotaro;}
function makeFighter(id,x,facing,maxHp,bonusDmg,startMeter,isAi){const meta=getFighterMeta(id);return{id,name:meta.shortName,standName:meta.standName,meta,x,y:STAGE.groundY,vx:0,vy:0,facing,hp:maxHp||meta.stats.hp,maxHp:maxHp||meta.stats.hp,meter:startMeter||20,standOn:true,guard:false,attack:null,stun:0,combo:0,comboTimer:0,power:meta.stats.power+(bonusDmg||0),speed:meta.stats.speed,range:meta.stats.range,isAi,aiTimer:.35,aiMove:0,anim:0};}
function start(options,finishCb){active=true;cfg=options;onFinish=finishCb;keys.clear();justPressed.clear();projectiles=[];particles=[];floating=[];timer=99;hitstop=0;shake=0;endTimer=0;outcome=null;flashBanner=options.banner||"FIGHT!";flashTimer=1.25;
const pm=getFighterMeta(options.playerId),em=getFighterMeta(options.enemyId);
p1=makeFighter(options.playerId,130,1,pm.stats.hp+(options.bonusHp||0),options.bonusDamage||0,options.startMeter||25,false);
p2=makeFighter(options.enemyId,350,-1,options.enemyHp||em.stats.hp,0,20,true);
if(audio){audio.setMusicMode("battle");audio.playSfx("stand_on");}}
function spawnSparks(x,y,color,count){for(let i=0;i<count;i++)particles.push({x,y,vx:(Math.random()-.5)*180,vy:-40-Math.random()*140,life:.25+Math.random()*.2,maxLife:.45,size:Math.random()>.5?3:2,color});}
function addText(x,y,text,color){floating.push({x,y,text,color,life:.65});}
function startAttack(f,kind){if(f.attack||f.stun>0)return;const bonus=f.standOn?10:0;
if(kind==="light"){f.attack={kind,timer:.2,duration:.2,reach:f.range+bonus,dmg:Math.round(f.power*.7),hit:false,knock:55};if(audio)audio.playSfx("select");}
else if(kind==="heavy"){f.attack={kind,timer:.34,duration:.34,reach:f.range+bonus+8,dmg:Math.round(f.power*1.25),hit:false,knock:120};if(audio)audio.playSfx("hit_light");}
else if(kind==="special"){if(f.meter<16)return;f.meter-=16;f.attack={kind,timer:.36,duration:.36,reach:f.range+22,dmg:Math.round(f.power*1.1),hit:false,knock:95};const proj=f.meta.projType||"star_wave";
if(f.id==="jotaro"||f.id==="polnareff"){if(audio)audio.playSfx("barrage");addText(f.x+f.facing*18,f.y-42,f.id==="jotaro"?"ОРА!":"ТУШЭ!","#ffe484");}
else{if(audio)audio.playSfx("projectile");projectiles.push({owner:f,x:f.x+f.facing*18,y:f.y-24,vx:f.facing*235,dmg:Math.round(f.power*.95),color:proj==="fire_ankh"?"#ff7722":proj==="emerald"?"#42f595":proj==="knife"?"#e6efff":"#f5cf6e",size:proj==="knife"?6:9,life:1.5});addText(f.x+f.facing*16,f.y-44,f.meta.specialName,"#fff2c2");}}
else if(kind==="super"){if(f.meter<50)return;f.meter-=50;f.attack={kind,timer:.48,duration:.48,reach:78,dmg:Math.round(f.power*2.2),hit:false,knock:190};flashBanner=f.name+": "+f.meta.superName.toUpperCase()+"!";flashTimer=.85;hitstop=.09;shake=7;if(audio)audio.playSfx("super");projectiles.push({owner:f,x:f.x+f.facing*20,y:f.y-26,vx:f.facing*290,dmg:Math.round(f.power*1.45),color:f.meta.standColor||"#ffd95c",size:14,life:1.2});}}
function applyHit(a,d,dmg,knock,isHeavy){let real=dmg;if(d.guard&&d.stun<=0){real=Math.max(1,Math.round(dmg*.22));d.meter=Math.min(100,d.meter+6);d.vx=a.facing*(knock*.45);addText(d.x,d.y-40,"БЛОК!","#9be2ff");spawnSparks((a.x+d.x)/2,d.y-20,"#c8f2ff",6);if(audio)audio.playSfx("block");}
else{d.stun=isHeavy?.28:.16;d.vx=a.facing*knock;d.vy=isHeavy?-95:-25;a.combo++;a.comboTimer=1.6;a.meter=Math.min(100,a.meter+(isHeavy?14:9));d.meter=Math.min(100,d.meter+8);hitstop=isHeavy?.065:.03;shake=isHeavy?6:3;spawnSparks(d.x,d.y-20,"#ffe484",isHeavy?14:8);addText(d.x,d.y-44,"-"+real,isHeavy?"#ff6b4a":"#fff1c7");if(audio)audio.playSfx(isHeavy?"hit_heavy":"hit_light");}
d.hp=Math.max(0,d.hp-real);}
function updateAi(ai,target,dt){ai.aiTimer-=dt;const dist=Math.abs(target.x-ai.x);ai.guard=false;if(ai.aiTimer<=0){ai.aiTimer=.22+Math.random()*.28;const r=Math.random();if(dist>85){ai.aiMove=r<.72?(target.x>ai.x?1:-1):0;if(r>.76&&ai.meter>=18)startAttack(ai,"special");}
else{if(target.attack&&r<.42)ai.guard=true;else if(ai.meter>=52&&r<.22)startAttack(ai,"super");else if(r<.46)startAttack(ai,"light");else if(r<.72)startAttack(ai,"heavy");else if(r<.85)ai.aiMove=-(target.x>ai.x?1:-1);else if(ai.y>=STAGE.groundY)ai.vy=-255;}}
if(!ai.guard&&!ai.attack&&ai.stun<=0)ai.vx=ai.aiMove*ai.speed*.75;}
function updateFighter(f,other,dt){f.anim+=dt;f.facing=other.x>=f.x?1:-1;if(f.comboTimer>0){f.comboTimer-=dt;if(f.comboTimer<=0)f.combo=0;}if(f.stun>0)f.stun=Math.max(0,f.stun-dt);f.meter=Math.min(100,f.meter+dt*3.5);
if(!f.isAi&&!outcome){const left=keys.has("KeyA")||keys.has("ArrowLeft"),right=keys.has("KeyD")||keys.has("ArrowRight"),down=keys.has("KeyS")||keys.has("ArrowDown"),up=justPressed.has("KeyW")||justPressed.has("ArrowUp");f.guard=down&&!f.attack&&f.stun<=0;
if(f.stun<=0&&!f.guard){const dir=(right?1:0)-(left?1:0);f.vx=dir*f.speed*(f.attack?.25:1);if(up&&f.y>=STAGE.groundY)f.vy=-285;}
if(justPressed.has("KeyV")||justPressed.has("KeyO")){f.standOn=!f.standOn;if(audio)audio.playSfx("stand_on");addText(f.x,f.y-46,f.standOn?"СТЕНД ВКЛ":"СТЕНД ВЫКЛ","#ffe49e");}
if(justPressed.has("KeyJ")||justPressed.has("KeyZ"))startAttack(f,"light");if(justPressed.has("KeyK")||justPressed.has("KeyX"))startAttack(f,"heavy");if(justPressed.has("KeyL")||justPressed.has("KeyC"))startAttack(f,"special");if(justPressed.has("KeyU")||justPressed.has("KeyB"))startAttack(f,"super");
}else if(f.isAi&&!outcome)updateAi(f,other,dt);else f.vx*=.85;
f.vy+=680*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.y>STAGE.groundY){f.y=STAGE.groundY;f.vy=0;}f.x=Math.max(STAGE.left,Math.min(STAGE.right,f.x));if(f.stun>0)f.vx*=.88;
if(f.attack){f.attack.timer-=dt;if(!f.attack.hit&&f.attack.timer<=f.attack.duration*.65){const dist=Math.abs(other.x-f.x),dy=Math.abs(other.y-f.y);if(dist<=f.attack.reach&&dy<=42){f.attack.hit=true;applyHit(f,other,f.attack.dmg,f.attack.knock,f.attack.kind==="heavy"||f.attack.kind==="super");}}if(f.attack.timer<=0)f.attack=null;}}
function update(dt){if(!active)return;if(justPressed.has("Escape")){justPressed.clear();active=false;if(onFinish)onFinish("quit");return;}if(flashTimer>0)flashTimer=Math.max(0,flashTimer-dt);if(shake>0)shake=Math.max(0,shake-dt*24);if(hitstop>0){hitstop=Math.max(0,hitstop-dt);justPressed.clear();return;}
if(!outcome){timer=Math.max(0,timer-dt);updateFighter(p1,p2,dt);updateFighter(p2,p1,dt);for(let i=projectiles.length-1;i>=0;i--){const pr=projectiles[i];pr.x+=pr.vx*dt;pr.life-=dt;const target=pr.owner===p1?p2:p1;if(Math.abs(pr.x-target.x)<18&&Math.abs(pr.y-(target.y-20))<26){applyHit(pr.owner,target,pr.dmg,85,pr.size>10);projectiles.splice(i,1);continue;}if(pr.life<=0||pr.x<0||pr.x>STAGE.w)projectiles.splice(i,1);}
if(p2.hp<=0||p1.hp<=0||timer<=0){outcome=p1.hp>=p2.hp?"win":"lose";endTimer=1.65;flashBanner=outcome==="win"?"K.O.! ПОБЕДА!":"K.O.! ПОРАЖЕНИЕ";flashTimer=1.65;shake=9;if(audio)audio.playSfx(outcome==="win"?"victory":"ko");}}
else{endTimer-=dt;if(endTimer<=0){active=false;const res=outcome;if(onFinish)onFinish(res);return;}}
for(let i=particles.length-1;i>=0;i--){const pt=particles[i];pt.life-=dt;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.vy+=420*dt;if(pt.life<=0)particles.splice(i,1);}
for(let i=floating.length-1;i>=0;i--){const fl=floating[i];fl.life-=dt;fl.y-=26*dt;if(fl.life<=0)floating.splice(i,1);}justPressed.clear();}
function drawArenaBg(ctx,arena){const sky=arena==="jail"||arena==="fire_cell"?["#1f1419","#3b2321","#2b1c17"]:arena==="courtyard"?["#bf612a","#f0a943","#704d2c"]:arena==="plane"?["#191a2e","#3c2f4f","#453d47"]:arena==="terrace"?["#9e2b25","#eb7e2f","#593524"]:["#8c3820","#eb9e34","#4f2c1a"];
const g=ctx.createLinearGradient(0,0,0,STAGE.groundY);g.addColorStop(0,sky[0]);g.addColorStop(1,sky[1]);ctx.fillStyle=g;ctx.fillRect(0,0,STAGE.w,STAGE.groundY);ctx.fillStyle="#ffe596";ctx.beginPath();ctx.arc(240,96,36,0,Math.PI*2);ctx.fill();
if(arena==="jail"||arena==="fire_cell"){ctx.fillStyle="#1a1110";for(let x=28;x<STAGE.w;x+=36)ctx.fillRect(x,0,5,STAGE.groundY);if(arena==="fire_cell"){ctx.fillStyle="rgba(255,115,28,0.28)";ctx.fillRect(0,STAGE.groundY-48,STAGE.w,48);}}
ctx.fillStyle=sky[2];ctx.fillRect(0,STAGE.groundY,STAGE.w,STAGE.h-STAGE.groundY);ctx.fillStyle="#e8b43c";ctx.fillRect(0,STAGE.groundY,STAGE.w,3);for(let x=0;x<STAGE.w;x+=32){ctx.fillStyle="rgba(0,0,0,0.22)";ctx.fillRect(x,STAGE.groundY+3,2,48);}}
function drawFighter(ctx,f){const sprites=charSprites[f.id]||charSprites.jotaro,dir=f.facing>0?"right":"left",frame=Math.abs(f.vx)>10?(Math.floor(f.anim*9)%2)+1:0,sx=Math.round(f.x),sy=Math.round(f.y);
ctx.fillStyle="rgba(0,0,0,0.38)";ctx.beginPath();ctx.ellipse(sx,STAGE.groundY+3,18,5,0,0,Math.PI*2);ctx.fill();
if(f.standOn){const standImg=f.facing>0?sprites.standRight:sprites.standLeft,lunge=f.attack?f.facing*24:-f.facing*18,floatY=Math.round(Math.sin(f.anim*6)*3);ctx.globalAlpha=f.attack?.96:.78;ctx.drawImage(standImg,sx+lunge-19,sy-54+floatY,39,48);ctx.globalAlpha=1;}
ctx.drawImage(sprites[dir][frame],sx-18,sy-46,36,48);if(f.guard){ctx.strokeStyle="#a3e8ff";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(sx+f.facing*16,sy-40);ctx.lineTo(sx+f.facing*16,sy-4);ctx.stroke();}
if(f.attack&&f.attack.timer>f.attack.duration*.35){ctx.fillStyle=f.attack.kind==="super"?"#ffe97a":"#fff1c7";ctx.fillRect(sx+f.facing*12,sy-30,f.facing*Math.min(36,f.attack.reach*.65),f.attack.kind==="heavy"?10:6);}}
function render(canvas){if(!active)return;const ctx=canvas.getContext("2d"),cw=canvas.width,ch=canvas.height;ctx.imageSmoothingEnabled=false;ctx.fillStyle="#0f0806";ctx.fillRect(0,0,cw,ch);const scale=Math.min(cw/STAGE.w,ch/STAGE.h),ox=Math.floor((cw-STAGE.w*scale)/2),oy=Math.floor((ch-STAGE.h*scale)/2),shx=shake>0?Math.round((Math.random()-.5)*shake):0,shy=shake>0?Math.round((Math.random()-.5)*shake):0;
ctx.save();ctx.translate(ox+shx,oy+shy);ctx.scale(scale,scale);drawArenaBg(ctx,cfg.arena||"lobby_pvp");drawFighter(ctx,p2);drawFighter(ctx,p1);
for(const pr of projectiles){ctx.fillStyle=pr.color;ctx.fillRect(Math.round(pr.x-pr.size/2),Math.round(pr.y-pr.size/2),pr.size,pr.size);ctx.fillStyle="#fff";ctx.fillRect(Math.round(pr.x-2),Math.round(pr.y-2),4,4);}
for(const pt of particles){ctx.globalAlpha=Math.max(0,pt.life/pt.maxLife);ctx.fillStyle=pt.color;ctx.fillRect(Math.round(pt.x),Math.round(pt.y),pt.size,pt.size);}ctx.globalAlpha=1;
ctx.fillStyle="#170c08";ctx.fillRect(14,14,190,14);ctx.fillRect(276,14,190,14);ctx.fillStyle="#e8483c";ctx.fillRect(16,16,Math.round(p1.hp/p1.maxHp*186),10);ctx.fillStyle="#e8a83c";ctx.fillRect(278+(186-Math.round(p2.hp/p2.maxHp*186)),16,Math.round(p2.hp/p2.maxHp*186),10);
ctx.fillStyle="#1a1110";ctx.fillRect(14,30,140,7);ctx.fillRect(326,30,140,7);ctx.fillStyle=p1.meter>=50?"#ffe566":"#69b8ff";ctx.fillRect(15,31,Math.round(p1.meter/100*138),5);ctx.fillStyle=p2.meter>=50?"#ffe566":"#d973ff";ctx.fillRect(327+(138-Math.round(p2.meter/100*138)),31,Math.round(p2.meter/100*138),5);
ctx.font="bold 9px 'Press Start 2P', 'Pixelify Sans', monospace";ctx.fillStyle="#fff1d0";ctx.textAlign="center";ctx.fillText(String(Math.ceil(timer)).padStart(2,"0"),240,25);
ctx.font="bold 8px 'Pixelify Sans', monospace";ctx.textAlign="left";ctx.fillText(p1.name+" · "+p1.standName,16,48);ctx.textAlign="right";ctx.fillText(cfg.enemyName||p2.name,464,48);if(p1.combo>=2){ctx.textAlign="left";ctx.fillStyle="#ffe666";ctx.fillText("КОМБО x"+p1.combo+"!",18,66);}
ctx.textAlign="center";ctx.font="bold 10px 'Pixelify Sans', monospace";for(const fl of floating){ctx.fillStyle="#000";ctx.fillText(fl.text,Math.round(fl.x)+1,Math.round(fl.y)+1);ctx.fillStyle=fl.color;ctx.fillText(fl.text,Math.round(fl.x),Math.round(fl.y));}
if(flashTimer>0&&flashBanner){ctx.fillStyle="rgba(18,9,7,0.76)";ctx.fillRect(0,108,STAGE.w,34);ctx.font="bold 11px 'Press Start 2P', 'Pixelify Sans', monospace";ctx.fillStyle="#ffe66d";ctx.fillText(flashBanner,240,129);}
ctx.fillStyle="rgba(12,6,5,0.82)";ctx.fillRect(0,STAGE.h-22,STAGE.w,22);ctx.font="bold 7px 'Pixelify Sans', monospace";ctx.fillStyle="#ffeec9";ctx.fillText("A/D ход · W прыжок · S блок · J/Z удар · K/X тяж. · L/C спец · U/B ульт · V стенд · Esc выход",240,STAGE.h-9);ctx.restore();}
return{isActive:()=>active,start,update,render};
}
window.BW.Battle={create:createBattleSystem};
})();