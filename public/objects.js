/* Small physical exhibits for each stop. Their meshes are drawn in the
   same local coordinates as Echo and use the same scanline renderer. */
'use strict';
const Exhibits=(()=>{
 const {at,materials,col}=Echo3D;
 const {sin,cos,PI,sqrt,abs,pow,exp,atan2,hypot}=Math, tau=2*PI;
 const cache=new Map();
 function studio(){
  if(materials.chrome)return;
  const chrome=materials.chrome=new Uint32Array(65536);
  const bronze=materials.bronze=new Uint32Array(65536);
  const pearl=materials.pearl=new Uint32Array(65536);
  const cyan=materials.aqua=new Uint32Array(65536);
  for(let i=0;i<65536;i++){
   const nx=((i&255)-127.5)/127.5,ny=((i>>8)-127.5)/127.5;
   const z=sqrt(Math.max(0,1-nx*nx-ny*ny)),u=2*nx*z,v=2*ny*z,w=2*z*z-1;
   const line=(n,width)=>exp(-n*n*width);
   const rim=pow(1-z,2.5);
   const sky=clamp(1.06*v+.21),horizon=line(v+.09-.1*u,130);
   const bounce=line(v+.39,15)*clamp(u*1.7+.55);
   const edge=line(u-.92,110)+line(u+.89,210)+.4*line(v+.93,95);
   const key=line((u+.57)+.31*(v-.48),49)*line(v-.49,5)*clamp(w*4+1);
   const fill=line(v-.65-.12*u,70)*clamp(.57-u)*clamp(.25+4*w);
   const spec=key+fill+.55*edge+rim*.72;
   const metal=23+sky*136+spec*157+horizon*51;
   chrome[i]=col(metal*1.01+159*bounce,metal*1.06+78*bounce,metal*1.16+34*bounce);
   const gold=62+sky*108+spec*180+horizon*36+bounce*134;
   bronze[i]=col(gold*1.34, gold*.61+spec*76,gold*.27+spec*94);
   const light=91+97*clamp(.63*ny-.51*nx+.52*z)+spec*124+23*rim;
   pearl[i]=col(light*1.19+60*bounce,light*1.08+34*bounce,light*1.02+13*bounce);
   cyan[i]=col(14+spec*135+sky*19,67+metal*.74+bounce*54,89+metal*.92+bounce*66)
  }
 }
 // A swept circle makes the hoops, orbital rings, yokes and headband.
 function hoop(R,r,arc=tau){
  const key=[R,r,arc].join();
  if(cache.has(key))return cache.get(key);
  const pts=[],indices=[],n=Math.ceil(96*arc/tau),rows=14;
  for(let i=0;i<=n;i++)for(let j=0;j<rows;j++){
   const a=arc*i/n,b=tau*j/rows,c=cos(a),s=sin(a),q=cos(b),v=sin(b);
   pts.push(c*(R+r*q),s*(R+r*q),r*v,c*q,s*q,v,1);
   if(i<n){const k=i*rows+j,l=i*rows+(j+1)%rows;indices.push(k,k+rows,l,l,k+rows,l+rows)}
  }
  const mesh={points:new Float32Array(pts),indices:new Uint16Array(indices),scratch:new Float32Array(pts.length/7*8)};
  cache.set(key,mesh);return mesh
 }
 function model(id,size,t,yaw,tilt){
  if(!this.unit)this.unit=Echo3D.make();
  if(id===7)return this.unit(size,t,{ice:true,turn:yaw+.24*sin(.9*t)-.29,pitch:tilt*.44+.09*sin(t),wave:.58+.37*sin(3*t),gaze:-.54,smile:.41,lean:-.06});
  studio();
  return this.unit.sculpture(size,(part,draw)=>{
   const base=(ax,ay,az)=>at(null,0,0,0,ax+tilt+.048*sin(.83*t),ay+yaw+.19*sin(.74*t),az+.042*sin(1.08*t));
   // Animated sizes are transforms so the mesh cache remains bounded.
   function stretch(m,x,y,z){
    const result=m.map((v,i)=>v*[x,y,z,1][i%4]);result.normals=m;return result
   }
   const ball=(m,mat,r)=>part(m,mat,r,r,r,2,2,32,19);
   const disk=(m,mat,r,h)=>part(m,mat,r,h,r,2,5,46,16);
   const rim=(m,mat,r,d,sweep)=>draw(m,mat,hoop(r,d,sweep));
   function rod(m,a,b,thickness,mat){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];
    const r=hypot(x,y,z);
    disk(stretch(at(m,a[0]+x/2,a[1]+y/2,a[2]+z/2,atan2(z,hypot(x,y)),0,atan2(-x,y)),1,r,1),mat,thickness,.51)
   }
   if(id===0){
    // Suspended broadcast microphone with a cast metal body and articulated yoke.
    const mount=base(.12,-.43,.24);
    const mic=at(mount,0,.38,0,-.17);
    part(mic,'chrome',1.13,1.5,.79,3.2,3.4,60,40);
    part(at(mic,0,0,.612),'pearl',1.012,1.33,.207,3.3,3.35,64,40);
    for(const side of [-1,1]){
     const face=at(mic,0,0,.0,0,side>0?0:PI);
     // Place inset vents along the curve of the shell.
     for(let k=-4;k<=4;k++){
      const y=k*.253+.06;
      const length=.977*Math.pow(1-Math.pow(abs(y)/1.5,3.35),1/3.35);
      const depth=.612+.207*Math.pow(1-Math.pow(abs(y)/1.33,3.35),1/3.35);
      part(at(face,0,y,depth-.085),'rubber',length*.94,.081,.111,2.8,2.7,38,12);
     }
     part(at(face,0,0,.73),'chrome',.127,1.226,.122,3,4,26,26);
     part(at(face,0,-.02,.845),'bronze',.15,.355,.066,4,4,28,18);
     for(let j=-1;j<=1;j++)ball(at(face,0,j*.125-.02,.903),'light',.04);
     const pin=at(mount,side*1.32,.3,0,0,0,-side*PI/2);
     disk(pin,'steel',.264,.26);
     disk(at(pin,0,.225,0),'bronze',.29,.15);
     disk(at(pin,0,.375,0),'chrome',.201,.042);
     disk(at(pin,0,.415,0),'rubber',.092,.018);
     part(at(mount,side*1.43,-.289,0),'chrome',.119,.806,.184,4,6);
     rim(at(mount,side*.83,-.98,0,0,0,side===1?-PI/2:PI),'chrome',.6,.121,PI/2);
    }
    part(at(mount,0,-1.58,0),'chrome',.91,.122,.131,4,5);
    disk(at(mount,0,-1.75,0),'steel',.336,.23);
    disk(at(mount,0,-1.81,0),'bronze',.341,.08);
    disk(at(mount,0,-2.061,0),'chrome',.24,.16);
    disk(at(mount,0,-2.174,0),'charcoal',.191,.071);
   }
   if(id===1){
    const root=base(.26,-.52,-.075);
    const top=[];
    for(let i=0;i<5;i++){
     const h=.56+i*.44+.27*sin(t*1.8+i)+.15*cos(i*3.3);
     const x=(i-2)*.79;
     const bar=at(root,x,-1.48+h*.5,0);
     part(stretch(bar,1,h/2,1),['pearl','chrome','pearl','bronze','tangerine'][i],.343,1,.57,5,5,28,20);
     top.push([x,h-1.015,0]);
    }
    for(let i=0;i<5;i++){
     ball(at(root,...top[i]),'bronze',.133);
     if(i>0)rod(root,top[i-1],top[i],.039,'chrome')
    }
    part(at(root,0,-1.6,0),'steel',2.14,.147,.76,7,4,40,16);
    part(at(root,0,-1.73,0),'chrome',2.1,.067,.72,7,4,40,16)
   }
   if(id===2){
    const root=base(.27*sin(t*.63),t*.35,.35);
    const nodes=[];
    for(let i=0;i<10;i++){
     const q=i%5*tau/5+(i>4?.2*PI:0);
     nodes.push([1.49*cos(q),i>4?.781:-.781,1.49*sin(q)]);
    }
    nodes.push([0,1.89,0],[0,-1.89,0]);
    for(let i=0;i<nodes.length;i++){
     for(let j=i+1;j<nodes.length;j++)if(hypot(...nodes[i].map((x,n)=>x-nodes[j][n]))<2.06)rod(root,nodes[i],nodes[j],.043,'chrome');
     ball(at(root,...nodes[i]),i%4===0?'bronze':'pearl',.245)
    }
    const grow=1+.11*sin(2*t);ball(stretch(root,grow,grow,grow),'tangerine',.69);
   }
   if(id===3){
    const root=base(.32,-.47,-.16);
    for(let i=-1;i<2;i++){
     const m=at(root,0,i*(1.15+.16*sin(t*1.47)),0,0,.17*sin(i+1.5*t));
     disk(at(m,0,-.06,0),'steel',1.51,.377);
     disk(at(m,0,.15,0),'chrome',1.54,.249);
     disk(at(m,0,.167,0),i===1?'bronze':'pearl',1.548,.185);
     disk(at(m,0,.364,0),'steel',1.134,.058);
     disk(at(m,0,.42,0),'chrome',.787,.022);
     for(let j=-1;j<2;j++)ball(at(m,.194*j,-.226,1.49),j===0?'orange':'light',.052);
    }
   }
   if(id===4){
    const tower=base(.13,-.52,-.09);
    part(tower,'pearl',1.72,1.76,1.17,8,8,54,38);
    part(at(tower,0,.26,1.09),'steel',1.48,1.165,.161,7,6,60,42);
    part(at(tower,0,.26,1.155),'rubber',1.389,1.073,.192,5,5,60,42);
    const face=at(tower,0,.26,1.364);
    for(const s of [-1,1]){
     rod(face,[s*.89,0,-.025],[s*.47,.38,0],.074,'light');
     rod(face,[s*.89,0,-.025],[s*.47,-.38,0],.074,'light');
    }
    rod(face,[-.176,-.55,0],[.176,.55,0],.078,'orange');
    part(at(tower,.739,-1.135,1.158),'rubber',.57,.063,.053,3,4);
    ball(at(tower,-1.162,-1.135,1.141),'orange',.093);
    part(at(tower,0,-1.79,0),'steel',1.49,.18,1,6,4);
    for(let i=0;i<7;i++)part(at(tower,1.714,-.87,-.53+i*.17),'rubber',.024,.49,.049,4,5)
   }
   if(id===5){
    const atom=base(.14,t*.19,-.23);
    for(let k=0;k<3;k++){
     const orbit=at(at(atom,0,0,0,0,0,k*PI/3),0,0,0,1.215);
     rim(orbit,'chrome',1.992,.05);
     const phi=t*(.8+.23*k)+k*2.39;
     ball(at(orbit,1.992*cos(phi),1.992*sin(phi),0),k===0?'pearl':'aqua',.238);
    }
    ball(atom,'aqua',.621);
    ball(at(atom,.32,.27,.396),'pearl',.229);
   }
   if(id===6){
    const set=base(.09,-.41,-.19);
    rim(at(set,0,.11,0),'chrome',1.721,.146,PI);
    rim(at(set,0,.11,0,0,0,.19*PI),'aqua',1.731,.245,.62*PI);
    rim(at(set,0,.11,0,0,0,.2*PI),'charcoal',1.51,.109,.6*PI);
    for(const s of [-1,1]){
     const tip=at(set,1.721*s,-.148,0);
     disk(tip,'chrome',.142,.33);
     const ear=at(set,s*1.572,-.81,0,0,0,s*(.5*PI+.203));
     disk(ear,'steel',.941,.298);
     disk(at(ear,0,-.14,0),'aqua',.907,.292);
     disk(at(ear,0,-.38,0),'chrome',.59,.081);
     disk(at(ear,0,-.45,0),'steel',.479,.036);
     disk(at(ear,0,-.48,0),'ice',.226,.034);
     disk(at(ear,0,.26,0),'pearl',.921,.093);
     disk(at(ear,0,.349,0),'charcoal',.85,.13);
     rim(at(ear,0,.451,0,PI/2),'rubber',.667,.253);
    }
   }
  })
 }
 return {model}
})();
