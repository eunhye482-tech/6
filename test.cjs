const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
;(async()=>{
fs.mkdirSync('checks',{recursive:true})
const b=await chromium.launch({channel:'msedge',headless:true})
try{
const p=await b.newPage({viewport:{width:1360,height:940},acceptDownloads:true})
p.on('pageerror',e=>console.error(e));p.on('console',m=>console.log(m.text()))
await p.goto(require('url').pathToFileURL(require('path').resolve(process.argv[2]||'english92.html')).href)
let ev=f=>p.evaluate(f)
console.log(await ev(()=>[new Set(bank.map(q=>q.p)).size,typeof speechSynthesis]))
assert.equal(await p.locator('.dayButton').count(),50)
await p.locator('.dayButton').first().click();await ev(()=>openWords(1))
await p.locator('.choice').first().click()
await p.reload()
assert.equal(await ev(()=>u.wordDays[1].wrong.length),1)
await p.setViewportSize({width:375,height:812})
console.log('daily',await ev(()=>{
 for(let d=1;d<=50;d++){
 openWords(d)
 for(let i=0;i<10;i++){
 let q=wordItem(d,i)
 if(new Set(q.options.map(x=>q.reverse?x.phrase:x.meaning)).size!==5)throw Error('duplicate '+d+' '+i)
 if(document.body.scrollWidth>innerWidth)throw Error('overflow '+d)
 pickWord(q.correct);nextWord()
 }
 if(u.wordDays[d].answers.length!==10)throw Error('missing '+d)
 }
 go('home');return [Object.values(u.wordDays).filter(s=>s.answers.length===10).length,main().length]
}))
await ev(()=>{delete u.wordDays;delete u.wordDay;selectDay(1)})
await p.setViewportSize({width:1360,height:940})
await p.locator('.supplement summary').click();await p.locator('.planLink').click()
await p.locator('#planDay').selectOption('50')
assert.equal(await p.locator('.pair').count(),11)
await p.locator('#plan input').fill('compound')
assert.equal(await p.locator('.pair').count(),2)
await p.locator('.pair button').click()
assert.equal(await p.locator('#planDay').inputValue(),'6')
await p.keyboard.press('Escape');await p.locator('.supplement summary').click()
await p.screenshot({path:'checks/home.png'})
await p.setViewportSize({width:768,height:1024})
assert.equal(await ev(()=>document.body.scrollWidth),768)
await p.screenshot({path:'checks/tablet.png'})
await p.setViewportSize({width:375,height:812})
await p.screenshot({path:'checks/mobile.png'})
await p.locator('.lime').click()
await p.locator('.quiz .row button').click()
await p.waitForTimeout(900)
console.log(await ev(()=>[soundContext.state,playing?.buffer.duration,Math.max(...playing.buffer.getChannelData(0).slice(0,24000)),Object.keys(voices92).length,$('notice').textContent]))
await p.locator('.choice').first().click()
await p.reload()
assert.equal(await ev(()=>u.session.stage),1)
console.log('draft',await ev(()=>{go('home');start(3);go('home');start(0);return [u.session.stage,current().i]}))
await p.screenshot({path:'checks/question.png',fullPage:true})
console.log(await ev(()=>{
let overflow=[]
for(let i=0;i<100;i++){
 if(!u.session)start()
 let q=question()
 if(q.i!==i)throw Error('index '+i)
 if(document.body.scrollWidth>innerWidth)overflow.push(i)
 if(i%7===0){
 if(i)answer((q.correct+1)%5)
 if(i%14===0){hint();hint();hint();evidence(pieces(q).target)}
 if(i%28===0)hint();else answer(q.correct)
 next();answer(question().correct);next()
 }else{answer(q.correct);next()}
}
return [main().length,errors().length,u.page,overflow,document.body.scrollWidth]
}))
await p.screenshot({path:'checks/review.png'})
for(let i=0;i<5;i++){
let event=p.waitForEvent('download',{timeout:12000})
await p.evaluate(i=>downloadPDF(i),i)
await(await event).saveAs('checks/'+i+'.pdf')
}
console.log(await ev(()=>{go('teacher');let t=document.body.scrollWidth;go('review');drill(0);answer(question().correct);next();return [t,u.logs.length,u.due.length]}))
console.log('schedule',await ev(()=>{
 u.session=null;u.paused=[];u.due[0].day=date();scheduled();answer(question().correct);next();let completed=!!u.due[0].finished
 db.students.push(fresh('테스트',70));switchUser(1);let empty=u.logs.length;switchUser(0)
 return [completed,empty,main().length,document.body.scrollWidth]
}))
console.log('audit',await ev(()=>{let all=bank.flatMap(q=>[q,make(q.i,1),make(q.i,2)])
return [all.filter(q=>q.opts.length!==5||q.opts[q.correct][1]!==-1||new Set(q.opts.map(o=>o[0])).size!==5||q.opts.some(o=>!o[2])||!q.why).length,glossary.length,grounds.length,new Set(all.map(q=>q.p)).size]}))
await p.setViewportSize({width:320,height:740})
console.log('narrow layout',await ev(()=>{go('home');let homeWidth=document.body.scrollWidth;go('teacher');let teacherWidth=document.body.scrollWidth;go('review');return [homeWidth,teacherWidth,document.body.scrollWidth]}))
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})



