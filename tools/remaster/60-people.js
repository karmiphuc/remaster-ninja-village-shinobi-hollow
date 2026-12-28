/* ---------- People, horses and beasts: solid shapes turned to a three-quarter view ----------
   The old rig still decides where hands, heads and weapons go, so every pose, duel and item keeps working. */
const LIGHT=(()=>{const v=[-.52,.68,.52],n=Math.hypot(...v);return v.map(a=>a/n);})();
const tone=(nx,ny,nz)=>{const l=nx*LIGHT[0]+ny*LIGHT[1]+nz*LIGHT[2],v=l>.82?1.3:l>.52?1.12:l>.16?1:l>-.2?.8:.62;return v;};
const C3=h=>Array.isArray(h)?h:hexRGB(h);
const pack=(c,f)=>(255<<24|Math.min(255,Math.max(0,c[2]*f))<<16|Math.min(255,Math.max(0,c[1]*f))<<8|Math.min(255,Math.max(0,c[0]*f)))>>>0;
/* prims: {e:centre [forward, side, up], r:[..], col(q,p) , cut(q,p)} an ellipsoid, or {d:[u0,u1], rad(u)->[rf,rs], at(u)->[f,s], col, slope} a stack of slices */
function solid(prims,W,H,X0,Y0,yaw,pitch=.16){
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),R=[ca,-sa,0],U=[-sp*sa,-sp*ca,cp],D=[cp*sa,cp*ca,sp],zb=new Float32Array(W*H).fill(-1e9),out=new Uint32Array(W*H);
  const plot=(i,t,c,n,flat)=>{if(t<=zb[i])return;zb[i]=t;const x=n[0]*R[0]+n[1]*R[1]+n[2]*R[2],y=n[0]*U[0]+n[1]*U[1]+n[2]*U[2],z=n[0]*D[0]+n[1]*D[1]+n[2]*D[2];const f=flat?flat(x,y,z):tone(x,y,z);out[i]=pack(c,f);};
  for(const p of prims){
    if(p.e){const c=p.e,r=p.r,m=Math.max(...r)+1,sx=X0+c[0]*R[0]+c[1]*R[1],sy=Y0-(c[0]*U[0]+c[1]*U[1]+c[2]*U[2]),A=D[0]*D[0]/r[0]/r[0]+D[1]*D[1]/r[1]/r[1]+D[2]*D[2]/r[2]/r[2];
      for(let y=Math.max(0,Math.floor(sy-m));y<=Math.min(H-1,sy+m);y++)for(let x=Math.max(0,Math.floor(sx-m));x<=Math.min(W-1,sx+m);x++){
        const vx=x+.5-X0,vy=Y0-y-.5,w=[vx*R[0]+vy*U[0],vx*R[1]+vy*U[1],vx*R[2]+vy*U[2]],q=[(w[0]-c[0])/r[0],(w[1]-c[1])/r[1],(w[2]-c[2])/r[2]],d=[D[0]/r[0],D[1]/r[1],D[2]/r[2]],b=q[0]*d[0]+q[1]*d[1]+q[2]*d[2],k=b*b-A*(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]-1);if(k<0)continue;
        const s=Math.sqrt(k);for(const t of [(-b+s)/A,(-b-s)/A]){const Q=[q[0]+t*d[0],q[1]+t*d[1],q[2]+t*d[2]],P=[w[0]+t*D[0],w[1]+t*D[1],w[2]+t*D[2]];if(p.cut&&p.cut(Q,P))continue;const col=p.col(Q,P);if(!col)continue;let n=[Q[0]/r[0],Q[1]/r[1],Q[2]/r[2]];const l=Math.hypot(...n);n=n.map(v=>v/l);plot(y*W+x,t,col,n,p.flat);break;}}}
    else for(let u=p.d[0];u<=p.d[1];u+=.5){const [rf,rs]=p.rad(u),[f0,s0]=p.at?p.at(u):[0,0];if(rf<=0||rs<=0)continue;const mx=Math.abs(rf*R[0])+Math.abs(rs*R[1])+1,my=Math.abs(rf*U[0])+Math.abs(rs*U[1])+1,sx=X0+f0*R[0]+s0*R[1],sy=Y0-(f0*U[0]+s0*U[1]+u*U[2]);
      for(let y=Math.max(0,Math.floor(sy-my));y<=Math.min(H-1,sy+my);y++)for(let x=Math.max(0,Math.floor(sx-mx));x<=Math.min(W-1,sx+mx);x++){const vx=x+.5-X0,vy=Y0-y-.5,w=[vx*R[0]+vy*U[0],vx*R[1]+vy*U[1],vx*R[2]+vy*U[2]],t=(u-w[2])/D[2],f=w[0]+t*D[0]-f0,s=w[1]+t*D[1]-s0,e=(f/rf)**2+(s/rs)**2;if(e>1)continue;
        const an=Math.atan2(s/rs,f/rf),col=p.col(an,u,Math.sqrt(e));if(!col)continue;const l=Math.hypot(f/rf,s/rs)||1,sl=p.slope||0,k=Math.hypot(1,sl);plot(y*W+x,t,col,[f/rf/l/k,s/rs/l/k,sl/k],p.flat);}}
  }
  // a dark crease wherever one solid passes in front of another
  const fin=out.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!out[i])continue;const z=zb[i];for(const j of [i-1,i+1,i-W,i+W])if(out[j]&&zb[j]-z>4.5){const c=out[i];fin[i]=(255<<24|(c>>16&255)*.52<<16|(c>>8&255)*.5<<8|(c&255)*.52)>>>0;break;}}
  return fin;
}
const lay=(p,px)=>{const d=p._p.d;for(let i=0;i<px.length;i++)if(px[i])d[i]=px[i];};
/* where a wrapped painter really draws */
function under(p){let x=0,y=0;while(p&&p._artOffset){x+=p._artOffset.x;y+=p._artOffset.y;p=p._artOffset.pb;}return p instanceof ArtPB&&!p._sampleY?{p,x,y}:null;}
/* A rounded limb along points, thick r0 to r1 (game pixels), colour by distance along it. */
function limb(p,pts,r0,r1,col){
  if(p._sampleY){const q=p._sampleY;return limb(q.p,pts.map(([x,y])=>[x,q.anchor+(y-q.anchor)*q.scale]),r0,r1,col);}const u=under(p);if(!u)return false;
  const F=FINE,P=pts.map(([x,y])=>[(x+u.x)*F,(y+u.y)*F]),q=u.p._p,m=Math.max(r0,r1)*F+1,x0=Math.max(0,Math.floor(Math.min(...P.map(a=>a[0]))-m)),x1=Math.min(q.w-1,Math.ceil(Math.max(...P.map(a=>a[0]))+m)),y0=Math.max(0,Math.floor(Math.min(...P.map(a=>a[1]))-m)),y1=Math.min(q.h-1,Math.ceil(Math.max(...P.map(a=>a[1]))+m));
  const len=[0];for(let i=1;i<P.length;i++)len.push(len[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const all=len[len.length-1]||1,f=typeof col==='function'?col:()=>col;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){let best=9,T=0,nx=0,ny=0;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],dx=b[0]-a[0],dy=b[1]-a[1],n=dx*dx+dy*dy||1,t=clamp(((x+.5-a[0])*dx+(y+.5-a[1])*dy)/n,0,1),ex=x+.5-a[0]-dx*t,ey=y+.5-a[1]-dy*t,g=(len[i-1]+Math.sqrt(n)*t)/all,r=lerp(r0,r1,g)*F,d=Math.hypot(ex,ey)/r;if(d<best){best=d;T=g;nx=ex/r;ny=ey/r;}}
    if(best>1)continue;const c=f(T,nx,ny);if(c)q.d[y*q.w+x]=pack(c,tone(nx,-ny,Math.sqrt(Math.max(0,1-nx*nx-ny*ny)))*(best>.86?.8:1));}
  return true;
}
/* One smooth body from many round parts: height field, then light. parts: [x,y,rx,ry,height?] */
function blob(p,parts,col,k=3){const u=under(p),F=FINE,q=u.p._p,P=parts.map(([x,y,a,b,h])=>[(x+u.x)*F,(y+u.y)*F,a*F,b*F,(h||Math.min(a,b))*F]),x0=Math.max(0,Math.floor(Math.min(...P.map(a=>a[0]-a[2])))-1),x1=Math.min(q.w-1,Math.ceil(Math.max(...P.map(a=>a[0]+a[2])))+1),y0=Math.max(0,Math.floor(Math.min(...P.map(a=>a[1]-a[3])))-1),y1=Math.min(q.h-1,Math.ceil(Math.max(...P.map(a=>a[1]+a[3])))+1),w=x1-x0+1,h=y1-y0+1;if(w<1||h<1)return;const z=new Float32Array(w*h).fill(-1);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=-1;for(const [cx,cy,a,b,H] of P){const e=1-((x+x0+.5-cx)/a)**2-((y+y0+.5-cy)/b)**2;if(e<=0)continue;const g=Math.sqrt(e)*H;if(v<0)v=g;else{const s=Math.max(k*F-Math.abs(v-g),0)/(k*F);v=Math.max(v,g)+s*s*k*F*.25;}}z[y*w+x]=v;}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=z[y*w+x];if(v<0)continue;const g=(a,b)=>a<0||b<0||a>=w||b>=h||z[b*w+a]<0?0:z[b*w+a],nx=(g(x-1,y)-g(x+1,y))/2,ny=(g(x,y-1)-g(x,y+1))/2,l=Math.hypot(nx,ny,1),c=(typeof col==='function'?col((x+x0+.5)/F-u.x,(y+y0+.5)/F-u.y):col);if(c)q.d[(y+y0)*q.w+x+x0]=pack(c,tone(nx/l,-ny/l,1/l));}}
/* Give a flat painted part roundness: distance from its own edge becomes height. */
function round(p,depth=5,strength=.9){const q=p._p||p,w=q.w,h=q.h,d=q.d,z=new Float32Array(w*h);for(let i=0;i<z.length;i++)z[i]=d[i]?depth:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(z[i])z[i]=Math.min(z[i],(x?z[i-1]:0)+1,(y?z[i-w]:0)+1);}for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(z[i])z[i]=Math.min(z[i],(x<w-1?z[i+1]:0)+1,(y<h-1?z[i+w]:0)+1);}
  const src=d.slice(),H=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return 0;const t=1-z[y*w+x]/depth;return depth*Math.sqrt(Math.max(0,1-t*t));};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,c=src[i];if(!c)continue;const nx=(H(x-1,y)-H(x+1,y))/2*strength,ny=(H(x,y-1)-H(x,y+1))/2*strength,l=Math.hypot(nx,ny,1),f=.35+.65*tone(nx/l,-ny/l,1/l);d[i]=pack([c&255,c>>8&255,c>>16&255],f);}return p;}

