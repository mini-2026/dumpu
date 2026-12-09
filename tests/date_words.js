// 먼슬리 바로 적기: "25일에 관리비"·"토요일에 장보기"처럼 '에'를 붙여도 날짜를 읽어요 (node tests/date_words.js)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:740}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(sessionStorage.getItem('x'))return;sessionStorage.setItem('x',1);localStorage.setItem('dumpu.v1.tips',JSON.stringify({monthly:1,weekly:1,daily:1,habit:1}))});
await p.goto('file://'+require('path').resolve(__dirname,'../android/assets/index.html'));await p.waitForTimeout(900);
for(const s of ['25일에 관리비','토요일에 장보기','12/28에 치과','3시에 병원'])await p.evaluate(s=>{const i=document.getElementById('mQuick');i.value=s;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))},s),await p.waitForTimeout(300);
const ts=await p.evaluate(()=>JSON.parse(localStorage.getItem('dumpu.v1')).tasks.map(t=>[t.text,t.day,t.time]));
const ok=(n,f)=>{const t=ts.find(x=>x[0]===n);if(!t||!f(t)){console.log('❌',n,JSON.stringify(t));process.exitCode=1}else console.log('✅',n,t[1]||'',t[2]||'')};
ok('관리비',t=>/-25$/.test(t[1]));ok('장보기',t=>t[1]&&new Date(t[1]).getDay()===6);ok('치과',t=>/-12-28$/.test(t[1]));ok('병원',t=>t[2]==='15:00');
if(errs.length){console.log('❌ 오류',errs);process.exitCode=1}await b.close()})();
