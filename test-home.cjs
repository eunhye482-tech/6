const {chromium}=require('playwright'),assert=require('assert/strict')
;(async()=>{
let b=await chromium.launch({channel:'msedge',headless:true})
try{
let p=await b.newPage({viewport:{width:375,height:812}})
p.setDefaultTimeout(3000)
p.on('pageerror',e=>console.error(e))
await p.goto(require('url').pathToFileURL(require('path').resolve('dist/ENGLISH92.html')).href)
await p.locator('.allDays').click()
await p.locator('.dayButton').last().click()
assert.equal(await p.locator('button.tile').count(),10)
await p.locator('button.tile').nth(1).click()
assert.equal(await p.evaluate(()=>u.contextDay),50)
await p.evaluate(()=>go('home'))
await p.locator('.allDays').click()
await p.locator('.dayButton').first().click()
await p.screenshot({path:'checks/home-new.png'})
assert.equal(await p.locator('button.tile').count(),10)
for(let a=0;a<10;a++){
 await p.locator('.tile').nth(a).click()
 assert.equal(await p.evaluate(()=>u.session.items.length),10)
 await p.evaluate(()=>{for(let i=0;i<10;i++){answer(question().correct);next()}go('home')})
}
await p.locator('.tile').nth(3).click()
await p.getByText('10문항 다시 풀기',{exact:true}).click()
await p.evaluate(()=>{for(let i=0;i<10;i++){answer(question().correct);next()}})
assert.equal(await p.evaluate(()=>u.page),'roundResult')
await p.evaluate(()=>go('home'))
await p.locator('.lime').click()
await p.evaluate(()=>{answer(question().correct);next()})
await p.reload()
assert.equal(await p.evaluate(()=>u.session.pos),1)
console.log(await p.evaluate(()=>{for(let i=1;i<100;i++){answer(question().correct);next()}return [u.page,u.logs.length,main().length,done(),document.body.scrollWidth]}))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})



