const fs=require('fs')
const sounds={},keys=JSON.parse(fs.readFileSync('checks/context-list.json'))
for(let [i,text] of keys.entries()){
 const bytes=fs.readFileSync('checks/context-audio/'+i+'.wav')
 const data=new Int16Array(bytes.buffer,bytes.byteOffset+46,(bytes.length-46)/2)
 let end=data.length-1
 while(end&&Math.abs(data[end])<70)end--
 if(end<1000)throw Error(i)
 const packed=Buffer.alloc(Math.ceil(Math.min(end+1400,data.length)/2))
 let prev=0,step=32
 for(let j=0;j<packed.length*2;j++){
 let diff=(data[j]||0)-prev,n=Math.min(7,Math.floor(Math.abs(diff)/step))
 packed[j>>1]|=(n+(diff<0?8:0))<<((j&1)*4)
 prev+=(diff<0?-1:1)*Math.floor((n+.5)*step)
 step=Math.min(8192,Math.max(4,Math.floor(step*[.9,.9,.9,.9,1.2,1.5,1.8,2.2][n])))
 }
 sounds[text]=packed.toString('base64')
}
fs.writeFileSync('context-voices.js','const contextVoices='+JSON.stringify(sounds))

