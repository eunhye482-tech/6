// A4 pages rendered locally with the browser's Hangul fonts.
function encodePages(pages){
 let chunks=[],size=0,offsets=[0],enc=new TextEncoder()
 function add(x){let bytes=typeof x==='string'?enc.encode(x):x;chunks.push(bytes);size+=bytes.length}
 function obj(id,body,bytes){offsets[id]=size;add(id+' 0 obj\n'+body);if(bytes){add('\nstream\n');add(bytes);add('\nendstream')}add('\nendobj\n')}
 add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>')
 pages.forEach((bytes,i)=>{
 let id=3+i*3,stream='q 595.28 0 0 841.89 0 0 cm /Img Do Q'
 obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Img '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>')
 obj(id+1,'<< /Type /XObject /Subtype /Image /Width 1588 /Height 2246 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>',bytes)
 obj(id+2,'<< /Length '+stream.length+' >>',enc.encode(stream))
 })
 let off=size;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'))
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+off+'\n%%EOF')
 return new Blob(chunks,{type:'application/pdf'})
}
async function downloadPDF(part,d=1){
 if(d===1?!done():areas.some((_,a)=>sectionCount(d,a)<10))return
 notify('PDF를 만들고 있습니다.')
 try{
 const canvas=document.createElement('canvas');canvas.width=1588;canvas.height=2246
 const ctx=canvas.getContext('2d'),pages=[],rs=main(),wrong=errors(),day=d===1?rs.at(-1).day:areas.flatMap((_,a)=>sectionRecords(d,a)).map(r=>r.day).sort().at(-1),name=u.name
 ctx.scale(2,2)
 let title='',y=0
 const font=(n,b=false)=>ctx.font=(b?'bold ':'')+n+'px "Malgun Gothic","Apple SD Gothic Neo",Arial,sans-serif'
 function line(t,h,n=15,b=false,col='#1c322c'){font(n,b);ctx.fillStyle=col;ctx.fillText(t,54,y);y+=h}
 function save(){if(!y)return
 y=1080;line('ENGLISH 92     /     '+dayName(d)+'      •      '+name+'      /      '+day+'                                                '+(pages.length+1),0,13)
 pages.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.94).split(',')[1]),c=>c.charCodeAt(0)))}
 function page(t=title){save();title=t;ctx.fillStyle='#fff';ctx.fillRect(0,0,794,1123);y=70;line(t,44,25,true,'#086353')}
 function wrap(t,n,b){
 font(n,b);let out=[],s=''
 for(let w of t.split(' ')){if(ctx.measureText(s+w).width>678){out.push(s);s=''}s+=w+' '}
 if(s)out.push(s);return out}
 function block(label,rows,space=0,n=15){
 let ls=rows.flatMap(t=>wrap(t,n,false)),h=n+7
 if(y+36+ls.length*h+space>1040&&y>120)page()
 line(label,28,17,true,'#076552')
 for(let t of ls){if(y>1035)page();line(t,h,n)}
 y+=space+8;ctx.fillStyle='#cfdbd6';ctx.fillRect(54,y-10,686,1);y+=17
 }
 if(d>1)dailyPages(d,part,page,block)
 else{
 if(!part){
 page('01   오늘의 학습 결과')
 block(name+'   /   DAY 001   /   '+day,['첫 시도 '+rate(rs)+'     힌트 후 '+rate(wrong,r=>r.ok)+'     최종 '+rate(rs,r=>r.ok)+'     본 학습 '+duration(rs.reduce((n,r)=>n+r.seconds,0))])
 let by=areas.map((t,i)=>rs.filter(r=>bank[r.i].a===i))
 block('영역별 결과    /    첫 시도 · 최종',areas.map((t,i)=>pad(i+1)+'    '+t+'     '+rate(by[i])+'   /   '+rate(by[i],r=>r.ok)))
 block('취약 영역',by.map((a,i)=>[areas[i],a.filter(miss).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([t,n])=>t+'    첫 시도 오답 '+n+'개').concat(wrong.length?[]:['첫 시도 오답 없음']))
 block('오답 유형별 문항 수',counts(rs).map(([t,n])=>t+'  '+n+'   '+rules[traps.indexOf(t)]).concat(wrong.length?[]:['없음']))
 }
 if(!part||part===1){
 page('02   오늘의 단어장     /     ★ 첫 시도 오답')
 glossary.forEach((w,i)=>block((wrong.some(r=>r.i===(i<20?i:i+10))?'★ ':'')+w[0]+'    /'+w[1]+'/    '+w[2]+' · '+w[3],['문맥 뜻   '+w[4],w[9].replace('___',w[0]),w[10],'구별   '+w.slice(5,9).filter(Boolean).join('  ·  ')]))
 }
 if(!part||part===2){
 page('03   핵심 개념')
 concepts.forEach((c,i)=>block(pad(i+1)+'   '+c[0]+'    /    '+c[1]+' = '+c[2],[c[4],models[i],'선택지 판단    '+cues[i]+'    /    '+grounds[i]]))
 }
 if(!part||part===3){
 page('04   개인 맞춤 오답노트')
 if(!wrong.length)block('첫 시도 전 문항 정답',['틀린 문제가 없습니다.'])
 for(let r of wrong){let q=bank[r.i]
 block('Q'+(r.i+1)+'   '+areas[q.a]+'    /    '+q.key,[q.prompt,q.p,'내 오답   '+r.tries.filter(j=>j!==q.correct).map(j=>nums[j]+' '+q.opts[j][0]).join(' / '),'원인   '+[...new Set(r.codes.map(c=>traps[c]))].join(' · '),'정답   '+nums[q.correct]+'    근거   '+q.why,...q.opts.map(([t,c,reason],j)=>nums[j]+' '+t+'    '+(c<0?'정답':reason)),'다시 풀기     답 ______      근거를 내 말로 적어 보세요.'],55,14)
 if(pages.length%5===0)await new Promise(r=>setTimeout(r,0))}
 }
 if(!part||part===4){
 let ids=[...new Set(wrong.map(r=>r.i<20?r.i:20+r.i%10))],test=(ids.length?ids:[0,1,11,21,26]).map(i=>make(i,2))
 page('05   복습 시험지')
 test.forEach((q,i)=>block((i+1)+'.  '+q.prompt,[q.p,q.opts.map(([t],j)=>nums[j]+' '+t).join('     '),'답 ______     판단 근거 __________________________________________'],14))
 page('05   복습 시험지   /   정답과 해설')
 test.forEach((q,i)=>block((i+1)+'.   '+nums[q.correct]+'  '+q.opts[q.correct][0],[q.why,...q.opts.map(([t,c,reason],j)=>c<0?'':nums[j]+' '+t+' · '+reason)],0,13))
 if(test.length>3){page('05   정답과 해설   /   최종 확인');test.forEach((q,i)=>{let lines=wrap((i+1)+'. '+nums[q.correct]+' '+q.opts[q.correct][0]+'   ·   '+q.why,13,false);if(y+lines.length*17>1040)page();lines.forEach(t=>line(t,17,13));y+=6})}
 }
 }
 save();let url=URL.createObjectURL(encodePages(pages)),a=document.createElement('a');a.href=url;a.download='ENGLISH92_'+dayName(d).replace(' ','')+'_'+['통합','단어장','개념','오답','시험'][part]+'_'+day+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);notify('PDF 생성 완료 · '+pages.length+'쪽')
 }catch(e){notify('PDF 생성 오류 · '+e.message);console.error(e)}
}

