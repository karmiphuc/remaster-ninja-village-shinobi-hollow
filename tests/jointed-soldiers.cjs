// The jointed rank and file: every weapon, armour and hat a troop can carry has every picture, a blow runs through all its steps, heroes keep their own painter.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'/usr/bin/chromium',args:['--no-sandbox']});try{
 const p=await browser.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.__noIntro=window.__noQuick=true;});
 const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');await p.route('**/*',r=>r.request().url()==='http://g.test/'?r.fulfill({contentType:'text/html',body:html}):r.abort());await p.goto('http://g.test/');await p.waitForFunction(()=>typeof soldierSprites==='function');
 const n=await p.evaluate(()=>{let n=0;const ok=(v,m)=>{n++;if(!v)throw Error(m);},each=(r,f)=>{for(const k in r)if(k!=='_f'&&r[k]!==true)[].concat(r[k]).forEach(c=>f(c,k));};
  const kits=[];for(const t of ['inf','arc','gun']){kits.push([t,null]);for(const w of KIT.w[t])kits.push([t,{w}]);}for(const a of KIT.a)kits.push(['inf',{w:'yari',a}]);for(const h of KIT.h)kits.push(['gun',{w:'sakaizutsu',h}]);kits.push(['gun',{w:'katana',horo:'#8f553e'}],['arc',{w:'steel_yari'}],['inf',{w:'yumi'}]);
  for(const [t,kit] of kits){const id=t+' '+JSON.stringify(kit),r=soldierSprites(t,0,null,0,kit);each(r,(c,k)=>ok(c instanceof HTMLCanvasElement&&c.width>=50&&c.height>=38,id+' has no picture for '+k));
   const raw=footSoldierFrame(t,artTroopLook(t,0,0,kit),'atk',false,kit&&kit.w);ok(raw.rig.weapon._p.d.some(v=>v),id+' strikes empty-handed');ok(raw.rig.hands.length===2&&raw.rig.hands.flat().every(Number.isFinite),id+' lost a hand');
   if(r.flow){const seen=new Set();for(let u=0;u<strikeTime(r);u+=.01)seen.add(strikeFrame(r,u));ok(seen.size===7,id+' skips part of its blow: '+seen.size);}
   if(t==='gun'&&!r.flow)ok(r.atk.muzzleSocket&&Number.isFinite(r.atk.muzzleSocket.x),id+' has no muzzle');
   const g={type:t},s={sprs:r,si:0,look:null,artVariant:0,artKit:kit},R=reactionRecipe(s,g);for(const k of ['stagger','kneel','rest','prone','panic','scramble','runA','runB'])for(const lost of [false,true]){const c=reactionHumanFrame(R,k,lost);ok(c.width&&c.reactionIdentity.hatHeld===!lost,id+' has no '+k);}
   dropSet([..._soldierCache2.keys()].find(k=>_soldierCache2.get(k)===r));}
  const look={...artTroopLook('inf',0,0,{w:'katana',a:'domaru',h:'kabuto'})},hero=soldierSprites('inf',0,look);ok(!hero.flow&&!hero.hurt2&&strikeTime(hero)===STRIKE_T,'Heroes were given the troop body');
  return n;});
 if(errors.length)throw Error(errors.join('\n'));console.log(JSON.stringify({checks:n}));}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
