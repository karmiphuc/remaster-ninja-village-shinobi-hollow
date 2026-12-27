// Puts tools/remaster/*.js and the prototype's models into index.html, between the STACK ART marks.   node tools/build-remaster.cjs
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..'),at=path.join(root,'index.html'),dir=path.join(__dirname,'remaster');
const parts=fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort(),read=f=>fs.readFileSync(f,'utf8').split('\r').join('').trim();
const code=[];for(const f of parts){code.push(read(path.join(dir,f)));if(f.startsWith('10-'))code.push(read(path.join(root,'prototypes/susuki-village/source/art/objects.js')));}
const A='/*STACK ART: built by tools/build-remaster.cjs, edit tools/remaster*/',Z='/*END STACK ART*/';let h=fs.readFileSync(at,'utf8');const eol=h.includes('\r\n')?'\r\n':'\n';h=h.split('\r\n').join('\n');
const names=(code.join('\n').match(/^const EXPORTS=\[(.*)\]/m)||[])[1]||"'building'";
const licence='/* Model helpers adapted from Susuki.\n'+read(path.join(root,'prototypes/susuki-village/SUSUKI-LICENSE.txt'))+'\n*/';
const body=A+'\n'+licence+'\nconst STACK=(()=>{\n'+code.join('\n')+'\nreturn {'+names.replace(/'/g,'')+'};\n})();\n'+Z;
const i=h.indexOf(A),j=h.indexOf(Z);if(i<0||j<0)throw Error('marks not found in index.html');h=h.slice(0,i)+body+h.slice(j+Z.length);
new Function(body);fs.writeFileSync(at,h.split('\n').join(eol));console.log('stack art',(body.length/1024).toFixed(0)+' KB');
