// A number gives the English word count for one Korean gloss. / consumes the remainder.
const glossMap=new Map()
function bare(s){return s.trim().replace(/^(?:삽입문|→|◆|[①②③④⑤]|\([ABC①②③④⑤]\))\s*(?:·\s*)?/,'').replace(/[\[\]“”]/g,'').trim()}
function keyOf(s){return bare(s).toLowerCase().replace(/[.!?]$/,'')}
function align(s,spec){
 const words=bare(s).split(/\s+/),pairs=[]
 for(const [,count,ko] of spec.matchAll(/([1-9] |[1-9]|\/)([^0-9/]+)/g)){
 const en=words.splice(0,count==='/'?words.length:Number(count)).join(' ')
 if(!en||!ko.trim())throw Error('구절 오류 '+s+' '+spec)
 pairs.push([en,ko.trim()])
 }
 if(words.length)throw Error('구절 누락 '+s)
 return pairs
}
function register(s,spec){glossMap.set(keyOf(s),align(s,spec))}
function loadGlosses(){
 bank.flatMap(q=>firstParts(q).filter(p=>p[1])).forEach(([s],i)=>register(s,firstGloss[i]))
 contextSets.flat().flatMap(t=>splitEnglish(t.text)).forEach((s,i)=>register(s,contextGloss[i]))
 figureGloss.forEach((row,k)=>row.split('|').forEach((spec,i)=>register(lenses[k][i],spec)))
 const ends=[
 '4필수 재료조차2만들 수 없다2한 끼 식사를/그것만으로는',
 '3두 가지가2함께 변할 때3한 번의 관찰은4알려 주지 못할 수 있다/어느 쪽이 중요했는지',
 '5기꺼이 기록을 남기는 사람들은2다를 수 있다3사람들과/침묵을 지키는',
 '4활동 기록은2우리에게 알려 준다3사람들이 한 일을2꼭 그렇지는 않다/그들이 이룬 일까지는',
 '2변화는4한 문제를 해결하는2만들 수 있다2또 다른 수요를/자원에 대한',
 '3유망한 결과는3이유다3더 조사할3약속은 아니다/다음 실험에 대한',
 '2양상은2나타나는5처음 몇 주 동안2이어질 수도 있다1사라지거나/심지어 역전될 수도 있다',
 '3생각을 추적하면4제안부터 평가까지2흔히 드러난다/서로 다른 기여자 여럿이',
 '2차이는3두 수치 사이의3우리에게 알려 줄 수 있다2그만큼 많이3방법에 대해/사건에 관해서만큼이나',
 '2의견 차이는2가치에 대한2남을 수 있다2심지어 ~한 뒤에도/모든 사실이 검증된'
 ]
 ends.forEach((spec,k)=>register(lenses[k][10],spec))
 const extras=[
 '2그 결과는3해석해야 한다/이러한 맥락에서',
 '3팀에는 있었다/현실적인 고민이',
 '2한 사례가3사업에서 나온1보여 준다/그 배경을',
 '2한 평가자는2그것을 표현했다/이렇게',
 '2요컨대3요건을 충족하는 것은/빈칸에 해당한다',
 '3비교가 없다면3겉으로 보이는 성공은1남긴다3어려운 질문을/미해결인 상태로',
 '2연구자들은2주의를 기울였다2명시하려고2출처를/자신들이 제시한 근거의',
 '2부르기 전에2그 계획을2성공이라1물어보라3그 수치가 무엇을/실제로 알려 주는지',
 '2요약4사업이 가져온 것은 (A)다3그러나 또한 수반했다/(B)를',
 '3두 번째 실험이/현재 계획되고 있다',
 '3한 보고서가 서술했다2그 실험을/시간 순서대로',
 '2이날은 ~였다3첫날/실험의',
 '2이 기간은 ~였다3유일한 몇 주/팀의 일지가 다룬',
 '4그렇게 기록된 몇 주 이후에는/후속 조사가 없었다',
 '3더 긴 연구가3필요할 것이다2판단하려면/지속되는 효과를',
 '3최종 보고서는1공로를 인정했다2기여자 각자의/개별적으로',
 '3이 겉보기 개선은1그러나4해석될 필요가 있다/주의 깊게',
 '3사업은 시작됐다/현실적인 어려움에서',
 '4팀은 그다음 수집했다/첫 번째 수치 자료를',
 '2이유는2주의해야 하는3변화다2방식에서/결과가 측정된',
 '5이전과 이후의 수치는2수집되었다/서로 다른 규칙으로',
 '3공통 기준이2필요하다/비교를 할 수 있으려면',
 '2그때까지2어떤 판단도2유지되어야 한다/잠정적인 상태로',
 '3새 보고서가/계획되어 있다'
 ]
 const samples=['The findings should be read in this context.','The team had a practical concern.','An example from the project illustrates the setting.','A reviewer put it this way.','In short, meeting a requirement ________.','Without a comparison, the apparent success leaves a difficult question open.','The researchers were careful to name the source of their evidence.','Before calling the plan a success, ask what those numbers actually tell us.','Summary · The project brought (A), but also involved (B).','A second trial is now being planned.','A report described the trial in chronological order.','This was the first day of the trial.','These were the only weeks covered by the team’s log.','Beyond those recorded weeks, there was no follow-up.','A longer study would be needed to judge lasting effects.','The final report credited each contributor separately.','This apparent improvement, however, needs to be interpreted with care.','The project began with a practical difficulty.','The team then collected its first set of figures.','The reason for caution is a change in how the outcome was measured.','The earlier and later figures were collected using different rules.','A common standard is needed before a comparison can be made.','Until then, any judgment should remain tentative.','A new report is planned.']
 samples.forEach((s,i)=>register(s,extras[i]))
}
function buildCase(j,k){
 const f=readingFrame(j,k),[,condition,other]=caseKorean[j],cond=condition.replace('1회','일 회')
 const [act,tool,goal,gain,cost,bg,detail]=caseGloss[j].split('|')
 const num=8+j%15,weeks=2+j%6
 const len=s=>s.split(' ').length
 const start=len(f.who)+f.person+' 측은'+act
 const finalCount=align(f.act,act).at(-1)[0].split(' ').length
 const purpose=start.replace('/',String(finalCount))+'/목적은 '+goal
 register(f.why,bg);register(f.detail,detail);register(f.start,start)
 const plans=[
 [purpose,'2그 계획은2효과를 낼 수 있다2오직 ~라야만/조건은 '+cond,'2그렇다 해도1성공은3달려 있다/사람들이 그것을 어떻게 사용하는지에'],
 [start,'3기록이 보여 주었다/'+gain,'4동시에2다른 변화도 있었다/'+other,'3그 기록만으로는3우리에게 알려 줄 수 없다5변화 중 얼마만큼이/사업에서 비롯됐는지'],
 [purpose,'3자원자 해당 인원만3상세한 기록을 남겼다3자신의 경험에 관한/대상은 '+tool,'2그들이 보고한 바는'+len(f.gain)+gain+'1그러나4어떤 기록도 수집되지 않았다/그 밖의 누구에게서도'],
 [purpose,'2팀은2기록할 수 있었다2얼마나 자주2사람들이 이용했는지/'+tool,'4원래 목표가2달성됐는지는/별개의 문제다'],
 [start,'3그 변화가 가져온 결과는/'+gain,'3하지만 이 혜택은/대가를 치르고 얻은 것이었다','2팀은2또한 보고했다/'+cost],
 [purpose,'2초기 보고는2시사한다'+len(f.tool)+tool+'3~로 이어질 수 있다고/'+gain,'2연구자들은3보장하지 않았다3다른 실험이2만들어 낼 것이라고/같은 효과를'],
 [start,'5처음 몇 주 동안3팀이 기록한 내용은/'+gain,'2후속 조사가2없었다/그 기간 이후에는'],
 ['3학생 위원회가1제안했다2방법을/목적은 '+goal,'2그 제안은4~에 의해 실행되었다/'+f.person,'1그들은'+act,'2독립 평가자들이2나중에 기록했다/'+gain],
 [start,'3최신 보고서가1열거한 내용은/'+gain,'1그러나2팀은2또한 바꿨다/결과를 측정하는 방법을','5예전 수치와 새 수치는2~할 수 없다/직접 비교할'],
 [purpose,'3한 집단이 반겼다'+len(f.gain)+gain+'3반면 다른 집단은2주목했다/'+cost,'2그들은 동의했다4일어난 사실에는3하지만 의견이 달랐다/그것이 가치 있었는지 여부에는']
 ][k]
 const numsKo='영 일 이 삼 사 오 육 칠 팔 구 십 십일 십이 십삼 십사 십오 십육 십칠 십팔 십구 이십 이십일 이십이'.split(' ')
 if(k===2)plans[1]=plans[1].replace('해당 인원',numsKo[num]+' 명')
 if(k===6)plans[1]=plans[1].replace('몇',numsKo[weeks])
 f.lines.flatMap(splitEnglish).forEach((s,i)=>register(s,plans[i]))
 const bad=[
 ['1일단'+len(f.condition)+cond+'/성공은 확실하다','2계획은2성공할 수 있다3~와 상관없이/'+cond,'2계획은2효과가 있다6다음 조건이 거짓일 때만/'+cond,'2성공은 달려 있다2전적으로/예산 규모에'],
 [len(f.tool)+tool+'3완전히 설명할 수 있다/전체 변화를','3보고된 개선은3바로 계기였다4팀이 채택하게 한/'+tool,'2기록은2배제한다3어떤 기여도/그 원천은 '+tool,'3두 요인이1기여했다/정확히 같은 양만큼'],
 ['3근거는 다음에 대한 것이다'+len(f.gain)+gain+'1포괄한다/참여한 모든 사람을','2오직 사람들만3사업 외부의1보고했다/'+gain,'2어떤 자원자도1제공하지 않았다/어떠한 정보도','2참여자들은2선정됐다/무작위 추첨으로'],
 ['3궁극적인 목표는2단순히 ~였다2늘리는 것3사용을/'+tool,'3이용 기록이 입증한다4그 팀이 해냈다고/목표인 '+goal,'2그 팀은2전혀 의도하지 않았다/'+goal,'3진짜 목표는3확보하는 것이었다/더 큰 예산을'],
 ['4유일한 결과는/'+gain,'3변화가 방지했다/'+cost,'3팀은 계산했다3비용이1초과했다고/이익을','3보고된 이점이3이유였다4팀이 도입한'+len(f.tool)+tool+'/애초에'],
 [len(f.tool)+tool+'4필연적으로 이어질 것이다/'+gain,len(f.tool)+tool+'4결코 이어질 수 없다/'+gain,len(f.tool)+tool+'5반드시 결과일 것이다/'+gain,'3연구자들은 예측했다3정확한 크기를/다음 변화의'],
 ['3팀이 기록한 것은'+len(f.gain)+gain+'/일 년 내내','2팀은3기록하지 못했다/어떤 초기 변화도','2개선은3끝났음이 틀림없다/제'+numsKo[weeks]+'주 후에','3자금 문제가 강요했다2사업이/문을 닫도록'],
 ['3학생 위원회가1실행했다2제안을/제안자는 '+f.person,'3독립 평가자들이4제안하고 실행했다/그 변화를','4학생 위원회만2관여했다/모든 단계에','2평가자들은2선정됐다/공개 투표로'],
 ['2두 보고서가1사용했다/정확히 같은 측정 절차를','2수치가2결정적으로 입증한다3효과를/'+tool,'2팀은2일부러 조작했다2자료를/칭찬받기 위해','3오직 크기만4보고된 개선의/중요하다'],
 ['2두 집단은2동의했다5변화의 가치에는2하지만 다투었다/사실을 두고','2모든 집단이1여겼다2사업을/가치 있다고','2논쟁은4오직 관련됐다/'+gain,'3의견 차이가 끝났다/세 번째 집단이 투표했을 때']
 ][k]
 f.claims.slice(1).forEach(([,s],i)=>register(s,bad[i]))
}



loadGlosses()
for(let j=0;j<studyCases.length;j++)for(let k=0;k<10;k++)buildCase(j,k)
function chunksFor(s,k){
 return glossMap.get(keyOf(s))||[[s,k]]
}
function directView(s,k){
 const pairs=chunksFor(s,k)
 return (pairs.length>1?'<span class="directTitle">직독직해 · 영어 어순대로</span>'+pairs.map(([en,ko])=>'<span class="directPair"><b lang="en">'+html(en)+'</b><span>'+html(ko)+'</span></span>').join('')+'<span class="directTitle">문맥 풀이</span>':'')+html(k)
}


