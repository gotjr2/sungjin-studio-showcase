'use strict';
const Bench=(()=>{
 const pad=(n,l=2)=>String(n).padStart(l,'0');
 function need(ok,code){if(!ok)throw new Error(code)}
 function duration(text,rate,cps,minimum,gap){
  const chars=Array.from(text.normalize().replace(/\s+/gu,' ').trim()).length;
  need(chars>0&&chars<=5000,'text');
  const [n,d]=rate.split('/').map(Number);
  need([n,d,cps,minimum].every(Number.isFinite)&&n>0&&d>0&&cps>=1&&cps<=80&&minimum>=0&&minimum<=60,'rate');
  const frames=Math.ceil(Math.max(chars/cps,minimum)*n/d-1e-9);
  need(gap===null||Number.isSafeInteger(gap)&&gap>=0&&gap<=1000000,'room');
  return {chars,frames,seconds:frames*d/n,short:gap===null?null:Math.max(frames-gap,0)};
 }
 const day=df=>df?2589408:2592000;
 function encode(f,df){
  need(Number.isSafeInteger(f)&&f>=0&&f<day(df),'frame');
  const basis=f%17982;
  const v=f+(df?18*Math.floor(f/17982)+2*Math.max(0,Math.floor((basis-2)/1798)):0);
  return [Math.floor(v/108000),Math.floor(v/1800)%60,Math.floor(v/30)%60].map(x=>pad(x)).join(':')+(df?';':':')+pad(v%30);
 }
 function decode(s,df){
  const m=s.trim().match(/^(\d{2}):(\d{2}):(\d{2})([:;])(\d{2})$/);
  need(m&&m[4]===(df?';':':'),'syntax');
  const h=+m[1],min=+m[2],sec=+m[3],f=+m[5],t=h*60+min;
  need(h<24&&min<60&&sec<60&&f<30,'syntax');
  need(!(df&&min%10&&sec===0&&f<2),'skipped');
  return (t*60+sec)*30+f-(df?2*(t-Math.floor(t/10)):0);
 }
 function stamp(ms){
  return pad(Math.floor(ms/3600000))+':'+pad(Math.floor(ms/60000)%60)+':'+pad(Math.floor(ms/1000)%60)+','+pad(ms%1000,3);
 }
 function fix(source,trim=false){
  need(source.length<=2000000,'file');
  const bom=source.startsWith('\uFEFF')?'\uFEFF':'',nl=source.match(/\r\n|\r|\n/)?.[0]||'\n';
  need(!source.includes('\uFFFD')&&!source.includes('\0'),'file');
  const blocks=source.slice(bom.length).replace(/\r\n?/g,'\n').replace(/^\n+|\n+$/g,'').split(/\n[ \t]*\n(?:[ \t]*\n)*/);
  need(blocks.length<=10000,'file');
  const rows=blocks.map((block,i)=>{
   const lines=block.split('\n'),n=i+1;
   const id=/^\s*\d+\s*$/.test(lines[0])?lines.shift():'';
   const line=lines.shift()||'';
   const m=line.match(/^\s*(\d{1,3}):([0-5]\d):([0-5]\d)[.,](\d{1,3})\s*-->\s*(\d{1,3}):([0-5]\d):([0-5]\d)[.,](\d{1,3})\s*$/);
   need(m&&lines.join('').trim()&&!lines.some(x=>x.includes('-->')),'block:'+n);
   const time=k=>((+m[k]*60+ +m[k+1])*60+ +m[k+2])*1000+Number(m[k+3].padEnd(3,'0'));
   const start=time(1),end=time(5);
   need(start<end,'order:'+n);
   return {n,id,line,start,end,original:end,lines};
  });
  let overlaps=0,trims=0,changed=0,latest=-1;
  for(const [i,r] of rows.entries()){
   need(!i||r.start>=rows[i-1].start,'order:'+r.n);
   if(latest>r.start)overlaps++;
   latest=Math.max(latest,r.end);
   const next=rows[i+1];
   if(trim&&next&&r.end>next.start&&r.end-next.start<=200&&next.start-r.start>=500&&next.start>r.start&&(!i||rows[i-1].start!==r.start)){
    r.end=next.start;trims++;
   }
   r.after=stamp(r.start)+' --> '+stamp(r.end);
   if(r.after!==r.line||r.id!==String(r.n))changed++;
  }
  let remain=0;latest=-1;
  for(const r of rows){if(r.start<latest)remain++;latest=Math.max(latest,r.end)}
  return {rows,overlaps,trims,remain,changed,output:bom+rows.map(r=>[r.n,r.after,...r.lines].join(nl)).join(nl+nl)+nl};
 }
 return {encode,decode,day,duration,fix,stamp};
})();
if(typeof module!=='undefined')module.exports=Bench;
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),en=document.documentElement.lang==='en',t=(ko,english)=>en?english:ko;
 const err={text:t('문안을 입력하세요.','Enter a caption.'),rate:t('입력한 속도와 시간을 확인하세요.','Check speed and minimum duration.'),room:t('여유 프레임은 0 이상 정수입니다.','Available frames must be a nonnegative integer.'),frame:t('24시간 이내의 0 이상 정수 프레임만 입력하세요.','Enter a nonnegative integer frame within one timecode day.'),syntax:t('시각 범위 또는 구분자를 확인하세요. DF는 세미콜론, NDF는 콜론입니다.','Check the range and separator. Use a semicolon for DF and a colon for NDF.'),skipped:t('DF에서 사용하지 않는 프레임 번호입니다. 02부터 입력하세요.','Skipped DF label. Start at 02.'),file:t('UTF-8 SRT 최대 2MB, 10,000개를 지원합니다.','Use UTF-8 SRT up to 2 MB and 10,000 blocks.'),block:t('빈 문안, 누락된 구분선 또는 지원하지 않는 시간 형식입니다.','Empty text, missing separator or unsupported timestamp.'),order:t('시작 순서 또는 종료 시각을 확인하세요.','Check start order and positive duration.')};
 const msg=e=>{const [k,i]=e.message.split(':');return (i?'#'+i+' · ':'')+(err[k]||err.file)};
 if($('copy')){
  const calc=()=>{
   try{
    const g=$('room'),v=Bench.duration($('copy').value,$('fps').value,$('speed').valueAsNumber,$('minimum').valueAsNumber,g.value===''&&!g.validity.badInput?null:g.valueAsNumber);
    $('big').textContent=v.frames+' f';
    $('detail').textContent=v.chars+t('자 · ',' chars · ')+v.seconds.toFixed(3)+t('초',' s');
    $('hint').textContent=v.short===null?t('다음 컷까지 남은 프레임을 입력해 보세요.','Enter available frames to check the next cut.'):v.short?v.short+t('프레임 부족 · 문장을 줄이거나 분리하세요.',' frames short. Shorten or split the line.'):t('입력한 구간 안에 들어갑니다.','Fits within the available frames.');
    $('fill').style.width=(v.short===null?100:Math.min(100,100*g.valueAsNumber/v.frames))+'%';
   }catch(e){$('big').textContent='—';$('hint').textContent=msg(e);$('detail').textContent='';$('fill').style.width='0%'}
  };
  for(const id of ['copy','room','fps','speed','minimum'])$(id).oninput=calc;calc();
 }
 if($('frames')){
  function calc(from){
   try{
    const df=$('mode').value==='df',n=from==='tc'?Bench.decode($('tc').value,df):$('frames').valueAsNumber,label=Bench.encode(n,df);
    $('frames').value=n;$('tc').value=label;$('big').textContent=label;
    $('detail').textContent=n+' f · '+(n*1001/30000).toFixed(6)+' s';
    $('hint').textContent=t('경과 시간','Elapsed')+' · '+Bench.stamp(Math.round(n*1001/30));
   }catch(e){$('big').textContent='—';$('detail').textContent='';$('hint').textContent=msg(e)}
  }
  $('toTC').onclick=()=>calc('frames');$('toF').onclick=()=>calc('tc');$('mode').onchange=()=>calc('frames');
  for(const id of ['frames','tc'])$(id).oninput=()=>{$('big').textContent='—';$('detail').textContent='';$('hint').textContent=t('입력한 쪽의 변환 버튼을 누르세요.','Choose the button beside your input.')};
  calc('frames');
 }
 if($('srt')){
  let result=null,rev=0,original=null;
  const reset=()=>{rev++;result=null;$('download').disabled=true;$('big').textContent='—';$('detail').textContent='';$('hint').textContent='';$('diff').textContent=''};
  const preview=()=>{
   reset();
   try{
    const source=original??$('srt').value;
    if(new Blob([source]).size>2000000)throw Error('file');
    result=Bench.fix(source,$('trim').checked);
    $('big').textContent=result.changed+t('개 변경',' changed');
    $('detail').textContent=result.rows.length+t('개 중 종료점 단축 ',' cues · shortened ')+result.trims;
    $('hint').textContent=t('겹쳐 시작하는 자막 ','Cues starting in an overlap ')+result.overlaps+' → '+result.remain;
    $('diff').textContent=result.rows.filter(r=>String(r.n)!==r.id||r.line!==r.after).slice(0,50).map(r=>'#'+(r.id||'—')+'   '+r.line+'\n#'+r.n+'   '+r.after).join('\n\n')||t('시간과 번호 변경 없음','No timing or numbering changes');
    $('download').disabled=false;
   }catch(e){$('hint').textContent=msg(e)}
  };
  $('srt').oninput=()=>{original=null;$('pick').value='';reset()};$('trim').onchange=reset;$('preview').onclick=preview;
  $('pick').onchange=async()=>{
   const f=$('pick').files[0];if(!f)return;reset();const current=rev;original=null;$('srt').value='';
   try{if(f.size>2000000)throw Error('file');const str=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await f.arrayBuffer());if(current!==rev)return;original=str;$('srt').value=str;preview()}catch{if(current===rev)$('hint').textContent=err.file}
  };
  $('clear').onclick=()=>{reset();original=null;$('pick').value=$('srt').value='';$('trim').checked=false};
  $('download').onclick=()=>{if(!result)return;const a=document.createElement('a'),url=URL.createObjectURL(new Blob([result.output],{type:'application/x-subrip'}));a.href=url;a.download='captions-reviewed.srt';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000)};
  preview();
 }
}
