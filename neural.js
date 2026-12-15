// Isolate the optional online model loader from the app and student profiles.
let narrator,voiceJob=0
const neuralNames={af_heart:'미국 · Heart',am_michael:'미국 · Michael',bf_emma:'영국 · Emma',bm_george:'영국 · George'}
let narrationQueue=[]
function modelSpeak(text,voice,continuing=false){
 if(!continuing){
 narrationQueue=splitEnglish(text.replace(/[\[\]]/g,'').replace(/_{3,}/g,' blank ').replace(/\([ABC①②③④⑤]\)/g,' ')).filter(s=>/[a-z]/i.test(s))
 text=narrationQueue.shift()||text
 }
 const job=++voiceJob
 soundContext??=new (window.AudioContext||window.webkitAudioContext)()
 soundContext.resume()
 const send=()=>narrator.contentWindow.postMessage({text,voice,speed:voicePref.speed,job},'*')
 if(!continuing)notify('영어 음성 준비 중 · 첫 실행에는 시간이 걸립니다.')
 if(narrator)return send()
 narrator=document.createElement('iframe')
 narrator.hidden=true
 narrator.setAttribute('sandbox','allow-scripts')
 narrator.srcdoc=`<script>
 Object.defineProperty(globalThis,'caches',{value:{open:async()=>({match:async()=>undefined,put:async()=>{}})}})
 let loading
 onmessage=async({data:{text,voice,speed,job}})=>{
 try{
 loading??=import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js').then(({KokoroTTS})=>KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm'}))
 const model=await loading
 const audio=await model.generate(text,{voice,speed})
 parent.postMessage({job,pcm:audio.audio,rate:audio.sampling_rate},'*',[audio.audio.buffer])
 }catch(e){loading=null;parent.postMessage({job,error:String(e)},'*')}
 }
 <\/script>`
 narrator.onload=send
 document.body.append(narrator)
}
addEventListener('message',e=>{
 if(!narrator||e.source!==narrator.contentWindow||e.data?.job!==voiceJob)return
 const {error,pcm,rate,job}=e.data
 if(error||!pcm?.length){
 console.warn('Voice',error)
 notify('고음질 음성을 불러오지 못했습니다. 기본 음성으로 전환합니다.')
 voicePref.name=''
 const el=$('voiceSelect');if(el)el.value=''
 if(voicePref.last)speak(voicePref.last)
 return
 }
 const buf=soundContext.createBuffer(1,pcm.length,rate||24000)
 buf.copyToChannel(pcm,0)
 const source=playing=soundContext.createBufferSource()
 source.buffer=buf;source.connect(soundContext.destination)
 source.onended=()=>{if(playing===source)playing=null;if(job===voiceJob&&narrationQueue.length)modelSpeak(narrationQueue.shift(),voicePref.name,true)}
 source.start();notify('고음질 영어 재생 중')
})



