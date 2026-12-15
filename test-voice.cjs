const {chromium}=require('playwright')
;(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true})
try{
 const p=await browser.newPage()
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,210))})
 p.on('pageerror',e=>console.log(e.message.slice(0,150)))
 p.on('requestfailed',r=>console.log(r.url().slice(0,110),r.failure().errorText))
 await p.goto(require('url').pathToFileURL(require('path').resolve('dist/ENGLISH92.html')).href)
 await p.getByText('영어 음성',{exact:true}).click()
 for(const key of ['af_heart','am_michael','bf_emma','bm_george']){
 await p.evaluate(()=>{stopReading();playing=null})
 await p.selectOption('#voiceSelect',key)
 await p.getByText('▷ 미리 듣기',{exact:true}).click()
 await p.waitForFunction(()=>playing||!voicePref.name,null,{timeout:90000})
 console.log(await p.evaluate(()=>[voicePref.name,playing?.buffer.duration,playing?.buffer.sampleRate]))
 if(!await p.evaluate(()=>!!playing))process.exitCode=1
 }
}finally{await browser.close()}
})()

