const dayName=d=>'DAY '+String(d).padStart(3,'0')
const topics=['철자와 뜻','동사와 목적어','비슷한 형용사','자주 쓰는 명사','행동과 변화','논리 연결어','수량과 정도','판단과 행동','범위와 성질','품사와 어형','연구와 분석','근거와 개념','증가와 감소','원인과 결과','조건과 가능성','심리와 인식','주장과 설득','협력과 경쟁','사회와 집단','교육과 경험','환경과 생태','과학과 측정','경제와 소비','기술과 기능','선택지 판단']
const topic=d=>topics[Math.floor((d-1)/10)*5+(d-1)%5]
function showPlan(d=1){
 let dialog=$('plan')
 if(!dialog){dialog=document.createElement('dialog');dialog.id='plan';document.body.append(dialog)}
 dialog.innerHTML='<div class="row"><h2>혼동 어휘 배치표</h2><button onclick="this.closest(\'dialog\').close()">닫기</button></div><p>50일 · 하루 10개 · 총 500개 학습 항목</p><div class="actions"><select id="planDay" aria-label="배치 일차" onchange="showPlan(+this.value)">'+planDays.map((_,i)=>'<option value="'+(i+1)+'" '+(d===i+1?'selected':'')+'>'+dayName(i+1)+' · '+topic(i+1)+'</option>').join('')+'</select><input type="search" aria-label="전체 어휘 검색" placeholder="50일 전체에서 검색" oninput="drawPlan(this.value)"></div><div id="planRows"></div>'
 if(!dialog.open)dialog.showModal()
 drawPlan('');dialog.scrollTop=0
}
function drawPlan(filter){
 const d=+$('planDay').value,s=filter.trim().toLowerCase()
 const list=planDays.flatMap((day,i)=>day.map((x,j)=>({...x,d:i+1,num:j+1}))).filter(x=>s?(x.target.phrase+' '+x.target.meaning).toLowerCase().includes(s):x.d===d)
 $('planRows').innerHTML='<p>'+(d===1&&!s?'compose a song은 곡을 만드는 일이고, compound a problem은 이미 있는 문제를 더 키우는 일입니다.<br>':'')+(s?list.length+'개 검색 결과':(d-1)%10<5?'왼쪽 표현을 익히고 5일 뒤 오른쪽 표현을 복습합니다.':'5일 전에 비교한 표현이 오늘의 중심 어휘입니다.')+'</p><div class="pair"><b>중심 어휘</b><b>비교 어휘</b></div>'+list.map(x=>'<div class="pair"><div><small>'+dayName(x.d)+' · '+pad(x.num)+'</small><b>'+x.target.phrase+'</b>'+x.target.meaning+'</div><div><button onclick="showPlan('+x.link+')">'+dayName(x.link)+' ↗</button><b>'+x.compare.phrase+'</b>'+x.compare.meaning+'</div></div>').join('')+'<div class="row">'+(d>1?btn('← 이전','showPlan('+(d-1)+')'):'')+(d<50?btn('다음 일차 →','showPlan('+(d+1)+')','primary'):'')+'</div>'
}

