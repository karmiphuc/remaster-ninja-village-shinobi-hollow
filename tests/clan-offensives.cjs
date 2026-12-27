// Clan offensives: warning, map, the four ways out, fair size, saves and the off switch.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
(async()=>{const server=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(path.join(root,'index.html')));});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
try{const p=await browser.newPage({viewport:{width:1100,height:760}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.__noIntro=window.__noQuick=true;});await p.route('https://**/*',r=>r.abort());await p.goto('http://127.0.0.1:'+server.address().port);
 const report=await p.evaluate(async()=>{const out={};let checks=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m);},real=Math.random;
  const clean=()=>{MQ.length=0;$('#modal').hidden=true;};
  window.warFresh=(held=['mistwood','hoshi','kuromori'],wins=2,year=2)=>{if(BT)closeBattle();Math.random=seeded(4242);newGame();G.tut=1;G.speed=0;G.roll=null;G.boons=freshBoons();$('#title').hidden=true;resizeView();afterLoad();clean();G.camps=[];G.wins=wins;G.year=year;for(const id of held)G.prov[id].owner='kage';G.gold=50000;for(const t of ['arc','gun','cav'])unlockCorps(t,true);G.troops={inf:900,arc:300,gun:300,cav:200};};
  const run=c=>{const auto=runAutoResolve;runAutoResolve=()=>{};startBattle(c.id,null,true);runAutoResolve=auto;let n=0;while(BT.state!=='done'&&n++<200)autoResolveRound();const r=BT.result;closeBattle();clean();return r;};
  const spawn=()=>{G.warNext=0;Math.random=seeded(11);warTick();const c=warHost();clean();return c;};
  // no host early, none without a shared border, a first quiet spell for old saves
  warFresh(['mistwood'],1);for(let i=0;i<60;i++){G.month=1+i%12;warTick();}ok(!warHost()&&G.warNext==null,'Clans attack before two castles');
  warFresh();warTick();ok(!warHost()&&G.warNext>=monthIdx()+6,'No quiet spell before the first host');
  let c=spawn();ok(c&&c.expires===monthIdx()+WAR.lead,'No host or wrong warning');ok(siteById(c.from).links.includes(c.war)&&G.prov[c.from].owner===c.clan&&G.prov[c.war].owner==='kage','Host crosses no shared border');
  G.warNext=0;warTick();ok(G.camps.filter(x=>x.war).length===1,'Two hosts at once');
  { const r=G.camps.length;Math.random=()=>0;rebelTick();ok(G.camps.length===r,'Uprising during an offensive');Math.random=seeded(3); }
  // fair size: never above the cap, whatever army you own
  out.size=[];for(const [held,wins,year] of [[['mistwood','hoshi'],2,2],[['mistwood','hoshi','kuromori','settsu','akagane','fujinami'],6,5],[PROVINCES.filter(q=>q.type==='clan'&&q.power<1500).map(q=>q.id),20,12]]){warFresh(held,wins,year);const F=warFronts();ok(F.length,'No front');for(const f of F){const w=warPower(f.src,f.tgt),limit=warProven()*WAR.cap*diffScale()*siteBoost(f.src);ok(w<=Math.max(80,limit)+1,'Host above the cap');const before=w;G.troops.inf=20000;ok(warPower(f.src,f.tgt)===before,'Host scales with your army');}out.size.push({wins,fronts:F.length,min:Math.min(...F.map(f=>warPower(f.src,f.tgt))),max:Math.max(...F.map(f=>warPower(f.src,f.tgt)))});}
  // 1 beat it in the field: safe, rewarded, the castle left weaker for a while and then whole again
  warFresh();c=spawn();G.troops={inf:9000,arc:3000,gun:3000,cav:2000};const src=siteById(c.from),full=diffScale()*siteBoost(src)*(src.capital?SIEGE_MUL:1),gold=G.gold;ok(Math.abs(sitePowerScale(src)/full-WAR.thin)<1e-9,'Castle not thin while its host is out');
  ok(run(c)==='win'&&!warHost()&&G.gold>=gold+c.reward.gold,'Win not settled');ok(G.prov[c.war].owner==='kage'&&warThin(src),'Win left no opening');G.month+=WAR.thinMonths;ok(!warThin(src),'Garrison never recovers');
  // 2 lose to it: its casualties stay lost, the province still stands until the deadline
  warFresh();c=spawn();const was=c.power;G.troops={inf:60,arc:0,gun:0,cav:0};c.power=was*6;const p6=c.power;const res=run(c);ok(res!=='win'&&warHost()&&c.power<=p6&&c.power>=p6*.34,'Losing to the host rebuilds it');ok(G.prov[c.war].owner==='kage','Province fell with the battle');
  // 3 ignore it: the province falls at the deadline, not before; an army already marching holds the clock
  warFresh();c=spawn();G.month+=WAR.lead-1;warTick();clean();ok(G.prov[c.war].owner==='kage','Fell early');G.march={id:c.id,left:1,total:1,from:'home',name:c.name};G.month++;warTick();ok(warHost()&&G.prov[c.war].owner==='kage','Fell while the army was marching to it');G.march=null;G.month++;warTick();clean();ok(!warHost()&&G.prov[c.war].owner===siteById(c.war).clan&&G.prov[c.war].retake,'Ignoring it costs nothing');
  // 4 pay: truce with that clan, dearer next time; tribute payers never attack
  warFresh();c=spawn();const price=warPrice(c),g0=G.gold;ok(warPay(c)&&G.gold===g0-price&&!warHost()&&!warFronts().some(f=>f.src.clan===c.clan),'Truce not kept');ok(warPrice(c)>price,'Truces never get dearer');ok(warPay(c)===false,'Paid twice');G.month+=WAR.truce;ok(warFronts().some(f=>f.src.clan===c.clan),'Truce never ends');G.boons.tribute={clan:c.clan,gold:1};ok(!warFronts().some(f=>f.src.clan===c.clan),'A tribute payer attacks');
  // 5 take its castle: the host scatters
  warFresh();c=spawn();G.prov[c.from].owner='kage';const msgs=[];warSettle(msgs);ok(!warHost()&&msgs.length===1,'Host survives losing its castle');
  // save and reload, off switch, old saves
  warFresh();c=spawn();G=JSON.parse(JSON.stringify(G));resetRT();afterLoad();clean();ok(warHost()&&warHost().power===c.power&&warHost().expires===c.expires&&G.v===1,'Save changed the host');
  G.rivalWar=false;G.camps=[];G.warNext=0;for(let i=0;i<30;i++)warTick();ok(!warHost(),'Off switch ignored');
  // ten years of months: how often it happens
  let hosts=0;warFresh(['mistwood','hoshi','kuromori','settsu'],4,3);Math.random=seeded(77);for(let i=0;i<120;i++){warTick();clean();const h=warHost();if(h){hosts++;warRemove(h);}G.month++;if(G.month>12){G.month=1;G.year++;}}out.hostsInTenYears=hosts;ok(hosts>=6&&hosts<=11,'Frequency '+hosts);
  warFresh();c=spawn();window.warId=c.id;Math.random=real;out.checks=checks;return out;});
 // the real buttons: map, card, truce, options
 await p.evaluate(()=>{const c=warHost();openMap();mapCenterOn(c);clampMap();MAPV.sel=c.id;showProvCard(c);});await p.waitForTimeout(500);if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/offensive-map.png'});
 assert.match(await p.locator('#prov-card').innerText(),/Meet them!/);await p.click('#pc-truce');assert.ok(await p.evaluate(()=>!warHost()&&$('#prov-card').hidden),'Truce button');
 await p.evaluate(()=>{closeMap();MQ.length=0;$('#modal').hidden=true;Math.random=seeded(9);G.truce={};G.warNext=0;warTick();});await p.waitForTimeout(200);if(process.env.OUT)await p.screenshot({path:process.env.OUT+'/offensive-news.png'});await p.getByRole('button',{name:'Show on map'}).click();assert.ok(await p.evaluate(()=>MAPV.open&&MAPV.sel===warHost().id&&!$('#prov-card').hidden),'News does not lead to the map');
 await p.click('#pc-go');assert.ok(await p.evaluate(()=>G.march&&G.march.id===warHost().id),'Army does not march');
 assert.deepStrictEqual(errors,[]);fs.writeFileSync(path.join(root,'reports/clan-offensives.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
