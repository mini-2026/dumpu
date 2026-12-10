// 먼슬리 바로 적기: "다다음 주 화요일 면접"·"월말 정산"·"이번 달 말 보고서"·"다음 달 말 카드값"도 날짜를 읽어요 (node tests/date_monthend.js)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:740}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(sessionStorage.getItem('x'))return;sessionStorage.setItem('x',1);localStorage.setItem('dumpu.v1.tips',JSON.stringify({monthly:1,weekly:1,daily:1,habit:1}))});
await p.goto('file://'+require('path').resolve(__dirname,'../android/assets/index.html'));await p.waitForTimeout(900);
for(const s of ['다다음 주 화요일 면접','월말 정산','이번 달 말에 보고서','다음 달 말 카드값'])await p.evaluate(s=>{const i=document.getElementById('mQuick');i.value=s;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))},s),await p.waitForTimeout(150);
const ts=await p.evaluate(()=>JSON.parse(localStorage.getItem('dumpu.v1')).tasks.map(t=>[t.text,t.day]));
const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
const now=new Date();now.setHours(0,0,0,0);
const mon=new Date(now);mon.setDate(now.getDate()-((now.getDay()+6)%7));const tue2=new Date(mon);tue2.setDate(mon.getDate()+15);
const end0=new Date(now.getFullYear(),now.getMonth()+1,0),end1=new Date(now.getFullYear(),now.getMonth()+2,0);
const ok=(n,want)=>{const t=ts.find(x=>x[0]===n);if(!t||t[1]!==want){console.log('❌',n,JSON.stringify(t),'≠',want);process.exitCode=1}else console.log('✅',n,t[1])};
ok('면접',f(tue2));ok('정산',f(end0));ok('보고서',f(end0));ok('카드값',f(end1));
if(errs.length){console.log('❌ 오류',errs);process.exitCode=1}await b.close()})();
