// The campaign map starts gray: only your land and the provinces next to it are shown, and a conquest opens the next ones.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{const server=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(path.join(root,'index.html')));});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
try{const p=await browser.newPage({viewport:{width:1100,height:760}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.__noIntro=window.__noQuick=true;});await p.route('https://**/*',r=>r.abort());await p.goto('http://127.0.0.1:'+server.address().port);
 const checks=await p.evaluate(async()=>{let n=0;const ok=(v,m)=>{n++;if(!v)throw Error(m);},ids=l=>l.map(q=>q.id).sort().join(),known=()=>PROVINCES.filter(provKnown),clean=()=>{MQ.length=0;$('#modal').hidden=true;},P=id=>PROVINCES.find(q=>q.id===id);
  Math.random=seeded(77);newGame();G.tut=99;G.speed=0;G.roll=null;G.boons=freshBoons();$('#title').hidden=true;resizeView();afterLoad();clean();G.camps=[];
  const drawn=()=>{const x=$('#map-cv').getContext('2d'),real=x.fillText,texts=[];x.fillText=function(t,...a){texts.push(String(t));return real.call(this,t,...a);};drawMap();delete x.fillText;return texts;};
  const wait=()=>{MAPV.t+=5;drawMap();},pixel=q=>{const [a,b]=m2s(q.x,q.y),d=MAPV.dpr,c=$('#map-cv').getContext('2d').getImageData((a+16)*d|0,(b-22)*d|0,1,1).data;return Math.max(c[0],c[1],c[2])-Math.min(c[0],c[1],c[2]);};
  // a new game: home, the training ground and the neighbours of home, nothing else
  const start=ids(PROVINCES.filter(q=>['home','dojo1',...P('home').links].includes(q.id)));ok(ids(known())===start,'A new game shows '+ids(known()));
  openMap();wait();let t=drawn();for(const q of PROVINCES)ok(t.includes(q.name)===provKnown(q),(provKnown(q)?'Known province lacks its name: ':'Hidden province shows its name: ')+q.name);
  ok(t.filter(s=>s==='?').length===PROVINCES.length-known().length,'Hidden provinces lack their gray marker');
  // home is unmistakable: named once, after every other place, at every size it can grow to
  ok(t.filter(s=>s===P('home').name).length===1&&t[t.length-1]===P('home').name,'Another place is drawn over home');{const tier=homeTier;for(const n of [1,2,3]){homeTier=()=>n;drawMap();ok(_homeEdge.has(mapIcon(nodeKind(P('home')),true,'#3b4a7a',0,true))||n===1,'Home has no outline at size '+n);}homeTier=tier;}
  // gray land is really gray, open land is not
  MAPV.cam.z=1.4;const far=PROVINCES.find(q=>q.boss)||P('kai');mapCenterOn(far);clampMap();drawMap();ok(pixel(far)<14,'Unexplored land still has colour '+pixel(far));mapCenterOn(P('hoshi'));clampMap();drawMap();ok(pixel(P('hoshi'))>20,'Open land is gray '+pixel(P('hoshi')));
  // tapping a hidden province gives nothing away and offers no attack
  for(const q of PROVINCES.filter(q=>!provKnown(q))){showProvCard(q);const s=$('#prov-card').textContent;ok(!s.includes(q.name)&&!s.includes(CLANS[q.clan].name)&&!$('#pc-go')&&!$('#pc-auto'),'Card gives away '+q.name);}
  { mapCenterOn(far);clampMap();const [a,b]=m2s(far.x,far.y);mapTap(a,b);ok(/Unknown province/.test($('#prov-card').textContent),'Tap on a gray marker does nothing');$('#pc-x').click();ok($('#prov-card').hidden,'Card stays open'); } closeMap();
  // a real win opens the neighbours, says so, and the gray lifts from exactly those
  const before=known();for(const u of ['arc','gun','cav'])unlockCorps(u,true);G.troops={inf:9000,arc:3000,gun:3000,cav:2000};const auto=runAutoResolve;runAutoResolve=()=>{};startBattle('hoshi',null,true);runAutoResolve=auto;let k=0;while(BT.state!=='done'&&k++<200)autoResolveRound();ok(BT.result==='win','The test battle was lost');ok(G.wins===1&&G.dGrowth>0,'The castle was not counted as won');ok(/new provinces? scouted/.test(document.body.textContent),'The report does not mention the new provinces');closeBattle();clean();
  const fresh=known().filter(q=>!before.includes(q));ok(fresh.length&&fresh.every(q=>q.links.includes('hoshi')||P('hoshi').links.includes(q.id)),'Wrong provinces opened: '+ids(fresh));ok(P('hoshi').links.every(id=>provKnown(P(id))),'A neighbour stayed gray');
  openMap();ok([...MAPV.fresh].sort().join()===ids(fresh),'The gray lifts from the wrong land');wait();t=drawn();ok(fresh.every(q=>t.includes(q.name)),'New province lacks its name');closeMap();const at=MAPV.freshAt;openMap();ok(MAPV.freshAt===at,'The gray lifts twice');closeMap();
  // what was scouted stays known when the land is lost again, also after saving
  G.prov.hoshi.owner=P('hoshi').clan;const now=ids(known());ok(fresh.every(provKnown),'Lost land turns gray again');G=JSON.parse(JSON.stringify(G));afterLoad();clean();ok(ids(known())===now,'Known land not saved');
  // saves from before this rule: worked out from what they own
  for(const q of PROVINCES)delete G.prov[q.id].seen;G.prov.mistwood.owner='kage';afterLoad();clean();ok(P('mistwood').links.every(id=>provKnown(P(id)))&&known().length<PROVINCES.length,'Old save opens wrongly');
  // an offensive never comes out of the gray
  G.wins=5;for(const id of ['hoshi','kuromori'])G.prov[id].owner='kage';ok(warFronts().every(f=>provKnown(f.src)&&provKnown(f.tgt)),'Attack from unknown land');
  // held upright, and with everything taken
  for(const q of PROVINCES)if(q.type!=='dojo')G.prov[q.id].owner='kage';openMap();wait();ok(!drawn().includes('?'),'Gray markers left at the end');closeMap();return n;});
 await p.setViewportSize({width:390,height:780});await p.evaluate(()=>{for(const q of PROVINCES){delete G.prov[q.id].seen;if(q.type!=='home')G.prov[q.id].owner=q.clan;}openMap();});await p.waitForTimeout(400);
 assert(await p.evaluate(()=>MAPV.rot&&MAPV.fog.width===Math.round(mapW()*FOG.q)&&PROVINCES.some(q=>!provKnown(q))),'Upright map has no gray land');assert.deepEqual(errors,[]);
 fs.writeFileSync(path.join(root,'reports/map-unexplored.json'),JSON.stringify({checks:checks+2,errors},null,2)+'\n');console.log('map-unexplored: '+(checks+2)+' checks');
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exit(1);});
