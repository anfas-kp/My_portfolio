'use strict';
const one=(q,n=document)=>n.querySelector(q),all=(q,n=document)=>Array.from(n.querySelectorAll(q));
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const Companion=(()=>{
  const memory={};
  function read(k,fallback){try{return JSON.parse(localStorage.getItem('ak.'+k))??fallback}catch{return memory[k]??fallback}}
  function write(k,v){memory[k]=v;try{localStorage.setItem('ak.'+k,JSON.stringify(v))}catch{}}
  const ids=new Set([].concat(read('projects',[])).filter(k=>Object.hasOwn(cases,k)));
  let won=read('arctic',false)||ids.size===Object.keys(cases).length;
  function update(){
    all('.meter i').forEach((el,i)=>el.classList.toggle('active',won||i<ids.size));

    one('#visits').textContent=won?'Arctic Echo unlocked':ids.size+' / 6 apps explored';
  }
  function unlock(){
    if(won)return false;
    won=true;write('arctic',true);update();return true
  }
  function visit(id){
    ids.add(id);write('projects',[...ids]);
    if(ids.size===Object.keys(cases).length)unlock();
    update()
  }
  update();
  return {read,write,visit,unlock,get won(){return won},get ice(){return won}};
})();
const viewport=one('.viewport'),home=one('#home'),wall=one('.landscape'),glass=one('.tube'),camera=one('.camera'),panel=one('#panel'),popup=one('#window');
const dock=one('.dock'),desk=one('.desktop'),topBar=one('header'),nav=one('#nav'),menu=one('#menu-trigger'),enter=one('.enter-wrap');
const min=Math.min,max=Math.max,clamp=v=>max(0,min(1,v)),smooth=v=>(v=clamp(v),v*v*(3-2*v));
const step=(a,b,v)=>smooth((v-a)/(b-a));
const root=document.documentElement;
const style=(el,k,v)=>el.style.setProperty('--'+k,v);
let H=0,W=0,distance=0,endZoom=0,lift=0,progress=0,queued=false,trip=0;
const introPortrait=matchMedia('(max-aspect-ratio:9/10)');
function measure(){
  H=viewport.clientHeight;W=viewport.clientWidth;
  distance=home.offsetHeight-H;
  const tall=introPortrait.matches;
  const w=tall?max(W,H*.626):min(2.31*H,max(W*1.014,H*1672/941));
  const h=w*(tall?1586/992:941/1672);
  lift=h*(tall ? .014 : .085);
  endZoom=1.12*max(W/(w*(tall ? .398 : .2035)),H/(h*(tall ? .186 : .2695)));
  style(camera,'w',w+'px');render()
}
function render(){
  queued=false;
  const y=max(0,scrollY), t=progress=clamp(y/max(1,distance));
  const u=reduced.matches?(t<.5?0:1):t;
  const zoom=step(.012,.50,u);
  const light=1-step(.342,.465,u);
  const beyond=(y-distance)/H;
  const showDock=step(.354,.525,u)*(1-step(.025,.28,beyond));
  const landing=step(.608,.92,u);
  const deskFade=step(.622,.884,u);
  const near=1-Math.pow(endZoom,-zoom);
  const dockBase=H<561?43:min(91,max(63,H*.09));
  const ledge=H*.5*(1-landing)+dockBase*landing;
  const dark=y>distance+H-105;
  style(camera,'depth',(near*H).toFixed(2)+'px');
  style(camera,'lift',(lift*(1+zoom*(1-near))).toFixed(2)+'px');
  style(root,'light',light);
  style(viewport,'screen',1-step(.22,.39,u));
  style(viewport,'hint',1-step(.005,.118,u));
  style(root,'desktop',deskFade);
  style(root,'dock',showDock);
  style(root,'dock-y',ledge+'px');
  style(viewport,'launch',showDock*(1-step(.586,.678,u)));
  enter.inert=u>.1;camera.inert=u>.36;camera.hidden=light===0;
  dock.inert=showDock<.4;desk.inert=deskFade<.6||beyond>.88;
  dock.classList.toggle('lit',deskFade<.55);
  topBar.classList.toggle('paper',light<.42&&deskFade<.44);
  topBar.classList.toggle('dark',dark);
}
function onScroll(){if(!queued){queued=true;requestAnimationFrame(render)}}
function abortTrip(){if(trip)cancelAnimationFrame(trip);trip=0}
function moveTo(dest,duration,evenPace=false){
  abortTrip();
  const start=scrollY,delta=dest-start;
  if(reduced.matches||Math.abs(delta)<6){window.scrollTo(0,dest);return}
  let epoch;
  function go(time){
    epoch??=time;
    const p=clamp((time-epoch)/duration);
    const f=evenPace||dest===distance?p*p*(3-2*p)*.35+.65*p:1-Math.pow(1-p,3);
    window.scrollTo(0,start+delta*f);
    if(p<1)trip=requestAnimationFrame(go);else trip=0
  }
  trip=requestAnimationFrame(go)
}
function navigate(id){
  if(popup.open)popup.close();
  if(id==='#vekto'){journey.navigate(id);return}
  if(id==='#about'||id==='#experience'||id==='#contact'||
     (document.body.classList.contains('on-trail')&&['#desktop','#projects','#home'].includes(id))){
    journey.navigate(id);return
  }
  const target=id==='#desktop'?distance:id==='#home'?0:one(id).offsetTop;
  moveTo(target,id==='#desktop'&&progress<.35?2100:id==='#home'?1450:920)
}
function goIn(){navigate('#desktop');chime()}
glass.addEventListener('click',goIn);
one('.enter').addEventListener('click',goIn);
function setNav(open){
  nav.hidden=!open;menu.setAttribute('aria-expanded',String(open));
}
menu.onclick=()=>setNav(nav.hidden);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!nav.hidden){setNav(false);menu.focus();return}
  if(e.key==='Tab'&&trip)abortTrip();
  if(e.key==='Enter'&&e.target===document.body&&progress<.4)goIn();
  if(['ArrowDown','ArrowUp','Home','End','PageUp','PageDown',' '].includes(e.key))abortTrip()
});
for(const type of ['wheel','touchstart','pointerdown'])window.addEventListener(type,abortTrip,{passive:true});
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',measure);
window.addEventListener('pageshow',measure);
reduced.addEventListener('change',measure);
new ResizeObserver(measure).observe(viewport);
measure();
// Each bird has independent wing and travel timing.
for(let i=0;i<5;i++){
  let b=document.createElement('span');
  b.innerHTML='<i></i><i></i>';
  b.style.top=(24+Math.sin(i*1.5)*2+i*.48)+'%';
  b.style.animationDelay=-(10+1.28*i)+'s';
  for(let wing of b.children)wing.style.animationDelay=-(i*.44)+'s';
  one('.flock').append(b)
}
for(let i=0;i<43;i++){
  const mote=document.createElement('i');
  mote.style.cssText='left:'+Math.random()*100+'%;top:'+(61+Math.random()*39)+'%;animation-duration:'+(6+Math.random()*6)+'s;animation-delay:-'+Math.random()*10+'s';
  one('.motes').append(mote)
}
// Apply the dock icons' staggered arrival once the camera reaches the white screen.
let popped=false;
window.addEventListener('scroll',()=>{
  if(progress<.33)popped=false;
  if(!popped&&progress>.36&&progress<.72&&!reduced.matches){
    popped=true;
    all('.app').forEach((el,i)=>el.animate([{transform:'translateY(15px) scale(.65)'},{transform:'translateY(-5px) scale(1.05)',offset:.68},{transform:'none'}],{duration:390,delay:42*i,easing:'ease-out'}))
  }
},{passive:true});
const prompts=['What have you built with speech AI?','What’s your tech stack?','Where have you worked?','Tell me about ZLAQA AI.'];
let sample=0;
setInterval(()=>{
  const field=one('#query');
  if(desk.inert||document.hidden||reduced.matches||field.value||document.activeElement===field||popup.open)return;
  field.placeholder=prompts[sample++%prompts.length];
  field.animate([{opacity:.25},{opacity:1}],{duration:470})
},4400);
// A quiet, synthetic breeze and sustained chords, created only after explicit interaction.
let music=null,master=null;
function chime(){
  if(!music||music.state!=='running')return;
  const t=music.currentTime;
  [523.25,659.25,783.99,987.77].forEach((pitch,i)=>{
    const note=music.createOscillator(),amp=music.createGain(),start=t+i*.09;
    note.frequency.value=pitch;note.connect(amp);amp.connect(master);
    amp.gain.setValueAtTime(.001,start);amp.gain.linearRampToValueAtTime(.065,start+.027);
    amp.gain.exponentialRampToValueAtTime(.0001,start+1.9);
    note.start(start);note.stop(start+2)
  })
}
one('#ambience').onclick=async function(){
  try{
    if(!music){
      music=new (window.AudioContext||window.webkitAudioContext)();master=music.createGain();master.gain.value=.48;master.connect(music.destination);
      [130.81,196,246.94,293.66,392,523.25].forEach((freq,i)=>{
        const osc=music.createOscillator(),vol=music.createGain(),lfo=music.createOscillator(),mod=music.createGain();
        osc.frequency.value=freq;vol.gain.value=.021/(1+i*.17);
        mod.gain.value=vol.gain.value*.93;lfo.frequency.value=.047+i*.009;
        lfo.connect(mod);mod.connect(vol.gain);osc.connect(vol);vol.connect(master);osc.start();lfo.start()
      });
      const air=music.createBuffer(1,4*music.sampleRate,music.sampleRate),data=air.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      const wind=music.createBufferSource(),low=music.createBiquadFilter(),gain=music.createGain();
      low.type='lowpass';low.frequency.value=470;gain.gain.value=.046;
      wind.buffer=air;wind.loop=true;wind.connect(low);low.connect(gain);gain.connect(master);wind.start()
    }
    const on=this.getAttribute('aria-pressed')!=='true';
    if(on){await music.resume();chime()}else await music.suspend();
    this.setAttribute('aria-pressed',String(on));one('#sound-label').textContent=on?'Sound on':'Sound off'
  }catch{one('#sound-label').textContent='Audio unavailable';this.disabled=true}
};


