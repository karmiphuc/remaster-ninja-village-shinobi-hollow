/* ---------- Battlefields: walls, gates and keeps as stacks; meadows, brooks and ridges as fine pixels ---------- */
const FTILE=[62,72,98],FWALL=[238,230,210],FROCK=[142,136,128];
function hip(K,x0,y0,x1,y1,z,h,o=5){for(let k=0;k<=h;k++){const t=k/h,g=o-Math.pow(t,.72)*(Math.min(x1-x0,y1-y0)/2+o-2.5);K.box(x0-g,y0-g,z+k,x1+g,y1+g,z+k,(x,y)=>{const edge=x-(x0-g)<1.2||x1+g-x<1.2||y-(y0-g)<1.2||y1+g-y<1.2;return k<2?mul(FTILE,.62):mul(FTILE,edge?((x+y)%4<2?.84:1.22):1);});}
  const m=(y0+y1)/2,q=Math.min(x1-x0,y1-y0)/2-3;K.box(x0+q,m-1.5,z+h,x1-q,m+1.5,z+h+2,mul(FTILE,1.5));}
function rampart(K,x0,y0,x1,y1,h,z=0){for(let k=0;k<h;k++){const g=(1-k/h)*h*.28;K.box(x0-g,y0-g,z+k,x1+g,y1+g,z+k,(x,y)=>{const row=k/5|0,s=(x+y+row*5)%9|0;return k%5===0||s===0?mul(FROCK,.62):mul(FROCK,.86+hash((x+y+row*5)/9,row,2)%6*.05);});}}
function plaster(K,x0,y0,x1,y1,z,h,holes=[]){K.box(x0,y0,z,x1,y1,z+h,(x,y,k)=>k-z<2?mul(DARKW,1.1):k-z>h-2||x-x0<2||x1-x<2?mul(TIMBER,1.05):holes.some(c=>Math.abs(x-c)<2)&&k-z>h*.32&&k-z<h*.76?[42,32,48]:mul(FWALL,.97+hash(x>>1,k>>1,3)%4*.012));}
const forts=new Map();
function shrinkTo(p,w,h){const c=gameCanvas(),hd=gameCanvas(),H=p.base+3;hd.width=p.w;hd.height=H;const x=hd.getContext('2d'),im=x.createImageData(p.w,H);new Uint32Array(im.data.buffer).set(p.d.subarray(0,p.w*H));x.putImageData(im,0,0);c.width=w;c.height=h||Math.round(w*H/p.w);c.getContext('2d').drawImage(hd,0,0,c.width,c.height);c.detail=hd;return c;}
/* kinds: wall 20, gate and gateB 30, yagura 22, keep 58 wide in game pixels, as before */
function fort(kind,color='#a03030'){const key=kind+(kind==='keep'?color:'');if(forts.has(key))return forts.get(key);let K,W,w;const flat={noShadow:true};
  if(kind==='rampart'){const c=gameCanvas(),d=gameCanvas();c.width=32;c.height=24;d.width=96;d.height=72;const x=d.getContext('2d'),im=x.createImageData(96,72),q=new Uint32Array(im.data.buffer);
    for(let j=0;j<72;j++)for(let i=0;i<96;i++){let t,f=1;if(i<3||i>91){q[j*96+i]=0;continue;}if(i<30){const row=j/9|0,m=(i+row*6)%14;t=mul(FROCK,.66+i*.014);f=j%9===0||m===0?.62:.9+hash((i+row*6)/14|0,row,2)%6*.045;}else if(i<45){t=FWALL;f=i<33?.72:1;if(j%36>13&&j%36<20&&i>35&&i<41){t=[42,32,48];f=1;}}else if(i<53){t=FTILE;f=j%6<2?.72:i<47?1.3:1.02;}else{t=WOOD;f=j%8===0?.55:.82+hash(j/8|0,i>>4,1)%4*.05;if(i<57)f*=.7;if(i>88)f*=.6;}
      q[j*96+i]=pack(t,f);}
    x.putImageData(im,0,0);c.getContext('2d').drawImage(d,0,0,32,24);c.detail=d;forts.set(key,c);return c;}
  if(kind==='wall'){W=56;w=20;K=kit(W,30,48);rampart(K,3,9,W-4,22,16);plaster(K,1,10,W-2,20,16,15,[14,28,42]);for(let k=0;k<7;k++)K.box(0,8-3+k,31+k,W-1,22+3-k,31+k,(x)=>k<1?mul(FTILE,.6):mul(FTILE,x%5<2?.82:1.2));}
  else if(kind==='yagura'){W=62;w=22;K=kit(W,56,104);rampart(K,9,10,52,46,20);plaster(K,9,12,52,44,20,21,[18,30,43]);hip(K,9,12,52,44,41,9,7);plaster(K,16,18,45,38,47,18,[24,37]);hip(K,16,18,45,38,65,14,7);[21,40].forEach(x=>K.box(x-1,27,80,x+1,29,84,GOLD));}
  else if(kind==='gate'||kind==='gateB'){const broke=kind==='gateB';W=86;w=30;K=kit(W,46,86);rampart(K,6,10,22,34,20);rampart(K,63,10,79,34,20);plaster(K,7,12,22,32,20,12);plaster(K,63,12,78,32,20,12);K.box(22,12,29,63,32,34,mul(TIMBER,.9));K.box(22,13,0,25,33,30,TIMBER);K.box(60,13,0,63,33,30,TIMBER);
    if(broke){K.box(25,14,0,60,16,29,[30,22,28]);for(let i=0;i<9;i++)K.box(26+i*3.6,24+i%3*4,0,28+i*3.6,26+i%3*4,3+hash(i,1,1)%14,mul(WOOD,.7+i%3*.12));K.box(25,18,0,28,33,26,mul(WOOD,.8));K.box(57,18,0,60,29,22,mul(WOOD,.8));}
    else K.box(25,28,0,60,31,29,(x,y,z)=>Math.abs(x-42.5)<1?[36,24,22]:z%9<2?[70,72,84]:x%6<2&&z%9===5?[214,204,176]:mul(WOOD,x%6<1?.55:.76));
    hip(K,8,13,77,31,34,8,6);plaster(K,20,15,65,29,40,14,[30,42,54]);hip(K,20,15,65,29,54,13,8);}
  else{const flag=C3(color);W=170;w=58;K=kit(W,96,170);rampart(K,24,18,146,78,34);rampart(K,4,46,40,88,18);rampart(K,128,46,164,88,18);[[8,36],[132,160]].forEach(([a,b])=>{plaster(K,a,50,b,84,18,16,[a+9,b-9]);hip(K,a,50,b,84,34,14,6);});
    plaster(K,34,24,136,72,34,22,[46,62,85,108,124]);hip(K,34,24,136,72,56,13,8);plaster(K,48,30,122,66,66,18,[60,85,110]);hip(K,48,30,122,66,84,12,8);plaster(K,62,36,108,60,94,16,[74,96]);hip(K,62,36,108,60,110,19,8);[72,98].forEach(x=>K.box(x-1,47,130,x+2,49,137,GOLD));
    [20,150].forEach(x=>{K.box(x-1,90,0,x,91,62,DARKW);K.box(x+1,90,36,x+10,90,60,(a,b,z)=>z%12<2?mul(flag,.75):flag);});}
  const c=shrinkTo(bakePixels(K.S,flat),w);forts.set(key,c);return c;}
