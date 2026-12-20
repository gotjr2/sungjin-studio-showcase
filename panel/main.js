const {inspectCaptions,exampleSRT,explain}=require('./audit.js');
const el=k=>document.getElementById(k);
let en=false,src='';
function render(){
 try{el('result').textContent=src?explain(inspectCaptions(src,Number(el('limit').value)),en):(en?'Select a UTF-8 SRT.':'UTF-8 SRT를 선택하세요.')}
 catch{el('result').textContent='1–80 char/s · 2 MB · 10,000 cues'}
}
el('sample').onclick=()=>{src=exampleSRT;render()};
el('language').onclick=()=>{en=!en;el('language').textContent=en?'한국어':'English';render()};
el('limit').onchange=render;
el('pick').onclick=async()=>{
 try{const f=await require('uxp').storage.localFileSystem.getFileForOpening({types:['srt']});
 if(!f)return;src=await f.read();if(src.includes('\uFFFD'))throw Error();render()}
 catch{src='';el('result').textContent='UTF-8 SRT 파일 확인 · Check file'}
};