/* ----- heads ----- */
const FACE=1.13;
/* Common soldiers' helmets take the army's colour; gilding and light and shade stay. */
function dye(d,c){for(let i=0;i<d.length;i++){const v=d[i];if(v>>>24<9)continue;const r=v&255,g=v>>8&255,b=v>>16&255;if(r>150&&g>110&&b<g*.82)continue;const f=.62+(r*.3+g*.59+b*.11)/150,m=(a,s)=>Math.min(255,a*.2+s*f*.8)|0;d[i]=(v&0xff000000|m(b,c[2])<<16|m(g,c[1])<<8|m(r,c[0]))>>>0;}}
function head(raw,source,opts={}){
  const L=artEquipmentLook(source),W=raw._p.w,H=raw._p.h,yaw=opts.back?FACE+Math.PI:FACE,X0=8.35*FINE+9,Y0=9.5*FINE+6,hair=L.hair||'topknot',hc=C3(L.hc||'#241d1a'),skin=C3(L.skin||SKIN[1]),gh=L.gear&&L.gear.h,hat=opts.hat==='helm'?'kabuto':opts.hat,P=[],bald=hair==='bald',hood=hair==='hood';
  const strand=(q)=>{const a=Math.atan2(q[1],-q[2]*.6+q[0]);return hash(Math.floor((a+4)*7),2,3)<34?mix(hc,[150,130,118],.2):hc;};
  const soft=(x,y,z)=>{const l=x*LIGHT[0]+y*LIGHT[1]+z*LIGHT[2];return l>.86?1.07:l>.12?1:l>-.3?.91:.8;};
  P.push({e:[0,0,0],r:[16,15.6,17],col:()=>skin,flat:soft},{e:[-2.5,0,-16.5],r:[4.6,5,5.5],col:()=>mul(skin,.72),flat:soft});
  (opts.back?[-1,1]:[1]).forEach(s=>P.push({e:[-1,s*15.4,-2.5],r:[3.4,1.9,4.4],col:()=>mul(skin,.93)}));if(!opts.back)P.push({e:[15.9,0,-6.6],r:[1.6,1.4,1.5],col:()=>mul(skin,1.03),flat:soft});
  const shell=hood?C3(shade(L.cloth||'#343d4c',-.4)):null,long=['long','twin','bob','swept'].includes(hair),low=hood?-.98:long?-.75:hair==='cropped'?-.05:-.42;
  if(!bald){const band=!hat&&L.band&&!hood?C3(gh==='hachigane'?'#c5c2b1':L.headBand||L.band):null;
    P.push({e:[-1.2,0,1.6],r:[17.6,17.2,hair==='cropped'?17:18],col:q=>band&&q[2]>.16&&q[2]<.36?band:shell||strand(q),cut:q=>{const jag=hood?0:.09*Math.sin(q[1]*(hair==='spiky'?9:15)+q[0]*2);return (q[0]>.3&&Math.abs(q[1])<(hood?.72:.8)&&q[2]<(hood?.22:.33+jag))||(q[2]<low+(hood?0:jag)&&q[0]>-.95)||(q[2]<-.35&&q[0]>.05&&!hood)||(!hood&&!opts.back&&q[1]<-.3&&q[2]<.25&&q[0]>-.3);}});
    const knob=(f,s,u,r,c=hc)=>P.push({e:[f,s,u],r:[r,r,r],col:q=>c===hc?strand(q):c}),chain=(pts,r0,r1)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/1.3);for(let k=0;k<=n;k++){const t=k/n,g=(i-1+t)/(pts.length-1);knob(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t),lerp(r0,r1,g));}}};
    const tie=C3(L.band||'#ae743d');
    if(!hat||['jingasa','gunnerhat'].includes(hat)){
      if(hair==='topknot'&&!hat){knob(-6,0,18.5,2.8,tie);chain([[-6,0,20],[-10,0,24],[-16,0,22]],3.4,1.7);}
      if(hair==='bun'&&!hat){knob(-13,0,15.5,6.6);knob(-9,0,12.8,4,tie);}
      if(hair==='pony'){knob(-17,0,6,3.2,tie);chain([[-18,0,6],[-24,0,-1],[-23,0,-13],[-20,0,-20]],4.2,1.4);}
      if(hair==='twin')[-1,1].forEach(s=>{knob(-8,s*15.5,3,3,tie);chain([[-9,s*18,2],[-10,s*20,-9],[-8,s*18,-18]],4.4,1.6);});
      if(hair==='spiky'&&!hat)[[-6,0,1],[2,-7,.9],[3,7,.9],[-12,6,.8],[-12,-6,.8],[7,0,.7]].forEach(([f,s,k],i)=>chain([[f,s,13],[f*1.6-3,s*1.6,20+k*5]],5,1.2));
    }
    if(hair==='long'||hair==='twin'||hair==='bob')P.push({e:[-6,0,-8],r:[13.5,16.4,hair==='long'?20:13],col:strand,cut:q=>q[0]>.34||(!opts.back&&q[2]<-.12&&Math.abs(q[1])<.74)||q[2]<-.96+.05*Math.sin(q[1]*22)});
    if(hair==='swept')chain([[4,-9,16],[14,0,15],[15,11,7]],5.5,2.4);
    if(band){knob(-17.5,3,3,2.4,band);[-1,1].forEach(s=>{for(let k=0;k<12;k++)knob(-18-k*.6,s*2+k*.4*s,2-k*1.1,1.6,band);});if(gh==='hachigane')P.push({e:[1.4,0,5.6],r:[17.4,13,5],col:q=>Math.abs(q[2])>.72||q[0]<.62?null:hash(q[1]*9,0,1)<9?[120,124,130]:[186,192,200]});}
  }
  const seams=(c,n)=>(a)=>Math.abs(((a*n/6.283+50)%1)-.5)>.42?mul(c,.8):c;
  if(hat==='jingasa'){const straw=gh==='sugegasa',iron=gh==='iron_jingasa',c=C3(straw?'#cba75c':L.sideHat||(iron?'#3b474e':opts.hatCol||L.hat||'#343135')),rim=straw?(L.sideHat?C3(L.sideHat):[132,98,54]):iron?[140,154,160]:mul(c,1.55),fn=seams(c,straw?26:9);
    P.push({d:[4.5,25],slope:.95,rad:u=>{const t=(u-4.5)/20.5,r=(32.5)*Math.pow(1-t,1.06)+1.4;return [r,r];},col:(a,u)=>u<6?rim:straw?(Math.floor(u/3)%2?mul(fn(a),.88):fn(a)):fn(a)});P.push({e:[0,0,25],r:[2.2,2.2,2],col:()=>rim});}
  if(['kabuto','kawari','zunari'].includes(hat)&&!(hat==='kabuto'&&isGusoku(L))){const c=C3(L.sideHat||(hat==='zunari'?'#6a7080':opts.hatCol||L.hat||'#333033')),m=artArmor(L)||ARMOR_PARTS.oyoroi,pl=C3(m.plate),lace=C3(m.lace),gold=[222,176,82];
    P.push({e:[-1,0,4.5],r:[19,18.4,18.5],col:q=>{const a=Math.atan2(q[1],q[0]);return q[2]<.12?gold:Math.abs(((a*12/6.283+50)%1)-.5)>.43&&q[2]<.9?mul(c,1.5):c;},cut:q=>q[2]<0});
    for(let k=0;k<4;k++)P.push({d:[-9.5+k*3.6,-6.4+k*3.6],rad:()=>[23-k*1.4,23.5-k*1.5],col:(a,u,e)=>{if(Math.abs(a)<1.02||e<.86)return null;const v=u-(-9.5+k*3.6);return v<.8?gold:v>2.6?mul(pl,1.35):Math.floor(a*9+k)%2?lace:pl;}});
    P.push({d:[4,6],rad:()=>[25,20],slope:1,col:(a,u,e)=>Math.abs(a)<1.15&&e>.7?(u>5.2?gold:mul(c,.85)):null});
    if(hat!=='zunari'){const tall=hat==='kawari'?1.35:1,horn=(s)=>{for(let k=0;k<=26;k++){const t=k/26;P.push({e:[19-t*3,s*(2+Math.sin(t*1.9)*11),9+t*t*19*tall+t*4],r:[1.7,2.9*(1-t*.62),2.4*(1-t*.5)],col:()=>t>.9?[255,240,190]:gold});}};horn(1);horn(-1);P.push({e:[20,0,9.5],r:[2,3.6,3.6],col:()=>[250,222,140]});}
    else P.push({e:[17.6,0,12],r:[2,3,3],col:()=>gold});}
  const px=solid(P,W,H,X0,Y0,yaw,.15);raw._p.d.fill(0);lay(raw,px);const p=artOffset(raw,3,2);
  if(hat&&!['jingasa','kabuto','kawari','zunari'].includes(hat)||hat==='kabuto'&&isGusoku(L)){const s=new ArtPB(raw.w,raw.h);artHeadgear(artOffset(s,3,2),L,hat,opts);if(L.sideHat)dye(s._p.d,C3(L.sideHat));round(s,7);raw.draw(s,0,0);}
  else if(!hat){const s=new ArtPB(raw.w,raw.h);artProgressHead(artOffset(s,3,2),L,hat);round(s,4);raw.draw(s,0,0);}
  if(hat==='jingasa')artMon(p,9.4,6.3,1,gh==='iron_jingasa'?'#c9d4d4':gh==='sugegasa'?'#7a3b2a':ART_MAT.goldL);
  if(opts.back)return raw;
  artFaceDetails(p,L,raw.identity,opts);const s=new ArtPB(raw.w,raw.h),q=artOffset(s,3,2);tacticalHappuri(q,L);artFaceMask(q,L);tetsuMenpo(q,L);round(s,5);raw.draw(s,0,0);return raw;
}
/* ----- bodies: a stack of slices, waist and skirts included ----- */
function torso(orig,L,kind,opts={}){return keepBody(kind+(opts.view||'')+artLookSignature(L),()=>paintTorso(orig,L,kind,opts));}
function paintTorso(orig,L,kind,opts){
  L=artEquipmentLook(L);const part=kind||L.gear&&L.gear.a,a=artArmor(L,kind),W=39,H=24,c=C3(L.cloth||'#35475b'),b=C3(L.band||'#a75237'),ivory=[238,226,196],p=new ArtPB(13,8),back=opts.view==='back',happi=part==='shokunin_happi',hemp=part==='hemp',trim=happi?C3(happiOptions(L).trim):null;
  const pl=a&&C3(a.plate||'#46505c'),lace=a&&C3(a.lace||'#c49958'),steel=a&&a.steel&&!a.tetsu,rows=a&&!happi;
  const P=[{d:[0,24],rad:u=>{const t=u/24,k=u<8?1.08-.12*(u/8):u<17?.96+.16*((u-8)/9):1.12-.42*Math.pow((u-17)/7,2);return [10.4*k,14.2*k];},slope:.12,col:(an,u)=>{const f=Math.abs(an);
    if(u>7.6&&u<10.8)return f<.17&&!back?mul(b,.62):u<8.4?mul(b,.75):b;
    if(rows&&!happi){if(u<7.6&&a.skirt!==false){const g=((an*8/6.283+50)%1);if(g<.1)return mul(c,.6);const v=u%3.6;return v<.8?mul(pl,.6):v>2.8?mul(pl,1.38):Math.floor(an*13)%2?lace:pl;}
      if(u>10.8&&u<20){if(steel)return f<.07?mul(pl,1.35):u>18.6?mul(pl,1.25):pl;const v=(u-10.8)%3.1;return v<.7?mul(pl,.6):v>2.3?mul(pl,1.38):Math.floor(an*12+(u>14?.5:0))%2&&f<1.7?lace:pl;}
      if(u>=20&&f>.45&&f<.8)return lace;}
    if(!back&&u>11){const g=(u-11)*.062;if(f<g*.55)return u>17?mul(C3(L.skin||SKIN[1]),u>21?.74:.9):mul(c,.7);if(f<g*.55+.16)return trim||ivory;}
    if(happi){if(u<2)return trim;if(back&&Math.hypot((an)*9,u-16)<3.4)return trim;}
    if(hemp&&u>10.8)return Math.floor(u)%2^Math.floor(an*11)%2?[186,160,114]:[158,132,90];
    if(u<7.6&&f<.09)return mul(c,.62);return Math.abs(((an*7/6.283+50)%1)-.5)>.45&&u<9?mul(c,.8):c;}}];
  const px=solid(P,W,H,19.4,23.4,1.12,.13);lay(p,px);
  if(!back){if(a)artProgressMon(p,a);tacticalPouches(p,L);if(!happi){limb(p,[[6.9,5],[6.2,7.6]],.55,.45,b);limb(p,[[7.4,5],[8.1,7.4]],.5,.4,mul(b,1.1));p.circle(7.1,4.9,.8,shade(L.band||'#a75237',-.12));}}
  return p;
}
function armLimb(p,sx,sy,hx,hy,cloth,skin,opts={}){
  const wx=hx+.55,wy=hy+.5,dx=wx-sx,dy=wy-sy,len=Math.hypot(dx,dy)||1,bend=opts.bend===undefined?Math.min(1.2,len*.19):opts.bend,ex=sx+dx*.49-dy/len*bend,ey=sy+dy*.49+dx/len*bend,k=opts.slim?.76:1,c=C3(cloth),sk=C3(skin),h=opts.happi,wide=h?1.35:1;
  limb(p,[[ex,ey],[wx,wy]],.95*k,.8*k,sk);limb(p,[[sx,sy],[ex,ey],[lerp(ex,wx,h?.72:.62),lerp(ey,wy,h?.72:.62)]],1.42*k,1.3*k*wide,t=>t>.9?(h?C3(h.trim):mix(c,[255,250,235],.55)):c);
  if(opts.tetsu)tetsuKote(p,sx,sy,hx,hy,opts.tetsu);fist(p,hx,hy,skin,opts.grip);
}
function fist(p,x,y,skin){const c=C3(skin);if(limb(p,[[x+.5,y+.35],[x+.6,y+.6]],.98,.92,c)===false)return;}
function sode(p,x,y,w,h,a,side){const u=under(p);if(!u||a.tetsu)return false;const pl=C3(a.plate),lace=C3(a.lace),W=u.p._p.w,H=u.p._p.h,cx=(x+u.x)*FINE,cy=(y+u.y+.3)*FINE,rx=w*.6*FINE,ry=h*FINE,q=u.p._p;
  for(let j=Math.floor(-ry*.42);j<=ry*.95;j++)for(let i=-Math.ceil(rx);i<=rx;i++){const v=(j+ry*.42)/(ry*1.37),X=i/(rx*(v<.25?.62+v*1.5:1)),px=Math.floor(cx+i),py=Math.floor(cy+j+Math.abs(i)*.16*0);if(Math.abs(X)>1||px<0||py<0||px>=W||py>=H)continue;const r=(v*4.2)%1,row=v*4.2|0,c=a.steel?(r<.16?mul(pl,.7):pl):v<.16?mul(pl,1.3):r<.2?mul(pl,.55):r>.8?[206,164,84]:(Math.floor((i+row*1.5)/2)%2?lace:pl),nx=X*.85,ny=v<.3?-.7+v*2:0;
    q.d[py*W+px]=pack(c,tone(nx,-ny,Math.sqrt(Math.max(0,1-nx*nx-ny*ny)))*(Math.abs(X)>.9||v>.95?.72:1));}return true;}
