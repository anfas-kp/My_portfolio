'use strict';
// The glass, wallpaper and dock share one perspective plane. All coordinates
// are in the original artwork's pixels so that they stay registered as we move.
function createStudio(stage,visit){
 const studio=one('.studio',stage),room=one('.workroom',stage);
 const mac=one('.mac-display',room),portrait=one('.cap-shot',room);
 const career=one('.career-wall',mac),ig=one('.insta-window',mac);
 const roleBody=one('.role-body',career),chapters=one('.chapters',stage);
 const roles=all('.chapters article',stage),label=one('.menubar span',mac);
 const sign=one('.mac-sign',studio),windowPane=one('.rain-glass',room);
 const timepiece=one('time',room),zones=all('[data-stop]',mac);
 const clock=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit',hour12:true});
 let lastMinute=-1,section=-1,manual=false,mouseX=0,mouseY=0,panX=0,panY=0;
 function project(a,b,c,d){
  const dx=b[0]-c[0],dy=b[1]-c[1],ex=d[0]-c[0],ey=d[1]-c[1];
  const k=a[0]-b[0]+c[0]-d[0],l=a[1]-b[1]+c[1]-d[1];
  const den=dx*ey-ex*dy,g=(k*ey-l*ex)/den,h=(dx*l-k*dy)/den;
  const matrix=[
    ((1+g)*b[0]-a[0])/800,((1+g)*b[1]-a[1])/800,0,g/800,
    ((1+h)*d[0]-a[0])/635,((1+h)*d[1]-a[1])/635,0,h/635,
    0,0,1,0,a[0],a[1],0,1
  ];
  mac.style.transform='matrix3d('+matrix.join(',')+')';
 }
 project([844,333],[1175,320],[1153,601],[819,584]);
 for(let j=0;j<74;j++){
  const rain=document.createElement('i');
  const lane=j%3,rx=(j*57.337)%1;
  rain.style.left=([198,466,1234][lane]+rx*[180,356,423][lane])+'px';
  rain.style.animationDuration=(1+(j%13)*.14)+'s';
  rain.style.animationDelay=(-.97*j)+'s';
  rain.style.height=(10+((j*8.34)%19))+'px';
  windowPane.append(rain)
 }
 function setFrames(on){
  portrait.setAttribute('aria-pressed',String(on));
  one('.shade-tip',portrait).textContent=on?'Remove sunglasses':'Try sunglasses'
 }
 portrait.onclick=()=>{
  manual=true;
  setFrames(portrait.getAttribute('aria-pressed')!=='true')
 };
 for(const button of zones)button.onclick=()=>visit(+button.dataset.stop);
 stage.addEventListener('pointermove',event=>{
  if(studio.hidden||reduced.matches||event.pointerType!=='mouse')return;
  mouseX=2*event.clientX/innerWidth-1;
  mouseY=2*event.clientY/innerHeight-1
 });
 stage.addEventListener('pointerleave',()=>{mouseX=mouseY=0});
 function change(index){
  if(section===index)return;
  if(index===3||section<3)manual=false;
  section=index;
  stage.classList.toggle('in-experience',index<3);
  stage.classList.toggle('mac-opening',index===3);
  studio.classList.toggle('signed',index===3);
  career.hidden=index>=3;
  chapters.setAttribute('aria-hidden',String(index<3));
  portrait.hidden=index<3||index>4;
  one('.cv-file',mac).hidden=portrait.hidden;
  one('.mac-display>.mac-dock').hidden=index<3||index===5;
  ig.hidden=index!==5;
  label.textContent=index<3?'Experience':index===5?'Vekto Art':'Studio';
  stage.classList.toggle('creative',index>=5);
  if(index<3){
   one('.role-chrome strong',career).textContent=roles[index].dataset.label;
   one('.role-chrome span',career).textContent='0'+(index+1)+' / 03';
   roleBody.innerHTML=roles[index].innerHTML;
   roleBody.classList.toggle('long-role',index===0);
   roleBody.classList.toggle('long-title',index===1);
   style(career,'tint',['#39a6ff','#ff975e','#ec75ad'][index]);
  }
  if(!manual)setFrames(index===3);
  for(const b of zones){
    if(index===+b.dataset.stop)b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current')
  }
 }
 function draw(p,w,h,t,phase,stacked,cut,header){
  studio.hidden=false;
  const expZoom=1-step(2,3,p);
  const aboutZoom=step(3,4,p);
  const near=expZoom+aboutZoom;
  const gallery=step(4.01,5,p);
  const minute=Math.floor(Date.now()/60000);
  if(minute!==lastMinute){timepiece.textContent=clock.format(Date.now());lastMinute=minute}
  const mix=(a,b,u)=>a+(b-a)*u;
  style(studio,'reading',aboutZoom);
  style(studio,'exp',expZoom);
  sign.style.opacity=step(2.57,2.97,p)-step(3.03,3.42,p);
  sign.style.translate=(-near*16)+'% 0';
  const still=reduced.matches;
  panX=still?0:mix(panX,mouseX,.11);
  panY=still?0:mix(panY,mouseY,.11);
  // Establish the whole desk, then travel in toward the monitor. Experience
  // centers the monitor so each role reads inside the screen; About me keeps
  // the side-by-side layout on desktop and stacked layout on portrait screens.
  const portraitView=stacked;
  const base=portraitView?min(max(h/905,w/1650),w/550):max(w/1650,h/926);
  let x=portraitView?min(w*.59,w*.49+52*base):.607*w;
  let y=portraitView?.550*h:.484*h;
  const expX=.485*w;
  const expY=portraitView?.465*h:max(header+16+(h-header-96)*.45,.455*h);
  const expFit=portraitView?min(w*.86/337,h*.52/278):min(w*(h<=560?.55:.60)/337,(h-header-96)*(h<=480?.80:.76)/278);
  const aboutX=stacked?.50*w:(h<=560?.798:.748)*w;
  const aboutY=stacked?(header+cut)/2:(h<=480?.414:.46)*h;
  const aboutFit=stacked?min(w*.73/337,max(1,cut-header-18)/278):min(w*(h<=560?.322:.382)/337,h*(h<=480?.455:.607)/278);
  const aboutDetail=stacked?aboutFit*(1-.024*gallery):aboutFit*(1+.09*gallery);
  const closeX=mix(aboutX,expX,expZoom);
  const closeY=mix(aboutY,expY,expZoom);
  const detail=mix(aboutDetail,expFit,expZoom);
  const dolly=mix(base,detail,near);
  x=mix(x,closeX-w*.008*gallery*(1-expZoom),near);
  y=mix(y,closeY,near);
  const wide=1672*dolly,tall=941*dolly;
  const frameX=min(0,max(w-wide,x-997*dolly));
  const frameY=min(0,max(h-tall,y-461*dolly));
  const left=mix(frameX,x-997*dolly,near);
  const top=portraitView?y-461*dolly:mix(frameY,y-461*dolly,near);
  room.style.transform='translate3d('+(left-6*panX)+'px,'+(top-4*panY)+'px,0) scale('+dolly+')';
  if(stacked)style(studio,'copy-top',cut+'px');
  if(section===5)ig.style.transform='translateY('+(-phase*8)+'%)';
 }
 return {change,draw}
}
