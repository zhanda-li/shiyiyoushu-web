import {telemetryHeaders} from './persistence.js';
import {apiFetch} from '../web-service.js';
let recording=null;
export function stopRecording(){if(recording)recording.finish(false);}
export async function listenLocal(ctx){
 if(recording){recording.finish(true);return;}
 const button=document.querySelector('#voice-listen'),hint=document.querySelector('#voice-hint');
 if(!navigator.mediaDevices?.getUserMedia){hint.textContent='当前设备的麦克风需要安全连接或原生应用。';return;}
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const audio=new (window.AudioContext||window.webkitAudioContext)(),source=audio.createMediaStreamSource(stream),processor=audio.createScriptProcessor(4096,1,1),chunks=[];
  let length=0,lastSpoken=Date.now(),heard=false,ended=false;
  const started=Date.now();
  const finish=async send=>{
   if(ended)return;ended=true;recording=null;processor.disconnect();source.disconnect();stream.getTracks().forEach(t=>t.stop());await audio.close();
   if(button.isConnected){button.classList.remove('listening');button.innerHTML='◉ <span>说话</span>';}
   if(!send||!length){hint.textContent='点击说话开始录音。';return;}
   hint.textContent='正在识别你的声音…';
   try{const all=new Float32Array(length);let cursor=0;for(const c of chunks){all.set(c,cursor);cursor+=c.length;}
    const ratio=audio.sampleRate/16000,count=Math.floor(all.length/ratio),pcm=new Int16Array(count);
    for(let i=0;i<count;i++){let start=Math.floor(i*ratio),end=Math.min(all.length,Math.floor((i+1)*ratio)),sum=0;for(let j=start;j<end;j++)sum+=all[j];const value=sum/Math.max(1,end-start);pcm[i]=Math.round(Math.max(-1,Math.min(1,value))*32767);}
    const response=await apiFetch('/api/asr',{method:'POST',headers:{...telemetryHeaders(),'Content-Type':'application/octet-stream'},body:pcm.buffer});
    if(!response.ok)throw Error();const result=await response.json();if(result.text?.trim()){hint.textContent='识别完成';const input=document.querySelector('#assistant-question');if(input)input.value=result.text;ctx.ask(result.text,true);}else hint.textContent='没有听清，请再说一次。';
   }catch{hint.textContent='识别暂不可用，请重试或输入文字。';}
  };
  recording={finish};button.classList.add('listening');button.innerHTML='◉ <span>正在听</span>';hint.textContent='请说出问题，停顿后自动识别，也可再次点击结束。';
  processor.onaudioprocess=event=>{const data=event.inputBuffer.getChannelData(0);const copy=new Float32Array(data);chunks.push(copy);length+=copy.length;let sum=0;for(let i=0;i<data.length;i++)sum+=data[i]*data[i];const rms=Math.sqrt(sum/data.length);if(rms>.015){heard=true;lastSpoken=Date.now();}if((heard&&Date.now()-lastSpoken>1200)||Date.now()-started>12000)finish(true);};
  source.connect(processor);processor.connect(audio.destination);
 }catch{hint.textContent='麦克风权限不可用，可继续文字交流。';}
}
