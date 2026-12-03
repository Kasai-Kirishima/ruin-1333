// Оригинальный процедурный саундтрек Ruins 1333.
// Музыка создаётся синтезатором Web Audio API прямо в браузере — внешние записи не используются.
const TRACKS = {
  menu: { bpm: 72, root: 110, scale:[0,3,7,10,12,15,19,22], melody:[0,3,7,5,3,0,5,7,10,7,5,3,0,3,5,7], bass:[0,0,5,3,0,0,7,5] },
  meadow: { bpm: 88, root: 146.83, scale:[0,2,4,7,9,12,14,16], melody:[0,4,7,9,7,4,2,4,7,12,9,7,4,2,0,2], bass:[0,7,5,7,0,7,4,7] },
  village: { bpm: 96, root: 130.81, scale:[0,2,5,7,9,12,14,17], melody:[0,5,7,9,7,5,2,5,9,12,9,7,5,2,0,2], bass:[0,5,7,5,0,5,7,9] },
  battle: { bpm: 116, root: 98, scale:[0,2,3,7,8,12,14,15], melody:[0,3,7,8,7,3,0,7,12,8,7,3,2,3,7,8], bass:[0,0,3,0,5,5,7,3] },
  dungeon: { bpm: 62, root: 82.41, scale:[0,1,5,7,8,12,13,17], melody:[0,1,5,7,5,1,0,5,8,7,5,1,0,1,5,8], bass:[0,0,5,0,1,1,7,5] }
};

