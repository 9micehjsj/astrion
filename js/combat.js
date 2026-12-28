import { CONFIG, AURAS } from "./config.js";
import { SaveManager } from "./save.js";
import { Sound } from "./audio.js";
import { SpriteEngine } from "./sprites.js";
import { ENEMIES } from "./world.js";

export const FightingEngine = {
  active:false, showHitboxes:false, enemyDef:null, timer:99, phase:"intro", phaseTimer:0,
  hitstop:0, shake:0, cutInTimer:0, cutInLabel:"", p1:null, p2:null, sparks:[], popups:[],
  resultText:"", resultSub:"", resultWon:false, finishTimer:null, _app:null,

  init(app){ this._app=app; },
  abort(){ clearTimeout(this.finishTimer); this.finishTimer=null; this.active=false; this.phase="intro"; },
  start(enemyId,mods={}){
    clearTimeout(this.finishTimer);
    const s=this._app.getState(), st=SaveManager.computeStats(s);
    this.enemyDef=ENEMIES[enemyId]||ENEMIES.training_dummy;
    this.active=true; this.phase="intro"; this.phaseTimer=1; this.timer=99;
    this.hitstop=0; this.shake=0; this.cutInTimer=0; this.sparks=[]; this.popups=[];
    this.p1=this.createFighter({isPlayer:true,name:s.name,x:165,facing:1,hp:Math.max(Math.round(st.maxHp*.6),Math.min(st.maxHp,s.hp)),maxHp:st.maxHp,maxEnergy:st.maxEnergy,energy:mods.bonusEnergy||25,stats:st,bonusDmgMult:mods.bonusDmgMult||1});
    this.p2=this.createFighter({isPlayer:false,name:this.enemyDef.name,actor:this.enemyDef.actor,isBoss:this.enemyDef.isBoss,x:475,facing:-1,hp:this.enemyDef.hp,maxHp:this.enemyDef.hp,maxEnergy:100,energy:20,aiTimer:.35,aiAction:"approach"});
    Sound.playMusic(this.enemyDef.isBoss?"boss":"battle"); Sound.playSFX("stand"); this._app.setControlsHint("combat");
  },
  createFighter(c){
    return {...c,y:CONFIG.GROUND_Y,vx:0,vy:0,trailHp:c.hp,guardMeter:100,maxGuard:100,state:"idle",stateTimer:0,invulnTimer:0,parryWindow:0,standActive:false,standOffsetX:-28*c.facing,standPunchTimer:0,comboHits:0,comboResetTimer:0,comboStep:0,move:null,moveElapsed:0,moveHitDone:false,cds:{barrage:0,breaker:0,dodge:0},phase2:false};
  },
  getHurtbox(f){ if(!f||["knockdown","ko"].includes(f.state))return null; const h=f.state==="crouch"?48:74; return{x:f.x-20,y:f.y-h,w:40,h}; },
  startMove(f,s){ f.state="attack"; f.move={...s}; f.moveElapsed=0; f.moveHitDone=false; f.multiHitTick=0; if(s.isStand){f.standActive=true;f.standPunchTimer=s.startup+s.active;} },
  triggerPlayerAttack(type){
    const f=this.p1; if(!f||this.phase!=="fight")return;
    const cancel=f.state==="attack"&&f.move?.canCancel&&f.moveElapsed>f.move.startup+f.move.active*.4;
    if(!["idle","walk","jump","crouch"].includes(f.state)&&!cancel)return;
    const st=f.stats, spd=st.recoveryMult, scale=(f.standActive?1.25*st.standMult:1)*f.bonusDmgMult;
    if(type==="light"){
      const n=cancel?f.comboStep%3+1:1; f.comboStep=n;
      this.startMove(f,{name:"light"+n,startup:.07*spd,active:.11,recovery:(n===3?.24:.15)*spd,damage:Math.round(st.lightDmg*(n===3?1.3:1)*scale),guardDmg:10,kbX:n===3?190:75,kbY:n===3?-120:0,hitstun:.28,range:f.standActive?74:56,height:44,yOff:-56,canCancel:n<3,isHeavy:n===3,isStand:f.standActive,pose:n===3?"heavy":"light"});
    } else if(type==="heavy"){
      f.comboStep=0; this.startMove(f,{name:"heavy",startup:.15*spd,active:.14,recovery:.30*spd,damage:Math.round(st.heavyDmg*scale),guardDmg:32,kbX:240,kbY:-165,hitstun:.42,range:f.standActive?82:64,height:48,yOff:-60,isHeavy:true,breaksGuard:true,isStand:f.standActive,pose:"heavy"}); f.vx=f.facing*140;
    } else if(type==="barrage"||type==="breaker"||type==="ultimate"){
      if(type==="barrage"&&f.cds.barrage>0)return this.addPopup(f.x,f.y-84,"КД ШКВАЛА","#ba9a76");
      if(type==="breaker"&&(f.cds.breaker>0||f.energy<25))return this.addPopup(f.x,f.y-84,f.energy<25?"МАЛО ЭНЕРГИИ":"КД ПРОЛОМА","#cf3d2e");
      if(type==="ultimate"&&f.energy<f.maxEnergy*.99)return this.addPopup(f.x,f.y-84,"НУЖНО 100% ЭНЕРГИИ","#ba9a76");
      const cfg={
        barrage:{cost:0,cd:4.5,name:"barrage",startup:.09,active:.56,recovery:.26*spd,damage:Math.round(7.5*st.standMult*st.specMult*f.bonusDmgMult),guardDmg:8,kbX:35,kbY:0,hitstun:.25,range:90,height:56,yOff:-64,multiInterval:.11},
        breaker:{cost:25,cd:5.8,name:"breaker",startup:.16,active:.18,recovery:.30*spd,damage:Math.round(30*st.standMult*st.specMult*f.bonusDmgMult),guardDmg:65,kbX:320,kbY:-190,hitstun:.5,range:92,height:54,yOff:-64},
        ultimate:{cost:f.maxEnergy,cd:0,name:"ultimate",startup:.16,active:.72,recovery:.30,damage:Math.round(11*st.standMult*st.specMult*f.bonusDmgMult),guardDmg:15,kbX:48,kbY:-20,hitstun:.35,range:110,height:64,yOff:-70,multiInterval:.1}
      }[type];
      f.energy-=cfg.cost; if(type==="barrage")f.cds.barrage=cfg.cd*st.cooldownMult; if(type==="breaker")f.cds.breaker=cfg.cd*st.cooldownMult;
      f.standActive=true; Sound.playSFX(type==="ultimate"?"ult":"stand");
      if(type==="ultimate"){f.invulnTimer=.95;this.cutInTimer=.55;this.cutInLabel="ЭХО СУДЬБЫ: ШКВАЛ ЗВЁЗД!";}
      this.addPopup(f.x,f.y-92,type==="barrage"?"ORA-ORA-ORA!":type==="breaker"?"ЗВЁЗДНЫЙ ПРОЛОМ!":"ULTIMATE!","#f5b942");
      this.startMove(f,{...cfg,isHeavy:type!=="barrage",breaksGuard:type!=="barrage",isSpecial:true,isStand:true,pose:type==="barrage"?"light":"heavy"});
    }
  },
  handleKeyDown(code,isHeld){
    if(!this.active||this.phase!=="fight")return; const f=this.p1,s=this._app.getState();
    if(code==="KeyH"){this.showHitboxes=!this.showHitboxes;this._app.toast("Хитбоксы: "+(this.showHitboxes?"ВКЛ":"ВЫКЛ"));return;}
    if(code==="Digit1"){s.inventory??={};if((s.inventory.tea||0)>0&&f.hp<f.maxHp){s.inventory.tea--;const h=Math.round(f.maxHp*.35);f.hp=Math.min(f.maxHp,f.hp+h);Sound.playSFX("skill");this.addPopup(f.x,f.y-84,"+"+h+" HP (ЧАЙ)","#78b849");SaveManager.save(s);}return;}
    if(["KeyJ","KeyZ"].includes(code))this.triggerPlayerAttack("light");
    else if(["KeyK","KeyX"].includes(code))this.triggerPlayerAttack("heavy");
    else if(["KeyI","KeyE"].includes(code))this.triggerPlayerAttack("barrage");
    else if(["KeyO","KeyR"].includes(code))this.triggerPlayerAttack("breaker");
    else if(["KeyP","KeyF"].includes(code))this.triggerPlayerAttack("ultimate");
    else if(["KeyU","KeyQ"].includes(code)&&["idle","walk","jump","crouch"].includes(f.state)){f.standActive=!f.standActive;Sound.playSFX("stand");}
    else if(["Space","ShiftLeft","ShiftRight"].includes(code)&&f.cds.dodge<=0&&["idle","walk","block","crouch"].includes(f.state)){const d=isHeld("KeyA","ArrowLeft")?-1:isHeld("KeyD","ArrowRight")?1:f.facing;f.state="dodge";f.stateTimer=.24;f.invulnTimer=f.stats.dodgeIFrames;f.cds.dodge=f.stats.dodgeCooldown;f.vx=d*340*f.stats.moveSpeedMult;Sound.playSFX("dodge");}
    else if(["KeyW","ArrowUp"].includes(code)&&f.y>=CONFIG.GROUND_Y-1&&["idle","walk","block"].includes(f.state)){f.vy=-380;f.state="jump";}
    else if(["KeyL","KeyC"].includes(code)&&["idle","walk","crouch"].includes(f.state)){f.parryWindow=.16;f.state="block";}
  },
  update(dt,isHeld){
    if(!this.active)return;
    this.sparks=this.sparks.filter(a=>(a.x+=a.vx*dt,a.y+=a.vy*dt,a.life-=dt,a.life>0));
    this.popups=this.popups.filter(a=>(a.y-=26*dt,a.life-=dt,a.life>0));
    this.shake=Math.max(0,this.shake-30*dt);
    if(this.cutInTimer>0){this.cutInTimer=Math.max(0,this.cutInTimer-dt);return;}
    if(this.phase==="intro"){if((this.phaseTimer-=dt)<=0){this.phase="fight";this.addPopup(CONFIG.W/2,160,"FIGHT!","#f5b942");}return;}
    if(this.phase==="finish"){this.phaseTimer-=dt;return;}
    if(this.hitstop>0){this.hitstop=Math.max(0,this.hitstop-dt);return;}
    if((this.timer=Math.max(0,this.timer-dt))<=0){this.endFight(this.p1.hp>=this.p2.hp);return;}
    this.updateFighterInput(this.p1,isHeld);this.updateEnemyAI(this.p2,dt);
    this.stepFighterPhysics(this.p1,this.p2,dt);this.stepFighterPhysics(this.p2,this.p1,dt);
    this.checkAttackHit(this.p1,this.p2);this.checkAttackHit(this.p2,this.p1);
    if(this.p2.hp<=0)this.endFight(true);else if(this.p1.hp<=0)this.endFight(false);
  },
  updateFighterInput(f,h){
    if(["hitstun","knockdown","dodge","attack","ko"].includes(f.state))return;
    const l=h("KeyA","ArrowLeft"),r=h("KeyD","ArrowRight");
    if(f.y<CONFIG.GROUND_Y||f.vy<0){f.state="jump";const v=190*f.stats.moveSpeedMult;f.vx=l?-v:r?v:f.vx*.96;return;}
    if(h("KeyL","KeyC")){f.state="block";f.vx=0;}else if(h("KeyS","ArrowDown")){f.state="crouch";f.vx=0;}else if(l||r){f.state="walk";f.vx=(l?-1:1)*(f.standActive?165:195)*f.stats.moveSpeedMult;}else{f.state="idle";f.vx=0;}
  },
  updateEnemyAI(ai,dt){
    if(["hitstun","knockdown","dodge","attack","ko"].includes(ai.state))return;
    const d=Math.abs(ai.x-this.p1.x),a=this.enemyDef.aiAggro;
    if(this.enemyDef.isBoss&&!ai.phase2&&ai.hp<=ai.maxHp*.45){ai.phase2=true;ai.standActive=true;Sound.playSFX("stand");this.addPopup(ai.x,ai.y-95,"CRIMSON AWAKENING!","#cf3d2e");}
    if((ai.aiTimer-=dt)<=0){ai.aiTimer=.18+Math.random()*.25;const r=Math.random();ai.aiAction=d>90?(ai.isBoss&&ai.cds.breaker<=0&&r<.28?"lunge":"approach"):this.p1.state==="attack"&&r<a*.65?"block":r<a*.55?"light":r<a*.85?"heavy":r>.88?"retreat":"wait";}
    if(ai.aiAction==="approach"){ai.state="walk";ai.vx=ai.facing*(ai.isBoss?165:145);}
    else if(ai.aiAction==="block"){ai.state="block";ai.vx=0;}
    else if(ai.aiAction==="retreat"){ai.state="dodge";ai.stateTimer=.22;ai.invulnTimer=.18;ai.cds.dodge=1.6;ai.vx=-ai.facing*270;ai.aiAction="wait";}
    else if(["light","heavy","lunge"].includes(ai.aiAction)){
      const type=ai.aiAction;ai.aiAction="wait";const heavy=type!=="light";
      this.startMove(ai,{name:"ai_"+type,startup:type==="light"?.13:.26,active:.14,recovery:.38,damage:type==="light"?this.enemyDef.atkDmg:this.enemyDef.heavyDmg,guardDmg:heavy?30:12,kbX:heavy?210:85,kbY:heavy?-135:0,hitstun:.35,range:type==="lunge"?84:72,height:50,yOff:-60,isHeavy:heavy,breaksGuard:ai.isBoss&&heavy,isSpecial:type==="lunge",isStand:true,pose:heavy?"heavy":"light"});
    }else{ai.state="idle";ai.vx=0;}
  },
  stepFighterPhysics(f,o,dt){
    for(const k of Object.keys(f.cds))f.cds[k]=Math.max(0,f.cds[k]-dt);
    f.invulnTimer=Math.max(0,f.invulnTimer-dt);f.parryWindow=Math.max(0,f.parryWindow-dt);f.standPunchTimer=Math.max(0,f.standPunchTimer-dt);
    f.trailHp=f.trailHp>f.hp?Math.max(f.hp,f.trailHp-42*dt):f.hp;
    if(f.state!=="block")f.guardMeter=Math.min(f.maxGuard,f.guardMeter+12*dt);
    f.energy=Math.min(f.maxEnergy,f.energy+(f.isPlayer?5.5*f.stats.energyGainMult:4)*dt);
    if(f.comboResetTimer>0&&(f.comboResetTimer-=dt)<=0)f.comboHits=0;
    if(["idle","walk","crouch","block"].includes(f.state)&&Math.abs(o.x-f.x)>10)f.facing=o.x>=f.x?1:-1;
    if(f.state==="attack"&&f.move){f.moveElapsed+=dt;if(f.y>=CONFIG.GROUND_Y)f.vx*=.85;if(f.moveElapsed>=f.move.startup+f.move.active+f.move.recovery){f.state=f.y<CONFIG.GROUND_Y?"jump":"idle";f.move=null;}}
    else if(["dodge","hitstun","knockdown"].includes(f.state)){f.vx*=.90;if((f.stateTimer-=dt)<=0){if(f.state==="knockdown")f.invulnTimer=.45;f.state="idle";}}
    f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.y<CONFIG.GROUND_Y)f.vy+=1050*dt;else{f.y=CONFIG.GROUND_Y;f.vy=0;if(f.state==="jump")f.state="idle";}
    f.x=Math.max(CONFIG.STAGE_LEFT,Math.min(CONFIG.STAGE_RIGHT,f.x));
    const dx=f.x-o.x;if(Math.abs(dx)<28&&Math.abs(f.y-o.y)<50&&f.state!=="dodge"&&o.state!=="dodge")f.x=Math.max(CONFIG.STAGE_LEFT,Math.min(CONFIG.STAGE_RIGHT,f.x+(28-Math.abs(dx))*.5*(dx>=0?1:-1)));
    f.standOffsetX+=(f.x-f.facing*(f.standPunchTimer>0?-12:26)-f.standOffsetX)*.25;
  },
  getActiveHitbox(f){if(f.state!=="attack"||!f.move)return null;const m=f.move;if(f.moveElapsed<m.startup||f.moveElapsed>m.startup+m.active)return null;return{x:f.facing===1?f.x+8:f.x-8-m.range,y:f.y+m.yOff,w:m.range,h:m.height};},
  rectsOverlap(a,b){return!!(a&&b&&a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y);},
  checkAttackHit(a,d){
    const hb=this.getActiveHitbox(a),hurt=this.getHurtbox(d);if(!hb||!hurt)return;const m=a.move;
    if(m.multiInterval){const tick=Math.floor((a.moveElapsed-m.startup)/m.multiInterval);if(tick<a.multiHitTick||!this.rectsOverlap(hb,hurt))return;a.multiHitTick=tick+1;}
    else{if(a.moveHitDone||!this.rectsOverlap(hb,hurt))return;a.moveHitDone=true;}
    if(d.invulnTimer>0){this.addPopup(d.x,d.y-78,"УКЛОН!","#f7e6c4");return;}
    if(d.state==="block"&&d.parryWindow>0){Sound.playSFX("parry");this.hitstop=.14;this.shake=6;d.energy=Math.min(d.maxEnergy,d.energy+22);a.state="hitstun";a.move=null;a.stateTimer=.58;a.vx=-a.facing*120;this.spawnSparks(d.x,d.y-52,"#f5b942",14);this.addPopup(d.x,d.y-88,"КОНТРАТАКА!","#f5b942");return;}
    if(d.state==="block"&&!m.breaksGuard){d.guardMeter-=m.guardDmg;if(d.guardMeter>0){const chip=Math.max(1,Math.round(m.damage*(1-(d.isPlayer?d.stats.blockAbsorb:.75))));d.hp=Math.max(0,d.hp-chip);d.vx=a.facing*m.kbX*.45;Sound.playSFX("block");this.hitstop=.04;this.spawnSparks(d.x,d.y-52,"#f7e6c4",6);this.addPopup(d.x,d.y-76,"БЛОК -"+chip,"#ba9a76");return;}d.guardMeter=40;d.state="hitstun";d.stateTimer=.75;Sound.playSFX("hit_heavy");}
    d.comboHits++;d.comboResetTimer=1.15;const scale=Math.max(a.isPlayer?a.stats.comboFloor:.5,1-(d.comboHits-1)*.08);
    let dmg=m.damage*scale;if(d.isPlayer){dmg*=d.stats.dmgTakenMult;if(m.isSpecial)dmg*=d.stats.specTakenMult;}dmg=Math.max(1,Math.round(dmg));d.hp=Math.max(0,d.hp-dmg);
    const s=this._app.getState();if(a.isPlayer){s.stats.maxCombo=Math.max(s.stats.maxCombo||0,d.comboHits);a.energy=Math.min(a.maxEnergy,a.energy+8*a.stats.energyGainMult);}else a.energy=Math.min(a.maxEnergy,a.energy+6);d.energy=Math.min(d.maxEnergy,d.energy+5);
    if(d.comboHits>=8||(m.isHeavy&&m.kbY< -140)){d.state="knockdown";d.stateTimer=.65;d.vy=-170;d.vx=a.facing*Math.max(180,m.kbX);}else{d.state="hitstun";d.stateTimer=m.hitstun;d.vx=a.facing*m.kbX;if(m.kbY<0)d.vy=m.kbY;}
    d.move=null;Sound.playSFX(m.isHeavy?"hit_heavy":"hit_light");this.hitstop=m.isHeavy?.08:.035;this.shake=m.isHeavy?8:3;this.spawnSparks(d.x,d.y-52,m.isHeavy?"#f5b942":"#e87a24",m.isHeavy?12:7);this.addPopup(d.x,d.y-78,"-"+dmg,m.isHeavy?"#f5b942":"#f7e6c4");
  },
  spawnSparks(x,y,color,n){for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=70+Math.random()*190;this.sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,color,life:.16+Math.random()*.15});}},
  addPopup(x,y,text,color){this.popups.push({x,y,text,color,life:.85});},
  endFight(won){
    if(!this.active||this.phase==="finish")return;
    this.phase="finish";this.phaseTimer=1.6;this.resultWon=won;const s=this._app.getState();
    if(won){this.p2.state="ko";Sound.playSFX("win");s.stats.wins++;s.hp=Math.max(Math.round(this.p1.maxHp*.4),this.p1.hp);this._app.grantRewards(this.enemyDef.xp,this.enemyDef.sp,this.enemyDef.mastery,this.enemyDef.id);this.resultText="ПОБЕДА!";this.resultSub=`+${this.enemyDef.xp} Опыта • +${this.enemyDef.mastery} Мастерства`+(this.enemyDef.sp>0?` • +${this.enemyDef.sp} Очко навыков`:"");}
    else{this.p1.state="ko";Sound.playSFX("lose");s.stats.losses++;s.hp=this.p1.maxHp;this.resultText="ПОРАЖЕНИЕ";this.resultSub="Возвращение к контрольной точке с полным здоровьем.";}
    SaveManager.save(s);clearTimeout(this.finishTimer);this.finishTimer=setTimeout(()=>{if(this.active)this._app.onFightExit(won);},1850);
  },
  render(ctx){
    if(!this.p1||!this.p2)return;const s=this._app.getState();ctx.save();
    if(this.shake>0)ctx.translate((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake);
    const g=ctx.createLinearGradient(0,0,0,CONFIG.H);g.addColorStop(0,this.enemyDef.arena==="dojo"?"#3b1c0e":"#752618");g.addColorStop(.7,this.enemyDef.arena==="dojo"?"#753b19":"#d66820");g.addColorStop(1,"#241108");ctx.fillStyle=g;ctx.fillRect(0,0,CONFIG.W,CONFIG.H);
    ctx.fillStyle="#4a2614";ctx.fillRect(0,CONFIG.GROUND_Y,CONFIG.W,CONFIG.H-CONFIG.GROUND_Y);
    this.drawFighter(ctx,this.p1,s);this.drawFighter(ctx,this.p2,s);
    this.sparks.forEach(p=>{ctx.fillStyle=p.color;ctx.fillRect(p.x-2,p.y-2,4,4);});
    ctx.font="bold 13px monospace";ctx.textAlign="center";this.popups.forEach(p=>{ctx.fillStyle="#0a0503";ctx.fillText(p.text,p.x+1,p.y+1);ctx.fillStyle=p.color;ctx.fillText(p.text,p.x,p.y);});
    if(this.showHitboxes)[this.p1,this.p2].forEach(f=>{const h=this.getHurtbox(f),a=this.getActiveHitbox(f);if(h){ctx.strokeStyle="#78b849";ctx.strokeRect(h.x,h.y,h.w,h.h);}if(a){ctx.strokeStyle="#cf3d2e";ctx.strokeRect(a.x,a.y,a.w,a.h);}});
    this.drawArcadeHUD(ctx,s);
    if(this.phase==="intro"||this.phase==="finish"){ctx.fillStyle="rgba(12,6,4,.78)";ctx.fillRect(0,125,CONFIG.W,102);ctx.font="bold 25px monospace";ctx.fillStyle=this.phase==="finish"?(this.resultWon?"#f5b942":"#cf3d2e"):"#f5b942";ctx.fillText(this.phase==="finish"?this.resultText:"STAND UP! ДУЭЛЬ!",CONFIG.W/2,175);if(this.phase==="finish"){ctx.font="12px monospace";ctx.fillStyle="#f7e6c4";ctx.fillText(this.resultSub,CONFIG.W/2,200);}}
    ctx.restore();
  },
  drawFighter(ctx,f,s){
    ctx.fillStyle="rgba(10,5,3,.45)";ctx.beginPath();ctx.ellipse(f.x,CONFIG.GROUND_Y+3,24,6,0,0,Math.PI*2);ctx.fill();
    if(f.standActive||f.phase2){const a=f.isPlayer?(AURAS.find(x=>x.id===s.aura)||AURAS[0]):{color1:"#cf3d2e"};ctx.fillStyle=a.color1+"44";ctx.beginPath();ctx.ellipse(f.x,f.y-38,32,46,0,0,Math.PI*2);ctx.fill();}
    if(f.standActive&&f.state!=="ko"){const set=f.isPlayer?SpriteEngine.stands.player:SpriteEngine.stands.enemy;const spr=f.facing===1?(f.standPunchTimer>0?set.punchR:set.idleR):(f.standPunchTimer>0?set.punchL:set.idleL);if(spr)ctx.drawImage(spr,f.standOffsetX-33,f.y-76,66,54);}
    const set=f.isPlayer?SpriteEngine.costumes[s.costume]?.ft:SpriteEngine.actors[f.actor]?.ft;if(!set)return;
    let k=["ko","knockdown"].includes(f.state)?"ko":f.state==="hitstun"?"hit":f.state==="block"?"block":f.state==="attack"&&f.move?f.move.pose:"idle";if(f.facing===-1)k+="L";
    const spr=set[k]||set.idle;if(spr)ctx.drawImage(spr,f.x-36,f.y-(f.state==="crouch"?50:66),72,f.state==="crouch"?50:66);
  },
  drawArcadeHUD(ctx,s){
    const bar=(x,y,w,f,right)=>{ctx.fillStyle="#0e0604";ctx.fillRect(x-2,y-2,w+4,18);ctx.fillStyle="#2b160c";ctx.fillRect(x,y,w,14);const hp=Math.max(0,f.hp/f.maxHp*w);ctx.fillStyle=f.isPlayer?"#e87a24":"#cf3d2e";ctx.fillRect(right?x+w-hp:x,y,hp,14);ctx.font="bold 11px monospace";ctx.textAlign=right?"right":"left";ctx.fillStyle="#f7e6c4";ctx.fillText(`${f.name} (${Math.ceil(f.hp)}/${f.maxHp})`,right?x+w:x,y-6);};
    bar(22,24,240,this.p1,false);bar(CONFIG.W-262,24,240,this.p2,true);
    ctx.fillStyle="#f5b942";ctx.font="bold 18px monospace";ctx.textAlign="center";ctx.fillText(String(Math.ceil(this.timer)).padStart(2,"0"),CONFIG.W/2,35);
    ctx.font="bold 10px monospace";ctx.textAlign="left";ctx.fillStyle="#f7e6c4";
    ctx.fillText(`[U]Стенд:${this.p1.standActive?"ВКЛ":"ВЫКЛ"} [I]Шквал [O]Пролом [P]Ульт [1]Чай:${s.inventory?.tea||0}`,22,64);
  }
};