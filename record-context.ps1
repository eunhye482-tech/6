$ErrorActionPreference='Stop'
$voice=New-Object -ComObject SAPI.SpVoice
$voice.Voice=($voice.GetVoices() | Where-Object {$_.GetDescription() -like '*Zira*'})
$voice.Rate=-1
$items=Get-Content -Raw -Encoding UTF8 checks/context-list.json | ConvertFrom-Json
for ($i=0;$i -lt $items.Count;$i++){
 $stream=New-Object -ComObject SAPI.SpFileStream
 $stream.Format.Type=18
 $stream.Open("$pwd/checks/context-audio/$i.wav",3,$false)
 $voice.AudioOutputStream=$stream
 $phrase=$items[$i]
 if($phrase -in @('compose','compound','complement','affect','address','recall','reject','map','last','ease','cover','raise','issue','check','draw','yield','reserve','interview')){$phrase="to $phrase"}
 [void]$voice.Speak(($phrase -replace '[①②③④⑤]',' '),16)
 $stream.Close()
}
Write-Output $items.Count

