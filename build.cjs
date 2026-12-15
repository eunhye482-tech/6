const fs=require('node:fs')
const read=f=>fs.readFileSync(f,'utf8').trim()
// Serve the app at the Pages root without blocking on offline audio.
function versioned(file){
 return file+'?v='+require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex').slice(0,10)
}
fs.writeFileSync('index.html',read('english92.html')
 .replace(/<script src="((?:context-)?voices\.js)">/g,'<script defer src="$1">')
 .replace(/(src|href)="([\w-]+\.(?:css|js))"/g,(_,attr,file)=>attr+'="'+versioned(file)+'"')+'\n')
const css=read('style.css').replaceAll('land.svg','data:image/svg+xml;base64,'+fs.readFileSync('land.svg').toString('base64'))
const file=read('english92.html').replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>\n'+read(f)+'\n</script>')
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/ENGLISH92.html',file)
const plans=eval(read('plan-data.js')+';planDays')
const rows=[['학습일','번호','중심 표현','문맥 뜻','비교 표현','비교 뜻','연계 학습일']]
for(const [i,items] of plans.entries()){
 if(items.length!==10)throw Error(i)
 items.forEach(({target:t,compare:c,link},j)=>{
 if(!plans[link-1].some(x=>x.target.phrase===c.phrase)||!t.meaning||!c.meaning)throw Error(t.phrase)
 rows.push([i+1,j+1,t.phrase,t.meaning,c.phrase,c.meaning,link])
 })
}
if(new Set(rows.slice(1).map(r=>r[2])).size!==500)throw Error('duplicate')
fs.writeFileSync('dist/DAY001-050.csv','\ufeff'+rows.map(r=>r.join(',')).join('\r\n'))

