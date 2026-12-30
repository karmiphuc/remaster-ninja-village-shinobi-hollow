/* Rank and file on foot: one jointed body under the game's own heads and weapons. The body plan (joints, two-bone limbs, key
   poses) follows art/characters.html of Susuki (MIT). Stances and blows follow the code-sculpted-armies kit (its MOTION.md):
   side-on, feet wide, knees bent, weight back, then the rear leg drives. Body space: x = his right, y = ahead, z = up, one
   unit = one figure pixel, feet on z 0. Heroes, riders and duels keep their own painters. */
const TROOPS=(()=>{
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
const SMALL=.66,YAW=1.12,TILT=.26;
function build(look,pose){
 const fat=1.22;
 const P={...REST,...pose},pr=[],hip=[P.root[0],P.root[1],HIP+P.root[2]];
 const whole=p=>add(pitch(p,P.pitch),P.shift),wd=v=>pitch(v,P.pitch),tilt=v=>{const c=Math.cos(P.side),s=Math.sin(P.side);v=pitch(v,P.lean);return [v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];};
 const up=p=>whole(add(tilt(yaw(p,P.twist)),hip)),ud=v=>wd(tilt(yaw(v,P.twist))),ln=p=>whole(add(tilt(p),hip)),ld=v=>wd(tilt(v)),axes=f=>[f([1,0,0]),f([0,1,0]),f([0,0,1])];
 const ell=(c,ax,r,col,o)=>pr.push({k:'e',c,ax,r,col:typeof col==='function'?col:C(col),...o}),cap=(a,b,ra,rb,col,o)=>pr.push({k:'c',a,b,ra,rb,col:typeof col==='function'?col:C(col),...o}),lathe=(c,ax,h,R,col)=>pr.push({k:'l',c,ax,h,R,col});
 const aimd=v=>wd(pitch(v,P.lean*.12));// a weapon keeps its line when he leans
 const cl=C(look.cloth),skin=C(look.skin),plate=C(look.plate),lace=C(look.lace),dark=[34,30,34],hakama=C(look.hakama||'#5b5568'),wrap=C(look.wrap||'#d8ccb0'),wood=[126,82,46];
 const hd=v=>ud(pitch(yaw(v,P.turn),P.head));
 pr.neck={p:up([0,.2,8.6]),u:hd([0,0,1])};pr.face=P.face||'calm';pr.tip=Math.min(1,Math.abs(P.pitch)/.5);pr.noHat=!!P.noHat;pr.down=Math.abs(P.pitch)>1;
 // trunk: cuirass in laced rows, then hanging skirt plates
 const ta=axes(ud);
 lathe(up([0,0,.4]),ta,8.4,u=>{const k=u<1.2?.93+.05*u:u<6?1+.07*Math.sin((u-1)/5*3.1):1.02-.13*(u-6);return [4*k,2.95*k];},(an,u)=>{if(u<1.1)return C(look.sash);if(u>7.3||!look.armour)return cl;if(look.armour==='steel')return plate;if(look.armour==='mail')return (Math.floor(u*2.4)+Math.floor((an+7)*2.6))%2?plate:sh(plate,.8);const row=(u-1.1)%1.55;return row<.42?lace:Math.abs(((an*7/6.283+50)%1)-.5)>.44?sh(plate,.78):plate;});
 if(look.armour)for(const s of [-1,1])cap(up([s*2.5,2,8.3]),up([s*2.6,-1.4,8.5]),.75,.75,plate);
 const sway=P.flag*.12;for(let i=0;i<7;i++){const a=(i+.5)/7*Math.PI*2,x=Math.cos(a),y=Math.sin(a),a0=up([x*3.5,y*2.6,.7]),b0=up([x*4.5,y*3.4-Math.abs(sway),-1.9]);cap(a0,b0,1.2,1.35,t=>{if(!look.skirt)return sh(cl,i%2?.86:.96);const q=t%.34;return q<.1?lace:plate;});}
 // legs
 for(const s of [1,-1]){const f=s>0?P.footR:P.footL,h=whole([hip[0]+s*1.9,hip[1],hip[2]-.2]),toe=f[3]||0,an=whole(add([f[0],f[1],f[2]],[0,-.2,1.3])),kn=joint(h,an,5.4,5.4,wd([s*.3,1,.15]));
  cap(h,kn,2.05*fat,1.7*fat,hakama);cap(kn,add(kn,mul(sub(an,kn),.3)),1.75*fat,1.5*fat,hakama);cap(add(kn,mul(sub(an,kn),.3)),an,1.4*fat,1.15*fat,t=>Math.floor(t*4.4)%2?sh(wrap,.84):wrap);
  const fd=v=>wd(pitch(v,-toe));cap(add(an,fd([0,-.5,-.5])),add(an,fd([0,1.7,-.65])),1.05*fat,.95*fat,look.foot||'#6d4a2c');}
 // weapon first: the hands follow it. The game's own weapon picture is laid along this line afterwards (see arms()).
 const w=P.held?look.weapon:null,d=norm(P.dir),H=P.hand;let hr=P.handR?ln(P.handR):null,hl=P.handL?ln(P.handL):null;
 if(w){const a=ln(H),v=aimd(d);let q=null;
  if(w==='spear'){hr=hr||a;hl=hl||add(a,mul(v,P.grip));}
  else if(w==='sword'){hr=hr||a;hl=hl||add(a,mul(v,-2.9));}
  else if(w==='gun'){hr=hr||a;hl=hl||add(a,mul(v,P.grip));}
  else{q=add(a,mul(v,-2.1-P.draw*7.2));hl=a;hr=hr||q;}
  pr.arm={a,v,nock:q,draw:P.draw,arrow:P.arrow};}
 if(look.weapon==='bow'){cap(up([1.8,-3.6,3]),up([-1.6,-4,9.6]),1.35,1.45,t=>t>.86?[196,160,80]:[96,52,40]);for(let i=0;i<4;i++)cap(up([-1.7+i*.45-.5,-4+i*.25-.4,9.6]),up([-2.4+i*.5-.5,-4.2+i*.25-.4,12]),.5,.6,[240,236,224]);}
 hr=hr||ln([4.8,1,1.6]);hl=hl||ln([-4.8,1,1.6]);
 for(const s of [1,-1]){const S=up([s*4,0,7.7]);let h=s>0?hr:hl;const r=sub(h,S),D=len(r);const al=4.9;if(D>al*2-.2)h=add(S,mul(r,(al*2-.2)/D));(pr.hands||=[]).push(h);const el=joint(S,h,al,al,ld([s*.8,-.6,-1]));cap(S,el,1.55*fat,1.45*fat,cl);cap(el,h,1.4,1.1,t=>t>.35&&t<.82?(Math.floor(t*9)%2?sh(plate,.9):plate):cl);ell(h,axes(ld),[1.3*fat*1.1,1.3*fat*1.1,1.3*fat*1.1],skin);
  if(look.sode){const k=look.sode,so=S;cap(add(so,ud([s*.7,.1,.3])),add(so,ud([s*1.5,.1,-3*k])),1.5*k,1.7*k,t=>look.armour==='steel'?plate:t%.36<.11?lace:plate);}}
 return pr;
}

/* Draw into a W x H grid; (X0,Y0) is where the point between his feet lands. S: dots per unit. */
function paint(pr,W,H,X0,Y0,o={}){
 const S=3*SMALL,a=YAW,t=TILT,sa=Math.sin(a),ca=Math.cos(a),st=Math.sin(t),ct=Math.cos(t),L=norm([-.5,.72,.5]);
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
 }
 // today's head: turned about the neck, in front of the trunk and behind a raised near arm
 if(o.head&&pr.neck){const n=cam(pr.neck.p),u=cam(pr.neck.u),an=clamp(Math.atan2(u[0],u[1]),-1.7,1.7)*(.6+.4*pr.tip),c=Math.cos(an),s=Math.sin(an),h=o.head,m=Math.ceil(Math.hypot(h.w,h.h)),nx=X0+n[0]*S,ny=Y0-n[1]*S,z=n[2]+2.6;
  for(let y=-m;y<=m;y++)for(let x=-m;x<=m;x++){const X=Math.round(nx)+x,Y=Math.round(ny)+y;if(X<0||Y<0||X>=W||Y>=H)continue;const hx=Math.floor(x*c+y*s+h.ax+.5),hy=Math.floor(-x*s+y*c+h.ay+.5);if(hx<0||hy<0||hx>=h.w||hy>=h.h)continue;const v=h.d[hy*h.w+hx],i=Y*W+X;if(!(v>>>24)||z<=zb[i])continue;zb[i]=z;out[i]=v;}}
 for(const l of o.layers||[]){const d=l.d;for(let i=0;i<d.length;i++){const v=d[i];if(!(v>>>24))continue;const z=l.z(i%W,i/W|0);if(z<=zb[i])continue;zb[i]=z;out[i]=v;}}
 // a darker line where a nearer part crosses a farther one
 const fin=out.slice();for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(!out[i])continue;for(const j of [i-1,i+1,i-W,i+W])if(out[j]&&zb[j]-zb[i]>1.7){const v=out[i];fin[i]=(255<<24|((v>>>16&255)*.52|0)<<16|((v>>>8&255)*.5|0)<<8|(v&255)*.54|0)>>>0;break;}}
 return fin;
}
return {build,paint,track,SMALL,YAW,TILT};
})();
/* Motions as key poses: [second, pose, how it is entered]. Anything left out rests. */
const Moves=(()=>{
const T=Math.PI*2,step=(ph,s,reach,lift,w=2.1)=>{const h=Math.max(0,-lift*Math.sin(ph));return [s*w,reach*Math.cos(ph),h,h*.12*(Math.cos(ph)<0?-1:1)];};
/* Stances and blows follow Karmi's own code-sculpted-armies kit (its MOTION.md and spear, bow and gun tables): side-on, feet
   wide, knees bent; rear hand at the hip near the butt, front hand far forward; weight goes back, then the rear leg drives. */
const W0={footR:[2.8,-5.4,0],footL:[-2.2,5,0]};
const g={...W0,hand:[5.4,-5,1.6],dir:[-.16,1,.13],grip:10,twist:.85,lean:.06,root:[0,-.3,-.7],vh:[4.6,.6,4.4],vd:[0,.85,.75]};// spear on guard; vh, vd: how he raises it when they have won
const loop=(dur,f)=>({dur,loop:true,pose:t=>f(t/dur*T)}),once=(dur,keys)=>({dur,pose:t=>Fig.track(keys,t)});
const run=(o,dur=.62,reach=5.4,lift=3.8)=>loop(dur,p=>({root:[0,0,-1.3+1.3*Math.abs(Math.sin(p))],twist:.16*Math.cos(p),footR:step(p,1,reach,lift),footL:step(p+Math.PI,-1,reach,lift),flag:Math.sin(p*2),...o(p)}));
const fall=(guard,from)=>once(1.5,[[0,guard],[.08,{...guard,...from,face:'shut'},'hit'],
 [.3,{pitch:-.45,shift:[0,-1.5,0],root:[0,-.6,-1.5],lean:-.25,head:-.35,handR:[7,2,9],handL:[-7,2,9.5],held:0,noFlag:1,footR:[2.6,-1,0],footL:[-2.6,3,1.8],face:'shut'}],
 [.58,{pitch:-1.2,shift:[0,-3.5,1.6],root:[0,0,-.8],lean:0,head:-.1,handR:[7.6,1,8],handL:[-7.6,1,9],held:0,noFlag:1,footR:[2.8,1.5,.5],footL:[-2.8,3,2.6],face:'shut'},'in'],
 [.7,{pitch:-1.57,shift:[0,-4,2.9],root:[0,0,-1],lean:.1,head:.2,handR:[7.4,-1,7],handL:[-7.6,-1,9.5],held:0,noFlag:1,footR:[3,1,1],footL:[-3,2,2],face:'shut',noHat:1}],
 [.86,{pitch:-1.5,shift:[0,-4,3.3],root:[0,0,-1],lean:.1,head:.1,handR:[7.4,-1,6],handL:[-7.6,-1,8.5],held:0,noFlag:1,footR:[3.2,.6,.5],footL:[-3,1.4,.6],face:'shut',noHat:1}],
 [1.02,{pitch:-1.57,shift:[0,-4,2.8],root:[0,0,-1],handR:[7.4,-1.4,5],handL:[-7.6,-1.4,8],held:0,noFlag:1,footR:[3.4,0,0],footL:[-3,.8,0],face:'shut',noHat:1}],[1.5,{pitch:-1.57,shift:[0,-4,2.8],root:[0,0,-1],handR:[7.4,-1.4,5],handL:[-7.6,-1.4,8],held:0,noFlag:1,footR:[3.4,0,0],footL:[-3,.8,0],face:'shut',noHat:1}]]);
const react=G=>({
 'hit high':once(.8,[[0,G],[.07,{...G,lean:-.4,twist:(G.twist||0)+.35,head:-.4,root:[0,-2.6,-1.6],footL:[-2.2,3.6,1.6],face:'shut',flag:1},'hit'],[.3,{...G,lean:-.16,head:-.1,root:[0,-2.6,-2.4],footR:[2.8,-6.6,0],footL:[-2.2,3,0],face:'shut'}],[.8,G]]),
 'hit low':once(.9,[[0,G],[.08,{...G,lean:.5,head:.25,root:[0,-2.4,-2.6],footL:[-2.2,3.6,0],face:'wide',flag:-1},'hit'],[.42,{...G,lean:.36,head:.1,root:[0,-1.8,-3],face:'shut'}],[.9,G]]),
 'shoved back':once(1,[[0,G],[.09,{...G,lean:-.26,root:[0,-3,-1.6],footL:[-2.2,2,2.4],face:'wide',flag:1},'hit'],[.3,{...G,lean:.22,root:[0,-5,-3],footR:[3,-10,0],footL:[-2.2,0,0],face:'fierce'}],[.62,{...G,lean:.12,root:[0,-3,-2.2],footR:[2.8,-7.6,1],footL:[-2.2,1.6,0]}],[1,G]]),
 'falls':fall(G,{lean:-.4,head:-.45,root:[0,-1.2,-.6]}),
 'knees give way':once(1.7,[[0,G],[.1,{...G,lean:.35,head:.3,root:[0,-.8,-1.4],face:'shut'},'hit'],[.45,{root:[0,0,-5.7],lean:.3,head:.45,footR:[2.4,-4,.6,-1.2],footL:[-2.2,1.4,0],handR:[1.6,3,2.4],handL:[-1.6,3,3.2],held:0,noFlag:1,face:'shut'}],[.95,{root:[0,0,-5.8],lean:.42,head:.6,footR:[2.4,-4,.6,-1.2],footL:[-2.2,1.4,0],handR:[1.6,3,2.2],handL:[-1.6,3,3],held:0,noFlag:1,face:'shut'}],[1.3,{pitch:1.45,shift:[0,3.4,2.6],root:[0,0,-2],lean:.1,head:-.2,footR:[2.4,-1,1],footL:[-2.2,0,.6],handR:[5,3,9],handL:[-5,3,9],held:0,noFlag:1,face:'shut',noHat:1},'in'],[1.7,{pitch:1.52,shift:[0,3.4,2.4],root:[0,0,-1.6],lean:0,head:-.1,footR:[2.6,-.6,.4],footL:[-2.4,0,0],handR:[5.6,2,9],handL:[-5.6,2,8],held:0,noFlag:1,face:'shut',noHat:1}]]),
 'panic run':run(p=>({lean:.3,head:-.35,turn:-.5+.35*Math.sin(p),face:'wide',held:0,noHat:1,handR:[5.6,2.6+1.4*Math.sin(p*2),9.6+Math.cos(p*2)],handL:[-5.6,2.6-1.4*Math.sin(p*2),9.6-Math.cos(p*2)]}),.46,5.6,4.4),
 'victory':loop(.9,p=>({...G,root:[0,0,1.1*Math.max(0,Math.sin(p))-.4],lean:-.12,head:-.3,face:'fierce',hand:[G.vh[0],G.vh[1],G.vh[2]+1.2*Math.sin(p)],dir:G.vd,handL:[-5.4,1,9.4+1.6*Math.sin(p)],footR:[2.4,-1.2,.8*Math.max(0,Math.sin(p))],footL:[-2.4,1.2,.8*Math.max(0,Math.sin(p))],flag:Math.sin(p),arrow:0}))
});
const idle=(G,o={})=>loop(1.6,p=>({...G,root:[0,G.root?.[1]||0,(G.root?.[2]||0)-.35+.35*Math.cos(p)],flag:Math.sin(p)*.7,head:.04*Math.sin(p),...o}));
const cock={...g,hand:[5.8,-8,2.8],dir:[-.16,1,.03],grip:12,twist:1.15,lean:-.1,root:[0,-2.8,-1.9],footL:[-2.2,5,.5],face:'fierce',flag:-.6};
const lunge={...g,hand:[4.6,-.6,2.6],dir:[-.14,1,.06],grip:8.4,twist:.35,lean:.36,root:[0,3.4,-2.3],footL:[-2.2,10,0],footR:[2.8,-5.4,.4,-.5],face:'fierce',flag:1};
const shoulder={hand:[1.6,5.2,3],dir:[-.03,-.62,.78],twist:.15};// pole over the shoulder: the face stays free
const spear={
 'at rest':idle({...shoulder,handL:[-5,1.4,1.2],footR:[2.6,-2,0],footL:[-2.4,2.4,0]}),
 'on guard':idle(g),
 'march':run(p=>({...shoulder,lean:.1,handL:[-5,3.4*Math.cos(p),1.6]}),.84,5,2.8),
 'charge':run(p=>({lean:.34,face:'fierce',twist:.6+.1*Math.cos(p),hand:[5.4,-5.4,2.2],dir:[-.16,1,.05],grip:10}),.52,7.4,4.8),
 'thrust':once(1.05,[[0,g],[.3,cock],[.4,{...cock,hand:[5.4,-5,2.6],twist:.8,lean:.08,root:[0,-.4,-1.5],footL:[-2.2,7.6,1.6]}],[.47,lunge,'hit'],[.62,{...lunge,root:[0,3.6,-2.6]}],[.84,{...g,hand:[5.2,-3.4,1.8],lean:.14,root:[0,1,-1.2],footL:[-2.2,6.6,.8]}],[1.05,g]]),
 'overhead stab':once(1.15,[[0,g],[.34,{...cock,hand:[6,-4.4,8.4],dir:[-.14,1,-.05],grip:9.5,lean:-.14,root:[0,-2.4,-1.6]}],[.46,{...lunge,hand:[4.8,.4,7.6],dir:[-.14,1,-.34],grip:8.4,lean:.42},'hit'],[.64,{...lunge,hand:[4.8,.4,7.2],dir:[-.14,1,-.38],grip:8.4,lean:.42}],[1.15,g]]),
 'beat down':once(1.15,[[0,g],[.3,{...cock,hand:[5.4,-3.4,1],dir:[-.1,.72,.72],grip:9.5}],[.46,{...lunge,hand:[4.6,-.6,3.6],dir:[-.14,1,.1],lean:.3},'hit'],[.62,{...lunge,hand:[4.6,-.6,3.4],dir:[-.14,1,.05],lean:.34}],[1.15,g]]),
 'parry':once(.85,[[0,g],[.12,{...g,hand:[5.8,-3,1],dir:[-.2,.8,.6],grip:9.5,twist:1,lean:-.06,root:[0,-1.6,-2.4],face:'fierce'},'hit'],[.24,{...g,hand:[6,-4,1],dir:[-.2,.74,.7],grip:9.5,twist:1.1,lean:-.2,root:[0,-3,-3],footL:[-2.2,4.2,.8],face:'shut',flag:1},'hit'],[.5,{...g,dir:[-.16,1,.3],root:[0,-1.6,-2.2]}],[.85,g]]),
 'brace for cavalry':idle({...g,root:[0,-1,-4.9],lean:.16,twist:.7,hand:[5.4,-4.4,1.4],dir:[-.12,.9,.46],grip:9,footR:[2.8,-6,.4,-1],footL:[-2.2,4.6,0],face:'fierce'}),
 ...react(g)};
const b0={hand:[1.6,8,1.6],dir:[-.05,.9,-.4],twist:.55,handR:[5.4,1.4,1.4],footR:[2.6,-3,0],footL:[-2.2,3,0],root:[0,0,-.6],vh:[2.6,8.4,8],vd:[0,1,.3]};
const bd={...W0,footR:[2.8,-4.4,0],footL:[-2.2,4.4,0],root:[0,-.6,-.6],hand:[2.6,12.6,7.8],dir:[0,1,.34],twist:1.15,lean:-.12,head:-.1,arrow:1};// the volley goes up: he leans back under it
const nock={...bd,hand:[3.4,8.4,3.4],dir:[0,1,-.2],twist:.75,lean:.08,head:.12,draw:.02},loosed={...bd,draw:0,arrow:0,handR:[7.6,-6,7.4],twist:1.35,lean:-.12,face:'fierce',flag:1};
const low={root:[0,-.6,-4.9],footR:[2.8,-5,.4,-1.05],footL:[-2.2,4.2,0]};
const shot=o=>once(2.1,[[0,b0],[.28,{...b0,...o,handR:[4.6,-4.6,7.6],twist:.8}],[.56,{...nock,...o}],[.86,{...bd,...o,draw:.35}],[1.18,{...bd,...o,draw:1}],[1.42,{...bd,...o,draw:1.04,face:'fierce'}],[1.46,{...loosed,...o},'hit'],[1.68,{...loosed,...o,hand:[2.6,11.6,6.4],dir:[0,1,.08],handR:[7.4,-5,6]}],[2.1,b0]]);
const bow={
 'at ease':idle(b0),'march':run(p=>({...b0,twist:.3,handR:[5.6,2.6*Math.cos(p),1.4],footR:step(p,1,4.4,2.6),footL:step(p+Math.PI,-1,4.4,2.6)}),.84),
 'draw and loose':shot({}),'kneeling shot':shot(low),
 ...react(b0)};
const a0={hand:[5.2,1.6,-.4],dir:[-.42,.5,.8],grip:6.5,twist:.4,footR:[2.6,-2.8,0],footL:[-2.2,2.8,0],root:[0,0,-.5],vh:[4.6,4,4.6],vd:[0,.8,.8]};
const aim={...W0,footR:[2.8,-4.6,0],footL:[-2.2,4.4,0],hand:[4.6,4.4,6.9],dir:[-.1,1,.05],grip:7,twist:.8,lean:.1,root:[0,.4,-.6]};
const kick={hand:[4.8,2.4,7.4],dir:[-.1,1,.3],lean:-.14,root:[0,-1.2,-.9],face:'shut',fire:1,flag:1};
const stand={...W0,hand:[4,10.4,-.6],dir:[0,.3,1],grip:9,twist:.4,footR:[2.8,-3.6,0],footL:[-2.2,3.6,0],root:[0,-.4,-1],lean:.08,head:.14};
const gun={
 'at ease':idle(a0),'march':run(p=>({...a0,twist:.25,footR:step(p,1,4.4,2.6),footL:step(p+Math.PI,-1,4.4,2.6)}),.84),
 'aim and fire':once(1.6,[[0,a0],[.38,aim],[.76,{...aim,face:'fierce',root:[0,.6,-.8]}],[.8,{...aim,...kick},'hit'],[1,{...aim,hand:[4.6,3.6,7],dir:[-.1,1,.14],lean:0,root:[0,-.5,-.7]}],[1.6,a0]]),
 'kneel and fire':once(1.8,[[0,a0],[.42,{...aim,...low}],[.86,{...aim,...low,face:'fierce'}],[.9,{...aim,...low,...kick,root:[0,-1.4,-4.9]},'hit'],[1.14,{...aim,...low}],[1.8,a0]]),
 'reload':once(2.4,[[0,a0],[.35,{...stand,handR:[4.4,12,9.4],ram:1}],[.62,{...stand,handR:[4.4,11.4,5.4],lean:.18,ram:1}],[.9,{...stand,handR:[4.4,12,9.6]}],[1.16,{...stand,handR:[4.4,11.4,5.4],lean:.18}],[1.5,{...stand,handR:[4.4,12,9.4]}],[1.9,{...aim,hand:[4.8,3,2.6],dir:[-.2,1,.4]}],[2.4,a0]]),
 ...react(a0)};
/* The sword in both hands: before the middle; up beside the ear on the back leg; then the whole body falls into the cut. */
const s0={...W0,footR:[2.8,-4.2,0],footL:[-2.2,4.2,0],hand:[1.8,7.6,2.2],dir:[-.08,.8,.6],twist:.45,lean:.05,root:[0,-.2,-.8],vh:[4.4,4.4,8.4],vd:[0,.55,.9]};
const ear={...s0,hand:[4.6,.6,9.6],dir:[-.25,-.62,.74],twist:.85,lean:-.12,root:[0,-2.6,-1.8],footL:[-2.2,4.8,.6],face:'fierce',flag:-.6};
const cut={...s0,hand:[1.6,9.4,4.4],dir:[-.1,.96,.16],twist:.1,lean:.38,root:[0,3.2,-2.4],footL:[-2.2,9.8,0],footR:[2.8,-5.2,.4,-.5],face:'fierce',flag:1};
const sword={
 'on guard':idle(s0),
 'charge':run(p=>({lean:.3,face:'fierce',twist:.5+.1*Math.cos(p),hand:[4.8,.4,7],dir:[-.2,-.6,.78]}),.52,7.4,4.8),
 'cut':once(1.05,[[0,s0],[.3,ear],[.4,{...ear,hand:[3.4,5.4,10.4],dir:[-.15,.1,1],twist:.5,lean:.08,root:[0,0,-1.5],footL:[-2.2,7.6,1.6]}],[.47,cut,'hit'],[.62,{...cut,hand:[.6,8.8,2.8],dir:[-.1,.95,-.2],lean:.42,root:[0,3.5,-2.8]}],[.84,{...s0,hand:[1.4,7.4,1.2],dir:[-.08,.95,.2],lean:.16,root:[0,1,-1.4],footL:[-2.2,6.6,.8]}],[1.05,s0]]),
 'brace for cavalry':idle({...s0,root:[0,-1,-4.4],lean:.16,hand:[2.2,8,2.6],dir:[-.08,.97,.24],footR:[2.8,-6,.4,-1],footL:[-2.2,4.6,0],face:'fierce'}),
 ...react(s0)};
return {spear,sword,bow,gun};
})();
/* Which moment of which motion each battle picture shows. b0, b2, b3 are the extra steps of a blow; half, reload2 and hurt2 likewise. */
const AT={spear:{idle:['on guard',0],idle2:['on guard',.8],idle3:['on guard',.4],runA:['charge',0],walkA:['charge',.13],runB:['charge',.26],walkB:['charge',.39],
  b0:['BLOW',.14],wind:['BLOW',.3],b2:['BLOW',.41],atk:['BLOW',.48],follow:['BLOW',.62],recover:['BLOW',.78],b3:['BLOW',.92],aim:['BLOW',.3],hurt:['hit high',.08],hurt2:['shoved back',.3],brace:['brace for cavalry',0],cheer:['victory',.22],studio:['on guard',0]},
 bow:{idle:['at ease',0],idle2:['at ease',.8],idle3:['at ease',.4],runA:['march',0],walkA:['march',.2],runB:['march',.4],walkB:['march',.6],wind:['SHOT',.6],half:['SHOT',.95],aim:['SHOT',1.2],atk:['SHOT',1.47],follow:['SHOT',1.56],sway:['SHOT',1.66],recover:['SHOT',1.85],hurt:['hit high',.08],hurt2:['shoved back',.3],cheer:['victory',.22],studio:['at ease',0]},
 gun:{idle:['at ease',0],idle2:['at ease',.8],idle3:['at ease',.4],runA:['march',0],walkA:['march',.2],runB:['march',.4],walkB:['march',.6],wind:['kneel and fire',.26],aim:['kneel and fire',.7],atk:['kneel and fire',.905],follow:['kneel and fire',1],recover:['kneel and fire',1.3],reload:['reload',.35],reload2:['reload',.62],hurt:['hit high',.08],hurt2:['shoved back',.3],cheer:['victory',.22],studio:['at ease',0]}};
