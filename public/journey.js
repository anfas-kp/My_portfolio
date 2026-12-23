'use strict';
const journey=(()=>{
 const track=one('.journey'),stage=one('.journey-view'),text=one('.chapters');
 const pages=all('article',stage),rails=all('.stops',stage);
 const exhibit=one('.exhibit'),obj=one('.object'),ctx=obj.getContext('2d');
 const travel=one('.travel'),skip=one('.next-area',stage),n=pages.length;
 const {sin,cos,PI,abs,round,pow}=Math;
 const pins=[],staticMode=matchMedia('(max-height:340px), (max-height:560px) and (max-width:590px)');
 let top=0,height=0,width=0,gap=0,modelW=405,unit=0;
 let target=0,raw=0,view=0,active=-1,visible=false,raf=0,drawn=0,edge=0,flat=false;
 let pointer=0,turn=0,tilt=0,grab,first=true;
 let timer,settling=false,finish=0,mailStart=0;
 const studio=createStudio(stage,visit);
 let stacked=false,copyTop=0,head=0;
 function stopY(i){return top+height*.18+i*gap}
 function visit(i){
  if(i===n){navigateTo('#contact');return}
  if(flat){moveTo(top+pages[i].offsetTop-72,600);return}
  if(i===active&&abs(raw-i)<.1&&scrollY>=top&&!postcard.covered)return;
  moveTo(stopY(i),Math.min(1250,590+abs(view-i)*190))
 }
 pages.forEach((page,i)=>{
  const b=document.createElement('button');
  b.type='button';b.setAttribute('aria-label',i<5?one('h2',page).textContent:page.dataset.label);
  const s=document.createElement('span');s.textContent=page.dataset.label;b.append(s);
  b.onclick=()=>visit(i);
  rails[Number(i>=5)].append(b);pins.push(b)
 });
 travel.onclick=()=>visit(active+1);
 travel.setAttribute('aria-label','Continue to the next stop');
 function activate(i){
  if(active===i)return;
  active=i;
  turn=pointer=tilt=0;
  const about=i>=5;
  stage.classList.toggle('lakeside',about);
  studio.change(i);
  rails[0].hidden=about;rails[1].hidden=!about;
  pages.forEach((p,j)=>{
   p.classList.toggle('current',i===j);
   if(i===j)pins[j].setAttribute('aria-current','step');
   else pins[j].removeAttribute('aria-current');
   pins[j].classList.toggle('past',i>j)
  });
  skip.setAttribute('href',about?'#contact':'#about');
  skip.textContent=about?'Contact':'About me';
  obj.setAttribute('aria-label',pages[i].dataset.model);
  layout()
 }
 function layout(){
  if(flat||!height)return;
  const h=text.offsetHeight;
  const space=one('.trail-controls').offsetTop-12;
  const header=topBar.offsetHeight;
  const portrait=getComputedStyle(text).transform==='none';
  stacked=portrait;head=header;
  if(portrait){
   const cut=min(height*.453,space-h);
   copyTop=Math.max(header+3,cut);
   text.style.top=copyTop+'px';
  }else{
   text.style.top=max(header+6+h/2,min(height*.468,space-h/2))+'px'
  }
  exhibit.style.width=modelW+'px';exhibit.style.top='49%';
  const side=clamp(modelW/100);
  unit=max(112,min(740,round(modelW*min(2,devicePixelRatio*1.1)/8)*8));
  if(obj.width!==unit)obj.width=obj.height=unit;
  exhibit.style.opacity=side
 }
 function measureScene(){
  width=stage.clientWidth;
  top=track.offsetTop;
  track.classList.remove('linear');
  flat=staticMode.matches;
  if(!flat){
   height=stage.clientHeight;
   const room=one('.trail-controls').offsetTop-topBar.offsetHeight-24;
   // Text resizing or a short landscape screen should never crop a chapter.
   for(const p of pages){
    const keep=p.classList.contains('current');
    p.classList.add('current');
    const bar=one('.journey-actions');
    const tall=p.offsetHeight+(getComputedStyle(bar).position==='absolute'?0:bar.offsetHeight+parseFloat(getComputedStyle(bar).marginTop));
    if(!keep)p.classList.remove('current');
    if(tall>room){flat=true;break}
   }
  }
  track.classList.toggle('linear',flat);
  postcard.measure(flat);
  if(flat){
   for(const [id,i] of [['#about',5],['#vekto',7],['#edits',8]])one(id).style.top=pages[i].offsetTop+'px';
   top=track.offsetTop;scan(true);return
  }
  for(const id of ['#about','#vekto','#edits'])one(id).style.top='';
  gap=(one('#about').offsetTop-.18*height)/5;
  mailStart=height*.45+(n-1)*gap;
  finish=track.offsetHeight-height;
  first=true;layout();scan(true)
 }
 function draw(time){
  if(postcard.covered)return;
  const still=reduced.matches;
  const p=still?round(view):view,i=round(p),delta=p-i,u=clamp(p/(n-1));
  activate(i);
  const into=still?0:max(0,edge);
  const phase=still?0:Math.sign(delta)*step(.12,.56,abs(delta));
  const over=clamp((p-(i<5?0:5))/(i<5?4:n-6));
  style(rails[Number(i>=5)],'fill',over);
  // Readable pauses alternate with fast perspective passes, in both directions.
  const vis=1-step(.315,.519,abs(delta));
  pages[i].style.opacity=.14+.86*vis;
  pages[i].style.transform='perspective(950px) translate3d(0,'+(-phase*36+into*23)+'px,'+(phase*122)+'px) rotateX('+(-6*phase)+'deg)';
  const t=still ? .1 : time*.001;
  studio.draw(p,width,height,t,phase,stacked,copyTop,head);
  if(i>=5){drawn=time;shown=i;first=false;return}
  const forward=phase>0?phase*1.38:phase*.49;
  const drag=still?0:turn+pointer;
  const yaw=drag+phase*1.48+delta*.63-into*.54+(still?0:.20*sin(time*.001));
  const floating=still?0:cos(1.36*t+i)*modelW*.014;
  obj.style.transform='translate3d('+(phase*modelW*.37)+'px,'+(floating+into*40-phase*modelW*.075)+'px,0) scale('+((1+forward)*(1-.29*into))+')';
  obj.style.opacity=1-step(.34,.523,abs(delta));
  if(modelW>1&&(first||time-drawn>30||abs(phase)>.04||shown!==i||still)){
   const art=Exhibits.model(i,unit,t,yaw,still?0:tilt);
   ctx.clearRect(0,0,unit,unit);ctx.drawImage(art,0,0);
   drawn=time;shown=i
  }
  first=false
 }
 let last=0,shown=-1;
 function tick(time){
  raf=0;
  if(!visible||flat||document.hidden||postcard.covered)return;
  const dt=min(64,max(1,time-last));last=time;
  if(grab==null){pointer*=pow(.96,dt/16);tilt*=pow(.96,dt/16)}
  view+= (target-view)*(reduced.matches||first?1:1-Math.exp(-dt/(settling?86:48)));
  if(abs(target-view)<.001)view=target;
  if(!document.querySelector('dialog[open]')&&(reduced.matches||time-drawn>28||view!==target||first||active!==round(view)))draw(time);
  if(!reduced.matches||view!==target)raf=requestAnimationFrame(tick)
 }

 function wake(){if(!raf&&visible&&!flat&&!document.hidden&&!postcard.covered)raf=requestAnimationFrame(tick)}
 function scan(force=false){
  if(flat){document.body.classList.remove('on-trail');return}
  const position=scrollY-top;
  const inside=position>-height&&position<track.offsetHeight;
  document.body.classList.toggle('on-trail',position>-70&&position<track.offsetHeight-100);
  const covered=postcard.covered;
  postcard.advance((position-mailStart)/max(1,finish-mailStart));
  const started=inside&&(!visible||covered!==postcard.covered);
  visible=inside;
  if(!inside)return;
  raw=clamp((position-height*.18)/(gap*(n-1)))*(n-1);
  edge=clamp(-position/height);
  if(force===true||started||reduced.matches){
   first=true;view=target=raw;draw(performance.now())
  }
  settling=false;
  target=raw;
  clearTimeout(timer);
  // Finish the camera move without changing the visitor's native scroll position.
  timer=setTimeout(()=>{if(!visible||flat)return;settling=true;target=round(raw);if(!trip)postcard.settle();wake()},160);
  wake()
 }
 function navigateTo(id){
  abortTrip();
  const ending=id==='#contact',chapter=id==='#vekto'?7:id==='#edits'?8:5;
  const dest=ending?(flat?top+postcard.element.offsetTop:top+finish):id==='#desktop'?distance:(id==='#about'||chapter>5)?(flat?track.offsetTop+pages[chapter].offsetTop-72:stopY(chapter)):
   id==='#experience'?(flat?track.offsetTop-62:stopY(0)):one(id).offsetTop;
  const change=()=>{
   const revealMail=ending&&!reduced.matches&&!flat;
   const cut=revealMail?top+mailStart+(finish-mailStart)*.43:dest;
   window.scrollTo(0,cut);render();scan(true);
   if(ending)one('#contact-title').focus({preventScroll:true});
   if(revealMail)moveTo(dest,1700,true);
   if((id==='#about'||id==='#experience')&&!flat)text.focus({preventScroll:true})
  };
  if(reduced.matches||flat){change();return}
  if(abs(scrollY-dest)<height*1.7){
   moveTo(dest,ending?1550:830,ending);return
  }
  if(document.startViewTransition){
   document.startViewTransition(change)
  }else{
   change();
   const surface=ending||id==='#experience'||id==='#about'?stage:one(id==='#desktop'?'#home':id);
   surface.animate([{opacity:.15,filter:'blur(10px)'},{opacity:1,filter:'blur(0px)'}],{duration:480})
  }
 }
 obj.addEventListener('pointerdown',e=>{
  if(reduced.matches||!e.isPrimary)return;
  obj.setPointerCapture(e.pointerId);grab={x:e.clientX,y:e.clientY,r:turn};pointer=0
 });
 obj.addEventListener('pointermove',e=>{
  if(reduced.matches)return;
  if(grab){
   turn=grab.r+(e.clientX-grab.x)*6/max(1,exhibit.getBoundingClientRect().width);
   tilt=clamp(.5+(e.clientY-grab.y)/modelW)-.5
  }else if(e.pointerType==='mouse'){
   const r=exhibit.getBoundingClientRect();
   pointer=(e.clientX-r.left-r.width*.5)/r.width*.76;
   tilt=(e.clientY-r.top-r.height*.5)/r.height*.38
  }
 });
 obj.addEventListener('lostpointercapture',()=>{grab=null;turn%=2*PI});
 window.addEventListener('scroll',()=>{if(grab==null)turn=0;scan()},{passive:true});
 window.addEventListener('resize',measureScene);
 window.addEventListener('pageshow',measureScene);
 reduced.addEventListener('change',measureScene);
 document.addEventListener('visibilitychange',wake);
 document.fonts.ready.then(measureScene);
 new ResizeObserver(measureScene).observe(one('#projects'));
 measureScene();
 return {navigate:navigateTo,visit}
})();
