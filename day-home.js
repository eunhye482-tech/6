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
function openExtra(d,a){switchQueue(d);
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
 return '<section class="panel quiz"><strong>Day 1 · 다시 풀기 완료</strong><h2>'+(a===null?'전체 영역':areas[a])+' · '+rs.length+'문항</h2><p>첫 시도 '+rate(rs)+'　최종 '+rate(rs,r=>r.ok)+'</p><p>처음 푼 결과는 그대로 보관됩니다.</p><div class="actions">'+(a===null?'':nextAction(1,a))+btn('Day 1 영역 선택',"go('home')",'primary')+btn('한 번 더 풀기','repeatDay('+a+')')+'</div></section>'
}


