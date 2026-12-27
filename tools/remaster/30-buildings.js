/* ---------- Every building of the game, as stacks ---------- */
const CLOTH={indigo:[62,84,140],red:[178,56,46],green:[86,134,66],white:[232,224,204],pink:[206,122,152],gold:[214,166,72],dark:[48,48,60]};
const TILE_COL={slate:[74,74,92],navy:[62,78,122],plum:[112,82,130],blue:[70,104,142],umber:[96,78,62],clay:[142,90,60],teal:[52,88,104],moss:[70,106,72],iron:[82,82,92],bark:[112,80,56]};
const RED=[176,58,48],WATER=[58,112,142],WATERL=[120,176,196],SOIL=[112,82,54],LEAF=[92,142,64],LEAFD=[58,100,54],LEAFL=[142,184,90],GRAVEL=[222,214,194];
function board(K,pb,cx,y,z0,s=2){ // a flat picture from the game's own painters, stood up as a sign
  for(let j=0;j<pb.h;j++)for(let i=0;i<pb.w;i++){const v=pb.d[j*pb.w+i];if(!v)continue;const c=[v&255,v>>8&255,v>>16&255];
    K.box(cx-pb.w*s/2+i*s,y,z0+(pb.h-1-j)*s,cx-pb.w*s/2+i*s+s-1,y+1,z0+(pb.h-1-j)*s+s-1,c);}
}
function goodsBoard(good){const p=new PB(9,8);signIcon(p,0,0,good);return p;}
function barrel(K,x,y,z,r,h,top){for(let k=0;k<h;k++)disc(K.S,z+k,x,y,r,k===1||k===h-3?[84,62,44]:k===h-1?(top||mul(WOOD,.6)):mul(WOOD,.95+hash(k,x,1)%3*.03));}
function crate(K,x,y,z,w,d,h){K.box(x,y,z,x+w,y+d,z+h,(a,b,c)=>c===z+h?mul(WOOD,a%4?1.12:.86):(c===z||c===z+h-1||a===x||a===x+w)?mul(WOOD,.62):mul(WOOD,(c%4)?.9:.74));}
function bale(K,x,y,z,len=15){for(let i=0;i<len;i++)for(let a=-4;a<=4;a++)for(let b=-4;b<=4;b++)if(a*a+b*b<=17)K.set(x+i,y+a,z+4+b,i%6===2?[122,88,48]:mul([214,180,106],.86+hash(i,a,b)%5*.05));}
function lampPair(K,xs,y,z,col=REDLAMP){xs.forEach(x=>{for(let k=0;k<9;k++)disc(K.S,z+k,x,y,k===0||k===8?1.5:2.6,k===0||k===8?DARKW:col);});}
function shrub(K,x,y,r,c=LEAF){ball(K.S,x,y,r*.7,r,r,r,(a,b,z)=>{const h=hash(a>>1,b>>1,z>>1);return h<24?mul(c,1.28):h>78?mul(c,.7):c;});}
function pebble(K,x,y,r,c=STONE){ball(K.S,x,y,0,r*1.25,r,r,(a,b,z)=>mul(c,.9+hash(a>>1,b>>1,z>>1)%5*.05));}
/* The common house. hx, hy half sizes; roof 'tile'|'thatch'; up = storeys above the first; open = a wide open front. */
function house(o){
  const wide=o.tw||2,hx=o.hx||(wide===3?57:35),hy=o.hy||24,H=o.wall||25,up=o.up||0,over=o.over??7,cx=wide*24+8,cy=o.cy||38,wood=o.wood||TIMBER,plaster=o.plaster||PLASTER;
  const K=kit(wide*48+17,(o.depth||104),(o.high||86)+up*28),S=K.S;let z=0;
  K.box(cx-hx-3,cy-hy-3,0,cx+hx+3,cy+hy+4,2,(x,y,k)=>k===2?mul(o.floor||WOOD,y%4?.95:.74):stones(x+y,k+1,1));z=3;
  const front=o.front||function(t,len,h,HH){
    const m=Math.abs(t-(len-1)/2),dw=o.door||9;
    if(o.open&&t>=o.open[0]&&t<=o.open[1]&&h<HH-3)return null;
    if(m<=dw&&h<HH-3)return m>dw-1.5?wood:h>HH-9?(o.noren?(Math.round(t)%5===0?mul(o.noren,.62):Math.round(t)%5===3&&h===HH-6?PLASTER:o.noren):[40,30,30]):[38,29,30];
    if(h<5)return t%2?mul(WOOD,.6):mul(WOOD,.72);
    const q=(m-dw)|0;if(h>5&&h<HH-3&&q>2&&q%12>1)return shoji(q%12-2,10,h,6,HH-4);
    return null===o.plain?plaster:mul(plaster,.93+hash(t>>1,h>>1,2)%4*.025);
  };
  const storey=(hx,hy,z0,h,first)=>K.walls(cx,cy,hx,hy,z0,z0+h,(s,t,len,zz)=>{const k=zz-z0;
    if(t<2||t>len-3||k>h-2)return wood;
    if(s===2&&first)return front(t,len,k,h);
    if(s===2){if(k<3)return o.rail||mul(wood,.8);const u=t%13;return u===0?wood:k>4&&k<h-2&&u>2&&u<11?shoji(u-3,8,k,5,h-3):plaster;}
    if(t%14===0)return wood;return k<5?mul(WOOD,.66):mul(plaster,.92);},!o.open||!first);
  storey(hx,hy,z,H,true);
  if(o.open){K.box(cx-hx+2,cy-hy+2,3,cx+hx-2,cy-hy+3,3+H-3,mul(o.back||[122,92,64],1));}
  const paint=o.roof==='thatch'?thatch(o.col):tiles(o.col,o.trim);z+=H+1;
  let rx=hx+over,ry=hy+over+(o.eave||2),sx=hx,sy=hy;
  for(let n=0;n<up;n++){K.roof(cx,cy,z,9,rx,ry,sx-5,sy-4,1.4,paint,{up:2});sx-=5;sy-=4;storey(sx,sy,z+8,18,false);z+=27;rx=sx+over;ry=sy+over;}
  const n=o.rise||(o.roof==='thatch'?25:18);
  K.roof(cx,cy+1,z,n,rx,ry,Math.max(6,rx*(o.ridge||.62)),1.6,o.roof==='thatch'?1.1:1.28,paint,{up:o.roof==='thatch'?0:2});
  const rr=Math.max(6,rx*(o.ridge||.62));
  if(o.roof==='thatch'){K.box(cx-rr-1,cy-1,z+n-1,cx+rr+1,cy+3,z+n+2,(x,y,k)=>mul(o.col,k===z+n+2?.95:.58));for(let i=-Math.floor(rr/8)*8;i<=rr;i+=8)K.box(cx+i-1,cy-3,z+n,cx+i+1,cy+5,z+n+2,DARKW);}
  else{K.box(cx-rr-1,cy-1,z+n,cx+rr+1,cy+3,z+n+2,(x,y,k)=>mul(o.col,k===z+n+2?1.55:.8));if(o.gold)[-1,1].forEach(s=>K.box(cx+s*rr-2,cy-1,z+n+2,cx+s*rr+2,cy+3,z+n+7,GOLD));}
  S.emissive=[GLOW,REDLAMP,EMBER];K.top=z+n+2;K.eave=3+H;K.cx=cx;K.cy=cy;K.hx=hx;K.hy=hy;K.front=cy+hy+over+2;
  if(o.sign)board(K,o.sign,cx,K.front-4,K.eave+3,2);
  if(o.extra)o.extra(K,S);
  K.spr={cx};return K;
}
function shopHouse(id,lv){
  const T={onigiri:['plum','white','rice'],pickle:['blue','green','veg'],noodle:['slate','red','noodle'],teahouse:['umber','green','tea'],crafts:['clay','gold','wood'],smithy:['iron','dark','ore'],kimono:['teal','pink','silk']}[id],col=TILE_COL[T[0]];
  return house({col,trim:mul(col,1.5),noren:CLOTH[T[1]],up:lv>1?1:0,rail:T[1]==='red'?RED:null,sign:goodsBoard(T[2]),gold:lv>2,extra(K,S){const y=K.cy+K.hy+12,x=K.cx;
    if(id==='onigiri'){crate(K,x-34,y-6,0,14,9,9);for(let i=0;i<3;i++)ball(S,x-31+i*5,y-2,12,2.4,2.4,2.8,(a,b,z)=>z<11?[40,46,40]:[250,246,232]);}
    if(id==='pickle')[[-31,0],[-22,3],[27,1]].forEach(b=>{barrel(K,x+b[0],y-3+b[1],0,5,10,[128,164,84]);pebble(K,x+b[0],y-3+b[1],0);});
    if(id==='noodle'){lampPair(K,[x-27,x+27],K.cy+K.hy+8,11);for(let z=0;z<7;z++)K.box(x+20,y-2,z,x+34,y+4,z,z===6?mul(WOOD,1.15):z<2?null:mul(WOOD,.7));}
    if(id==='teahouse'){lampPair(K,[x-27],K.cy+K.hy+8,11);K.box(x+27,y,0,x+28,y+1,27,DARKW);for(let z=0;z<7;z++)disc(S,22+z,x+27.5,y,13*(1-z/7.5),(a,b)=>Math.floor((Math.atan2(b-y,a-x-27.5)+4)*2.6)%2?RED:mul(RED,.8));K.box(x+18,y+3,4,x+36,y+8,5,RED);[20,34].forEach(q=>K.box(x+q,y+4,0,x+q+1,y+7,3,TIMBER));}
    if(id==='crafts'){for(let i=0;i<3;i++){const a=x+20+i*7;for(let z=0;z<9;z++)disc(S,z,a,y,2.4,z%4===1?RED:[232,176,112]);ball(S,a,y,11,3,3,3,(q,r,z)=>z>11?[42,32,32]:[246,214,176]);}crate(K,x-34,y-4,0,12,7,6);}
    if(id==='smithy'){K.box(x+20,K.cy-14,K.eave+4,x+30,K.cy-5,K.top+7,(a,b,z)=>z>K.top+5?EMBER:stones(a+b,z,1));K.box(x-30,y-2,0,x-23,y+3,6,mul(WOOD,.8));K.box(x-33,y-1,7,x-20,y+2,10,(a,b,z)=>z===10?[176,182,196]:[96,100,114]);barrel(K,x+30,y,0,5,8,WATER);}
    if(id==='kimono'){K.box(x+17,y,17,x+36,y+1,18,TIMBER);[18,35].forEach(q=>K.box(x+q,y,0,x+q,y+1,17,TIMBER));K.box(x+20,y,4,x+33,y+1,16,(a,b,z)=>z===9||z===10?GOLD:hash(a>>1,z>>1,3)<16?[250,232,236]:CLOTH.pink);lampPair(K,[x-27],K.cy+K.hy+8,11,GLOW);}
  }});
}
const FIG=[[70,92,152],[170,64,56],[92,120,82],[130,90,140]];
function standMan(K,x,y,z,robe,arms){const S=K.S;ball(S,x,y,z+6,3,2.6,7,robe);K.box(x-2,y-1,z,x+2,y+1,z+1,[52,42,44]);ball(S,x,y,z+15,3,3,3.2,(a,b,c)=>c>z+16||b<y-1?[42,32,34]:[240,200,160]);disc(S,z+19,x,y,1.3,[42,32,34]);if(arms)for(let i=0;i<13;i++)K.set(x+arms*(2+i*.75),y+2,z+9+i*.9,i<3?[90,60,44]:[206,184,140]);}
function forge(id,variant,lv){
  const F=ARMY_FORGES[id],armor=variant>=4,cloth=armor?[70,130,72]:[184,62,52],p=new PB(18,15),flag=new PB(12,30);armyForgePlaque(p,1,1,F.type,F.cloth);
  const old=new PB(48,60);armyForgeBanner(old,48,18,32,armor,armor?'#3d7d45':'#b83f35');let x0=48,y0=60,x1=0,y1=0;for(let y=0;y<60;y++)for(let x=0;x<48;x++)if(old.d[y*48+x]){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const ban=new PB(Math.max(1,x1-x0+1),Math.max(1,y1-y0+1));for(let y=0;y<ban.h;y++)for(let x=0;x<ban.w;x++)ban.d[y*ban.w+x]=old.d[(y+y0)*48+x+x0];
  return house({tw:3,col:mul(rgb(F.roof),1.25),trim:mul(rgb(F.roof),1.7),wood:DARKW,plaster:[196,180,152],noren:cloth,open:[14,76],high:lv>1?100:84,back:[92,70,54],extra(K,S){const x=K.cx,y=K.cy+K.hy;
    K.box(x-40,y-30,3,x-20,y-12,13,(a,b,z)=>z>11?(hash(a,b,z)<72?EMBER:[255,210,110]):b>y-14&&z>5&&z<11&&Math.abs(a-x+30)<6?EMBER:stones(a+b,z,2));
    K.box(x-6,y-10,3,x+1,y-5,8,mul(WOOD,.8));K.box(x-10,y-10,9,x+5,y-5,12,(a,b,z)=>z===12?[186,192,206]:[92,96,110]);
    K.box(x-42,K.eave&&y+1,K.eave-6,x+18,y+2,K.eave-1,(a,b,z)=>a%9===0?mul(cloth,.6):cloth);
    // the rack of finished work names the forge even before its plaque does
    K.box(x+25,y+3,0,x+26,y+4,20,TIMBER);K.box(x+44,y+3,0,x+45,y+4,20,TIMBER);K.box(x+25,y+3,14,x+45,y+4,15,WOOD);
    for(let i=0;i<4;i++){const a=x+28+i*4;for(let z=2;z<22;z++){const c=F.type==='inf'?(z<7?[92,60,44]:z===7?GOLD:[206,210,220]):F.type==='gun'?(z<8?[122,80,50]:[92,98,112]):F.type==='arc'?[186,136,76]:[150,96,56];K.set(a+(F.type==='arc'?Math.sin(z/22*3.14)*3:z*.12),y+5,z,c);K.set(a+1+(F.type==='arc'?Math.sin(z/22*3.14)*3:z*.12),y+5,z,c);}}
    if(armor)ball(S,x+35,y+9,8,6,4,8,(a,b,z)=>z%3===0?GOLD:[92,104,120]);
    barrel(K,x-52,y+7,0,5,9,WATER);crate(K,x+48,y+3,0,10,8,7);
    for(let i=1;i<lv;i++){const q=i===1?x+34:x-34;K.box(q-5,K.cy-12,K.eave+6,q+5,K.cy-3,K.top+12,(a,b,z)=>z>K.top+9?mul(STONE,.55):stones(a+b,z,i));K.box(q-2,K.cy-9,K.top+12,q+2,K.cy-6,K.top+13,EMBER);}
    board(K,p,x-6,K.front-6,K.eave+4,2);board(K,ban,x+50,K.front-1,10,1.6);
  }});
}
function field(id,v){
  const y1=5+deep(94),K=kit(112,y1+6,18),S=K.S,x0=8,x1=103,y0=5,edge=(x,y,z)=>hash(x>>1,y>>1,z)<46?[112,136,64]:[134,108,72];
  K.box(x0,y0,0,x1,y1,3,(x,y,z)=>{const e=Math.min(x-x0,x1-x,y-y0,y1-y);return e<4?edge(x,y,z):z<2?(id==='paddy'?(z===1?(hash(x>>2,y,3)<9?[170,208,214]:hash(x>>3,y>>1,5)<30?[70,124,142]:WATER):null):mul(SOIL,.9+hash(x>>1,y>>1,1)%4*.05)):null;});
  if(id==='paddy')for(let y=y0+9;y<y1-5;y+=9)for(let x=x0+9;x<x1-5;x+=8){const H=8+hash(x,y,2)%4,a=v?[204,168,72]:[116,170,70],lo=v?[134,124,58]:[62,112,58],tip=v?[240,208,108]:[178,210,98];
    for(let z=1;z<H;z++)for(const q of [[0,0],[1,0],[-1,1],[1,-1],[0,1]])if(z<H-2||hash(x+q[0],y,z)<60)K.set(x+q[0]*(1+(z>H-5)),y+q[1],z,z>H-3?tip:mix(lo,a,z/H));}
  if(id==='veggie')for(let y=y0+11;y<y1-7;y+=14){K.box(x0+6,y-3,1,x1-6,y+3,3,(x,b,z)=>mul(SOIL,z===3?1.2:.95));for(let x=x0+12;x<x1-7;x+=10){ball(S,x,y+1,4,2.4,2.4,3,[246,242,228]);for(let k=0;k<7;k++){const a=k*.9;for(let r=1;r<5;r++)K.set(x+Math.cos(a)*r,y+Math.sin(a)*r,6+r*.9,r>3?LEAFL:LEAF);}}}
  if(id==='teafield')for(let y=y0+12;y<y1-6;y+=17){for(let x=x0+7;x<x1-6;x+=1)for(let b=-6;b<=6;b++){const h=7+Math.sin(x*.42+y)*1.2-b*b*.13;for(let z=2;z<h+3;z++)K.set(x,y+b,z,z>h+1?(hash(x>>1,b,y)<(v?46:26)?LEAFL:LEAF):LEAFD);}}
  return {K,cx:55.5,shadow:false,drop:1};
}
function pondKit(w,h,o={}){const K=kit(w+16,h+8,24),cx=w/2+7.5,cy=h/2+3.5;return {K,S:K.S,cx,cy,water(x,y,rx,ry){for(let b=Math.floor(-ry-5);b<=ry+5;b++)for(let a=Math.floor(-rx-6);a<=rx+6;a++){const q=Math.hypot(a/rx,b/ry);if(q<1)K.set(x+a,y+b,0,o.ice?(hash(a>>2,b>>1,2)<16?[232,240,244]:[176,206,218]):hash((a+b)>>2,b,3)<7?WATERL:q>.86?mul(WATER,.72):mix(WATER,[44,88,120],hash(a>>3,b>>2,1)%4*.12));}
    for(let k=0;k<30;k++){const t=k/30*6.283;pebble(K,x+Math.cos(t)*(rx+2),y+Math.sin(t)*(ry+2),2.6+hash(k,1,1)%3,hash(k,2,3)<30?[118,128,96]:STONE);}},
  koi(x,y,c){for(let i=0;i<7;i++)for(let j=-1;j<=1;j++)if(Math.abs(j)<=(i>1&&i<5?1:0))K.set(x+i,y+j,1,i===3||i===5?[250,244,230]:c);}};}
function arch(K,x,y,len,h){for(let i=0;i<=len;i++){const t=i/len*2-1,z=Math.round(h*(1-t*t))+1;for(let b=-7;b<=7;b++){K.set(x+i,y+b,z,mul(WOOD,i%4?.98:.66));K.set(x+i,y+b,z-1,mul(TIMBER,.8));}[-8,8].forEach(b=>{K.box(x+i,y+b,z-1,x+i,y+b,z+1,RED);K.box(x+i,y+b,z+6,x+i,y+b,z+7,mul(RED,1.15));if(i%8===0||i===len)K.box(x+i,y+b,z,x+i+1,y+b,z+9,mul(RED,.85));});}}
function pineAt(K,x,y,h,snow){const S=K.S;for(let z=0;z<h;z++)disc(S,z,x+Math.sin(z/9)*2.5,y,3-z/h*1.6,z%4?[96,66,50]:[74,50,40]);
  const n=Math.max(3,Math.round(h/11));for(let i=0;i<n;i++){const t=i/(n-1),a=i*2.3,r=(1-t)*h*.17,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r*.8,pz=h*(.42+.58*t),R=h*(.27-.12*t)*(snow?.78:1);
    ball(S,px,py,pz,R,R*.9,R*.34+1.5,(q,b,z)=>{const e=hash(q>>1,b>>1,z>>1);return z>pz+R*.12?(e<34?[112,166,120]:[74,126,98]):e<24?[40,78,70]:[52,96,80];});}}
function broadAt(K,x,y,h,pal,bare){const S=K.S;for(let z=0;z<h*.72;z++)disc(S,z,x+Math.sin(z/11)*3,y,Math.max(1.2,4-z*.05-(z<3?-1.5:0)),z%5<2?[84,58,54]:[108,76,68]);
  const P=[[0,0,.8,.33,.22],[-.27,-.06,.6,.26,.17],[.28,-.04,.62,.26,.17],[-.14,.22,.58,.25,.16],[.19,.21,.56,.25,.15],[0,-.24,.66,.24,.17]];
  if(bare){P.forEach(([a,b,c],n)=>{for(let s=0;s<1;s+=.02){const z=h*(.42+(c-.3)*s*1.05);K.box(x+a*h*s,y+b*h*s,z,x+a*h*s+1,y+b*h*s,z+1,[96,70,64]);if(s>.45&&hash(s*60,n,1)<60)for(let r=1;r<6;r++)K.set(x+a*h*s+(hash(n,s*50,2)-50)/50*r,y+b*h*s,z+r,[112,84,76]);}});return;}
  P.forEach(([a,b,c,r,q],n)=>{const px=x+a*h,py=y+b*h,pz=h*c,R=r*h;ball(S,px,py,pz,R,R*.92,q*h,(i,j,z)=>{const e=hash(i>>1,j>>1,z>>1);if(hash(i,j,z)<5)return null;return z>pz+q*h*.25?(e<50?pal[1]:pal[0]):z<pz-q*h*.35?pal[2]:e<20?pal[1]:e>82?pal[2]:pal[0];});});}
const BLOSSOM=[[240,164,188],[255,214,224],[204,108,146]],LEAVES=[[104,152,70],[152,192,98],[62,108,58]],GOLDEN=[[222,150,56],[246,194,92],[166,92,44]],MAPLE=[[206,78,48],[238,124,68],[146,46,42]];
function tree(id,v,season){const K=kit(70,70,76),x=34.5,y=36;
  if(id==='pine')pineAt(K,x,y,46+v*5,season===3);
  else if(id==='sakura')broadAt(K,x,y,48+v*3,season===2?(v===1?MAPLE:GOLDEN):season===1?LEAVES:v===2?[[248,220,228],[255,244,244],[222,166,186]]:BLOSSOM,season===3);
  else{const hi=season===2?[196,188,92]:[176,206,104],a=season===2?[156,148,70]:[104,152,72],lo=[62,104,62];for(let n=0;n<11;n++){const bx=22+hash(n,1,v)%26,by=26+hash(n,2,v+2)%22,top=40+hash(n,3,v+3)%22,lx=(hash(n,4,4)-50)/9;for(let z=0;z<top;z++){const t=z/top,q=Math.round(bx+lx*t*t);K.box(q,by,z,q+1,by+1,z,z%8===0?mul(hi,1.1):z%8===7?mul(lo,.9):n%2?a:mul(a,.86));if(z>top*.4&&z%3===n%3)for(let k=0;k<4;k++){const g=hash(n,z,k)/100*6.283;for(let s=1;s<=3+hash(z,n,k)%4;s++)K.set(q+Math.cos(g)*s,by+Math.sin(g)*s,z-(s>3),k%2?hi:a);}}}}
  return {K,cx:x,snow:season===3?72:0,drop:4};}
function bigHall(lv){const K={S:buildHall({roof:[62,78,122],trim:[206,170,92],clan:[70,92,160]})},S=K.S;if(lv<2)return {K,cx:63.5};
  // the Kage Residence: a wider walled court with clan standards and twin lanterns before the same keep
  const B=kit(150,128,122),dx=11;for(let z=0;z<S.n;z++)for(let y=0;y<S.h;y++)for(let x=0;x<S.w;x++){const c=S.d[(z*S.h+y)*S.w+x];if(c)B.S.d[((z)*128+y)*150+x+dx]=c;}
  [-1,1].forEach(s=>{const x=74.5+s*66;B.box(x-1,104,0,x+1,106,96,TIMBER);B.box(x-(s>0?14:0),104,94,x+(s>0?0:14),105,96,GOLD);B.box(x-(s>0?14:0),105,48,x+(s>0?0:14),106,93,(a,b,z)=>{const u=Math.hypot(a-(x-s*7),z-78);return u<5&&u>2.4?[244,238,222]:z<52?GOLD:[56,76,140];});
    for(let k=0;k<11;k++)disc(B.S,12+k,74.5+s*34,112,k<1||k>9?2:3.6,k<1||k>9?DARKW:REDLAMP);B.box(74+s*34,112,0,75+s*34,113,12,TIMBER);
    B.box(74.5+s*20,116,0,74.5+s*62,119,9,(x,y,z)=>z>7?TILE_COL.navy:z<3?stones(x,z+1,1):PLASTER);});
  B.S.emissive=[GLOW,REDLAMP];return {K:B,cx:74.5};}
function pagoda(){const K=kit(112,112,206),S=K.S,c=55.5,cy=52;let z=0;K.box(c-40,cy-38,0,c+40,cy+38,6,(x,y,k)=>k===6?mul(STONE,1.15):stones(x+y,k+1,1));for(let i=0;i<6;i++)K.box(c-9,cy+38+i*1.5,0,c+9,cy+40+i*1.5,5-i,mul(STONE,1.1));z=7;
  for(let i=0;i<5;i++){const h=27-i*2.6,H=16-i;K.walls(c,cy,h,h*.9,z,z+H,(s,t,len,k)=>{const u=k-z,m=Math.abs(t-(len-1)/2);if(t<2||t>len-3||u>H-2)return RED;if(u<3)return mul(RED,.8);if(m<5&&u<H-3)return i?GLOW:[86,46,40];return t%8===0?RED:PLASTER;},true);K.roof(c,cy,z+H+1,9,h+14,h*.9+13,h-4,h*.9-4,1.6,tiles(TILE_COL.slate,[170,130,84]),{up:3});z+=H+10;}
  K.roof(c,cy,z-3,8,18,17,2,2,1.4,tiles(TILE_COL.slate,[170,130,84]));for(let k=0;k<30;k++)disc(S,z+4+k,c,cy,k%4===0&&k<24?3.6-k*.08:1,GOLD);S.emissive=[GLOW];return {K,cx:c};}
function shrine(){const Z=deep(140),K=kit(160,Z+8,100),S=K.S,cx=79.5;K.box(8,6,0,151,Z,1,(x,y,z)=>{const e=Math.min(x-8,151-x,y-6,Z-y);return e<4?mul(STONE,.8+hash(x>>2,y>>2,1)%4*.06):Math.abs(x-cx)<12?mul(STONE,(x%8===0||y%7===0)?.84:1.15):mul(GRAVEL,.94+hash(x,y,2)%5*.02);});
  const cy=52;K.box(cx-46,cy-32,2,cx+46,cy+34,8,(x,y,z)=>z===8?mul(WOOD,x%5?.95:.7):stones(x+y,z,1));for(let i=0;i<7;i++)K.box(cx-13,cy+34+i*2,2,cx+13,cy+36+i*2,8-i,mul(STONE,i%2?1.18:.98));
  K.walls(cx,cy,38,25,9,27,(s,t,len,z)=>{const h=z-9,m=Math.abs(t-(len-1)/2);if(t<2||t>len-3||h>15||t%13===0)return RED;if(s===2&&m<10)return h>10?[238,226,196]:[60,36,36];return h<4?mul(RED,.75):PLASTER;},true);
  K.roof(cx,cy,28,30,54,42,32,1.6,1.45,thatch([120,88,62]),{up:2});K.box(cx-34,cy-2,57,cx+34,cy+2,60,(x,y,z)=>z===60?GOLD:DARKW);[-30,30].forEach(q=>{for(let i=0;i<16;i++){K.box(cx+q+(i-8)*.7,cy-1,58+i,cx+q+(i-8)*.7+1,cy+1,58+i,GOLD);K.box(cx+q-(i-8)*.7,cy-1,58+i,cx+q-(i-8)*.7+1,cy+1,58+i,GOLD);}});
  K.box(cx-16,cy+31,20,cx+16,cy+33,22,[222,196,128]);[-9,0,9].forEach(q=>K.box(cx+q,cy+33,14,cx+q+2,cy+33,20,[250,246,234]));
  gate(K,cx,Z-34,30,46);[-28,28].forEach(q=>stoneLamp(K,cx+q,Z-74));shrub(K,24,Z-18,9);shrub(K,136,Z-18,10);pineAt(K,134,40,44);S.emissive=[GLOW];return {K,cx,shadow:true};}
function gate(K,x,y,w,h){[-1,1].forEach(s=>{for(let z=0;z<h;z++)disc(K.S,z,x+s*w*(.86-z/h*.06),y,z<5?3.6:2.6,z<5?[44,40,50]:mul(RED,1.12));});K.box(x-w,y-1,h*.7,x+w,y+1,h*.7+3,mul(RED,1.1));K.box(x-3,y+1,h*.7+3,x+3,y+2,h,GOLD);
  for(let i=-w-6;i<=w+6;i++){const c=Math.round((i/(w+6))**2*4);K.box(x+i,y-2,h+c-1,x+i,y+2,h+c+1,RED);K.box(x+i,y-3,h+c+2,x+i,y+3,h+c+4,[54,50,64]);}}
function stoneLamp(K,x,y){const S=K.S;for(let z=0;z<30;z++){const r=z<3?6:z<14?2.6:z<17?5.4:z<23?4.2:z<28?8-(z-23)*1.5:1.6;disc(S,z,x,y,r,(a,b)=>z>17&&z<22&&(Math.abs(a-x)<2.5||Math.abs(b-y)<2.5)?GLOW:mul(STONE,z>22?.92:1.1));}S.emissive=[GLOW,REDLAMP];}
function garden(season){const Z=deep(142),k=Z/186,P=pondKit(140,Z+6,{ice:season===3}),K=P.K,cx=P.cx,g=season===3?[226,232,234]:season===2?[176,158,78]:[112,160,78];K.box(8,5,0,147,Z,0,(x,y)=>{const e=Math.min(x-8,147-x,y-5,Z-y);const path=Math.abs(x-(38+Math.sin(y/22)*12))<8&&y>78;return e<3?mul(STONE,.8+hash(x>>2,y>>2,1)%4*.07):path?mul(GRAVEL,.92+hash(x,y,3)%6*.02):mul(g,.9+hash(x>>1,y>>1,4)%6*.035);});
  P.water(cx+18,104*k,38,42);if(season!==3){P.koi(cx+4,84*k,[238,128,54]);P.koi(cx+30,130*k,[240,232,218]);P.koi(cx+28,84,[220,78,52]);}arch(K,cx-26,106*k,86,12);
  // the resting pavilion
  K.box(16,20,1,54,50,4,(x,y,z)=>mul(WOOD,y%4?.95:.72));[[18,22],[52,22],[18,48],[52,48]].forEach(([a,b])=>K.box(a-1,b-1,1,a+1,b+1,22,TIMBER));K.roof(35,35,22,15,27,23,8,2,1.2,thatch([200,164,92]));
  pineAt(K,118,36,46);broadAt(K,84,34,40,season===2?MAPLE:season===1?LEAVES:BLOSSOM,season===3);shrub(K,22,168*k,8);shrub(K,126,168*k,10);shrub(K,108,174*k,7,LEAFD);stoneLamp(K,58,164*k);return {K,cx,snow:season===3?60:0};}
function wisteria(season){const K=kit(112,132,52),S=K.S,cx=55.5;[[16,24],[95,24],[16,112],[95,112],[55,24],[55,112]].forEach(([a,b])=>K.box(a-2,b-2,0,a+2,b+2,34,(x,y,z)=>z<4?STONE:TIMBER));for(let y=18;y<120;y+=12)K.box(10,y,35,101,y+2,37,WOOD);for(let x=14;x<100;x+=14)K.box(x,14,38,x+2,120,39,TIMBER);
  K.box(34,62,8,76,72,10,(x,y,z)=>mul(WOOD,x%6?1:.72));[38,72].forEach(a=>K.box(a,64,0,a+2,70,8,TIMBER));
  if(season!==3)for(let n=0;n<170;n++){const x=12+hash(n,1,7)*.88,y=n>95?113+hash(n,2,9)%7:14+hash(n,2,9)*1.05,L=9+hash(n,3,1)%15;ball(S,x,y,41,4,4,2,hash(n,5,5)<50?LEAFL:season===2?[196,150,66]:LEAF);if(season!==2)for(let z=0;z<L;z++)disc(S,38-z,x,y,z<L*.6?2.2:1.2,hash(n,z,2)<30?[214,190,240]:z>L*.6?[128,86,180]:[168,126,212]);}
  return {K,cx,snow:season===3?66:0};}
function yard(id){
  if(id==='lumber')return (()=>{const K=house({hx:24,hy:20,col:TILE_COL.bark,trim:mul(TILE_COL.bark,1.4),open:[5,43],cy:30,rise:15,noren:null,depth:112,back:[88,64,48]}),S=K.S;
    for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const a=17+i*9+r*4.5;for(let y=62;y<98;y++)for(let q=-4;q<=4;q++)for(let w=-4;w<=4;w++)if(q*q+w*w<=18)K.set(a+q,y,4+r*8+w,y>95?(q*q+w*w<4?[186,132,80]:[230,190,134]):q*q+w*w>9?mul([112,80,54],.85+hash(y>>2,q,w)%4*.07):[196,148,94]);}
    K.box(62,72,6,98,76,8,mul(WOOD,1.1));[66,94].forEach(a=>{K.box(a,72,0,a+1,76,6,TIMBER);});K.box(60,73,9,90,75,10,[226,186,128]);for(let i=0;i<20;i++)K.box(70+i,74,11+(i%2),70+i,74,14,[190,196,206]);crate(K,78,84,0,14,9,6);return {K,cx:K.cx};})();
  const K=kit(112,108,72),S=K.S,cx=55.5;ball(S,cx,38,0,49,40,58,(x,y,z)=>{const e=hash((x+z)>>3,y>>3,z>>3),q=hash(x>>1,y>>1,z>>1);if(q<3)return [196,120,76];if(z<30&&q>97)return [168,206,226];return mul(mix([138,132,130],[120,108,98],e/100),e%3===0?.82:1+z*.003);});
  for(let x=-15;x<=15;x++)for(let z=0;z<30;z++)for(let y=58;y<92;y++)K.box(cx+x,y,z,cx+x,y,z,null);
  for(let y=54;y<82;y++)for(let z=0;z<27;z++)for(let x=-14;x<=14;x++)if(y<82){const i=((z*S.h+y)*S.w)+Math.round(cx+x);S.d[i]=0;}
  K.box(cx-14,52,0,cx+14,56,27,[30,24,30]);[-15,13].forEach(a=>K.box(cx+a,74,0,cx+a+3,79,28,TIMBER));K.box(cx-19,73,28,cx+19,80,32,(x,y,z)=>mul(TIMBER,z===32?1.35:.95));
  K.box(cx-20,68,33,cx+20,84,36,(x,y,z)=>mul(TILE_COL.iron,(x%5)?1:.75));[-5,5].forEach(a=>K.box(cx+a,56,0,cx+a,103,1,[150,156,168]));for(let y=58;y<104;y+=6)K.box(cx-8,y,0,cx+8,y+1,0,TIMBER);
  lampPair(K,[cx-20,cx+20],82,16,GLOW);[[12,92,5],[22,98,4],[96,94,6]].forEach(([a,b,r])=>pebble(K,a,b,r,[142,132,128]));S.emissive=[GLOW];return {K,cx};
}
function plainBuilding(id,v,lv){
  const H=(o)=>{const K=house(o);return {K,cx:K.cx};},straw=[206,168,92];
  switch(id){
    case 'hut':if(lv===1)return H({roof:'thatch',col:straw,noren:CLOTH.indigo,extra(K){for(let a=0;a<6;a++)for(let b=0;b<3;b++)K.box(K.cx+28,K.cy+27+a*2,b*3,K.cx+36,K.cy+28+a*2,b*3+1,[176,132,84]);}});
      return H({col:lv>2?TILE_COL.navy:TILE_COL.slate,trim:[196,164,104],noren:CLOTH.indigo,up:lv-2>0?1:0,gold:lv>2,plaster:[244,234,212],extra(K){shrub(K,K.cx-32,K.cy+36,5);shrub(K,K.cx+32,K.cy+36,5);if(lv>2)lampPair(K,[K.cx-22,K.cx+22],K.cy+34,11);}});
    case 'longhouse':if(lv===1)return H({tw:3,roof:'thatch',col:straw,noren:CLOTH.green,ridge:.72,extra(K){barrel(K,K.cx-50,K.cy+34,0,5,9,WATER);crate(K,K.cx+40,K.cy+30,0,13,9,8);}});
      return H({tw:3,col:lv>2?TILE_COL.teal:TILE_COL.umber,trim:[176,150,110],noren:CLOTH.green,up:lv-2>0?1:0,gold:lv>2,ridge:.72,extra(K){shrub(K,K.cx-52,K.cy+36,6);shrub(K,K.cx+52,K.cy+36,6);if(lv>2)lampPair(K,[K.cx-30,K.cx+30],K.cy+34,11);}});
    case 'kura':return {K:{S:buildKura({roof:TILE_COL.slate,trim:[132,132,150]})},cx:41.5};
    case 'library':return H({col:TILE_COL.moss,trim:[150,176,120],noren:CLOTH.white,extra(K){const x=K.cx+22,y=K.cy+32;K.box(x,y,0,x+15,y+5,19,TIMBER);for(let r=0;r<3;r++)for(let i=0;i<5;i++)K.box(x+1+i*3,y+6,2+r*6,x+2+i*3,y+6,5+r*6,[[236,220,180],[178,70,56],[76,98,150]][(i+r)%3]);}});
    case 'silkhut':return H({roof:'thatch',col:[190,156,98],noren:CLOTH.pink,sign:goodsBoard('silk'),extra(K){broadAt(K,K.cx+36,K.cy+38,22,LEAVES);K.box(K.cx-38,K.cy+34,5,K.cx-20,K.cy+42,6,mul(WOOD,1.1));for(let i=0;i<9;i++)ball(K.S,K.cx-36+i%5*3.6,K.cy+36+(i>4?4:0),8,1.6,1.4,1.4,[250,246,236]);}});
    case 'workshop':return H({roof:'tile',col:TILE_COL.bark,trim:mul(TILE_COL.bark,1.35),wood:DARKW,open:[12,58],back:[122,92,62],noren:null,extra(K,S){const x=K.cx,y=K.cy+K.hy;K.box(x-20,y-14,9,x+18,y-6,11,mul(WOOD,1.12));[-18,15].forEach(a=>K.box(x+a,y-13,3,x+a+2,y-7,9,TIMBER));ball(S,x-10,y-10,14,3,3,3,[222,186,116]);K.box(x+4,y-11,12,x+13,y-8,13,[170,176,190]);
      for(let i=0;i<5;i++)K.box(x-20+i*9,y-23,14,x-19+i*9,y-22,21,i%2?[176,182,194]:TIMBER);K.box(x+20,K.cy-13,K.eave+4,x+29,K.cy-5,K.top+7,(a,b,z)=>z>K.top+5?EMBER:mul([168,128,84],z%5?.96:.76));barrel(K,x+30,y+9,0,5,9,WATER);for(let i=1;i<lv;i++)crate(K,x-38,y+4,(i-1)*8,12,9,7);}});
    case 'tonya':return H({col:TILE_COL.slate,trim:[176,146,92],noren:CLOTH.indigo,up:lv>1?1:0,gold:lv>2,door:14,extra(K){const y=K.cy+K.hy+10;bale(K,K.cx-38,y,0);bale(K,K.cx-37,y+7,0);bale(K,K.cx-37,y+4,7);crate(K,K.cx+21,y-3,0,13,10,9);K.box(K.cx+37,y-4,0,K.cx+44,y-3,33,(a,b,z)=>z<8?(Math.abs(a-K.cx-40.5)<1?TIMBER:null):Math.hypot(a-K.cx-40.5,z-23)<3?GOLD:[62,48,42]);}});
    case 'porter':return H({col:TILE_COL.slate,trim:[150,130,104],noren:CLOTH.indigo,cy:32,depth:112,extra(K,S){const x=K.cx,y=84; // the cart always stands out front: tray, handles and wheels each clear
      K.box(x-20,y-7,8,x+18,y+7,9,mul(WOOD,1.15));K.box(x-20,y+7,8,x+18,y+7,14,mul(WOOD,.85));K.box(x-20,y-7,8,x+18,y-7,14,mul(WOOD,.8));K.box(x+18,y-7,8,x+18,y+7,14,mul(WOOD,.8));[-6,6].forEach(b=>K.box(x-38,y+b,9,x-20,y+b+1,10,TIMBER));
      [-9,9].forEach(b=>{for(let a=-8;a<=8;a++)for(let z=-8;z<=8;z++){const r=Math.hypot(a,z);if(r<8.4&&(r>6||r<2||Math.abs(a)<1||Math.abs(z)<1))K.set(x+4+a,y+b,8+z,r>6?DARKW:mul(WOOD,.9));}});bale(K,x-14,y,9,14);bale(K,x+2,y-1,9,14);}});
    case 'bugugura':return H({tw:3,col:[70,62,84],trim:[190,158,98],noren:CLOTH.indigo,door:12,extra(K,S){const y=K.cy+34;ball(S,K.cx-38,y,11,7,4,9,(a,b,z)=>z%4===0?GOLD:[70,86,140]);ball(S,K.cx-38,y,23,4.4,4,4,[60,58,74]);[-5,5].forEach(q=>K.box(K.cx-38+q,y,24,K.cx-38+q,y,31,GOLD));K.box(K.cx-39,y-1,0,K.cx-37,y+1,4,TIMBER);
      K.box(K.cx+26,y,13,K.cx+52,y+1,14,TIMBER);for(let i=0;i<6;i++)K.box(K.cx+28+i*4,y+2,1,K.cx+28+i*4,y+2,26,(a,b,z)=>z>20?[210,214,224]:[116,78,52]);}});
    case 'dojo':return H({tw:3,col:TILE_COL.slate,trim:[150,150,168],open:[14,98],noren:null,back:[188,156,108],floor:[206,186,128],extra(K,S){const x=K.cx,y=K.cy+10;K.box(x-9,K.cy-19,8,x+9,K.cy-18,20,(a,b,z)=>Math.abs(a-x)<2&&z>10&&z<18?[40,34,36]:[246,240,224]);const s=v|0;standMan(K,x-20+(s===1?7:0),y,3,s?[230,226,214]:FIG[0],s?1:0);standMan(K,x+20-(s===2?7:0),y,3,s?[230,226,214]:FIG[2],s?-1:0);
      for(let i=0;i<5;i++)K.box(x+34+i*3,K.cy-18,4,x+34+i*3,K.cy-18,20,[150,104,62]);const p=new PB(9,8);p.rect(0,0,9,8,'#e8d8b0');p.line(1,6,7,1,'#3a3442');p.line(1,1,7,6,'#3a3442');p.set(1,6,'#c8452c');p.set(7,6,'#c8452c');board(K,p,x,K.front-4,K.eave+3,2);}});
    case 'hatago':return H({tw:3,col:TILE_COL.umber,trim:[190,156,106],up:1,rail:mul(WOOD,.85),noren:CLOTH.indigo,door:13,extra(K){lampPair(K,[K.cx-38,K.cx-22,K.cx+22,K.cx+38],K.cy+34,10,GLOW);K.box(K.cx+30,K.cy+36,4,K.cx+54,K.cy+42,5,WOOD);[32,51].forEach(a=>K.box(K.cx+a,K.cy+37,0,K.cx+a+1,K.cy+41,4,TIMBER));barrel(K,K.cx-52,K.cy+37,0,5,9,WATER);}});
    case 'okiya':return H({tw:3,col:[66,58,80],trim:[204,164,92],up:1,rail:RED,wood:[120,50,44],noren:[58,48,92],plaster:[236,206,166],gold:true,extra(K){lampPair(K,[K.cx-46,K.cx-33,K.cx-20,K.cx+20,K.cx+33,K.cx+46],K.cy+34,11);lampPair(K,[K.cx-34,K.cx-12,K.cx+12,K.cx+34],K.cy+30,K.eave+12);broadAt(K,K.cx-54,K.cy+42,20,BLOSSOM);}});
    case 'pagoda':return pagoda();case 'jinja':return shrine();
    case 'torii':{const K=kit(76,24,64);gate(K,37.5,11,24,48);return {K,cx:37.5,drop:4};}
    case 'lantern':{const K=kit(26,24,34);stoneLamp(K,12.5,11.5);return {K,cx:12.5,drop:5};}
    case 'lumber':case 'mine':return yard(id);
    case 'rockgdn':{const Z=5+deep(94),K=kit(112,Z+6,26);K.box(8,5,0,103,Z,1,(x,y,z)=>{const e=Math.min(x-8,103-x,y-5,Z-y);if(e<3)return TIMBER;let q=1e9;for(const [a,b,r] of [[36,50,13],[74,104,16],[46,134,8]])q=Math.min(q,Math.hypot(x-a,(y-b)*1.1)-r);return z?(mul(GRAVEL,(q<16?Math.floor(q/2.6)%2:y%5<2)?.87:1.03)):GRAVEL;});pebble(K,36,50,11);pebble(K,74,104,14,[120,116,124]);pebble(K,84,92,8);pebble(K,46,134,6);shrub(K,28,60,6,[110,138,72]);shrub(K,88,114,6,[110,138,72]);return {K,cx:55.5,shadow:true,drop:1};}
    case 'stall':{const kind=v>>1,pal=[[70,70,86],[62,84,140],[150,70,120],[86,134,66],[192,60,50]][kind%5],K={S:buildStall({a:pal})};const Q=Object.assign(kitOn(K.S),{});standMan(Q,31.5,18,7+(v&1),FIG[kind%4]);return {K,cx:31.5,drop:4};}
  }
  return null;
}
function kitOn(S){const K=kit(1,1,1);K.S=S;K.set=(x,y,z,c)=>{if(c)S.set(Math.round(z),Math.round(x),Math.round(y),c);};K.box=(x0,y0,z0,x1,y1,z1,c)=>{c=fn(c);for(let z=Math.round(z0);z<=Math.round(z1);z++)for(let y=Math.round(y0);y<=Math.round(y1);y++)for(let x=Math.round(x0);x<=Math.round(x1);x++){const q=c(x,y,z);if(q)S.set(z,x,y,q);}};return K;}
const cache=new Map(),SHOPS=['onigiri','pickle','noodle','teahouse','crafts','smithy','kimono'];
function building(id,variant=0,lv=1,season=0){
  variant|=0;lv=Math.max(1,lv|0);const key=[id,variant,lv,season===3||SEASON_NATURE[id]?season:0].join();if(cache.has(key))return cache.get(key);
  const B=BUILDINGS[id];let m;
  if(['pine','sakura','bamboo'].includes(id))m=tree(id,clamp(variant,0,2),season);
  else if(['paddy','veggie','teafield'].includes(id))m=field(id,season===3?0:variant);
  else if(id==='pond'){const P=pondKit(96,deep(92),{ice:season===3});P.water(P.cx,P.cy,42,deep(40));if(season!==3){P.koi(40,58,[238,128,54]);P.koi(66,80,[242,234,220]);P.koi(48,112,[220,78,52]);[[30,106],[76,50]].forEach(([a,b])=>disc(P.S,1,a,b,5,LEAF));ball(P.S,76,50,2,2,2,2,[246,176,200]);}m={K:P.K,cx:P.cx,drop:1};}
  else if(id==='teien')m=garden(season);else if(id==='fujidana')m=wisteria(season);
  else if(id==='hall')m=bigHall(lv);else if(SHOPS.includes(id)){const K=shopHouse(id,lv);m={K,cx:K.cx};}
  else if(B.forgeType){const K=forge(id,variant,lv);m={K,cx:K.cx};}
  else m=plainBuilding(id,variant,lv);
  if(!m){cache.set(key,null);return null;}
  const p=bakePixels(m.K.S,{snow:m.snow||(season===3?66:0),noShadow:m.shadow===false}),r=toSprite(p,B.w,B.h,m.cx,m.drop??2);cache.set(key,r);return r;
}
