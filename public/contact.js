'use strict';
const postcard=(()=>{
 const post=one('.post'),copy=one('.letter-copy'),letter=one('.letter'),mail=one('.airmail'),button=one('#copy-email');
 const behind=all('.chapters,.trail-controls,.studio');
 const msg=one('.announce'),email=one('.email'),marker=one('#contact');
 let p=-1,lastOpen=null,flip=0,timer=0,slide=1,finishFrame=0,previousFlat=false;
 function measure(flat){
  marker.style.top=flat?post.offsetTop+'px':'';
  style(post,'room',max(0,copy.offsetTop-topBar.offsetHeight-14)+'px');
  if(flat)advance(1,true)
 }
 function fold(position){
  slide=clamp(position);
  style(mail,'lid',slide>.235?1:4);
  style(mail,'flap',step(0,.48,slide));
  style(mail,'pull',step(.38,1,slide));
  const open=slide>.47;
  if(open!==lastOpen){
   lastOpen=open;
   mail.setAttribute('aria-expanded',String(open));
   mail.setAttribute('aria-label',open?'Close postcard':'Open postcard')
  }
 }
 function advance(position,flat=false){
  cancelAnimationFrame(finishFrame);
  paint(position,flat)
 }
 // If the visitor stops between the studio and the clouds, let the nearest
 // scene come into focus. This never changes the actual scroll position.
 function settle(){
  if(previousFlat||reduced.matches||p<=0||p>=1||flip)return;
  const from=p,to=p<.25?0:p<.62?.48:1;
  if(Math.abs(from-to)<.009)return;
  const start=performance.now();
  function finish(time){
   const t=clamp((time-start)/390);
   paint(from+(to-from)*smooth(t));
   if(t<1)finishFrame=requestAnimationFrame(finish)
  }
  finishFrame=requestAnimationFrame(finish)
 }
 function paint(position,flat=false){
  const value=reduced.matches?Number(position>.35):clamp(position);
  if(value===p&&flat===previousFlat)return;
  previousFlat=flat;
  p=value;
  const reachable=p>.33;
  post.inert=!reachable;
  post.classList.toggle('in-frame',p>0);
  for(const layer of behind){
   layer.inert=reachable&&!flat;
   layer.style.translate=flat||p===0?'':'0 '+(-step(0,.39,p)*16)+'svh'
  }
  cancelAnimationFrame(flip);flip=0;
  if(p===0)return;
  style(post,'sunrise',step(.0,.34,p));
  style(post,'text-in',step(.12,.30,p));
  style(post,'links-in',step(.16,.34,p));
  style(post,'arrival',step(.1,.54,p));
  fold((p-.48)/.48)
 }
 mail.addEventListener('click',()=>{
  cancelAnimationFrame(flip);cancelAnimationFrame(finishFrame);
  const begin=slide,end=lastOpen?0:1;
  if(reduced.matches){fold(end);return}
  const start=performance.now();
  function turn(time){
   const v=clamp((time-start)/900);
   fold(begin+(end-begin)*v);
   if(v<1)flip=requestAnimationFrame(turn);else flip=0
  }
  flip=requestAnimationFrame(turn)
 });
 mail.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType!=='mouse')return;
  const box=mail.getBoundingClientRect();
  style(letter,'pitch',(4-13*((e.clientY-box.top)/box.height-.5))+'deg');
  style(letter,'bearing',(-10+19*((e.clientX-box.left)/box.width-.5))+'deg')
 });
 mail.addEventListener('pointerleave',()=>{
  letter.style.removeProperty('--pitch');letter.style.removeProperty('--bearing')
 });
 button.onclick=async()=>{
  clearTimeout(timer);
  try{
   await navigator.clipboard.writeText(email.textContent.trim());
   button.classList.add('copied');msg.textContent='Email copied'
  }catch{
   const selection=getSelection(),range=document.createRange();
   range.selectNodeContents(email);selection.removeAllRanges();selection.addRange(range);
   msg.textContent='Email selected. Use Copy to save it.'
  }
  timer=setTimeout(()=>{msg.textContent='';button.classList.remove('copied')},2300)
 };
 return {advance,measure,settle,get covered(){return p>=.38},get element(){return post}}
})();
