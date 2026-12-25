'use strict';
(()=>{
const id=n=>document.getElementById(n),en=document.documentElement.lang==='en',t=(ko,eng)=>en?eng:ko;
const rows=[
 [t('다시 뵈요','See you agian'),t('다시 봬요','See you again'),0,760,1280],
 [t('정말?!','Really?!'),t('정말?!','Really?!'),1,900,900],
 [t('주목! 마지막 기회','One last chance'),t('주목! 마지막 기회','One last chance'),3,1000,1000],
 [t('입장 마감은 오후 6시입니다','Last entry is at 6 PM'),t('입장 마감은 오후 6시입니다','Last entry is at 6 PM'),2,1500,1750],
 [t('화면을 가리지 않게','Keep the view clear'),t('화면을 가리지 않게','Keep the view clear'),0,1200,1500]
];
const colors=[['#132339','#fff',72,.81],[null,'#ffdf61',96,.65],['#103944','#dcfff6',64,.2],['#a93827','#fff',80,.76]];
const screen=id('screen'),ctx=screen.getContext('2d'),art=document.createElement('canvas');art.width=1920;art.height=1080;
const bg=art.getContext('2d'),fill=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
const sky=bg.createLinearGradient(0,0,0,1080);sky.addColorStop(0,'#205587');sky.addColorStop(.53,'#ffb582');sky.addColorStop(1,'#143d53');fill(bg,sky,0,0,1920,1080);
bg.fillStyle='#fff0c2';bg.beginPath();bg.arc(1380,430,127,0,2*Math.PI);bg.fill();
function ridge(color,points){bg.fillStyle=color;bg.beginPath();bg.moveTo(0,1080);for(const [a,b] of points)bg.lineTo(a,b);bg.lineTo(1920,1080);bg.fill()}
ridge('#6b7587',[[0,355],[260,270],[630,533],[800,420],[1290,660],[1700,465],[1920,350]]);
fill(bg,'#417b90',0,620,1920,460);
for(let i=0;i<90;i++)fill(bg,'#ffde9b77',1380+Math.sin(i*29)*i*2,630+i*4,25+i*1.1,3);
ridge('#1c465d',[[0,445],[250,540],[550,675],[755,721],[0,793]]);
ridge('#102e42',[[0,662],[200,715],[450,851],[840,961],[1050,983],[1540,797],[1920,705]]);
let row,style,box,drag,original=false;
const buttons=Array.from(document.querySelectorAll('[data-style]'));
function label(c,s,kind,z,paint){
 if(!s.trim())return false;
 const [panel,ink,px,y]=colors[kind];
 for(let size=px;size>=50;size-=4){
  c.font='900 '+size+'px system-ui,sans-serif';
  const lines=[];
  for(const part of s.trim().split(/\n/)){
   let line='';
   for(const ch of Array.from(part)){
    if(c.measureText(line+ch).width>1490){lines.push(line.trim());line=''}
    line+=ch;
   }
   if(line.trim())lines.push(line.trim());
  }
  if(!lines.length||lines.length>2)continue;
  const w=Math.ceil(Math.max(...lines.map(v=>c.measureText(v).width)))+90,h=size*1.3*lines.length+40;
  for(const cy of [y,.2,.78,.52,.35,.66])for(const cx of [960,156+w/2,1764-w/2]){
   const a=cx-w/2,b=Math.max(108,Math.min(972-h,cy*1080-h/2));
   if(z&&a<z[2]+28&&a+w>z[0]-28&&b<z[3]+28&&b+h>z[1]-28)continue;
   if(paint){
    if(panel)fill(c,panel,a,b,w,h);
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=panel?4:18;c.strokeStyle='#0b1826';c.fillStyle=ink;
    lines.forEach((v,i)=>{const yy=b+h/2+(i-(lines.length-1)/2)*size*1.3;c.strokeText(v,cx,yy);c.fillText(v,cx,yy)});
   }
   return true;
  }
 }
 return false;
}
function show(){
 const ms=+id('time').value;
 ctx.drawImage(art,0,0);
 if(box&&!original){
  const [x,y,r,b]=box;fill(ctx,'#fe6d5555',x,y,r-x,b-y);ctx.strokeStyle='#ffad91';ctx.lineWidth=6;ctx.strokeRect(x,y,r-x,b-y);
 }
 const ok=label(ctx,id('phrase').value,style,box,!original&&ms<row[4]);
 if(original&&ms<row[3])label(ctx,row[0],0,null,true);
 id('stamp').textContent=(ms/1000).toFixed(2)+' / '+((original?row[3]:row[4])/1000).toFixed(2)+' s';
 id('view').textContent=original?t('기존 자막','Original'):t('편집 결과','Edited');
 id('switch').textContent=original?t('편집 결과 보기','Show edit'):t('기존 자막 보기','Show original');
 id('save').disabled=!ok||original;
 id('clear').disabled=!box;
 id('status').className=ok?'':'bad';
 id('status').textContent=!ok?t('문안을 줄이거나 보호 영역을 지워 주세요.','Shorten the caption or clear the protected area.'):original?t('기존 예제를 보고 있습니다.','Viewing the original sample.'):ms>=row[4]?t('표시가 끝났습니다. 시간을 앞으로 돌려 보세요.','Past the end. Move the slider back.'):t('자막만 투명한 배경에 저장합니다.','Only the caption is saved on a transparent background.');
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===style)));
}
function edit(){original=false;id('time').value=0;show()}
function reset(){
 const n=+id('example').value;row=rows[n];style=row[2];box=n===4?[0,0,1920,1080]:n===0?[690,760,1230,1040]:null;
 id('phrase').value=row[1];id('time').max=row[4]+150;edit();
}
rows.forEach((r,i)=>id('example').add(new Option('0'+(i+1)+'　'+r[0],i)));
id('example').onchange=reset;id('reset').onclick=reset;
id('phrase').oninput=edit;buttons.forEach((b,i)=>b.onclick=()=>{style=i;edit()});
id('switch').onclick=()=>{original=!original;show()};id('time').oninput=show;
id('out').onclick=()=>{id('time').value=row[3];show()};
id('zone').onclick=()=>{box=[510,655,1410,1030];edit()};id('clear').onclick=()=>{box=null;edit()};
function point(e){const r=screen.getBoundingClientRect();return [Math.max(0,Math.min(1920,(e.clientX-r.left)*1920/r.width)),Math.max(0,Math.min(1080,(e.clientY-r.top)*1080/r.height))]}
screen.onpointerdown=e=>{screen.setPointerCapture(e.pointerId);drag=point(e)};
screen.onpointercancel=()=>{drag=null};
screen.onpointermove=e=>{if(!drag)return;const [x,y]=point(e),[a,b]=drag;if(Math.abs(x-a)>14&&Math.abs(y-b)>14){box=[Math.min(a,x),Math.min(b,y),Math.max(a,x),Math.max(b,y)];edit();screen.dispatchEvent(new Event('zone-set'))}};
screen.onpointerup=e=>{screen.onpointermove(e);drag=null};
id('save').onclick=()=>{
 const png=document.createElement('canvas');png.width=1920;png.height=1080;
 if(original||!label(png.getContext('2d'),id('phrase').value,style,box,true))return;
 png.toBlob(blob=>{if(!blob){id('status').textContent=t('PNG 생성 실패','PNG generation failed');return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='EditNerdMan-Caption.png';a.click();id('save').dispatchEvent(new Event('png-request'));setTimeout(()=>URL.revokeObjectURL(a.href),30000)});
};
reset();
})();
