/* Echo. Compact, dependency-free 3D renderer for the homepage and the arcade.
   Each mesh has a local transform, smooth normals and baked occlusion. The
   rasterizer resolves depth per pixel, with studio lighting from normal maps. */
'use strict';
const Echo3D=(()=>{
 const TAU=Math.PI*2, {sin,cos,abs,max,min,pow,round,exp}=Math;
 const sat=x=>min(1,max(0,x)),clamp=x=>min(255,max(0,x))|0;
 const col=(r,g,b)=>(255<<24)|(clamp(b)<<16)|(clamp(g)<<8)|clamp(r);
 const materials=[];
 function paint(name,base,spec,polish,rim,tint=1){
  const lut=new Uint32Array(256*256);
  for(let p=0;p<65536;p++){
   let x=((p&255)-127.5)/127.5,y=((p>>8)-127.5)/127.5,z=Math.sqrt(max(0,1-x*x-y*y));
   const u=x*z*2,v=y*z*2,w=2*z*z-1;
   const light=.219+.24*sat(y*.62+z*.56+.18)+.66*sat(-.55*x+.78*y+.34*z)+.18*sat(x-.25*y+.1*z);
   const fres=pow(1-z,2.7), top=pow(sat(.83*y-.35*x-.38*z),3);
   const strip=(d,s)=>exp(-d*d*s*polish);
   const band=strip(v-.78-.17*u,52)*(.52+.48*sat(-u*3))*sat(1.2+w*5);
   const key=strip((u+.76)*.72,32)*strip(v-.53,10)*sat(1+w*4);
   const edge=strip(u+.94,100)*sat(.85-v*v*2);
   const cool=strip(u-.86,95)*strip(v-.2,2.2);
   const white=spec*(.55*key+.33*band+.38*edge+.17*cool+1.25*top)+rim*(.61*fres+.36*pow(sat(.38*y-.8*x-.44*z),4));
   const amber=tint*(rim*(.6*pow(sat(.85*x-.32*y-.42*z),5)+.63*pow(sat(-.34*x-.89*y-.24*z),6))+spec*.23*strip(u-.78,62)*sat(-v*2));
   let [r,g,b]=base;
   if(name==='glass'){
    const gloss=10*sat(1.35*y+.1)+18*sat(.55*y-.45*x+.1)+9*strip(v+.7,14);
    r+=gloss*.75;g+=gloss*.83;b+=gloss;
   }
   lut[p]=col(r*light+white*.96+amber*1.5,g*light+white*.985+amber*.47,b*light+white*1.07+amber*.07);
  }
  materials[name]=lut;
 }
 paint('ceramic',[235,238,242],73,1,116);
 paint('silver',[160,168,181],136,1.8,168);
 paint('charcoal',[35,39,47],65,1.4,88);
 paint('rubber',[12,14,18],36,.55,51);
 paint('glass',[5,7,12],89,2.2,125);
 paint('steel',[53,59,68],190,2,152);
 paint('tangerine',[308,81,9],103,1.12,86,1.4);
 paint('ice',[21,180,281],111,1.2,111,.45);
 paint('lcd',[175,218,73],35,1,52);paint('violet',[132,63,179],101,1,94);
 function flat(name,r,g,b){materials[name]=new Uint32Array(65536).fill(col(r,g,b))}
 flat('orange',255,102,12);flat('light',255,213,155);flat('blue',69,213,255);flat('white',255,255,255);
 // Row-major orthonormal transform with translation in the final column.
 function at(m,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  const a=cos(rx),b=sin(rx),c=cos(ry),d=sin(ry),e=cos(rz),f=sin(rz);
  const t=[e*c,e*d*b-f*a,e*d*a+f*b,x,f*c,f*d*b+e*a,f*d*a-e*b,y,-d,c*b,c*a,z];
  if(!m)return t;
  const r=[];
  for(let l=0;l<12;l+=4){
   for(let k=0;k<4;k++)r[l+k]=m[l]*t[k]+m[l+1]*t[k+4]+m[l+2]*t[k+8]+(k===3?m[l+3]:0);
  }
  return r;
 }
 const cache=new Map();
 function shell(a,b,c,p,q,seg,rows,taper,shade){
  const id=[a,b,c,p,q,seg,rows,taper,shade].join('/');
  if(cache.has(id))return cache.get(id);
  const mesh={points:[],indices:[]},pts=mesh.points,idx=mesh.indices;
  for(let j=0;j<=rows;j++){
   const v=(j/rows-.5)*Math.PI,cv=cos(v),sv=sin(v),k=pow(pow(cv,q)+pow(abs(sv),q),-1/q);
   const Y=sv*k,R=cv*k,ny=pow(abs(Y),q-1)*Math.sign(Y),nr=pow(R,q-1);
   let fac=1+taper*Y;
   for(let i=0;i<seg;i++){
    const angle=i/seg*TAU,x=sin(angle),z=cos(angle),s=pow(pow(abs(x),p)+pow(abs(z),p),-1/p);
    const X=x*s,Z=z*s,xx=X*R*a*fac,zz=Z*R*c*fac;
    const nx=nr*Math.sign(x)*pow(abs(X),p-1)/(a*fac),nz=nr*Math.sign(z)*pow(abs(Z),p-1)/(c*fac);
    const dy=(ny-taper*R*nr/fac)/b,dist=Math.hypot(nx,dy,nz);
    let oc=1;
    if(shade==='torso')oc=1.08-.71*sat((Y+.03)*1.23)-.2*sat((abs(X)-.65)*3);
    if(shade==='helmet')oc=1-.48*sat((abs(X)-.75)*4)*sat(1.6-abs(Y)*2.5);
    if(shade==='arm')oc=.96-.49*sat(Y*1.6);
    pts.push(xx,Y*b,zz,nx/dist,dy/dist,nz/dist,Math.max(.22,oc));
    if(j<rows){
     let l=j*seg+i,r=j*seg+(i+1)%seg;
     idx.push(l,r,l+seg,r,r+seg,l+seg)
    }
   }
  }
  mesh.points=Float32Array.from(pts);mesh.indices=Uint16Array.from(idx);
  mesh.scratch=new Float32Array((pts.length/7)*8);cache.set(id,mesh);return mesh
 }
 const screen=document.createElement('canvas');screen.width=480;screen.height=288;
 const pen=screen.getContext('2d',{willReadFrequently:true});
 function expression(time,look,smile,blink,icy){
  pen.clearRect(0,0,480,288);
  const glow=icy?'#00c8ff':'#ff5900',inner=icy?'#9bfbff':'#ffad58';
  const pulse=(paint)=>{
   pen.save();pen.fillStyle=inner;pen.strokeStyle=inner;pen.lineCap='round';
   pen.shadowColor=glow;pen.shadowBlur=29;paint();pen.shadowBlur=10;paint();pen.shadowBlur=3;paint();pen.restore()
  };
  const mid=239+look*11;
  for(const s of [-1,1]){
   const x=mid+s*90, y=131;
   pulse(()=>{
    if(smile>.6){
     pen.beginPath();pen.moveTo(x-24,y+7);pen.quadraticCurveTo(x,y-37,x+24,y+7);pen.lineWidth=13;pen.stroke()
    }else{
     let h=86*blink+6;
     pen.beginPath();pen.roundRect(x-17,y-h/2,34,h,17);pen.fill()
    }
   });
   pen.fillStyle=glow;
   for(let i=0;i<3;i++){pen.beginPath();pen.roundRect(x+s*41+9*i-10,177,5,13,2);pen.fill()}
  }
  pulse(()=>{pen.beginPath();pen.moveTo(mid-25,181);pen.quadraticCurveTo(mid,207+smile*14,mid+25,181);pen.lineWidth=8;pen.stroke()});
  const map=pen.getImageData(0,0,480,288).data;
  for(let i=0;i<map.length;i+=4){
   const k=(map[i+3]/255)*((i%16===0||((i/1920|0)%4===0))?.77:1);
   map[i]=map[i]*k;map[i+1]=map[i+1]*k;map[i+2]=map[i+2]*k;
  }
  return map;
 }
 function make(){
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  let image,pixels,depth,W,S,Y0,face,lastFace='';
  const setup=size=>{
   if(W===size)return;
   W=canvas.width=canvas.height=size;S=W/5.6;Y0=W*.486;
   image=ctx.createImageData(W,W);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(W*W)
  };
  // Interpolate depth, view-normal, occlusion and screen coordinates in scanline order.
  function raster(P,I,lut,display){
   for(let n=0;n<I.length;n+=3){
    let a=I[n]*8,b=I[n+1]*8,c=I[n+2]*8;
    if((P[b]-P[a])*(P[c+1]-P[a+1]) >= (P[b+1]-P[a+1])*(P[c]-P[a]))continue;
    if(P[a+1]>P[b+1]){let z=a;a=b;b=z}
    if(P[b+1]>P[c+1]){let z=b;b=c;c=z}
    if(P[a+1]>P[b+1]){let z=a;a=b;b=z}
    const x0=P[a],y0=P[a+1],dx=P[b]-x0,dy=P[b+1]-y0,ex=P[c]-x0,ey=P[c+1]-y0;
    const det=dx*ey-dy*ex;
    if(abs(det)<.001||ey<=0)continue;
    const top=max(0,Math.ceil(y0)),bottom=min(W,Math.ceil(P[c+1]));
    if(top>=bottom)continue;
    const ia=ey/det,ib=-dy/det,ic=-ex/det,id=dx/det;
    const dz=(P[b+2]-P[a+2])*ia+(P[c+2]-P[a+2])*ib;
    const dn=(P[b+3]-P[a+3])*ia+(P[c+3]-P[a+3])*ib;
    const dm=(P[b+4]-P[a+4])*ia+(P[c+4]-P[a+4])*ib;
    const ds=(P[b+5]-P[a+5])*ia+(P[c+5]-P[a+5])*ib;
    const du=display?(P[b+6]-P[a+6])*ia+(P[c+6]-P[a+6])*ib:0;
    const dv=display?(P[b+7]-P[a+7])*ia+(P[c+7]-P[a+7])*ib:0;
    for(let y=top;y<bottom;y++){
     const h=y-y0,u=x0+ex*h/ey,v=h<dy?x0+dx*h/dy:P[b]+(ex-dx)*(h-dy)/(ey-dy);
     let l=max(0,Math.ceil(min(u,v))),r=min(W,Math.ceil(max(u,v)));
     if(l>=r)continue;
     let f=(l-x0)*ia+h*ic,g=(l-x0)*ib+h*id,m=1-f-g;
     let z=m*P[a+2]+f*P[b+2]+g*P[c+2];
     let nx=m*P[a+3]+f*P[b+3]+g*P[c+3],ny=m*P[a+4]+f*P[b+4]+g*P[c+4];
     let ao=m*P[a+5]+f*P[b+5]+g*P[c+5];
     let tx=0,ty=0;
     if(display){tx=m*P[a+6]+f*P[b+6]+g*P[c+6];ty=m*P[a+7]+f*P[b+7]+g*P[c+7]}
     for(let k=y*W+l,end=y*W+r;k<end;k++,z+=dz,nx+=dn,ny+=dm,ao+=ds,tx+=du,ty+=dv){
      if(z<depth[k])continue;
      depth[k]=z;
      const color=lut[(nx|0)+((ny|0)<<8)];
      if(!display&&ao>.999){pixels[k]=color;continue}
      let R=(color&255)*ao,G=((color>>8)&255)*ao,B=((color>>16)&255)*ao;
      if(display&&tx>=0&&tx<480&&ty>=0&&ty<288){
       const q=((tx|0)+(ty|0)*480)*4;R+=face[q];G+=face[q+1];B+=face[q+2]
      }
      pixels[k]=col(R,G,B)
     }
    }
   }
  }
  function part(m,material,a,b,c,p=2,q=p,seg=24,rows=14,taper=0,oc=''){
   draw(m,material,shell(a,b,c,p,q,seg,rows,taper,oc))
  }
  function draw(m,material,geo){
   const T=geo.scratch,V=geo.points,N=m.normals||m;
   for(let i=0,j=0;i<V.length;i+=7,j+=8){
    const x=V[i],y=V[i+1],z=V[i+2],u=V[i+3],v=V[i+4],w=V[i+5];
    T[j]=(m[0]*x+m[1]*y+m[2]*z+m[3])*S+W*.5;
    T[j+1]=Y0-(m[4]*x+m[5]*y+m[6]*z+m[7])*S;
    T[j+2]=m[8]*x+m[9]*y+m[10]*z+m[11];
    T[j+3]=(N[0]*u+N[1]*v+N[2]*w)*127+127.5;
    T[j+4]=(N[4]*u+N[5]*v+N[6]*w)*127+127.5;
    T[j+5]=V[i+6];T[j+6]=240+x*172;T[j+7]=144-y*172;
   }
   raster(T,geo.indices,materials[material],material==='glass')
  }
  function render(size,t,o={}){
   setup(size);pixels.fill(0);depth.fill(-100);
   const icy=o.ice,accent=icy?'ice':'tangerine',lit=icy?'blue':'orange';
   const turn=o.turn||0,lean=o.lean||0,spin=o.spin||0,look=o.gaze||0;
   const lift=o.lift||0,smile=o.smile||0,level=o.level||0;
   let blink=1-sat((.103-abs((t%3.85)-2.85))*12);
   const key=[icy,smile>.6,round(smile*5),round(look*10),round(blink*12)].join(',');
   if(key!==lastFace){lastFace=key;face=expression(t,look,smile,blink,icy)}
   const root=at(null,0,lift,0,.106,turn,lean);
   const helmet=at(root,0,.665,0,o.pitch||0,spin,(o.cant||0));
   const body=at(root,0,-1.056,-.08,.07,0,0);
   // Main shell, two gaskets and the compound-curved glass.
   part(helmet,'ceramic',1.634,1.179,1.161,2.8,2.72,56,36,0,'helmet');
   part(at(helmet,0,-.016,.38),'steel',1.553,1.055,1.008,2.78,2.84,84,54);
   part(at(helmet,0,-.016,.417),'rubber',1.535,1.034,1.001,2.77,2.84,84,54);
   part(at(helmet,0,-.016,.476),'glass',1.487,.992,.987,2.65,2.75,84,54);
   // Rear access panel and cooling slots.
   part(at(helmet,0,0,-.952),'charcoal',.95,.58,.238,3.5,3.5,32,18);
   for(let i=-2;i<=2;i++)part(at(helmet,0,i*.14,-1.16+.009*i*i),i===0?lit:'steel',.55,.029,.04,3,3,20,8);
   // A sprung aerial and illuminated tip.
   let aerial=at(helmet,.41,1.09,-.24,0,0,-.16+.048*sin(t*3));
   part(aerial,'rubber',.149,.149,.149);
   part(at(aerial,0,.25,0),'steel',.037,.247,.037,2,8);
   part(at(aerial,0,.47,0),accent,.144,.144,.144,2,2,28,16);
   part(at(aerial,0,.47,0),lit,.146,.018,.146,2,4);
   for(const side of [-1,1]){
    const ear=at(helmet,1.54*side,.003,-.05,0,0,-side*Math.PI/2);
    const pad=(y,r,b,color,q=6)=>part(at(ear,0,y,0),color,r,b,r,2,q,36,16);
    pad(.015,.674,.156,'rubber');pad(.14,.622,.11,'steel');pad(.202,.603,.117,accent);
    pad(.303,.508,.079,accent);pad(.367,.403,.052,'charcoal');
    pad(.412,.324,.027,'steel');pad(.433,.262,.02,lit);pad(.445,.216,.025,'rubber');
    pad(.473,.122,.014,'silver');pad(.482,.076,.012,'charcoal');
    for(let j=0;j<6;j++){
     const a=TAU*j/6;
     part(at(ear,.449*cos(a),.376,.449*sin(a)),'rubber',.022,.017,.022,2,2,8,6);
    }
   }
   part(at(body,0,.71,0),'rubber',.496,.211,.465,2,6);
   part(at(body,0,.605,0),accent,.541,.072,.532,2,5);
   part(body,'ceramic',.88,.765,.736,2.32,2.40,46,30,.19,'torso');
   // Chest speaker and the moving level meter.
   const chest=at(body,0,.013,.663,-.02,0,0);
   part(chest,'steel',.487,.31,.102,3,3.3,32,20);
   part(at(chest,0,0,.022),'rubber',.46,.283,.103,3,3.3,32,20);
   for(let i=-3;i<=3;i++){
    const amp=(.07+.095*(1-abs(i)/3))*(1+.3*sin(t*6+i*1.7)+level*.18);
    part(at(chest,.094*i,0,.126-.002*i*i),lit,.024,amp,.019,2,3.5,10,8)
   }
   part(at(body,0,-.594,0),'rubber',.53,.15,.487,2,5);
   part(at(body,0,-.708,0),accent,.47,.075,.441,2,6);
   part(at(body,0,-.765,0),'steel',.418,.083,.384,2,6);
   part(at(body,0,-.839,0),lit,.37,.026,.349,2,4);
   for(const side of [-1,1]){
    const spread=(o.spread||0)+(side===1?(o.wave||0):0);
    const arm=at(root,side*.932,-.766,-.04,-.19+.06*cos(2*t),0,side*(.39+.095*sin(t*2.1)+spread));
    part(arm,'steel',.26,.26,.26);part(at(arm,0,-.132,0),'rubber',.251,.238,.251,2,4);
    const cuff=at(arm,0,-.324,0);
    part(cuff,accent,.302,.186,.35,2,4);
    part(at(cuff,0,-.145,0),'rubber',.316,.092,.348,2,5);
    part(at(arm,0,-.788,0),'ceramic',.345,.539,.411,2.42,2.65,32,20,.12,'arm');
    part(at(arm,.322*side,-.672,.064),'steel',.04,.17,.099,2,3.5,16,10);
    part(at(arm,.352*side,-.661,.062),lit,.019,.065,.032,2,3.5,12,8);
   }
   ctx.putImageData(image,0,0);
   return canvas
  }
  // Share the same z-buffer and shading with the scroll-driven exhibits.
  render.sculpture=(size,compose)=>{
   setup(size);pixels.fill(0);depth.fill(-100);
   compose(part,draw);
   ctx.putImageData(image,0,0);
   return canvas
  };
  return render
 }
 return {make,at,materials,col};
})();

