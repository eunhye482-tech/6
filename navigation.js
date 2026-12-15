// Keep the selected day's queue separate from temporary practice in another area.
function switchQueue(d){
 u.queues??={}
 if(u.flow&&u.flow.day!==d){u.queues[u.flow.day]=u.flow;u.flow=null}
 if(!u.flow&&u.queues[d]){u.flow=u.queues[d];delete u.queues[d]}
}
function dayCounts(d){
 if(d===1){
 const totals=Array(10).fill(0)
 for(let r of main())totals[bank[r.i].a]++
 return totals
 }
 return areas.map((_,a)=>sectionCount(d,a))
}
function sessionLength(s){return s?.items?.length??s?.order?.length??10}
function dayOneRun(a){
 const matches=s=>s?.items?.[s.pos]&&bank[s.items[s.pos].i].a===a
 if(matches(u.session))return {s:u.session,key:null}
 for(let [key,run] of Object.entries(u.savedRuns||{}))if(matches(run.session))return {s:run.session,key}
 return null
}
function checkpoint(d,a){
 if(d===1){
 const r=dayOneRun(a),s=r?.s
 if(!s){
 const draft=Object.values(u.drafts||{}).find(x=>bank[x.items[x.pos].i].a===a)
 return draft?{index:draft.items[0].i%10,size:10,stage:draft.stage}:null
 }
 const full=['main','repeat'].includes(s.mode)
 return {index:full?bank[s.items[s.pos].i].i%10:s.pos,size:full?10:s.items.length,stage:s.stage,answered:!!s.result,mode:s.mode}
 }
 const s=runOf(d,a)
 if(!s||s.pos>=sessionLength(s))return null
 return {index:s.pos,size:sessionLength(s),answered:completed(s)>s.pos,stage:s.stage||s.wrong?.length,mode:s.kind}
}
function openCard(d,a){
 if(d===1){
 const r=dayOneRun(a)
 if(r)return r.key===null?go('quiz'):useRun(r.key)
 if(main().filter(t=>bank[t.i].a===a).length===10)return dayOneResult(a)
 return openArea(a)
 }
 const s=runOf(d,a)
 if(s)return showRun(d,a)
 enterSection(d,a)
}
function nextArea(d,a){
 const counts=dayCounts(d)
 for(let i=1;i<=10;i++){
 const x=(a+i)%10
 if(counts[x]<10||checkpoint(d,x))return x
 }
 return -1
}
function nextAction(d,a){
 let x=nextArea(d,a)
 if(x<0)return btn('오늘의 결과 보기 →',"go('review')",'primary continue')
 return btn('다음 · '+areas[x]+' →','openCard('+d+','+x+')','primary continue')
}
function dayOneResult(a){u.finishedArea=a;go('areaResult')}
function areaResult(){
 const a=u.finishedArea,rs=main().filter(r=>bank[r.i].a===a),bad=rs.filter(miss)
 return '<section class="panel quiz"><strong>Day 1 · '+areas[a]+' 완료</strong><h2>첫 시도 '+rate(rs)+'　최종 '+rate(rs,r=>r.ok)+'</h2><div class="actions">'+nextAction(1,a)+(bad.length?btn('오답 '+bad.length+'개 다시 풀기','retryFirst('+a+')'):'')+btn('10문항 다시 풀기','repeatDay('+a+')')+btn('영역 선택',"go(\'home\')")+'</div>'+rs.map((r,i)=>firstDetails(r,i)).join('')+'</section>'
}
function retryFirst(a){
 const items=main().filter(r=>bank[r.i].a===a&&!r.first).map(r=>({i:r.i}))
 if(!items.length)return
 saveRun();u.runKey='retryArea'+a;launch(items,'retry');u.session.originArea=a;storage.write()
}
function firstDetails(r,j){
 const q=make(r.i,r.v||0)
 return '<details><summary>'+pad(j+1)+' · '+q.key+'　'+(r.first?'첫 시도 정답':'복습')+'</summary><p>'+q.p+'</p><p>내 선택 '+r.tries.map(t=>nums[t]).join(' → ')+'　정답 '+nums[q.correct]+' '+q.opts[q.correct][0]+'</p>'+q.why+'</details>'
}
function activeLesson(){
 if(u.page==='quiz'&&u.session)return {d:1,a:question().a,s:u.session}
 if(u.page==='dailyWords')return {d:u.wordDay,a:0,s:u.wordDays[u.wordDay]}
 if(u.page==='dailyContext')return {d:u.contextDay,a:1,s:contextSession()}
 if(u.page==='dailyLogic')return {d:u.selectedDay,a:u.activeArea??2,s:lSession()}
}
function rememberLesson(){
 const step=activeLesson()
 if(!step)return
 const {d,a,s}=step
 u.lastAreas??={}
 if(s.pos<sessionLength(s))u.lastAreas[d]=a
 else if(u.lastAreas[d]===a)delete u.lastAreas[d]
}
function backToDay(){
 const step=activeLesson()
 if(step)u.selectedDay=step.d
 go('home')
}
function lessonHeader(){
 const info=activeLesson()
 if(!info)return ''
 const {s,a,d}=info
 let size=sessionLength(s)
 if(s.pos===size)return ''
 let saved=u.page==='quiz'?s.pos:completed(s)
 return '<div class="lessonTools">'+btn('‹ Day '+d+' 영역','backToDay()')+'<small>진도 자동 저장</small>'+(saved?btn('이전 풀이 '+saved,'showPrevious()'):'')+'</div>'
}
function showPrevious(){
 const {s,a,d}=activeLesson()
 let content=''
 if(u.page==='quiz'){
 let records=s.items.slice(0,s.pos).map(it=>u.logs.findLast(r=>r.i===it.i&&r.mode===s.mode&&(r.v||0)===(it.v||0))).filter(Boolean)
 content=records.map(firstDetails).join('')
 }else if(a>=2)content=logicDetails(s)
 else content=s.answers.map((r,i)=>{
 const q=pageQuestion(d,a,r.index??i)
 return '<details><summary>'+pad(i+1)+' · '+q.prompt+'</summary><p>'+q.lines.join(' ')+'</p>정답 '+nums[q.correct]+' '+q.options[q.correct].text+'<p>'+q.options[q.correct].why+'</p></details>'
 }).join('')
 let box=$('previous')
 if(!box){box=document.createElement('dialog');box.id='previous';document.body.append(box)}
 box.innerHTML='<div class="row"><h2>이전 풀이</h2>'+btn('문제로 돌아가기',"this.closest('dialog').close()",'primary')+'</div>'+content
 box.showModal();let last=box.querySelector('details:last-child');if(last){last.open=true;last.scrollIntoView({block:'nearest'})}
}
function home(){
 const d=u.selectedDay||1,counts=dayCounts(d),n=counts.reduce((a,b)=>a+b,0)
 switchQueue(d)
 let resume=u.lastAreas?.[d]
 if(resume==null||!checkpoint(d,resume))resume=areas.findIndex((_,a)=>checkpoint(d,a))
 const point=resume>=0?checkpoint(d,resume):null
 const carry=d>1&&u.flow?.day===d
 const title=point?areas[resume]:n===100?'오늘의 학습 완료':n?'남은 학습을 이어가세요':'오늘의 영어 훈련'
 const sub=point?(point.index+1)+' / '+point.size+'문항 · '+(point.answered?'해설 확인 중':point.stage?'힌트 사용 중':'풀이 중'):'10개 영역 · 각 10문항'
 const play=d===1?(done()?'repeatDay()':'start()'):'startWhole('+d+')'
 const primary=point?'openCard('+d+','+resume+')':play
 let controls=btn((point?'이어서 풀기':n===100?'100문항 다시 풀기':n?'남은 문항 풀기':'100문항 시작')+' →',primary,'primary lime')
 if(point&&carry&&u.flow.list[0]!==resume)controls+=btn('연속 학습 복귀',play)
 if(n)controls+=btn('학습 결과',"go('review')")
 const cards=areas.map((title,a)=>{
 const c=counts[a],p=checkpoint(d,a),isHere=resume===a
 return btn('<div class="row">'+icon(a)+'<small>'+pad(a+1)+'</small></div><h3>'+title+'</h3>'+bar(10*c)+'<div class="row"><small>'+c+' / 10문항</small><strong>'+(p?'이어 풀기':c===10?'결과·복습':'풀기')+' →</strong></div>','openCard('+d+','+a+')','tile'+(isHere?' here':'')+(c===10?' finished':''))
 })
 return dayPicker()+'<section class="studyHero"><div><strong>DAY '+pad(d)+'　·　'+n+' / 100문항</strong><h1>'+title+'</h1><div>'+sub+'</div><div class="actions">'+controls+'</div></div></section><div class="row intro"><h2>영역별 학습</h2><small>완료한 영역은 결과에서 다시 풀 수 있어요</small></div>'+grid(cards,'tiles')+
 (d===1&&due().length?btn('오늘 복습할 항목 '+due().length+'개 →',"go('review')",'primary'):'')+
 '<details class="supplement"><summary>추가 연습 및 혼동 어휘 배치표</summary><div class="actions">'+(d===1?btn('Day 1 어휘 표현 연습','openExtra(1,0)')+btn('Day 1 다의어 연습','openExtra(1,1)'):'')+btn('혼동 어휘 배치표','showPlan()','planLink')+'</div></details><footer>이 브라우저에 자동 저장됩니다.</footer>'
}
function retryWords(){
 const d=u.wordDay,s=u.wordDays[d]
 const order=s.answers.map((r,i)=>r.first?-1:r.index??i).filter(i=>i>=0)
 if(order.length)openWords(d,true,order)
}
function stepLabel(a,last){
 if(!last)return '다음 문항 →'
 const flow=u.flow
 if(flow?.day!==u.selectedDay||flow.list[0]!==a)return '결과 보기 →'
 const x=flow.list.slice(1).find(i=>flow.repeat||sectionCount(flow.day,i)<10)
 return x===undefined?'오늘의 결과 보기 →':'다음 · '+areas[x]+' →'
}
function syncBack(page){
 try{
 const root=page==='home'
 if(!root&&window.history.state?.lessonRoot)window.history.pushState({lessonView:true},'')
 else if(root&&!window.history.state)window.history.replaceState({lessonRoot:true},'')
 }catch{}
}
addEventListener('DOMContentLoaded',()=>{
if(u.page==='home')syncBack('home')
else if(!window.history.state){syncBack('home');syncBack(u.page)}
})
addEventListener('popstate',()=>{
 if(u.page!=='home')backToDay()
})



