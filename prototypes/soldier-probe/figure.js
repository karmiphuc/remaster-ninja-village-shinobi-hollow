/* Jointed soldiers drawn in code. The body plan (joints, two-bone limbs, key poses) follows art/characters.html of
   Susuki (MIT, Baylel Games; see ../susuki-village/SUSUKI-LICENSE.txt). Space: x = his right, y = ahead, z = up,
   one unit = one game pixel, feet on z 0. A pose is a handful of numbers, so one motion serves every costume. */
const Fig=(()=>{
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.sqrt(dot(a,a)),norm=a=>mul(a,1/(len(a)||1)),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const yaw=(p,a)=>{const c=Math.cos(a),s=Math.sin(a);return [p[0]*c+p[1]*s,-p[0]*s+p[1]*c,p[2]];},pitch=(p,a)=>{const c=Math.cos(a),s=Math.sin(a);return [p[0],p[1]*c+p[2]*s,-p[1]*s+p[2]*c];};
const mixKey=(a,b,t)=>{const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const x=a[k]??REST[k]??b[k],y=b[k]??REST[k]??a[k];o[k]=typeof x==='number'&&typeof y==='number'?lerp(x,y,t):Array.isArray(x)&&Array.isArray(y)&&typeof x[0]==='number'?x.map((v,i)=>lerp(v,y[i],t)):t<.5?a[k]:b[k];}return o;};
/* keys: [time, pose] pairs; ease: how each step is entered */
const track=(keys,t)=>{if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){const [t0,a]=keys[i-1],[t1,b,e]=keys[i];let u=(t-t0)/(t1-t0);u=e==='hit'?1-(1-u)**3:e==='in'?u*u:u*u*(3-2*u);return mixKey(a,b,u);}return keys[keys.length-1][1];};
const joint=(a,b,l1,l2,pole)=>{const ab=sub(b,a),d=clamp(len(ab),.01,l1+l2-.01),n=norm(ab),al=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-al*al)),pp=norm(sub(pole,mul(n,dot(pole,n))));return add(add(a,mul(n,al)),mul(pp,h));};
const HIP=10.2,REST={root:[0,0,0],lean:0,side:0,twist:0,pitch:0,shift:[0,0,0],hand:[3.6,-.6,3.4],dir:[0,1,.12],handR:null,handL:null,footR:[2.2,-1.8,0],footL:[-2.2,2,0],head:0,turn:0,grip:7,held:1,face:'calm',draw:0,flag:0,kneel:0};
const C=h=>Array.isArray(h)?h:[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],sh=(c,f)=>C(c).map(v=>clamp(v*f,0,255));

