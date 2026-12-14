// Local neural speech. Lili model: https://huggingface.co/rhasspy/piper-voices/tree/main/sk/sk_SK/lili/medium (dataset CC0).
// The pinned MIT browser library uses ONNX/WebAssembly and OPFS. No TTS API or key.
let runtime=null,busy=false;
self.onmessage=async({data:x})=>{
 if(x?.type!=="synthesize"||busy||typeof x.id!=="number"||typeof x.text!=="string"||!x.text.trim()||x.text.length>2000)return;
 busy=true;const id=x.id;const report=(type,more={})=>self.postMessage({type,id,...more});
 try{
  report("stage",{message:"Načítavam neurónový hlas Lili…"});
  runtime??=await import("https://esm.sh/@mintplex-labs/piper-tts-web@1.0.3?deps=onnxruntime-web@1.18.0");
  if(typeof runtime.predict!=="function")throw Error("Chýba modul hlasového modelu.");
  const wav=await runtime.predict({voiceId:"sk_SK-lili-medium",text:x.text},p=>{const loaded=Number(p?.loaded),total=Number(p?.total);if(total>0&&Number.isFinite(loaded))report("progress",{percent:Math.min(100,Math.round(100*loaded/total))});});
  if(!(wav instanceof Blob)||wav.size<44||wav.size>18000000)throw Error("Neplatný zvukový súbor.");
  const b=await wav.arrayBuffer(),bytes=new Uint8Array(b);
  if(String.fromCharCode(...bytes.slice(0,4))!=="RIFF"||String.fromCharCode(...bytes.slice(8,12))!=="WAVE")throw Error("Neplatný formát WAV.");
  self.postMessage({type:"wav",id,wav:b},[b]);
 }catch(e){report("error",{message:String(e?.message||e).slice(0,160)});runtime=null}
 finally{busy=false}
};