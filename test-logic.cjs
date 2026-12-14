const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:375,height:812}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4000)
 await p.goto(require('url').pathToFileURL(require('path').resolve('dist/ENGLISH92.html')).href)
 await p.locator('.dayButton').nth(1).click()
 await p.locator('.tile').nth(2).click()
 await p.screenshot({path:'checks/logic.png',fullPage:true})
 await p.locator('.choice').nth(await p.evaluate(()=>(lQuestion().correct+1)%5)).click()
 await p.reload()
 assert.equal(await p.evaluate(()=>lSession().stage),1)
 console.log(await p.evaluate(()=>{
 const texts=new Set(),problems=[]
 for(let d=2;d<=50;d++){
 openLogic(d)
 let keys=[],skills=[]
 for(let i=0;i<10;i++){
 const q=lQuestion()
 if(!q.evidenceTask||!q.lines[q.key]||q.options.length!==5||q.options[q.correct].code!==-1||q.options.filter(x=>x.code===-1).length!==1||new Set(q.options.map(x=>x.text)).size!==5||q.options.some(x=>!x.why)||JSON.stringify(q).includes('undefined'))throw Error('문항 '+d+' '+i)
 if(document.body.scrollWidth>innerWidth)problems.push([d,i])
 texts.add(q.lines.join(' '));skills.push(q.k);keys.push(q.correct)
 if(i===0){
 if(d!==2)logicSelect((q.correct+1)%5)
 logicHint();logicHint();logicHint();logicEvidence(q.key)
 if(d%2===0)logicHint();else logicSelect(q.correct)
 }else logicSelect(q.correct)
 logicNext()
 }
 if(keys.sort().join('')!=='0011223344'||new Set(skills).size!==10||logicProgress(d)!==10)throw Error('day '+d)
 }
 const k=lSession().records[0].skill
 logicRedo('transfer')
 if(lQuestion().k!==k||lSession().items[0].d===50)throw Error('transfer')
 logicSelect(lQuestion().correct);logicNext();go('teacher')
 return [texts.size,problems,logicProgress(50),main().length,document.body.scrollWidth]
 }))
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