/* The body is drawn at SMALL of its size under today's own head picture, so weapons are made longer to match. */
const SMALL=.66;
function build(look,pose){
 const big=look.chibi?1/SMALL*.8:1,fat=look.chibi?1.22:1;
 const P={...REST,...pose},pr=[],hip=[P.root[0],P.root[1],HIP+P.root[2]];
 const whole=p=>add(pitch(p,P.pitch),P.shift),wd=v=>pitch(v,P.pitch),tilt=v=>{const c=Math.cos(P.side),s=Math.sin(P.side);v=pitch(v,P.lean);return [v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];};
 const up=p=>whole(add(tilt(yaw(p,P.twist)),hip)),ud=v=>wd(tilt(yaw(v,P.twist))),ln=p=>whole(add(tilt(p),hip)),ld=v=>wd(tilt(v)),axes=f=>[f([1,0,0]),f([0,1,0]),f([0,0,1])];
 const ell=(c,ax,r,col,o)=>pr.push({k:'e',c,ax,r,col:typeof col==='function'?col:C(col),...o}),cap=(a,b,ra,rb,col,o)=>pr.push({k:'c',a,b,ra,rb,col:typeof col==='function'?col:C(col),...o}),lathe=(c,ax,h,R,col)=>pr.push({k:'l',c,ax,h,R,col});
 const aimd=v=>wd(pitch(v,P.lean*.12));// a weapon keeps its line when he leans
 const cl=C(look.cloth),skin=C(look.skin),plate=C(look.plate),lace=C(look.lace),dark=[34,30,34],hakama=C(look.hakama||'#5b5568'),wrap=C(look.wrap||'#d8ccb0'),wood=[126,82,46];
 // head: today's picture when the look asks for it
 const hd=v=>ud(pitch(yaw(v,P.turn),P.head)),hc=up([0,.8,12.5]),hp=v=>add(hc,hd(v)),ha=axes(hd);
 pr.neck={p:up([0,.2,8.6]),u:hd([0,0,1])};pr.face=P.face||'calm';pr.tip=Math.min(1,Math.abs(P.pitch)/.5);pr.noHat=!!P.noHat;pr.down=Math.abs(P.pitch)>1;
 if(!look.chibi){
 ell(hc,ha,[3.25,3.2,3.5],skin);ell(hp([0,-1,.9]),ha,[3.4,3,3.3],look.hair||'#2a211e');ell(hp([0,3.25,-.5]),ha,[.55,.6,.6],sh(skin,1.06));
 for(const s of [-1,1]){const y=2.75,z=.35;
  if(P.face==='shut')cap(hp([s*.75,y+.25,z-.1]),hp([s*2,y-.1,z+.1]),.3,.3,dark,{flat:1});else{ell(hp([s*1.35,y+(P.face==='wide'?.2:.05),z]),ha,[.55,.5,P.face==='wide'?1.05:.8],dark,{flat:1});if(P.face==='wide')ell(hp([s*1.25,y+.62,z+.35]),ha,[.25,.2,.3],'#ffffff',{flat:1});}
  if(P.face!=='calm')cap(hp([s*.7,y+.4,z+(P.face==='fierce'?1:1.6)]),hp([s*2.2,y-.1,z+(P.face==='fierce'?1.7:1.2)]),.28,.28,dark,{flat:1});}
 if(P.face==='fierce'||P.face==='wide')ell(hp([0,3,-1.75]),ha,[.8,.4,.65],[92,34,32],{flat:1});
 if(look.scarf)lathe(up([0,.3,8.6]),axes(ud),2.1,u=>[2.9+.5*Math.sin(u*3),2.7],()=>C(look.scarf));
 if(!P.noHat){const t=v=>hd(pitch(v,.06)),hat=C(look.hat||'#3a3640');if(look.hatKind==='wrap'){ell(hp([0,-.3,1.6]),ha,[3.7,3.65,2.7],(q)=>q[2]>-.25&&q[2]<.3?C(look.band):hat);cap(hp([.4,-3.4,1.4]),hp([1.4,-5.4,-1.2+(P.flag||0)]),.75,.45,look.band);}
  else{lathe(hp([0,-.1,1.5]),axes(t),3.7,u=>{const r=6.3*Math.pow(1-u/3.75,.8)+.25;return [r,r];},(an,u)=>u<.42?C(look.band):Math.abs(an-Math.PI/2)<.3&&u>.75&&u<1.95?[226,184,84]:Math.abs(((an*8/6.283+50)%1)-.5)>.45?sh(hat,.82):hat);
   cap(hp([2.9,1.2,.6]),hp([.9,2.5,-3]),.24,.24,look.band,{flat:1});cap(hp([-2.9,1.2,.6]),hp([-.9,2.5,-3]),.24,.24,look.band,{flat:1});}}
 }
 // trunk: cuirass in laced rows, then hanging skirt plates
 const ta=axes(ud);
 lathe(up([0,0,.4]),ta,8.4,u=>{const k=u<1.2?.93+.05*u:u<6?1+.07*Math.sin((u-1)/5*3.1):1.02-.13*(u-6);return [4*k,2.95*k];},(an,u)=>{if(u<1.1)return C(look.sash);if(u>7.3)return cl;const row=(u-1.1)%1.55;return row<.42?lace:Math.abs(((an*7/6.283+50)%1)-.5)>.44?sh(plate,.78):plate;});
 for(const s of [-1,1])cap(up([s*2.5,2,8.3]),up([s*2.6,-1.4,8.5]),.75,.75,plate);
 const sway=P.flag*.12;for(let i=0;i<7;i++){const a=(i+.5)/7*Math.PI*2,x=Math.cos(a),y=Math.sin(a),a0=up([x*3.5,y*2.6,.7]),b0=up([x*4.5,y*3.4-Math.abs(sway),-1.9]);cap(a0,b0,1.2,1.35,t=>{const q=t%.34;return q<.1?lace:plate;});}
 // legs
 for(const s of [1,-1]){const f=s>0?P.footR:P.footL,h=whole([hip[0]+s*1.9,hip[1],hip[2]-.2]),toe=f[3]||0,an=whole(add([f[0],f[1],f[2]],[0,-.2,1.3])),kn=joint(h,an,5.4,5.4,wd([s*.3,1,.15]));
  cap(h,kn,2.05*fat,1.7*fat,hakama);cap(kn,add(kn,mul(sub(an,kn),.3)),1.75*fat,1.5*fat,hakama);cap(add(kn,mul(sub(an,kn),.3)),an,1.4*fat,1.15*fat,t=>Math.floor(t*4.4)%2?sh(wrap,.84):wrap);
  const fd=v=>wd(pitch(v,-toe));cap(add(an,fd([0,-.5,-.5])),add(an,fd([0,1.7,-.65])),1.05*fat,.95*fat,look.foot||'#6d4a2c');}
 // weapon first: the hands follow it
 const w=P.held?look.weapon:null,d=norm(P.dir),H=P.hand;let hr=P.handR?ln(P.handR):null,hl=P.handL?ln(P.handL):null;
 if(w==='spear'){const L=31*(look.chibi?1.36:1),butt=look.chibi?3.2:5,a=ln(H),v=aimd(d),b=add(a,mul(v,-butt)),at=s=>add(b,mul(v,s));hr=hr||a;hl=hl||at(butt+P.grip);cap(at(0),at(L-5),.52*big,.48*big,t=>t<.03||Math.abs(t-.72)<.02?[40,34,38]:t>.93?C(look.band):[150,58,44],{thin:1});cap(at(L-5),at(L-4.4),.85*big,.8*big,[196,160,80]);cap(at(L-4.4),at(L-1.6),.78*big,.62*big,[214,222,232],{hi:1});cap(at(L-1.6),at(L+.4),.6*big,.15,[244,248,252],{hi:1});}
 if(w==='gun'){const a=ln(H),v=aimd(d),up1=norm(sub(aimd([0,0,1]),mul(v,dot(v,aimd([0,0,1]))))),G=look.chibi?1.25:1,at=(s,z=0)=>add(add(a,mul(v,s*G)),mul(up1,z*G));hr=hr||a;hl=hl||at(P.grip);cap(at(-4.2,-1.1),at(-1,0),1.15,.8,wood);cap(at(-1,0),at(10.5,.1),.75,.6,wood);cap(at(-.4,.75),at(14.5,.75),.5,.45,[84,92,104],{hi:1});for(const s of [3,7.5])cap(at(s,.2),at(s+.3,.2),.95,.95,[196,160,80]);cap(at(14.2,.75),at(14.9,.75),.68,.68,[60,64,74]);cap(at(1.4,1.3),at(2.2,2.1),.35,.3,[230,96,50],{flat:1});pr.muzzle=at(15.2,.75);}
 if(w==='bow'){const a=ln(H),v=aimd(d),u1=norm(sub(aimd([0,0,1]),mul(v,dot(v,aimd([0,0,1]))))),pull=P.draw*7.2,bend=P.draw*1.4,pt=s=>add(add(a,mul(u1,s*(look.chibi?1.4:1))),mul(v,-Math.pow(Math.abs(s-(s>0?1:-1)*0)/(s>0?11:7),2)*(2.2+bend)+.4));
  let q=pt(-7);for(let i=1;i<=12;i++){const s=-7+i*1.5,n=pt(s);cap(q,n,.52*big,.52*big,i%4===0?C(look.band):[112,58,38]);q=n;}
  const nock=add(add(a,mul(v,-2.1-pull)),mul(u1,.3));cap(pt(11),nock,.22,.22,[236,230,214],{flat:1});cap(nock,pt(-7),.22,.22,[236,230,214],{flat:1});hl=a;hr=hr||nock;
  if(P.arrow){cap(nock,add(nock,mul(v,11)),.27,.27,[214,186,128],{flat:1});cap(add(nock,mul(v,11)),add(nock,mul(v,12.3)),.5,.12,[232,238,244],{flat:1});cap(add(nock,mul(v,.4)),add(nock,mul(v,2.2)),.62,.4,[240,236,224],{flat:1});}}
 if(look.weapon==='bow'){cap(up([1.8,-3.6,3]),up([-1.6,-4,9.6]),1.35,1.45,t=>t>.86?[196,160,80]:[96,52,40]);for(let i=0;i<4;i++)cap(up([-1.7+i*.45-.5,-4+i*.25-.4,9.6]),up([-2.4+i*.5-.5,-4.2+i*.25-.4,12]),.5,.6,[240,236,224]);}
 hr=hr||ln([4.8,1,1.6]);hl=hl||ln([-4.8,1,1.6]);
 for(const s of [1,-1]){const S=up([s*4,0,7.7]);let h=s>0?hr:hl;const r=sub(h,S),D=len(r);const al=look.chibi?4.9:4.3;if(D>al*2-.2)h=add(S,mul(r,(al*2-.2)/D));const el=joint(S,h,al,al,ld([s*.8,-.6,-1]));cap(S,el,1.55*fat,1.45*fat,cl);cap(el,h,1.4,1.1,t=>t>.35&&t<.82?(Math.floor(t*9)%2?sh(plate,.9):plate):cl);ell(h,axes(ld),[1.3*fat*1.1,1.3*fat*1.1,1.3*fat*1.1],skin);
  const so=S;cap(add(so,ud([s*.7,.1,.3])),add(so,ud([s*1.5,.1,-3])),1.5,1.7,t=>t%.36<.11?lace:plate);}
 // back flag
 if(look.flag&&!P.noFlag){const b=up([0,-3.2,2]),t=up([0,-3.8,19.5]);cap(b,t,.38,.36,[104,66,40]);pr.push({k:'q',o:t,u:add(ud([0,-6,0]),[0,0,0]),v:ud([0,-.6,-9.5]),wave:P.flag,col:(a,c)=>c<.08||c>.93?sh(look.flag,.75):Math.hypot((a-.5)*6,(c-.42)*9.5)<1.75?(Math.hypot((a-.5)*6,(c-.42)*9.5)<.7?C(look.flag):[244,240,226]):c>.74&&c<.8?[244,240,226]:C(look.flag)});cap(t,add(t,ud([0,-6.2,0])),.34,.34,[104,66,40]);}
 return pr;
}