const kinds=Object.keys(cases);
// A local, deterministic profile index. Questions never leave the browser.
const topics=[
  [/scream|microphone|audio class|sound class|cnn|librosa|tensorflow/i,'My scream detector classifies audio from files or a live microphone. I used Librosa for features, TensorFlow for the neural network and Flask for the interface.',['audio']],
  [/vekto|hobb|instagram|design|poster|editing/i,'I make football posters and matchday edits for @vekto.art. I also use AI to test motion ideas and cut video sequences.',['vekto','about']],
  [/katha|reel|narrat|malayalam/i,'KathaVoice turns a Malayalam script with acting cues into a single voice-over that you can play and download.',['katha']],
  [/tournament|ea fc|football|arena/i,'I built eFootball Arena for teams to register, submit match results and follow verified standings.',['arena']],
  [/travel|touris|journa/i,'I built TravelDeck to connect visitors to India with guides, local experiences and a digital travel pass.',['travel']],
  [/face|facial|fine.?tun|pytorch|vision/i,'My FaceNet project cleans datasets and compares the model before and after fine-tuning.',['face']],
  [/demo|try|silence|pause|sample/i,'Try changing the minimum gap between sounds. The speech demo marks each pause on a six-second waveform and updates the count as you move the slider.',['pause','zlaqa']],
  [/zlaqa|speech|stammer|fluency|voice|language model|generative|gemini|audio|sound/i,'At ZLAQA AI Labs I architected and built ZLAQA AI end-to-end — a multilingual assistive speech intelligence platform supporting people who stammer across English, Malayalam, Hindi, Tamil, and Arabic, with real-time voice agents, AI workflows, and privacy-first controls.',['zlaqa','pause','audio']],
  [/résumé|resume|\bcv\b|download/i,'My résumé covers my engineering roles, AI projects, education and technical skills.',['resume','experience']],
  [/contact|email|hire|reach|mail|connect|freelance|available|availability|collaborat|linkedin|phone|opportunit|salary/i,'You can reach me at anfasanu178@gmail.com or connect with me on LinkedIn. For a project enquiry, please include what you’re building and your timeline.',['contact','resume']],
  [/experience|job|compan|worked|career|role|intern|professional|employment|where.*work|lead|manh|work history/i,'I’m Technical Lead at ZLAQA AI Labs — a Full-Stack & AI Engineer building end-to-end speech AI across 5 languages, real-time voice agents, and scalable Django architectures. My background includes data science at Manha Facility Management and Django development at Cyberia Softwares.',['experience','zlaqa','resume']],
  [/stack|skill|tech|tool|python|django|flask|react|framework|backend|frontend|full.stack|database|code|programming/i,'I use Python for speech analysis and machine learning. For web products I work with Django, Flask, PostgreSQL, Redis and Celery, and build interfaces with React and Next.js.',['about','zlaqa','audio']],
  [/school|degree|university|college|study|studied|physics|education|mca/i,'I studied physics at the University of Calicut, earned a diploma in AI and am pursuing an MCA at Yenepoya University. Sound brought physics and software together for me.',['about','resume']],
  [/arcade|echo|game|play|unlock/i,'Signal Rush is a 25-second game. Steer Echo through three lanes, collect 10 signals and dodge the red crosses to unlock the Arctic finish.',['arcade']],
  [/project|case stud|portfolio|github|built|work|model|machine learning|predict|\bai\b|show me/i,'My six projects cover speech practice, Malayalam voice-overs, football tournaments, travel, sound classification and computer vision.',['projects',...kinds]],
  [/who|yourself|anfas|about|where|based|location|kerala|background|hello|\bhi\b|hey/i,'I’m Anfas KP, a Full-Stack & AI Engineer from Kerala, India. I specialize in end-to-end speech AI, real-time voice agents, and AI agents using Python, Django, Generative AI, and scalable system architecture — currently Technical Lead at ZLAQA AI Labs.',['about','experience','projects']]
];
const responses=[];
const titles={vekto:'Vekto Art',about:'About me',experience:'Experience',contact:'Contact',chat:'Portfolio Q&A',pause:'Speech demo',projects:'All projects',resume:'View résumé',arcade:'Play Signal Rush'};
const answer=q=>topics.find(([test])=>test.test(q))||[null,'I can look up answers from Anfas’s portfolio. Try asking about speech AI, his tech stack, a project or how to get in touch.',['projects','about','contact']];
function addThread(q){
  const [,text,actions]=answer(q);
  responses.push({q,text,actions});
  if(responses.length>15)responses.shift();
}
function shortcut(id){
  const label=cases[id]?.title||titles[id];
  if(id==='resume')return '<a class="pill" target="_blank" rel="noopener" href="Anfas-KP.pdf">'+label+'</a>';
  if(['projects','experience','about','contact','vekto'].includes(id))return '<a class="pill" href="#'+id+'">'+label+'</a>';
  if(id==='arcade')return '<button class="pill" data-game>'+label+'</button>';
  return '<button class="pill" data-open="'+id+'">'+label+'</button>'
}
function conversation(){
  panel.innerHTML='<div class="log" role="log" aria-label="Profile questions"></div>';
  const log=one('.log',panel);
  responses.forEach(({q,text,actions})=>{
    const ask=document.createElement('p');ask.className='question';ask.textContent=q;
    const row=document.createElement('div');row.className='reply';
    row.innerHTML='<svg class="icon" aria-hidden="true"><use href="#face"/></svg><div><p></p><div class="bar">'+actions.map(shortcut).join('')+'</div></div>';
    row.querySelector('p').textContent=text;
    log.append(ask,row)
  });
  const form=one('.desktop .ask').cloneNode(true);
  const input=one('input',form);
  input.id='followup';one('label',form).htmlFor=input.id;input.value='';input.placeholder='Ask another question…';
  one('.ask-row span',form).textContent='Answers from this portfolio';
  panel.append(form);
  requestAnimationFrame(()=>{if(popup.open&&popup.dataset.page==='chat')popup.scrollTop=popup.scrollHeight})
}
function askQuestion(q){
  const message=q.trim();
  if(!message)return;
  addThread(message);
  openPage('chat',true)
}
document.addEventListener('submit',e=>{
  if(!e.target.matches('.ask'))return;
  e.preventDefault();const field=one('input',e.target);
  const value=field.value.trim()||(!popup.open&&prompts.includes(field.placeholder)?field.placeholder:'What projects have you built?');
  field.value='';askQuestion(value)
});
const back=one('#previous');
let path=[],clean=()=>{},origin;
function openPage(id,reset=false){
  abortTrip();clean();clean=()=>{};
  if(cases[id]){if(popup.open)popup.close();workdesk.launch(kinds.indexOf(id)+1);return}
  if(!popup.open){origin=document.activeElement;path=[]}
  if(reset)path=[];
  if(path.at(-1)!==id)path.push(id);
  popup.dataset.page=id;
  back.hidden=path.length<=1;
  one('#window-name').textContent=titles[id];
  if(id==='chat'){
    conversation()
  }else{
    panel.replaceChildren(one('#'+id).content.cloneNode(true))
  }
  if(!popup.open)popup.showModal();
  popup.scrollTop=0;
  if(id==='pause')clean=voiceLab();
if(!reduced.matches)panel.animate([{transform:'translateY(10px)',opacity:.24},{transform:'none',opacity:1}],{duration:270});
  if(id==='chat'&&matchMedia('(pointer:fine)').matches)one('#followup').focus({preventScroll:true});
  else one('.close').focus({preventScroll:true})
}
back.onclick=()=>{path.pop();openPage(path.at(-1))};
one('.close').onclick=()=>popup.close();
popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
popup.addEventListener('close',()=>{
  clean();clean=()=>{};panel.replaceChildren();path=[];
  if(!one('#rush').open&&origin?.isConnected&&!origin.closest('[inert],[hidden]'))origin.focus({preventScroll:true})
});
document.addEventListener('click',e=>{
  const el=e.target.closest('button,a');
  if(!menu.contains(e.target))setNav(false);
  if(!el)return;
  if(el.closest('#nav'))menu.focus({preventScroll:true});
  if(el.matches('[data-next]')){path.pop();openPage(el.dataset.next)}
  else if(el.matches('[data-open]'))openPage(el.dataset.open);
  else if(el.matches('[data-question]'))askQuestion(el.dataset.question);
  else if(el.matches('[data-game]')){
    if(popup.open)popup.close();
    one('.play-rush').dispatchEvent(new Event('launchgame'))
  }else if(el.matches('a[href^="#"]')){
    e.preventDefault();navigate(el.getAttribute('href'))
  }
});

