'use strict';
function inspectCaptions(source,limit){
 if(!Number.isInteger(limit)||limit<1||limit>80)throw Error('1–80');
 if(source.length>2000000)throw Error('2 MB');
 const blocks=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim().split(/\n[ \t]*\n+/);
 if(!source.trim()||blocks.length>10000)throw Error('1–10,000');
 const rows=blocks.map((b,i)=>{
  const lines=b.trim().split('\n');if(/^\d+$/.test(lines[0].trim()))lines.shift();
  const line=lines.shift()||'',m=line.trim().match(/^(\d{2,3}):([0-5]\d):([0-5]\d)[,.](\d{3})\s*-->\s*(\d{2,3}):([0-5]\d):([0-5]\d)[,.](\d{3})$/);
  const r={n:i+1,flags:[]};if(!m){r.flags.push('format');return r}
  const time=k=>((Number(m[k])*60+Number(m[k+1]))*60+Number(m[k+2]))*1000+Number(m[k+3]);
  const start=time(1),end=time(5);
  if(end<=start){r.flags.push('duration');return r}
  const text=lines.join(' ').normalize().replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();
  const speed=Array.from(text).length*1000/(end-start);
  if(!text)r.flags.push('empty');else if(speed>limit)r.flags.push('fast');
  return {...r,start,end,speed:Math.round(speed*10)/10};
 });
 const valid=rows.filter(r=>r.start!==undefined);
 valid.forEach((r,i)=>{if(i&&valid[i-1].start>r.start)r.flags.push('order')});
 let active=null;
 for(const r of valid.sort((a,b)=>a.start-b.start||a.n-b.n)){
  if(active&&r.start<active.end){if(!active.flags.includes('overlap'))active.flags.push('overlap');r.flags.push('overlap')}
  if(!active||r.end>active.end)active=r;
 }
 return rows;
}
const exampleSRT='1\n00:00:01,000 --> 00:00:03,000\n산 너머 첫빛이 번진다\n\n2\n00:00:02,800 --> 00:00:03,300\n어느새 아침이 밝았다\n\n3\n00:00:04,000 --> 00:00:06,000\n새로운 하루';
function explain(rows,en){
 const labels=en?{format:'Timestamp format',duration:'End before or at start',empty:'Empty',fast:'Reading speed',order:'Out of order',overlap:'Overlap'}:{format:'시간 형식',duration:'종료점 오류',empty:'빈 문안',fast:'읽기 속도',order:'순서',overlap:'겹침'};
 const flagged=rows.filter(r=>r.flags.length);
 return [en?flagged.length+' of '+rows.length+' cues flagged':rows.length+'개 중 '+flagged.length+'개 확인 필요',...flagged.slice(0,100).map(r=>'#'+r.n+'    '+r.flags.map(k=>labels[k]).join(' · ')+(r.speed===undefined?'':'    '+r.speed+' '+(en?'char/s':'자/초'))),flagged.length>100?(en?'First 100 shown':'앞 100건만 표시'):''].join('\n');
}
if(typeof module!=='undefined')module.exports={inspectCaptions,exampleSRT,explain};
