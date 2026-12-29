// 하위 할 일(적기·체크·저장·백업 검증)과 통계 그래프 (node tests/subtasks_stats.js)
const {chromium}=require('playwright'),path=require('path'),SHOT=process.env.SHOT;
const URL='file://'+path.resolve(__dirname,'../android/assets/index.html');
let bad=0;const ok=(n,c,x)=>{console.log((c?'✅ ':'❌ ')+n+(c?'':' '+JSON.stringify(x)));if(!c){bad++;process.exitCode=1}};
const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
function seed(){const D=new Date(),day=k=>{const x=new Date(D);x.setDate(x.getDate()-k);return f(x)};const tasks=[],logs={},hchk={};
  for(let k=0;k<170;k++){const d=day(k);if(k%3===0)tasks.push({id:'t'+k,text:'일 '+k,tag:null,rep:null,month:d.slice(0,7),week:null,day:d,time:null,done:k%2===0,doneAt:k%2===0?d:null});
    logs[d]={};for(let s=54;s<54+(k%9);s++)logs[d][s]='t0';if(k%4)hchk[d]=['h1']}
  tasks[0].done=false;tasks[0].doneAt=null;tasks[0].subs=[{text:'여권',done:false},{text:'환전',done:false},5,{text:''},{text:'<b>짐</b>',done:'x'}];
  tasks.push({id:'bad',text:'망가진 하위',month:day(0).slice(0,7),day:day(0),subs:'oops'});
  return {tasks,reps:[],annivs:[],logs,ents:{},habits:[{id:'h1',name:'독서',tag:null,since:day(169)}],hchk,settings:{tags:['회사','집','약속'],palV:2,theme:'light',thLight:true,thLight2:true}}}
(async()=>{const b=await chromium.launch();const errs=[];
const open=async(o={})=>{const c=await b.newContext({viewport:{width:o.w||360,height:780},deviceScaleFactor:SHOT?2:1,colorScheme:o.dark?'dark':'light'});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/Content Security/.test(m.text()))errs.push(m.text())});
  await p.goto(URL);await p.evaluate(()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);localStorage.setItem('dumpu_monNudge',d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))}); /* 월~수에 뜨는 지난주 정리 창은 끄고 */ await p.waitForTimeout(300);
  if(o.data){const key=await p.evaluate(()=>Object.keys(localStorage).find(k=>/^dumpu/.test(k)&&(localStorage[k]||'').includes('"tasks"'))||'');const k=key||o.key;await p.evaluate(([k,v])=>localStorage.setItem(k,v),[k,JSON.stringify(o.data)]);await p.reload();await p.waitForTimeout(400)}
  return p};
