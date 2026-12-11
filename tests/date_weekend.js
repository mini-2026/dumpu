// 먼슬리 바로 적기: "이번 주말 청소"·"다음 주말 캠핑"·"내일모레 치과"·"금요일까지 과제"·"20일까지 보고서"도 날짜를 읽어요 (node tests/date_weekend.js)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:740}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(sessionStorage.getItem('x'))return;sessionStorage.setItem('x',1);localStorage.setItem('dumpu.v1.tips',JSON.stringify({monthly:1,weekly:1,daily:1,habit:1}))});
await p.goto('file://'+require('path').resolve(__dirname,'../android/assets/index.html'));await p.waitForTimeout(900);
for(const s of ['이번 주말 청소','다음 주말 캠핑','내일모레 치과','금요일까지 과제','20일까지 보고서','100일까지 운동'])await p.evaluate(s=>{const i=document.getElementById('mQuick');i.value=s;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))},s),await p.waitForTimeout(150);
const ts=await p.evaluate(()=>JSON.parse(localStorage.getItem('dumpu.v1')).tasks.map(t=>[t.text,t.day]));
const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const now=new Date();now.setHours(0,0,0,0);
const add=n=>{const x=new Date(now);x.setDate(x.getDate()+n);return f(x)},dw=(now.getDay()+6)%7;
const ok=(n,want)=>{const t=ts.find(x=>x[0]===n);if(!t||t[1]!==want){console.log('❌',n,JSON.stringify(t),'≠',want);process.exitCode=1}else console.log('✅',n,t[1])};
const d20=new Date(now.getFullYear(),now.getMonth(),20); // 보고 있는 달의 20일
ok('청소',dw===6?add(0):add(5-dw));ok('캠핑',add(12-dw));ok('치과',add(2));ok('과제',add((4-dw+7)%7));ok('보고서',f(d20));ok('100일까지 운동',null);
if(errs.length){console.log('❌ 오류',errs);process.exitCode=1}await b.close()})();
