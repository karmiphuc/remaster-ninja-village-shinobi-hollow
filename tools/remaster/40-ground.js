/* ---------- Ground: fine pixels, bent tile edges, repainted one plot at a time ---------- */
const GROUND=[ // grass base, dark, light, tuft; earth; forest floor
  {g:[104,134,62],d:[88,116,56],l:[122,152,70],t:[150,180,84],e:[158,124,82],f:[62,88,48],flower:[[246,206,218],[250,240,214]]},
  {g:[92,128,58],d:[76,108,52],l:[108,146,64],t:[140,178,78],e:[154,120,78],f:[52,82,44],flower:[[250,236,150],[214,226,250]]},
  {g:[152,132,68],d:[130,110,60],l:[172,146,76],t:[200,164,80],e:[152,114,74],f:[104,82,46],flower:[[214,96,52],[236,160,66]]},
  {g:[222,228,232],d:[200,210,220],l:[238,242,244],t:[176,184,170],e:[184,172,160],f:[190,202,208],flower:[[236,240,244],[206,216,226]]}];
function noise(x,y,s){const a=Math.floor(x/s),b=Math.floor(y/s),u=x/s-a,v=y/s-b,q=t=>t*t*(3-2*t),h=(i,j)=>hash(a+i,b+j,s)/99;return lerp(lerp(h(0,0),h(1,0),q(u)),lerp(h(0,1),h(1,1),q(u)),q(v));}
const tileKind=(x,y)=>{if(x<0||y<0||x>=MAP_W||y>=MAP_H){x=clamp(x,0,MAP_W-1);y=clamp(y,0,MAP_H-1);}const i=idx(x,y);return G.roads[i]===1?'r':G.roads[i]===2?'s':{water:'w',forest:'f',ore:'o'}[G.tiles[i]]||'g';};
function paintTile(x,tx,ty,season){
  const C=GROUND[season],n=16*FINE,im=x.createImageData(n,n),d=new Uint32Array(im.data.buffer),near={};
  for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)near[a+','+b]=tileKind(tx+a,ty+b);
  const put=(i,j,c,f=1)=>{if(i>=0&&j>=0&&i<n&&j<n)d[j*n+i]=(255<<24|Math.min(255,c[2]*f)<<16|Math.min(255,c[1]*f)<<8|Math.min(255,c[0]*f))>>>0;};
  const first=near['0,0'],same=Object.values(near).every(k=>k===first);
  const kind=same?()=>first:(X,Y)=>{const wx=(noise(X,Y,13)-.5)*11+(noise(X+90,Y,5)-.5)*4,wy=(noise(X,Y+70,13)-.5)*11+(noise(X,Y+30,5)-.5)*4;return near[clamp(Math.floor((X+wx)/n)-tx,-1,1)+','+clamp(Math.floor((Y+wy)/n)-ty,-1,1)];};
  const land=[];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const X=tx*n+i,Y=ty*n+j,k=kind(X,Y),h=hash(X,Y,2);let c,f=1;
    if(k==='w'){const up=kind(X,Y-7)!=='w',dn=kind(X,Y+3)!=='w';
      if(season===3){c=mix([178,206,218],[206,224,232],noise(X,Y,17));if(hash(X>>3,Y+(X>>2),4)<3)c=[240,246,250];if(up)c=[150,178,196];}
      else{c=mix([48,96,124],[66,122,146],noise(X,Y,21));f=.96+hash(X>>2,Y>>1,1)%4*.02;if(up)c=[34,68,92];else if(dn)c=[140,190,196];}}
    else if(k==='r'){const g=noise(X,Y,24);c=mul(C.e,.92+g*.16);f=h<7?.82:h>95?1.16:1;if(hash(X>>1,Y>>1,6)<3)f*=.86;if(kind(X-3,Y)!=='r'||kind(X+3,Y)!=='r'||kind(X,Y-3)!=='r'||kind(X,Y+3)!=='r')f*=.84;}
    else if(k==='s'){const row=Math.floor(Y/9),q=X+(row%2)*8,cell=Math.floor(q/16),e=Y%9===0||((q%16)+16)%16===0;c=season===3?[190,196,204]:[146,142,136];f=e?.62:.9+hash(cell,row,3)%6*.045;if(!e&&(Y%9===1))f+=.1;if(!e&&season!==3&&hash(X>>1,Y>>1,8)<3)c=[118,132,92];}
    else if(k==='o'){c=mix([126,118,112],[150,140,130],noise(X,Y,9));f=h<8?.72:h>93?1.2:.94+hash(X>>2,Y>>1,5)%4*.04;if(hash(X>>1,Y>>1,9)<2)c=[186,112,72];}
    else{const a=noise(X,Y,37)*.6+noise(X,Y,11)*.4;c=k==='f'?mix(C.f,mul(C.f,1.2),a):a<.4?mix(C.d,C.g,a*2.5):a>.62?mix(C.g,C.l,(a-.62)*2.4):C.g;f=h<10?.93:h>92?1.06:1;if(k==='g')land.push(j*n+i);
      if(kind(X,Y+3)==='w'){c=mix(C.e,[90,74,58],.45);}}
    put(i,j,c,f);}
  const ok=new Set(land),green=(i,j)=>ok.has(j*n+i);
  for(let q=0;q<13;q++){const i=hash(tx,ty,q*3)*n/100|0,j=hash(tx,ty,q*3+1)*n/100|0,s=hash(tx,ty,q*3+2);if(!green(i,j)||!green(i,j-4))continue;
    if(s<14&&!near.skip){const f=C.flower[s%2];put(i,j,f);put(i+1,j,f,.88);put(i,j+1,C.d,.8);continue;}
    const H=3+s%4;for(const [a,b] of [[-2,-1],[0,0],[2,-1],[1,-2],[-1,-2]])for(let k=0;k<H+b;k++)put(i+a+(k>2?Math.sign(a):0),j-k,k>H-3?C.t:C.d,k>H-3?1:.84);}
  if(near['0,0']==='o'&&hash(tx,ty,5)<70)for(let q=0;q<3;q++){const i=6+hash(tx,ty,q+20)%34,j=8+hash(tx,ty,q+30)%32,r=3+hash(tx,ty,q)%4;for(let b=-r;b<=r;b++)for(let a=-r*1.3|0;a<=r*1.3;a++)if((a/1.3)**2+b*b<=r*r)put(i+a,j+b*.8|0,b<-r*.2?[178,172,168]:[104,98,98],a>r*.5?.84:1);}
  x.putImageData(im,tx*n,ty*n);
}
let groundKeys=[],groundFor=null;
function ground(){
  const real=villageSeason(),season=real===1?0:real,W=MAP_W*16,H=MAP_H*16;let c=RT.ground;
  if(!c||!c.detail||c.width!==W){c=gameCanvas();c.width=W;c.height=H;c.detail=gameCanvas();c.detail.width=W*FINE;c.detail.height=H*FINE;groundKeys=[];}
  if(groundFor!==c){groundKeys=[];groundFor=c;}
  const x=c.detail.getContext('2d'),todo=[],end=performance.now()+9,zx=VIEW.w/2/(VIEW.zoom*16)+2,zy=VIEW.h/2/(VIEW.zoom*16)+3,mx=VIEW.cx/16,my=VIEW.cy/16;RT.waterTiles=[];
  if(!groundKeys.length){x.fillStyle=FIELD_FILL();x.fillRect(0,0,c.detail.width,c.detail.height);}
  for(let ty=0;ty<MAP_H;ty++)for(let tx=0;tx<MAP_W;tx++){let k=season;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++)k+=tileKind(tx+a,ty+b);const i=ty*MAP_W+tx;if(k[5]==='w')RT.waterTiles.push([tx,ty]);if(groundKeys[i]!==k)todo.push([Math.abs(tx+.5-mx)<zx&&Math.abs(ty+.5-my)<zy?0:1,i,k,tx,ty]);}
  // what can be seen comes first; the rest follows over the next frames so that taps are never held up
  todo.sort((a,b)=>a[0]-b[0]);let n=0;for(;n<todo.length&&(n<4||performance.now()<end);n++){const [,i,k,tx,ty]=todo[n];groundKeys[i]=k;paintTile(x,tx,ty,season);}
  RT.ground=c;RT.groundDirty=n<todo.length;RT.groundSeason=real;
}
// trees of the wild forest, sorted with the buildings so that people pass behind them
const wood=new Map();
function wildTree(kind,season){const key=kind+','+season;if(wood.has(key))return wood.get(key);const K=kit(76,72,84),x=37.5,y=38;
  if(kind<3)pineAt(K,x,y,50+kind*8,season===3);else broadAt(K,x,y,46+(kind-3)*5,season===2?(kind===3?MAPLE:GOLDEN):kind===3?LEAVES:[[84,128,64],[128,170,84],[52,90,54]],season===3);
  const r=toSprite(bakePixels(K.S,{snow:season===3?74:0}),1,1,x,6);wood.set(key,r);return r;}
