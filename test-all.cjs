const {chromium}=require('playwright'),assert=require('assert/strict'),path=require('path')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage({viewport:{width:375,height:812},acceptDownloads:true})
 const errors=[];p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.setDefaultTimeout(5000)
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'dist/ENGLISH92.html')).href)
 await p.locator('.dayButton').nth(1).click()
 assert.equal(await p.locator('button.tile').count(),10)
 await p.locator('.tile').nth(3).click()
 await p.screenshot({path:'checks/reading.png',fullPage:true})
 await p.evaluate(()=>logicSelect((lQuestion().correct+1)%5))
 await p.reload()
 assert.equal(await p.evaluate(()=>lSession().stage),1)
 await p.evaluate(()=>{logicHint();logicHint();logicHint();logicEvidence(lQuestion().key);go('home')})
 await p.locator('.lime').click()
 for(let i=0;i<49;i++){
 let result=await p.evaluate(d=>{
 if(d!==2)startWhole(d)
 let over=[]
 for(let a=0;a<10;a++){
 for(let i=0;i<10;i++){
 if(document.body.scrollWidth>innerWidth)over.push([a,i])
 if(a===0){let j=wordItem(d,i).correct;if(!i)pickWord((j+1)%5);pickWord(j);nextWord()}
 else if(a===1){let j=currentContext().correct;if(!i)pickContext((j+1)%5);pickContext(j);nextContext()}
 else{
 if((lSession().area??2)!==a||lSession().pos!==i)throw Error('sequence '+[d,a,i])
 let q=lQuestion()
 if(!i&&!lSession().stage)logicSelect((q.correct+1)%5)
 logicSelect(q.correct);logicNext()
 }
 }
 }
 return [u.page,areas.map((_,a)=>sectionCount(d,a)).reduce((a,b)=>a+b),over,localStorage.getItem('english92.v1').length]
 },i+2)
 if(i%10===0||i===48)console.log(i+2,result)
 assert.equal(result[0],'review');assert.equal(result[1],100);assert.deepEqual(result[2],[])
 if(!i){
 for(let part=0;part<5;part++){
 const download=p.waitForEvent('download',{timeout:20000})
 await p.evaluate(part=>downloadPDF(part,2),part)
 await (await download).saveAs('checks/week-'+part+'.pdf')
 }
 }
 }
 await p.reload()
 assert.equal(await p.evaluate(()=>sectionCount(50,9)),10)
 console.log(await p.evaluate(()=>{enterSection(50,9);let q=lQuestion();logicSelect((q.correct+1)%5);logicSelect(q.correct);logicNext();for(let i=1;i<10;i++){logicSelect(lQuestion().correct);logicNext()}logicRedo('transfer');return [lQuestion().k,q.k,logicBase(50).records.length]}))
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
