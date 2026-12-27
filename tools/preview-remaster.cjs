// Pictures of the real game (village by season and time, building sheet, island map, battle) for judging the remaster.
//   node tools/preview-remaster.cjs OUT_DIR [index.html] [jobs,by,name]      CHROMIUM_PATH picks the browser
const fs=require('fs'),http=require('http'),path=require('path'),{chromium}=require('playwright'),install=require('./battle-regression-fixture.cjs');
const only=process.argv[4]&&process.argv[4].split(','),root=path.resolve(__dirname,'..'),out=path.resolve(process.argv[2]||'remaster-shots'),source=process.argv[3]||path.join(root,'index.html');
const edge='C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const server=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(source));});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||(fs.existsSync(edge)?edge:undefined)});
 const url='http://127.0.0.1:'+server.address().port,errors=[];
 const open=async()=>{const p=await browser.newPage({viewport:{width:1440,height:860}});p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.__noIntro=window.__noQuick=true;});await p.goto(url);await p.waitForTimeout(400);return p;};
 const village=async()=>{const p=await open();await p.evaluate(()=>{
   newGame();G.tut=99;G.speed=0;$('#title').hidden=true;resizeView();afterLoad();MQ.length=0;$('#modal').hidden=true;closeSheet();
   G.buildings=[];G.bmap.fill(-1);G.roads.fill(0);G.tiles.fill('grass');for(const k in LAND)G.land[k]=true;
   const put=(id,x,y,lv)=>{const b=place(id,x,y,true);b.born=-9;if(lv)b.lv=lv;return b;};
   for(let x=6;x<38;x++)for(const y of [18,19])G.roads[idx(x,y)]=1;for(let y=5;y<34;y++)for(const x of [20,21])G.roads[idx(x,y)]=2;
   put('hall',17,15);put('hut',10,16);put('longhouse',13,16);put('smithy',23,16);put('workshop',26,16);put('porter',29,16);put('kura',32,16);put('lumber',35,16);
   put('paddy',10,20);put('veggie',13,20);put('teafield',16,20);put('pond',23,22);put('teien',28,20);put('fujidana',12,25);put('jinja',23,10);put('pagoda',28,12);put('okiya',32,12);put('dojo',13,12);
   put('noodle',18,20);put('teahouse',23,20);put('onigiri',25,20);put('kimono',31,20);put('katana_kaji',9,12);put('torii',20,24);put('lantern',19,24);put('lantern',22,24);
   for(const [x,y] of [[8,13],[11,10],[15,10],[18,9],[26,8],[33,10],[10,24],[17,26],[24,27],[34,25],[22,14]])put('pine',x,y);
   for(const [x,y] of [[9,10],[13,9],[17,11],[24,14],[27,9],[32,9],[8,23],[16,24],[22,26],[33,23]])put('sakura',x,y);
   for(const [x,y] of [[18,23],[18,24],[23,25],[24,25]])put('bamboo',x,y);
   for(let y=7;y<27;y++)for(let x=4;x<7;x++)G.tiles[idx(x,y)]='water';for(let y=7;y<30;y++)for(let x=0;x<4;x++)G.tiles[idx(x,y)]='forest';for(let y=5;y<8;y++)for(let x=30;x<40;x++)G.tiles[idx(x,y)]='forest';
   for(let y=22;y<25;y++)for(let x=36;x<40;x++)G.tiles[idx(x,y)]='ore';put('mine',36,22);
   invalidateRoadTraffic();assignHomes();assignJobs();RT.agents=[];ensureVillagerAgents();RT.agents.forEach((a,i)=>agentAtTile(a,12+i*2%16,18+i%2));
   RT.groundDirty=true;MQ.length=0;$('#modal').hidden=true;setZoom(3);VIEW.cx=21*16;VIEW.cy=18.4*16;clampCam();window.__shot=()=>{RT.groundDirty=true;updateVillageWeather(0);drawVillage();};});return p;};
 const job={
  village:async()=>{const p=await village();for(const [n,m] of [['spring',1],['autumn',7],['winter',10]]){await p.evaluate(m=>{G.month=m;__shot();},m);await p.waitForTimeout(250);await p.screenshot({path:path.join(out,`village-${n}.png`)});}
   await p.evaluate(()=>{G.month=1;__shot();setZoom(5);VIEW.cx=19*16;VIEW.cy=17.5*16;clampCam();});await p.waitForTimeout(250);await p.screenshot({path:path.join(out,'village-close.png')});await p.close();},
  sheet:async()=>{const p=await open();const d=await p.evaluate(()=>{newGame();const c=document.createElement('canvas');c.width=1500;c.height=1500;const x=c.getContext('2d');x.fillStyle='#6b9a50';x.fillRect(0,0,1500,1500);x.imageSmoothingEnabled=false;
    const jobs=[];for(const id in BUILDINGS){const B=BUILDINGS[id];if(B.cat==='road')continue;const n=B.cat==='shop'?2:id==='hall'?2:id==='hut'||id==='longhouse'?3:B.forgeType?3:1;for(let l=1;l<=n;l++)jobs.push([id,l]);}
    let X=10,Y=0,row=0;for(const [id,l] of jobs){const s=buildingSprite(id,0,l),w=s.cv.width*3,h=s.cv.height*3;if(X+w>1490){X=10;Y+=row+20;row=0;}row=Math.max(row,h);artDraw(x,s.cv,X,Y+4,w,h);x.fillStyle='#fff';x.font='12px sans-serif';x.fillText(id+(l>1?' '+l:''),X,Y+h+15);X+=w+12;}return c.toDataURL().split(',')[1];});
    fs.writeFileSync(path.join(out,'buildings.png'),Buffer.from(d,'base64'));await p.close();},
  map:async()=>{const p=await open();await p.evaluate(()=>{newGame();G.tut=99;G.speed=0;$('#title').hidden=true;resizeView();afterLoad();MQ.length=0;$('#modal').hidden=true;closeSheet();PROVINCES.slice(0,5).forEach(q=>G.prov[q.id].owner='kage');openMap();});await p.waitForTimeout(500);await p.screenshot({path:path.join(out,'map.png')});
    await p.evaluate(()=>{MAPV.cam.z=MAPV.zmin;clampMap();});await p.waitForTimeout(300);await p.screenshot({path:path.join(out,'map-far.png')});await p.close();},
  ...Object.fromEntries([['battle',{mode:'realtime'},150],['battle-near',{mode:'realtime'},150],['classic',{mode:'classic',noDuels:true},330],['siege',{mode:'classic',siege:true,noDuels:true},300],['castle',{mode:'classic',clan:true,noDuels:true},60]].map(([n,o,k])=>[n,async()=>{const p=await open();await install(p);
   await p.evaluate(({n,o,k})=>{balanceFixture({counts:[1200,400,300,200],enemyCounts:[1500,500,400,300],officers:2,heavy:true,...o});if(o.clan){BT.prov.type='clan';buildBattleBG();}for(let i=0;i<k;i++)updateBattle(1/60);
    if(o.clan){const X=BT.WW-BT.vw;BT.cx=X;BT.cam.x=X;updateBattle=()=>{};}drawBattle();BT.speed=0;},{n,o,k});if(n==='battle-near'){await p.mouse.move(620,400);for(let i=0;i<4;i++)await p.mouse.wheel(0,-160);}await p.waitForTimeout(500);await p.screenshot({path:path.join(out,n+'.png')});await p.close();}]))
 };
 try{const res=await Promise.allSettled(Object.entries(job).filter(([n])=>!only||only.includes(n)).map(async([n,f])=>{try{await f();}catch(e){throw Error(n+': '+e.message);}}));for(const r of res)if(r.status==='rejected')errors.push(r.reason.message);}
 finally{await browser.close();server.close();}
 console.log(errors.length?'ERRORS\n'+[...new Set(errors)].join('\n'):'no errors',fs.readdirSync(out).join(' '));if(errors.length)process.exitCode=1;
})();