const tab=(p,t)=>p.locator('nav.bar button',{hasText:t}).click();
const stored=p=>p.evaluate(()=>{for(const k in localStorage){try{const o=JSON.parse(localStorage[k]);if(o&&Array.isArray(o.tasks))return o}catch(e){}}});
const over=p=>p.evaluate(()=>{const s=document.querySelector('.sheet')||document.documentElement;return [document.documentElement.scrollWidth-document.documentElement.clientWidth,s.scrollWidth-s.clientWidth]});
const KEY=process.env.DKEY||require('fs').readFileSync(path.resolve(__dirname,'../android/assets/app.js'),'utf8').match(/\bKEY='([^']+)'/)[1];
// 1. 빈 화면에서 시작 → 적기
let p=await open();
await p.locator('button',{hasText:'📊 통계'}).first().click();ok('빈 통계 안내',(await p.locator('.sheet').innerText()).includes('아직 모인 기록이 없어요'));await p.locator('.shx').click();
await p.fill('#mQuick','여행 준비');await p.press('#mQuick','Enter');
await p.locator('.row .txt').first().click({button:'right'});
const add=p.locator('.sheet input[id^="eSub-"]');
await add.fill('여권');await add.press('Enter');await add.fill('환전');await p.locator('.sub-add').click();await add.fill('짐 싸기'); // 마지막은 추가를 안 누르고 저장
if(SHOT)await p.screenshot({path:SHOT+'/edit.png'});
await p.locator('.sheet .btn.pri').click();
ok('적던 것까지 저장',(await stored(p)).tasks[0].subs.map(x=>x.text).join()==='여권,환전,짐 싸기',(await stored(p)).tasks[0].subs);
await p.locator('.sub').nth(0).click();ok('체크와 개수',(await p.locator('.sub-n').innerText()).startsWith('1/3'));
await p.reload();await p.waitForTimeout(400);ok('다시 열어도 유지',(await p.locator('.sub.on').count())===1);
await p.locator('.sub-n').click();ok('접기',(await p.locator('.sub').count())===0);await p.locator('.sub-n').click();
await p.locator('.sub').nth(1).click();await p.locator('.sub').nth(2).click();
await p.locator('.toast button',{hasText:'완료'}).click();ok('모두 체크 → 완료',(await stored(p)).tasks[0].done===true);
await p.locator('.row .txt').first().click();await p.locator('.row .txt').first().click({button:'right'});
await p.locator('.sub-x').first().click();await p.locator('.shx').click();ok('지우고 닫으면 저장할지 묻기',await p.locator('.leave-ask').isVisible());
await p.locator('.la-save').click();ok('하나 지우기',(await stored(p)).tasks[0].subs.length===2);
await p.getByRole('button',{name:'찾기'}).first().click();await p.fill('#qAll','환전');await p.waitForTimeout(300);ok('찾기에 하위 할 일',(await p.locator('.srow').count())===1);await p.locator('.shx').click();
// 2. 기록이 많을 때 + 망가진 값
for(const o of [{w:360},{w:320},{w:390,dark:true}]){const d=seed();if(o.dark)d.settings.theme='dark';if(o.w===320)d.settings.font=1.3;
  p=await open({...o,data:d,key:KEY});const n=o.w+(o.dark?' 어둡게':'')+(o.w===320?' 아주 크게':'');
  await tab(p,'데일리');await p.waitForTimeout(200);ok(n+' 망가진 하위 할 일 거르기',(await p.locator('.sub').allInnerTexts()).map(x=>x.trim()).join('|')==='여권|환전|<b>짐</b>',await p.locator('.sub').allInnerTexts());
  if(SHOT)await p.screenshot({path:SHOT+'/daily'+o.w+'.png'});ok(n+' 데일리 넘침 없음',(await over(p))[0]<=2,await over(p));
  await tab(p,'먼슬리');ok(n+' 먼슬리 넘침 없음',(await over(p))[0]<=0);
  await tab(p,'위클리');await p.locator('button',{hasText:'📊 통계'}).click();ok(n+' 주 그래프 3개·8칸',(await p.locator('.gbox').count())===3&&(await p.locator('.gcol').count())===24);
  ok(n+' 주 통계 넘침 없음',(await over(p)).every(x=>x<=0),await over(p));
  const clip=await p.evaluate(()=>[...document.querySelectorAll('.gcol em,.gplot span')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>{const r=document.createRange();r.selectNodeContents(e);return [e.textContent,r.getBoundingClientRect(),e.closest('.gplot')?1:0]}).filter((a,i,L)=>L.some((b,j)=>j>i&&a[2]===b[2]&&Math.abs(a[1].top-b[1].top)<6&&a[1].right>b[1].left+.5&&a[1].left<b[1].right-.5)).map(a=>a[0]));ok(n+' 글자 겹침 없음',!clip.length,clip);
  if(SHOT)await p.screenshot({path:SHOT+'/week'+o.w+'.png'});
  await p.locator('.sheet .chip',{hasText:'6개월'}).click();ok(n+' 월 그래프',(await p.locator('.gcol').count())===18);if(SHOT)await p.screenshot({path:SHOT+'/stat'+o.w+'.png'});
  if(o.w===360){const now=f(new Date()).slice(0,7),L=d.tasks.filter(t=>t.month===now),dn=L.filter(t=>t.done).length;const t=await p.locator('.gbox small').first().innerText();ok('이번 달 숫자 맞음',t.includes(L.length+'개 중 '+dn+'개 완료'),t);
    const mins=Object.keys(d.logs).filter(k=>k.startsWith(now)).reduce((a,k)=>a+Object.keys(d.logs[k]).length*10,0),hm=await p.locator('.gbox small').nth(1).innerText();ok('이번 달 시간 맞음',hm.includes((mins>=60?Math.floor(mins/60)+'시간':'')+(mins%60?(mins>=60?' ':'')+mins%60+'분':'')),[hm,mins])}
  await p.locator('.shx').click();await tab(p,'습관');ok(n+' 습관 탭 통계 버튼',await p.locator('button',{hasText:'📊 통계'}).isVisible())}
// 3. 백업 불러오기: 하위 할 일 값 검증
p=await open();const t0=f(new Date());
const bk={app:'dumpu',data:{tasks:[{id:'a',text:'정상',month:t0.slice(0,7),day:t0,subs:[{text:'하나',done:true},{text:'가'.repeat(500)},null,{x:1}]},{id:'b',text:'많음',month:t0.slice(0,7),day:t0,subs:Array.from({length:300},(_,i)=>({text:'s'+i}))},{id:'c',text:'이상함',month:t0.slice(0,7),day:t0,subs:{length:9}}]}};
await p.getByRole('button',{name:'설정'}).first().click();
const fi=p.locator('input[type=file]').first();
if(!await fi.count()){await p.locator('.sheet button',{hasText:'불러오기'}).first().click();await p.waitForTimeout(200)}
await p.locator('input[type=file]').first().setInputFiles({name:'b.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(bk))});await p.waitForTimeout(500);
for(const re of [/^(불러오기|이 백업으로 바꾸기|바꾸기)/]){const x=p.locator('.sheet .btn.pri,.sheet .btn',{hasText:re}).first();if(await x.count())await x.click();await p.waitForTimeout(400)}
const T=((await stored(p))||{tasks:[]}).tasks,g=i=>(T.find(t=>t.id===i)||{}).subs;
ok('백업 값 검증',T.length===3&&g('a').length===2&&g('a')[0].done&&g('a')[1].text.length===100&&g('b').length===20&&!g('c'),{n:T.length,sheet:(await p.locator('#layer').innerText()).slice(0,300)});
ok('화면 오류 없음',!errs.length,errs);await b.close()})().catch(e=>{console.log('❌ 중단',e.message.slice(0,400));process.exit(1)});