for(const k of ['sway','reload','reload2','half'])AT.spear[k]=AT.spear.recover;AT.bow.brace=AT.bow.idle;AT.gun.brace=AT.gun.aim;AT.bow.reload=AT.bow.wind;AT.gun.sway=AT.gun.recover;
AT.sword={...AT.spear};
const REACT={stagger:['hit low',.09],kneel:['knees give way',.6],rest:['knees give way',.95],prone:['hit low',.3],panic:['shoved back',.1],scramble:['panic run',.1],runA:['panic run',0],runB:['panic run',.23]};
const kindOf=(type,wid)=>{const k=wid&&WEAPON_KIND[wid];return k==='bow'?'bow':k==='gun'||k==='cannon'?'gun':k==='sword'?'sword':k?'spear':type==='arc'?'bow':type==='gun'?'gun':'spear';};
function dress(L,type,wid){
 const none=L.parts&&L.parts.shoulders==='none',a=artArmor(L,L.gear?null:'dou'),k=kindOf(type,wid),dou=!L.gear;
 return {L,type,wid,weapon:k,glaive:WEAPON_KIND[wid]==='glaive',cloth:L.cloth||'#3b4a7a',skin:L.skin||SKIN[1],plate:dou?L.dou||a.plate:a?.plate||shade(L.cloth||'#3b4a7a',-.2),lace:dou?L.lace||a.lace:a?.lace||'#d5ac62',
  armour:!a?null:a.steel?'steel':a.material==='mail'||a.material==='ninjaMail'?'mail':'laced',skirt:!!a&&a.skirt!==false,sode:none?0:dou?1:a?.shoulder?(a.heavy?1.24:1.06):0,sash:'#e8dcc0',hakama:happiEquipment(L)?happiOptions(L).hakama:shade(L.cloth||'#3b4a7a',-.34)};
}
const HEADS=new Map();
function headOf(look,pr){const L=look.L,k=[artLookSignature(L),look.type,pr.face,pr.noHat,pr.down].join('|');let h=HEADS.get(k);if(h)return h;if(HEADS.size>96)HEADS.clear();
 const hat=pr.noHat||L.noHat?null:hatOf(L)||(!L.gear&&look.type!=='arc'?'jingasa':null),p=headPB(L,{hat,hatCol:L.hat,mon:L.mon,...(pr.down?{rest:true}:{fierce:{open:true},shut:{hurt:true},wide:{panic:true,open:true}}[pr.face]||{})});
 h={d:p._p.d,w:p._p.w,h:p._p.h,ax:(8-(p.originX||0))*3,ay:(15-(p.originY||0))*3,rig:{seed:p.identity.seed,face:p.identity.profile.name,kind:p.headKind,mask:p.maskType,hat:p.hatGeometry}};HEADS.set(k,h);return h;}
