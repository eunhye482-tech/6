const nums='①②③④⑤'
const fs=require('fs'),assert=require('node:assert/strict')
const item=eval(['words','reading','grounds','transfer','bank','reading-cases','reading-frames','reading-language','reading-bank'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+';readingItem')
let all=new Set(),stems=new Set(),errors=[],seen=new Map()
for(let d=2;d<=50;d++)for(let a=3;a<10;a++){
 let keys=[],skills=[]
 for(let p=0;p<10;p++){
 let q=item(d,a,p);let id=[d,a+1,p+1]
 keys.push(q.correct);skills.push(q.k)
 if(!q.lines[q.key]||!q.options[q.correct].why||q.options[q.correct].code!=-1||q.options.length!==5||q.options.filter(x=>x.code===-1).length!==1||q.options.some(o=>!o.text||!o.why)||new Set(q.options.map(x=>x.text)).size!==5||JSON.stringify(q).includes('undefined'))errors.push(id)
 if(a!==9&&!q.lines[q.key].toLowerCase().includes(q.evidenceTask.split(' 표현')[0].toLowerCase())&&a!==6)errors.push([id,q.lines[q.key]])
 let s=q.lines.join(' ');stems.add(s);all.add(s+q.prompt);seen.set(q.options[q.correct].text,(seen.get(q.options[q.correct].text)||0)+1)
 }
 assert.equal(keys.sort().join(''),'0011223344');assert.equal(new Set(skills).size,10)
}
console.log('items',all.size,'stems',stems.size,'errors',errors.length,errors.slice(0,3),'common answers',[...seen].sort((a,b)=>b[1]-a[1]).slice(0,4))
assert.equal(errors.length,0)

