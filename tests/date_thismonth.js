// 먼슬리 바로 적기: "이번 달 25일 정산"·"이달 31일 카드값"·"이번 달 28일까지 보고서"·"다음 달 5일 관리비" (node tests/date_thismonth.js)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:740}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(sessionStorage.getItem('x'))return;sessionStorage.setItem('x',1);localStorage.setItem('dumpu.v1.tips',JSON.stringify({monthly:1,weekly:1,daily:1,habit:1}))});
await p.goto('file://'+require('path').resolve(__dirname,'../android/assets/index.html'));await p.waitForTimeout(900);
for(const s of ['이번 달 25일 정산','이달 31일 카드값','이번 달 28일까지 보고서','다음 달 5일 관리비','이번달 40일 운동'])await p.evaluate(s=>{const i=document.getElementById('mQuick');i.value=s;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))},s),await p.waitForTimeout(150);
const ts=await p.evaluate(()=>JSON.parse(localStorage.getItem('dumpu.v1')).tasks.map(t=>[t.text,t.day]));
const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const now=new Date(),Y=now.getFullYear(),M=now.getMonth(),last=k=>new Date(Y,M+k+1,0).getDate();
const ok=(n,want)=>{const t=ts.find(x=>x[0]===n);if(!t||t[1]!==want){console.log('❌',n,JSON.stringify(t),'≠',want);process.exitCode=1}else console.log('✅',n,t[1])};
ok('정산',f(new Date(Y,M,25)));ok('카드값',f(new Date(Y,M,Math.min(31,last(0)))));ok('보고서',f(new Date(Y,M,28)));ok('관리비',f(new Date(Y,M+1,5)));ok('이번달 40일 운동',null);
if(errs.length){console.log('❌ 오류',errs);process.exitCode=1}await b.close()})();
