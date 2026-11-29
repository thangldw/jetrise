class JetriseAudio {
  constructor(){this.enabled=false;this.volume=.45;this.scene='ops';try{const saved=localStorage.getItem('jetrise.volume');if(saved!==null&&Number.isFinite(Number(saved)))this.volume=Math.max(0,Math.min(1,Number(saved)));}catch{}}
  async toggle(){
    try{
      if(!this.ctx){const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw new Error('unsupported');this.ctx=new Context();this.master=this.ctx.createGain();this.master.gain.value=0;this.master.connect(this.ctx.destination);this.startMusic();}
      this.enabled=!this.enabled;if(this.enabled)await this.ctx.resume();this.updateGain();return this.enabled;
    }catch(e){this.enabled=false;return null;}
  }
  // Generative background music: a slow four-chord pad with a sparse arpeggio, scheduled a little ahead of the clock.
  // No audio files; everything is synthesised, and it only runs while sound is on.
  startMusic(){
    const ctx=this.ctx,bus=ctx.createGain(),filter=ctx.createBiquadFilter();bus.gain.value=1.6;filter.type='lowpass';filter.frequency.value=1400;bus.connect(filter);filter.connect(this.master);
    const CHORDS=[[130.81,164.81,196,246.94],[110,130.81,164.81,196],[87.31,110,130.81,164.81],[98,123.47,146.83,164.81]],BAR=6,STEP=.75;
    let next=ctx.currentTime+.2,bar=0;
    const tone=(hz,at,dur,peak,type,attack)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(peak,at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(bus);o.start(at);o.stop(at+dur+.05);};
    this.musicTimer=setInterval(()=>{
      if(!this.enabled||this.scene==='cinema'){next=Math.max(next,ctx.currentTime+.2);return;}
      while(next<ctx.currentTime+1.2){
        const chord=CHORDS[bar%CHORDS.length];
        for(const hz of chord)tone(hz,next,BAR+1.5,.03,'triangle',1.6);
        tone(chord[0]/2,next,BAR,.05,'sine',.4);
        for(let i=0;i<BAR/STEP;i++)if((bar*7+i*3)%5<3)tone(chord[(bar+i*2)%4]*4,next+i*STEP,1.1,.022,'sine',.02);
        next+=BAR;bar++;
      }
    },300);
  }
  updateGain(){if(this.master)this.master.gain.setTargetAtTime(this.enabled&&this.scene!=='cinema'?this.volume*.42:0,this.ctx.currentTime,.15)}
  setVolume(value){this.volume=Math.max(0,Math.min(1,value));this.updateGain()}
  setScene(scene){this.scene=scene;this.updateGain()}
  cue(type){if(!this.enabled||!this.ctx||this.scene==='cinema')return;const ctx=this.ctx,now=ctx.currentTime;const tones={click:[523.25,783.99],repair:[330,440,660],success:[523.25,659.25,783.99],alert:[220,174.61],launch:[82.41,110,164.81],cash:[987.77,1318.51,1567.98]};(tones[type]||tones.click).forEach((hz,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=type==='launch'?'triangle':'sine';o.frequency.setValueAtTime(hz,now+i*.075);g.gain.setValueAtTime(.0001,now);g.gain.setValueAtTime(.13,now+i*.075);g.gain.exponentialRampToValueAtTime(.0001,now+i*.075+(type==='launch'?1.7:.35));o.connect(g);g.connect(this.master);o.start(now+i*.075);o.stop(now+i*.075+2)});if(type==='launch'){const length=ctx.sampleRate*2,buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<length;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/length);const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buffer;filter.type='lowpass';filter.frequency.setValueAtTime(140,now);filter.frequency.exponentialRampToValueAtTime(900,now+1.4);gain.gain.value=.2;source.connect(filter);filter.connect(gain);gain.connect(this.master);source.start();}}
}
window.jetriseAudio=new JetriseAudio();
