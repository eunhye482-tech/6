const fs=require('fs')
const list=eval(['words','reading','transfer','grounds','lexicon','bank'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')+`;[...glossary.flatMap(w=>[w[0],w[9].replace('___',w[0])]),...bank.flatMap(q=>[q,make(q.i,1),make(q.i,2)]).flatMap(q=>[q.p.replace('___','blank'),q.p.replace('___',q.key)].map(s=>s.split('→')[0].replace(/^삽입문 /,'')))]`)
fs.mkdirSync('checks/audio',{recursive:true})
fs.writeFileSync('checks/list.json',JSON.stringify([...new Set(list.map(s=>s.replace(/[\\[\\]]/g,'').trim()).filter(s=>/[a-z]/i.test(s)&&!/[가-힣]/.test(s)))]))
