/* ---------- The island map: a living landscape in relief, with little models for every place ---------- */
function mapSprite(K,cx,o={}){const p=bakePixels(K.S,o),c=gameCanvas(),hd=gameCanvas();hd.width=p.w+(p.w%2);hd.height=p.base+4+((p.base+4)%2);const x=hd.getContext('2d'),im=x.createImageData(p.w,p.h);new Uint32Array(im.data.buffer).set(p.d);x.putImageData(im,0,0);c.width=hd.width/2;c.height=hd.height/2;c.getContext('2d').drawImage(hd,0,0,c.width,c.height);c.detail=hd;c.cx=(cx+1)/2;c.base=p.base/2;return c;}
const reliefs=new Map();
function peak(s,n){const key='p'+s+n;if(reliefs.has(key))return reliefs.get(key);const R=Math.round(15*s)+3,K=kit(R*2+1,R*2+1,Math.round(R*1.9)),S=K.S,H=R*1.7;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const a=Math.atan2(y,x),q=Math.hypot(x,y)/(R*(.8+.2*Math.sin(a*5+n*2)*Math.cos(a*3+n)));if(q>=1)continue;const h=H*Math.pow(1-q,1.25)*(.88+noise(x+n*40+99,y+99,5)*.24);
    for(let z=0;z<=h;z++){const e=hash(x>>1,y>>1,z>>1),snow=z>H*.62+Math.sin(a*6+n)*3;K.set(R+x,R+y,z,snow?(e<20?[214,224,236]:[244,247,250]):z<H*.18?mix([104,128,72],[92,112,66],e/99):mix([124,112,102],[152,138,122],(e+z*2)%100/99));}}
  const c=mapSprite(K,R,{noShadow:false});reliefs.set(key,c);return c;}
function mapTree(n){const key='t'+n;if(reliefs.has(key))return reliefs.get(key);const K=kit(17,17,22),S=K.S;
  if(n<3){for(let z=0;z<4;z++)disc(S,z,8,8,1,[90,62,48]);for(let k=0;k<3;k++)for(let z=0;z<7;z++)disc(S,3+k*4+z,8,8,(5.6-k*1.2)*(1-z/7.5),(a,b)=>hash(a,b,z+n)<30?[84,136,92]:[54+n*5,102+n*4,72]);}
  else{for(let z=0;z<5;z++)disc(S,z,8,8,1.2,[96,68,58]);const c=n===3?[236,166,190]:[98,142,66];ball(S,8,8,9,5.4,5,4.4,(a,b,z)=>hash(a>>1,b>>1,z>>1)<34?mul(c,1.16):hash(a,b,z)>80?mul(c,.82):c);}
  const c=mapSprite(K,8);reliefs.set(key,c);return c;}
