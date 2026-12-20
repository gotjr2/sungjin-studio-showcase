'use strict';
(()=>{
const $=n=>document.getElementById(n),en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
const tag='G-VR2SXSP61B',key='sj.trial.06.consent1',days=30*86400000;
const path='/sungjin-studio-showcase/',url='https://gotjr2.github.io'+path+(en?'trial-en.html':'trial.html');
const qa=location.hash==='#sj-check';
const youtube=location.hash==='#youtube';
const viaDemo=location.hash==='#demo-trial';
const valid=location.origin+location.pathname===url&&!location.search&&(!location.hash||qa||viaDemo||youtube);
const blocked=!valid||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
const seen=new Set();
const events=['trial_visit','trial_start','trial_text','trial_style','trial_zone','trial_timing','trial_png','trial_contact','trial_contact_after_png'];
let enabled=false,booted=false,until=0,timer;
function read(){try{const x=JSON.parse(localStorage.getItem(key));if(x&&['yes','no'].includes(x.value)&&Number.isFinite(x.until)&&x.until>Date.now()&&x.until<=Date.now()+days)return x}catch{}return null}
function write(x){try{localStorage.setItem(key,JSON.stringify(x));return true}catch{return false}}
function gtag(){window.dataLayer.push(arguments)}
function offCookies(){
 try{
  for(const pair of document.cookie.split(';')){
   const name=pair.trim().split('=')[0];
   if(/^sjcp06_ga(?:_[a-z0-9]+)?$/i.test(name))document.cookie=name+'=; Path='+path+'; Max-Age=0; Secure; SameSite=Lax';
  }
 }catch{}
}
function boot(){
 if(booted||!enabled||document.visibilityState==='hidden')return;
 booted=true;
 window['ga-disable-'+tag]=false;
 window.dataLayer=window.dataLayer||[];
 gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 gtag('js',new Date());
 gtag('config',tag,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,
  page_location:url,page_referrer:'',page_title:'Caption Pro Trial '+(en?'EN':'KO'),cookie_prefix:'sjcp06',cookie_path:path,cookie_domain:'none',cookie_expires:Math.max(1,Math.floor((until-Date.now())/1000)),cookie_update:false,cookie_flags:'SameSite=Lax;Secure'});
 const s=document.createElement('script');s.async=true;s.referrerPolicy='no-referrer';
 s.src='https://www.googletagmanager.com/gtag/js?id='+tag;
 s.onerror=()=>{$('noteStats').textContent=t('통계 연결이 차단되었습니다. 체험은 계속할 수 있습니다.','Analytics unavailable. You can still use the demo.')};
 document.head.appendChild(s);
 if(qa){gtag('event','sj_setup_check',{send_to:tag,debug_mode:true});return}
 gtag('event','page_view',{send_to:tag,page_location:url,page_referrer:''});
 hit('trial_visit');
 if(viaDemo)gtag('event','trial_from_demo',{send_to:tag,trial_language:en?'en':'ko',page_location:url,page_referrer:''});
}
function hit(n){
 if(!enabled||!booted||qa||Date.now()>=until||seen.has(n)||!events.includes(n))return;
 if(n!=='trial_visit'&&n!=='trial_contact'&&!seen.has('trial_start')&&n!=='trial_start')hit('trial_start');
 seen.add(n);gtag('event',n,{send_to:tag,trial_language:en?'en':'ko',page_location:url,page_referrer:''});
 if(youtube&&(n==='trial_visit'||n==='trial_start'))gtag('event',n==='trial_visit'?'trial_yt_visit':'trial_yt_start',{send_to:tag,trial_language:en?'en':'ko',page_location:url,page_referrer:''});
 if(n==='trial_contact'&&seen.has('trial_png'))hit('trial_contact_after_png');
}
function render(choice){
 $('statsBox').hidden=false;
 const decided=choice!==null;
 (decided?$('changeChoices'):document.querySelector('.prefLine')).appendChild($('statChoices'));
 $('allowStats').hidden=enabled||blocked;
 $('stopStats').hidden=choice==='no';
 $('stopStats').textContent=enabled?t('동의 철회','Withdraw consent'):t('거절','Decline');
 $('noteStats').textContent=enabled?(qa?t('설치 확인용 이벤트만 전송합니다.','Sending a setup check only.'):t('선택한 사용 통계가 켜져 있습니다.','Optional analytics on.')):blocked?t('이 페이지에서 통계를 수집하지 않습니다.','Analytics disabled on this page.'):decided?t('사용 통계 꺼짐','Usage analytics off'):t('Google Analytics 쿠키로 방문과 기능 사용을 집계해도 될까요? 거절해도 모든 기능을 쓸 수 있습니다.','Allow Google Analytics cookies to count visits and feature use? The demo works either way.');
}
function stop(choice){
 enabled=false;clearTimeout(timer);window['ga-disable-'+tag]=true;
 if(booted)gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 offCookies();render(choice);
 if(booted)location.reload();
}
function start(expiry){
 if(blocked||enabled||booted)return;
 until=expiry;enabled=true;render('yes');boot();
 function expire(){if(until<=Date.now())stop(null);else timer=setTimeout(expire,Math.min(86400000,until-Date.now()))}
 expire();
}
$('allowStats').onclick=()=>{
 if(blocked)return;
 const expiry=Date.now()+days;const ok=write({value:'yes',until:expiry});start(expiry);
 if(!ok)$('noteStats').textContent=t('이번 페이지에서만 동의가 적용됩니다.','Consent applies to this page only.');
};
$('stopStats').onclick=()=>{write({value:'no',until:Date.now()+days});stop('no')};
const pref=read();
if(!blocked&&pref?.value==='yes')start(pref.until);
else{if(!pref)offCookies();render(pref?.value||null)}
if(qa)$('settings').open=true;
window.addEventListener('storage',e=>{if((e.key===key||e.key===null)&&enabled&&read()?.value!=='yes')stop(read()?.value||null)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)boot()});
window.addEventListener('pageshow',e=>{if(e.persisted&&enabled&&read()?.value!=='yes')stop(read()?.value||null)});
const listen=(id,event,name)=>$(id).addEventListener(event,()=>hit(name));
listen('phrase','input','trial_text');listen('example','change','trial_start');
for(const button of document.querySelectorAll('[data-style]'))button.addEventListener('click',()=>hit('trial_style'));
listen('zone','click','trial_zone');listen('clear','click','trial_zone');
listen('time','input','trial_timing');listen('out','click','trial_timing');listen('switch','click','trial_timing');
listen('screen','zone-set','trial_zone');listen('save','png-request','trial_png');
listen('pilotLink','click','trial_contact');
$('pilotLink').addEventListener('auxclick',e=>{if(e.button===1)hit('trial_contact')});
})();