/* Straw bundles, shields and stakes the troops stand behind (facing right). */
function cover(kind,side){const key=kind+side;if(forts.has(key))return forts.get(key);const K=kit(48,34,50),S=K.S;let w;
  if(kind==='straw'){w=10;for(let z=0;z<40;z++){const r=8.4+(z>34?(z-34)*.5:0)-Math.sin(z/39*3.1)*1.2;disc(S,z,20+z*.08,16,r,(x,y)=>z===11||z===12||z===29||z===30?[112,78,46]:mul([218,186,112],.8+hash(x,y>>1,1)%6*.07));}}
  else if(kind==='pavise'){w=12;for(let i=0;i<=23;i+=.5){const x=9+i*.8,y=8+i*.62;for(let z=0;z<42;z++)for(let k=0;k<3;k++)K.set(x+k,y-k*.8,z,z===8||z===9||z===32||z===33?[78,82,94]:Math.hypot(i-11.5,z-21)<5?(side?[226,184,80]:[200,70,46]):mul(WOOD,(i|0)%8===7?.58:.95+(z%7===3)*.05));}for(const o of [3,19])for(let k=0;k<24;k++)K.box(10+o*.8-k*.45,5+o*.62-k*.1,28-k*1.15,11.5+o*.8-k*.45,6.5+o*.62-k*.1,29-k*1.15,DARKW);}
  else{w=16;[8,20].forEach((y,n)=>{for(let i=0;i<=40;i++){const t=i/40,r=t>.86?2.4*(1-t)/.14+.3:2.4;ball(S,4+t*38,y+t*4,2+t*(n?22:28),r,r,r,t>.86?[236,218,176]:mul(WOOD,.84+(i>>2)%3*.09));}});K.box(16,5,10,19,27,13,DARKW);}
  const c=shrinkTo(bakePixels(S,{noShadow:true}),w);forts.set(key,c);return c;}

