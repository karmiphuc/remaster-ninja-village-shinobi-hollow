// Writes hollow.html (objects) and villager.html (people) from the shared pages' renderer core plus the art here.
const fs=require('fs'),p=require('path'),root=p.join(__dirname,'../../..');
const page=(from,extra,objs,out)=>{let h=fs.readFileSync(p.join(root,from),'utf8').split('\r').join('');h=h.replace('//CORE-END',()=>extra+'\n//CORE-END');const a=h.indexOf('var OBJECTS = [')+15,b=h.indexOf('\n];',a);fs.writeFileSync(p.join(__dirname,out),h.slice(0,a)+'\n'+objs+h.slice(b));};
const O=(id,w,h,n,fn,paints,o={})=>`  { id: "${id}", name: "${id}", w: ${w}, h: ${h}, count: ${n}, view: ${Math.ceil(Math.max(w,h)*1.5+n*1.6)}, pos: [${Math.ceil((Math.max(w,h)*1.5+n*1.6)/2)}, ${Math.ceil(Math.max(w,h)*.75+n*1.3)}], maxSpacing: 1.5, shadowSlice: ${o.sh??2}, sheetScale: 1, lightScale: ${o.ls??1}, build: ${fn}, paintLabel: "Paint", note: "", ${o.sway!=null?`sway: ${o.sway},`:''} ${o.solid?`solid: ${JSON.stringify(o.solid)},`:''} paints: ${JSON.stringify(paints)} }`;
const navy={roof:[62,78,122],trim:[206,170,92]},char={roof:[74,74,90],trim:[132,132,150]},russet={roof:[128,72,58],trim:[204,150,98]},teal={roof:[62,104,104],trim:[150,182,164]};
page('art/field-objects.html',fs.readFileSync(p.join(__dirname,'objects.js'),'utf8'),[
 O('hollow-hall',128,118,116,'buildHall',[{name:'Clan',...navy,clan:[176,48,46]}],{sh:35,solid:[56,46],ls:2}),
 O('hollow-minka',100,84,64,'buildMinka',[{name:'Straw',straw:[206,168,92],cloth:[62,84,140]},{name:'Old thatch',straw:[164,138,90],cloth:[150,58,50]}],{sh:19,solid:[38,30]}),
 O('hollow-smithy',100,88,72,'buildSmithy',[{name:'Charcoal',...char}],{sh:23,solid:[37,30]}),
 O('hollow-tea',104,96,78,'buildTea',[{name:'Russet',...russet,cloth:[52,72,128]},{name:'Verdigris',...teal,cloth:[150,58,50]}],{sh:23,solid:[38,30]}),
 O('hollow-kura',84,76,66,'buildKura',[{name:'White',...char}],{sh:33,solid:[31,26]}),
 O('hollow-tower',48,48,96,'buildTower',[{name:'Navy',...navy}],{sh:57,solid:[18,18]}),
 O('hollow-sakura',80,80,76,'buildSakura',[{name:'Pink',a:[240,164,188],hi:[255,212,222],lo:[208,112,148]},{name:'White',a:[246,214,222],hi:[255,240,240],lo:[222,164,184]}],{sh:46,sway:.22,solid:5}),
 O('hollow-bamboo',44,44,84,'buildBamboo',[{name:'Green',a:[104,152,72],hi:[172,204,104],lo:[62,108,62]}],{sh:50,sway:.4,solid:12}),
 O('hollow-bridge',56,124,40,'buildBridge',[{name:'Red',red:[190,56,46]}],{sh:6}),
 O('hollow-paddy',112,80,13,'buildPaddy',[{name:'Green',a:[116,170,70],lo:[62,112,58],tip:[176,208,98]},{name:'Gold',a:[204,168,72],lo:[134,124,58],tip:[238,206,108]}],{sh:0}),
 O('hollow-chochin',20,20,46,'buildChochin',[{name:'Red',a:[255,112,72],b:[92,62,44]}],{sh:4,solid:3,ls:2}),
 O('hollow-stall',64,52,46,'buildStall',[{name:'Red',a:[192,60,50]},{name:'Indigo',a:[62,84,140]}],{sh:28,solid:[26,15]}),
 O('hollow-goods',48,36,24,'buildGoods',[{name:'Rice',a:[204,170,100],b:[146,104,66]}],{sh:0,solid:[21,14]})].join(',\n'),'hollow.html');
let v=fs.readFileSync(p.join(root,'examples/lamplighter/art/lamplighter.html'),'utf8');
const robes=[[[74,92,150],[222,206,170]],[[158,62,58],[232,190,96]],[[92,120,82],[206,120,70]],[[120,84,130],[230,214,190]],[[60,62,76],[186,54,48]],[[182,142,86],[74,92,150]]];
const at=v.indexOf('var OBJECTS = [');v=v.replace(/id: "lamplighter-"/,'id: "villager-"').replace(/paints: who === "swordsman" \? SWORDSMAN_PAINTS : BANDIT_PAINTS/,()=>'paints: '+JSON.stringify(robes.map((r,i)=>({name:'Villager '+i,robe:r[0],scarf:r[1]}))));
fs.writeFileSync(p.join(__dirname,'villager.html'),v);