function openWords(d,restart=false,order=null){u.selectedDay=d;
 u.wordDays??={};u.wordHistory??=[]
 const old=u.wordDays[d]
 if(!old||restart){
 if(old)u.wordHistory.push({d,...old})
 u.wordDays[d]={order,kind:order?'errors':'main',answers:[],wrong:[],pos:0,date:date(),seconds:0}
 }
 u.wordDay=d;go('dailyWords')
}
function wordItem(d,i){
 let day=planDays[d-1],{target,compare}=day[i]
 let seed=101+d*997+i*577
 function shuffle(list){
 for(let n=list.length-1;n>0;n--){seed=seed*16807%2147483647;let j=seed%(n+1);[list[n],list[j]]=[list[j],list[n]]}
 return list
 }
 let others=shuffle(day.filter(x=>x.target!==target).map(x=>x.target))
 let options=shuffle([compare,...others.slice(0,3)])
 let correct=+positions[((d-1)%10)*10+i]
 options.splice(correct,0,target)
 return {target,compare,options,correct,reverse:(d-1)%10>=5}
}
function dailyWords(){
 let d=u.wordDay,s=u.wordDays[d],i=s.order?.[s.pos]??s.pos,rs=s.answers,total=sessionLength(s)
 let heading='<div class="row intro"><h2>Day '+d+' · '+topic(d)+'</h2>'+btn('일차 선택',"go(\'home\')")+'</div>'+bar(rs.length*100/total)
 if(s.pos===total)return heading+'<section class="panel quiz"><strong>혼동 어휘 '+total+'문항 완료</strong><h2>첫 시도 '+rs.filter(r=>r.first).length+' / '+total+'　·　'+rate(rs)+'</h2><p>다시 생각해 맞힌 문제 '+rs.filter(miss).length+'개　·　'+duration(s.seconds)+'</p><div class="actions">'+(d>1?nextAction(d,0):'')+(rs.some(miss)?btn('오답 다시 풀기','retryWords()'):'')+btn('10문항 다시 풀기','openWords('+d+',true)')+'</div>'+rs.map((r,j)=>{
 let q=wordItem(d,r.index??j)
 return '<details '+(r.first?'':'open')+'><summary>'+pad(j+1)+' '+q.target.phrase+' · '+(r.first?'정답':'복습')+'</summary><p>'+q.target.meaning+'</p>비교 · '+q.compare.phrase+' — '+q.compare.meaning+'</details>'
 }).join('')+'</section>'
 let q=wordItem(d,i),r=rs[s.pos],wrong=r?r.wrong:s.wrong
 let text=x=>q.reverse?x.phrase:x.meaning
 return heading+'<section class="panel quiz"><div class="row"><strong>혼동 어휘　'+(s.pos+1)+' / '+total+'</strong>'+(!q.reverse||r?btn('▷ 표현 듣기','speak(wordItem('+d+','+i+').target.phrase)'):'')+'</div><h2>'+(q.reverse?'뜻에 맞는 영어 표현을 고르세요.':'영어 표현에 맞는 뜻을 고르세요.')+'</h2><div class="passage">'+(q.reverse?q.target.meaning:q.target.phrase)+'</div>'+
 (wrong.length&&!r?'<aside role="status">다시 생각해 보세요. '+(q.reverse?'한국어의 핵심 동작과 대상에 맞는 단어 조합을 찾으세요.':'첫 단어만 보지 말고 뒤에 연결된 표현까지 확인하세요.')+'<p>방금 선택한 표현 · '+q.options[wrong.at(-1)].phrase+' — '+q.options[wrong.at(-1)].meaning+'</p></aside>':'')+
 q.options.map((x,j)=>'<button class="choice '+(r&&j===q.correct?'good':wrong.includes(j)?'bad':'')+'" '+(r||wrong.includes(j)?'disabled':'')+' onclick="pickWord('+j+')"><b>'+nums[j]+'</b> '+text(x)+(r?'<small>'+(q.reverse?x.meaning:x.phrase)+'</small>':'')+'</button>').join('')+
 (r?'<aside><strong>'+(r.first?'첫 시도 정답':'다시 풀어 정답')+'</strong><p>'+q.target.phrase+' — '+q.target.meaning+'</p>비교 · '+q.compare.phrase+' — '+q.compare.meaning+'</aside>'+btn(stepLabel(0,s.pos+1===total),'nextWord()','primary next'):'')+'</section>'
}
function pickWord(j){
 let d=u.wordDay,s=u.wordDays[d]
 if(s.answers[s.pos]||s.wrong.includes(j))return
 if(j===wordItem(d,s.order?.[s.pos]??s.pos).correct){
 s.answers.push({index:s.order?.[s.pos]??s.pos,first:!s.wrong.length,wrong:s.wrong,day:date()});s.wrong=[]
 }else s.wrong.push(j)
 render()
 document.querySelector('.next')?.scrollIntoView({block:'nearest'})
}
function nextWord(){
 let s=u.wordDays[u.wordDay];if(s.answers[s.pos]){s.pos++;if(s.pos===sessionLength(s)&&advanceWhole(0))return;render()}
}
function dailyReport(){
 let entries=[...(u.wordHistory||[]),...Object.entries(u.wordDays||{}).map(([d,s])=>({d,...s}))]
 if(!entries.length)return ''
 return '<section class="panel"><h2>50일 혼동 어휘 · 별도 기록</h2>'+entries.map(s=>'<p>'+s.date+'　Day '+s.d+'　'+s.answers.length+'/10　첫 시도 '+rate(s.answers)+'　'+duration(s.seconds)+'</p>').join('')+'</section>'
}
setInterval(()=>{
 if(document.hidden||u.page!=='dailyWords'||Date.now()-awake>90000)return
 const s=u.wordDays[u.wordDay];if(s.pos<10){s.seconds++;storage.write()}
},1000)




