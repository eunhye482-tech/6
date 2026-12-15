const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:375,height:812}})
p.setDefaultTimeout(10000)
p.on('pageerror',e=>console.error(e.message.slice(0,120)))
await p.goto(require('url').pathToFileURL(require('path').resolve('dist/ENGLISH92.html')).href)
const ev=f=>p.evaluate(f)
console.log(await ev(()=>{let missing=[],count=0
for(let d=1;d<=50;d++)for(let i=0;i<100;i++){
const q=exercise(d,i)
if(q.options.length!==5||q.options.some(x=>!x.why||x.why.includes('undefined')))throw Error('option '+d+' '+i)
for(const [s,k] of q.parts)if(/[A-Za-z]{2}/.test(s)&&(!k||!/[가-힣]/.test(k))){count++;if(missing.length<4)missing.push([d,i,s.slice(0,60)])}
}
return {count,missing,voice:englishVoices().slice(0,3).map(v=>v.name)}}))
await p.locator('.tile').first().click()
await p.locator('.sentence').first().click()
assert(await p.locator('.korean').first().isVisible())
await p.locator('.choice').first().click()
assert.equal(await p.locator('.choice small').count(),5)
await p.locator('.next').click()
await p.locator('.lessonTools button').click()
await p.locator('.tile').first().click()
assert.equal(await ev(()=>run.index),0)
await ev(()=>go('review'))
assert.equal(await p.locator('.reviewItem').count(),1)
await p.reload()
assert.equal(await ev(()=>sheet().size),0)
await ev(()=>{selectDay(2);begin();for(let i=0;i<100;i++){const q=exercise(2,i);pick((q.correct+Number(i%10===0))%5);if(document.querySelectorAll('.choice small').length!==5||document.documentElement.scrollWidth>375)throw Error('layout '+i+' '+document.documentElement.scrollWidth);movePractice(1)}})
assert.equal(await p.locator('.reviewItem').count(),10)
const dl=p.waitForEvent('download',{timeout:90000})
await p.getByText('학습 PDF 저장',{exact:true}).click()
await p.getByText('PDF 다운로드',{exact:true}).click()
await p.locator('.pdfSave button').first().click()
await (await dl).saveAs('checks/practice.pdf')
await p.getByText('영역 선택',{exact:true}).click()
await p.getByText('영어 음성',{exact:true}).click()
console.log(await ev(()=>englishVoices().slice(0,5).map(v=>v.name)))
await ev(()=>{window.audioEvents=[];const proto=SpeechSynthesis.prototype,fn=proto.speak;proto.speak=function(m){m.addEventListener('start',()=>audioEvents.push('start'));m.addEventListener('error',e=>audioEvents.push(e.error));fn.call(this,m)}})
await p.getByText('▷ 미리 듣기',{exact:true}).click()
await p.waitForTimeout(3000)
console.log(await ev(()=>audioEvents))
console.log(await ev(()=>bank.filter(q=>q.i>=50&&q.i<60).map(q=>firstParts(q).length)))
console.log('pass')
}finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,350));process.exitCode=1})


