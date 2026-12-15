const voicePref={name:'',speed:1}
function englishVoices(){
 const score=v=>100*Number(/natural|premium|enhanced|neural|고급|자연/i.test(v.name))+20*Number(/en[-_]US/i.test(v.lang))+15*Number(/en[-_]GB/i.test(v.lang))+10*Number(/Aria|Jenny|Samantha|Google US English|Ava|Daniel/i.test(v.name))
 return (window.speechSynthesis?.getVoices()||[]).filter(v=>/^en[-_]/i.test(v.lang)).sort((a,b)=>score(b)-score(a))
}
function stopReading(){voiceJob++;
 window.speechSynthesis?.cancel()
 if(playing){playing.stop();playing=null}
}
function speak(text){
 stopReading()
 voicePref.last=text;if(neuralNames[voicePref.name])return modelSpeak(text,voicePref.name)
 const vs=englishVoices(),voice=vs.find(v=>v.voiceURI===voicePref.name)||vs[0]
 const fallback=()=>{if(!offlineVoice(text))notify('영어 음성을 사용할 수 없습니다. 기기에서 영어 음성을 추가해 주세요.')}
 if(!window.speechSynthesis)return fallback()
 const msg=new SpeechSynthesisUtterance(text.replace(/[\[\]]/g,'').replace(/_{3,}/g,' blank ').replace(/\([ABC①②③④⑤]\)/g,' '))
 msg.lang=voice?.lang||'en-US'
 if(voice)msg.voice=voice
 msg.rate=voicePref.speed
 msg.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))fallback()}
 speechSynthesis.speak(msg)
}
function voiceDialog(){
 const dialog=document.createElement('dialog')
 dialog.className='voiceDialog'
 document.body.append(dialog)
 dialog.innerHTML='<div class="row"><h2>영어 음성</h2>'+btn('닫기',"this.closest(\'dialog\').close()")+'</div><label>목소리<select id="voiceSelect"></select></label><label>속도<select id="voiceRate">'+[.8,.9,1,1.1,1.2].map(v=>'<option '+(v===voicePref.speed?'selected':'')+' value="'+v+'">'+v+'배</option>').join('')+'</select></label><p>고음질 음성은 첫 실행에 약 100MB를 내려받습니다. Wi-Fi에서 사용하세요. 기기에서 음성을 합성하며, 창을 닫으면 설정이 초기화됩니다.</p>'+btn('▷ 미리 듣기',"speak(\'She will compose an original score for the film.\')",'primary')
 const update=()=>{const vs=englishVoices(),el=$('voiceSelect');el.replaceChildren(new Option('자동 · '+(vs[0]?.name||'기본 미국 영어'),''),...Object.entries(neuralNames).map(([key,label])=>new Option(label+' · 고음질',key)),...vs.map(v=>new Option(v.lang+' · '+v.name,v.voiceURI)));el.value=voicePref.name}
 update()
 $('voiceSelect').onchange=e=>voicePref.name=e.target.value
 $('voiceRate').onchange=e=>voicePref.speed=+e.target.value
 window.speechSynthesis?.addEventListener('voiceschanged',update)
 dialog.onclose=()=>{stopReading();window.speechSynthesis?.removeEventListener('voiceschanged',update);dialog.remove()}
 dialog.showModal()
}

