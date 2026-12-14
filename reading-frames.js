// Each lens supplies distinct textual evidence and calibrated distractors.
function readingFrame(j,k,version){
 const [who,act,tool,goal,gain,cost,person,method,aim,result,loss,why]=studyCases[j]
 const [condition,other,detail]=studyDetails[j]
 const team=who.toLowerCase(),start=who+' '+act+'.',purpose=who+' '+act+' to '+goal+'.'
 const change=tool[0].toUpperCase()+tool.slice(1)
 const gloss=person+' · '+method+' / 목표 · '+aim
 const num=8+j%15, weeks=2+j%6
 const f=[
 ['필요조건','필수 요건이 결과까지 보장하는지 보세요.','only if는 필요한 조건을 제시합니다.',
 [purpose,`The plan can work only if ${condition}.`, 'Even then, success will depend on how people use it.'],
 '필수 여건을 갖춰도 성공까지 보장되지는 않는다.',
 [`For the plan to work, it is necessary that ${condition}.`,[11,`Once ${condition}, success is certain.`],[9,`The plan can succeed regardless of whether ${condition}.`],[2,`The plan can work only when it is false that ${condition}.`],[8,'Success depends entirely on the size of the budget.']],
 '필요한 조건과 충분한 조건의 구별','성공에 필요한 조건을 제시한다','단서 없이 성공을 보장한다','only if'],
 ['인과 추론','두 가지 변화 중 한 가지만 따로 검증했나요?','at the same time은 동시에 일어난 변화를 소개합니다.',
 [start,`The records showed ${gain}. At the same time, there was ${other}.`,'The records alone cannot tell us how much of the change came from the project.'],
 result+'에 영향을 준 다른 요인이 있어 단독 효과를 분리하기 어렵다.',
 [`The contribution of ${tool} remains uncertain.`,[11,`${change} alone explain the entire change.`.replace(' alone explain ',' can fully explain ')],[6,`The reported improvement was what prompted the team to adopt ${tool}.`],[2,`The records rule out any contribution from ${tool}.`],[8,'The two factors contributed in exactly equal amounts.']],
 '동시 발생과 인과관계의 구별','한 가지 원인으로 설명하기 어려운 이유를 덧붙인다','결과를 단일 원인으로 확정한다','At the same time'],
 ['범위','결과가 어느 사람들에게서 나온 것인지 좁혀 보세요.','only와 volunteers는 관찰 범위를 제한합니다.',
 [purpose,`Only ${num} volunteers kept detailed records of their experience with ${tool}.`,`They reported ${gain}, but no records were collected from anyone else.`],
 '자원자 '+num+'명의 관찰을 전체의 결과로 확대할 수 없다.',
 [`The evidence for ${gain} comes from volunteers alone.`,[5,`The evidence for ${gain} covers everyone involved.`],[7,`Only people outside the project reported ${gain}.`],[2,'No volunteers provided any information.'],[8,'The participants were chosen by a random draw.']],
 '관찰한 집단에 따른 결론의 범위 제한','자료를 제공한 사람의 범위를 한정한다','자원자의 경험을 전체로 확대한다','Only'],
 ['목표와 수단','실제로 한 일과 그 일을 한 목적을 나누세요.','to 뒤의 동사와 whether 뒤의 내용을 비교하세요.',
 [purpose,`The team could document how often people used ${tool}.`,'Whether the original aim was achieved is a separate question.'],
 '목표는 '+aim+', 방법은 '+method+'이다. 이용 기록만으로 달성을 확정할 수 없다.',
 [`The intention behind ${tool} was to ${goal}.`,[12,`The ultimate goal was simply to increase the use of ${tool}.`],[11,`Usage records prove that the team managed to ${goal}.`],[2,`The team never intended to ${goal}.`],[8,'The real aim was to secure a larger budget.']],
 '실행 수단과 최종 목표의 구별','측정한 행동과 최종 목표 사이에 차이가 있음을 지적한다','사용 횟수를 최종 성과로 단정한다','Whether'],
 ['상충 관계','좋아진 점과 새 부담을 한 가지씩 찾아보세요.','at a cost 뒤에는 놓치기 쉬운 대가가 나옵니다.',
 [start,`The change brought ${gain}.`,`But this benefit came at a cost. The team also reported ${cost}.`],
 result+'이라는 성과와 '+loss+'이라는 부담을 함께 봐야 한다.',
 [`The team saw both ${gain} and ${cost}.`,[3,`The only consequence was ${gain}.`],[2,`The change prevented ${cost}.`],[8,'The team calculated that the costs exceeded the benefits.'],[6,`The reported benefit was the reason the team had introduced ${tool} in the first place.`]],
 '같은 선택이 가져온 이익과 부담의 공존','앞서 소개한 이점에 따르는 대가를 밝힌다','이점만 남기고 부담을 생략한다','at a cost'],
 ['가능성','가능한 결과와 반드시 일어나는 결과를 비교하세요.','may와 no guarantee가 확신의 정도를 정합니다.',
 [purpose,`Early reports suggest that ${tool} may lead to ${gain}.`,'The researchers offered no guarantee that another trial would produce the same effect.'],
 result+'은 가능한 결과다. 반복해도 같은 결과가 나온다는 보장은 없다.',
 [`${change} could lead to ${gain}.`,[11,`${change} will inevitably lead to ${gain}.`],[2,`${change} cannot possibly lead to ${gain}.`],[6,`${change} must be the result of ${gain}.`],[8,'The researchers predicted the exact size of the next change.']],
 '가능성과 확실성의 구분','초기 관찰에 근거한 잠정적 전망을 제시한다','가능성을 필연으로 바꾼다','may lead'],
 ['기간','관찰이 끝난 시점과 결론이 적용되는 기간을 비교하세요.','during과 beyond가 각각 어느 기간을 가리키나요?',
 [start,`During the first ${weeks} weeks, the team recorded ${gain}.`,'No follow-up was available beyond that period.'],
 '처음 '+weeks+'주의 변화만 기록되어 장기 지속 여부는 알 수 없다.',
 [`The team recorded ${gain} during the first ${weeks} weeks, with later results unknown.`,[5,`The team recorded ${gain} throughout the entire year.`],[2,'The team failed to record any early change.'],[11,`The improvement must have ended after week ${weeks}.`],[8,'Funding problems forced the project to close.']],
 '단기 관찰과 장기 효과의 구분','관찰 기간을 넘어선 판단을 제한한다','관찰 종료를 효과 종료로 바꾼다','beyond'],
 ['주체','제안자와 실제로 바꾼 사람, 기록한 사람은 각각 누구인가요?','proposed와 carried out이 같은 주체를 가리키는지 보세요.',
 [`A student panel proposed a way to ${goal}.`,`The proposal was carried out by ${team}. They ${act}.`,`Independent reviewers later documented ${gain}.`],
 '학생 위원회가 제안하고 '+person+' 측이 실행했으며 독립 평가자가 결과를 기록했다.',
 [`${who} implemented a suggestion from a student panel.`,[7,`The student panel implemented a suggestion from ${team}.`],[7,'The independent reviewers proposed and carried out the change.'],[5,'Only the student panel was involved at every stage.'],[8,'The reviewers were chosen by a public vote.']],
 '제안·실행·평가 역할의 분리','제안이 누구에 의해 실행됐는지를 구체화한다','제안자와 실행자를 서로 바꾼다','carried out by'],
 ['측정의 한계','기록 방식과 실제 결과를 따로 보세요.','기록의 범위가 달라졌다면 전후 수치는 비교할 수 있을까요?',
 [start,`The latest report listed ${gain}.`,`However, the team also changed how it measured the outcome. The old and new figures are not directly comparable.`],
 result+'이라는 보고가 있어도 측정 방법이 달라 전후를 그대로 비교하기 어렵다.',
 ['A change in measurement makes a direct comparison unreliable.',[2,'Both reports used exactly the same measurement procedure.'],[11,`The figures conclusively establish the effect of ${tool}.`],[8,'The team deliberately altered the data to win praise.'],[3,'Only the size of the reported improvement matters.']],
 '측정 방식에 따른 비교의 한계','앞의 수치를 해석할 때 주의할 점을 밝힌다','측정 방식의 변화를 무시한다','not directly comparable'],
 ['관점','같은 결과를 놓고 두 집단이 무엇을 중요하게 여겼나요?','whereas 앞뒤에서 평가의 기준이 달라집니다.',
 [purpose,`One group welcomed ${gain}, whereas another group focused on ${cost}.`,'They agreed about what had happened but disagreed about whether it was worthwhile.'],
 '두 집단은 '+result+' 및 '+loss+'이라는 사실에는 동의했지만 평가 기준이 달랐다.',
 ['The groups differed over the value of the outcome rather than the facts.',[2,'The groups agreed on the value of the change but disputed the facts.'],[4,'Every group considered the project worthwhile.'],[3,`The debate was concerned only with ${gain}.`],[8,'The disagreement ended when a third group voted.']],
 '같은 사실에 대한 평가 기준의 차이','두 집단이 중시한 서로 다른 측면을 대조한다','사실의 일치와 평가의 일치를 뒤바꾼다','whereas']
 ][k]
 const [skill,cue,tip,lines,reason,claims,concept,role,error,signal]=f
 const key=[1,1,1,2,2,1,2,1,2,1][k]
 const ko=reason.replace(/([가-힣])은 가능한/g,(_,c)=>c+((c.charCodeAt(0)-44032)%28?'은':'는')+' 가능한').replace(/([가-힣])이라는/g,(_,c)=>c+((c.charCodeAt(0)-44032)%28?'이라는':'라는'))
 return {who,act,team,tool,goal,gain,cost,person,method,aim,result,loss,why,detail,condition,other,start,purpose,change,gloss,skill,cue,tip,lines,reason:ko,claims,concept,role,error,signal,key}
}