function mapArt(rot){
  const W=MAP_WW,H=MAP_HH,D=1,cw=Math.round(rot?H:W),ch=Math.round(rot?W:H),hd=gameCanvas(),c=gameCanvas();hd.width=cw;hd.height=ch;c.width=cw/2|0;c.height=ch/2|0;const x=hd.getContext('2d');
  // coasts: the same islands, with a natural edge
  const R=seeded(7),rough=pts=>{let p=pts;for(let it=0;it<3;it++){const n=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],d=Math.hypot(b[0]-a[0],b[1]-a[1]);n.push(a,[(a[0]+b[0])/2+(R()-.5)*d*.28,(a[1]+b[1])/2+(R()-.5)*d*.28]);});p=n;}return p;};
  const toSheet=(px,py)=>rot?[py,W-px]:[px,py],shapes=ISLANDS.map(rough),mask=gameCanvas(),q=4,mw=Math.ceil(cw/q),mh=Math.ceil(ch/q);mask.width=mw;mask.height=mh;const m=mask.getContext('2d',{willReadFrequently:true});m.fillStyle='#fff';
  shapes.forEach(p=>{m.beginPath();p.forEach(([a,b],i)=>{const [u,v]=toSheet(a,b);i?m.lineTo(u/q,v/q):m.moveTo(u/q,v/q);});m.closePath();m.fill();});
  const md=m.getImageData(0,0,mw,mh).data,inside=new Uint8Array(mw*mh);for(let i=0;i<inside.length;i++)inside[i]=md[i*4+3]>127?1:0;
  // how far each point lies from the shore, inland positive
  const dist=(want)=>{const f=new Float32Array(mw*mh);for(let i=0;i<f.length;i++)f[i]=inside[i]===want?1e4:0;for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){const k=j*mw+i;if(!f[k])continue;if(i)f[k]=Math.min(f[k],f[k-1]+1);if(j){f[k]=Math.min(f[k],f[k-mw]+1);if(i)f[k]=Math.min(f[k],f[k-mw-1]+1.41);if(i<mw-1)f[k]=Math.min(f[k],f[k-mw+1]+1.41);}}
    for(let j=mh-1;j>=0;j--)for(let i=mw-1;i>=0;i--){const k=j*mw+i;if(!f[k])continue;if(i<mw-1)f[k]=Math.min(f[k],f[k+1]+1);if(j<mh-1){f[k]=Math.min(f[k],f[k+mw]+1);if(i<mw-1)f[k]=Math.min(f[k],f[k+mw+1]+1.41);if(i)f[k]=Math.min(f[k],f[k+mw-1]+1.41);}}return f;};
  const land=dist(1),sea=dist(0),hgt=new Float32Array(mw*mh),sd=(i,j)=>{i=clamp(i,0,mw-1);j=clamp(j,0,mh-1);const k=j*mw+i;return inside[k]?land[k]:-sea[k];};
  const ranges=[[880,690,1.3],[905,655,1.2],[930,640,1.1],[860,705,1],[955,690,1],[980,760,1.6],[1010,690,.9],[1060,600,.9],[1140,520,1],[1160,440,1.1],[1150,360,1],[1180,300,.9],[520,780,.8],[470,790,.9],[400,790,.8],[340,800,.7],[520,920,1],[480,935,.8],[250,930,1],[270,1000,1.1],[300,960,.8],[790,680,.9],[760,700,.8],[1400,160,1],[1460,130,.9],[1340,190,.8],[700,880,.8]].map(([a,b,s])=>{const [u,v]=toSheet(a*MAP_SCALE,b*MAP_SCALE);return [u,v,s];});
  for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){const k=j*mw+i;if(!inside[k])continue;let h=noise(i*q,j*q,90)*.6+noise(i*q+500,j*q,34)*.4;for(const [u,v,s] of ranges){const d=Math.hypot(i*q-u,j*q-v)/(64*s);if(d<1)h+=(1-d)*(1-d)*1.1*s;}hgt[k]=h*Math.min(1,land[k]/7);}
  const smooth=(f,X,Y)=>{const a=clamp(X/q-.5,0,mw-2),b=clamp(Y/q-.5,0,mh-2),i=a|0,j=b|0,u=a-i,v=b-j,k=j*mw+i;return (f[k]*(1-u)+f[k+1]*u)*(1-v)+(f[k+mw]*(1-u)+f[k+mw+1]*u)*v;};
  const signed=new Float32Array(mw*mh);for(let j=0;j<mh;j++)for(let i=0;i<mw;i++)signed[j*mw+i]=sd(i,j);
  const im=x.createImageData(cw,ch),px=new Uint32Array(im.data.buffer);
  for(let Y=0;Y<ch;Y++)for(let X=0;X<cw;X++){const wob=(noise(X,Y,11)-.5)*2.2,s=smooth(signed,X,Y)+wob*.7,h=hash(X,Y,1);let c,f=1;
    if(s<0){const deep=clamp(-s/26,0,1);c=mix([104,174,178],[48,104,136],Math.sqrt(deep));if(-s<1.1)c=[226,240,236];else if(-s>3&&-s<3.9&&noise(X,Y,16)>.42)c=mix(c,[214,234,234],.6);
      if(deep>.35){const w=hash(X>>4,Y>>2,3);if(w<5&&(Y&3)===0)f=1.16;}f*=.98+h%5*.008;}
    else{const e=smooth(hgt,X,Y),sl=smooth(hgt,X+3,Y+3)-smooth(hgt,X-3,Y-3),n=noise(X,Y,19);
      c=s<1.5?[232,214,164]:e<.42?mix([150,176,90],[120,156,76],n):e<.8?mix([112,148,72],[92,130,68],n):mix([112,122,76],[142,130,106],clamp((e-.8)*1.6,0,1));
      f=clamp(1-sl*1.9,.68,1.26)*(h<8?.93:h>93?1.07:1);if(s>=1.5&&s<2.3)f*=.88;}
    px[Y*cw+X]=(255<<24|Math.min(255,c[2]*f)<<16|Math.min(255,c[1]*f)<<8|Math.min(255,c[0]*f))>>>0;}
  x.putImageData(im,0,0);x.imageSmoothingEnabled=false;
  // farmed plains
  [[700,820,40],[815,760,36],[1130,730,56],[960,540,34],[250,880,34],[560,830,30],[1190,500,30]].forEach(([a,b,r],n)=>{const [u,v]=toSheet(a*MAP_SCALE,b*MAP_SCALE);for(let i=0;i<r*.55;i++){const A=hash(i,n,1)*.0628,d=Math.sqrt(hash(i,n,2)/99)*r*1.1,X=Math.round((u+Math.cos(A)*d)/18)*18,Y=Math.round((v+Math.sin(A)*d*.8)/12)*12;if(smooth(signed,X,Y)<5)continue;const cc=['#c8bd62','#8fb45a','#6f9f8c','#b3a552'][hash(i,n,3)%4];x.fillStyle='#6d7a43';x.fillRect(X,Y,17,11);x.fillStyle=cc;x.fillRect(X+1,Y+1,15,9);x.fillStyle='rgba(50,70,40,.28)';for(let k=2;k<9;k+=3)x.fillRect(X+2,Y+k,13,1);}});
  // roads, ferries where they cross the sea
  const done=new Set();PROVINCES.forEach(p=>p.links.forEach(l=>{const k=[p.id,l].sort().join();if(done.has(k))return;done.add(k);const t=PROVINCES.find(z=>z.id===l),[ax,ay]=toSheet(p.x,p.y),[bx,by]=toSheet(t.x,t.y),mx=(ax+bx)/2+16,my=(ay+by)/2-16,n=Math.hypot(bx-ax,by-ay);
    for(const pass of [0,1])for(let i=0;i<=n;i+=1.5){const u=i/n,X=(1-u)*(1-u)*ax+2*u*(1-u)*mx+u*u*bx+(noise(i,p.x,23)-.5)*9,Y=(1-u)*(1-u)*ay+2*u*(1-u)*my+u*u*by+(noise(i,p.y+77,23)-.5)*9;if(smooth(signed,X,Y)<1){if(pass&&(i/8|0)%2){x.fillStyle='#eef6f2';x.fillRect(X-1|0,Y-1|0,3,2);}}else{x.fillStyle=pass?'#d9bd85':'#7c6440';const r=pass?2:3;x.fillRect(X-r|0,Y-r+(pass?0:1)|0,r*2,r*2);}}}));
  // mountains and woods, far ones first
  const things=[];ranges.forEach(([u,v,s],n)=>{for(let k=0;k<3;k++){const X=u+(k?(k===1?-24:22)*s:0),Y=v+(k?9*s+k*3:0);if(smooth(signed,X,Y)>3)things.push([X,Y,peak(k?s*.72:s*1.12,(n+k)%4)]);}});
  const near=(X,Y,r)=>PROVINCES.some(p=>{const [u,v]=toSheet(p.x,p.y);return Math.abs(u-X)<r&&Y-v>-r*.9&&Y-v<r*1.1;});
  for(let i=0;i<4200;i++){const X=R()*cw,Y=R()*ch;if(noise(X+900,Y,64)<.5||smooth(signed,X,Y)<3.4||near(X,Y,34)||smooth(hgt,X,Y)>1.1)continue;things.push([X,Y,mapTree(hash(i,1,1)<9?3:hash(i,2,2)<32?4:i%3)]);}
  things.sort((a,b)=>a[1]-b[1]).forEach(([X,Y,s])=>x.drawImage(s.detail,Math.round(X-s.cx*2),Math.round(Y-s.base*2)));
  // small boats and a compass rose
  const boat=(X,Y)=>{x.fillStyle='rgba(20,50,70,.35)';x.fillRect(X-9,Y+2,20,3);x.fillStyle='#5d4030';x.fillRect(X-8,Y-1,17,3);x.fillRect(X-6,Y+2,13,1);x.fillStyle='#f0e6cc';x.fillRect(X-5,Y-14,11,11);x.fillStyle='#c0453a';x.fillRect(X-5,Y-10,11,2);x.fillStyle='#4a3428';x.fillRect(X,Y-16,1,15);};
  [[660,560],[210,700],[900,930],[1330,560],[1120,130],[420,1060],[1420,330]].forEach(([a,b])=>{const [u,v]=toSheet(a*MAP_SCALE,b*MAP_SCALE);if(smooth(signed,u,v)<-6)boat(Math.round(u),Math.round(v));});
  x.save();x.translate(cw-110,ch-110);if(rot)x.rotate(-Math.PI/2);for(let k=0;k<4;k++){x.rotate(Math.PI/2);x.beginPath();x.moveTo(0,-34);x.lineTo(7,-7);x.lineTo(0,0);x.lineTo(-7,-7);x.closePath();x.fillStyle=k===3?'#c0453a':'#f3ead2';x.fill();x.strokeStyle='#2a2430';x.lineWidth=1.5;x.stroke();}x.restore();
  x.strokeStyle='#33231f';x.lineWidth=8;x.strokeRect(4,4,cw-8,ch-8);x.strokeStyle='#c49a55';x.lineWidth=2;x.strokeRect(9,9,cw-18,ch-18);
  c.getContext('2d').drawImage(hd,0,0,c.width,c.height);c.detail=hd;return c;
}
/* One little model for each kind of place. Kage blue and a rising-sun standard once it is yours. */
function mapPlace(kind,own,col,f,home){
  const mine=[62,84,146],hue=own?mine:mul(rgb(col),.8),K=kit(kind==='keep'?104:86,70,kind==='keep'?104:84),S=K.S,cx=kind==='keep'?51.5:42.5,cy=34,roof=tiles(kind==='keep'&&!own?[104,38,40]:hue,GOLD);
  const pole=(x,y,h,c,sun)=>{K.box(x,y,0,x,y,h,TIMBER);for(let z=h-20;z<h;z++)for(let i=1;i<9;i++){const a=i-4.5,b=z-h+11,r=Math.hypot(a,b),ray=Math.floor((Math.atan2(b,a)+Math.PI)/(Math.PI/6))%2;K.set(x+i,y,z,sun?(r<2.8||ray?[200,48,42]:[248,244,236]):z%7<2?[244,238,222]:c);K.set(x+i,y+1,z,sun?(r<2.8||ray?[200,48,42]:[248,244,236]):z%7<2?[244,238,222]:c);}K.box(x,y,h,x+9,y,h,TIMBER);};
  if(kind==='castle'||kind==='keep'){const b=kind==='keep'?1.3:1,n=kind==='keep'?3:2;for(let z=0;z<13*b;z++){const e=z*.32;K.box(cx-27*b+e,cy-20*b+e,z,cx+27*b-e,cy+20*b-e,z,(x,y,k)=>stones(x+y,k,1));}let z=Math.round(13*b);
    for(let i=0;i<n;i++){const h=(20-i*6)*b;K.walls(cx,cy,h,h*.72,z,z+11,(s,t,len,k)=>{const u=k-z;return t<1||t>len-2?TIMBER:u<3?[70,62,64]:u>4&&u<9&&t%8>2&&t%8<6?(i?GLOW:[46,38,46]):PLASTER;},true);K.roof(cx,cy,z+12,8,h+8,h*.72+8,h-3,h*.72-3,1.5,roof,{up:2});z+=20;}
    K.roof(cx,cy,z-1,7,(20-(n-1)*6)*b+4,14*b-4,8,1.5,1.3,roof);[-1,1].forEach(s=>K.box(cx+s*8-1,cy-1,z+6,cx+s*8+1,cy+1,z+11,GOLD));K.box(cx-6,cy+18*b,0,cx+6,cy+20*b,9,(x,y,k)=>k>7?TIMBER:[92,58,42]);}
  else if(kind==='fort'||kind==='dojo'){const wood=kind==='dojo'?[112,148,76]:own?[108,116,152]:WOOD;K.box(cx-30,cy-20,0,cx+30,cy+20,0,[156,128,86]);
    const pale=(x,y)=>{const h=12+hash(x,y,1)%4;for(let z=0;z<h;z++)K.box(x,y,z,x+2,y+2,z,mul(wood,(z===h-1?1.3:.8+hash(x,y,2)%5*.07)));};for(let x=-30;x<=30;x+=3){pale(cx+x,cy-20);if(Math.abs(x)>7)pale(cx+x,cy+20);}for(let y=-20;y<=20;y+=3){pale(cx-30,cy+y);pale(cx+30,cy+y);}
    [-8,7].forEach(x=>K.box(cx+x,cy+19,0,cx+x+2,cy+22,21,TIMBER));K.box(cx-12,cy+18,21,cx+12,cy+23,23,hue);[-22,-12].forEach(x=>[-14,-5].forEach(y=>K.box(cx+x,cy+y,0,cx+x+1,cy+y+1,30,TIMBER)));K.box(cx-24,cy-16,24,cx-9,cy-2,25,WOOD);K.roof(cx-17,cy-9,33,9,12,11,3,2,1.3,roof);
    K.walls(cx+9,cy-4,13,9,0,11,()=>PLASTER,true);K.roof(cx+9,cy-4,12,10,18,14,10,1.5,1.2,kind==='dojo'?thatch([206,168,92]):roof);if(!own&&!home)pole(cx+24,cy+12,40,rgb(col));}
  else if(kind==='band'){disc(S,0,cx,cy,27,(x,y)=>hash(x>>1,y>>1,1)<70?[150,122,82]:[132,106,70]);const tent=(x,y,r,h,c)=>{for(let z=0;z<h;z++){const w=r*(1-z/h);K.box(x-w,y-r*.7,z,x+w,y+r*.7,z,(a,b)=>Math.abs(a-x)<w*.42&&b>y+r*.7-1.5&&z<h*.6?[34,28,38]:Math.floor(b/5)%2?c:mul(c,1.18));}K.box(x,y-r*.8,h,x,y+r*.8,h,TIMBER);};
    tent(cx-12,cy-6,14,19,[116,100,78]);tent(cx+10,cy+2,17,25,[74,96,146]);crate(K,cx+20,cy+16,0,10,7,8);bale(K,cx-26,cy+15,0,11);K.box(cx-3,cy+20,0,cx-3,cy+20,34,WOOD);K.box(cx-4,cy+20,34,cx-2,cy+20,39,[206,212,224]);K.box(cx+27,cy+12,0,cx+28,cy+13,8,rgb(col));}
  else{disc(S,0,cx,cy,18,(x,y)=>hash(x>>1,y>>1,1)<70?[142,114,78]:[122,98,68]);for(let k=0;k<11;k++){const a=k/11*6.283;pebble(K,cx+Math.cos(a)*13,cy+Math.sin(a)*11,2.6,own?[104,122,168]:STONE);}for(let i=-10;i<=10;i++){K.box(cx+i,cy+i*.5,2,cx+i,cy+i*.5+2,4,WOOD);K.box(cx+i,cy-i*.5,3,cx+i,cy-i*.5+2,5,mul(WOOD,.8));}
    for(let z=4;z<26;z++){const t=(z-4)/22,r=(f?6.6:7.4)*(1-t)*(1+.2*Math.sin(z*.8+f*2)),X=cx+Math.sin(z*.4+f*2.4)*2.2*t;disc(S,z,X,cy,r,(a,b)=>{const e=Math.hypot(a-X,b-cy)/Math.max(1,r);return z<9?[255,240,190]:t>.62||e>.8?[238,104,46]:[250,190,72];});}
    if(!own&&!home){const c=rgb(col);for(let z=0;z<13;z++){const w=11*(1-z/13);K.box(cx-24-w*.6,cy-18,z,cx-24+w*.6,cy-6,z,c);}}}
  if(home){pole(3,cy+14,38,mine);pole(kind==='keep'?92:74,cy+14,38,mine);}else if(own)pole(kind==='keep'?92:75,cy+16,42,mine,true);
  S.emissive=[GLOW,GOLD,[255,240,190],[238,104,46],[250,190,72]];return mapSprite(K,cx);
}
