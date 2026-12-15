// A4 pages rendered locally with the browser's Hangul fonts.
function encodePages(pages){
 let chunks=[],size=0,offsets=[0],enc=new TextEncoder()
 function add(x){let bytes=typeof x==='string'?enc.encode(x):x;chunks.push(bytes);size+=bytes.length}
 function obj(id,body,bytes){offsets[id]=size;add(id+' 0 obj\n'+body);if(bytes){add('\nstream\n');add(bytes);add('\nendstream')}add('\nendobj\n')}
 add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>')
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>')
 pages.forEach((bytes,i)=>{
 if(bytes[0]!==255||bytes[1]!==216)throw Error('페이지 변환 실패');let id=3+i*3,stream='q 595.28 0 0 841.89 0 0 cm /Img Do Q'
 obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Img '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>')
 obj(id+1,'<< /Type /XObject /Subtype /Image /Width 1191 /Height 1685 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>',bytes)
 obj(id+2,'<< /Length '+stream.length+' >>',enc.encode(stream))
 })
 let off=size;add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
 offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'))
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+off+'\n%%EOF')
 return new Blob(chunks,{type:'application/pdf'})
}
async function downloadPDF(part,d=1){
 const records=new Map(sheet(d));if(!records.size)return
 if(document.querySelector('.pdfBusy'))return
 const busy=document.createElement('dialog')
 busy.className='voiceDialog pdfBusy';busy.textContent='PDF를 만들고 있어요. 잠시만 기다려 주세요.'
 busy.oncancel=e=>e.preventDefault()
 document.body.append(busy);busy.showModal()
 try{
 const canvas=document.createElement('canvas');canvas.width=1191;canvas.height=1685
 const ctx=canvas.getContext('2d'),pages=[],day=date(),name=u.name
 ctx.scale(1.5,1.5)
 let title='',y=0
 const font=(n,b=false)=>ctx.font=(b?'bold ':'')+n+'px "Malgun Gothic","Apple SD Gothic Neo",Arial,sans-serif'
 function line(t,h,n=15,b=false,col='#1c322c'){font(n,b);ctx.fillStyle=col;ctx.fillText(t,54,y);y+=h}
 function save(){if(!y)return
 y=1080;line('ENGLISH 92     /     '+dayName(d)+'      •      '+name+'      /      '+day+'                                                '+(pages.length+1),0,13)
 pages.push(Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.86).split(',')[1]),c=>c.charCodeAt(0)))}
 function page(t=title){save();title=t;ctx.fillStyle='#fff';ctx.fillRect(0,0,794,1123);y=70;line(t,44,25,true,'#086353')}
 function wrap(t,n,b){
 font(n,b);let out=[],s=''
 for(let w of t.split(' ')){if(ctx.measureText(s+w).width>678){out.push(s);s=''}s+=w+' '}
 if(s)out.push(s);return out}
 function block(label,rows,space=0,n=15){
 let ls=rows.flatMap(t=>wrap(t,n,false)),h=n+7
 if(y+36+ls.length*h+space>1040&&y>120)page()
 for(const row of wrap(label,17,true))line(row,28,17,true,'#076552')
 for(let t of ls){if(y>1035)page();line(t,h,n)}
 y+=space+8;ctx.fillStyle='#cfdbd6';ctx.fillRect(54,y-10,686,1);y+=17
 }
 await workbook(records,d,part,page,block)
 save();canvas.width=canvas.height=1;offerPdf(encodePages(pages),'English92_Day'+pad(d)+'_'+['All','Words','Concepts','Mistakes','Test'][part]+'_'+day+'.pdf',pages.length,records,d,part)
 }catch(e){notify('PDF 생성 오류 · '+e.message);console.error(e)}finally{busy.remove()}
}

async function workbook(records,d,part,page,block){
 const ids=[...records.keys()].sort((a,b)=>a-b),wrong=ids.filter(i=>records.get(i).missed)
 const title=id=>areas[Math.floor(id/10)]+'   '+(id%10+1)+'번'
 if(!part){
 page(dayName(d)+'   오늘 배운 내용')
 block(date()+'   /   '+ids.length+'문항 학습',['틀린 적이 있는 문제 '+wrong.length+'개   ·   ★ 오답 표시'])
 block('영역별 학습 문항과 오답',areas.map((t,a)=>t+'    '+ids.filter(i=>Math.floor(i/10)===a).length+'문항   /   오답 '+wrong.filter(i=>Math.floor(i/10)===a).length+'개'))
 }
 const selected=part===1?ids.filter(i=>i<20):part===2?ids.filter(i=>i>=20):part>=3?wrong:ids
 if(part===4){
 page('오답 복습 시험지')
 for(const id of selected){
 const q=exercise(d,id)
 block(title(id),[q.prompt,...q.lines,...q.options.map((x,j)=>nums[j]+' '+x.text),'내 답 ______    이유 ____________________________________'],15,14)
 }
 }
 let group=-1
 for(const id of selected){
 const a=Math.floor(id/10),q=exercise(d,id),r=records.get(id)
 if(group!==a){group=a;page((part===4?'정답과 해설   ':part===3?'오답노트   ':'')+pad(a+1)+'   '+areas[a])}
 const rows=[q.prompt,...q.parts.flatMap(([s,k])=>k?[s,...chunksFor(s,k).map(([en,ko])=>en+'  ›  '+ko),...(chunksFor(s,k).length>1?['문맥 풀이    '+k]:[])]:[s]),'내 선택 '+nums[r.choice]+'     정답 '+nums[q.correct]+' '+q.options[q.correct].text]
 if(d===1&&id<20){const w=words[id];rows.push(w[0]+'   /'+w[1]+'/   '+w[2]+'   '+w[3]+'   ·   '+w[4],w[11].replace('___',w[0]),w[12])}
 if(a>=2)rows.push(d===1?focus[a]:q.tip)
 rows.push(...q.options.map((x,i)=>(i===q.correct?'[정답] ':'')+nums[i]+' '+x.text+'   /   '+x.why))
 block((r.missed?'★ ':'')+title(id),rows,6,14)
 if(id%4===0)await new Promise(resolve=>setTimeout(resolve,0))
 }
}



