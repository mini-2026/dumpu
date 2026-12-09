// 먼슬리 바로 적기: "3일 뒤 병원"·"다음 달 5일 관리비"·"글피 장보기"처럼 적어도 날짜를 읽어요 (node tests/date_after.js)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:740}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(sessionStorage.getItem('x'))return;sessionStorage.setItem('x',1);localStorage.setItem('dumpu.v1.tips',JSON.stringify({monthly:1,weekly:1,daily:1,habit:1}))});
await p.goto('file://'+require('path').resolve(__dirname,'../android/assets/index.html'));await p.waitForTimeout(900);
for(const s of ['3일 뒤 병원','2주 후 정기검진','일주일 뒤 반납','글피 장보기','다음 달 5일 관리비','다음달 31일에 카드값'])await p.evaluate(s=>{const i=document.getElementById('mQuick');i.value=s;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))},s),await p.waitForTimeout(150);
const ts=await p.evaluate(()=>JSON.parse(localStorage.getItem('dumpu.v1')).tasks.map(t=>[t.text,t.day]));
const D=n=>{const x=new Date();x.setHours(0,0,0,0);x.setDate(x.getDate()+n);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')};
const nm=d=>{const x=new Date(),y=x.getMonth()===11?x.getFullYear()+1:x.getFullYear(),m=(x.getMonth()+1)%12,last=new Date(y,m+1,0).getDate();return y+'-'+String(m+1).padStart(2,'0')+'-'+String(Math.min(d,last)).padStart(2,'0')};
const ok=(n,want)=>{const t=ts.find(x=>x[0]===n);if(!t||t[1]!==want){console.log('❌',n,JSON.stringify(t),'≠',want);process.exitCode=1}else console.log('✅',n,t[1])};
ok('병원',D(3));ok('정기검진',D(14));ok('반납',D(7));ok('장보기',D(3));ok('관리비',nm(5));ok('카드값',nm(31));
if(errs.length){console.log('❌ 오류',errs);process.exitCode=1}await b.close()})();
