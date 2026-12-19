// ---- BETA 3 sound: everything is synthesised from noise and short resonances, no beeps ----
let mbus=null,mverb=null,noiseBuf=null,hum2=null;
function AC(){
 if(!S.sound)return null;
 try{
  actx=actx||new (window.AudioContext||window.webkitAudioContext)();if(actx.state==='suspended')actx.resume();
  if(!mbus||mbus.context!==actx){
   const comp=actx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(actx.destination);
   mbus=actx.createGain();mbus.gain.value=.9;mbus.connect(comp);
   const len=actx.sampleRate*1.6,ir=actx.createBuffer(2,len,actx.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
   mverb=actx.createConvolver();mverb.buffer=ir;const wet=actx.createGain();wet.gain.value=.35;mverb.connect(wet);wet.connect(mbus);
   noiseBuf=actx.createBuffer(1,actx.sampleRate*2,actx.sampleRate);const nd=noiseBuf.getChannelData(0);let b0=0,b1=0;for(let i=0;i<nd.length;i++){const w=Math.random()*2-1;b0=.97*b0+.03*w;b1=.9*b1+.1*w;nd[i]=(w*.5+b1*1.2+b0*3)*.45}
  }
  return actx}catch(e){return null}}
// a burst of filtered noise: the building block of every click, clack and whoosh
function nb(o){const a=AC();if(!a)return;const t=a.currentTime+(o.when||0),s=a.createBufferSource();s.buffer=noiseBuf;s.loop=true;
 const f=a.createBiquadFilter();f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1500,t);if(o.fEnd)f.frequency.exponentialRampToValueAtTime(o.fEnd,t+o.dur);f.Q.value=o.q||1;
 const g=a.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.2,t+(o.att||.002));g.gain.exponentialRampToValueAtTime(.0001,t+o.dur);
 s.connect(f);f.connect(g);g.connect(mbus);if(o.verb){const r=a.createGain();r.gain.value=o.verb;g.connect(r);r.connect(mverb)}s.start(t,Math.random()*1.5);s.stop(t+o.dur+.05)}
