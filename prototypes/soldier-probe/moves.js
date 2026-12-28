/* Motions as key poses: [second, pose, how it is entered]. Anything left out rests. */
const Moves=(()=>{
const T=Math.PI*2,step=(ph,s,reach,lift,w=2.1)=>{const h=Math.max(0,-lift*Math.sin(ph));return [s*w,reach*Math.cos(ph),h,h*.12*(Math.cos(ph)<0?-1:1)];};
const g={hand:[3.7,-1.4,3.6],dir:[-.12,1,.1],twist:.35,root:[0,0,-.7],footR:[2.4,-3.6,0],footL:[-2.1,3.4,0]};// spear on guard
const loop=(dur,f)=>({dur,loop:true,pose:t=>f(t/dur*T)}),once=(dur,keys)=>({dur,pose:t=>Fig.track(keys,t)});
const run=(o,dur=.62,reach=5.4,lift=3.8)=>loop(dur,p=>({root:[0,0,-1.3+1.3*Math.abs(Math.sin(p))],twist:.16*Math.cos(p),footR:step(p,1,reach,lift),footL:step(p+Math.PI,-1,reach,lift),flag:Math.sin(p*2),...o(p)}));
const fall=(guard,from)=>once(1.5,[[0,guard],[.08,{...guard,...from,face:'shut'},'hit'],
 [.3,{pitch:-.45,shift:[0,-1.5,0],root:[0,-.6,-1.5],lean:-.25,head:-.35,handR:[7,2,9],handL:[-7,2,9.5],held:0,noFlag:1,footR:[2.6,-1,0],footL:[-2.6,3,1.8],face:'shut'}],
 [.58,{pitch:-1.2,shift:[0,-3.5,1.6],root:[0,0,-.8],lean:0,head:-.1,handR:[7.6,1,8],handL:[-7.6,1,9],held:0,noFlag:1,footR:[2.8,1.5,.5],footL:[-2.8,3,2.6],face:'shut'},'in'],
 [.7,{pitch:-1.57,shift:[0,-4,2.9],root:[0,0,-1],lean:.1,head:.2,handR:[7.4,-1,7],handL:[-7.6,-1,9.5],held:0,noFlag:1,footR:[3,1,1],footL:[-3,2,2],face:'shut',noHat:1}],
 [.86,{pitch:-1.5,shift:[0,-4,3.3],root:[0,0,-1],lean:.1,head:.1,handR:[7.4,-1,6],handL:[-7.6,-1,8.5],held:0,noFlag:1,footR:[3.2,.6,.5],footL:[-3,1.4,.6],face:'shut',noHat:1}],
 [1.02,{pitch:-1.57,shift:[0,-4,2.8],root:[0,0,-1],handR:[7.4,-1.4,5],handL:[-7.6,-1.4,8],held:0,noFlag:1,footR:[3.4,0,0],footL:[-3,.8,0],face:'shut',noHat:1}],[1.5,{pitch:-1.57,shift:[0,-4,2.8],root:[0,0,-1],handR:[7.4,-1.4,5],handL:[-7.6,-1.4,8],held:0,noFlag:1,footR:[3.4,0,0],footL:[-3,.8,0],face:'shut',noHat:1}]]);
const react=G=>({
 'hit high':once(.7,[[0,G],[.07,{...G,lean:-.42,twist:(G.twist||0)+.5,head:-.5,root:[0,-1.6,-1],footL:[-2.2,3,1.2],face:'shut',flag:1},'hit'],[.3,{...G,lean:-.18,head:-.1,root:[0,-1.4,-1.4],footR:[2.6,-4,0],face:'shut'}],[.7,G]]),
 'hit low':once(.8,[[0,G],[.08,{...G,lean:.55,head:.35,root:[0,-1.8,-1.9],twist:-.1,face:'wide',flag:-1},'hit'],[.42,{...G,lean:.4,head:.1,root:[0,-1.4,-2],face:'shut'}],[.8,G]]),
 'shoved back':once(.9,[[0,G],[.09,{...G,lean:-.3,root:[0,-2,-.8],footL:[-2.2,1,2],face:'wide',flag:1},'hit'],[.28,{...G,lean:.25,root:[0,-3,-1.8],footR:[2.8,-5.5,0],footL:[-2.2,-.5,0],face:'fierce'}],[.55,{...G,lean:.12,root:[0,-1.5,-1.4],footR:[2.6,-4,0],footL:[-2.2,1.5,.8]}],[.9,G]]),
 'falls':fall(G,{lean:-.4,head:-.45,root:[0,-1.2,-.6]}),
 'knees give way':once(1.7,[[0,G],[.1,{...G,lean:.35,head:.3,root:[0,-.8,-1.4],face:'shut'},'hit'],[.45,{root:[0,0,-5.7],lean:.3,head:.45,footR:[2.4,-4,.6,-1.2],footL:[-2.2,1.4,0],handR:[1.6,3,2.4],handL:[-1.6,3,3.2],held:0,noFlag:1,face:'shut'}],[.95,{root:[0,0,-5.8],lean:.42,head:.6,footR:[2.4,-4,.6,-1.2],footL:[-2.2,1.4,0],handR:[1.6,3,2.2],handL:[-1.6,3,3],held:0,noFlag:1,face:'shut'}],[1.3,{pitch:1.45,shift:[0,3.4,2.6],root:[0,0,-2],lean:.1,head:-.2,footR:[2.4,-1,1],footL:[-2.2,0,.6],handR:[5,3,9],handL:[-5,3,9],held:0,noFlag:1,face:'shut'},'in'],[1.7,{pitch:1.52,shift:[0,3.4,2.4],root:[0,0,-1.6],lean:0,head:-.1,footR:[2.6,-.6,.4],footL:[-2.4,0,0],handR:[5.6,2,9],handL:[-5.6,2,8],held:0,noFlag:1,face:'shut'}]]),
 'panic run':run(p=>({lean:.3,head:-.35,turn:-.5+.35*Math.sin(p),face:'wide',held:0,noHat:1,handR:[5.6,2.6+1.4*Math.sin(p*2),9.6+Math.cos(p*2)],handL:[-5.6,2.6-1.4*Math.sin(p*2),9.6-Math.cos(p*2)]}),.46,5.6,4.4),
 'victory':loop(.9,p=>({...G,root:[0,0,1.1*Math.max(0,Math.sin(p))-.4],lean:-.12,head:-.3,face:'fierce',hand:[4.4,1.5,8.6+1.5*Math.sin(p)],dir:[.1,.3,1],handL:[-5.4,1,9.4+1.6*Math.sin(p)],footR:[2.4,-1.2,.8*Math.max(0,Math.sin(p))],footL:[-2.4,1.2,.8*Math.max(0,Math.sin(p))],flag:Math.sin(p),arrow:0}))
});
const idle=(G,o={})=>loop(1.6,p=>({...G,root:[0,G.root?.[1]||0,(G.root?.[2]||0)-.35+.35*Math.cos(p)],flag:Math.sin(p)*.7,head:.04*Math.sin(p),...o}));
const spear={
 'on guard':idle(g),
 'march':run(p=>({lean:.12,hand:[4,-1,3.6+.3*Math.sin(p*2)],dir:[.05,.75,.65]}),.8,4.6,2.8),
 'charge':run(p=>({lean:.3,face:'fierce',hand:[3.8,-1.6,3.6],dir:[-.08,1,.03]}),.52,6.4,4.4),
 'thrust':once(.95,[[0,g],[.26,{...g,hand:[4.4,-4.6,5.2],dir:[-.1,1,.02],twist:.75,lean:-.16,root:[0,-1.7,-1.1],face:'fierce',flag:-.6}],[.33,{...g,hand:[3,4.4,5.4],dir:[-.12,1,.02],grip:3.4,twist:-.45,lean:.34,root:[0,1.9,-2.1],footL:[-2.2,6.2,0],footR:[2.6,-3.6,.3,-.4],face:'fierce',flag:1},'hit'],[.5,{...g,hand:[3,4,5],dir:[-.12,1,-.02],grip:3.4,twist:-.4,lean:.32,root:[0,1.8,-2.1],footL:[-2.2,6.2,0],footR:[2.6,-3.6,.3,-.4],face:'fierce'}],[.95,g]]),
 'overhead stab':once(1.05,[[0,g],[.32,{...g,hand:[4.2,-2.2,10],dir:[-.1,1,-.18],twist:.5,lean:-.24,root:[0,-1,.2],footL:[-2.2,3,1.6],face:'fierce'}],[.4,{...g,hand:[3.4,3.2,7.2],dir:[-.12,1,-.42],grip:4,twist:-.35,lean:.42,root:[0,1.4,-2.2],footL:[-2.2,5.6,0],face:'fierce',flag:1},'hit'],[.6,{...g,hand:[3.4,3.2,7],dir:[-.12,1,-.46],grip:4,twist:-.35,lean:.42,root:[0,1.4,-2.2],footL:[-2.2,5.6,0],face:'fierce'}],[1.05,g]]),
 'parry':once(.75,[[0,g],[.1,{...g,hand:[4.6,1.6,4.2],dir:[-.75,.55,.75],grip:6,twist:.1,lean:-.12,root:[0,-1,-1],face:'fierce'},'hit'],[.2,{...g,hand:[4.8,.6,4.2],dir:[-.75,.45,.85],grip:6,lean:-.28,root:[0,-2,-1.6],face:'shut',flag:1},'hit'],[.75,g]]),
 'brace for cavalry':idle({...g,root:[0,-.4,-5],lean:.14,hand:[3.4,-2.6,3.4],dir:[-.08,.86,.5],footR:[2.6,-4.4,.4,-1],footL:[-2.2,3.2,0],face:'fierce'}),
 ...react(g)};
const b0={hand:[-3.6,4.2,3.4],dir:[-.1,.8,-.42],twist:.1,handR:[4.6,.6,1.8],footR:[2.4,-1.6,0],footL:[-2.1,2,0]},bd={hand:[-2.2,6.8,8.2],dir:[0,1,.34],twist:.9,lean:-.08,head:-.12,turn:-.6,footR:[2.8,-2.6,0],footL:[-2.2,3,0],arrow:1,face:'calm'};
const bow={
 'at ease':idle(b0),'march':run(p=>({...b0,footR:step(p,1,3.8,2.4),footL:step(p+Math.PI,-1,3.8,2.4),handR:[4.8,2.4*Math.cos(p),2.6]}),.8),
 'draw and loose':once(2,[[0,b0],[.3,{...b0,handR:[1.6,-2.6,8.6],twist:.3}],[.6,{...bd,hand:[-2.4,5.4,5.6],dir:[0,1,.1],draw:.05}],[1.15,{...bd,draw:1}],[1.4,{...bd,draw:1,face:'fierce'}],[1.44,{...bd,draw:0,arrow:0,handR:[3.6,-4.4,8.4],face:'fierce',flag:1},'hit'],[1.65,{...bd,draw:0,arrow:0,hand:[-2.4,6.6,7],dir:[0,1,.05],handR:[4.6,-4,7]}],[2,b0]]),
 'kneeling shot':once(2,[[0,{...b0}],[.35,{...bd,root:[0,0,-5.2],footR:[2.6,-3.8,.5,-1.1],footL:[-2.2,3,0],hand:[-2.4,5.4,5.6],draw:.05}],[.95,{...bd,root:[0,0,-5.2],footR:[2.6,-3.8,.5,-1.1],footL:[-2.2,3,0],draw:1}],[1.25,{...bd,root:[0,0,-5.2],footR:[2.6,-3.8,.5,-1.1],footL:[-2.2,3,0],draw:1,face:'fierce'}],[1.29,{...bd,root:[0,0,-5.2],footR:[2.6,-3.8,.5,-1.1],footL:[-2.2,3,0],arrow:0,handR:[3.6,-4.4,8.4]},'hit'],[2,b0]]),
 ...react(b0)};
const a0={hand:[3.2,.8,2.2],dir:[-.25,.7,.62],grip:5,twist:.2,footR:[2.4,-1.6,0],footL:[-2.1,2,0]},aim={hand:[1.9,2.6,8.9],dir:[-.08,1,.03],grip:5,twist:.7,lean:.08,head:.1,turn:-.45,root:[0,0,-1],footR:[2.7,-3,0],footL:[-2.2,3.2,0]};
const kn={root:[0,0,-5.3],footR:[2.6,-3.8,.5,-1.1],footL:[-2.2,3,0]};
const gun={
 'at ease':idle(a0),'march':run(p=>({...a0,footR:step(p,1,3.8,2.4),footL:step(p+Math.PI,-1,3.8,2.4)}),.8),
 'aim and fire':once(1.5,[[0,a0],[.35,aim],[.72,{...aim,face:'fierce'}],[.76,{...aim,hand:[2.1,.8,9.2],dir:[-.08,1,.3],lean:-.2,root:[0,-1,-1.2],face:'shut',fire:1,flag:1},'hit'],[.95,{...aim,hand:[2,1.6,8.8],dir:[-.08,1,.16],lean:-.08,root:[0,-.8,-1.2]}],[1.5,a0]]),
 'kneel and fire':once(1.7,[[0,a0],[.4,{...aim,...kn}],[.82,{...aim,...kn,face:'fierce'}],[.86,{...aim,...kn,hand:[2.1,.9,9.1],dir:[-.08,1,.26],lean:-.18,face:'shut',fire:1},'hit'],[1.1,{...aim,...kn}],[1.7,a0]]),
 'reload':once(2.2,[[0,a0],[.35,{hand:[1,4,-1],dir:[0,-.12,1],grip:6.5,handR:[2,4,10],head:.3,lean:.1,ram:1}],[.6,{hand:[1,4,-1],dir:[0,-.12,1],grip:6.5,handR:[1.4,4,6.5],head:.3,lean:.16,ram:1}],[.85,{hand:[1,4,-1],dir:[0,-.12,1],grip:6.5,handR:[2,4,10.4],head:.3,lean:.1}],[1.1,{hand:[1,4,-1],dir:[0,-.12,1],grip:6.5,handR:[1.4,4,6.5],head:.3,lean:.16}],[1.4,{hand:[1,4,-1],dir:[0,-.12,1],grip:6.5,handR:[2,4,10.4],head:.3}],[2.2,a0]]),
 ...react(a0)};
return {spear,bow,gun};
})();
if(typeof module!=='undefined')module.exports=Moves;