/* Body space to picture pixels. d is how near the point is to the viewer. */
function lens(cx,base){const sa=Math.sin(Fig.YAW),ca=Math.cos(Fig.YAW),st=Math.sin(Fig.TILT),ct=Math.cos(Fig.TILT),K=Fig.SMALL,at=p=>[-ca*p[0]+sa*p[1],-sa*st*p[0]-ca*st*p[1]+ct*p[2],sa*ct*p[0]+ca*ct*p[1]+st*p[2]];
 return {at:p=>{const q=at(p);return {x:cx+q[0]*K,y:base-q[1]*K,d:q[2]};},dir:v=>{const q=at(v);return {x:q[0]*K,y:-q[1]*K,d:q[2]};}};}
/* Lay the game's own weapon along the line his hands hold. */
function arms(look,pr,W,H,see){
 const m=pr.arm,p=new ArtPB(W,H),a=see.at(m.a),v=see.dir(m.v),n=Math.hypot(v.x,v.y)||.01,ux=v.x/n,uy=v.y/n,k=n/Fig.SMALL,wid=look.wid,on=u=>[a.x+v.x*u,a.y+v.y*u];let smear=null;
 if(look.weapon==='spear'){const q=on(-3.2),L=30*k,x1=q[0]+ux*L,y1=q[1]+uy*L;spear(p,q[0],q[1],x1,y1,look.glaive,wid,11*Math.max(.55,k));const t=p.spearRig.tip;smear=look.glaive?(o,dx)=>slashArc(o,a.x+dx,a.y+1,Math.hypot(t[0]-a.x,t[1]-a.y),-1.15,Math.atan2(uy,ux)):(o,dx)=>thrustLines(o,t[0]-5+dx,t[1]+1,ux,uy,14);}
 else if(look.weapon==='sword'){const q=on(1.8),len=(12+(wid==='nodachi'?5:0))*Math.max(.6,k),ang=Math.atan2(uy,ux);sword(p,p,q[0],q[1],ang,len,wid);smear=(o,dx)=>slashArc(o,q[0]-3+dx,q[1]+1,artBladeLength(len,wid)+4,-1.7,ang+.12);}
 else if(look.weapon==='gun'){const g=GUN_STYLE[wid]||'gun',q=on(-7),L=artGunLength(g==='ozutsu'||g==='thunder'?18:16,g)*Math.max(.6,k);musket(p,q[0],q[1],q[0]+ux*L,q[1]+uy*L,g);}
 else{const up=artShortBow(wid)?9:15,dn=artShortBow(wid)?7:8,col=BOW_COL[wid]||'#7a5230',q=m.draw>.05?see.at(m.nock):null;bowAim(p,a.x,a.y,up,dn,col,q&&[q.x,q.y],Math.atan2(-uy,ux));if(m.arrow){const s=q||{x:a.x-ux*2,y:a.y-uy*2};arrowAim(p,s.x,s.y,a.x+ux*6,a.y+uy*6);}}
 const w3=1/3,flat=look.weapon==='bow';// a bow stands across the line of flight: one depth for all of it
 return {pb:p,smear,layer:{d:p._p.d,z:flat?()=>a.d+.6:(x,y)=>a.d+(((x+.5)*w3-a.x)*ux+((y+.5)*w3-a.y)*uy)/n*v.d+.35}};
}
function draw(look,at,W,H,cx,extra,back){
 const seed=look.L.faceSeed||0,name=at[0]==='BLOW'?(look.weapon==='sword'?'cut':look.glaive?'beat down':seed%3===2?'overhead stab':'thrust'):at[0]==='SHOT'?(look.wid&&look.wid!=='hankyu'?'kneeling shot':'draw and loose'):at[0];
 const pose={...Moves[look.weapon][name].pose(at[1]),...extra},pr=Fig.build(look,pose),see=lens(cx+.5,H-1.2),head=headOf(look,pr),arm=pr.arm?arms(look,pr,W,H,see):null,neck=see.at(pr.neck.p),pb=new ArtPB(W,H);
 if(back)back(pb,neck);const body=Fig.paint(pr,W*3,H*3,(cx+.5)*3,(H-1.2)*3,{head,layers:arm?[arm.layer]:[]}),d=pb._p.d;for(let i=0;i<d.length;i++)if(body[i])d[i]=body[i];
 return {pb,pr,pose,arm,neck,head,see};
}
/* The same record footSoldierFrame returns, so flags, muzzles, dropped weapons and helmets keep their places. */
function frame(type,L,pose,wid){
 if(wid==='unarmed'||wid==='ninja_claw')return null;const look=dress(L,type,wid),at=AT[look.weapon][pose.startsWith('spin')?'cheer':pose];if(!at)return null;
 const cx=FOOT_W/2-2,q=draw(look,at,FOOT_W,FOOT_H,cx,null,(p,n)=>{const x=n.x-4,y=n.y+1;if(L.sashi)sashimonoPB(p,x,y+3,L.sashi,pose==='idle2'?1:0);if(L.horo)drawHoro(p,x,y+1,L.horo);if(look.weapon==='sword')scabbard(p,x+3,y+2,wid);}),front=q.arm?q.arm.pb:new ArtPB(FOOT_W,FOOT_H),h=q.pr.hands.map(p=>{const s=q.see.at(p);return [s.x,s.y];});
 return {pb:q.pb,smear:pose==='atk'&&look.weapon!=='bow'&&look.weapon!=='gun'?q.arm.smear:null,ax:cx,minW:48,minH:38,rig:{headMount:{x:q.neck.x-8,y:q.neck.y-15},weapon:front,sashimono:{x:q.neck.x-3,y:q.neck.y+4},hands:h,bow:front.bowRig,gun:front.gunRig,sword:front.swordRig,gear:L.gear,hair:L.hair,head:q.head.rig}};
}
function reaction(type,L,pose,wid,hatLost){
 if(!REACT[pose])return null;const q=draw(dress(L,type,wid),REACT[pose],64,54,30,{held:0,...(hatLost?{noHat:1}:{})},(p,n)=>{if(L.horo)drawHoro(p,n.x-4,n.y+2,L.horo);if(kindOf(type,wid)==='sword')scabbard(p,n.x-1,n.y+3,wid);});
 return {raw:{pb:q.pb,ax:30,minW:24,minH:1,rig:{sashimono:{x:q.neck.x-3,y:q.neck.y+4}}},seed:q.head.rig.seed};
}
return {frame,reaction};
})();
const trooper=TROOPS.frame,trooperReaction=TROOPS.reaction;
