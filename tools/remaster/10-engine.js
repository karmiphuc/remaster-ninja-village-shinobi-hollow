/* Stack art: models are stacks of flat slices (x right, y towards the viewer, z up), turned once into ordinary sprites.
   Three fine pixels make one game pixel, as in ArtPB, so plots, taps and entrances stay where they are.
   Helper shapes follow Susuki (MIT, Baylel Games); see prototypes/susuki-village/SUSUKI-LICENSE.txt. */
const FINE=3,TILT=.58,RISE=.96,deep=px=>Math.round(px/TILT);
function makeSheet(w,h,n){
  const d=new Uint32Array(w*h*n);
  function set(z,x,y,c){x|=0;y|=0;z|=0;if(x<0||y<0||z<0||x>=w||y>=h||z>=n||!c)return;d[(z*h+y)*w+x]=(255<<24|Math.min(255,c[2])<<16|Math.min(255,c[1])<<8|Math.min(255,c[0]))>>>0;}
  return {w,h,n,d,set,rect(z,x0,y0,x1,y1,c){for(let y=Math.round(y0);y<=y1;y++)for(let x=Math.round(x0);x<=x1;x++)set(z,x,y,c);},emissive:[]};
}
function mul(c,f){return [Math.min(255,c[0]*f),Math.min(255,c[1]*f),Math.min(255,c[2]*f)];}
function mix(c,d,t){return [c[0]+(d[0]-c[0])*t,c[1]+(d[1]-c[1])*t,c[2]+(d[2]-c[2])*t];}
function hash(a,b,c){let n=Math.imul((a|0)+1,73856093)^Math.imul((b|0)+1,19349663)^Math.imul((c|0)+1,83492791);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)%100;}
function fn(v){return typeof v==='function'?v:()=>v;}
function rgb(h){return hexRGB(h);}
function disc(S,z,cx,cy,r,col){col=fn(col);for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if((x-cx)*(x-cx)+(y-cy)*(y-cy)<=r*r)S.set(z,x,y,col(x,y));}
function ball(S,cx,cy,cz,rx,ry,rz,col){col=fn(col);for(let z=Math.floor(cz-rz);z<=cz+rz;z++)for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const a=(x-cx)/rx,b=(y-cy)/ry,c=(z-cz)/rz;if(a*a+b*b+c*c<=1)S.set(z,x,y,col(x,y,z));}}
function part(S,z,x0,y0,x1,y1,inside,fill,edge){
  fill=fn(fill);edge=fn(edge);
  for(let y=Math.floor(y0);y<=y1;y++)for(let x=Math.floor(x0);x<=x1;x++){if(!inside(x,y))continue;
    const e=!(inside(x-2,y)&&inside(x+2,y)&&inside(x,y-2)&&inside(x,y+2));S.set(z,x,y,(e&&edge(x,y))||fill(x,y));}
}
/* Turn a stack into {cv, ox, oy} for a plot of tw x th tiles. o: cx (model centre), snow, drop (fine px up from the plot's
   lower edge), back (sit back in the plot), noShadow. */
function bakePixels(S,o={}){
  const W=S.w,D=S.h,d=S.d,L=W*D,glow=new Set(S.emissive.map(c=>(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0));
  let N=S.n;while(N>1){let any=false;for(let i=(N-1)*L,e=N*L;i<e;i++)if(d[i]){any=true;break;}if(any)break;N--;}
  const sh=o.noShadow?0:26,PW=W+sh+2,y0=Math.ceil(N*RISE)+2,PH=y0+Math.ceil(D*TILT)+4,pix=new Uint32Array(PW*PH),dep=new Int16Array(PW*PH).fill(-1);
  const at=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<D&&z<N?d[(z*D+y)*W+x]:0;
  const lit=(x,y,z,dy)=>{for(let t=3;t<54;t+=2){const a=(x-.6*t)|0,b=(y+dy*t)|0,c=(z+t)|0;if(c>=N||a<0||b<0||b>=D)return true;if(d[(c*D+b)*W+a])return false;}return true;};
  if(sh)for(let y=0;y<D;y++)for(let x=0;x<W+sh;x++){if(x<W&&at(x,y,0))continue;let hit=false;for(let t=1;t<46;t+=1.5){const a=(x-.6*t)|0,b=(y-.3*t)|0,c=t|0;if(c>=N||a<0||b<0)break;if(a<W&&d[(c*D+b)*W+a]){hit=true;break;}}
    if(hit)pix[(y0+Math.floor(y*TILT))*PW+x+1]=0x50201a18;}
  for(let y=0;y<D;y++)for(let z=0;z<N;z++){const row=(z*D+y)*W,sy=y0+Math.floor(y*TILT-z*RISE);if(sy<0||sy>=PH)continue;
    for(let x=0;x<W;x++){const c=d[row+x];if(!c)continue;const top=!at(x,y,z+1),front=!at(x,y+1,z);if(!top&&!front)continue;
      let r=c&255,g=c>>8&255,b=c>>16&255,f;
      if(glow.has(c))f=1;else{
        if(top&&o.snow&&hash(x>>1,y>>1,3)<o.snow&&lit(x,y,z,-.02)){const k=.94+hash(x,y,z)%6*.012;r=236*k;g=241*k;b=246*k;f=1;}
        else f=top?1.07:.86;
        if(!at(x-1,y,z))f+=.08;if(!at(x+1,y,z))f-=.1;
        if(!lit(x,top?y:y+1,z,top?-.3:.25))f*=.7;
      }
      const i=sy*PW+x+1;pix[i]=(255<<24|Math.min(255,b*f)<<16|Math.min(255,g*f)<<8|Math.min(255,r*f))>>>0;dep[i]=y+z;}}
  // a dark line round the shape, and a softer one wherever one part stands in front of another
  const out=pix.slice(),ink=0xff261a1e;
  for(let y=1;y<PH-1;y++)for(let x=1;x<PW-1;x++){const i=y*PW+x,a=dep[i];
    if(a<0){if(dep[i-1]>=0||dep[i+1]>=0||dep[i-PW]>=0||dep[i+PW]>=0)out[i]=ink;continue;}
    const m=Math.max(dep[i-1],dep[i+1],dep[i-PW],dep[i+PW]);if(m-a>9&&!glow.has(pix[i])){const c=pix[i];out[i]=(255<<24|(c>>16&255)*.6<<16|(c>>8&255)*.55<<8|(c&255)*.55)>>>0;}}
  let base=0;for(let y=PH-1;y>0&&!base;y--)for(let x=0;x<PW;x++)if(dep[y*PW+x]>=0){base=y;break;}
  return {d:out,w:PW,h:PH,base};
}
function toSprite(p,tw,th,cx,drop=2){
  const X=Math.round(tw*8*FINE-cx)-1,Y=th*16*FINE-drop-p.base,ox=Math.floor(X/FINE),oy=Math.floor(Y/FINE),l=X-ox*FINE,t=Y-oy*FINE;
  const c=gameCanvas(),hd=gameCanvas();c.width=Math.ceil((p.w+l)/FINE);c.height=Math.max(Math.ceil((p.h+t)/FINE),th*16+3-oy);hd.width=c.width*FINE;hd.height=c.height*FINE;
  const x=hd.getContext('2d'),im=x.createImageData(p.w,p.h);new Uint32Array(im.data.buffer).set(p.d);x.putImageData(im,l,t);
  const q=c.getContext('2d');q.drawImage(hd,0,0,c.width,c.height);c.detail=hd;return {cv:c,ox,oy};
}
