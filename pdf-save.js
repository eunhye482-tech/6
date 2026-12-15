// Use a real File for the share sheet. Keep the blob alive while the document is open.
function offerPdf(blob,filename,pages,records,d,part){
 const file=new File([blob],filename,{type:'application/pdf'})
 const link=URL.createObjectURL(file)
 const box=document.createElement('dialog')
 box.className='voiceDialog pdfSave'
 const canShare=!!navigator.share&&!!navigator.canShare?.({files:[file]})
 box.innerHTML='<div class="row"><h2>PDF 준비 완료</h2><button>닫기</button></div><p>'+filename+' · '+pages+'쪽 · '+(file.size/1048576).toFixed(1)+' MB</p><div class="actions"></div><p>'+(canShare?'공유 메뉴에서 ‘파일에 저장’을 선택하세요. ':'')+'파일이 열리지 않으면 인쇄로 PDF 저장을 눌러 주세요. iPad는 인쇄 미리보기를 두 손가락으로 펼친 뒤 공유 → 파일에 저장을 선택하세요.</p><p role="status"></p>'
 box.querySelector('button').onclick=()=>box.close()
 const controls=box.querySelector('.actions')
 if(canShare){
 const share=document.createElement('button')
 share.className='primary';share.textContent='공유 · 파일에 저장'
 share.onclick=async()=>{try{await navigator.share({files:[file]})}catch(e){if(e.name!=='AbortError')box.lastElementChild.textContent='공유가 지원되지 않습니다. 아래 PDF 열기 또는 다운로드를 사용하세요.'}}
 controls.append(share)
 }
 for(const download of [true,false]){
 const a=document.createElement('a')
 a.href=link;a.textContent=download?'PDF 다운로드':'PDF 열기'
 if(download)a.download=filename
 else{a.target='_blank';a.rel='noopener'}
 controls.append(a)
 }
 const printBtn=document.createElement('button')
 printBtn.textContent='인쇄로 PDF 저장'
 printBtn.onclick=()=>{box.close();printWorkbook(records,d,part)}
 controls.append(printBtn)
 box.onclose=()=>{box.remove();setTimeout(()=>URL.revokeObjectURL(link),300000)}
 document.body.append(box);box.showModal()
}

function printWorkbook(records,d,part){
 const panel=document.createElement('article')
 panel.id='printWorkbook'
 document.getElementById(panel.id)?.remove()
 function line(tag,text,parent=panel){
 const el=document.createElement(tag)
 el.textContent=text;parent.append(el)
 return el
 }
 document.body.append(panel)
 line('h1',dayName(d)+'   /   '+date()+'   /   '+u.name)
 workbook(records,d,part,t=>line('h2',t),(label,rows)=>{
 const group=line('section','')
 line('h3',label,group)
 for(const row of rows)line('p',row,group)
 }).then(()=>{window.print()}).catch(()=>notify('인쇄 창을 열 수 없습니다. PDF 다운로드를 이용하세요.'))
}
addEventListener('afterprint',()=>document.getElementById('printWorkbook')?.remove())

