const $=s=>document.getElementById(s),html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;'),pad=n=>String(n).padStart(2,'0'),date=(d=new Date)=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),plus=(d,n)=>{let x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return date(x)}
const fresh=(name,score)=>({id:crypto.randomUUID(),name,role:'student',scores:[{day:date(),score}],logs:[],session:null,due:[],seconds:{},page:'home'})
const storage={read(){return JSON.parse(localStorage.getItem('english92.v1')||'null')||{version:1,current:0,students:[fresh('나',60)]}},write(){try{localStorage.setItem('english92.v1',JSON.stringify(db))}catch{notify('저장 공간을 확인하세요. 현재 진행 상황을 저장하지 못했습니다.')}}}
let db=storage.read(),u=db.students[db.current],noticeTimer,period='day',chart=0
function notify(t){$('notice').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',4000)}
const main=()=>u.logs.filter(r=>r.mode==='main'),miss=r=>r.first!==true,errors=()=>main().filter(miss),done=()=>main().length===100,rate=(rs,f=r=>r.first)=>rs.length?Math.round(rs.filter(f).length*100/rs.length)+'%':'—',duration=t=>Math.floor(t/60)+'분 '+pad(t%60)+'초',total=()=>Object.values(u.seconds).reduce((a,b)=>a+b,0),due=()=>u.due.filter(x=>!x.finished&&x.day<=date()).sort((a,b)=>a.day.localeCompare(b.day))
const btn=(label,doit,cl='')=>'<button class="'+cl+'" onclick="'+doit+'">'+label+'</button>',bar=n=>'<div class="track"><i style="width:'+n+'%"></i></div>',grid=(list,cl='')=>'<div class="grid '+cl+'">'+list.join('')+'</div>',stat=(l,v)=>'<div class="stat"><small>'+l+'</small><b>'+v+'</b></div>'
const drawings=['M4 5h6l3 3h7v12H4z M8 16l2-5 2 5m-3-2h2m4-2h2m-2 3h2','M10 17a7 7 0 1 0 0-14 7 7 0 1 0 0 14m5-2 6 6M7 9h6m-6 3h4','M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14','M12 2l10 6-10 6L2 8z M2 12l10 6 10-6M2 16l10 6 10-6','M3 8h17l-4-4M21 16H4l4 4','M5 3h14v18H5z M9 8h6m-6 4 6 5m0-5-6 5','M9 3h6v5H9zM12 8v4M5 16v-4h14v4M2 16h6v5H2zM16 16h6v5h-6z','M3 4h18l-7 9v6l-4 2v-8z','M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4','M9 5H5v16h14V5h-4M9 3h6v4H9zM8 13l3 3 5-6']
function icon(i){return '<span class="icon c'+i%5+'"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+drawings[i]+'"/></svg></span>'}
function go(page){if(playing)playing.stop();u.page=page;render()}
function render(){
 storage.write()
 $('nav').innerHTML=['오늘의 학습','맞춤 복습','교사 리포트'].map((s,i)=>{let p=['home','review','teacher'][i];return btn(s,"go('"+p+"')",u.page===p||(!i&&['quiz','dailyWords','dailyContext','dailyLogic'].includes(u.page))?'active':'')}).join('')
 $('user').innerHTML='<b>'+html(u.name[0])+'</b> '+html(u.name)+' ▾'
 $('app').innerHTML=({home,quiz,review,teacher,dailyWords,dailyContext,dailyLogic,roundResult}[u.page])()
 window.scrollTo(0,0)
}
function launch(items,mode){
 if(!items.length)return
 if(u.session){u.paused??=[];u.paused.push(u.session)}
 u.session={items,mode,pos:0,tries:[],stage:0,seconds:0};restoreDraft();go('quiz')
}
function restoreDraft(){let s=u.session,d=u.drafts?.[current().i];if(s.mode==='main'&&d){Object.assign(s,{...d,items:s.items,pos:s.pos});delete u.drafts[current().i]}}
function start(a){
 if(u.session&&u.session.mode==='main'&&(a==null||Math.floor(current().i/10)===a))return go('quiz')
 let list=bank.filter(q=>(a==null||q.a===a)&&!main().some(r=>r.i===q.i))
 if(u.session?.mode==='main'){if(needsTest()){notify('현재 문항의 재평가를 마치고 영역을 바꿔 주세요.');return go('quiz')}if(!u.session.result){u.drafts??={};u.drafts[current().i]={...u.session,items:[current()],pos:0}}u.session=null}
 if(!list.length)return launch(bank.filter(q=>q.a===a).map(q=>({i:q.i})),'retry')
 launch(list.map(q=>({i:q.i})),'main')
}
const current=()=>u.session.items[u.session.pos],question=()=>make(current().i,current().v||0)
let awake=Date.now()
for(let type of ['pointerdown','keydown','scroll','touchstart'])addEventListener(type,()=>awake=Date.now())
setInterval(()=>{if(document.hidden||u.page!=='quiz'||Date.now()-awake>90000)return
 u.seconds[date()]=(u.seconds[date()]||0)+1;u.session.seconds++;if($('clock'))$('clock').textContent=duration(u.session.seconds);storage.write()
},1000)
function speak(t){
 try{if(offlineVoice(t))return}catch(e){console.warn(e)}
 if(!window.speechSynthesis)return notify('브라우저에서 음성을 지원하지 않습니다.')
 speechSynthesis.cancel();let v=new SpeechSynthesisUtterance(t.replace(/[\[\]]/g,''));v.lang='en-US';v.rate=.88
 let voices=speechSynthesis.getVoices(),english=voices.find(x=>x.lang==='en-US')||voices.find(x=>x.lang.startsWith('en'))
 if(english)v.voice=english
 else if(voices.length)notify('목록에 영어 음성이 없습니다. 영어 음성 팩을 설치하면 발음이 개선됩니다.')
 v.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))notify('영어 음성 팩 또는 네트워크를 확인하세요.')}
 speechSynthesis.speak(v)
}
function readQ(word){let q=question();speak(word?q.key:q.p.replace('___',u.session.result?q.key:'blank').split('→')[0].replace(/^삽입문 /,''))}
const labels=['본 학습','오답 다시 풀기','응용 훈련','간격 복습','다시 풀기'],modes=['main','retry','transfer','due','repeat'],nums='①②③④⑤'
function quiz(){
 let s=u.session,q=question(),r=s.result,step=s.stage
 return `<div class="row intro"><b>DAY 001　/　${labels[modes.indexOf(s.mode)]}　${s.pos+1} / ${s.items.length}</b><small id="clock">${duration(s.seconds)}</small></div>${bar(100*(s.pos+!!r)/s.items.length)}
 <section class="panel quiz"><div class="row"><strong>${pad(q.a+1)}　${areas[q.a]}</strong>${/[a-z]/i.test(q.p)?btn('▷ 지문 듣기','readQ()'):''}</div><h2>${q.prompt}</h2>
 <div class="passage">${q.p.replace(/\[(.*?)\]/g,'<u>$1</u>')}</div>
 ${step&&!r?`<aside role="status"><b>${step}단계 · ${['','사고 방향','문맥 단서','우리말로 확인','근거 찾기'][step]}</b><p>${[null,q.cue,q.tip,q.ko,'판단을 뒷받침하는 핵심 구절을 선택하세요.'][step]}</p>${step===4?pieces(q).map((t,j)=>btn(t,'evidence('+j+')',s.found&&j===pieces(q).target?'good':'')).join(' ')+(s.found?'<p>근거를 찾았어요. 이제 답을 다시 선택하세요.</p>':s.look?' 다시 문맥을 살펴보세요.':''):''}</aside>`:''}
 ${q.opts.map(([t,c,reason],j)=>`<button class="choice ${r&&c===-1?'good':s.tries.includes(j)?'bad':''}" ${r||s.tries.includes(j)||step===4&&!s.found?'disabled':''} onclick="answer(${j})"><b>${nums[j]}</b> ${t}${r?'<small>'+(c===-1?'정답 · ':traps[c]+' · ')+reason+'</small>':''}</button>`).join('')}
 ${r?`<aside><h3>${r.first?'첫 시도 정답':r.ok?'힌트 후 정답':'5단계 · 해설 확인'}　${nums[q.correct]}</h3>${q.why}<p>${q.ko===q.p||q.why.includes(q.ko)?'':q.ko}</p>${q.i<20?btn('▷ '+q.key,'readQ(true)')+btn('▷ 예문 듣기','readQ()'):''}</aside>${btn(needsTest()?'6단계 · 새 문제 풀기 →':s.pos+1===s.items.length?'결과 보기 →':'다음 문항 →','next()','primary next')}`: step?btn(step===4?'5단계 · 정답과 해설 보기':'다음 힌트 보기','hint()'): '<small>답을 선택하면 채점합니다. 오답일 때 단계별 힌트가 열립니다.</small>'}</section>`
}
function pieces(q){
 let list=q.sentences.slice(),target=q.evidence

 let anchor=anchors[q.i<20?q.i:q.i>=40&&q.i<50?q.i-20:99]
 if(!current().v&&anchor&&q.p.toLowerCase().includes(anchor.toLowerCase())){
 let t=q.p.split(' '),n=t.findIndex((s,j)=>t.slice(j,j+anchor.split(' ').length).join(' ').toLowerCase().includes(anchor.toLowerCase()))
 if(n>=0){let end=n+anchor.split(' ').length;list=[t.slice(0,n).join(' '),t.slice(n,end).join(' '),t.slice(end).join(' ')].filter(Boolean);target=n===0?0:1}
 }
 if(list.length===1){let t=list[0].split(' '),m=Math.ceil(t.length/2);list=[t.slice(0,m).join(' '),t.slice(m).join(' ')];target=/only|few|may|can|___|\[/i.test(list[0])?0:1}
 list.target=target;return list
}
function evidence(j){let s=u.session;s.look=true;s.found=j===pieces(question()).target;render()}
function hint(){let s=u.session;if(s.stage===4)return finish(false);s.stage++;render()}
function answer(j){let s=u.session,q=question();if(s.result||s.tries.includes(j))return
 s.tries.push(j);if(j===q.correct)return finish(true)
 if(s.stage===4)return finish(false)
 hint()
}
function finish(ok){
 let s=u.session,q=question(),item=current(),day=date(),first=s.tries[0]===q.correct
 let r={...item,round:s.round,mode:s.mode,day,first,ok,tries:[...s.tries],stage:s.stage,seconds:s.seconds,codes:s.tries.filter(j=>j!==q.correct).map(j=>q.opts[j][1]),id:crypto.randomUUID()}
 s.result=r;u.logs.push(r)
 if(item.ref)u.due.find(x=>x.id===item.ref).finished=r.id
 if(!first&&s.mode==='main')for(let d of [1,3,7,14,30])u.due.push({id:crypto.randomUUID(),i:q.i,day:plus(day,d),v:d===14?2:+(d===3)})
 render();document.querySelector('.next').scrollIntoView({block:'nearest'})
}
function needsTest(){let s=u.session;return s.mode==='main'&&s.result&&!s.result.first&&!s.result.tested}
function next(){
 let s=u.session
 if(needsTest()){s.result.tested=true;return launch([{i:current().i,v:1}],'transfer')}
 while(s){
 if(++s.pos<s.items.length){if(s.mode==="main"&&main().some(r=>r.i===current().i))continue;Object.assign(s,{tries:[],result:null,stage:0,seconds:0,look:false,found:false});restoreDraft();return render()}
 if(s.mode==="repeat"){u.lastRound=s.round;u.session=null;u.runKey=null;return go("roundResult")}
 s=u.session=u.paused?.pop()||null
 if(s&&!s.result){if(s.mode==='main'&&main().some(r=>r.i===current().i))continue;return render()}
 }
 u.runKey=null;go(done()||errors().length?'review':'home')
}
function counts(rs){return traps.map((t,i)=>[t,rs.filter(r=>r.codes.includes(i)).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1])}
function breakdown(rs){return areas.map((t,i)=>{let a=rs.filter(r=>bank[r.i].a===i);return '<div class="break"><span>'+t+'</span>'+bar(parseInt(rate(a))||0)+'<b>'+rate(a)+'</b><small>'+a.length+'문항</small></div>'}).join('')}
function history(rs){
 let m=rs.filter(miss)
 return grid([stat('첫 시도 정답률',rate(rs)),stat('힌트 후 정답률',rate(m,r=>r.ok)),stat('최종 정답률',rate(rs,r=>r.ok)),stat('학습 시간',duration(rs.reduce((x,r)=>x+r.seconds,0)))],'stats')+'<section class="panel"><h2>영역별 첫 시도 정답률</h2>'+breakdown(rs)+'</section><section class="panel"><h2>오답 원인</h2>'+ (counts(rs).map(([t,n])=>'<p>'+t+'　<strong>'+n+'문항</strong> · '+rules[traps.indexOf(t)]+'</p>').join('')||'기록된 오답이 없습니다.')+'</section>'
}
function weak(){
 return errors().map(r=>r.i).sort((a,b)=>strength(a)-strength(b))
}
function strength(i){return u.logs.filter(r=>r.i===i&&r.mode!=='main').slice(-3).reduce((a,r)=>a+(r.first?1:-1),0)}
function drill(v){let ids=weak();if(v){let low=ids.filter(i=>strength(i)<2);ids=low.length?low:ids.slice(0,3)}
 launch(ids.map(i=>({i,v:v&&u.logs.filter(r=>r.i===i&&r.v).length%2?2:v})),v?'transfer':'retry')}
function scheduled(){if(u.session?.mode==='due')return go('quiz');launch(due().map(x=>({i:x.i,v:x.v,ref:x.id})),'due')}
function vocab(i){let w=glossary[i];return '<details><summary>'+w[0]+'　/'+w[1]+'/</summary><p>'+w[2]+' · '+w[3]+' → '+w[4]+'</p><p>'+w[9].replace('___',w[0])+'<br>'+w[10]+'</p>'+w.slice(5,9).filter(Boolean).join(' · ')+'<p>'+btn('▷ 단어','speak(glossary['+i+'][0])')+btn('▷ 예문',"speak(glossary["+i+"][9].replace('___',glossary["+i+"][0]))")+'</p></details>'}
function library(){
 let ids=weak(),ks=[...new Set(ids.filter(i=>i>=20).map(i=>i%10))]
 return '<section class="panel"><h2>혼동한 단어</h2>'+(ids.filter(i=>i<20).map(vocab).join('')||'어휘 영역 오답이 없습니다.')+'<h2>오답 지문 핵심어</h2>'+(ids.filter(i=>i>=30).map(i=>vocab(i-10)).join('')||'해당 지문이 없습니다.')+'<h2>취약 개념</h2>'+(ks.map(k=>{let c=concepts[k];return '<details><summary>'+c[0]+'</summary>'+c[4]+'<p>'+c[1]+' = '+c[2]+'</p>'+c[5]+'<br>'+c[6]+'</details>'}).join('')||'독해 영역 오답이 없습니다.')+'</section>'
}
function review(){
 if(u.selectedDay>1)return studyReport(u.selectedDay)
 let rs=main(),pending=u.due.filter(x=>!x.finished).sort((a,b)=>a.day.localeCompare(b.day)),d=pending[0]?.day
 return '<div class="row intro"><h1>맞춤 복습</h1><b>DAY 001 · '+rs.length+' / 100</b></div>'+
 '<section class="panel"><h2>'+ (done()?'오늘의 학습 결과':'학습 중간 기록')+'</h2><div class="actions">'+(u.session?btn('이어서 학습하기',"go('quiz')",'primary'):'')+(!done()&&!u.session?btn('학습 시작하기','start()','primary'):'')+(errors().length?btn('틀린 문제 다시 풀기','drill(0)')+btn('취약점 응용 문제','drill(1)'):'')+(due().length?btn('예정 복습 '+due().length+'개','scheduled()','primary'):'')+'</div><p>'+(d?'다음 복습 · '+d+'　'+pending.filter(x=>x.day===d).map(x=>bank[x.i].key).join(' · '):'예정된 복습이 없습니다.')+'</p><small>오답은 1·3·7·14·30일 뒤 원문과 응용 문제로 복습합니다.</small></section>'+
 (done()?'<section class="panel"><h2>복습 자료 다운로드</h2><div class="actions">'+['통합 PDF','단어장','개념 정리','오답노트','복습 시험지'].map((x,i)=>btn(x,'downloadPDF('+i+')',i?'':'primary')).join('')+'</div></section>':'<p>100문항을 마치면 통합·개별 PDF가 열립니다.</p>')+logicReport()+contextReport()+dailyReport()+history(rs)+library()+(done()?'<section class="panel"><h2>전체 단어장 · 90개</h2>'+glossary.map((_,i)=>vocab(i)).join('')+'</section>':'')+'<section class="panel"><h2>복습 기록</h2>'+ (u.logs.filter(r=>r.mode!=='main').slice().reverse().map(r=>'<p>'+r.day+'　'+labels[modes.indexOf(r.mode)]+' · '+bank[r.i].key+'　'+(r.first?'첫 시도 정답':r.ok?'힌트 후 정답':'오답')+'</p>').join('')||'아직 복습 기록이 없습니다.')+'</section>'
}
function groupKey(day){if(period==='month')return day.slice(0,7);if(period==='week')return plus(day,-((new Date(day+'T12:00').getDay()+6)%7));return day}
function teacher(){
 let rs=u.logs,days=[...new Set(rs.map(r=>groupKey(r.day)))].sort(),planned=u.due.filter(x=>x.day<=date()),score=u.scores.at(-1).score
 return `<div class="row intro"><h1>교사 리포트</h1><small>이 기기의 학생별 기록</small></div><section class="panel"><div class="actions"><select aria-label="학생 선택" onchange="switchUser(+this.value)">${db.students.map((x,j)=>'<option value="'+j+'" '+(x===u?'selected':'')+'>'+html(x.name)+'</option>').join('')}</select><button onclick="addUser()">＋ 학생 추가</button></div><p>현재 선택한 학생으로 학습합니다. 프로필은 비밀번호 없이 전환됩니다.</p>${grid([stat('실제 활동 시간',duration(total())),stat('힌트 의존도',rate(rs,miss)),stat('기한 도래 복습 이행률',rate(planned,x=>x.finished)),stat('92점 목표',score>=92?'달성':(92-score)+'점 남음')],'stats')}<h2>모의고사 입력 점수</h2><div class="actions"><input aria-label="시험일" type="date" id="day" value="${date()}"><input type="number" min="0" max="100" placeholder="점수" id="score">${btn('기록 추가','addScore()')}</div>${u.scores.map(x=>'<div class="break"><span>'+x.day+'</span>'+bar(x.score)+'<b>'+x.score+'점</b></div>').join('')}<small>학습 정답률은 모의고사 점수로 환산하지 않습니다.</small></section>
 <section class="panel"><h2>기간별 성장 · 첫 시도</h2><div class="actions">${['일별','주별','월별'].map((x,j)=>btn(x,"period='"+['day','week','month'][j]+"';render()",period===['day','week','month'][j]?'primary':'')).join('')}<select aria-label="성장 영역" onchange="chart=+this.value;render()">${['전체 영역',...areas].map((x,j)=>'<option value="'+j+'" '+(chart===j?'selected':'')+'>'+x+'</option>').join('')}</select></div>${days.map(d=>{let a=rs.filter(r=>groupKey(r.day)===d&&(!chart||bank[r.i].a===chart-1));return '<div class="break"><span>'+d+'</span>'+bar(parseInt(rate(a))||0)+'<b>'+rate(a)+'</b><small>'+a.length+'문항</small></div>'}).join('')||'<p>풀이 후 그래프가 표시됩니다.</p>'}<small>본 학습과 복습을 포함합니다. 주별 표시는 월요일 기준입니다.</small></section>`+readingReport()+logicReport()+contextReport()+dailyReport()+history(rs)+library()
}
function switchUser(j){u=db.students[db.current=j];go('teacher')}
function addUser(){let name=prompt('학생 이름')?.trim().slice(0,20);if(!name)return
 if(db.students.some(x=>x.name===name))return notify('이미 등록된 이름입니다.')
 let n=prompt('시작 모의고사 점수 (0~100)');if(!n?.trim()||!Number.isInteger(+n)||+n<0||+n>100)return notify('학생 등록을 취소했습니다.')
 db.students.push(fresh(name,+n));switchUser(db.students.length-1)}
function addScore(){let n=$('score').value,d=$('day').value;if(!n||!d||!Number.isInteger(+n)||+n<0||+n>100)return notify('시험일과 0~100 사이 정수 점수를 입력하세요.')
 u.scores.push({day:d,score:+n});u.scores.sort((a,b)=>a.day.localeCompare(b.day));render()}
render()





