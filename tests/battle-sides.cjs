// The two armies can be told apart in a crowd: helmets, ninja suits and saddlecloths carry the side's colour, and real-time figures get an edge.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert'),{chromium}=require('playwright'),install=require('../tools/battle-regression-fixture.cjs');
const root=path.resolve(__dirname,'..');
(async()=>{const server=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(process.env.GAME||path.join(root,'index.html')));});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
try{const p=await browser.newPage({viewport:{width:1280,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.__noIntro=window.__noQuick=true;});await p.route('https://**/*',r=>r.abort());await p.goto('http://127.0.0.1:'+server.address().port);await install(p);
 const report=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const out={heads:{}};let checks=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m);};
  // Red minus blue, averaged over the solid dots of a picture.
  const warmth=(c,part=1)=>{const d=c.detail||c,q=d.getContext('2d').getImageData(0,0,d.width,Math.max(1,d.height*part|0)).data;let s=0,n=0;for(let i=0;i<q.length;i+=4)if(q[i+3]>200){s+=q[i]-q[i+2];n++;}return s/Math.max(1,n);};
  const bare=['bandana','hachigane','clothmask','mensho','rivet_hachigane','archer_wrap','happuri','eboshi_cloth','eboshi_samurai','sugegasa'];
  for(const h of Object.keys(ITEMS).filter(k=>ITEMS[k].slot==='head'&&!bare.includes(k))){const v=[0,1].map(s=>{const L=artTroopLook('inf',s,1,{w:'yari',a:'lamellar',h});return warmth(headPB(L,{hat:hatOf(L),hatCol:L.hat}).canvas(),.45);});out.heads[h]=v.map(Math.round);ok(v[1]-v[0]>100,'Both sides look alike in '+h+': '+v);}
  for(const a of ['shinobi','ninja_mail','iga_mail']){const [x,y]=[0,1].map(s=>artTroopLook('inf',s,0,{a}).cloth);ok(x!==y,'Both sides wear the same '+a);}
  for(const s of [0,1])ok(new Set(['inf','gun','arc','cav'].map(t=>artTroopLook(t,s).sideHat)).size===4,'Troop types share a hat colour');
  ok(!artTroopLook('inf',1,0,{h:'kabuto'},true).sideHat,'Enemy officers lost their own helmet');
  // Real time: far out and close in, each army's figures lean clearly to its colour.
  balanceFixture({mode:'realtime',seed:11,officers:2,noDuels:true,counts:[300,300,300,300],heavy:true});const R=BT.rt,cv=$('#battle-cv');
  const cavalry=[0,1].map(s=>reactionRecipe(R.model.groups.find(f=>f.side===s&&f.type==='cav').members[0].source,BT.A[s].groups.find(g=>g.type==='cav')).tack?.cloth);ok(cavalry[0]!==cavalry[1]&&parseInt(cavalry[0].slice(5),16)>parseInt(cavalry[0].slice(1,3),16),'Saddlecloths wear the wrong colour: '+cavalry);
  for(let i=0;i<60;i++){updateBattle(1/30);R.view.render();}const draws=[[],[]],raw=CanvasRenderingContext2D.prototype.drawImage;let last=null;
  const X=cv.getContext('2d');X.drawImage=function(c,...a){last=c;draws.all?.add(c);return raw.call(this,c,...a);};draws.all=new Set();R.view.render();delete X.drawImage;
  const live=R.model.models.filter(m=>m.alive).length,tint=[...draws.all].filter(c=>!c.detail&&c.width<90).map(c=>warmth(c));out.live=live;out.blue=tint.filter(v=>v<-40).length;out.red=tint.filter(v=>v>40).length;ok(out.blue>8&&out.red>8,'Figures are drawn without their army edge');
  const edges=[...draws.all].filter(c=>!c.detail&&c.width<90&&Math.abs(warmth(c))>40);closeBattle();out.kept=edges.filter(c=>c.width).length;ok(!out.kept,'Edges outlive the battle: '+out.kept);
  out.checks=checks;return out;});
 assert.deepStrictEqual(errors,[]);fs.writeFileSync(path.join(root,'reports/battle-sides.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e.message);process.exitCode=1;});
