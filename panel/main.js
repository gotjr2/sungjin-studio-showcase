const {inspectCaptions,exampleSRT,explain}=require('./audit.js');
const el=k=>document.getElementById(k);
let en=false,src='',after='',busy=false;
const fixed=exampleSRT.replace('02,800','03,000').replace('03,300','04,000');
const t=(a,b)=>en?b:a;
function render(){
 const out=el('result');
 if(!src){out.textContent=t('먼저 원본을 선택하세요.','Choose the original first.');return}
 try{
 const limit=Number(el('limit').value);
 const a=inspectCaptions(src,limit);
 if(!after){out.textContent=explain(a,en);return}
 const b=inspectCaptions(after,limit);
 const count=(rows,key)=>rows.filter(r=>key?r.flags.includes(key):r.flags.length).length;
 const labels=t(['확인 필요','겹침','속도','순서','시간 형식','종료점','빈 문안'],['Flagged','Overlap','Speed','Order','Format','Duration','Empty']);
 const lines=['','overlap','fast','order','format','duration','empty'].map((k,i)=>labels[i]+'   '+count(a,k)+' → '+count(b,k));
 out.textContent=[t('원본 → 수정본 (구간 수)','Before → after (cues)'),a.length+' → '+b.length,...lines,a.length!==b.length?t('구간 수 변경 확인 필요','Check changed cue count'):'',t('문안 일치 여부는 별도 확인하세요.','Check wording separately.'),t('수정본','After'),explain(b,en),t('원본','Before'),explain(a,en)].join('\n');
 }catch{out.textContent=t('입력 확인 · 초당 1~80자, 최대 2백만 문자, 1만 구간','Check inputs · 1–80 char/s, 2M characters, 10,000 cues')}
}
el('sample').onclick=()=>{if(!busy){src=exampleSRT;after='';render()}};
el('demo').onclick=()=>{if(!busy){src=exampleSRT;after=fixed;render()}};
el('language').onclick=()=>{en=!en;el('language').textContent=en?'한국어':'English';render()};
el('limit').onchange=render;
async function pick(second){
 if(busy)return;
 if(second&&!src){render();return}
 busy=true;
 try{
 const f=await require('uxp').storage.localFileSystem.getFileForOpening({types:['srt']});
 if(!f)return;
 const data=await f.read();
 if(!data.trim()||/[\uFFFD\u0000]/.test(data))throw Error();
 inspectCaptions(data,12);
 if(second)after=data;else{src=data;after=''}
 render();
 }catch{if(!second)src='';after='';el('result').textContent='UTF-8 SRT 파일 확인 · Check file'}
 finally{busy=false}
}
el('pick').onclick=()=>pick(false);
el('compare').onclick=()=>pick(true);