function legs(p,cx,base,P,pal,lift){const W=x=>x*1.35;P.forEach(([hx,kx,ky,fx],i)=>{const hip=[cx+W(hx),base-4+lift],knee=[cx+W(kx),base-ky*.68],foot=[cx+W(fx),base-.4],c=C3(i?pal.p:pal.P),guard=i?[84,90,98]:[62,66,74];
    limb(p,[knee,[foot[0],foot[1]-.6]],1.12,.95,t=>t>.2&&t<.8?(Math.floor(t*9)%3===0?[176,160,122]:guard):[226,214,186]);
    limb(p,[[foot[0]-.6,foot[1]+.1],[foot[0]+1.7,foot[1]+.35]],1,.72,t=>t>.35&&t<.55?[120,84,54]:i?[206,168,104]:[172,138,84]);
    limb(p,[hip,knee],1.95,1.5,t=>t>.93?mul(c,.7):c);});}
/* ----- horses ----- */
function horse(p,C,oy,nod,tw){const b=C3(C.b),l=C3(C.l),d=C3(C.d),m=C3(C.m),mz=C3(C.mz),dap=C.dapple&&C3(C.dapple),lift=Math.min(0,tw),hy=5+oy+nod;
  limb(p,[[10,15.4+oy],[7.4+tw,17+oy+lift],[5.6+tw,22+oy+lift*2],[4.6+tw,27.5+oy+lift*2]],1.7,.7,(t,nx)=>Math.floor(nx*3+t*9)%3===0?mul(m,1.5):m);
  const spots=dap?[[12,17],[15,20],[18,16],[21,19],[24,16],[27,20],[15,23],[20,22],[25,23],[11,20],[30,17]]:[];
  blob(p,[[14,18.3+oy,5.8,5.7,5],[20.5,18.9+oy,11,5.7,5],[29,18.6+oy,5.4,5.6,5],[30.4,14.6+oy+nod*.3,4.6,5,4],[32.6,11.6+oy+nod*.6,3.9,4.6,3.6],[34.4,8.8+oy+nod,3.7,3.9,3.4],[37,9.2+oy+nod,3.6,3.1,3.2],[39.6,10.9+oy+nod,3.1,2.5,2.7],[41.4,12+oy+nod,2.1,1.9,2.3]],(x,y)=>{const Y=y-oy;
    if(C.blaze&&x>37.5&&Y-nod<8.8+(x-37)*.8)return C3(C.blaze);if(x>40.3-(Y-nod-10)*.3&&Y-nod>9.6)return mz;if(dap&&spots.some(([a,b])=>{const e=Math.hypot(x-a-.5,Y-b-.5);return e<1.25&&e>.35;}))return dap;if(C.stripe&&Y<14.1&&x>10&&x<26)return C3(C.stripe);
    return Y>22.4&&x>11&&x<29?mix(b,d,.55):Y<14.6&&x<27?mix(b,l,.5):b;},4);
  // ears, mane in locks, eye, nostril
  [[33.4,6.2],[35.4,5.8]].forEach(([x,y],i)=>limb(p,[[x,y+oy+nod+.6],[x-.3+i*.3,y+oy+nod-2.4]],1,.3,i?b:mul(b,.8)));
  for(let i=0;i<7;i++){const t=i/6,x=lerp(25.4,33.8,t),y=lerp(13.8,5.6,t)+oy+nod*t;limb(p,[[x,y],[x-1.6,y+1.4],[x-1.2-(i%2)*.7,y+4.6-t]],1.25,.45,i%2?mul(m,1.35):m);}limb(p,[[34.6,5+oy+nod],[36.8,6.6+oy+nod],[37.4,8.4+oy+nod]],.9,.4,m);
  p.ellipse(38.1,9.1+oy+nod,.75,.95,'#1f1614');p.rect(37.7,8.4+oy+nod,.4,.4,'#fff0cf');p.ellipse(42.2,11.6+oy+nod,.42,.5,'#3e2a26');p.line(40.6,13.4+oy+nod,42.4,13.3+oy+nod,shade(C.mz,-.4));}
