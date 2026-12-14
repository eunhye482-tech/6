function readingItem(day,a,pos){
 const n=day-2,b=a-3,k=(pos*3+n*3+b*7)%10,j=(n+5*k+17*b)%49
 const f=readingFrame(j,k,n),l=lenses[k],phase=Math.floor(n/7),style=(n+k+b)%3
 const {who,act,team,tool,goal,gain,cost,person,method,aim,result,loss,why,detail,condition,other,start,purpose,change,gloss,skill,cue,tip,reason,claims,concept,role,signal}=f
 const end=l[10],short=l[11],claim=claims[0]
 let lines=f.lines.slice(),key=f.key,prompt='',right='',explain=reason,bad=[],name=areas[a],plain=gloss+' · '+reason
 let state=1009*day+89*a+137*pos
 function mix(xs){for(let i=xs.length-1;i>0;i--){state=state*16807%2147483647;const h=state%(i+1);[xs[i],xs[h]]=[xs[h],xs[i]]}return xs}
 let peers=mix([0,1,2,3,4,5,6,7,8,9].filter(i=>i!==k)).slice(0,4)
 const code=[9,6,5,12,3,11,5,7,1,2]
 const option=(text,why,code)=>({text,why,code})
 const wrongClaims=()=>claims.slice(1).map(([c,t])=>option(t,rules[c]+'. '+reason,c))
 const meaningOpts=(col)=>peers.map(i=>option(lenses[i][col],'이 보기는 ‘'+lenses[i][11]+'’라는 논리다. 본문의 판단 근거는 ‘'+signal+'’이다. '+reason,code[i]))
 const addFront=(...xs)=>{lines.unshift(...xs);key+=xs.length}
 const rolePeers=()=>peers.map(i=>option(readingFrame(j,i).role,'그렇게 보려면 ‘'+lenses[i][11]+'’라는 전개가 필요하다. 해당 부분은 ‘'+signal+'’에 주목해야 한다.',code[i]))
 
 if(a===3){
 addFront(why)
 if(style===0){
 prompt='사례의 세부 내용을 지워도 남는 핵심 개념은?'
 right=concept
 bad=peers.map(i=>option(readingFrame(j,i).concept,'이 개념의 전형적인 예는 “'+analogies[i][phase%3]+'”이다. 본문은 '+short,13))
 }else if(style===1){
 prompt='다른 소재에서 위 사례와 같은 판단 원리를 적용한 것은?'
 right=analogies[k][phase%3];explain=concept+' · '+reason
 bad=peers.map(i=>option(analogies[i][phase%3],readingFrame(j,i).concept+'에 관한 사례다. 여기서는 '+concept+'이 필요하다.',13))
 }else{
 prompt='이 사례에서 일반화할 수 있는 원리로 가장 적절한 것은?'
 right=end;bad=meaningOpts(10)
 }
 }else if(a===4){
 prompt='다음 글의 핵심 관계를 유지한 바꿔 쓰기는?'
 if(style===0)lines.push('The findings should be read in this context.')
 else if(style===1)addFront('The team had a practical concern. '+why)
 else lines.splice(1,0,'An example from the project illustrates the setting. '+detail),key++
 right=claim;bad=wrongClaims()
 }else if(a===5){
 let num=(Math.floor(n/2)+k+pos)%4,[c,wrong]=claims[1+num]
 prompt='마지막 선택지가 원문과 일치하지 않는 결정적인 이유는?'
 lines.push('선택지  →  '+wrong)
 right=rules[c]+'.';explain='“'+wrong+'”에서 놓친 부분 · '+reason
 const pool=[2,3,5,6,7,8,9,11,12].filter(i=>!({2:[6,7],3:[5,9],5:[3,9],6:[2],7:[2,6],8:[11,5,3],9:[3,5],11:[8,5],12:[6,3]}[c]||[]).includes(i)&&i!==c)
 const descriptions={4:'한 집단의 평가를 모든 집단에 적용했다.',2:'결론의 방향을 반대로 읽었다.',3:'여러 결과 중 일부만 전체처럼 제시했다.',5:'대상이나 관찰 기간의 범위를 바꿨다.',6:'원인과 결과의 선후 관계를 바꿨다.',7:'행동을 맡은 주체를 바꿨다.',8:'제시되지 않은 사실을 추가했다.',9:'성립에 필요한 조건을 생략했다.',11:'불확실한 사실을 확정적으로 바꿨다.',12:'사용한 방법을 최종 목적으로 바꿨다.'}
 right=descriptions[c]
 bad=mix(pool).slice(0,4).map(i=>option(descriptions[i],'점검 기준 · '+rules[i]+'. 이 선택지의 핵심 오류는 ‘'+traps[c]+'’이다. '+reason,i))
 }else if(a===6){
 addFront(why)
 prompt='◆ 표시 부분이 글의 전개에서 하는 역할은?'
 lines[key]='◆ '+lines[key]
 right=role;bad=rolePeers()
 explain=signal+' · '+role+'. '+reason
 }else if(a===7){
 lines.splice(1,0,detail);key++
 prompt='구체적인 사례를 줄이면서도 글의 중심 내용을 온전히 살린 요약은?'
 right=style===0?claim:short
 bad=style===0?wrongClaims():meaningOpts(11)
 if(style!==0){bad[0]=option(l[8],reason,code[k]);bad[1]=option(aim+'이라는 목적만 확인하면 충분하다.','사업의 출발점만 남겨 ‘'+concept+'’을 설명하지 못했다.',3)}
 }else if(a===8){
 const quote=l[(phase+k)%7]
 lines.push('A reviewer put it this way. “'+quote[0].toUpperCase()+quote.slice(1)+'.”')
 prompt='마지막 인용문이 이 상황에서 함축하는 의미는?'
 right=l[7];bad=meaningOpts(7);bad[0]=option(l[8],reason,code[k])
 explain='“'+quote+'” · '+reason
 }else{
 name='실전 · '+examLabels[k]
 addFront(why)
 if(k!==6&&k!==8){lines.splice(2,0,detail);key++}
 switch(k){
 case 0:
 prompt='글의 흐름상 빈칸에 들어갈 말로 가장 적절한 것은?'
 lines.push('In short, meeting a requirement ________.')
 right='can be essential without being enough'
 bad=[option('makes the outcome certain','Even then은 조건을 갖춘 뒤에도 불확실성이 남음을 뜻한다.',11),option('has no bearing on success','only if가 필수성을 나타낸다.',2),option('removes the need for further effort','사용 방식도 중요하다고 했다.',9),option('is a consequence of success','조건과 결과를 뒤집었다.',6)]
 break
 case 1:
 lines.push('Without a comparison, the apparent success leaves a difficult question open.')
 prompt='글의 제목으로 가장 적절한 것은?'
 right='Two Changes, One Result: Can We Separate Their Effects?'
 bad=[option('Why the First Change Deserves All the Credit','동시에 발생한 다른 변화를 무시했다.',6),option('How to Divide the Credit Exactly in Half','효과를 반씩 나눌 근거가 없다.',8),option('Proof That the Project Made No Difference','단독 효과 미확인과 효과 없음은 다르다.',11),option('A Practical Guide to '+methodTitle(tool),'실행 방법보다 두 요인의 분리가 중심이다.',10)]
 break
 case 2:
 lines.push('The researchers were careful to name the source of their evidence.')
 prompt='다음 글의 내용과 일치하는 것은?';right=claim;bad=wrongClaims();break
 case 3:
 prompt='글쓴이가 이 사례를 소개한 주된 목적은?'
 lines.push('Before calling the plan a success, ask what those numbers actually tell us.')
 right='방법의 사용 실적과 원래 목적의 달성을 구별하라고 권하려고'
 bad=[option('사업의 성과가 입증됐음을 축하하려고','Whether는 성과 판단이 남았음을 보여 준다.',11),option('참여 신청 방법을 안내하려고','참가 절차는 제시되지 않았다.',8),option('사업 목표를 이용 횟수 증가로 바꾸도록 설득하려고','기존 목표와 이용 횟수를 구별하라는 글이다.',12),option('기록 수집을 전면 중단하라고 요구하려고','자료의 의미를 묻지 기록 자체를 금지하지 않는다.',4)]
 break
 case 4:
 prompt='요약문 빈칸 (A), (B)에 들어갈 말의 짝은?'
 lines.push('Summary · The project brought (A), but also involved (B).')
 right=gain+' / '+cost
 bad=[option(cost+' / '+gain,'but also involved 뒤에 놓일 부담과 이익의 위치가 바뀌었다.',2),option(gain+' / no additional burden',loss+'이 발생했다.',3),option('no observable benefit / '+cost,result+'을 놓쳤다.',3),option('a larger budget / greater public support','예산과 지지율은 글에서 확인할 수 없다.',8)]
 break
 case 5:
 lines.push('A second trial is now being planned.')
 prompt='문맥상 may lead to와 바꾸어 쓰기에 가장 적절한 것은?'
 right='could bring about'
 bad=[option('will certainly produce','가능성을 확정했다.',11),option('is entirely caused by','결과를 원인으로 바꿨다.',6),option('is unlikely ever to allow','가능성을 열어 둔 문장을 부정 쪽으로 바꿨다.',2),option('is designed solely to prevent','기대 결과를 방지 대상으로 바꿨다.',12)]
 break
 case 6:{
 prompt='첫 문단 뒤에 이어질 세 단락의 순서는?'
 let seq=[start+' This was the first day of the trial.',f.lines[1]+' These were the only weeks covered by the team’s log.', 'Beyond those recorded weeks, there was no follow-up. A longer study would be needed to judge lasting effects.']
 const orders=['ABC','ACB','BAC','BCA','CAB','CBA'],order=orders[(j+n)%6]
 lines=[why+' A report described the trial in chronological order.',...[...'ABC'].map((label,l)=>'('+label+') '+seq[order.indexOf(label)])]
 key=1+'ABC'.indexOf(order[2]);right=[...order].join(' → ')
 bad=mix(orders.filter(x=>x!==order)).slice(0,4).map(o=>option([...o].join(' → '),o[0]!==order[0]?'첫날의 조치를 담은 '+order[0]+'가 먼저 와야 한다.':'those recorded weeks가 '+order[1]+'의 관찰 기간을 받는다.',6))
 explain='첫날의 조치 → 첫 관찰 기간 → 그 이후 자료 부재 순서다. '+reason
 break}
 case 7:
 lines.push('The final report credited each contributor separately.')
 prompt='본문에서 They가 가리키는 대상은?'
 right=team;bad=[option('the student panel','이들은 제안자다.',7),option('the independent reviewers','평가자는 실행 뒤 등장한다.',7),option('the panel and reviewers together','두 주체 모두 실행자로 언급되지 않았다.',7),option('all three groups','실행 주체는 by 뒤에 한정되어 있다.',5)]
 explain='carried out by '+team+' 바로 뒤에 실제 실행한 행동이 이어진다.'
 break
 case 8:{
 prompt='주어진 문장이 들어갈 위치로 가장 적절한 곳은?'
 const inserted='This apparent improvement, however, needs to be interpreted with care.'
 const before=['The project began with a practical difficulty.',why,start,'The team then collected its first set of figures.'].slice(-(1+n%4))
 if(!before.includes(start))before[0]=start
 const facts=[...before,f.lines[1]]
 const after=['The reason for caution is a change in how the outcome was measured.','The earlier and later figures were collected using different rules.','A common standard is needed before a comparison can be made.','Until then, any judgment should remain tentative.','A new report is planned.']
 const spot=facts.length
 const body=[...facts,...after.slice(0,6-spot)]
 lines=['삽입문 · '+inserted,...body.map((s,i)=>i?nums[i-1]+' '+s:s)]
 key=spot;right=nums[spot-1]
 bad=[0,1,2,3,4].filter(i=>i!==spot-1).map(i=>option(nums[i],i<spot-1?'아직 this apparent improvement가 가리킬 개선 수치가 나오지 않았다.':'주의가 필요한 이유가 이미 나왔다. 그 이유 직전에 넣어야 한다.',3))
 explain='개선 보고와 The reason for caution 사이에서 this apparent improvement를 받아 주의가 필요하다고 전환한다.'
 break}
 case 9:
 prompt='다음 글의 요지로 가장 적절한 것은?'
 lines.push(end);right=short;bad=meaningOpts(11);bad[0]=option(l[8],reason,2);break
 }
 }
 const correct=(+positions[((n+a*3)%10)*10+pos]+Math.floor(n/10)+a)%5
 const options=mix(bad);options.splice(correct,0,option(right,explain,-1))
 const evidenceTask=a===9&&k===8?'삽입문에서 가리키는 개선 결과를 찾으세요.':a===9&&k===6?'후속 기록의 한계를 밝힌 단락을 고르세요.':a===6?'◆ 부분을 다시 확인하세요.':signal+' 표현이 포함된 근거를 찾으세요.'
 return {k,name,lines,key,prompt,cue,tip,plain,options,correct,evidenceTask,skill,gloss,concept}
}
function methodTitle(s){return s.replace(/\b[a-z]/g,c=>c.toUpperCase())}
