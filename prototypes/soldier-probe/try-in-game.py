# put the jointed soldier in place of the rank and file's foot frames in a private copy of the game
import sys
root,out=sys.argv[1:3];t=open(root+'/index.html',encoding='utf8',newline='').read()
fig=open(root+'/prototypes/soldier-probe/figure.js',encoding='utf8').read().split("if(typeof module")[0];mv=open(root+'/prototypes/soldier-probe/moves.js',encoding='utf8').read().split("if(typeof module")[0]
glue=fig+mv+r'''
const PROBE_AT={spear:{idle:['on guard',0],idle2:['on guard',.8],idle3:['on guard',.4],runA:['charge',0],walkA:['charge',.13],runB:['charge',.26],walkB:['charge',.39],wind:['thrust',.26],aim:['thrust',.12],atk:['thrust',.34],follow:['thrust',.5],recover:['thrust',.72],hurt:['hit high',.08],brace:['brace for cavalry',0],cheer:['victory',.22],studio:['on guard',0]},
 bow:{idle:['at ease',0],idle2:['at ease',.8],idle3:['at ease',.4],runA:['march',0],walkA:['march',.2],runB:['march',.4],walkB:['march',.6],wind:['draw and loose',.62],aim:['draw and loose',1.2],atk:['draw and loose',1.45],follow:['draw and loose',1.56],sway:['draw and loose',1.65],recover:['draw and loose',1.85],hurt:['hit high',.08],cheer:['victory',.22],studio:['at ease',0]},
 gun:{idle:['at ease',0],idle2:['at ease',.8],idle3:['at ease',.4],runA:['march',0],walkA:['march',.2],runB:['march',.4],walkB:['march',.6],wind:['kneel and fire',.3],aim:['kneel and fire',.7],atk:['kneel and fire',.862],follow:['kneel and fire',.95],recover:['kneel and fire',1.2],reload:['reload',.6],hurt:['hit high',.08],cheer:['victory',.22],studio:['at ease',0]}};
const PROBE_REACT={stagger:['hit low',.09],kneel:['knees give way',.6],rest:['knees give way',.95],prone:['hit low',.3],panic:['shoved back',.1],scramble:['panic run',.1],runA:['panic run',0],runB:['panic run',.23]};
function probeLook(L,type){const side=L.cloth===artTroopLook('inf',0,0).cloth?0:1;return {chibi:1,weapon:type==='arc'?'bow':type==='gun'?'gun':'spear',hatKind:type==='arc'?'wrap':'cone',cloth:L.cloth,skin:L.skin,hair:L.hc,plate:L.dou||'#28407e',lace:'#d5ac62',sash:'#e8dcc0',band:L.band,hat:'#3a3640',flag:null,L,type};}
const PROBE_HEADS=new Map();
function probeHead(L,type,pr){const k=[artLookSignature(L),type,pr.face,pr.noHat,pr.down].join('|');let h=PROBE_HEADS.get(k);if(!h){if(PROBE_HEADS.size>300)PROBE_HEADS.clear();const hat=pr.noHat||L.noHat?null:hatOf(L)||(!L.gear&&type!=='arc'?'jingasa':null),p=headPB(L,{hat,hatCol:L.hat,mon:L.mon,...(pr.down?{rest:true}:{fierce:{open:true},shut:{hurt:true},wide:{panic:true,open:true}}[pr.face]||{})});h={d:p._p.d,w:p._p.w,h:p._p.h,ax:(8-(p.originX||0))*3,ay:(15-(p.originY||0))*3};PROBE_HEADS.set(k,h);}return h;}
function probePB(look,at,W,H,cx,extra){const pb=new ArtPB(W,H),A=Moves[look.weapon][at[0]],pose={...A.pose(at[1]),...extra};window.__probe=(window.__probe||0)+1;const pr=Fig.build(look,pose);pb._p.d.set(Fig.paint(pr,W*3,H*3,(cx+.5)*3,(H-1.2)*3,{line:false,head:probeHead(look.L,look.type,pr)}));return {pb,pr,pose};}
'''
a="function footSoldierFrame(type, L, pose, hero, wid) {";assert t.count(a)==1
t=t.replace(a,glue+a+'''
  if(!hero&&(type==='inf'||type==='arc'||type==='gun')&&PROBE_AT[type==='arc'?'bow':type==='gun'?'gun':'spear'][pose.startsWith('spin')?'cheer':pose]){
    L=artEquipmentLook(L);const look=probeLook(L,type),at=PROBE_AT[look.weapon][pose.startsWith('spin')?'cheer':pose],cx=FOOT_W/2-2,q=probePB(look,at,FOOT_W,FOOT_H,cx),full=q.pb,pb=new ArtPB(FOOT_W,FOOT_H);
    if(L.sashi)sashimonoPB(pb,cx-5,FOOT_H-19,L.sashi,pose==='idle2'?1:0);pb.draw(full,0,0);
    const bare=probePB({...look},at,FOOT_W,FOOT_H,cx),weapon=new ArtPB(FOOT_W,FOOT_H);const none=probePB(look,at,FOOT_W,FOOT_H,cx,{held:0,handR:[4,1,2],handL:[-4,1,2]});for(let i=0;i<weapon._p.d.length;i++)if(full._p.d[i]&&!none.pb._p.d[i])weapon._p.d[i]=full._p.d[i];
    const m=q.pr.muzzle,sa=Math.sin(1.12),ca=Math.cos(1.12),st=Math.sin(.26),ct=Math.cos(.26),gun=m&&{x:cx+.5-m[0]*ca+m[1]*sa,y:FOOT_H-1.2-(-m[0]*sa*st-m[1]*ca*st+m[2]*ct)};
    return {pb,smear:null,ax:cx,minW:48,minH:38,rig:{headMount:{x:cx-8,y:FOOT_H-30},weapon,sashimono:{x:cx-5,y:FOOT_H-19},hands:[[cx+5,FOOT_H-14],[cx,FOOT_H-14]],gun,bow:null,sword:null,gear:L.gear,hair:L.hair,head:{seed:0,face:'round',kind:'probe',mask:null,hat:null}}};
  }''')
a="const L=reactionLook(r,hatLost),p=new ArtPB(48,54),base=53,cx=22;";assert t.count(a)==1
t=t.replace(a,a+'''
  if(!r.hero&&(r.type==='inf'||r.type==='arc'||r.type==='gun')&&PROBE_REACT[pose]){const q=probePB(probeLook(L,r.type),PROBE_REACT[pose],64,54,30,{held:0,noHat:hatLost?1:0}),raw={pb:q.pb,ax:30,minW:24,minH:1,rig:{sashimono:{x:25,y:35}}},cv=finishSet([raw])(raw);cv.reactionIdentity={seed:0,hair:L.hair,gear:{...r.L.gear},weaponHeld:false,hatHeld:!hatLost};return cv;}''')
open(out,'w',encoding='utf8',newline='').write(t)
