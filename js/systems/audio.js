(function () {
  "use strict";
  window.BW = window.BW || {};
  const CUSTOM_AUDIO_PATHS = {};
  function midiToFreq(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  const TRACKS = [
    { id:"stardust_groove", title:"Зал Заката (Funk Drive)", bpm:126, mood:"lobby", leadWave:"sawtooth", sections:[
      {name:"Грув",lead:[69,0,72,74,76,0,72,0,74,0,71,69,67,0,0,0,69,0,72,76,79,0,76,0,74,0,71,72,74,0,0,0],bass:[45,57,45,48,45,57,52,45,41,53,41,45,41,53,48,41,43,55,43,47,43,55,50,43,40,52,40,44,47,44,40,0],kick:[2,0,0,1,2,0,1,0],snare:[0,0,2,0,0,0,2,1],hat:[1,1,2,1,1,1,2,2]},
      {name:"Припев",lead:[81,0,79,76,81,0,84,81,79,0,76,74,72,0,74,76,77,0,76,74,77,0,81,77,76,79,83,79,76,0,0,0],bass:[45,57,45,52,45,57,48,45,43,55,43,50,43,55,47,43,41,53,41,48,41,53,45,41,40,52,44,56,47,44,40,0],kick:[2,0,1,0,2,0,1,1],snare:[0,0,2,0,0,1,2,0],hat:[2,1,2,1,2,1,2,2]}
    ]},
    {id:"cairo_brass",title:"Кровь Каира (Rock Brass)",bpm:138,mood:"lobby",leadWave:"square",sections:[
      {name:"Драйв",lead:[76,0,76,79,80,0,79,76,75,0,76,79,83,0,0,0,77,0,77,80,81,0,80,77,76,0,73,72,71,0,0,0],bass:[40,52,40,43,40,52,47,40,41,53,41,44,41,53,48,41,43,55,43,46,43,55,50,43,40,52,44,47,40,0,47,0],kick:[2,0,1,0,2,0,1,0],snare:[0,0,2,0,0,0,2,1],hat:[2,1,2,1,2,1,2,2]}
    ]},
    {id:"tokyo_cell",title:"Токийская Клетка (Suspense)",bpm:118,mood:"story",leadWave:"triangle",sections:[
      {name:"Тюрьма",lead:[62,0,65,69,67,0,65,0,64,0,62,57,0,0,0,0,65,0,69,74,72,0,70,69,67,0,64,61,0,0,0,0],bass:[38,0,38,50,38,0,41,0,36,0,36,48,36,0,39,0,34,0,34,46,34,0,38,0,33,0,33,45,45,40,37,0],kick:[2,0,0,1,2,0,0,0],snare:[0,0,2,0,0,0,2,0],hat:[1,0,1,1,1,0,2,1]}
    ]},
    {id:"stardust_overdrive",title:"Stardust Overdrive (HFTF)",bpm:156,mood:"battle",leadWave:"sawtooth",sections:[
      {name:"Натиск",lead:[69,69,72,69,76,0,74,72,69,72,76,79,81,0,76,0,70,70,74,70,77,0,76,74,76,79,83,79,76,0,71,0],bass:[45,45,57,45,45,57,48,45,46,46,58,46,46,58,50,46,43,43,55,43,43,55,47,43,40,52,44,56,47,44,40,0],kick:[2,0,1,0,2,0,1,1],snare:[0,0,2,0,0,1,2,0],hat:[2,1,2,1,2,1,2,2]},
      {name:"Кульминация",lead:[86,0,84,81,86,0,89,86,84,0,81,77,74,77,81,0,83,0,81,79,83,0,86,83,88,86,83,80,76,80,83,0],bass:[38,50,38,50,38,50,41,53,41,53,41,53,45,41,40,38,43,55,43,55,43,55,47,59,40,52,44,56,47,44,40,0],kick:[2,1,0,1,2,0,1,1],snare:[0,0,2,0,0,1,2,1],hat:[2,1,2,2,2,1,2,2]}
    ]}
  ];
  function createAudioSystem() {
    let ctx=null,musicGain=null,sfxGain=null,leadBus=null,bassBus=null,noiseBuffer=null;
    let muted=false,musicVolume=0.7,sfxVolume=0.8,unlocked=false,schedulerId=null,trackIdx=0,sectionIdx=0,stepIdx=0,nextNoteTime=0,lastMood="lobby";
    function ensureContext(){try{if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC();const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.connect(ctx.destination);musicGain=ctx.createGain();musicGain.gain.value=muted?0:musicVolume*.52;musicGain.connect(comp);leadBus=ctx.createBiquadFilter();leadBus.type="lowpass";leadBus.frequency.value=2500;leadBus.Q.value=1.8;leadBus.connect(musicGain);bassBus=ctx.createBiquadFilter();bassBus.type="lowpass";bassBus.frequency.value=720;bassBus.Q.value=2.4;bassBus.connect(musicGain);sfxGain=ctx.createGain();sfxGain.gain.value=sfxVolume*.68;sfxGain.connect(comp);const len=Math.floor(ctx.sampleRate*.45);noiseBuffer=ctx.createBuffer(1,len,ctx.sampleRate);const data=noiseBuffer.getChannelData(0);for(let i=0;i<len;i++)data[i]=Math.random()*2-1;}if(ctx.state==="suspended")ctx.resume().catch(function(){});return ctx;}catch(_e){return null;}}
    function applyVolumes(){if(!ctx||!musicGain||!sfxGain)return;const now=ctx.currentTime;musicGain.gain.cancelScheduledValues(now);musicGain.gain.setTargetAtTime(muted?0:musicVolume*.52,now,.03);sfxGain.gain.cancelScheduledValues(now);sfxGain.gain.setTargetAtTime(sfxVolume*.68,now,.025);}
    function playNode(target,freq,when,dur,wave,peak,slideTo){if(!freq||freq<24||!ctx)return;const osc=ctx.createOscillator(),g=ctx.createGain();osc.type=wave||"sawtooth";osc.frequency.setValueAtTime(freq,when);if(slideTo)osc.frequency.exponentialRampToValueAtTime(Math.max(28,slideTo),when+dur);g.gain.setValueAtTime(.0001,when);g.gain.linearRampToValueAtTime(peak,when+.009);g.gain.exponentialRampToValueAtTime(.0001,when+dur);osc.connect(g);g.connect(target);osc.onended=function(){try{osc.disconnect();g.disconnect();}catch(_e){}};osc.start(when);osc.stop(when+dur+.02);}
    function playBurst(target,when,dur,peak,cutoff){if(!ctx||!noiseBuffer)return;const src=ctx.createBufferSource();src.buffer=noiseBuffer;const f=ctx.createBiquadFilter();f.type="bandpass";f.frequency.value=cutoff||1600;const g=ctx.createGain();g.gain.setValueAtTime(peak,when);g.gain.exponentialRampToValueAtTime(.0001,when+dur);src.connect(f);f.connect(g);g.connect(target);src.onended=function(){try{src.disconnect();f.disconnect();g.disconnect();}catch(_e){}};src.start(when);src.stop(when+dur+.02);}
    function scheduleStep(ac,when){const track=TRACKS[trackIdx],sec=track.sections[sectionIdx],stepSec=60/track.bpm/2,d=stepIdx%8,lead=sec.lead[stepIdx%sec.lead.length];if(lead)playNode(leadBus,midiToFreq(lead),when,stepSec*.94,track.leadWave,d%2===0?.14:.1);const bass=sec.bass[stepIdx%sec.bass.length];if(bass)playNode(bassBus,midiToFreq(bass),when,stepSec*.88,"sawtooth",.24);if(sec.kick[d])playNode(musicGain,sec.kick[d]>1?160:132,when,.11,"sine",.42,42);if(sec.snare[d])playBurst(musicGain,when,sec.snare[d]>1?.095:.05,sec.snare[d]>1?.22:.1,1900);if(sec.hat[d])playBurst(musicGain,when,.032,sec.hat[d]>1?.08:.04,6500);stepIdx++;if(stepIdx>=sec.lead.length){stepIdx=0;sectionIdx=(sectionIdx+1)%track.sections.length;}return stepSec;}
    function schedulerTick(){if(muted||!unlocked)return;const ac=ctx;if(!ac||ac.state!=="running")return;if(nextNoteTime<ac.currentTime)nextNoteTime=ac.currentTime+.04;while(nextNoteTime<ac.currentTime+.16)nextNoteTime+=scheduleStep(ac,nextNoteTime);}
    function startScheduler(){stopScheduler();if(muted||!unlocked)return;const ac=ensureContext();if(!ac)return;nextNoteTime=ac.currentTime+.04;schedulerId=window.setInterval(schedulerTick,35);}
    function stopScheduler(){if(schedulerId){window.clearInterval(schedulerId);schedulerId=null;}}
    function unlock(){ensureContext();applyVolumes();if(!unlocked){unlocked=true;if(!muted)startScheduler();}}
    function setMusicMode(mood){if(lastMood===mood)return;lastMood=mood;const idx=TRACKS.findIndex(t=>t.mood===mood);if(idx>=0){trackIdx=idx;sectionIdx=0;stepIdx=0;}if(unlocked&&!muted)startScheduler();}
    function setTrack(idx,autoStart){trackIdx=((idx%TRACKS.length)+TRACKS.length)%TRACKS.length;sectionIdx=0;stepIdx=0;if(autoStart!==false){unlock();if(!muted)startScheduler();}}
    function nextTrack(){setTrack(trackIdx+1,true);}function prevTrack(){setTrack(trackIdx-1,true);}
    function setMuted(val){muted=Boolean(val);applyVolumes();if(muted)stopScheduler();else{unlock();startScheduler();}return muted;}
    function toggleMute(){return setMuted(!muted);}
    function setMusicVolume(v){musicVolume=Math.max(0,Math.min(1,Number(v)));applyVolumes();}
    function setSfxVolume(v){sfxVolume=Math.max(0,Math.min(1,Number(v)));applyVolumes();}
    function playVoiceBlip(pitch,wave){if(sfxVolume<=.001)return;const ac=ensureContext();if(!ac||ac.state!=="running")return;playNode(sfxGain,(pitch||170)+(Math.random()-.5)*24,ac.currentTime,.04,wave||"square",.05);}
    function playSfx(name){if(sfxVolume<=.001)return;const ac=ensureContext();if(!ac||ac.state!=="running")return;const now=ac.currentTime;switch(name){
      case"step":playBurst(sfxGain,now,.025,.025,700);break;case"select":playNode(sfxGain,560,now,.045,"square",.065);break;
      case"confirm":playNode(sfxGain,660,now,.055,"square",.08);playNode(sfxGain,990,now+.045,.09,"triangle",.085);break;
      case"buy":playNode(sfxGain,784,now,.06,"square",.085);playNode(sfxGain,1046,now+.05,.1,"triangle",.095);break;
      case"upgrade":[523,659,784,1046].forEach((f,i)=>playNode(sfxGain,f,now+i*.04,.08,"triangle",.09));break;
      case"error":playNode(sfxGain,190,now,.09,"sawtooth",.08,120);break;case"door":playNode(sfxGain,210,now,.14,"sawtooth",.085,88);break;
      case"hit_light":playBurst(sfxGain,now,.06,.14,1650);playNode(sfxGain,235,now,.06,"square",.11,80);break;
      case"hit_heavy":playBurst(sfxGain,now,.1,.2,920);playNode(sfxGain,168,now,.14,"sawtooth",.15,45);break;
      case"block":playNode(sfxGain,500,now,.06,"triangle",.11,280);break;
      case"stand_on":playNode(sfxGain,220,now,.2,"sawtooth",.12,660);playNode(sfxGain,330,now+.03,.22,"square",.08,920);break;
      case"barrage":for(let i=0;i<4;i++)playNode(sfxGain,280+i*42,now+i*.045,.04,"square",.09,130);break;
      case"projectile":playNode(sfxGain,580,now,.11,"triangle",.1,210);break;
      case"super":playNode(sfxGain,180,now,.3,"sawtooth",.16,48);playNode(sfxGain,440,now+.05,.24,"square",.1,960);playBurst(sfxGain,now,.2,.12,1200);break;
      case"timestop":playNode(sfxGain,840,now,.16,"sawtooth",.14,110);playNode(sfxGain,165,now+.05,.44,"sawtooth",.18,34);break;
      case"roller":playNode(sfxGain,110,now,.38,"sawtooth",.2,42);playBurst(sfxGain,now+.16,.24,.2,650);break;
      case"round":playNode(sfxGain,440,now,.09,"square",.09);playNode(sfxGain,660,now+.07,.14,"triangle",.11);break;
      case"ko":playNode(sfxGain,330,now,.24,"sawtooth",.15,58);playBurst(sfxGain,now,.28,.18,680);break;
      case"victory":[523,659,784,1046].forEach((f,i)=>playNode(sfxGain,f,now+i*.085,.18,"triangle",.11));break;
    }}
    return {CUSTOM_AUDIO_PATHS,unlock,toggleMute,setMuted,isMuted:()=>muted,setMusicVolume,getMusicVolume:()=>musicVolume,setSfxVolume,getSfxVolume:()=>sfxVolume,setMusicMode,setTrack,nextTrack,prevTrack,getTrackIndex:()=>trackIdx,getTracks:()=>TRACKS.map((t,i)=>({index:i,id:t.id,title:t.title,bpm:t.bpm,mood:t.mood})),getTrackInfo(){const t=TRACKS[trackIdx],s=t.sections[sectionIdx];return{title:t.title,section:s.name,index:trackIdx+1,total:TRACKS.length,bpm:t.bpm};},playVoiceBlip,playSfx};
  }
  window.BW.Audio={create:createAudioSystem};
})();