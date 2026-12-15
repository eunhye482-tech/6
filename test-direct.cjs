const fs=require('fs'),assert=require('assert/strict')
const setInterval=()=>{};const js=['words','reading','transfer','grounds','lexicon','bank','contexts','reading-cases','reading-frames','reading-language','reading-bank','translation-data','translations','chunks','direct','plan-data','plan','logic-data','logic-bank','study','practice']
eval(js.map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`
const nums='①②③④⑤'
let count=0,wordsChecked=0,missing=new Set()
for(let d=1;d<=50;d++)for(let id=0;id<100;id++){
 const q=exercise(d,id)
 for(let [s,k] of q.parts){
 if(!/[a-z]{2}/i.test(s)||d>1&&id<10)continue
 const pairs=chunksFor(s,k)
 if(pairs.length<2||!k||pairs.some(([en,ko])=>!/[가-힣]/.test(ko)||!en))missing.add(s)
 assert.equal(keyOf(pairs.map(x=>x[0]).join(' ')),keyOf(s))
 wordsChecked+=bare(s).split(' ').length;count++
 }
}
console.log({count,wordsChecked,missing:missing.size},[...missing].slice(0,6))
assert.equal(missing.size,0)
`)


