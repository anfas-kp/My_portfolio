'use strict';
// One scroll track, one screen plane. The photo and all its controls scale together.
const workdesk=(()=>{
 const track=one('#projects'),stage=one('.appview'),deskArt=one('.late-desk'),launchpad=one('.launchpad');
 const os=one('.project-os'),fan=one('.project-fan'),projectDock=one('.project-dock'),copy=one('.work-copy');
 const hint=one('.fan-name'),pager=one('.work-pager'),next=one('.go-project'),preview=one('.preview-app');
 const unlock=one('.unlock'),appTitle=one('.appbar span'),counter=one('.appbar b');
 const route=all('.route a'),hashes=route.map(a=>a.getAttribute('href')),stops=hashes.map(h=>one(h));
 const symbols=[
  '<path d="M16 21v6m8-13v20m8-26v31m8-24v18m8-12v6" transform="translate(0 7)" stroke-width="5"/>',
  '<path d="M14 17h36a3 3 0 0 1 3 3v22a3 3 0 0 1-3 3H31l-11 9v-9h-6a3 3 0 0 1-3-3V20a3 3 0 0 1 3-3Z"/><path d="m28 24 12 7-12 7Z" fill="white"/>',
  '<path d="M21 14h22v9q0 14-11 16-11-2-11-16Zm0 4H12q1 13 12 14m19-14h9q-1 13-12 14m-8 7v9m-10 3h20"/><path d="m32 19 2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1Z" stroke-width="1" fill="white"/>',
  '<path d="M32 53s-17-18-17-28a17 17 0 1 1 34 0q0 10-17 28Z"/><circle cx="32" cy="25" r="6.5"/><path d="M17 46q-15 10 15 10t15-10" stroke-width="2"/>',
  '<rect x="24" y="10" width="16" height="28" rx="8"/><path d="M16 28a16 16 0 0 0 32 0M32 44v10m-9 0h18M9 19v8m46-8v8"/>',
  '<path d="M12 23v-6q0-5 5-5h6m18 0h6q5 0 5 5v6m0 18v6q0 5-5 5h-6m-18 0h-6q-5 0-5-5v-6M23 24v4m18-4v4m-9-4v10h-3m-5 6q8 6 16 0"/>'
 ];
 const svg=(i)=>'<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[i]+'</svg>';
 let active=-1,top=0,h=0,w=0,gap=0,scrollPos=0,cur=0,goal=0,delay,raf=0,last=0,inView=false;
 let hoverX=0,hoverY=0,mouseX=0,mouseY=0,section=-1,autoTarget=null;
 const N=kinds.length;
 kinds.forEach(id=>{const img=new Image();img.src=cases[id].image});
 function makeApp(i,launcher){
  const b=document.createElement('button'),app=cases[kinds[i]];
  b.type='button';b.setAttribute('aria-label',app.title);b.title=app.title;
  style(b,'i',i-2.5);style(b,'light',app.colour);style(b,'deep',app.deep);
  b.innerHTML='<span class="work-icon">'+svg(i)+'</span>';
  b.onclick=()=>launch(i+1);
  const show=()=>{if(launcher){hint.textContent=app.title}else appTitle.textContent=app.title};
  const leave=()=>{if(launcher){hint.textContent='Choose an app'}else if(active>0)appTitle.textContent=cases[kinds[active-1]].title};
  b.addEventListener('mouseenter',show);b.addEventListener('focus',show);
  b.addEventListener('mouseleave',leave);b.addEventListener('blur',leave);
  return b
 }
 kinds.forEach((id,i)=>{fan.append(makeApp(i,true));projectDock.append(makeApp(i,false))});
 function renderWallpaper(){
  const entry=cases[kinds[active-1]];
  const img=document.createElement('img');
  img.src=entry.image;
  img.alt=entry.title;
  img.decoding='async';
  img.style.objectPosition=entry.pos||'center';
  preview.classList.toggle('fit-top',Boolean(entry.fitTop));
  preview.classList.toggle('light-shot',Boolean(entry.lightShot));
  if(entry.url){
   const link=document.createElement('a');
   link.className='wallpaper-link';
   link.href=entry.url;
   link.target='_blank';
   link.rel='noopener noreferrer';
   link.setAttribute('aria-label',entry.urlLabel||('Visit '+entry.title));
   link.append(img);
   preview.replaceChildren(link);
  }else{
   preview.replaceChildren(img);
  }
 }
 function change(i){
  if(active===i)return;
  active=i;
  const home=i===0;
  stage.classList.toggle('in-project',!home);
  os.hidden=copy.hidden=pager.hidden=home;
  launchpad.hidden=unlock.hidden=!home;
  one('.next-project').setAttribute('aria-label',i===N?'Continue to Experience':'Next project');
  one('span:last-child',next).textContent=home?'Scroll to explore':i===N?'Back to apps':'Next project';
  if(home){hint.textContent='Choose an app';return}
  const id=kinds[i-1],entry=cases[id];
  style(os,'light',entry.colour);style(os,'deep',entry.deep);
  appTitle.textContent=entry.title;counter.textContent='0'+i+' / 06';
  all('button',projectDock).forEach((b,j)=>{if(i===j+1)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
  renderWallpaper();
  const links=[];
  if(entry.url)links.push('<a class="paper-link" target="_blank" rel="noopener noreferrer" href="'+entry.url+'"><svg class="icon"><use href="#world"/></svg>'+(entry.urlLabel||'Visit site')+'</a>');
  if(entry.repo)links.push('<a class="paper-link" target="_blank" rel="noopener" href="https://github.com/anfas-kp/'+entry.repo+'"><svg class="icon"><use href="#github"/></svg>View on GitHub</a>');
  else links.push('<button class="paper-link secondary" data-open="pause"><svg class="icon"><use href="#soundwave"/></svg>Try the speech demo</button>');
  const cta=links.join('');
  copy.innerHTML='<div class="byline">Project 0'+i+' <span>'+entry.type+'</span></div><h2>'+entry.heading+'</h2><p>'+entry.text+'</p><div class="stack-line">'+entry.tools.join(' · ')+'</div><div class="work-links">'+cta+'</div>';
  copy.classList.toggle('long-name',i>=5);
 }
 function draw(){
  const tall=introPortrait.matches,compact=matchMedia('(max-aspect-ratio: 1/1) and (min-height:561px), (max-width:760px) and (min-height:561px)').matches;
  const p=reduced.matches?Math.round(cur):cur,i=Math.round(p),delta=p-i;
  change(i);
  const zoom=step(.04,.95,p),phase=Math.sign(delta)*step(.13,.54,Math.abs(delta)),mix=(a,b)=>a+(b-a)*zoom;
  const [cx,cy,sw,sh]=tall?[470,756,845,506]:[834,386,748,455];
  const base=tall?min(w/920,h/1370):min(w/1050,h/993);
  const cap=compact?min(h*.46,h-copy.offsetHeight-one('.project-footer').offsetHeight-23):0;
  const header=topBar.offsetHeight;
  const scale=compact?min(w*.89/sw,max(50,cap-header-10)/sh):min(w*.431/sw,h*.583/sh);
  const closeY=compact?max((header+cap-9)*.5,header+sh*scale*.5):h*.455;
  const x=mix(w*.5,compact?w*.5:w*.727),y=mix(h*(tall?.448:.425),closeY);
  const ratio=mix(base,scale)*(1+Math.abs(phase)*.034);
  const dx=reduced.matches?0:mouseX*min(w*.009,12),dy=reduced.matches?0:mouseY*min(h*.007,8);
  deskArt.style.transform='translate3d('+(x-cx*ratio+dx)+'px,'+(y-cy*ratio+dy)+'px,0) scale('+ratio+')';
  style(stage,'zooming',zoom);
  if(compact)style(stage,'cut',cap+'px');
  copy.style.opacity=1-step(.30,.51,Math.abs(delta));
  copy.style.translate='0 '+(-phase*23)+'px';
  preview.style.transform='scale('+(1+Math.abs(phase)*.045)+')';
  preview.style.opacity=1-step(.32,.515,Math.abs(delta));
  if(i&&Math.abs(scrollPos-i)<.44&&Math.abs(delta)<.23&&(!trip||autoTarget===i)&&track.getBoundingClientRect().top<1&&scrollY<top+track.offsetHeight-h*.82){
   const id=kinds[i-1];if(stage.dataset.last!==id){stage.dataset.last=id;Companion.visit(id)}
  }
 }
 function frame(t){
  raf=0;
  if(!inView)return;
  const dt=min(64,max(1,t-last));last=t;
  const ease=reduced.matches?1:1-Math.exp(-dt/61);
  cur+=(goal-cur)*ease;
  mouseX+=(hoverX-mouseX)*ease;mouseY+=(hoverY-mouseY)*ease;
  if(Math.abs(cur-goal)<.0005)cur=goal;
  draw();
  if(cur!==goal||Math.abs(mouseX-hoverX)+Math.abs(mouseY-hoverY)>.005||trip)wake()
 }
 function wake(){if(!raf&&inView)raf=requestAnimationFrame(frame)}
 function scan(force){
  const position=scrollY-top;
  const on=position>-h&&position<track.offsetHeight;
  const now=stops.reduce((r,el,i)=>el.getBoundingClientRect().top<h*.37?i:r,0);
  if(now!==section){
   section=now;
   route.forEach((a,i)=>{if(i===now)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
  }
  if(!on){inView=false;return}
  goal=scrollPos=clamp((position-h*.13)/(gap*N))*N;
  if(!inView||force===true||reduced.matches)cur=goal;
  inView=true;
  clearTimeout(delay);delay=setTimeout(()=>{goal=Math.round(scrollPos);wake()},140);
  wake()
 }
 function measureDesk(){
  h=stage.offsetHeight;w=stage.offsetWidth;top=track.offsetTop;gap=(track.offsetHeight-h*1.40)/N;
  scan(true)
 }
 function launch(i){
  if(i>N){navigate('#experience');return}
  autoTarget=i;
  const dest=top+(i?h*.13+gap*i:0);
  const jump=Math.abs(scrollY-dest)>h*1.8;
  if(jump&&!reduced.matches){
   abortTrip();
   const go=()=>{window.scrollTo(0,dest);render();scan(true);draw()};
   if(document.startViewTransition)document.startViewTransition(go);else go()
  }else moveTo(dest,810);
 }
 one('.prev-project').onclick=()=>launch(Math.max(0,active-1));
 one('.next-project').onclick=()=>launch(active+1);
 next.onclick=()=>launch(active===N?0:active+1);
 one('.all-projects').onclick=()=>launch(0);
 stage.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType!=='mouse')return;
  hoverX=2*e.clientX/w-1;hoverY=2*e.clientY/h-1;wake()
 });
 stage.addEventListener('pointerleave',()=>{hoverX=hoverY=0;wake()});
 window.addEventListener('scroll',scan,{passive:true});
 window.addEventListener('resize',measureDesk);
 window.addEventListener('pageshow',measureDesk);
 reduced.addEventListener('change',measureDesk);
 document.fonts.ready.then(measureDesk);
 new ResizeObserver(measureDesk).observe(track);
 measureDesk();
 return {launch}
})();

