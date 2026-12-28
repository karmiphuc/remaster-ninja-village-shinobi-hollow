/* Motions as key poses: [second, pose, how it is entered]. Anything left out rests. */
const Moves=(()=>{
const T=Math.PI*2,step=(ph,s,reach,lift,w=2.1)=>{const h=Math.max(0,-lift*Math.sin(ph));return [s*w,reach*Math.cos(ph),h,h*.12*(Math.cos(ph)<0?-1:1)];};
/* Stances and blows follow Karmi's own code-sculpted-armies kit (its MOTION.md and spear, bow and gun tables): side-on, feet
   wide, knees bent; rear hand at the hip near the butt, front hand far forward; weight goes back, then the rear leg drives. */
const W0={footR:[2.8,-5.4,0],footL:[-2.2,5,0]};
const g={...W0,hand:[5.4,-5,1.6],dir:[-.16,1,.13],grip:10,twist:.85,lean:.06,root:[0,-.3,-.7]};// spear on guard
const loop=(dur,f)=>({dur,loop:true,pose:t=>f(t/dur*T)}),once=(dur,keys)=>({dur,pose:t=>Fig.track(keys,t)});
const run=(o,dur=.62,reach=5.4,lift=3.8)=>loop(dur,p=>({root:[0,0,-1.3+1.3*Math.abs(Math.sin(p))],twist:.16*Math.cos(p),footR:step(p,1,reach,lift),footL:step(p+Math.PI,-1,reach,lift),flag:Math.sin(p*2),...o(p)}));
const fall=(guard,from)=>once(1.5,[[0,guard],[.08,{...guard,...from,face:'shut'},'hit'],
 [.3,{pitch:-.45,shift:[0,-1.5,0],root:[0,-.6,-1.5],lean:-.25,head:-.35,handR:[7,2,9],handL:[-7,2,9.5],held:0,noFlag:1,footR:[2.6,-1,0],footL:[-2.6,3,1.8],face:'shut'}],
 [.58,{pitch:-1.2,shift:[0,-3.5,1.6],root:[0,0,-.8],lean:0,head:-.1,handR:[7.6,1,8],handL:[-7.6,1,9],held:0,noFlag:1,footR:[2.8,1.5,.5],footL:[-2.8,3,2.6],face:'shut'},'in'],
 [.7,{pitch:-1.57,shift:[0,-4,2.9],root:[0,0,-1],lean:.1,head:.2,handR:[7.4,-1,7],handL:[-7.6,-1,9.5],held:0,noFlag:1,footR:[3,1,1],footL:[-3,2,2],face:'shut',noHat:1}],
 [.86,{pitch:-1.5,shift:[0,-4,3.3],root:[0,0,-1],lean:.1,head:.1,handR:[7.4,-1,6],handL:[-7.6,-1,8.5],held:0,noFlag:1,footR:[3.2,.6,.5],footL:[-3,1.4,.6],face:'shut',noHat:1}],
 [1.02,{pitch:-1.57,shift:[0,-4,2.8],root:[0,0,-1],handR:[7.4,-1.4,5],handL:[-7.6,-1.4,8],held:0,noFlag:1,footR:[3.4,0,0],footL:[-3,.8,0],face:'shut',noHat:1}],[1.5,{pitch:-1.57,shift:[0,-4,2.8],root:[0,0,-1],handR:[7.4,-1.4,5],handL:[-7.6,-1.4,8],held:0,noFlag:1,footR:[3.4,0,0],footL:[-3,.8,0],face:'shut',noHat:1}]]);
const react=G=>({
 'hit high':once(.8,[[0,G],[.07,{...G,lean:-.4,twist:(G.twist||0)+.35,head:-.4,root:[0,-2.6,-1.6],footL:[-2.2,3.6,1.6],face:'shut',flag:1},'hit'],[.3,{...G,lean:-.16,head:-.1,root:[0,-2.6,-2.4],footR:[2.8,-6.6,0],footL:[-2.2,3,0],face:'shut'}],[.8,G]]),
 'hit low':once(.9,[[0,G],[.08,{...G,lean:.5,head:.25,root:[0,-2.4,-2.6],footL:[-2.2,3.6,0],face:'wide',flag:-1},'hit'],[.42,{...G,lean:.36,head:.1,root:[0,-1.8,-3],face:'shut'}],[.9,G]]),
 'shoved back':once(1,[[0,G],[.09,{...G,lean:-.26,root:[0,-3,-1.6],footL:[-2.2,2,2.4],face:'wide',flag:1},'hit'],[.3,{...G,lean:.22,root:[0,-5,-3],footR:[3,-10,0],footL:[-2.2,0,0],face:'fierce'}],[.62,{...G,lean:.12,root:[0,-3,-2.2],footR:[2.8,-7.6,1],footL:[-2.2,1.6,0]}],[1,G]]),
 'falls':fall(G,{lean:-.4,head:-.45,root:[0,-1.2,-.6]}),
 'knees give way':once(1.7,[[0,G],[.1,{...G,lean:.35,head:.3,root:[0,-.8,-1.4],face:'shut'},'hit'],[.45,{root:[0,0,-5.7],lean:.3,head:.45,footR:[2.4,-4,.6,-1.2],footL:[-2.2,1.4,0],handR:[1.6,3,2.4],handL:[-1.6,3,3.2],held:0,noFlag:1,face:'shut'}],[.95,{root:[0,0,-5.8],lean:.42,head:.6,footR:[2.4,-4,.6,-1.2],footL:[-2.2,1.4,0],handR:[1.6,3,2.2],handL:[-1.6,3,3],held:0,noFlag:1,face:'shut'}],[1.3,{pitch:1.45,shift:[0,3.4,2.6],root:[0,0,-2],lean:.1,head:-.2,footR:[2.4,-1,1],footL:[-2.2,0,.6],handR:[5,3,9],handL:[-5,3,9],held:0,noFlag:1,face:'shut',noHat:1},'in'],[1.7,{pitch:1.52,shift:[0,3.4,2.4],root:[0,0,-1.6],lean:0,head:-.1,footR:[2.6,-.6,.4],footL:[-2.4,0,0],handR:[5.6,2,9],handL:[-5.6,2,8],held:0,noFlag:1,face:'shut',noHat:1}]]),
 'panic run':run(p=>({lean:.3,head:-.35,turn:-.5+.35*Math.sin(p),face:'wide',held:0,noHat:1,handR:[5.6,2.6+1.4*Math.sin(p*2),9.6+Math.cos(p*2)],handL:[-5.6,2.6-1.4*Math.sin(p*2),9.6-Math.cos(p*2)]}),.46,5.6,4.4),
 'victory':loop(.9,p=>({...G,root:[0,0,1.1*Math.max(0,Math.sin(p))-.4],lean:-.12,head:-.3,face:'fierce',hand:[4.4,1.5,8.6+1.5*Math.sin(p)],dir:[.1,.3,1],handL:[-5.4,1,9.4+1.6*Math.sin(p)],footR:[2.4,-1.2,.8*Math.max(0,Math.sin(p))],footL:[-2.4,1.2,.8*Math.max(0,Math.sin(p))],flag:Math.sin(p),arrow:0}))
});
const idle=(G,o={})=>loop(1.6,p=>({...G,root:[0,G.root?.[1]||0,(G.root?.[2]||0)-.35+.35*Math.cos(p)],flag:Math.sin(p)*.7,head:.04*Math.sin(p),...o}));
const cock={...g,hand:[5.8,-8,2.8],dir:[-.16,1,.03],grip:12,twist:1.15,lean:-.1,root:[0,-2.8,-1.9],footL:[-2.2,5,.5],face:'fierce',flag:-.6};
const lunge={...g,hand:[4.6,-.6,2.6],dir:[-.14,1,.06],grip:8.4,twist:.35,lean:.36,root:[0,3.4,-2.3],footL:[-2.2,10,0],footR:[2.8,-5.4,.4,-.5],face:'fierce',flag:1};
const shoulder={hand:[1.6,5.2,3],dir:[-.03,-.62,.78],twist:.15};// pole over the shoulder: the face stays free
const spear={
 'at rest':idle({...shoulder,handL:[-5,1.4,1.2],footR:[2.6,-2,0],footL:[-2.4,2.4,0]}),
 'on guard':idle(g),
 'march':run(p=>({...shoulder,lean:.1,handL:[-5,3.4*Math.cos(p),1.6]}),.84,5,2.8),
 'charge':run(p=>({lean:.34,face:'fierce',twist:.6+.1*Math.cos(p),hand:[5.4,-5.4,2.2],dir:[-.16,1,.05],grip:10}),.52,7.4,4.8),
 'thrust':once(1.05,[[0,g],[.3,cock],[.4,{...cock,hand:[5.4,-5,2.6],twist:.8,lean:.08,root:[0,-.4,-1.5],footL:[-2.2,7.6,1.6]}],[.47,lunge,'hit'],[.62,{...lunge,root:[0,3.6,-2.6]}],[.84,{...g,hand:[5.2,-3.4,1.8],lean:.14,root:[0,1,-1.2],footL:[-2.2,6.6,.8]}],[1.05,g]]),
 'overhead stab':once(1.15,[[0,g],[.34,{...cock,hand:[6,-4.4,8.4],dir:[-.14,1,-.05],grip:9.5,lean:-.14,root:[0,-2.4,-1.6]}],[.46,{...lunge,hand:[4.8,.4,7.6],dir:[-.14,1,-.34],grip:8.4,lean:.42},'hit'],[.64,{...lunge,hand:[4.8,.4,7.2],dir:[-.14,1,-.38],grip:8.4,lean:.42}],[1.15,g]]),
 'beat down':once(1.15,[[0,g],[.3,{...cock,hand:[5.4,-3.4,1],dir:[-.1,.72,.72],grip:9.5}],[.46,{...lunge,dir:[-.14,1,-.06],lean:.3},'hit'],[.62,{...lunge,dir:[-.14,1,-.12],lean:.34}],[1.15,g]]),
 'parry':once(.85,[[0,g],[.12,{...g,hand:[5.8,-3,1],dir:[-.2,.8,.6],grip:9.5,twist:1,lean:-.06,root:[0,-1.6,-2.4],face:'fierce'},'hit'],[.24,{...g,hand:[6,-4,1],dir:[-.2,.74,.7],grip:9.5,twist:1.1,lean:-.2,root:[0,-3,-3],footL:[-2.2,4.2,.8],face:'shut',flag:1},'hit'],[.5,{...g,dir:[-.16,1,.3],root:[0,-1.6,-2.2]}],[.85,g]]),
 'brace for cavalry':idle({...g,root:[0,-1,-4.9],lean:.16,twist:.7,hand:[5.4,-4.4,1.4],dir:[-.12,.9,.46],grip:9,footR:[2.8,-6,.4,-1],footL:[-2.2,4.6,0],face:'fierce'}),
 ...react(g)};
const b0={hand:[1.6,8,1.6],dir:[-.05,.9,-.4],twist:.55,handR:[5.4,1.4,1.4],footR:[2.6,-3,0],footL:[-2.2,3,0],root:[0,0,-.6]};
const bd={...W0,footR:[2.8,-4.4,0],footL:[-2.2,4.4,0],root:[0,-.4,-.4],hand:[2.6,12.4,6.8],dir:[0,1,.16],twist:1.15,lean:-.07,arrow:1};
const nock={...bd,hand:[3.4,8.4,3.4],dir:[0,1,-.2],twist:.75,lean:.08,head:.12,draw:.02},loosed={...bd,draw:0,arrow:0,handR:[7.6,-6,7.4],twist:1.35,lean:-.12,face:'fierce',flag:1};
const low={root:[0,-.6,-4.9],footR:[2.8,-5,.4,-1.05],footL:[-2.2,4.2,0]};
const shot=o=>once(2.1,[[0,b0],[.28,{...b0,...o,handR:[4.6,-4.6,7.6],twist:.8}],[.56,{...nock,...o}],[.86,{...bd,...o,draw:.35}],[1.18,{...bd,...o,draw:1}],[1.42,{...bd,...o,draw:1.04,face:'fierce'}],[1.46,{...loosed,...o},'hit'],[1.68,{...loosed,...o,hand:[2.6,11.6,5.4],dir:[0,1,-.05],handR:[7.4,-5,6]}],[2.1,b0]]);
const bow={
 'at ease':idle(b0),'march':run(p=>({...b0,twist:.3,handR:[5.6,2.6*Math.cos(p),1.4],footR:step(p,1,4.4,2.6),footL:step(p+Math.PI,-1,4.4,2.6)}),.84),
 'draw and loose':shot({}),'kneeling shot':shot(low),
 ...react(b0)};
const a0={hand:[5.2,1.6,-.4],dir:[-.42,.5,.8],grip:6.5,twist:.4,footR:[2.6,-2.8,0],footL:[-2.2,2.8,0],root:[0,0,-.5]};
const aim={...W0,footR:[2.8,-4.6,0],footL:[-2.2,4.4,0],hand:[4.6,4.4,6.9],dir:[-.1,1,.05],grip:7,twist:.8,lean:.1,root:[0,.4,-.6]};
const kick={hand:[4.8,2.4,7.4],dir:[-.1,1,.3],lean:-.14,root:[0,-1.2,-.9],face:'shut',fire:1,flag:1};
const stand={...W0,hand:[4,8.6,-3.4],dir:[0,-.1,1],grip:9,twist:.4,footR:[2.8,-3.6,0],footL:[-2.2,3.6,0],root:[0,-.4,-1],lean:.08,head:.14};
const gun={
 'at ease':idle(a0),'march':run(p=>({...a0,twist:.25,footR:step(p,1,4.4,2.6),footL:step(p+Math.PI,-1,4.4,2.6)}),.84),
 'aim and fire':once(1.6,[[0,a0],[.38,aim],[.76,{...aim,face:'fierce',root:[0,.6,-.8]}],[.8,{...aim,...kick},'hit'],[1,{...aim,hand:[4.6,3.6,7],dir:[-.1,1,.14],lean:0,root:[0,-.5,-.7]}],[1.6,a0]]),
 'kneel and fire':once(1.8,[[0,a0],[.42,{...aim,...low}],[.86,{...aim,...low,face:'fierce'}],[.9,{...aim,...low,...kick,root:[0,-1.4,-4.9]},'hit'],[1.14,{...aim,...low}],[1.8,a0]]),
 'reload':once(2.4,[[0,a0],[.35,{...stand,handR:[4.6,8.4,9.6],ram:1}],[.62,{...stand,handR:[4.6,8.2,5.4],lean:.18,ram:1}],[.9,{...stand,handR:[4.6,8.4,9.8]}],[1.16,{...stand,handR:[4.6,8.2,5.4],lean:.18}],[1.5,{...stand,handR:[4.6,8.4,9.6]}],[1.9,{...aim,hand:[4.8,3,2.6],dir:[-.2,1,.4]}],[2.4,a0]]),
 ...react(a0)};
return {spear,bow,gun};
})();
if(typeof module!=='undefined')module.exports=Moves;
