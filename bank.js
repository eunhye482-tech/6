const areas='혼동 어휘 구별|문맥 속 의미 추론|한글 논리적 독해|구체적 사례의 추상화|바꿔 쓰기와 동일 의미|오답 선택지 분석|글의 논리적 구조|핵심 내용 추출과 압축|함축적 의미와 비유|모의고사 실전 독해'.split('|')
const prompts=['빈칸에 들어갈 단어로 가장 적절한 것은?','표시된 단어의 문맥상 의미로 가장 적절한 것은?','글에서 뒷받침되는 판단은?','사례를 가장 잘 설명하는 개념은?','원문과 의미가 가장 가까운 문장은?','화살표 뒤 선택지가 틀린 이유는?','마지막 문장이 앞 내용에 대해 하는 역할은?','글의 내용을 가장 잘 요약한 것은?','표시된 표현이 함축하는 의미는?']
const focus=['빈칸에 연결되는 대상과 행동을 먼저 짝지어 보세요.','표시된 단어를 가리고 앞뒤 상황으로 뜻을 추측하세요.','글이 실제로 말한 범위까지만 인정하세요.','사람과 사물의 이름을 지워도 남는 관계는 무엇인가요?','주체와 서술어를 짝짓고, 부정과 강도가 유지되는지 보세요.','두 문장에서 달라진 부분만 골라 비교하세요.','마지막 문장을 지우면 어떤 정보가 사라질까요?','세부를 지워도 남아야 할 두 가지 정보를 찾으세요.','비유 앞에서 실제로 일어난 일을 먼저 정리하세요.','질문이 요구하는 정보에 밑줄을 긋는다고 생각해 보세요.']
const cues='필수 요건과 충분한 보장을 구별하세요.|가능성의 정도를 나타내는 말을 찾으세요.|사건을 화살표로 이어 보세요.|누구까지 포함되는지 표시하세요.|행동마다 누가 했는지 적어 보세요.|방법 뒤에 숨은 목적을 찾아보세요.|예상과 실제가 갈라지는 지점을 찾으세요.|여러 세부를 묶는 공통점을 찾으세요.|관찰로 확인할 수 없는 것은 무엇인가요?|한쪽이 좋아질 때 다른 쪽은 어떤가요?'.split('|')
const special=['음은 맞는데 합주가 무너지는 사례가 개인 정확성만으로는 부족함을 보여 줍니다.','If는 길 상태를, may는 산책이 선택 사항임을 나타냅니다.','C의 둥지 틈 상실을 A의 this loss가 받고, A의 fewer birds를 B가 이어받습니다.','앱에 접근하지 못한 주민의 수요가 지도에서 빠지는 것이 핵심입니다.','배우들은 가만히 서 있고 바늘과 실로 솔기를 푸는 사람은 제작자입니다.','토요일 아침 한 시간을 내어 입구로 오라는 요청이 편지의 목적입니다.','고객 응대라는 부담 직후, 대화의 장점을 설명하기 직전이 전환점입니다.','지우고 바꾸는 과정은 process, 새 장면에 맞추는 것은 adapt입니다.','도서관과 교사라는 다른 변수를 맞추고 프로그램 여부만 비교하자고 합니다.','단일 품종 관리의 편리함과 혼합 재배의 질병 대응력을 함께 담아야 합니다.']
const positions='2410313024'+'4032112403'+'1342024130'+'3024114032'+'0143230214'+'4210323041'+'1203440312'+'2043131420'+'3410202143'+'0321441203'
function make(i,variant=0){
 const a=Math.floor(i/10), k=i%10,w=words[i],c=concepts[k]
 let prompt=prompts[a],p,ko,answer,bad,why,tip=cues[k],key=c[0],cue=focus[a]
 if(w){
 [p,ko]=variant===2?extra[i]:w.slice(9+variant*2);key=w[0];answer=a?w[4]:w[0]
 bad=w.slice(5,9).map(t=>{let [term,...rest]=t.split(' ');return [a?rest.join(' '):term,a,term+'의 ‘'+rest.join(' ')+'’ 의미로는 ‘'+w[4]+'’ 상황을 설명할 수 없습니다.']})
 why=w[0]+'은 여기서 ‘'+w[4]+'’의 뜻입니다. '+ko
 tip=!variant?wordClues[i]:'핵심 단서 · '+(p.match(/\S+(?: \S+){0,3}[.?!]$/)?.[0]||p)
 }else if(variant===1){
 let [text,claim,type,reason]=shifts[i-20],code=parseInt(type,16)
 p=text+' → '+claim;prompt=prompts[5];cue=focus[5];answer=diagnoses[code];ko=reason;why=claim+' → '+reason+'. '+rules[code]+'.'
 let others=Object.keys(diagnoses).map(Number).filter(n=>n!==code)
 bad=Array.from({length:4},(_,j)=>{let n=others[(i+3*j)%8];return [diagnoses[n],n,rules[n]+'. 이 문장에서 바뀐 부분은 '+traps[code]+'입니다. '+reason+'.']})
 }else{
 let [raw,right,...wrong]=variant?c.slice(5):readings[i-20]
 if(variant){prompt='다음 상황에서 타당한 판단은?';p=raw;ko=right;answer=wrong.shift();cue=focus[2]}
 else{if(raw.includes('@'))[prompt,raw]=raw.split('@');[p,ko]=raw.split('~');ko=ko||p;answer=right}
 why=variant?ko+" → "+answer:a===9?special[k]:grounds[i-20]
 bad=wrong.map((t,index)=>{let code=parseInt(t[0],16),label=t.slice(1)
 let note='‘'+label+'’'+(a===5&&!variant?'에 해당하는 변화가 없습니다. '+why:'에서 놓친 점 · '+rules[code]+'. '+why)
 if(!variant){
 note=objections[i-20][index]+'.'
 if(a===4&&[1,3].includes(code))code=14
 }
 if(!variant&&i===96)note=({'①':'아직 고객 응대라는 구체적인 부담이 나오지 않았습니다.','③':'이미 불만을 직접 듣는 이점이 등장했습니다.','④':'빠른 수정이라는 장점 뒤여서 단점에서 장점으로 넘어갈 시점을 지났습니다.','⑤':'손잡이 수정 사례와 그 결과 사이를 끊습니다.'})[label]
 if(!variant&&i===92)note=label.startsWith('A')?'this loss가 가리키는 C의 틈 상실이 먼저 필요합니다.':'B의 fewer birds는 A의 둥지 감소 뒤에 와야 합니다.'
 return [label,code,note]})
 }
 let correct=(+positions[i]+variant*3)%5
 for(let j=3;j>0;j--){let h=(i*17+j*7+variant)%(j+1);[bad[j],bad[h]]=[bad[h],bad[j]]}
 bad.splice(correct,0,[answer,-1,why])
 let sentences=p.split(/(?<=[.?!])\s+|(?=\([ABC]\) )| → /).filter(Boolean)
 let evidence=sentences.length-1
 if(!variant&&[24,38,74].includes(i))evidence=1
 if(!variant&&[80,82,85,87,89].includes(i))evidence=0
 if(!variant&&a===5)evidence=0
 if(!variant&&a===9)evidence=[2,2,3,2,3,2,2,2,2,3][k]
 if(variant===1&&!w)evidence=Math.max(0,sentences.length-2)
 if(w)evidence=Math.max(0,sentences.findIndex(s=>s.includes('___')||s.includes('[')))
 return {i,a,k,key,p,ko,why,prompt,opts:bad,correct,tip,cue,sentences,evidence}
}
const bank=Array.from({length:100},(_,i)=>make(i))
