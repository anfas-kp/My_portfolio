'use strict';
(()=>{
 const {sin,cos,PI,abs,exp,min,max,floor,ceil,round,random}=Math,TAU=PI*2;
 const dialog=document.querySelector('#rush'),$=q=>dialog.querySelector(q);
 const road=$('#road'),ctx=road.getContext('2d'),unit=Echo3D.make(),buttons=[...dialog.querySelectorAll('[data-lane]')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const total=25,goal=10,amber='#ff6a21',red='#ff3058';
 let state='ready',time=0,cool=0,last=0,frame=0,elapsed=0,botX=0,lane=0,score=0,hits=0,streak=0,rows=[],parts=[],notice=null;
 let best=Number(Companion.read('best',0)),unlocked=false,sound=Companion.read('sound',false),audio=null;
 let W,H,dpr,small;
 const sky=Array.from({length:120},()=>[random(),random(),random()]);
 function audioReady(){
  try{
   if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
   audio.resume().catch(()=>{});
  }catch{sound=false;syncSound()}
 }
 function tone(f,len=.1,end=f*1.4,vol=.045){
  if(!sound||!audio)return;
  const now=audio.currentTime,wave=audio.createOscillator(),gain=audio.createGain();
  wave.type='sine';wave.frequency.setValueAtTime(f,now);wave.frequency.exponentialRampToValueAtTime(end,now+len);
  gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(vol,now+.009);gain.gain.exponentialRampToValueAtTime(.0001,now+len);
  wave.connect(gain);gain.connect(audio.destination);wave.start();wave.stop(now+len+.02)
 }
 function syncSound(){
  $('#sound').setAttribute('aria-pressed',sound);
  $('#sound').title=sound?'Mute game':'Enable game sounds';
  Companion.write('sound',sound)
 }
 $('#sound').onclick=()=>{sound=!sound;if(sound)audioReady();syncSound();tone(460)};
 function resize(){
  W=road.clientWidth;H=road.clientHeight;small=min(W,H);
  dpr=min(window.devicePixelRatio||1,2);
  road.width=round(W*dpr);road.height=round(H*dpr);
  ctx.setTransform(dpr,0,0,dpr,0,0);
 }
 function display(el,msg){if(el.textContent!==String(msg))el.textContent=msg}
 function stats(){
  display($('#points'),score);display($('#waves'),hits>goal?hits+' ✓':hits+' / '+goal);display($('#best'),best);display($('#timer'),ceil(max(0,total-time))+'s');
 }
 function changeLane(n,force=false){
  if(!force&&state!=='run'&&state!=='count')return;
  lane=max(-1,min(1,n));
  buttons.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.lane)===lane))
 }
 function mode(next){
  state=next;
  const play=next==='run'||next==='count';
  $('.brief').hidden=play;$('#hold').hidden=!play;$('#countdown').hidden=next!=='count';
  buttons.forEach(b=>b.disabled=!play);
  if(!play){
   const ready=next==='ready',pause=next==='paused';
   display($('.brief h3'),ready?'Catch the signal':pause?'Run paused':hits>=goal?'Signal locked!':'Run complete');
   display($('.brief p'),ready?'Collect 10 orange waves in 25 seconds. Dodge red crosses. '+(Companion.won?'Chain catches for a higher score.':'Unlock Echo’s Arctic finish.'):pause?'Your score and time are saved for this run.':hits+' waves collected · '+score+' points. '+(unlocked?'Arctic finish unlocked!':hits<goal?'Catch 10 waves to clear the run.':'Challenge your best score.'));
   display($('#start'),ready?'Start run':pause?'Resume':'Play again');
   if(dialog.open)$('#start').focus({preventScroll:true})
  }
  stats()
 }
 function reset(){
  time=botX=score=hits=streak=0;rows=[];parts=[];notice=null;unlocked=false;
  changeLane(0,true);
  let prev=0;
  for(let i=0,t=1.65;t<=total-.18;i++,t+=1.25-.45*t/total){
   let goalLane=i===0?0:floor(random()*3)-1;
   if(i>0&&goalLane===prev&&random()<.72)goalLane=prev===1?0:prev+1;
   const other=[-1,0,1].filter(x=>x!==goalLane);
   const danger=i>0?other[floor(random()*2)]:null;
   rows.push({at:t,travel:1.78-.39*t/total,goalLane,danger,done:false});prev=goalLane
  }
 }
 function countIn(){
  if(sound)audioReady();
  if(state!=='paused')reset();
  cool=1.5;display($('#countdown'),'3');mode('count');last=performance.now();
  $('#hold').focus({preventScroll:true});tone(265,.1,265);
 }
 function pause(){
  if(state!=='run'&&state!=='count')return;
  mode('paused')
 }
 function finish(){
  time=total;
  best=max(best,score,Number(Companion.read('best',0)));Companion.write('best',best)
  mode('over');tone(hits>=goal?650:380,.36,hits>=goal?1250:195)
 }
 $('#start').onclick=countIn;$('#exit').onclick=()=>dialog.close();$('#hold').onclick=pause;
 buttons.forEach(b=>{b.onclick=()=>changeLane(+b.dataset.lane)});
 function roadTap(e){
  const box=road.getBoundingClientRect();changeLane(floor((e.clientX-box.left)*3/box.width)-1)
 }
 road.addEventListener('pointerdown',e=>{road.setPointerCapture(e.pointerId);roadTap(e)});
 road.addEventListener('pointermove',e=>{if(road.hasPointerCapture(e.pointerId))roadTap(e)});
 dialog.addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(['arrowleft','arrowright','a','d','1','2','3','p'].includes(k)){
   e.preventDefault();if(e.repeat)return;
   if(k==='p'){if(state==='paused')countIn();else pause()}
   else if(k==='1'||k==='2'||k==='3')changeLane(Number(k)-2);
   else changeLane(lane+(['a','arrowleft'].includes(k)?-1:1))
  }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)pause()});
 window.addEventListener('blur',()=>{if(dialog.open)pause()});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 dialog.addEventListener('close',()=>{
  cancelAnimationFrame(frame);if(audio){audio.close().catch(()=>{});audio=null}
  if(gameOrigin?.isConnected&&!gameOrigin.closest('[hidden],[inert]'))gameOrigin.focus({preventScroll:true});
 });
 let gameOrigin;
 const launch=document.querySelector('.play-rush');
 launch.addEventListener('launchgame',()=>launch.onclick());
 launch.onclick=()=>{
  gameOrigin=document.activeElement;
  syncSound();reset();dialog.showModal();resize();mode('ready');
  elapsed=0;last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)
 };
 new ResizeObserver(()=>{if(dialog.open){resize();draw()}}).observe(road);
 function contact(row){
  row.done=true;
  const positive=row.goalLane===lane,negative=row.danger===lane;
  streak=positive?streak+1:0;
  if(!positive&&!negative)return;
  const multiplier=1+min(2,floor((streak-1)/3));
  score=max(0,score+(positive?10*multiplier:-10));
  if(positive){hits++;if(hits===goal)unlocked=Companion.unlock()}
  const color=positive?amber:red;
  const message=positive?(hits===goal?'Goal reached!':'+'+10*multiplier+(multiplier>1?'  combo':'')):'Noise  −10';
  notice={time,x:.5+lane*.3,color,message};
  tone(positive?390+46*min(8,streak):185,positive?.15:.21,positive?750+60*streak:67);
  if(!reduce.matches)for(let j=0;j<21;j++){
   const angle=random()*TAU,r=.07+random()*.2;
   parts.push({t:time,x:notice.x,u:r*cos(angle),v:r*sin(angle)-.09,size:random()*3+1,color})
  }
 }
 function tick(now){
  if(!dialog.open)return;
  frame=requestAnimationFrame(tick);
  if((reduce.matches||state==='paused')&&!['count','run'].includes(state)&&now-last<250)return;
  if(now-last<(state==='run'?14:31))return;
  const dt=max(0,(now-last)/1000);last=now;
  if(state!=='paused')elapsed+=min(.065,dt);
  if(state==='count'){
   const before=ceil(cool*2);cool-=dt;
   if(cool<=0){tone(560,.17);mode('run')}
   else{if(before!==ceil(cool*2))tone(265,.09,265);display($('#countdown'),ceil(cool*2))}
  }else if(state==='run'){
   time+=dt;
   for(const r of rows)if(!r.done&&time>=r.at)contact(r);
   stats();if(time>=total)finish()
  }
  botX=reduce.matches?lane:botX+(lane-botX)*(1-exp(-19*dt));draw()
 }
 function glow(x,y,rx,ry,color,a){
  ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);ctx.globalAlpha=a;
  const grad=ctx.createRadialGradient(0,0,0,0,0,1);
  grad.addColorStop(0,color);grad.addColorStop(1,color+'00');
  ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 function line(x,y,X,Y,color,thick=1){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.strokeStyle=color;ctx.lineWidth=thick;ctx.stroke()
 }
 function world(phase,active){
  ctx.fillStyle='#060709';ctx.fillRect(0,0,W,H);
  glow(W*.5,H*.22,W*.76,H*.63,'#a23914',.42);
  for(const [x,y,r] of sky){ctx.fillStyle='rgba(255,208,156,'+r*.68+')';ctx.fillRect(x*W,y*H*.58,1+r,1+r)}
  const vp=H*.135,base=H*.78;
  for(let i=0;i<12;i++){
   let k=((i+phase*2.25)%12)/12;
   const t=.05+k*k*1.19,y=vp+(base-vp)*t;
   line(W*(.5-.53*t),y,W*(.5+.53*t),y,'rgba(255,144,85,'+(.04+.22*t)+')');
   for(const s of [-1,1]){
    let x=W*(.5+s*t*.495),h=t*H*(.14+.1*sin(i*2)+.12);
    line(x,y,x+s*t*W*.14,y-h,'rgba(254,116,57,'+(.06+.53*t)+')',1+2*t);
    for(let b=0;b<4;b++){
     let j=x+s*t*W*.16+s*b*t*W*.06;
     line(j,y,j,y-h*(.7+.3*cos(i+b)),i%3===0?'#ad442a77':'#68321f55',t*8)
    }
   }
  }
  for(let k=-1.5;k<=1.5;k++){
   let t=1.36;
   line(W*.5,vp,W*(.5+.31*t*k),vp+(base-vp)*t,abs(k)>1?'#ff692da8':'#ffad704d',abs(k)>1?2:1)
  }
  if(active){
   ctx.beginPath();ctx.moveTo(W*.5,vp);ctx.lineTo(W*(.5+.42*(lane-.5)),H);ctx.lineTo(W*(.5+.42*(lane+.5)),H);
   ctx.fillStyle='#fa5a1717';ctx.fill();
   for(let i=-1;i<=1;i++){
    const x=W*(.5+i*.3);
    ctx.beginPath();ctx.ellipse(x,base+H*.086,W*.119,H*.028,0,0,TAU);
    ctx.strokeStyle=lane===i?'#ff8b51':'#88878f77';ctx.lineWidth=lane===i?2.5:1;ctx.stroke()
   }
  }
 }
 function token(x,y,r,bad,phase){
  const color=bad?red:amber;
  glow(x,y,r*2.1,r*2.1,color,.42);ctx.save();ctx.translate(x,y);
  ctx.strokeStyle=color;ctx.lineWidth=max(1.8,r*.14);ctx.fillStyle=bad?'#3a0d24':'#461d08';
  ctx.beginPath();
  if(bad){ctx.moveTo(0,-r);ctx.lineTo(r,0);ctx.lineTo(0,r);ctx.lineTo(-r,0);ctx.closePath()}
  else ctx.arc(0,0,r,0,TAU);
  ctx.fill();ctx.stroke();ctx.lineCap='round';
  if(bad){
   for(const i of [-1,1])line(-r*.31,-i*r*.31,r*.31,i*r*.31,'#ffc1d2',max(2,r*.18))
  }else{
   for(let i=-2;i<=2;i++){
    let a=r*(.27+.09*cos(i*3+phase*6)+.24*(i===0));
    line(i*r*.26,-a,i*r*.26,a,'#fff2cc',max(1.55,r*.12))
   }
  }
  ctx.restore()
 }
 function draw(){
  if(!W||!H)return;
  const active=state==='count'||state==='run';
  const phase=reduce.matches?0:elapsed;
  world(phase,active);
  if(active){
   for(let i=rows.length-1;i>=0;i--){
    const item=rows[i],k=1-(item.at-time)/item.travel;
    if(item.done||k<0||k>1)continue;
    const z=reduce.matches?k:.15*k+.85*k**1.6;
    const y=H*(.135+.645*z),r=small*(.028+.041*z);
    const x=n=>W*(.5+n*(.068+.232*z));
    token(x(item.goalLane),y,r,false,phase);if(item.danger!==null)token(x(item.danger),y,r*.93,true,phase)
   }
   let x=W*(.5+.30*botX),y=H*.78;
   const side=small*.257;
   glow(x,y+side*.32,side*.75,side*.16,Companion.ice?'#42d4ff':amber,.72);
   const bank=reduce.matches?0:botX-lane;
   const sprite=unit(190,phase,{turn:bank*-.6,lean:bank*.29,spread:.28,lift:.08*sin(phase*3.5),ice:Companion.ice,smile:notice&&time-notice.time<.4?1:0});
   ctx.drawImage(sprite,x-side*.5,y-side*.5,side,side);
   parts=parts.filter(p=>time-p.t<.48);
   for(const p of parts){
    const u=(time-p.t)/.48;
    ctx.globalAlpha=1-u;ctx.fillStyle=p.color;
    ctx.fillRect(W*p.x+p.u*small*u,H*.78+small*(p.v*u+.12*u*u),p.size,p.size);
   }
   ctx.globalAlpha=1;
   if(notice&&time-notice.time<.62){
    ctx.font='700 '+max(15,small*.05)+'px Grotesk,sans-serif';ctx.textAlign='center';
    ctx.fillStyle=notice.color;ctx.shadowColor='#150500';ctx.shadowBlur=6;
    ctx.fillText(notice.message,W*notice.x,H*(.605-(time-notice.time)*.18),W*.38);ctx.shadowBlur=0
   }
  }else{
   const size=min(H*.55,W*.66);
   const sprite=unit(350,phase,{ice:Companion.ice,turn:-.3+.24*sin(phase*1.5),cant:.106,smile:state==='over'&&hits>=goal?1:0,lift:.075*cos(phase*2.55)});
   ctx.drawImage(sprite,(W-size)/2,H*.247-size*.47,size,size)
  }
 }
})();

