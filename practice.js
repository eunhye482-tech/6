// Only the open document owns answer records. No saved position.
const attempts=new WeakMap()
let run=null
function sheet(d=u.selectedDay||1){
 if(!attempts.has(u))attempts.set(u,new Map())
 const days=attempts.get(u)
 if(!days.has(d))days.set(d,new Map())
 return days.get(d)
}
function wrongIds(d){return [...sheet(d)].filter(([,r])=>r.missed).map(([id])=>id).sort((a,b)=>a-b)}
function exercise(d,id){
 const a=Math.floor(id/10),i=id%10
 if(d===1){
 const q=bank[id],w=words[id]
 const options=q.opts.map(([text,code,why],j)=>{
 if(w&&a===0){
 const meaning=j===q.correct?w[3]:w.slice(5,9).find(t=>t.startsWith(text+' '))?.slice(text.length+1)
 why=text+' · '+meaning+' — '+why
 }
 return {text,why,code}
 })
 return {prompt:q.prompt,lines:[q.p],options,correct:q.correct,keyWord:w?.[0],note:q.why,parts:firstParts(q)}
 }
 if(a===0){
 const {target,reverse,options,correct}=wordItem(d,i)
 return {prompt:reverse?'다음 뜻에 맞는 영어 표현은?':'다음 표현의 뜻은?',lines:[reverse?target.meaning:target.phrase],parts:[[reverse?target.meaning:target.phrase,reverse?'':target.meaning]],keyWord:target.phrase,correct,note:target.phrase+' · '+target.meaning,options:options.map((x,j)=>({text:reverse?x.phrase:x.meaning,why:x.phrase+' · '+x.meaning+(j===correct?'':' — 문제의 표현은 ‘'+target.phrase+'’로 ‘'+target.meaning+'’을 뜻합니다.')}))}
 }
 if(a===1){
 const {target:t,options,correct}=contextItem(d,i)
 return {prompt:'문맥에서 '+t.word+'의 의미는?',lines:[t.text],parts:contextParts(t),keyWord:t.word,correct,note:t.clue+' · '+t.ko,options:options.map((x,j)=>({text:x.meaning,why:t.word+' · '+x.meaning+' — '+(j===correct?'본문 단서':'이 뜻이 쓰이는 다른 상황')+' “'+x.clue+'” '+x.ko+(j===correct?'':' 여기서는 “'+t.clue+'”가 핵심입니다.')}))}
 }
 const q=areaQuestion(a,d,i)
 return {...q,note:q.options[q.correct].why,parts:a===2?q.lines.map(t=>[t,'']):readingParts(d,a,q)}
}
function todayHome(){
 const d=u.selectedDay||1,m=sheet(d),n=m.size,wrong=wrongIds(d)
 const controls=btn('100문항 처음부터 →','begin()','primary lime')+btn('영어 음성','voiceDialog()')+btn('오답 '+wrong.length+'개 · PDF',"go('review')")
 const cards=areas.map((title,a)=>{
 const count=[...m.keys()].filter(i=>Math.floor(i/10)===a).length
 return btn('<div class="row">'+icon(a)+'<small>'+pad(a+1)+'</small></div><h3>'+title+'</h3>'+bar(count*10)+'<div class="row"><small>'+count+' / 10문항</small><strong>1번부터 →</strong></div>','begin('+a+')','tile')
 })
 return dayPicker()+'<section class="studyHero"><div><strong>DAY '+pad(d)+'　·　'+n+' / 100문항</strong><h1>'+(n===100?'오늘의 학습 완료':'오늘의 영어 훈련')+'</h1><div>10개 영역 · 각 10문항</div><div class="actions">'+controls+'</div></div></section><div class="row intro"><h2>영역별 학습</h2>'+btn('혼동 어휘 배치표','showPlan('+d+')')+'</div><p>다시 들어오면 1번부터 시작해요. 새로고침하거나 창을 닫으면 오답도 사라지니 먼저 PDF를 저장하세요.</p>'+grid(cards,'tiles')
}
function begin(area=null,ids=null){
 const d=u.selectedDay||1,list=ids||Array.from({length:area===null?100:10},(_,i)=>i+(area||0)*10)
 if(!list.length)return
 run={d,area,list,index:0,answers:[],review:!!ids}
 go('practice')
}
function pick(j){
 const {d,list,index,answers,review}=run,id=list[index],q=exercise(d,id)
 if(answers[index]!=null)return
 answers[index]=j
 if(!review){
 const m=sheet(d),old=m.get(id)
 if(!old||(!old.missed&&j!==q.correct))m.set(id,{choice:j,missed:j!==q.correct})
 }
 const open=[...document.querySelectorAll('.sentence[aria-expanded=true]')].map(b=>b.dataset.i)
 render()
 open.forEach(i=>document.querySelector('.sentence[data-i="'+i+'"]')?.click())
 document.querySelector('#verdict').scrollIntoView({block:'start'})
}
function movePractice(n){stopReading();run.index+=n;render()}
function practiceView(){
 const {d,list,index,answers,area,review}=run,id=list[index],j=answers[index],answered=j!=null
 if(id==null)return resultView()
 const q=exercise(d,id),a=Math.floor(id/10),last=index===list.length-1
 const nextText=last?'결과 보기 →':Math.floor(list[index+1]/10)!==a?'다음 · '+areas[Math.floor(list[index+1]/10)]+' →':'다음 문제 →'
 const passage=q.parts.map(([t,k],i)=>{
 const text=html(t).replace(/\[(.*?)\]/g,'<u>$1</u>')
 return k?'<button class="sentence" data-i="'+i+'" aria-expanded="false" onclick="toggleKo(this)">'+text+'</button><span class="korean" hidden>'+directView(t,k)+'</span>':text
 }).join(' ')
 return '<div class="row intro lessonTools">'+btn('← Day '+d+' 목록',"go(\'home\')")+'<b>'+(review?'오답 복습':'Day '+d)+'　'+(index+1)+' / '+list.length+'</b></div>'+bar((index+Number(answered))*100/list.length)+
 '<section class="panel quiz instant"><div class="row"><strong>'+areas[a]+' · '+(id%10+1)+'번</strong><div>'+btn('음성 설정','voiceDialog()')+(q.keyWord?btn('▷ 단어','listenPart(true)'):'')+(q.parts.some(x=>x[1])?btn('▷ 지문','listenPart(false)'):'')+'</div></div><h2>'+html(q.prompt)+'</h2>'+
 (q.parts.some(x=>x[1])?'<small>영어 문장을 누르면 바로 아래에 해석이 열려요.</small>':'')+'<div class="passage">'+passage+'</div>'+
 (answered?'<aside id="verdict" role="status"><h3>'+(j===q.correct?'정답입니다':'내 답 '+nums[j]+' · 오답')+'　정답 '+nums[q.correct]+' '+html(q.options[q.correct].text)+'</h3>'+html(q.note)+'</aside>':'')+
 q.options.map((x,i)=>'<button class="choice '+(!answered?'':i===q.correct?'good':i===j?'bad':'')+'" '+(answered?'disabled':'onclick="pick('+i+')"')+'><b>'+nums[i]+'</b><span>'+html(x.text)+(answered?'<small>'+(i===q.correct?'정답':i===j?'내가 고른 오답':'오답')+' · '+html(x.why)+'</small>':'')+'</span></button>').join('')+
 '<div class="actions stepBar">'+(index?btn('← 이전','movePractice(-1)'):'')+(answered?btn(nextText,'movePractice(1)','primary next'):'')+'</div></section>'
}
function toggleKo(el){const t=el.nextElementSibling;t.hidden=!t.hidden;el.setAttribute('aria-expanded',String(!t.hidden))}
function listenPart(word){
 const q=exercise(run.d,run.list[run.index])
 speak(word?q.keyWord:q.lines.join(' ').replace('___',run.answers[run.index]==null?'blank':q.keyWord||'blank').replace(/[가-힣◆→]/g,''))
}
function resultView(){
 const {d,area,answers,list,review}=run
 const score=answers.filter((v,i)=>exercise(d,list[i]).correct===v).length
 return '<section class="panel"><h2>'+(review?'오답 복습':areas[area]||'100문항')+' 완료 · '+score+' / '+list.length+' 정답</h2><div class="actions">'+
 (area!=null&&area<9?btn('다음 · '+areas[area+1]+' →','begin('+(area+1)+')','primary'):'')+btn('Day '+d+' 목록',"go('home')")+'</div></section>'+reviewOnly()
}
function reviewOnly(){
 const d=u.selectedDay||1,ids=wrongIds(d),n=sheet(d).size
 return '<section class="panel"><div class="row"><h2>Day '+d+' · '+n+' / 100문항</h2>'+btn('영역 선택',"go('home')")+'</div><p>이 창에서 푼 문항과 오답을 정리합니다. 창을 닫거나 새로고침하기 전에 저장하세요.</p>'+
 (n?'<div class="actions">'+['학습 PDF 저장','단어장','핵심 개념','오답노트','오답 시험지'].map((t,i)=>(i>=3&&!ids.length||i===1&&![...sheet(d).keys()].some(id=>id<20)||i===2&&![...sheet(d).keys()].some(id=>id>=20))?'':btn(t,'downloadPDF('+i+','+d+')',i?'':'primary')).join('')+'</div><small>자료를 선택하고 준비가 끝나면 PDF 다운로드 또는 공유를 눌러 주세요.</small>':'')+
 '</section><section class="panel"><h2>틀린 문제 '+ids.length+'개</h2>'+(ids.length?btn('오답만 다시 풀기 →','begin(null,wrongIds('+d+'))','primary'):'아직 틀린 문제가 없어요.')+
 ids.map(id=>'<div class="row reviewItem"><span>'+areas[Math.floor(id/10)]+' · '+(id%10+1)+'번</span>'+btn('다시 풀기','begin(null,['+id+'])')+'</div>').join('')+'</section>'
}