/* ----- open country ----- */
const FIELD_FILL=()=>'#'+GROUND[fieldSeason()].g.map(v=>v.toString(16).padStart(2,'0')).join('');
function fieldSeason(){try{return typeof G!=='undefined'&&G?villageSeason():0;}catch(e){return 0;}}
/* The real-time field, seen at a slant. where(px,py) gives the place on the field; at(x,y) the picture point. */
function meadow(ctx,W,H,where,at){
  const season=fieldSeason(),C=GROUND[season],q=4,w=Math.ceil(W/q)+2,h=Math.ceil(H/q)+2,A=new Float32Array(w*h),B=new Float32Array(w*h),D=new Float32Array(w*h),T=new Float32Array(w*h);
  const creek=x=>443+Math.sin(x*.006)*45,road=y=>90+Math.sin(y*.003)*50+y/1020*1100;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const [x,y]=where(i*q,j*q),k=j*w+i,n=noise(x+400,y+400,46);A[k]=noise(x+300,y+300,170)*.55+noise(x+300,y+300,38)*.45;B[k]=Math.abs(y-creek(x))+(n-.5)*17;D[k]=Math.abs(x-road(y))+(noise(x+900,y+300,30)-.5)*13;T[k]=noise(x+300,y+300,13);}
  const im=ctx.createImageData(W,H),d=new Uint32Array(im.data.buffer),base=C.g,ice=season===3;
  for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const u=X/q,v=Y/q,i=u|0,j=v|0,a=u-i,b=v-j,k=j*w+i,s=f=>(f[k]*(1-a)+f[k+1]*a)*(1-b)+(f[k+w]*(1-a)+f[k+w+1]*a)*b,g=hash(X,Y,2),t=s(A),near=s(B),path=s(D),tx=s(T);let c,f=1;
    if(near<20&&path>17){c=ice?mix([168,198,212],[206,224,232],tx):near>17?[190,204,176]:mix([62,118,140],[96,152,164],tx);if(!ice&&hash(X>>3,Y>>1,7)<5)c=[190,220,222];}
    else if(near<29&&path>17){c=mix(C.e,[214,196,150],tx*.6);f=g<9?.84:g>93?1.14:1;}
    else if(path<17){c=mul(C.e,.98+tx*.16);if(path>13.5)f=.88;else if(Math.abs(path-7)<1.6)f=.92;f*=g<7?.84:g>94?1.14:1;}
    else{c=t<.42?mix(C.d,C.g,t/.42):t>.58?mix(C.g,C.l,Math.min(1,(t-.58)*3)):C.g;c=mul(c,.95+tx*.1);f=g<10?.92:g>91?1.08:1;if(near<33||path<20)c=mix(c,C.d,.5);}
    const e=Math.min(X,Y,W-1-X,H-1-Y);if(e<70)c=mix(base,c,e/70);
    d[Y*W+X]=(255<<24|Math.min(255,c[2]*f)<<16|Math.min(255,c[1]*f)<<8|Math.min(255,c[0]*f))>>>0;}
  ctx.putImageData(im,0,0);const css=(c,f=1)=>`rgb(${c.map(v=>Math.min(255,v*f)|0)})`,dot=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),a,b);};
  // planks where the road meets the brook
  for(let y=400;y<500;y+=5){const x=road(y);if(Math.abs(y-creek(x))>34)continue;const p=at(x-19,y),r=at(x+19,y),s=at(x+19,y+4),t=at(x-19,y+4);ctx.fillStyle=css(WOOD,.86+(y/5%3)*.09);ctx.beginPath();[p,r,s,t].forEach((z,i)=>i?ctx.lineTo(...z):ctx.moveTo(...z));ctx.fill();ctx.strokeStyle='rgba(60,38,26,.7)';ctx.beginPath();ctx.moveTo(...t);ctx.lineTo(...s);ctx.stroke();}
  // tufts, flowers and stones
  for(let i=0;i<5200;i++){const x=-60+(hash(i,1,22)+hash(i,3,8)/100)*15.2,y=-60+(hash(i,2,23)+hash(i,4,9)/100)*11.4,n=Math.abs(y-creek(x)),m=Math.abs(x-road(y)),[X,Y]=at(x,y),k=hash(i,5,3);if(m<24)continue;
    if(n<36){if(n>19&&k<34){dot(X,Y-2,4,3,css(FROCK,.7));dot(X,Y-3,3,2,css(FROCK,1.12));}else if(n>20&&!ice)for(let z=0;z<4;z++)dot(X+z*2,Y-6-(z*5)%4,1,7,css(z%2?[86,120,58]:[132,158,80]));continue;}
    if(k<7){const c=css(C.flower[i%2]);for(let z=0;z<3;z++)dot(X+z*4-(z%2),Y+(z*3)%4,2,2,c);}else if(k<9){dot(X,Y-1,7,4,css(FROCK,.66));dot(X,Y-3,6,4,css(FROCK,1.05));dot(X+1,Y-3,3,1,css(FROCK,1.25));}
    else for(let z=-2;z<=2;z++){const L=5-Math.abs(z);dot(X+z*2,Y-L,1,L,css(C.d,.86));dot(X+z*2+Math.sign(z),Y-L-1,1,2,css(C.t));}}
}
/* Side-on battle: ground from the horizon down, painted on a canvas three times as fine. */
function plain(ctx,W,H,hz,sky,seed){const F=FINE,w=W*F,h=(H-hz)*F,season=fieldSeason(),C=GROUND[season],tint={dusk:[1.08,.9,.82],storm:[.76,.84,.9],dawn:[1.03,.97,1.02]}[sky]||[1,1,1],im=ctx.createImageData(w,h),d=new Uint32Array(im.data.buffer),q=4,gw=Math.ceil(w/q)+2,gh=Math.ceil(h/q)+2,A=new Float32Array(gw*gh);
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const z=1+j/gh*1.6;A[j*gw+i]=noise(i*q/z+seed%900,j*q*2/z,90)*.55+noise(i*q+seed%700,j*q*2.2,26)*.45;}
  for(let y=0;y<h;y++){const depth=y/h,haze=Math.max(0,1-depth*7);for(let x=0;x<w;x++){const u=x/q,v=y/q,i=u|0,j=v|0,a=u-i,b=v-j,k=j*gw+i,t=(A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+gw]*(1-a)+A[k+gw+1]*a)*b,g=hash(x,y,4);
    let c=t<.42?mix(C.d,C.g,t/.42):t>.58?mix(C.g,C.l,Math.min(1,(t-.58)*3)):C.g,f=(.86+Math.min(.16,depth*.4))*(g<9?.92:g>92?1.08:1);if(haze)c=mix(c,[206,214,206],haze*.35);
    d[y*w+x]=(255<<24|Math.min(255,c[2]*f*tint[2])<<16|Math.min(255,c[1]*f*tint[1])<<8|Math.min(255,c[0]*f*tint[0]))>>>0;}}
  ctx.putImageData(im,0,hz*F);const css=(c,f=1)=>`rgb(${c.map((v,i)=>Math.min(255,v*f*tint[i])|0)})`,dot=(x,y,a,b,c)=>{ctx.fillStyle=c;ctx.fillRect(x|0,y|0,a,b);};ctx.save();ctx.setTransform(1,0,0,1,0,0);
  for(let i=0;i<W*1.5;i++){const y=hz*F+Math.pow(hash(i,1,seed)/99,1.2)*(h-8)+5,x=(hash(i,2,seed)+hash(i,3,1)/100)*w/100,s=1+(y-hz*F)/h,k=hash(i,4,seed);if(k<8){for(let z=0;z<3;z++)dot(x+z*4,y+(z*3)%4,2,2,css(C.flower[i%2]));}else if(k<11){dot(x,y-2,8*s,4*s,css(FROCK,.66));dot(x,y-4,7*s,4*s,css(FROCK,1.08));}
    else for(let z=-2;z<=2;z++){const L=(4-Math.abs(z))*s+1|0;dot(x+z*2,y-L,1,L,css(C.d,.84));dot(x+z*2+Math.sign(z),y-L-1,1,2,css(C.t));}}ctx.restore();}