/* Draw into a W x H grid; (X0,Y0) is where the point between his feet lands. S: dots per unit. */
function paint(pr,W,H,X0,Y0,o={}){
 const S=(o.S||3)*(o.head?SMALL:1),a=o.yaw??1.12,t=o.tilt??.26,sa=Math.sin(a),ca=Math.cos(a),st=Math.sin(t),ct=Math.cos(t),L=norm([-.5,.72,.5]);
 const R=[-ca,sa,0],U=[-sa*st,-ca*st,ct],D=[sa*ct,ca*ct,st],cam=p=>[dot(p,R),dot(p,U),dot(p,D)],zb=new Float32Array(W*H).fill(-1e9),out=new Uint32Array(W*H);
 const put=(x,y,z,c,n,q)=>{if(x<0||y<0||x>=W||y>=H)return;const i=y*W+x;if(z<=zb[i])return;zb[i]=z;let f=1;if(!q.flat){const l=n[0]*L[0]+n[1]*L[1]+n[2]*L[2];f=l>.86?(q.hi?1.35:1.24):l>.5?1.1:l>.1?.95:l>-.25?.76:.6;}out[i]=(255<<24|Math.min(255,c[2]*f)<<16|Math.min(255,c[1]*f)<<8|Math.min(255,c[0]*f))>>>0;};
 const box=(c,r,fnc)=>{const x0=Math.floor(X0+(c[0]-r)*S),x1=Math.ceil(X0+(c[0]+r)*S),y0=Math.floor(Y0-(c[1]+r)*S),y1=Math.ceil(Y0-(c[1]-r)*S);for(let y=Math.max(0,y0);y<=Math.min(H-1,y1);y++)for(let x=Math.max(0,x0);x<=Math.min(W-1,x1);x++)fnc(x,y,(x+.5-X0)/S-c[0],(Y0-y-.5)/S-c[1]);};
 for(const q of pr){
  if(q.k==='c'){const A=cam(q.a),B=cam(q.b),l=Math.hypot(...sub(B,A)),n=Math.max(1,Math.ceil(l*S*(q.thin?1:.75)));for(let i=0;i<=n;i++){const u=i/n,c=[lerp(A[0],B[0],u),lerp(A[1],B[1],u),lerp(A[2],B[2],u)],r=Math.max(lerp(q.ra,q.rb,u),.5/S),col=typeof q.col==='function'?q.col(u):q.col;box(c,r,(x,y,dx,dy)=>{const k=r*r-dx*dx-dy*dy;if(k<0)return;const z=Math.sqrt(k);put(x,y,c[2]+z,col,[dx/r,dy/r,z/r],q);});}}
  else if(q.k==='e'){const c=cam(q.c),ax=q.ax.map(cam),r=q.r,m=Math.max(...r);box(c,m,(x,y,dx,dy)=>{let AA=0,BB=0,CC=-1;const p=[],e=[];for(let i=0;i<3;i++){p[i]=(dx*ax[i][0]+dy*ax[i][1])/r[i];e[i]=ax[i][2]/r[i];AA+=e[i]*e[i];BB+=p[i]*e[i];CC+=p[i]*p[i];}const k=BB*BB-AA*CC;if(k<0)return;const z=(-BB+Math.sqrt(k))/AA,g=p.map((v,i)=>v+e[i]*z),n=norm([0,1,2].map(j=>g[0]/r[0]*ax[0][j]+g[1]/r[1]*ax[1][j]+g[2]/r[2]*ax[2][j]));put(x,y,c[2]+z,typeof q.col==='function'?q.col(g):q.col,n,q);});}
  else if(q.k==='l'){const c0=cam(q.c),ax=q.ax.map(cam),az=ax[2],flat=Math.abs(az[2])<.12,step=1/S*.9,n=Math.ceil(q.h/step);
   for(let i=0;i<=n;i++){const u=i/n*q.h,rr=q.R(u),r2=q.R(Math.min(q.h,u+.1)),sl=-(r2[0]-rr[0])/.1,c=add(c0,mul(az,u)),m=Math.max(rr[0],rr[1]);
    const hit=(x,y,p)=>{const X=dot(p,ax[0])/rr[0],Y=dot(p,ax[1])/rr[1],k=X*X+Y*Y;if(k>1)return;const nn=norm(k<.7?az:add(add(mul(ax[0],X/rr[0]*m),mul(ax[1],Y/rr[1]*m)),mul(az,clamp(sl,-1.2,2.4))));put(x,y,c[2]+p[2],q.col(Math.atan2(Y,X),u,Math.sqrt(k)),nn,q);};
    if(!flat)box(c,m,(x,y,dx,dy)=>hit(x,y,[dx,dy,-(dx*az[0]+dy*az[1])/az[2]]));
    else for(let j=0;j<44;j++){const g=j/44*6.283,p=add(mul(ax[0],Math.cos(g)*rr[0]*.98),mul(ax[1],Math.sin(g)*rr[1]*.98));for(let e=0;e<2;e++)hit(Math.floor(X0+(c[0]+p[0])*S)+e,Math.floor(Y0-(c[1]+p[1])*S),p);}}}
  else if(q.k==='q'){const O=cam(q.o),u=cam(q.u),v=cam(q.v),nu=Math.ceil(len(u)*S*1.3),nv=Math.ceil(len(v)*S*1.3);for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const a1=i/nu,b1=j/nv,w=Math.sin(a1*4.5+b1*2+q.wave*2.4)*.5*a1,p=add(add(O,mul(u,a1)),mul(v,b1));put(Math.floor(X0+(p[0]+w*.4)*S),Math.floor(Y0-(p[1]+w)*S),p[2]+w,q.col(a1,b1),norm([Math.cos(a1*4.5+b1*2+q.wave*2.4)*.55-.3,.55,.7]),q);}}
 }
 // today's head: turned about the neck, in front of the trunk and behind a raised near arm
 if(o.head&&pr.neck){const n=cam(pr.neck.p),u=cam(pr.neck.u),an=clamp(Math.atan2(u[0],u[1]),-1.7,1.7)*(.6+.4*pr.tip),c=Math.cos(an),s=Math.sin(an),h=o.head,m=Math.ceil(Math.hypot(h.w,h.h)),nx=X0+n[0]*S,ny=Y0-n[1]*S,z=n[2]+2.6;
  for(let y=-m;y<=m;y++)for(let x=-m;x<=m;x++){const X=Math.round(nx)+x,Y=Math.round(ny)+y;if(X<0||Y<0||X>=W||Y>=H)continue;const hx=Math.floor(x*c+y*s+h.ax+.5),hy=Math.floor(-x*s+y*c+h.ay+.5);if(hx<0||hy<0||hx>=h.w||hy>=h.h)continue;const v=h.d[hy*h.w+hx],i=Y*W+X;if(!(v>>>24)||z<=zb[i])continue;zb[i]=z;out[i]=v;}}
 // a darker line where a nearer part crosses a farther one
 const fin=out.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!out[i])continue;for(const j of [i-1,i+1,i-W,i+W])if(out[j]&&zb[j]-zb[i]>1.7){const v=out[i];fin[i]=(255<<24|((v>>>16&255)*.52|0)<<16|((v>>>8&255)*.5|0)<<8|(v&255)*.54|0)>>>0;break;}}
 if(o.line!==false)for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!out[i]&&(out[i-1]||out[i+1]||out[i-W]||out[i+W]))fin[i]=(255<<24|27<<16|27<<8|37)>>>0;}
 return fin;
}
return {build,paint,track,mixKey,REST,HIP};
})();
if(typeof module!=='undefined')module.exports=Fig;
