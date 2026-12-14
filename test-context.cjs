const {chromium}=require('playwright'),assert=require('assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:375,height:812}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
await p.goto(require('url').pathToFileURL(require('path').resolve('dist/ENGLISH92.html')).href)
await p.locator('.supplement summary').click()
await p.screenshot({path:'checks/context-home.png'})
await p.getByText('Day 1 다의어 연습').click()
await p.locator('.quiz .row button').click()
await p.waitForTimeout(250)
console.log(await p.evaluate(()=>[soundContext.state,playing?.buffer.duration]))
await p.screenshot({path:'checks/context.png',fullPage:true})
await p.locator('.choice').first().click()
await p.reload()
assert.equal(await p.evaluate(()=>contextSession().stage),1)
console.log(await p.evaluate(()=>{
let used=new Set(),steps=0
for(let d=1;d<=50;d++){
openContext(d)
let keys=[]
for(let i=0;i<10;i++){
const q=currentContext(),t=q.target
if(!contextVoices[t.text]||new Set(q.options.map(o=>o.meaning)).size!==5||!t.ko||!t.text.includes(t.clue)||q.options[q.correct]!==t||new Set(q.clues.map(x=>x.clue)).size!==3)throw Error(t.text)
if(document.body.scrollWidth>innerWidth)throw Error('overflow '+d+' '+i)
used.add(t.text);keys.push(q.correct)
if(i===0){
 if(d!==1)pickContext((q.correct+1)%5)
 contextHint();contextHint();contextHint()
 chooseEvidence(q.clues.indexOf(t))
 if(d%2===0)contextHint();else pickContext(q.correct)
}else pickContext(q.correct)
nextContext();steps++
}
if(keys.sort().join('')!=='0011223344')throw Error('keys')
}
go('home')
return [steps,used.size,Array.from({length:50},(_,i)=>contextFull(i+1)).filter(s=>s?.answers.length===10).length,main().length]
}))
await p.evaluate(()=>{openContext(50,'errors');pickContext(currentContext().correct);nextContext();if(!document.body.innerText.includes('본 학습 10문항'))throw Error('score');go('home');if(Array.from({length:50},(_,i)=>contextFull(i+1)).filter(s=>s?.answers.length===10).length!==50)throw Error('completion');go('teacher')})
console.log(await p.evaluate(()=>[contextSession().answers.length,u.contextHistory.length,document.body.scrollWidth]))
assert.equal(errors.length,0)
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})