function horseLeg(p,C,L,near,oy){const [sx,sy,kx,ky,hx,hy]=L,k=ky+(ky<31?oy:0),f=near?1:.66,b=mul(C3(C.b),f),low=mul(C3(C.points||shade(C.b,-.1)),f),sock=C.sock&&near?C3(C.sock):null;
  limb(p,[[kx+.5,k],[hx+.9,hy-1]],1.3,1.05,t=>sock&&t>.55?sock:low);limb(p,[[hx+.8,hy-.4],[hx+1.2,hy+.4]],1.3,1.35,[54,44,44].map(v=>v*f));limb(p,[[sx+.5,sy+oy],[kx+.5,k]],2.35,1.4,b);}

/* Armour for horses: laced plates over rump, chest and neck, and a mask. */
function barding(p,kind,oy,hx,hy,nod){const red=kind==='oyoroi',P=red?[184,54,44]:[62,78,128],R=red?[226,184,84]:[176,186,202],D=mul(P,.55),L=red?[226,184,84]:[206,74,50],scales=(x,y)=>{const r=((y+40)/1.9)%1;return r<.16?D:r>.8?R:Math.floor((x+Math.floor((y+40)/1.9)*.5)*1.6)%3?P:L;};
  blob(p,[[12.6,18+oy,4.9,6.2,3],[11.6,21+oy,3.4,3.6,2.4]],scales);blob(p,[[30.4,18.4+oy,4,5.6,3],[31,21.6+oy,3,3,2.4]],scales);
  for(let i=0;i<7;i++){const t=i/6,x=lerp(26.2,34,t),y=lerp(14.6,6.6,t)+oy+nod*t;limb(p,[[x-.7,y-.9],[x+1.4,y+1.9]],1.25,1.05,k=>k<.2||k>.86?R:i%2?P:L);}
  const h=(a,b)=>[hx+a,hy+b],face=red?[46,40,54]:[186,194,208];limb(p,[h(1.6,3.2),h(4,4.4),h(6.4,6.4),h(7.6,7.8)],1.55,1.05,(t,nx,ny)=>t<.08||t>.93?(red?R:P):Math.abs(ny)>.72?mul(face,.7):face);
  p.ellipse(hx+4.1,hy+5.1,.95,1.05,red?'#e0b54a':'#5c6474');p.ellipse(hx+4.1,hy+5.1,.6,.75,red?'#ff6a4a':'#1f1614');
  if(red){limb(p,[h(2.6,2.6),h(3,0),h(4.2,-1.6)],.7,.25,R);limb(p,[h(4.2,3.4),h(5.2,1.2),h(6.6,.2)],.65,.25,R);for(let i=0;i<3;i++)p.ellipse(hx+5.8+i*.9,hy+9-i*.1,.32,.5,'#f2d27a');}else limb(p,[h(2.2,3.6),h(4.6,3.2)],.5,.5,L);}

/* The same head or body is asked for in every pose: draw it once, share it (read only). */
function keeper(cap){const m=new Map();return (key,make)=>{let v=m.get(key);if(v){m.delete(key);m.set(key,v);return v;}v=make();m.set(key,v);if(m.size>cap)m.delete(m.keys().next().value);return v;};}
const keepHead=keeper(360),keepBody=keeper(240);
