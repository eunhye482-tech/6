function readSession(d,a){return u.readings?.[d+'-'+a]}
function runOf(d,a){
 return [u.wordDays?.[d],u.contextDays?.[d],u.logicDays?.[d]][a]||readSession(d,a)
}
function regularRun(d,a){
 const s=runOf(d,a)
 if(!s||!['retry','transfer','errors'].includes(s.kind))return s
 const history=a===0?u.wordHistory:a===1?u.contextHistory:a===2?u.logicHistory:u.readHistory
 return [...(history||[])].reverse().find(x=>(a<2?x.d===d:x.day===d&&(x.area??2)===a)&&!['retry','transfer','errors'].includes(x.kind))
}
function completed(s){return s?.answers?.length??s?.records?.length??0}
function sectionCount(d,a){return completed(regularRun(d,a))}
function enterSection(d,a,flow=false,again=false){
 switchQueue(d)
 const s=runOf(d,a)
 const reset=again||!!s&&s.pos===(s.items?.length??s.order?.length??10)
 if(a===0)return openWords(d,reset)
 if(a===1)return openContext(d,reset?'all':'resume')
 return openLogic(d,reset?'repeat':'resume',undefined,a)
}
function startWhole(d){
 switchQueue(d);let flow=u.flow
 if(!flow||flow.day!==d){
 const list=areas.map((_,i)=>i).filter(a=>sectionCount(d,a)<10)
 flow=u.flow={day:d,list:list.length?list:areas.map((_,i)=>i),repeat:!list.length}
 }
 const a=flow.list[0],s=runOf(d,a)
 enterSection(d,a,true,flow.repeat&&!flow.entered||['retry','transfer','errors'].includes(s?.kind))
 flow.entered=true;storage.write()
}
function advanceWhole(a){
 const flow=u.flow
 if(!flow||flow.day!==u.selectedDay||flow.list[0]!==a)return false
 flow.list.shift();flow.entered=false
 if(!flow.repeat)flow.list=flow.list.filter(x=>sectionCount(flow.day,x)<10)
 if(flow.list.length)startWhole(flow.day)
 else{u.flow=null;go('review')}
 return true
}
function sectionRecords(d,a){
 const s=regularRun(d,a)
 return (s?.answers||s?.records||[]).map((r,i)=>({...r,i:r.index??r.i??i,a,ok:r.ok??true,codes:r.codes??(r.first?[]:[a])}))
}
function studyReport(d){
 const sets=areas.map((_,a)=>sectionRecords(d,a)),rs=sets.flat(),wrong=rs.filter(miss)
 const seconds=areas.reduce((n,_,a)=>n+(regularRun(d,a)?.seconds||0),0)
 return '<div class="row intro"><h1>Day '+d+' · 학습 결과</h1>'+btn('학습일 선택',"go('home')")+'</div>'+grid([stat('완료 문항',rs.length+' / 100'),stat('첫 시도 정답률',rate(rs)),stat('힌트 후 정답률',rate(wrong,r=>r.ok)),stat('풀이 시간',duration(seconds))],'stats')+
 '<section class="panel"><h2>영역별 첫 시도</h2>'+sets.map((list,a)=>'<div class="break"><span>'+areas[a]+'</span>'+bar(parseInt(rate(list))||0)+'<b>'+rate(list)+'</b>'+btn(list.length===10?'결과':'풀기','openCard('+d+','+a+')')+'</div>').join('')+'</section>'+
 '<section class="panel"><h2>오답 원인</h2>'+(counts(rs).map(([t,n])=>'<p>'+t+' · '+n+'문항　'+rules[traps.indexOf(t)]+'</p>').join('')||'기록된 오답이 없습니다.')+'</section>'+
 (rs.length===100?'<section class="panel"><h2>Day '+d+' 복습 자료</h2><div class="actions">'+['통합 PDF','단어장','개념 정리','오답노트','복습 시험지'].map((t,i)=>btn(t,'downloadPDF('+i+','+d+')',i?'':'primary')).join('')+'</div></section>':'')+
 '<section class="panel"><h2>학습 및 반복 기록</h2>'+areas.map((title,a)=>{
 const s=runOf(d,a)
 if(!s)return ''
 const list=a===0?u.wordHistory:a===1?u.contextHistory:a===2?u.logicHistory:u.readHistory
 let history=(list||[]).filter(x=>a<2?x.d===d:x.day===d&&(x.area??2)===a)
 return '<details><summary>'+title+' · '+(history.length+1)+'회차</summary>'+[...history,s].map(x=>{let results=x.records||x.answers
 return '<details><summary>'+x.date+'　'+(logicLabels[x.kind]||'학습')+'　'+results.length+'문항 · '+rate(results)+'</summary>'+(a>=2?logicDetails(x):results.map((r,i)=>{let q=pageQuestion(d,a,r.index??i);return '<p>'+q.prompt+'　'+q.options[q.correct].text+' · '+(r.first?'첫 시도 정답':r.ok===false?'해설 확인':'힌트 후 정답')+'</p>'}).join(''))+'</details>'}).join('')+btn('결과 확인','showRun('+d+','+a+')')+'</details>'
 }).join('')+'</section>'
}
function showRun(d,a){
 switchQueue(d)
 if(a===0)return openWords(d)
 if(a===1)return openContext(d)
 openLogic(d,'resume',undefined,a)
}
function readingReport(){
 const days=Array.from({length:49},(_,i)=>i+2).filter(d=>areas.some((_,a)=>runOf(d,a)))
 if(!days.length)return ''
 return '<section class="panel"><h2>Day 2~50 · 종합 진도</h2>'+days.map(d=>{
 let rs=areas.flatMap((_,a)=>sectionRecords(d,a))
 return '<p>'+btn('Day '+d,"selectDay("+d+");go('review')")+'　'+rs.length+' / 100　첫 시도 '+rate(rs)+'　힌트 후 '+rate(rs.filter(miss),r=>r.ok)+'</p>'
 }).join('')+'</section>'
}
function areaQuestion(a,d,i){return a===2?logicItem(d,i):readingItem(d,a,i)}
function pageQuestion(d,a,i){
 if(a>=2)return areaQuestion(a,d,i)
 if(a===0){
 const q=wordItem(d,i)
 return {prompt:q.reverse?q.target.meaning:q.target.phrase,lines:[],correct:q.correct,options:q.options.map(x=>({text:q.reverse?x.phrase:x.meaning,why:x.phrase+' · '+x.meaning}))}
 }
 const q=contextItem(d,i)
 return {prompt:q.target.word+'의 문맥상 의미',lines:[q.target.text],correct:q.correct,options:q.options.map(x=>({text:x.meaning,why:x.clue+' · '+x.ko}))}
}
function dailyPages(d,part,page,block){
 const rows=areas.map((_,a)=>sectionRecords(d,a)),all=rows.flat(),wrong=all.filter(miss)
 if(!part){
 page('01   '+dayName(d)+'   학습 결과')
 block('본 학습 100문항',['첫 시도 '+rate(all)+'     힌트 후 '+rate(wrong,r=>r.ok)+'     최종 '+rate(all,r=>r.ok)])
 block('영역별 첫 시도 / 최종',areas.map((t,i)=>pad(i+1)+'   '+t+'     '+rate(rows[i])+' / '+rate(rows[i],r=>r.ok)))
 block('오답 원인',counts(all).map(([t,n])=>t+'  '+n+'   '+rules[traps.indexOf(t)]).concat(wrong.length?[]:['첫 시도 전 문항 정답']))
 }
 if(!part||part===1){
 page('02   오늘의 어휘와 문맥')
 planDays[d-1].forEach(({target:t,compare:x},i)=>block((rows[0][i].first?'':'★ ')+t.phrase,[t.meaning,'비교   '+x.phrase+' · '+x.meaning]))
 rows[1].forEach(r=>{let t=contextItem(d,r.i).target;block((r.first?'':'★ ')+t.word+' · '+t.meaning,[t.text,t.clue+' · '+t.ko])})
 }
 if(!part||part===2){
 page('03   핵심 개념')
 rows[2].forEach(r=>{const q=logicItem(d,r.i);block(logicSkills[q.k],[q.cue,q.plain,q.options[q.correct].why])})
 rows[3].forEach(r=>{const q=readingItem(d,3,r.i);block(q.concept,[q.gloss,q.tip,q.plain,lenses[q.k][10]])})
 }
 if(!part||part===3){
 page('04   개인 맞춤 오답노트')
 if(!wrong.length)block('첫 시도 전 문항 정답',['기록된 오답이 없습니다.'])
 wrong.forEach(r=>{const q=pageQuestion(d,r.a,r.i)
 block(pad(r.a+1)+'   '+areas[r.a]+'   '+(r.i+1)+'번',[q.prompt,...q.lines,'내 선택   '+r.wrong.map(x=>nums[x]).join(', ')+'     정답   '+nums[q.correct]+'     원인   '+r.codes.map(c=>traps[c]).join(' · '),...q.options.map((x,i)=>nums[i]+' '+x.text+'   /   '+x.why),'다시 풀기   ______     근거 ____________________________________'],25,13)})
 }
 if(!part||part===4){
 page('05   복습 시험지')
 const sample=rows.map(rs=>rs.find(miss)||rs[0])
 let questions=sample.map(r=>{
 if(r.a===0){
 let {target,compare}=wordItem(d,r.i),p=pageQuestion(d,0,r.i)
 p.prompt='비교 표현 · '+(d%10>=1&&d%10<=5?compare.phrase:compare.meaning)
 p.correct=p.options.findIndex(x=>x.why===compare.phrase+' · '+compare.meaning)
 return p
 }
 if(r.a===1)return pageQuestion(d>40?d-10:d+10,1,r.i)
 const next=2+(d-2+17)%49,k=areaQuestion(r.a,d,r.i).k
 return pageQuestion(next,r.a,Array.from({length:10},(_,i)=>i).find(i=>areaQuestion(r.a,next,i).k===k))
 })
 questions.forEach((q,i)=>block((i+1)+'.   '+areas[i],[q.prompt,...q.lines,...q.options.map((x,j)=>nums[j]+' '+x.text),'답 _______    근거 _________________________________________'],14,14))
 page('05   정답과 해설')
 questions.forEach((q,i)=>block((i+1)+'.   '+nums[q.correct],[q.options[q.correct].text,q.options[q.correct].why],0,14))
 }
}
