function logicBase(d){
 const s=u.logicDays?.[d]
 return s?.kind==='main'?s:[...(u.logicHistory||[])].reverse().find(x=>x.day===d&&x.kind==='main')
}
function logicProgress(d){
 const s=u.logicDays?.[d]
 return s?.kind==='repeat'&&s.pos<10?s.records.length:logicBase(d)?.records.length||0
}
function openLogic(d,kind='resume',items,area=2){
 if(d===1)return openArea(2)
 u.selectedDay=d;u.activeArea=area;u.logicDays??={};u.logicHistory??=[];u.readings??={};u.readHistory??=[]
 const book=area===2?u.logicDays:u.readings,id=area===2?d:d+'-'+area
 let s=book[id]
 if(!s||kind!=='resume'){
 if(s)(area===2?u.logicHistory:u.readHistory).push(s)
 book[id]={area,day:d,date:date(),seconds:0,kind:kind==='resume'?'main':kind,pos:0,records:[],items:items||Array.from({length:10},(_,i)=>({d,i})),stage:0,wrong:[],chosen:[]}
 }
 go('dailyLogic')
}
const lSession=()=>runOf(u.selectedDay,u.activeArea??2)
const lQuestion=()=>{const item=lSession().items[lSession().pos];return areaQuestion(lSession().area??2,item.d,item.i)}
function logicHint(){
 let s=lSession()
 if(s.records[s.pos])return
 if(s.stage===4)return logicFinish(false)
 s.stage++;render()
}
function logicSelect(j){
 let s=lSession(),q=lQuestion()
 if(s.records[s.pos]||s.wrong.includes(j)||s.stage===4&&!s.chosen.includes(q.key))return
 if(j===q.correct)return logicFinish(true)
 s.wrong.push(j);logicHint()
}
function logicEvidence(j){
 let s=lSession()
 if(!s.chosen.includes(j))s.chosen.push(j)
 render()
}
function logicFinish(ok){
 let s=lSession(),q=lQuestion()
 s.records.push({...s.items[s.pos],first:s.wrong.length===0,ok,wrong:[...s.wrong],codes:s.wrong.map(j=>q.options[j].code),stage:s.stage,evidence:[...s.chosen],day:date(),skill:q.k})
 render();document.querySelector('.next').scrollIntoView({block:'nearest'})
}
function logicNext(){
 let s=lSession()
 if(!s.records[s.pos])return
 Object.assign(s,{pos:s.pos+1,wrong:[],chosen:[],stage:0});if(s.pos===s.items.length&&advanceWhole(s.area??2))return;render()
}
function logicRedo(kind){
 const s=lSession(),errors=s.records.filter(miss)
 if(!errors.length)return
 const items=errors.map(({d,i,skill})=>{
 if(kind==='retry')return {d,i}
 let fresh=2+((d-2+17)%49)
 return {d:fresh,i:Array.from({length:10},(_,x)=>x).find(x=>areaQuestion(s.area??2,fresh,x).k===skill)}
 })
 openLogic(s.day,kind,items,s.area??2)
}
const logicLabels={main:'본 학습',repeat:'다시 풀기',retry:'오답 복습',transfer:'유형 재평가'}
function dailyLogic(){
 let s=lSession(),i=s.pos,n=s.items.length,r=s.records[i]
 let head='<div class="row intro"><h2>Day '+s.day+' · '+areas[s.area??2]+'</h2>'+btn('영역 선택',"go('home')")+'</div>'+bar(100*s.records.length/n)
 if(i===n)return head+logicResult(s)
 let q=lQuestion(),found=s.chosen.includes(q.key)
 let hint=''
 if(s.stage&&!r){
 let help=['',q.cue,q.tip,q.plain,q.evidenceTask]
 hint='<aside role="status"><strong>'+s.stage+'단계 · '+['','사고 방향','논리 단서','쉽게 풀어 읽기','근거 찾기'][s.stage]+'</strong><p>'+help[s.stage]+'</p>'
 if(s.stage===4)hint+=q.lines.map((line,j)=>'<button class="choice '+(s.chosen.includes(j)?j===q.key?'good':'bad':'')+'" '+(found||s.chosen.includes(j)?'disabled':'')+' onclick="logicEvidence('+j+')">'+line+'</button>').join('')+'<p>'+(found?'근거를 찾았습니다. 아래에서 답을 다시 골라 보세요.':s.chosen.length?'다른 문장에 담긴 정보도 확인해 보세요.':'')+'</p>'
 hint+='</aside>'
 }
 return head+'<section class="panel quiz"><div class="row"><strong>'+logicLabels[s.kind]+'　'+(i+1)+' / '+n+'</strong><small>'+q.name+'</small></div>'+(s.area>2?btn('▷ 지문 듣기','speak(lQuestion().lines.filter(t=>!t.startsWith(\'선택지\')).join(\' \'))'):'')+'<h2>'+q.prompt+'</h2><div class="passage '+(s.area>2?'reading':'kor')+'">'+q.lines.map((l,j)=>r&&j===q.key?'<u>'+l+'</u>':l).join(' ')+'</div>'+hint+
 q.options.map(({text,why,code},j)=>'<button class="choice '+(r&&j===q.correct?'good':s.wrong.includes(j)?'bad':'')+'" '+(r||s.wrong.includes(j)||s.stage===4&&!found?'disabled':'')+' onclick="logicSelect('+j+')"><b>'+nums[j]+'</b> '+text+(r?'<small>'+(j===q.correct?'정답 근거':traps[code])+' · '+why+'</small>':'')+'</button>').join('')+
 (r?'<aside><strong>'+(r.first?'첫 시도 정답':r.ok?'힌트 후 정답':'5단계 · 해설 확인')+'　'+nums[q.correct]+'　'+ (q.skill||logicSkills[q.k])+'</strong><p>'+q.options[q.correct].why+'</p>'+(r.wrong.length?'처음 고른 '+nums[r.wrong[0]]+' · '+q.options[r.wrong[0]].why:'')+'</aside>'+btn(i+1===n?'결과 보기 →':'다음 문항 →','logicNext()','primary next'):s.stage?btn(s.stage===4?'정답과 해설 보기':'다음 힌트 보기','logicHint()'):'<small>글에서 확인할 수 있는 범위와 선택지의 범위를 비교하세요.</small>')+'</section>'
}
function logicDetails(s){
 return s.records.map((r,i)=>{
 let q=areaQuestion(s.area??2,r.d,r.i)
 return '<details><summary>'+pad(i+1)+' · '+(q.skill||logicSkills[q.k])+'　'+(r.first?'첫 시도 정답':r.ok?'힌트 후 정답':'해설 확인')+'</summary><p>'+q.lines.join(' ')+'</p>'+r.wrong.map(j=>'<p>내 선택 · '+q.options[j].text+'<br><strong>'+traps[q.options[j].code]+'</strong> · '+q.options[j].why+'</p>').join('')+'<p>정답 · '+q.options[q.correct].text+'<br>'+q.options[q.correct].why+'</p></details>'
 }).join('')
}
function logicResult(s){
 let rs=s.records,m=rs.filter(miss),base=s.area>2?regularRun(s.day,s.area):logicBase(s.day)
 return '<section class="panel quiz"><strong>'+logicLabels[s.kind]+' · '+rs.length+'문항 완료</strong><h2>첫 시도 '+rate(rs)+'　최종 '+rate(rs,r=>r.ok)+'</h2><p>힌트 후 정답률 '+rate(m,r=>r.ok)+'　·　'+duration(s.seconds)+'</p>'+(base&&base!==s?'<p>최초 학습 첫 시도 '+rate(base.records)+'</p>':'')+
 '<div class="actions">'+(m.length?btn('오답 다시 풀기',"logicRedo('retry')")+btn('6단계 · 다른 지문으로 재평가',"logicRedo('transfer')",'primary'):'')+btn('10문항 다시 풀기',"openLogic("+s.day+",'repeat',undefined,"+(s.area??2)+")")+(s.day<50?btn('다음 날 →','openLogic('+(s.day+1)+',undefined,undefined,'+(s.area??2)+')'):'')+'</div>'+(m.length?'<p>재평가는 다른 학습일에서 같은 논리 유형의 문제를 가져옵니다. 해당 날짜의 진도는 바뀌지 않습니다.</p>':'')+'<h2>선택지 판단 기록</h2>'+logicDetails(s)+'</section>'
}
function logicReport(){
 let entries=[...(u.logicHistory||[]),...Object.values(u.logicDays||{})]
 if(!entries.length)return ''
 let rs=entries.flatMap(s=>s.records)
 return '<section class="panel"><h2>한글 논리적 독해 · Day 2~50</h2><p>'+counts(rs).map(([t,n])=>t+' '+n+'회').join(' · ')+'</p>'+entries.map(s=>'<details><summary>Day '+s.day+' · '+s.date+'　'+logicLabels[s.kind]+'　'+s.records.length+'/'+s.items.length+'　첫 시도 '+rate(s.records)+'</summary><p>힌트 후 '+rate(s.records.filter(miss),r=>r.ok)+'　최종 '+rate(s.records,r=>r.ok)+'　'+duration(s.seconds)+'</p>'+logicDetails(s)+'</details>').join('')+'</section>'
}
setInterval(()=>{
 if(document.hidden||u.page!=='dailyLogic'||Date.now()-awake>90000)return
 let s=lSession();if(s.pos<s.items.length){s.seconds++;storage.write()}
},1000)
