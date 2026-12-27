/* ---------- Animals and engines: the old pose code draws on this pad, which turns its strokes into rounded shapes ---------- */
/* Same calls as PB. Round strokes of one colour that follow each other melt into one body. o.up: y counts upwards from the ground. */
function pad(W,H,o={}){
  const p=new ArtPB(W,H),shadow=new PB(W,H),cx=o.up?W>>1:0,gy=H-1,X=x=>cx+x,Y=o.up?y=>gy-y:y=>y,E=o.up?y=>gy+1-y:y=>y;let col=null,parts=[];
  const flush=()=>{if(!parts.length)return;const c=C3(col),q=parts;parts=[];blob(p,q,(x,y)=>{const h=hash(x*1.5|0,y*1.5|0,5);return o.fur===false?c:h<9?mul(c,.9):h>92?mul(c,1.1):c;},o.melt||2);};
  const add=(c,list)=>{if(!c)return;if(c!==col)flush();col=c;parts.push(...list);};
  const poly=(pts,c)=>{flush();if(!c)return;const s=new ArtPB(W,H);s.poly(pts,c);round(s,o.up?4:3,o.up?1:.8);p.draw(s,0,0);};
  const t={solid:true,w:W,h:H,get:(x,y)=>shadow.get(X(x),Y(y)),
    set(x,y,c){shadow.set(X(x),Y(y),c);flush();if(c)p.ellipse(X(x)+.5,Y(y)+.5,.62,.62,c);},
    rect(x,y,w,h,c){shadow.rect(X(x),Y(y),w,h,c);flush();if(!c)return;if(o.up)blob(p,[[X(x)+w/2,Y(y)+h/2,w/2+.25,h/2+.25,1]],C3(c));else{p.rect(x,y,w,h,c);if(w>1&&h>1){p.rect(x,y,w,.34,shade(c,.16));p.rect(x,y+h-.34,w,.34,shade(c,-.24));}}},
    circle(x,y,r,c){t.ellipse(x,y,r,r,c);},
    ellipse(x,y,a,b,c){shadow.ellipse(X(x),E(y),a,b,c);if(o.up)add(c,[[X(x),E(y),a+.15,b+.15]]);else{flush();p.ellipse(x,y,a,b,shade(c,-.18));p.ellipse(x-.15,y-.2,Math.max(.3,a-.3),Math.max(.3,b-.3),c);}},
    poly(pts,c){shadow.poly(pts.map(([x,y])=>[X(x),E(y)]),c);poly(pts.map(([x,y])=>[X(x),E(y)]),c);},
    line(x,y,xx,yy,c){t.thick(x,y,xx,yy,1,c);},
    hline(x,y,w,c){if(o.up)t.rect(x,y,w,1,c);else t.thick(x,y,x+w-1,y,1,c);},vline(x,y,h,c){if(o.up)t.rect(x,y,1,h,c);else t.thick(x,y,x,y+h-1,1,c);},
    thick(x,y,xx,yy,w,c){thick(shadow,X(x),Y(y),X(xx),Y(yy),w,c);const r=w/2+.12,ax=X(x)+.5,ay=Y(y)+.5,bx=X(xx)+.5,by=Y(yy)+.5;if(w<2||!o.up){flush();limb(p,[[ax,ay],[bx,by]],r,o.up?r*.8:r,C3(c));return;}
      const n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/.8));add(c,Array.from({length:n+1},(_,i)=>[lerp(ax,bx,i/n),lerp(ay,by,i/n),r,r]));},
    shadeEdges(){return t;},outlined(){flush();return p.outlined();}};
  t.pb=t;return t;
}
function beast(W,H,draw){const t=pad(W,H,{up:true});draw(t);return t.outlined().canvas();}
/* A battle frame made small enough to walk behind its owner in the village. */
function pet(frame,w){const s=frame.detail||frame,im=s.getContext('2d').getImageData(0,0,s.width,s.height).data;let a=s.width,b=s.height,e=0,f=0;for(let y=0;y<s.height;y++)for(let x=0;x<s.width;x++)if(im[(y*s.width+x)*4+3]){a=Math.min(a,x);b=Math.min(b,y);e=Math.max(e,x);f=Math.max(f,y);}
  const W=e-a+1,H=f-b+1,h=Math.max(4,Math.round(w*H/W)),c=gameCanvas(),d=gameCanvas();c.width=w;c.height=h;d.width=w*FINE;d.height=h*FINE;const x=d.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(s,a,b,W,H,0,0,d.width,d.height);c.getContext('2d').drawImage(d,0,0,w,h);c.detail=d;return c;}
