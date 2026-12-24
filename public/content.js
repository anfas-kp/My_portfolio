'use strict';
const cases={
 zlaqa:{
  title:'ZLAQA AI',heading:'ZLAQA <em>AI</em>',type:'Technical Lead · ZLAQA AI Labs',short:'ZLAQA',colour:'#66caff',deep:'#1241c6',
  text:'I lead the team building tools for people who stammer and their clinicians. Our software turns a practice recording into a timeline of pauses and repetitions they can review together.',
  tools:['Python','Django','Gemini','PostgreSQL'],image:'/art/project-zlaqa.jpg',pos:'center top',fitTop:true,lightShot:true,url:'https://zlaqa.com',urlLabel:'Visit zlaqa.com'
 },
 katha:{
  title:'KathaVoice',heading:'Katha<em>Voice</em>',type:'Reel Audio · Malayalam narration',short:'KathaVoice',colour:'#ff9bd8',deep:'#8b2389',
  text:'I built a voice studio for Malayalam reels. A creator can write acting directions in brackets, listen to one continuous take in the same voice and export it as a WAV file.',
  tools:['Gemini TTS','Node.js','Express'],repo:'Reel-Audio',image:'/art/project-katha.jpg'
 },
 arena:{
  title:'eFootball Arena',heading:'eFootball <em>Arena</em>',type:'Tournament management',short:'Arena',colour:'#c7fa59',deep:'#19814c',
  text:'I built a tournament manager for eFootball and EA FC. Captains register their squads and submit screenshots of results. Organisers can check each score before it changes the league table.',
  tools:['Django','Python','HTML','CSS'],repo:'efootball-arena',image:'/art/project-arena.jpg'
 },
 travel:{
  title:'TravelDeck',heading:'Travel<em>Deck</em>',type:'Travel platform · India',short:'TravelDeck',colour:'#ffbe68',deep:'#d94521',
  text:'TravelDeck brings a visitor’s trip to India into one place. I built dashboards where travellers can choose routes, find guides, message them and keep a photo journal. A QR pass supports identity checks.',
  tools:['Django','Python','QR codes'],repo:'TravelDeck',image:'/art/project-travel.jpg'
 },
 audio:{
  title:'Human Scream Detection',heading:'Human Scream <em>Detection</em>',type:'Audio classification',short:'Scream detection',colour:'#57efdd',deep:'#07697d',
  text:'I trained a neural network to distinguish screams from other sounds. A Flask app takes uploaded clips, and a separate script follows live microphone input. Waveform plots let me inspect what the model heard.',
  tools:['TensorFlow','Librosa','Flask','Python'],repo:'Human-Scream-Detection',image:'/art/project-audio.jpg'
 },
 face:{
  title:'Facial Recognition Fine-Tuning',heading:'Facial Recognition <em>Fine-Tuning</em>',type:'Computer vision',short:'FaceNet',colour:'#c1adff',deep:'#5637ce',
  text:'I built a pipeline to fine-tune FaceNet on low-quality images. It removes broken files, separates training and evaluation photos, then compares the original and fine-tuned models on the same test set.',
  tools:['PyTorch','FaceNet','Python'],repo:'Facial-Recognition-Fine-Tuning-Pipeline',image:'/art/project-face.jpg'
 }
};
// A six-second voiced signal, synthesised at 24 kHz. Harmonic envelopes approximate vowels.
function vowelSample(rate){
 const output=new Float32Array(6*rate);
 const vowels=[[720,1220,2600],[300,2100,2880],[470,920,2550],[560,1800,2450]];
 const syllables=[[.08,.72,137,0],[.96,1.5,155,1],[2.06,2.72,146,2],[3.62,4.12,161,3],[5.4,5.96,135,0]];
 for(const [a,b,pitch,v] of syllables){
   const energy=Array.from({length:27},(_,i)=>{
    const freq=(i+1)*pitch;
    return 0.8/(i+1)+vowels[v].reduce((amp,formant,j)=>amp+1.2*Math.exp(-(((freq-formant)/(95+j*70))**2))/(j+1),0);
   });
   let phase=0;
   for(let i=Math.round(a*rate);i<Math.round(b*rate);i++){
    const t=i/rate-a,k=t/(b-a);
    phase+=2*Math.PI*pitch*(1-.08*k+.048*Math.sin(k*Math.PI)+.005*Math.sin(32*t))/rate;
    let y=0;
    for(let h=0;h<energy.length;h++)y+=energy[h]*Math.sin((h+1)*phase+.2*h*h);
    output[i]=y*Math.pow(Math.max(Math.sin(Math.PI*k),0),.62)*(.89+.11*Math.cos(k*11))*.09;
   }
 }
 return output;
}
function voiceLab(){
 const rate=24000, sample=vowelSample(rate),windowSize=rate/100;
 const energy=[],silences=[];
 let start=-1;
 for(let k=0;k<sample.length/windowSize;k++){
  let sum=0;
  for(let j=k*windowSize;j<(k+1)*windowSize;j++)sum+=sample[j]*sample[j];
  let rms=Math.sqrt(sum/windowSize);energy.push(rms);
  if(rms<.003){if(start<0)start=k;}
  else if(start>=0){if(start>0)silences.push([start,k]);start=-1}
 }
 const canvas=one('#trace'),ctx=canvas.getContext('2d'),slider=one('#threshold'),play=one('#play');
 let audio,source,started=0,frame,final=false,highlighted=[];
 function draw(){
  const w=canvas.width,h=canvas.height;ctx.fillStyle='#090909';ctx.fillRect(0,0,w,h);
  const scale=w/energy.length;
  const pos=source?Math.min(1,Math.max(0,(audio.currentTime-started)/6)):0;
  for (const [a,b] of highlighted){
   ctx.fillStyle='#401b10';ctx.fillRect(a*scale,0,(b-a)*scale,h);
   ctx.fillStyle='#ff5b23';ctx.fillRect(a*scale,h-6,(b-a)*scale,6);
   ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.font=Math.min(24,Math.max(18,w*.027))+'px Mono, monospace';
   if((b-a)*scale>90)ctx.fillText(((b-a)*.01).toFixed(2)+'s',(a+b)*.5*scale,h*.25);
  }
  ctx.fillStyle='#4e4e4e';ctx.fillRect(0,h*.5-1,w,2);
  for (let i=0;i<energy.length;i+=2){
   let amplitude=Math.min(h*.42,energy[i]*h*2.4);
   ctx.fillStyle=i*scale<pos*w?'#ff6330':'#ebeae7';
   ctx.fillRect(i*scale,h*.5-amplitude,Math.max(1,scale*1.32),amplitude*2);
  }
  if(source){ctx.fillStyle='#ff6726';ctx.fillRect(w*pos,0,3,h)}
 }
 function update(){
  const threshold=Number(slider.value);
  one('#threshold-label').textContent=(threshold/1000).toFixed(2)+' s';
  slider.setAttribute('aria-valuetext',threshold+' milliseconds');
  highlighted=silences.filter(([a,b])=>(b-a)*10>=threshold);
  const n=highlighted.length;
  one('#count').textContent=n+' pause'+(n===1?'':'s');
  canvas.setAttribute('aria-label','Five synthetic vowel sounds. '+n+' highlighted gaps. '+highlighted.map(([a,b])=>(b-a)*10+' milliseconds').join(', '));
  draw();
 }
 function fit(){canvas.width=canvas.clientWidth*2;canvas.height=canvas.clientHeight*2;draw()}
 const observer=new ResizeObserver(fit);observer.observe(canvas);fit();update();
 function stop(){
  cancelAnimationFrame(frame);
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
  play.textContent='Play sample';draw();
 }
 function loop(){draw();if(source)frame=requestAnimationFrame(loop)}
 play.onclick=async()=>{
  if(source){stop();return}
  try{
   audio=audio||new (window.AudioContext||window.webkitAudioContext)();
   play.disabled=true;
   await audio.resume();if(final)return;
   const buf=audio.createBuffer(1,sample.length,rate);buf.copyToChannel(sample,0);
   source=audio.createBufferSource();source.buffer=buf;source.connect(audio.destination);
   started=audio.currentTime;source.onended=stop;source.start(started);
   play.textContent='Stop sample';loop();
  }catch{one('#sample-note').textContent='Playback is unavailable in this browser. You can still explore the sample using the slider.'}
  finally{play.disabled=false}
 };
 slider.oninput=update;
 one('#reset').onclick=()=>{stop();slider.value='500';update()};
 return ()=>{final=true;stop();observer.disconnect();if(audio)audio.close().catch(()=>{})};
}
