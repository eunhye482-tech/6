function openContext(d,kind='resume'){u.selectedDay=d;
 u.contextMode=true;u.contextDay=d;u.contextDays??={};u.contextHistory??=[]
 let old=u.contextDays[d]
 if(!old||kind!=='resume'){
 let order=Array.from({length:10},(_,i)=>i)
 if(old){
 if(kind==='errors')order=old.answers.filter(miss).map(r=>r.index)
 if(!order.length)return
 u.contextHistory.push({d,...old})
 }
 u.contextDays[d]={date:date(),order,answers:[],seconds:0,pos:0,wrong:[],stage:0,kind}
 }
 go('dailyContext')
}
const contextSession=()=>u.contextDays[u.contextDay]
function currentContext(){
 const s=contextSession()
 return contextItem(u.contextDay,s.order[s.pos])
}
function dailyContext(){
 const d=u.contextDay,s=contextSession(),i=s.pos,rs=s.answers,total=s.order.length
 let head='<div class="row intro"><h2>Day '+d+' · 문맥 속 의미 추론</h2>'+btn('일차 선택',"go('home')")+'</div>'+bar(rs.length*100/total)
 if(i===total)return head+contextResult(d,s)
 const q=currentContext(),t=q.target,r=rs[i]
 let hint=''
 if(!r&&s.stage){
 const list=['','밑줄을 가려 보세요. 앞뒤에서 무엇이 일어났고, 무엇이 그 결과였나요?','이 구절을 밑줄과 연결해 보세요. <b lang="en">'+t.clue+'</b>',t.ko,'이 문장에 실제로 나온 판단 근거를 고르세요.']
 hint='<aside role="status"><strong>'+s.stage+'단계 · '+['','사고 방향','문맥 단서','우리말로 확인','근거 찾기'][s.stage]+'</strong><p>'+list[s.stage]+'</p>'
 if(s.stage===4)hint+=q.clues.map((x,j)=>'<button '+(s.found?'disabled':'')+' class="'+(s.found&&x===t?'good':'')+'" onclick="chooseEvidence('+j+')">'+x.clue+'</button>').join('')+'<p>'+(s.found?'근거를 찾았습니다. 이제 뜻을 다시 골라 보세요.':s.look?'그 표현은 다른 상황의 단서입니다. 다른 구절을 선택해 보세요.':'')+'</p>'
 hint+='</aside>'
 }
 return head+'<section class="panel quiz"><div class="row"><strong>'+(s.kind==='errors'?'오답 복습':'문맥 판단')+'　'+(i+1)+' / '+total+'</strong>'+btn('▷ 지문 듣기','speak(currentContext().target.text)')+'</div><h2>밑줄 친 말의 문맥상 의미로 가장 적절한 것은?</h2><div class="passage" lang="en">'+(t.prompt)+'</div>'+hint+
 q.options.map((x,j)=>'<button class="choice '+(r&&j===q.correct?'good':s.wrong.includes(j)?'bad':'')+'" '+(r||s.wrong.includes(j)||s.stage===4&&!s.found?'disabled':'')+' onclick="pickContext('+j+')"><b>'+nums[j]+'</b> '+x.meaning+(r?'<small>'+(j===q.correct?'정답 근거 · '+t.clue+' — '+t.ko:'이 뜻에 맞는 다른 상황 · '+x.clue+'<br>'+x.ko)+'</small>':'')+'</button>').join('')+
 (r?'<aside><strong>'+(r.first?'첫 시도 정답':r.ok?'힌트 후 정답':'5단계 · 해설 확인')+'　'+nums[q.correct]+' '+t.meaning+'</strong><p>'+t.ko+'</p>'+(r.wrong.length?'<p>처음 고른 ‘'+q.options[r.wrong[0]].meaning+'’의 단서는 ‘'+q.options[r.wrong[0]].clue+'’입니다. 여기서는 ‘'+t.clue+'’가 판단의 근거입니다.</p>':'')+'</aside>'+btn(i+1===total?'결과 보기 →':'다음 문항 →','nextContext()','primary next'):s.stage?btn(s.stage===4?'정답과 해설 확인':'다음 힌트 보기','contextHint()'):'<small>첫 시도 결과가 저장됩니다. 틀리면 힌트를 보고 다시 판단할 수 있습니다.</small>')+'</section>'
}
function chooseEvidence(j){
 let s=contextSession(),q=currentContext()
 s.look=true;s.found=q.clues[j]===q.target;render()
}
function contextHint(){
 const s=contextSession()
 if(s.answers[s.pos])return
 if(s.stage===4)return finishContext(false)
 s.stage++;render()
}
function pickContext(j){
 const s=contextSession()
 if(s.answers[s.pos]||s.wrong.includes(j)||s.stage===4&&!s.found)return
 if(j===currentContext().correct)return finishContext(true)
 s.wrong.push(j);contextHint()
}
function finishContext(ok){
 const s=contextSession()
 s.answers.push({index:s.order[s.pos],first:!s.wrong.length,ok,wrong:[...s.wrong],stage:s.stage,evidence:!!s.found,day:date()})
 render();document.querySelector('.next').scrollIntoView({block:'nearest'})
}
function nextContext(){
 let s=contextSession()
 if(!s.answers[s.pos])return
 Object.assign(s,{pos:s.pos+1,wrong:[],stage:0,found:false,look:false});if(s.pos===s.order.length&&advanceWhole(1))return
 go('dailyContext')
}
function contextFull(d){
 let current=u.contextDays?.[d]
 return current?.kind==='errors'?[...(u.contextHistory||[])].reverse().find(x=>x.d===d&&x.kind!=='errors'):current
}
function contextResult(d,s){
 const rs=s.answers,wrong=rs.filter(miss),base=contextFull(d)
 return '<section class="panel quiz"><strong>Day '+d+' · '+(s.kind==='errors'?'오답 복습 ':'')+rs.length+'문항 완료</strong>'+(s.kind==='errors'&&base?'<p>본 학습 '+base.answers.length+'문항 · 첫 시도 '+rate(base.answers)+' · 최종 '+rate(base.answers,x=>x.ok)+'</p>':'')+'<h2>첫 시도 '+rs.filter(r=>r.first).length+' / '+rs.length+'　·　'+rate(rs)+'</h2><p>힌트 후 정답률 '+rate(wrong,r=>r.ok)+'　·　최종 정답률 '+rate(rs,r=>r.ok)+'　·　'+duration(s.seconds)+'</p><div class="actions">'+(wrong.length?btn('오답 '+wrong.length+'개 다시 풀기',"openContext("+d+",'errors')",'primary'):'')+btn('전체 다시 풀기',"openContext("+d+",'all')")+(d<50?btn('Day '+(d+1)+' →','openContext('+(d+1)+')'):'')+'</div><h2>판단 근거 다시 보기</h2>'+rs.map(r=>{
 let q=contextItem(d,r.index),t=q.target
 return '<details '+(r.first?'':'open')+'><summary>'+t.word+' · '+t.meaning+'  '+(r.first?'✓':r.ok?'힌트 후 정답':'해설 확인')+'</summary><p>'+t.prompt+'</p><strong>'+t.clue+'</strong> · '+t.ko+(r.wrong.length?'<p>내가 고른 뜻 · '+r.wrong.map(j=>q.options[j].meaning).join(' → ')+'</p>':'')+'</details>'
 }).join('')+'</section>'
}
function contextReport(){
 const entries=[...(u.contextHistory||[]),...Object.entries(u.contextDays||{}).map(([d,s])=>({d:+d,...s}))]
 if(!entries.length)return ''
 return '<section class="panel"><h2>문맥 속 의미 추론 · 50일 기록</h2>'+entries.map(s=>{
 let rs=s.answers,bad=rs.filter(miss)
 return '<details><summary>'+s.date+'　Day '+s.d+(s.kind==='errors'?' 오답 복습':'')+'　'+rs.length+'/'+s.order.length+'　첫 시도 '+rate(rs)+'</summary><p>힌트 후 '+rate(bad,r=>r.ok)+'　최종 '+rate(rs,r=>r.ok)+'　'+duration(s.seconds)+'</p>'+bad.map(r=>{let q=contextItem(s.d,r.index);return '<p>'+q.target.word+' · '+q.options[r.wrong[0]].meaning+' → '+q.target.meaning+'<br>근거 · '+q.target.clue+'</p>'}).join('')+btn('현재 진도 열기','openContext('+s.d+')')+'</details>'
 }).join('')+'</section>'
}
setInterval(()=>{
 if(document.hidden||u.page!=='dailyContext'||Date.now()-awake>90000)return
 const s=contextSession();if(s.pos<s.order.length){s.seconds++;storage.write()}
},1000)



