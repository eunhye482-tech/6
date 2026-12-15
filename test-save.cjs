const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true})
 try{
 const p=await b.newPage({viewport:{width:768,height:1024},hasTouch:true})
 p.setDefaultTimeout(18000)
 p.on('pageerror',e=>console.log(e.message.slice(0,200)))
 await p.goto(process.argv[2]||require('url').pathToFileURL(require('path').resolve('index.html')).href)
 await p.locator('.tile').first().click()
 await p.locator('.sentence').first().tap()
 assert.equal(await p.locator('.directPair:visible').count(),3)
 await p.screenshot({path:'checks/reading.png'})
 await p.locator('.choice').first().tap()
 await p.evaluate(()=>{begin(4);pick(0);go('review')})
 for(let part=0;part<=4;part++){
 await p.evaluate(i=>downloadPDF(i,1),part)
 const dl=p.waitForEvent('download')
 await p.locator('.pdfSave a[download]').click()
 const file=await dl;assert(file.suggestedFilename().endsWith('.pdf'))
 await file.saveAs('checks/export'+part+'.pdf')
 if(part===4){
 await p.evaluate(()=>{window.print=()=>window.readyForPrint=true})
 await p.getByText('인쇄로 PDF 저장',{exact:true}).click()
 await p.waitForFunction(()=>window.readyForPrint)
 await p.pdf({path:'checks/print.pdf',preferCSSPageSize:true})
 }else await p.locator('.pdfSave button').first().click()
 }
 console.log('PDFs and print passed')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,280));process.exitCode=1})
