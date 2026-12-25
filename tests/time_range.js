// 시작~끝 시간: 적기·타임라인·고치기·루틴·묶음·끌기·백업 값 검증 (node tests/time_range.js)
const {chromium}=require('playwright'),path=require('path'),SHOT=process.env.SHOT;
const URL='file://'+path.resolve(__dirname,'../android/assets/index.html');
const ok=(n,c,x)=>{console.log((c?'✅ ':'❌ ')+n+(c?'':' '+JSON.stringify(x)));if(!c)process.exitCode=1};
const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');
(async()=>{const b=await chromium.launch(),errs=[],t0=f(new Date()),mo=t0.slice(0,7);
const T=o=>Object.assign({tag:null,rep:null,month:mo,week:null,day:t0,time:null,done:false,doneAt:null,src:'d'},o);
const open=async(data,o={})=>{const c=await b.newContext({viewport:{width:o.w||360,height:o.h||780},deviceScaleFactor:SHOT?2:1});const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);if(data){await p.evaluate(v=>localStorage.setItem('dumpu.v1',v),JSON.stringify(Object.assign({settings:{tags:['회사','집','약속'],palV:2,theme:o.dark?'dark':'light',thLight:true,thLight2:true,font:o.font||1}},data)));await p.reload()}await p.waitForTimeout(400);await p.locator('nav.bar button',{hasText:'데일리'}).click();await p.waitForTimeout(200);return p};
const get=async(p,k='tasks')=>(await p.evaluate(()=>JSON.parse(localStorage['dumpu.v1'])))[k];
const edit=async(p,s)=>{await p.locator('.row .txt',{hasText:s}).first().click({button:'right'})},save=p=>p.locator('.sheet .btn.pri').click();
// 적기 → 타임라인
let p=await open();
await p.fill('#dAdd','내일 3~5시 회의');await p.press('#dAdd','Enter');let t=(await get(p))[0];const tm=new Date();tm.setDate(tm.getDate()+1);ok('내일 3~5시 회의',t.day===f(tm)&&t.time==='15:00'&&t.end==='17:00'&&t.text==='회의',t);
await p.fill('#dAdd','3시부터 5시까지 회의');await p.press('#dAdd','Enter');t=(await get(p))[1];ok('3시부터 5시까지',t.day===t0&&t.end==='17:00'&&t.text==='회의',t);
ok('10분 칸 12개에 줄',(await p.locator('.cell.pl').count())===12&&await p.locator('.cell[data-slot="90"]').evaluate(e=>e.classList.contains('pl')),await p.locator('.cell.pl').count());
ok('이어지는 시간 표시',(await p.locator('.tt-cont').allInnerTexts()).join()==='↳ 회의');ok('+ 버튼이 칸 안에',await p.evaluate(()=>[...document.querySelectorAll('.tt-cont~.tl-add')].every(e=>e.getBoundingClientRect().bottom<=e.closest('.tt-r').getBoundingClientRect().bottom+1)));ok('시간 글자',(await p.locator('.row .tm').first().innerText())==='15:00~17:00');
await p.reload();await p.waitForTimeout(400);ok('다시 열어도 유지',(await get(p))[1].end==='17:00');
// 고치기
await p.locator('nav.bar button',{hasText:'데일리'}).click();await edit(p,'회의');
await p.fill('#eTime','16:30');await p.locator('#eTime').dispatchEvent('change');ok('시작을 바꾸면 끝도 같이',(await p.inputValue('#eEnd'))==='18:30',await p.inputValue('#eEnd'));
await p.fill('#eEnd','15:00');await save(p);ok('끝이 빠르면 알림',(await p.locator('.toast').innerText()).includes('빨라요')&&await p.locator('.sheet').isVisible());
await p.fill('#eEnd','17:10');await save(p);t=(await get(p))[1];ok('고친 시간 저장',t.time==='16:30'&&t.end==='17:10',t);
await edit(p,'회의');await p.fill('#eEnd','');await save(p);ok('끝만 빼기',(await get(p))[1].end===undefined&&(await get(p))[1].time==='16:30');
await edit(p,'회의');await p.fill('#eTime','');await p.fill('#eEnd','15:00');await save(p);ok('시작 없이 끝만은 안 됨',(await p.locator('.toast').innerText()).includes('시작 시간도'));
// 시간 정하기 창 + 루틴 전체
const rep={id:'r1',text:'수업',tag:0,type:'week',dows:[0,1,2,3,4,5,6],start:t0,skip:[],time:'10:00',end:'11:00'};
p=await open({reps:[rep],tasks:[],annivs:[]});const nx=(await get(p)).filter(x=>x.rep);ok('루틴에 끝 시간',nx.length>0&&nx.every(x=>x.end==='11:00'),nx[0]);
await edit(p,'수업');await p.fill('#eEnd','12:00');await save(p);await p.waitForTimeout(200);ok('루틴 전체에 적용',(await get(p,'reps'))[0].end==='12:00'&&(await get(p)).every(x=>x.end==='12:00'));
await p.locator('nav.bar button',{hasText:'먼슬리'}).click();await p.fill('#mQuick','오늘 2시 상담');await p.press('#mQuick','Enter');await p.locator('.chip',{hasText:'⏰ 14:00'}).click();await p.locator('.sheet .chip',{hasText:/^1시간 30분$/}).click();if(SHOT)await p.screenshot({path:SHOT+'/len.png'});await save(p);
ok('걸리는 시간 고르기',(await get(p)).find(x=>x.text==='상담').end==='15:30');
// 묶음: 적은 글로 다시 열어도 그대로
p=await open({tasks:[],routines:[{id:'k',name:'아침',items:[{text:'모임',time:'10:00',end:'11:30'}]}]});await p.locator('button',{hasText:'📦'}).first().click();await p.locator('.sheet button',{hasText:/고치기/}).first().click();ok('묶음 글',(await p.locator('.sheet textarea').inputValue())==='10:00~11:30 모임');await save(p);
const it=(await get(p,'routines'))[0].items[0];ok('묶음 저장 그대로',it.time==='10:00'&&it.end==='11:30',it);await p.locator('.sheet button',{hasText:/넣기/}).first().click();ok('묶음 넣기',(await get(p)).some(x=>x.end==='11:30'),await get(p));
// 끌어서 시간 옮기기: 걸리는 시간 유지
p=await open({tasks:[T({id:'a',text:'회의',time:'09:30',end:'11:00'})]},{h:1500});const A=await p.locator('.row .txt',{hasText:'회의'}).boundingBox(),B=await p.locator('[data-drop="hour:14"]').boundingBox();
await p.mouse.move(A.x+10,A.y+8);await p.mouse.down();await p.waitForTimeout(650);await p.mouse.move(B.x+20,B.y+15,{steps:6});await p.mouse.up();await p.waitForTimeout(200);t=(await get(p))[0];ok('끌어도 걸리는 시간 유지',t.time==='14:30'&&t.end==='16:00',t);
// 망가진 값·자정 넘김·겹침·넘침
const many=[T({id:'a',text:'아주 긴 이름의 전략 기획 회의와 준비 작업',time:'15:00',end:'17:00',tag:0}),T({id:'b',text:'야근',time:'22:30',end:'01:00',tag:1}),T({id:'c',text:'이상1',time:'10:00',end:'<b>'}),T({id:'d',text:'이상2',time:null,end:'11:00'}),T({id:'e',text:'이상3',time:'15:00',end:'14:00'}),T({id:'g',text:'겹침',time:'16:00',end:'16:30',tag:2})];
for(const o of [{w:360},{w:320,font:1.3},{w:390,dark:true}]){p=await open({tasks:many,logs:{[t0]:{90:'a',91:'a'}}},o);const n=o.w+(o.dark?' 어둡게':'')+(o.font?' 아주 크게':'');
  ok(n+' 자정 넘긴 칸',await p.locator('.cell[data-slot="149"]').evaluate(e=>e.classList.contains('pl')));ok(n+' 이미 칠한 칸은 그대로',!await p.locator('.cell[data-slot="90"]').evaluate(e=>e.classList.contains('pl')));
  ok(n+' 이상한 끝 시간 무시',!(await p.locator('.row',{hasText:'이상'}).allInnerTexts()).join().includes('~'));
  const v=await p.evaluate(()=>[document.documentElement.scrollWidth-document.documentElement.clientWidth,[...document.querySelectorAll('.tt-p .tm')].filter(e=>e.getBoundingClientRect().right>e.closest('.tt-p').getBoundingClientRect().right+1).map(e=>e.textContent)]);ok(n+' 넘침 없음',v[0]<=2&&!v[1].length,v);
  if(SHOT){await p.locator('.cell[data-slot="84"]').scrollIntoViewIfNeeded();await p.evaluate(()=>{const e=document.querySelector('.cell[data-slot="84"]');scrollTo(0,e.getBoundingClientRect().top+scrollY-120)});await p.screenshot({path:SHOT+'/tt'+o.w+'.png'})}
  if(o.w===360){await p.locator('button',{hasText:'🖼 이미지로'}).click();await p.waitForTimeout(400);ok('이미지 만들기',await p.locator('.sheet img').isVisible());if(SHOT)require('fs').writeFileSync(SHOT+'/img.png',Buffer.from((await p.locator('.sheet img').getAttribute('src')).split(',')[1],'base64'))}}
// 백업 불러오기 값 검증
p=await open();await p.getByRole('button',{name:'설정'}).first().click();if(!await p.locator('input[type=file]').count())await p.locator('.sheet button',{hasText:'불러오기'}).first().click();
await p.locator('input[type=file]').first().setInputFiles({name:'b.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({app:'dumpu',data:{tasks:many,reps:[rep,{...rep,id:'r2',end:'99:99'}]}}))});await p.waitForTimeout(400);await p.locator('.sheet .btn',{hasText:/^바꾸기/}).click();
const M=await get(p),g=i=>M.find(x=>x.id===i).end,R=await get(p,'reps');ok('백업 값 검증',g('a')==='17:00'&&g('b')==='01:00'&&!g('c')&&!g('d')&&!g('e')&&R[0].end==='11:00'&&!R[1].end,M.map(x=>x.end));
ok('화면 오류 없음',!errs.length,errs);await b.close()})().catch(e=>{console.log('❌ 중단',e.message.slice(0,400));process.exit(1)});
