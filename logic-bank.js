const logicSkills=['필요조건과 충분조건','조사 대상과 범위','인과관계와 제3의 요인','행위 주체와 역할','목표와 측정 방법','이득과 부담','비율과 실제 인원','순서와 제약','일부와 전체','논지와 세부 정보']
function post(w,forms='은는'){
 const n=w.charCodeAt(w.length-1)-44032
 return w+forms[n>=0&&n<11172&&n%28?0:1]
}
const obj=w=>post(w,'을를'),sub=w=>post(w,'이가'),withK=w=>post(w,'과와')
function logicItem(day,pos){
 if(day===1)return bank[20+pos]
 const n=day-2,k=(pos*3+n*7)%10,j=(n+k*13)%49
 const [name,a,b,p,r,g,m,z,y,h,v,x]=logicCases[j]
 const t=(Math.floor(n/4)+k+n)%3
 let evidenceTask='',lines,key,prompt='위 글을 바탕으로 가장 타당한 판단은?',cue,tip,plain,options=[]
 function add(text,why,code=-1){options.push({text,why,code})}
 function set(sentences,evidence,guide,hint,short){lines=sentences;key=evidence;cue=guide;tip=hint;plain=short}
 let people=['수현','지민','연우','서진','민재','하윤','현우','다인','서윤','주원']
 let [A,B,C,D,E]=Array.from({length:5},(_,i)=>people[(i*3+n+k)%10])
 const per=[55,65,70,75,60,80,85][n%7]
 if(k===0){
 const need=post(a),doc=obj(b)
 if(t===0){
 set([`${name} 참여 신청에는 ${sub(a)} 필요하다.`,`${doc} 기한 안에 낸 신청자만 추첨 대상이 된다.`,'대상자가 정원보다 많으면 추첨으로 최종 참가자를 정한다.'],2,'신청, 추첨 자격, 최종 확정은 같은 단계일까요?','‘만’과 ‘정원보다 많으면’에 주목하세요.','접수에 필요한 것과 뽑혔다는 사실은 다릅니다.')
 add(`${withK(a)} 서류 제출을 모두 마쳐도 탈락할 수 있다.`,'정원을 넘으면 두 조건을 갖춘 사람끼리도 추첨한다.')
 add(`${doc} 내면 ${post(a)} 생략해도 된다.`,'신청 단계에서 요구하는 자격은 여전히 필요하다.',9)
 add(`${obj(a)} 마치면 제출 시점과 관계없이 추첨에 든다.`,'제출 기한이 따로 있다.',9)
 add('신청자가 정원에 미달해도 추첨으로 일부를 탈락시킨다.','정원 초과 때의 절차를 미달 때에도 적용했다.',5)
 add('서류를 먼저 낸 사람은 추첨에서 우선권을 받는다.','기한만 나올 뿐 선착순 혜택은 없다.',8)
 }else{
 let both=t===1
 const first=[A,B,C,D],shift=n%4
 const rotated=first.slice(shift).concat(first.slice(0,shift))
 ;[A,B,C,D]=rotated
 set([`${name} 담당자는 지원 자격을 공지했다.`,both?`‘${a}’과 ‘${b} 제출’ 두 조건을 모두 충족해야 하며 그 밖의 요건은 없다.`:`‘${a}’과 ‘${b} 제출’ 중 하나 이상을 충족하면 자격이 주어진다. 그 밖의 경로는 없다.`,`${post(A)} 첫 조건만, ${post(B)} 두 번째 조건만 갖췄다. ${post(C)} 두 조건을 갖췄고 ${post(D)} 어느 쪽도 갖추지 못했다.`],1,'사람별로 두 칸을 그려 충족 여부를 표시하세요.',both?'모두는 두 칸에 표시가 필요하다는 뜻입니다.':'하나 이상에는 두 개도 포함됩니다.',both?'조건 하나라도 비면 자격이 없습니다.':'두 조건을 다 놓친 사람만 제외합니다.')
 prompt='지원 자격이 있는 사람을 빠짐없이 고른 것은?'
 let sets=[[A],[A,B],[C],[A,B,C],[B,C,D]].map(xs=>first.filter(x=>xs.includes(x)))
 for(let set of sets){
 let expected=both?[C]:[A,B,C],extra=set.filter(x=>!expected.includes(x)),lack=expected.filter(x=>!set.includes(x))
 add(set.join(', '),[extra.length?extra.join(', ')+'의 경우 요건을 충족하지 못했다.':'',lack.length?lack.join(', ')+'도 자격이 있는데 빠졌다.':''].join(' ') .trim()||plain,extra.length?9:lack.length?5:-1)
 }
 }}
 if(k===1){
 const total=20*(n%4+2),yes=total*per/100
 set([`${name} 운영진은 ‘${x}’에 대한 의견을 알아보려고 ${v} 중 일부에게만 연락했다.`,`답변은 ${total}건이었고 중복 응답은 없었다. 그중 ${yes}명이 찬성했다.`,'응답하지 않은 사람의 의견과 전체 이용자 수는 조사하지 않았다.'],t===0?0:1,'비율을 계산하기 전에 분모의 이름부터 붙이세요.',`연락받은 사람과 실제로 답한 ${total}명을 구분하세요.`,`${yes}명은 응답 집단 안에서 집계된 찬성자입니다.`)
 if(t===0){
 prompt='조사 결과를 과장하지 않은 기사 제목은?'
 add(`‘${x}’ 응답자 ${per}% 찬성`,`${yes}명을 응답자 ${total}명으로 나눈 비율이다.`)
 add(`${v} 전체의 ${per}%가 찬성`,'연락하지 않은 사람과 무응답자가 빠져 있다.',5)
 add(`이용자 ${100-per}%만 응답`,'전체 이용자 수가 없어 응답률을 모른다.',1)
 add(`‘${x}’ 응답자 ${per}%가 반대`,'찬성률을 반대율로 바꿨다.',2)
 add(`지난 조사보다 찬성자 ${yes}명 증가`,'지난 조사와 비교한 자료가 없다.',8)
 }else{
 prompt=t===1?'자료에서 확정할 수 있는 것은?':'찬성자 수를 해석할 때 옳은 것은?'
 add(t===1?`응답자 중 찬성을 표시하지 않은 사람은 ${total-yes}명이다.`:`조사에 응한 사람 중 절반이 넘는 인원이 ${obj(x)} 지지했다.`,`${total}명 중 ${yes}명이 찬성했다. 나머지 ${total-yes}명은 반대인지 유보인지 알 수 없다.`)
 add(`전체 이용자 가운데 찬성한 사람은 정확히 ${yes}명이다.`,'확인한 인원과 전체 인원을 혼동했다.',5)
 add(`연락을 받은 사람의 ${per}%가 응답했다.`,'연락 인원은 제시되지 않았다.',8)
 add(`응답자 가운데 ${total-yes}명은 모두 반대를 표시했다.`,'찬성하지 않은 사람이 모두 반대했다고 단정할 수 없다.',11)
 add('답하지 않은 사람은 답한 사람보다 찬성 비율이 낮다.','무응답자의 의견을 알 수 없다.',8)
 }}
 if(k===2){
 set([`${name}에서 ${obj(m)} 시행한 뒤 ${sub(y)} 늘었다.`,`같은 기간에 ‘${z}’ 현상도 나타났다.`,`담당자는 변화의 원인이 오직 ${m}에 있다고 주장했다.`],1,'같은 시점에 달라진 것을 두 가지 찾아보세요.','‘뒤’는 시간 순서이고 ‘때문’은 원인에 관한 말입니다.',`${post(z)} 결과에 영향을 줄 수 있는 별도 요인입니다.`)
 if(t===0){
 prompt='담당자의 주장을 검증하기 위한 가장 적절한 추가 비교는?'
 add(`${x==='주말 개방'?'신간 입고량':z+' 정도'} 등 다른 여건을 맞추고 ${m} 시행 여부가 다른 집단을 비교한다.`,'다른 영향은 비슷하게 두고 확인하려는 조치만 달리한다.')
 add(`${withK(m)} ${sub(z)} 모두 있었던 곳과 둘 다 없던 곳을 비교한다.`,'두 요인이 함께 달라져 각각의 효과를 분리할 수 없다.',3)
 add('결과가 가장 많이 늘어난 곳만 모아 시행 이유를 묻는다.','결과를 기준으로 골라 변화가 없었던 사례를 놓친다.',5)
 add('담당자의 의견을 인용한 기사 수를 조사한다.','주장의 반복 횟수는 효과를 검증하지 못한다.',10)
 add(`${m} 시행 전 자료에서 같은 기간의 최고치와 최저치만 비교한다.`,'시행 뒤의 변화와 연결할 비교 조건이 없다.',3)
 }else{
 prompt=t===1?'담당자의 추론에 대한 적절한 평가는?':'관찰 결과의 한계를 정확히 짚은 것은?'
 add(t===1?`${sub(z)} 미친 영향을 별도로 살펴야 한다.`:`${m}만의 효과가 얼마나 되는지는 분리하기 어렵다.`,lines[1]+' 두 변화가 겹쳤다.')
 add(`${sub(y)} 늘었으므로 ${post(m)} 이 증가에 반드시 필요하다.`,'다른 방식으로도 결과가 나타날 수 있다.',11)
 add(`${sub(y)} 먼저 증가해 ${obj(m)} 유발했다.`,'시행 뒤 증가했다는 순서가 거꾸로 됐다.',6)
 add(`${sub(z)} 있었으므로 ${post(m)} 효과가 없다.`,'다른 요인의 존재는 효과가 없다는 증명도 아니다.',11)
 add(`두 변화가 각각 ${y} 증가분의 절반을 설명한다.`,'두 원인의 비중을 측정하지 않았다.',8)
 }}
 if(k===3){
 const who=[p,r,'외부 평가단'],jobs=[m+' 제안','시범 운영','효과 판정']
 set([`${name}에서 ${sub(p)} ${obj(m)} 제안했다.`,`제안을 넘겨받은 ${post(r)} 시범 운영만 맡았다.`,'운영 결과는 외부 평가단이 독립적으로 판정했다.'],t,'각 동작의 주어를 찾아 연결하세요.','제안자와 실행자, 평가자를 따로 적어 보세요.',who[t]+'의 담당 업무는 '+jobs[t]+'입니다.')
 if(n<12){prompt=['처음 방안을 제시한 주체와 그 방안을 바르게 연결한 것은?','현장에서 조치를 실행한 주체와 역할이 일치하는 것은?','시범 운영의 효과를 판단한 주체와 그 역할이 일치하는 것은?'][t]
 add(who[t]+' — '+jobs[t],lines[t])
 for(let h=1;h<3;h++){
 let l=(t+h)%3
 add(who[l]+' — '+jobs[t],who[l]+'의 역할은 '+jobs[l]+'이다.',7)
 add(who[t]+' — '+jobs[l],jobs[l]+' 담당은 '+who[l]+'이다.',7)
 }
 }else{
 let next=(t+1)%3,other=(t+2)%3
 prompt='다음 중 두 업무의 담당 주체가 순서대로 바르게 연결된 것은?'
 lines.push('확인할 업무 순서 · '+jobs[t]+' → '+jobs[next])
 for(const [i,j] of [[t,next],[next,t],[other,next],[t,other],[next,other]]){
 add(who[i]+' → '+who[j],who[i]+'의 담당은 '+jobs[i]+', '+who[j]+'의 담당은 '+jobs[j]+'이다.',i===t&&j===next?-1:7)
 }
 evidenceTask='첫 번째 업무인 '+jobs[t]+'의 담당 주체가 드러난 문장을 고르세요.'
 }}
 if(k===4){
 set([`${name}의 최종 목표는 ${g}에 있다.`,`이를 위해 ${obj(m)} 시행했다.`,`담당자가 공개한 수치는 ${y}뿐이었다. 목표 달성 여부는 따로 확인하지 않았다.`],t===0?0:t===1?1:2,'왜 했는지, 무엇을 했는지, 무엇을 쟀는지 나누세요.','목표를 이루려고 선택한 방법과 측정 기록을 구분하세요.',`목표는 ${g}, 방법은 ${m}, 측정 항목은 ${y}입니다.`)
 const names=['최종 목표','실행 수단','측정 지표'],values=[g,m,y]
 if(n<15){prompt=names[t]+'에 해당하는 항목은?'
 values.forEach((w,i)=>add(w,lines[i],i===t?-1:12))
 add(h,'글에는 이 부담을 '+names[t]+'로 삼았다는 정보가 없다.',8)
 add(x,'다른 제안에 해당하며 본문에 나오지 않는다.',8)
 }else{
 const pairs=[[0,1],[1,2],[2,0]][t]
 const [i,j]=pairs,l=3-i-j
 prompt=names[i]+' → '+names[j]+' 순으로 연결한 것은?'
 for(let [u,v] of [[i,j],[j,i],[l,j],[i,l],[j,l]]){
 let explanation=values[u]+' 항목은 '+names[u]+', '+values[v]+' 항목은 '+names[v]+'에 해당한다.'
 add(values[u]+' → '+values[v],explanation,u===i&&v===j?-1:12)
 }
 }
 }
 if(k===5){
 set([`${name}에서 ${obj(m)} 시도했다.`,`평가단은 ‘${g}’ 측면에서 개선이 있었다고 확인했다.`,`다만 ‘${h}’ 문제도 생겼다. 두 영향을 하나의 기준으로 비교하지는 않았다.`],2,'긍정적 결과와 대가를 따로 표시하세요.','‘다만’ 뒤 사실이 처음의 성과를 지우는지 생각하세요.','성과와 부담을 각각 확인해도 순이익의 크기까지 정해지지는 않습니다.')
 prompt=['성과 보고서에 담기 적절한 요약은?','평가 결과만으로 정당화되는 판단은?','후속 논의에 필요한 질문으로 가장 적절한 것은?'][t]
 if(t===2){
 add(`‘${g}’의 성과와 ‘${h}’의 부작용을 어떤 기준으로 견줄 것인가?`,'확인된 두 효과를 비교할 기준이 빠졌다.')
 add(`왜 ${obj(m)} 시행하지 않았는가?`,'이미 시행했다.',2)
 add(`왜 ${sub(h)} 전혀 생기지 않았는가?`,'본문에서 확인한 부담을 부정했다.',2)
 add('평가단은 왜 모든 결과를 같은 점수로 환산했는가?','공통 기준으로 비교하지 않았다.',8)
 add('성과가 없다는 결론이 나온 뒤 누가 책임졌는가?','개선이 있었다는 판단과 어긋난다.',2)
 }else{
 add(t===0?`${m} 이후 성과와 부담이 함께 확인됐다.`:`${sub(h)} 생겼지만 목표 측면의 개선도 있었다.`,lines[1]+' '+lines[2])
 add(`${sub(h)} 발생해 처음의 개선 효과가 모두 사라졌다.`,'부담이 개선을 모두 상쇄했다는 근거가 없다.',11)
 add(`${m}의 성과가 새로 생긴 부담보다 확실히 크다.`,'두 영향을 비교할 공통 기준이 없다.',11)
 add('평가단이 확인한 유일한 변화는 목표 측면의 개선이다.','부담도 확인했다.',3)
 add(`${obj(h)} 해소하려고 ${obj(m)} 도입했다.`,'도입 후 나타난 결과를 도입 이유로 바꿨다.',6)
 }}

 if(k===6){
 const before=50+(n%6)*10,after=t===1?before/2:before*2
 let old=t===1?40:60,recent=t===0?40:t===1?60:30
 let num1=before*old/100,num2=after*recent/100
 set([`${name}에서 ${x} 안건을 두 차례 표결했다.`,`첫 표결은 ${before}명이 참여해 ${old}%가 찬성했다.`,`다음 표결에서는 ${after}명 중 ${recent}%가 찬성했다. 두 번의 참여자 명단은 공개되지 않았다.`],2,'인원과 비율의 변화 방향을 각각 구하세요.','응답 인원에 찬성률을 곱해 두 번의 실제 인원을 비교하세요.',`처음은 ${before}명의 ${old}%, 다음은 ${after}명의 ${recent}%입니다.`)
 prompt='두 차례의 표결 결과에서 확인할 수 있는 사실은?'
 const calc=`첫 찬성자는 ${num1}명, 다음은 ${num2}명이다. 찬성률은 ${old}%에서 ${recent}%로 바뀌었다.`
 ;['찬성 인원은 늘고 찬성률은 낮아졌다.','찬성 인원은 줄고 찬성률은 높아졌다.','찬성 인원은 같고 찬성률은 낮아졌다.','찬성 인원과 찬성률 모두 같은 방향으로 바뀌었다.'].forEach((text,i)=>add(text,calc,i===t?-1:1))
 add(`첫 표결 찬성자 중 정확히 ${Math.abs(num2-num1)||1}명이 반대로 돌아섰다.`,'명단이 없어 두 표결의 개인별 태도 변화를 알 수 없다.',8)
 }
 if(k===7){
 let tasks=['의견 수렴','계획 확정','자료 공개','결과 점검']
 const rotate=(n*3+Math.floor(n/4))%4
 tasks=tasks.slice(rotate).concat(tasks.slice(0,rotate))
 const scenarios=[[[0,1],[2,1],[1,3]],[[3,2],[0,3],[0,1]],[[1,2],[1,0],[3,2]]]
 const edges=scenarios[t]
 const label=order=>order.map(i=>tasks[i]).join(' → ')
 const allowed=a=>edges.every(([i,j])=>a.indexOf(i)<a.indexOf(j))
 function perms(rest){return rest.length?rest.flatMap(i=>perms(rest.filter(x=>x!==i)).map(a=>[i,...a])):[[]]}
 let seq=perms([0,1,2,3]),valid=seq.filter(allowed),invalid=seq.filter(a=>!allowed(a))
 let good=valid[n%valid.length]
 set([`${name}의 다음 기수 준비 회의에서 네 업무를 하루에 하나씩 배정한다. ‘결과 점검’은 지난 기수에 대한 것이다.`,...edges.map(([i,j])=>`${post(tasks[i])} ${tasks[j]}보다 먼저 한다.`)],1+n%3,'각각의 선후 관계만 표시한 뒤 보기와 비교하세요.','먼저 한다고 해서 바로 앞날에 할 필요는 없습니다.','세 조건을 동시에 만족하는지 하나씩 지워 가며 보세요.')
 evidenceTask=tasks[edges[key-1][1]]+'보다 '+obj(tasks[edges[key-1][0]])+' 먼저 해야 한다는 조건을 찾으세요.';prompt='세 가지 일정 조건을 모두 지키는 순서는?'
 add(label(good),lines.slice(1).join(' ')+' 세 조건이 모두 맞는다.')
 let start=n%invalid.length
 for(let l=0;l<4;l++){
 let bad=invalid[(start+l)%invalid.length],badEdge=edges.findIndex(([i,j])=>bad.indexOf(i)>bad.indexOf(j))
 add(label(bad),'순서가 바뀐 조건 · '+lines[1+badEdge],9)
 }}
 if(k===8){
 const left=m+' 지지자',right=x+' 지지자'
 const rule=t===0?`${post(left)} 모두 ${right}이기도 하다.`:t===1?`${post(left)} 단 한 명도 ${right}에 속하지 않는다.`:`${v} 가운데 ${withK(m)} ${obj(x)} 모두 지지하는 사람이 적어도 한 명 있다.`
 set([`${name}에서 ${v}에게 ‘${m}’ 방안과 ‘${x}’ 방안을 물었다.`,`두 방안에 각각 지지자가 있었으며 한 사람이 둘 다 지지하는 것도 허용했다.`,rule],2,'두 집단을 원으로 그려 포함되거나 겹치는 부분을 보세요.','‘모두’, ‘단 한 명도’, ‘적어도’ 중 본문에 실제 쓰인 말에 주목하세요.','가능한 상황 중 하나와 반드시 성립하는 결론을 구분하세요.')
 prompt='조사에 응한 사람들에 대해 반드시 참인 것은?'
 if(t===0){
 add(`${obj(x)} 지지하지 않는다면 ${obj(m)} 지지하지 않는다.`,'첫 집단이 둘째 안에 있으므로 둘째 밖에 있으면 첫째 밖에도 있다.')
 add(`${post(right)} 모두 ${obj(m)} 지지한다.`,'첫 집단을 포함한 둘째 집단이 더 클 수도 있다.',5)
 add(`${left} 중 ${obj(x)} 반대하는 사람이 있다.`,'첫 집단 모두 둘째 집단에 포함된다.',2)
 add('두 방안을 지지하는 인원은 반드시 같다.','두 번째 방안만 지지하는 사람이 있을 수도 있다.',11)
 add('모든 응답자가 적어도 한 방안을 지지한다.','두 방안을 모두 지지하지 않는 응답자가 있는지 알 수 없다.',4)
 }else if(t===1){
 add(`${obj(x)} 지지하면 ${obj(m)} 지지하지 않는다.`,'겹치는 사람이 없어 어느 쪽에서 출발해도 양쪽 모두에 속할 수 없다.')
 add('두 방안을 모두 지지한 사람이 적어도 한 명 있다.','중복 지지는 허용됐지만 실제 중복자는 없었다.',11)
 add('한쪽에 찬성하지 않으면 다른 쪽에는 반드시 찬성한다.','어느 쪽에도 속하지 않는 경우가 가능하다.',9)
 add('지지자가 많은 쪽은 첫 번째 방안이다.','두 집단의 크기를 비교하지 않았다.',8)
 add('두 번째 방안은 아무도 지지하지 않았다.','각 방안에 지지자가 있다고 했다.',2)
 }else{
 add(`${left} 중에는 ${obj(x)} 지지하는 사람도 있다.`,'둘 다 지지하는 사람이 한 명 이상 있다는 말의 바꿔 쓰기다.')
 add('두 집단이 겹치는 인원은 정확히 한 명이다.','적어도 한 명은 둘 이상도 허용한다.',5)
 add('첫 방안 지지자는 두 번째 방안도 빠짐없이 지지한다.','일부의 중복으로 전부 포함된다고 할 수 없다.',4)
 add('첫 번째 방안만 지지하는 사람이 반드시 있다.','두 집단이 완전히 일치할 가능성도 있다.',11)
 add('둘째 방안의 지지자 수가 더 많다.','겹침만으로 크기 비교는 불가능하다.',8)
 }}
 if(k===9){
 const [text,claim,partial,reverse,excess,outside]=logicEssays[n]
 let parts=text.split(/(?<=다\.) /)
 set(parts,parts.length-1,'글에서 소개한 사실과 그 사실로 전하려는 판단을 나누세요.','글의 앞부분만으로 설명되지 않는 대조나 제한을 찾으세요.',parts.at(-1))
 prompt='글 전체의 요지로 가장 적절한 것은?'
 add(claim,parts.at(-1)+' 앞의 사례와 함께 읽으면 이 판단이 성립한다.')
 add(partial,'사례의 한 부분에 머물러 ‘'+claim+'’이라는 관계를 담지 못한다.',3)
 add(reverse,'판단의 방향이 다음 근거와 다르다. '+parts.at(-1),2)
 add(excess,'한정된 사례를 예외 없는 법칙으로 확대했다. 글이 뒷받침하는 범위는 ‘'+claim+'’이다.',4)
 add(outside,'‘'+outside+'’에 필요한 정보는 글에 제시되지 않았다.',8)
 }
 if(!evidenceTask){
 evidenceTask=[
 key===2?'추첨 여부를 결정하는 조건이 나온 문장을 고르세요.':'두 자격 요건이 어떻게 연결되는지 보여 주는 문장을 고르세요.',
 key===0?'연락한 집단의 범위를 제한하는 문장을 찾으세요.':'응답자 수와 찬성자 수를 함께 보여 주는 문장을 찾으세요.',
 '같은 기간에 달라진 다른 요인이 나온 문장을 고르세요.',
 '담당 주체와 '+['제안','운영','판정'][t]+' 업무를 연결한 문장을 고르세요.',
 ['목표를 제시한','수단을 설명한','측정한 항목을 밝힌'][t]+' 문장을 고르세요.',
 '긍정적인 결과만으로는 판단할 수 없는 이유를 보여 주는 문장을 고르세요.',
 '두 번째 표결의 인원과 비율을 알려 주는 문장을 고르세요.',
 '', '두 집단이 실제로 어떻게 겹치는지 보여 주는 문장을 고르세요.',
 '앞선 사례에 대한 해석이나 판단의 단서가 되는 마지막 내용을 고르세요.'
 ][k]
 }
 let answer=options.splice(options.findIndex(x=>x.code===-1),1)[0]
 let seed=day*173+pos*1109
 for(let i=3;i>0;i--){seed=seed*16807%2147483647;let l=seed%(i+1);[options[i],options[l]]=[options[l],options[i]]}
 const correct=(+positions[(n%10)*10+pos]+Math.floor(n/10)+1)%5
 options.splice(correct,0,answer)
 return {k,evidenceTask,name:k===9?'논설문':name,lines,key,prompt,cue,tip,plain,options,correct}
}