class RuinsAudio {
  constructor(){ this.ctx=null; this.master=null; this.musicGain=null; this.sfxGain=null; this.ambientGain=null; this.timer=null; this.ambientTimer=null; this.ambientNodes=[]; this.musicSource=null; this.buffers={}; this.playbackToken=0; this.step=0; this.track='menu'; this.enabled=true; this.masterVolume=.8; this.musicVolume=.42; this.effectsVolume=.68; this.ambienceVolume=.48; }
  async init(){
    if(!this.ctx){ const C=window.AudioContext||window.webkitAudioContext; if(!C) return; this.ctx=new C(); this.master=this.ctx.createGain(); this.musicGain=this.ctx.createGain(); this.sfxGain=this.ctx.createGain(); this.ambientGain=this.ctx.createGain(); this.musicGain.gain.value=this.musicVolume; this.sfxGain.gain.value=this.effectsVolume; this.ambientGain.gain.value=this.ambienceVolume; this.musicGain.connect(this.master); this.sfxGain.connect(this.master); this.ambientGain.connect(this.master); this.master.gain.value=this.enabled?this.masterVolume:0; this.master.connect(this.ctx.destination); }
    if(this.ctx.state==='suspended') await this.ctx.resume();
  }
  setEnabled(v){ this.enabled=v; if(this.master) this.master.gain.setTargetAtTime(v?this.masterVolume:0,this.ctx.currentTime,.08); }
  setVolumes(m,e,a=this.ambienceVolume,master=this.masterVolume){ this.musicVolume=m; this.effectsVolume=e; this.ambienceVolume=a; this.masterVolume=master; if(this.musicGain) this.musicGain.gain.setTargetAtTime(m,this.ctx.currentTime,.08); if(this.sfxGain) this.sfxGain.gain.setTargetAtTime(e,this.ctx.currentTime,.08); if(this.ambientGain) this.ambientGain.gain.setTargetAtTime(a,this.ctx.currentTime,.08); if(this.master) this.master.gain.setTargetAtTime(this.enabled?master:0,this.ctx.currentTime,.08); }
  tone(freq,duration,type='sine',volume=.08,when=null,detune=0,dest=this.musicGain){
    if(!this.ctx||!dest||!this.enabled) return;
    const t=when??this.ctx.currentTime, osc=this.ctx.createOscillator(), gain=this.ctx.createGain(); osc.type=type; osc.frequency.setValueAtTime(freq,t); osc.detune.setValueAtTime(detune,t); gain.gain.setValueAtTime(.0001,t); gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),t+.035); gain.gain.exponentialRampToValueAtTime(.0001,t+duration); osc.connect(gain); gain.connect(dest); osc.start(t); osc.stop(t+duration+.04);
  }
  async loadTrack(name){
    if(this.buffers[name])return this.buffers[name];
    const response=await fetch(new URL(`../assets/audio/${name}.wav`,import.meta.url));
    if(!response.ok)throw new Error(`Audio track ${name} not found`);
    const bytes=await response.arrayBuffer();
    const buffer=await this.ctx.decodeAudioData(bytes);
    this.buffers[name]=buffer;return buffer;
  }
  startProcedural(name){
    const t=TRACKS[name];if(!t)return;const beat=60/t.bpm;
    const tick=()=>{
      if(!this.ctx||!this.enabled)return;
      const now=this.ctx.currentTime+.03,i=this.step%t.melody.length,s=t.scale[t.melody[i]%t.scale.length];
      const octave=(Math.floor(i/4)%2===0)?2:3,f=t.root*Math.pow(2,s/12)*octave;
      this.tone(f,beat*.8,'triangle',.055,now);
      if(i%2===0)this.tone(f*.5,beat*1.65,'sine',.08,now,0,this.musicGain);
      const bass=t.root*Math.pow(2,t.scale[t.bass[this.step%t.bass.length]%t.scale.length]/12);
      this.tone(bass,beat*1.7,'sine',.055,now);
      if(i%4===0){this.tone(t.root*2,beat*.11,'triangle',.018,now+beat*.48);this.tone(t.root*1.5,beat*.12,'sine',.015,now+beat*.98);}
      this.step++;
    };
    tick();this.timer=setInterval(tick,beat*1000);
  }
  start(track='meadow'){
    const name=TRACKS[track]?track:'meadow', token=++this.playbackToken;
    this.init().then(async()=>{
      if(!this.ctx||token!==this.playbackToken)return;
      if(this.track===name&&(this.musicSource||this.timer))return;
      this.stop(false);this.track=name;this.step=0;this.beginAmbience(name);
      try{
        const buffer=await this.loadTrack(name);
        if(token!==this.playbackToken||this.track!==name||!this.ctx||!this.enabled)return;
        const source=this.ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(this.musicGain);source.start();this.musicSource=source;
      }catch(error){if(token===this.playbackToken&&this.track===name)this.startProcedural(name);}
    }).catch(()=>{});
  }
  beginAmbience(track){
    if(!this.ctx||!this.ambientGain||track==='menu')return;
    const length=this.ctx.sampleRate*2, buffer=this.ctx.createBuffer(1,length,this.ctx.sampleRate), data=buffer.getChannelData(0);
    for(let i=0;i<length;i++)data[i]=(Math.random()*2-1);
    const source=this.ctx.createBufferSource(), filter=this.ctx.createBiquadFilter(), gain=this.ctx.createGain();
    source.buffer=buffer;source.loop=true;filter.type='lowpass';filter.frequency.value=track==='dungeon'?210:track==='battle'?300:560;gain.gain.value=track==='battle'?.012:track==='dungeon'?.035:.022;source.connect(filter);filter.connect(gain);gain.connect(this.ambientGain);source.start();this.ambientNodes.push(source,gain,filter);
    if(track==='meadow'||track==='village'){this.ambientTimer=setInterval(()=>{if(!this.ctx||!this.enabled)return;const now=this.ctx.currentTime+.02,base=track==='village'?880:1180;this.tone(base,.11,'sine',.018,now,0,this.ambientGain);this.tone(base*1.25,.10,'sine',.015,now+.13,0,this.ambientGain);this.tone(base*1.5,.14,'sine',.012,now+.27,0,this.ambientGain);},7200);}
  }
  stop(invalidate=true){ if(invalidate)this.playbackToken++; if(this.timer){clearInterval(this.timer);this.timer=null;} if(this.musicSource){try{this.musicSource.stop();}catch(e){}try{this.musicSource.disconnect();}catch(e){}this.musicSource=null;} if(this.ambientTimer){clearInterval(this.ambientTimer);this.ambientTimer=null;} for(const node of this.ambientNodes){try{if(node.stop)node.stop();}catch(e){}try{node.disconnect();}catch(e){}}this.ambientNodes=[]; }
  sfx(name){
    this.init().then(()=>{
      if(!this.ctx)return; const n=this.ctx.currentTime;
      const map={click:[620,.055,'sine',.035],open:[440,.12,'triangle',.045],hit:[92,.16,'sawtooth',.12],block:[210,.11,'square',.06],magic:[740,.32,'sine',.065],step:[145,.045,'triangle',.025],coin:[990,.12,'sine',.055],success:[523,.36,'triangle',.07],error:[125,.18,'square',.045],arrow:[300,.08,'triangle',.04],door:[80,.4,'sine',.06]};
      const a=map[name]||map.click; this.tone(a[0],a[1],a[2],a[3],n,0,this.sfxGain);
      if(name==='coin'){this.tone(1320,.12,'sine',.04,n+.08,0,this.sfxGain);}
      if(name==='success'){this.tone(659,.3,'triangle',.055,n+.13,0,this.sfxGain);this.tone(784,.4,'triangle',.05,n+.27,0,this.sfxGain);}
      if(name==='hit'){this.tone(58,.12,'square',.045,n+.025,0,this.sfxGain);}
    }).catch(()=>{});
  }
}
export const audio = new RuinsAudio();
