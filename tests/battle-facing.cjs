// Heroes and soldiers look at the enemy: Classic step-backs, real-time ranks in both views, hit riders keep their horse.
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert'),{chromium}=require('playwright'),install=require('../tools/battle-regression-fixture.cjs');
const root=path.resolve(__dirname,'..');
(async()=>{const server=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(process.env.GAME||path.join(root,'index.html')));});await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined});
try{const p=await browser.newPage({viewport:{width:1100,height:760}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.__noIntro=window.__noQuick=true;});await p.route('https://**/*',r=>r.abort());await p.goto('http://127.0.0.1:'+server.address().port);await install(p);
 const report=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;const out={};let checks=0;const ok=(v,m)=>{checks++;if(!v)throw Error(m);},pct=r=>r[0]?100*r[1]/r[0]:0;
  // Classic: nobody strikes with his back to the enemy, and heroes do step back between blows
  const c={fight:[0,0],steps:0};for(const seed of [11,22,33]){balanceFixture({mode:'classic',seed,officers:3,retainers:2,noDuels:true,counts:[300,200,200,200],heavy:true});
   for(let i=0;i<30*45&&BT.state!=='done';i++){updateBattle(1/30);MQ.length=0;for(const A of BT.A)for(const g of A.groups)for(const h of g.heroes||[]){if(!h.alive||h.out||h.fate||h.kd)continue;const d=sideDir(sideOf(g));if(h.state==='fight'){c.fight[0]++;if(h.face!==d)c.fight[1]++;}else if(h.state==='run'&&h.kf&&(h.tx-h.x)*d<-.5)c.steps++;}}
   closeBattle();}
  ok(c.fight[0]>100&&c.fight[1]===0,'Classic hero fights facing away: '+c.fight);ok(c.steps>0,'No hero ever stepped back: test proves nothing');out.classic=c;
  // Real time, in both views: whoever stands or fights looks at his enemy as the screen shows it
  out.realtime=[];for(const [view,slant] of [['2.5D',.30/.94],['Isometric',-1]]){const T={hero:[0,0],men:[0,0],regroup:[0,0]};let spins=0;for(const seed of [11,44]){balanceFixture({mode:'realtime',seed,officers:3,noDuels:true,counts:[300,200,200,200],heavy:true});const R=BT.rt,M=R.model,last=new Map();if(view==='Isometric')R.view.angle();ok(Math.abs(M.slant-slant)<.01,'View does not tell the model its slant');
    for(let i=0;i<60*30&&!M.outcome;i++){if(seed===44&&i===480)for(const f of M.groups)if(!f.side)M.order(f.id,'fallback');M.advance(1/60);if(i%6)continue;const live=[...new Set([...M.models,...M.officers])].filter(m=>m.alive);
     for(const m of live){const l=last.get(m);if(!l||l.f!==m.face){if(l&&m.heroActor&&M.time-l.t<.55)spins++;last.set(m,{f:m.face,t:M.time});}if(m.f.state==='withdraw'||m.f.state==='approach'||m.moving&&m.f.state!=='regroup')continue;let e=m.pendingAt?m.attackTarget:m.target;if(!e?.alive){let d=Infinity;for(const o of live)if(o.f.side!==m.f.side){const v=(o.x-m.x)**2+(o.y-m.y)**2;if(v<d){d=v;e=o;}}}if(!e)continue;
      const sx=e.x-m.x+(e.y-m.y)*slant;if(Math.abs(sx)<9)continue;const r=m.f.state==='regroup'?T.regroup:m.heroActor?T.hero:T.men;r[0]++;if(Math.sign(sx)!==m.face)r[1]++;}}
    closeBattle();}
   const row={view,hero:+pct(T.hero).toFixed(2),men:+pct(T.men).toFixed(2),regroup:+pct(T.regroup).toFixed(2),samples:T.hero[0]+T.men[0]+T.regroup[0],spins};out.realtime.push(row);ok(row.samples>5000&&row.hero<3&&row.men<3&&row.regroup<3,'Standing men look away: '+JSON.stringify(row));ok(spins<40,'Heroes spin on the spot: '+spins);}
  // a rider who is hit and lives stays in the saddle
  balanceFixture({mode:'realtime',seed:5,officers:2,noDuels:true,counts:[60,60,60,60]});for(const f of BT.rt.model.groups)if(f.type==='cav')for(const m of [f.members[0],f.officers[0]]){const F=m.style.frames;ok(F.hurt&&F.hurt.height>=F.idle.height*.9&&F.hurt.width>=F.idle.width*.7,'Hit rider loses his horse');}closeBattle();
  out.checks=checks;return out;});
 assert.deepStrictEqual(errors,[]);fs.writeFileSync(path.join(root,'reports/battle-facing.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}finally{await browser.close();server.close();}})().catch(e=>{console.error(e.message);process.exitCode=1;});
