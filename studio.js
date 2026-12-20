'use strict';
function estimate(count,manual,assisted,setup,qc){
 const values=[count,manual,assisted,setup,qc];
 if(!Number.isInteger(count)||count<1||!values.every(x=>Number.isFinite(x)&&x>=0&&x<=1000000))return null;
 const old=count*manual, next=count*assisted+60*(setup+qc),delta=manual-assisted;
 return {old,next,saved:old-next,percent:old?100*(old-next)/old:null,first:delta>0?Math.floor(60*(setup+qc)/delta)+1:null};
}
if(typeof module!=='undefined')module.exports=estimate;
if(typeof document!=='undefined'){
 const $=id=>document.getElementById(id),en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
 const fmt=n=>n.toLocaleString(en?'en-US':'ko-KR',{maximumFractionDigits:2});
 if($('jobs')){
 const render=()=>{
 const fields=['jobs','manual','assisted','setup','qc'].map($);
 const r=fields.every(x=>x.validity.valid)&&estimate(...fields.map(x=>x.valueAsNumber));
 $('big').textContent=r?fmt(Math.abs(r.saved)/60)+t('분',' min')+(r.saved>0?t(' 절약',' saved'):r.saved<0?t(' 추가',' extra'):t(' 차이',' difference')):t('입력값 확인','Check inputs');
 $('detail').textContent=r?t('수동 ','Manual ')+fmt(r.old/60)+t('분 → 자동화 ',' min → assisted ')+fmt(r.next/60)+t('분',' min')+(r.percent===null?'':' · '+t('절감률 ','Savings ')+fmt(r.percent)+'%'):'';
 $('hint').textContent=!r?t('모든 칸에 범위 내 정수를 입력하세요.','Use a whole number within each range.'):r.first===null?t('현재 조건에서는 작업량이 늘어도 절약되지 않습니다.','No time saved at any volume with these settings.'):t(fmt(r.first)+'건부터 시간이 줄어듭니다.','Time saved starting at '+fmt(r.first)+' items.');
 };
 document.addEventListener('input',render);render();
 }else{
 const c=$('stage'),ctx=c.getContext('2d');
 function draw(){
 ['size','margin','lift'].forEach(id=>$(id+'Val').textContent=$(id).value);
 const w=c.width,h=c.height,m=+$('margin').value/100,size=+$('size').value;
 const lines=$('caption').value.split('\n'),lh=size*1.3,block=lh*lines.length;
 const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#133550');g.addColorStop(1,'#81c6bc');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='#11263888';ctx.beginPath();ctx.moveTo(0,h*.68);ctx.lineTo(w*.35,h*.38);ctx.lineTo(w,h*.78);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
 ctx.fillStyle='#ffdf99';ctx.beginPath();ctx.arc(w*.76,h*.26,h*.11,0,Math.PI*2);ctx.fill();
 ctx.strokeStyle='white';ctx.lineWidth=3;ctx.setLineDash([14,10]);ctx.strokeRect(w*m,h*m,w*(1-2*m),h*(1-2*m));ctx.setLineDash([]);
 ctx.font='bold '+size+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 const bw=Math.max(...lines.map(l=>ctx.measureText(l).width))+size*.7,bh=block+size*.36,y=h*(1-Number($('lift').value)/100)-bh;
 ctx.fillStyle='#081528e6';ctx.fillRect((w-bw)/2,y,bw,bh);ctx.fillStyle=$('ink').value;
 lines.forEach((l,i)=>ctx.fillText(l,w/2,y+size*.18+lh*(i+.5)));
 const ok=bw<=w*(1-2*m)+.001&&y>=h*m-.001&&y+bh<=h*(1-m)+.001;
 $('flag').textContent=!$('caption').value.trim()?t('문안을 입력하세요','Enter a caption'):ok?t('여백 안에 들어옵니다','Inside the guides'):t('여백을 벗어납니다','Outside the guides');
 $('dims').textContent=Math.ceil(bw)+' × '+Math.ceil(bh)+' px · Y '+Math.round(y)+' px';
 }
 document.addEventListener('input',draw);draw();
 }
}
