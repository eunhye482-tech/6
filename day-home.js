function selectDay(d){u.selectedDay=d;go('home')}
function dayPicker(){
 const d=u.selectedDay||1,group=Math.floor((d-1)/10)
 const buttons=Array.from({length:50},(_,i)=>'<button class="dayButton '+(i+1===d?'chosen':'')+'" aria-pressed="'+(i+1===d)+'" onclick="selectDay('+(i+1)+')">Day '+(i+1)+'</button>')
 return '<section class="dayBox"><div class="row"><b>학습일 선택</b><button class="allDays" onclick="expandDays(this)">50일 전체 보기 ▾</button></div><div class="dayButtons">'+buttons.map((x,i)=>Math.floor(i/10)===group?x:x.replace('<button ','<button hidden ')).join('')+'</div></section>'
}
function expandDays(el){
 const buttons=document.querySelectorAll('.dayButton'),expand=[...buttons].some(x=>x.hidden)
 buttons.forEach((x,i)=>x.hidden=!expand&&Math.floor(i/10)!==Math.floor(((u.selectedDay||1)-1)/10))
 el.textContent=expand?'접기 ▴':'50일 전체 보기 ▾'
}
function home(){
 const d=u.selectedDay||1,first=d===1,rs=main(),available=10
 const counts=areas.map((_,a)=>first?rs.filter(r=>bank[r.i].a===a).length:sectionCount(d,a))
 const n=counts.reduce((a,b)=>a+b,0)
 let actions=first?btn(u.session?'이어서 풀기 →':done()?'100문항 다시 풀기 →':n?'남은 문항 풀기 →':'100문항 시작 →',u.session?"go('quiz')":done()?'repeatDay()':'start()','primary lime'):btn(u.flow?.day===d?'이어서 풀기 →':n===100?'100문항 다시 풀기 →':n?'남은 문항 풀기 →':'100문항 시작 →','startWhole('+d+')','primary lime')
 if(n)actions+=btn('학습 결과',"go('review')")
 if(first&&n&&!(u.session?.mode==='repeat'&&u.session.scope==='all')&&(!done()||u.session))actions+=btn(u.savedRuns?.repeatall?'100문항 반복 이어 풀기':'100문항 다시 풀기','repeatDay()')
 const cards=areas.map((name,a)=>{
 const count=counts[a],ready=a<available
 const active=first&&u.session?.scope===a&&['main','repeat'].includes(u.session.mode)
 const action=first?'openArea('+a+')':'enterSection('+d+','+a+')'
 let badge=active?'이어서 풀기':count===10?'다시 풀기':count?'이어서 풀기':'풀기'
 let body='<div class="row">'+icon(a)+'<small>'+pad(a+1)+'</small></div><h3>'+name+'</h3>'+(ready?bar(count*10)+'<div class="row"><small>'+count+' / 10문항</small><strong>'+badge+' →</strong></div>':'<small>문항 준비 전</small>')
 return ready?btn(body,action,'tile'):'<div class="tile unavailable">'+body+'</div>'
 })
 return dayPicker()+'<div class="row intro dayHeading"><div><h1>Day '+d+' 학습</h1><small>'+available+'개 영역 · 각 10문항　|　'+n+' / '+available*10+'문항 완료</small></div><div class="actions">'+actions+'</div></div>'+
 
 grid(cards,'tiles')+(first?'<section class="summary"><div><b>Day 1 진도　'+n+'%</b>'+bar(n)+'</div>'+stat('학습 시간',duration(total()))+stat('첫 시도 정답률',rate(rs))+stat('모의고사 목표',u.scores.at(-1).score+' → 92점')+'</section>':'')+
 (due().length?btn('오늘 복습할 항목 '+due().length+'개 →',"go('review')",'primary'):'')+
 '<details class="supplement"><summary>추가 연습 및 혼동 어휘 배치표</summary><div class="actions">'+(first?btn('Day 1 어휘 표현 연습','openExtra(1,0)')+btn('Day 1 다의어 연습','openExtra(1,1)'):'')+btn('혼동 어휘 배치표','showPlan()','planLink')+'</div></details><footer>진도는 이 브라우저에 자동 저장됩니다.</footer>'
}
function openExtra(d,a){u.flow=null;
 if(a===2){const s=u.logicDays?.[d];return openLogic(d,s&&s.pos===s.items.length?"repeat":"resume")}
 if(a===0)return openWords(d,u.wordDays?.[d]?.pos===10)
 const s=u.contextDays?.[d]
 openContext(d,s&&s.pos===s.order.length?'all':'resume')
}
function saveRun(){
 if(!u.session)return
 if(u.session.mode==='main'&&!u.session.result){
 u.drafts??={};u.drafts[current().i]={...u.session,items:[current()],pos:0};u.session=null;return
 }
 u.savedRuns??={}
 u.savedRuns[u.runKey||'full']={session:u.session,paused:u.paused||[]}
 u.session=null;u.paused=[]
}
function useRun(key){
 if(u.runKey===key&&u.session){go('quiz');return true}
 saveRun();u.runKey=key
 let run=u.savedRuns?.[key]
 if(!run)return false
 delete u.savedRuns[key]
 u.session=run.session;u.paused=run.paused
 if(u.session.mode==='main'&&!u.session.result&&main().some(r=>r.i===current().i)){next();return true}
 go('quiz');return true
}
function repeatDay(a){
 if(useRun('repeat'+(a??'all')))return
 launch(bank.filter(q=>a==null||q.a===a).map(q=>({i:q.i})),'repeat')
 u.session.scope=a??'all';u.session.round=crypto.randomUUID();storage.write()
}
function openArea(a){
 if(u.session?.mode==='repeat'&&u.session.scope===a)return go('quiz')
 if(u.savedRuns?.['repeat'+a])return repeatDay(a)
 if(main().filter(r=>bank[r.i].a===a).length===10)return repeatDay(a)
 if(u.session?.mode==='main'&&u.session.scope===a)return go('quiz')
 if(u.session?.mode==='main'&&!u.session.result&&Math.floor(current().i/10)===a){
 u.session.items=[current(),...bank.filter(q=>q.a===a&&q.i!==current().i&&!main().some(r=>r.i===q.i)).map(q=>({i:q.i}))]
 u.session.pos=0;u.session.scope=a;u.runKey='area'+a;return go('quiz')
 }
 if(useRun('area'+a))return
 start(a);u.session.scope=a;storage.write()
}
function roundResult(){
 const rs=u.logs.filter(r=>r.round===u.lastRound),a=rs.length===100?null:bank[rs[0].i].a
 return '<section class="panel quiz"><strong>Day 1 · 다시 풀기 완료</strong><h2>'+(a===null?'전체 영역':areas[a])+' · '+rs.length+'문항</h2><p>첫 시도 '+rate(rs)+'　최종 '+rate(rs,r=>r.ok)+'</p><p>처음 푼 결과는 그대로 보관됩니다.</p><div class="actions">'+btn('Day 1 영역 선택',"go('home')",'primary')+btn('한 번 더 풀기','repeatDay('+a+')')+'</div></section>'
}


