let soundContext,playing
function offlineVoice(text){
 const clip=contextVoices[text]||voices92[text.replace(/[\[\]]/g,'').trim()]
 if(!clip)return false
 soundContext??=new (window.AudioContext||window.webkitAudioContext)()
 soundContext.resume().catch(()=>notify('기기에서 음성 재생을 허용해 주세요.'))
 if(playing)playing.stop()
 const bytes=atob(clip),buffer=soundContext.createBuffer(1,bytes.length*2,16000)
 const data=buffer.getChannelData(0),scale=[.9,.9,.9,.9,1.2,1.5,1.8,2.2]
 let prev=0,step=32
 for(let j=0;j<data.length;j++){
 let code=(bytes.charCodeAt(j>>1)>>((j&1)*4))&15,n=code&7
 prev+=(code&8?-1:1)*Math.floor((n+.5)*step)
 data[j]=prev/32768
 step=Math.min(8192,Math.max(4,Math.floor(step*scale[n])))
 }
 let source=playing=soundContext.createBufferSource()
 source.playbackRate.value=voicePref.speed;source.buffer=buffer;source.connect(soundContext.destination)
 source.onended=()=>{if(playing===source)playing=null}
 source.start()
 return true
}