function forest(list,x0,x1,y0,y1){const s=villageSeason();for(let ty=Math.max(0,y0/16|0);ty<=Math.min(MAP_H-1,(y1+30)/16|0);ty++)for(let tx=Math.max(0,x0/16|0);tx<=Math.min(MAP_W-1,x1/16|0);tx++){
  const i=idx(tx,ty);if(G.tiles[i]!=='forest'||G.roads[i]||G.bmap[i]>=0)continue;const h=hash(tx,ty,41);if(h<12)continue;list.push({y:ty*16+9+h%6,wild:wildTree(h%5,s),x:tx*16+(hash(tx,ty,7)%9-4),py:ty*16+(h%6-6)});}}
// ripples move over the painted water
const ripple=[];
function ripples(ctx){const f=Math.floor(RT.t*2.5)%4;if(!ripple.length)for(let k=0;k<8;k++){const c=gameCanvas(),hd=gameCanvas();c.width=c.height=16;hd.width=hd.height=48;const x=hd.getContext('2d');for(let q=0;q<7;q++){const i=hash(k>>2,q,1)*.42|0,j=(hash(k>>2,q,2)*.46|0),L=3+hash(q,k>>2,3)%6;x.fillStyle=q%3?'rgba(150,200,214,.55)':'rgba(226,244,248,.7)';x.fillRect((i+(k%4)*2)%(48-L),j,L-(k%4===q%4?2:0),1);}c.detail=hd;ripple.push(c);}
  for(const [x,y] of RT.waterTiles)artDraw(ctx,ripple[(hash(x,y,3)%2)*4+(f+hash(x,y,9))%4],x*16,y*16);}