/* A ridge line with lit and shaded slopes. o: base, amp, scale, low/high colours, snow, wood (trees along it) */
function ridge(ctx,W,H,o){const F=FINE,w=Math.ceil(W*F),h=Math.ceil(H*F),im=ctx.getImageData(0,0,w,h),d=new Uint32Array(im.data.buffer),lo=C3(o.low),hi=C3(o.high),top=x=>{const n=noise(x+o.seed%5000,7,o.scale)*.62+noise(x+o.seed%5000,31,o.scale*.36)*.28+noise(x+o.seed%5000,55,o.scale*.1)*.1;return (o.base-o.amp*Math.pow(n,1.15))*F;};
  for(let x=0;x<w;x++){const t=top(x);let e=0;if(o.wood){const c=Math.round(x/o.wood),m=c*o.wood,H0=(7+hash(c,o.seed,3)%8)*F*.55;e=Math.max(0,H0*(1-Math.abs(x-m-((hash(c,2,1)%5)-2))/(o.wood*.62)));e-=e%4*.45;}
    for(let y=Math.max(0,Math.floor(t-e));y<h;y++){const dy=y-t,n=noise(x+dy*.55+o.seed%5000,dy*.5+99,o.scale*.16),g=hash(x,y,6),lit=n>.52;let c;if(dy<0)c=mix(lo,hi,.1+(hash(x>>1,y>>1,2)%3)*.09);else c=mix(hi,lo,clamp(dy/(o.amp*F*.9),0,1)*.7+(lit?0:.3));if(o.snow&&dy>=0&&dy<(o.base*F-t)*.34*(.6+n))c=lit?[240,244,248]:[204,216,232];
      const f=g<8?.95:g>93?1.05:1;d[y*w+x]=(255<<24|Math.min(255,c[2]*f)<<16|Math.min(255,c[1]*f)<<8|Math.min(255,c[0]*f))>>>0;}}
  ctx.putImageData(im,0,0);}
/* A layer in game pixels whose picture is three times as fine. */
function layer(w,h){const c=gameCanvas(),d=gameCanvas();c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));d.width=c.width*FINE;d.height=c.height*FINE;const x=d.getContext('2d');x.scale(FINE,FINE);x.imageSmoothingEnabled=false;c.detail=d;c.art=x;return c;}
