'use strict';
(()=>{
const el=id=>document.getElementById(id),en=document.documentElement.lang==='en';
const before=exampleSRT,after=before.replace('02,800','03,000').replace('03,300','04,000');
const text=before.split('\n\n').map(b=>b.split('\n')[2]);
const versions=[before,after].map(s=>inspectCaptions(s,12));
const names=en?['Dialogue','Reaction','Documentary']:['말자막','리액션','다큐멘터리'];
const tags=en?['Plain white text on a dark box for dialogue.','Yellow emphasis for a short reaction.','Left alignment and a mint rule for a location or time.']:['대화를 따라 읽도록 어두운 바탕에 흰 글자를 얹었습니다.','짧은 반응을 노란 글자로 강조합니다.','장소나 시간 설명은 왼쪽에 맞추고 민트색 선을 넣습니다.'];
function paint(){
 const ms=Number(el('clock').value),idx=Number(el('preset').value);
 el('now').textContent=(ms/1000).toFixed(2)+' s';
 el('note').textContent=names[idx]+' · '+tags[idx];
 versions.forEach((rows,i)=>{
 const box=el('cue'+i);
 box.className='cue p'+(i?idx:0);
 const active=rows.filter(r=>ms>=r.start&&ms<r.end);
 box.textContent=active.map(r=>text[r.n-1]).join('\n');
 el('info'+i).textContent=(active.map(r=>'#'+r.n).join(' + ')||'—')+'  ·  '+(active.length>1?(en?'Overlap':'겹침'):active.length?(en?'Single cue':'한 구간'):(en?'No caption':'자막 없음'));
 });
}
for(const btn of document.querySelectorAll('[data-ms]'))btn.onclick=()=>{el('clock').value=btn.dataset.ms;paint()};
el('clock').oninput=paint;el('preset').onchange=paint;paint();
})();
