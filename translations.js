const splitEnglish=t=>t.split(/(?<=[.!?][\]”]?)\s+|(?=→ )/).map(s=>s.trim()).filter(Boolean)
const contextPairs=new Map(contextSets.flat().filter(x=>splitEnglish(x.text).length>1).map((x,i)=>[x,contextKo[i]]))
function contextParts(t){return splitEnglish(t.text).map((s,i)=>[s,contextPairs.get(t)?.[i]||t.ko])}
function firstParts(q){
 if(!/[a-z]/i.test(q.p))return [[q.p,'']]
 const i=q.i,ko=i<20?dayOneKo[i]:i<30?[]:i<40?dayOneKo[i-10]:i<50?[q.ko]:i<60?q.ko.split(' → '):dayOneKo[i-30]
 return splitEnglish(q.p).map((s,j)=>[s,ko[j]||q.ko])
}
function readingParts(day,a,q){
 const n=day-2,k=q.k,j=(n+5*k+17*(a-3))%49,f=readingFrame(j,k,n)
 const [why,cond,other,detail]=caseKorean[j],{person,method,aim,result,loss}=f
 const start=person+' 측이 시행한 조치는 ‘'+method+'’였다.',purpose=person+' 측은 ‘'+aim+'’을 목표로 ‘'+method+'’ 방식을 도입했다.'
 const weeks=2+j%6
 const tr=[
 [purpose,'계획이 효과를 내려면 '+cond+'.','그렇더라도 성공은 사람들이 어떻게 쓰느냐에 달려 있다.'],
 [start,'기록에 나타난 변화는 ‘'+result+'’였다.','같은 시기에 다른 변화도 있었다. 바로 '+other+'였다.','기록만으로는 변화 중 얼마가 이 사업 덕분인지 알 수 없다.'],
 [purpose,'자원자 '+(8+j%15)+'명만 이용 경험을 자세히 기록했다.','이들은 ‘'+result+'’ 현상을 보고했지만 다른 사람에게서는 기록을 받지 않았다.'],
 [purpose,'팀은 얼마나 자주 이용하는지 기록할 수 있었다.','원래 목표를 달성했는지는 별개의 문제다.'],
 [start,'변화가 가져온 성과는 ‘'+result+'’였다.','그러나 이 이점에는 대가가 따랐다.','팀은 ‘'+loss+'’ 문제도 보고했다.'],
 [purpose,'초기 보고에 따르면 ‘'+method+'’ 덕분에 ‘'+result+'’ 현상이 생길 수 있다.','연구진은 다른 실험에서도 같은 효과가 나올 것이라고 보장하지 않았다.'],
 [start,'처음 '+weeks+'주 동안 팀은 ‘'+result+'’ 현상을 기록했다.','그 이후의 후속 자료는 없었다.'],
 ['학생 위원회는 ‘'+aim+'’을 위한 방법을 제안했다.','제안을 실행한 주체는 '+person+' 측이었다.',start,'나중에 독립 평가자들이 ‘'+result+'’ 현상을 기록했다.'],
 [start,'최근 보고서에는 ‘'+result+'’ 현상이 기록됐다.','그러나 팀은 결과 측정 방식도 바꿨다.','이전 수치와 새 수치를 직접 비교할 수 없다.'],
 [purpose,'한 집단은 ‘'+result+'’ 성과를 반겼지만 다른 집단은 ‘'+loss+'’ 문제에 주목했다.','두 집단은 일어난 사실에는 동의했지만 가치 있는 일이었는지에 대해서는 의견이 달랐다.']
 ][k]
 const phrases=new Map(f.lines.flatMap(splitEnglish).map((t,i)=>[t,tr[i]]))
 phrases.set(f.why,why);phrases.set(f.detail,detail);phrases.set(f.start,start)
 const extra={
 'The findings should be read in this context.':'이런 맥락에서 결과를 읽어야 한다.',
 'The team had a practical concern.':'팀에는 현실적인 고민이 있었다.',
 'An example from the project illustrates the setting.':'사업의 한 사례가 배경을 보여 준다.',
 'A reviewer put it this way.':'한 평가자는 이렇게 표현했다.',
 'In short, meeting a requirement ________.':'요컨대 요건을 충족하는 것은 ________.',
 'Without a comparison, the apparent success leaves a difficult question open.':'비교가 없다면 겉으로 보이는 성공에도 어려운 질문이 남는다.',
 'The researchers were careful to name the source of their evidence.':'연구자들은 근거의 출처를 주의 깊게 밝혔다.',
 'Before calling the plan a success, ask what those numbers actually tell us.':'계획이 성공했다고 말하기 전에 숫자가 실제로 무엇을 보여 주는지 질문하라.',
 'Summary · The project brought (A), but also involved (B).':'요약하면 이 사업은 (A)를 가져왔지만 (B)도 수반했다.',
 'A second trial is now being planned.':'두 번째 실험을 계획 중이다.',
 'A report described the trial in chronological order.':'보고서는 실험을 시간 순으로 서술했다.',
 'This was the first day of the trial.':'이날이 실험 첫날이었다.',
 'These were the only weeks covered by the team’s log.':'팀의 일지에 기록된 기간은 이 몇 주뿐이었다.',
 'Beyond those recorded weeks, there was no follow-up.':'기록된 몇 주가 지난 뒤에는 후속 조사가 없었다.',
 'A longer study would be needed to judge lasting effects.':'지속 효과를 판단하려면 더 긴 연구가 필요하다.',
 'The final report credited each contributor separately.':'최종 보고서는 각자의 기여를 따로 인정했다.',
 'This apparent improvement, however, needs to be interpreted with care.':'그러나 겉으로 보이는 이 개선은 신중하게 해석해야 한다.',
 'The project began with a practical difficulty.':'사업은 현실적인 어려움에서 출발했다.',
 'The team then collected its first set of figures.':'그런 다음 팀은 첫 수치를 수집했다.',
 'The reason for caution is a change in how the outcome was measured.':'주의해야 할 이유는 결과 측정 방법이 달라졌기 때문이다.',
 'The earlier and later figures were collected using different rules.':'전후 수치는 서로 다른 규칙으로 수집됐다.',
 'A common standard is needed before a comparison can be made.':'비교하려면 먼저 공통 기준이 필요하다.',
 'Until then, any judgment should remain tentative.':'그때까지 판단은 잠정적이어야 한다.',
 'A new report is planned.':'새 보고서가 예정돼 있다.'
 }
 const claims=[
 ['조건만 갖추면 반드시 성공한다.','필수 조건 충족과 무관하게 성공할 수 있다.','필수 조건이 충족되지 않아야만 계획이 효과를 낸다.','성공은 전적으로 예산 규모에 달려 있다.'],
 ['이 조치만으로 변화를 전부 설명할 수 있다.','보고된 개선 때문에 팀이 조치를 채택했다.','기록은 이 조치가 기여했을 가능성을 배제한다.','두 요인이 정확히 똑같이 기여했다.'],
 ['참여자 전체에 관한 근거가 있다.','사업 외부 사람만 개선을 보고했다.','정보를 제공한 자원자는 없다.','참여자는 무작위 추첨으로 선정됐다.'],
 ['최종 목표는 단순히 이용을 늘리는 것이었다.','이용 기록은 목표 달성을 입증한다.','팀은 애초에 그 목표를 의도하지 않았다.','진짜 목표는 예산 증액이었다.'],
 ['유일한 결과는 '+result+'였다.','변화가 ‘'+loss+'’ 문제를 막았다.','팀은 비용이 이익보다 크다고 계산했다.','보고된 이점 때문에 처음부터 이 조치를 도입했다.'],
 ['조치는 반드시 ‘'+result+'’로 이어진다.','조치가 그런 성과로 이어질 가능성은 없다.','조치는 반드시 그 성과의 결과다.','연구자들이 다음 변화의 정확한 크기를 예측했다.'],
 ['팀은 일 년 내내 개선을 기록했다.','팀은 초기 변화를 전혀 기록하지 못했다.',weeks+'주 후에는 개선이 끝났음이 틀림없다.','자금 문제로 사업을 종료했다.'],
 ['학생 위원회가 '+person+' 측의 제안을 실행했다.','독립 평가자들이 조치를 제안하고 실행했다.','모든 단계에 학생 위원회만 참여했다.','공개 투표로 평가자를 선정했다.'],
 ['두 보고서는 완전히 같은 방식으로 측정했다.','수치가 조치의 효과를 확실히 입증한다.','칭찬받으려고 일부러 자료를 바꿨다.','보고된 개선의 크기만 중요하다.'],
 ['변화의 가치에는 동의했지만 사실을 두고 다퉜다.','모든 집단이 사업을 가치 있게 여겼다.','논쟁은 오직 ‘'+result+'’에 관한 것이었다.','세 번째 집단의 투표로 의견 차이가 해소됐다.']
 ][k]
 f.claims.slice(1).forEach(([,s],i)=>phrases.set(s,claims[i]))
 return q.lines.flatMap(t=>splitEnglish(t.replace('선택지  →  ','선택지 → '))).filter(s=>s!=='선택지').map(s=>{
 const key=s.replace(/^(?:◆|→|삽입문 ·|[①②③④⑤]|\([ABC]\))\s*/,'')
 const ko=phrases.get(key)||extra[key]||(key.startsWith('“')?lenses[k][7]:key===lenses[k][10]?lenses[k][11]:'')
 return [s,ko]
 })
}