// a pitched thump or tone with its own envelope
function pt(o){const a=AC();if(!a)return;const t=a.currentTime+(o.when||0),os=a.createOscillator(),g=a.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(o.f,t);if(o.fEnd)os.frequency.exponentialRampToValueAtTime(o.fEnd,t+o.dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(o.v||.2,t+(o.att||.004));g.gain.exponentialRampToValueAtTime(.0001,t+o.dur);
 let n=os;if(o.lp){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;os.connect(f);n=f}n.connect(g);g.connect(mbus);if(o.verb){const r=a.createGain();r.gain.value=o.verb;g.connect(r);r.connect(mverb)}os.start(t);os.stop(t+o.dur+.05)}
function sfx(n){
 if(!S.sound)return;const j=()=>.9+Math.random()*.2;
 if(n==='click'){nb({f:3200*j(),q:6,dur:.022,v:.16});pt({f:900,fEnd:300,dur:.05,v:.12,type:'triangle'})}
 else if(n==='ui'){nb({f:4200,q:4,dur:.015,v:.05})}
 else if(n==='screw'){nb({f:2400*j(),q:9,dur:.03,v:.14});pt({f:4300*j(),dur:.06,v:.025});nb({f:900,q:2,dur:.05,v:.06,when:.035})}
 else if(n==='place'){pt({f:150,fEnd:55,dur:.12,v:.35});nb({f:1100,q:1.4,dur:.07,v:.22});nb({f:3200,q:5,dur:.02,v:.08,when:.02})}
 else if(n==='plug'){nb({f:1900,q:7,dur:.012,v:.2});pt({f:110,fEnd:60,dur:.08,v:.28,when:.012});nb({f:3800,q:10,dur:.015,v:.12,when:.035});nb({f:700,q:1,dur:.05,v:.07,when:.02})}
 else if(n==='unplug'){nb({f:900,fEnd:400,type:'lowpass',dur:.07,v:.2});pt({f:520,fEnd:240,dur:.06,v:.1,type:'triangle'});nb({f:2600,q:6,dur:.012,v:.1})}
 else if(n==='boot'){
  pt({f:70,fEnd:45,dur:.16,v:.4});nb({f:1500,q:2,dur:.03,v:.3});nb({f:2800,q:8,dur:.02,v:.15,when:.05});            // PSU relay
  nb({f:300,fEnd:1300,q:.9,dur:1.4,v:.2,att:.4,when:.1});pt({f:90,fEnd:180,dur:1.2,v:.04,when:.1,type:'sawtooth',lp:500});   // fans spin up
  nb({f:5200,q:12,dur:.5,v:.015,when:.3});pt({f:1000,dur:.14,v:.07,when:1.3,type:'square',lp:2200,att:.01});}               // POST beep
 else if(n==='err'){[0,.2,.4].forEach(w=>pt({f:760,dur:.13,v:.12,when:w,type:'square',lp:1800,att:.008}));pt({f:60,fEnd:40,dur:.4,v:.2,when:.05});nb({f:400,q:1,dur:.15,v:.08,type:'lowpass'})}
 else if(n==='cash'){pt({f:1568,dur:.35,v:.08,att:.003,verb:.3});pt({f:2093,dur:.5,v:.07,when:.09,att:.003,verb:.4});nb({f:6000,q:8,dur:.03,v:.05})}
 else if(n==='chime'){[[392,0],[523,.11],[659,.22],[784,.34],[1047,.48]].forEach(a=>{pt({f:a[0],dur:1.4,v:.07,when:a[1],att:.03,verb:.7});pt({f:a[0]*2.005,dur:.8,v:.02,when:a[1],att:.03,type:'triangle'})});pt({f:196,dur:1.6,v:.06,att:.08,verb:.5})}
}
// fans, coil whine, the PSU hum and the odd hard-drive seek
let fanN=null;
function fanSound(frac){
 const a=AC();if(!a||!frac||!S.power){if(fanN)fanN.out.gain.setTargetAtTime(0,a?a.currentTime:0,.25);return}
 if(!fanN||fanN.ctx!==a){const out=a.createGain();out.gain.value=0;out.connect(mbus);
  const mk=(type,f,q)=>{const s=a.createBufferSource();s.buffer=noiseBuf;s.loop=true;const b=a.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=a.createGain();s.connect(b);b.connect(g);g.connect(out);s.start();return{b,g}};
  const body=mk('bandpass',400,.5),air=mk('highpass',2500,.4),low=mk('lowpass',160,.7);
  const bp=a.createOscillator(),bg=a.createGain();bp.type='sine';bp.frequency.value=120;bg.gain.value=0;bp.connect(bg);bg.connect(out);bp.start();
  const wh=a.createOscillator(),wg=a.createGain();wh.type='triangle';wh.frequency.value=7400;wg.gain.value=0;wh.connect(wg);wg.connect(out);wh.start();
  const mh=a.createOscillator(),mgn=a.createGain();mh.type='sine';mh.frequency.value=100;mgn.gain.value=.012;mh.connect(mgn);mgn.connect(out);mh.start();
  fanN={ctx:a,out,body,air,low,bp,bg,wh,wg}}
 const t=a.currentTime,f=Math.max(.05,Math.min(1,frac)),nf=S.fans?Object.keys(S.fans).length:1;
 fanN.out.gain.setTargetAtTime(.12+f*.22,t,.3);
 fanN.body.b.frequency.setTargetAtTime(260+f*700,t,.3);fanN.body.g.gain.setTargetAtTime(.55+f*.5,t,.3);
 fanN.air.g.gain.setTargetAtTime(.04+f*.25,t,.3);fanN.low.g.gain.setTargetAtTime(.7,t,.3);
 fanN.bp.frequency.setTargetAtTime(70+f*170,t,.3);fanN.bg.gain.setTargetAtTime(.02+Math.min(nf,6)*.004,t,.3);
 fanN.wg.gain.setTargetAtTime(f>.8?(f-.8)*.05:0,t,.3);fanN.wh.frequency.setTargetAtTime(7000+f*800+Math.random()*30,t,.2)}
setInterval(()=>{if(!S.sound||!S.power)return;if(S.drives&&S.drives.some(d=>d&&P[d.id]&&/^h/.test(d.id))&&Math.random()<.35){nb({f:1700,q:3,dur:.012,v:.08});nb({f:600,q:2,dur:.03,v:.05,when:.012})}},260);
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('button'))sfx('ui')},true);
