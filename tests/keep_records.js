// 기록이 사라지거나 엉뚱한 날에 들어가지 않는지 (node tests/keep_records.js)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
// file:// 에서는 새로고침 때 저장값이 가끔 비어서, 실제 웹처럼 작은 서버로 열어요
const ROOT=path.resolve(__dirname,'../android/assets'),MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png'};
const srv=require('http').createServer((q,r)=>{const f=path.join(ROOT,path.normalize(q.url.split('?')[0]).replace(/^\/$/,'/index.html'));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':MIME[path.extname(f)]||'text/plain'});r.end(e?'':d)})}).listen(0,'127.0.0.1');
let URL;
let n=0;const ok=(t,c,x)=>{console.log((c?'✅ ':'❌ ')+t+(c?'':' '+JSON.stringify(x)));if(!c){n++;process.exitCode=1}};
const T=(id,o)=>Object.assign({id,text:id,tag:null,rep:null,month:'2026-12',week:null,day:null,time:null,done:false,doneAt:null},o);
const base=o=>Object.assign({tasks:[],reps:[],annivs:[],logs:{},ents:{},habits:[],hchk:{},diary:{},routines:[],aways:[],settings:{tags:['회사','집','약속'],palV:2,theme:'light',thLight:true,thLight2:true}},o);
const errs=[];
(async()=>{if(!srv.listening)await new Promise(r=>srv.once('listening',r));URL='http://127.0.0.1:'+srv.address().port+'/index.html';const b=await chromium.launch();
const open=async(data,now='2026-12-29T09:00:00+09:00',o={})=>{const c=await b.newContext({viewport:{width:o.w||360,height:o.h||740},timezoneId:'Asia/Seoul',locale:'ko-KR'});await c.route('https://**',r=>r.abort());const p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errs.push(m.text())});
  await p.clock.install({time:new Date(now)});
  if(o.native)await p.addInitScript(o.native);
  await p.addInitScript(([d,mon])=>{if(localStorage.seeded)return;localStorage.seeded=1; if(d)localStorage.setItem('dumpu.v1',d);if(mon)localStorage.setItem('dumpu_monNudge','2026-12-28');localStorage.setItem('dumpu.v1.tips',JSON.stringify({monthly:1,weekly:1,daily:1,habit:1}))},[data?JSON.stringify(data):'',1]);
  await p.goto(URL);await p.clock.runFor(900);return p};
const S=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('dumpu.v1')));
const tab=(p,t)=>p.locator('#tabs button',{hasText:t}).click();
const back=async(p,t)=>{await p.clock.setSystemTime(new Date(t));await p.evaluate(()=>window.__onResume());await p.clock.runFor(500)};
const jobs={
async 자정(){const p=await open(base(),'2026-12-31T23:40:00+09:00');await tab(p,'데일리');await back(p,'2027-01-01T08:00:00+09:00');
  await p.fill('#dAdd','아침 운동');await p.press('#dAdd','Enter');let s=await S(p);ok('자정이 지나면 새 오늘에 적힘',s.tasks[0].day==='2027-01-01',s.tasks[0]);
  await p.locator('[aria-label="전날"]').click();await p.locator('[aria-label="전날"]').click();await back(p,'2027-01-02T08:00:00+09:00');ok('일부러 보던 날은 그대로',(await p.locator('.dhead .num').innerText())==='30');
  const q=await open(base(),'2026-12-31T23:40:00+09:00');await back(q,'2027-01-01T08:00:00+09:00');ok('먼슬리도 새 달로',(await q.locator('.head .num').innerText())==='JAN');
  await q.clock.setSystemTime(new Date('2027-01-31T23:59:00+09:00'));},
async 일기(){const p=await open(base(),'2026-12-29T22:00:00+09:00');await tab(p,'데일리');await p.fill('#diary','오늘은 힘들었다');await p.clock.runFor(900);
  await p.clock.setSystemTime(new Date('2026-12-30T08:00:00+09:00'));await p.reload();await p.clock.runFor(900);await tab(p,'데일리');await p.clock.runFor(1500);
  const s=await S(p);ok('어제 일기가 오늘로 안 넘어감',(await p.inputValue('#diary'))===''&&Object.keys(s.diary).join()==='2026-12-29',s.diary)},
async 루틴멈추기(){const p=await open(base({reps:[{id:'r1',text:'물 마시기',tag:null,type:'week',dows:[0,1,2,3,4,5,6],start:'2026-12-01',skip:[]}]}));
  await p.locator('[aria-label="설정"]').click();const c=p.locator('.sheet .set',{hasText:'물 마시기'}).locator('button',{hasText:'루틴 멈추기'});await c.scrollIntoViewIfNeeded();const y=await p.evaluate(()=>document.querySelector('.sheet').scrollTop);
  await c.click();const y2=await p.evaluate(()=>document.querySelector('.sheet').scrollTop);ok('설정 자리 유지',y>300&&y2>y-200,[y,y2]);
  await p.locator('.toast button').click();ok('되돌리면 루틴이 돌아옴',(await S(p)).reps.length===1&&(await p.locator('.sheet .set',{hasText:'물 마시기'}).count())===1);
  await p.locator('.sheet .set',{hasText:'물 마시기'}).locator('button').click();await p.locator('.shx').click();ok('밀린 일로 안 쏟아짐',(await p.locator('.late-box').count())===0&&(await S(p)).reps.length===0)},
async 묶음(){const d=base({routines:[{id:'b1',name:'아침',tag:0,dows:[0,1,2,3,4,5,6],items:[{text:'기상',time:'07:00',tag:2},{text:'약',time:null,tag:null}]}]});
  const p=await open(d,'2026-12-29T09:00:00+09:00');for(const x of ['30','31'])await back(p,'2026-12-'+x+'T09:00:00+09:00');ok('저절로 넣은 묶음은 안 밀림',(await S(p)).tasks.length===6&&(await p.locator('.late-box').count())===0,(await S(p)).tasks.length);
  const s=await S(p);s.tasks.find(t=>t.day==='2026-12-31').day='2026-12-30';await p.evaluate(v=>localStorage.setItem('dumpu.v1',v),JSON.stringify(s));await p.reload();await p.clock.runFor(900);ok('다른 날로 옮긴 묶음 일은 밀린 일로 셈',(await p.locator('.late-box b').innerText())==='1개');
  await p.locator('[aria-label="설정"]').click();await p.locator('[aria-label="회사 카테고리 지우기"]').click();await p.locator('.sheet .btn.del').click();const r=(await S(p)).routines[0];ok('카테고리를 지워도 묶음 색이 맞음',r.tag===null&&r.items[0].tag===1,r)},
async 날짜(){const p=await open(base());const add=async t=>{await p.fill('#mQuick',t);await p.press('#mQuick','Enter');const s=await S(p);return s.tasks[s.tasks.length-1]};
  for(const [t,x,d,h] of [['내년 1월 5일 신년회','신년회','2027-01-05'],['2027년 1월 7일 계약','계약','2027-01-07'],['2027-01-08 면접','면접','2027-01-08'],['2027.1.9 3시 상담','상담','2027-01-09','15:00'],['31일 밤 12시 카운트','카운트','2027-01-01','00:00'],['2027년 계획 세우기','2027년 계획 세우기',null],['1월 5일 치과','치과','2027-01-05']]){const r=await add(t);ok(t,r.text===x&&r.day===d&&(r.time||undefined)===h,r)}
  await p.evaluate(()=>0);const q=await open(base({tasks:[T('늦은 일',{day:'2026-12-20',week:2})]}));await q.locator('.row .txt').first().click({button:'right'});await q.locator('.sheet button',{hasText:'내일로 미루기'}).click();ok('내일로 미루기는 진짜 내일',(await S(q)).tasks[0].day==='2026-12-30');await q.locator('.toast button').click();ok('미루기 되돌리기',(await S(q)).tasks[0].day==='2026-12-20')},
async 여행(){const p=await open(base({aways:[{id:'a',name:'제주도',from:'2026-12-29',to:'2026-12-31'}],tasks:['가','나','다'].map((x,i)=>T(x,{day:'2026-12-29',week:4,time:'1'+i+':00',src:'d'}))}));await tab(p,'데일리');ok('여행 날도 시간 있는 일이 줄로 보임',(await p.locator('.list .row').count())===3);
  await p.locator('[aria-label="찾기"]').click();await p.fill('#qAll','제주');await p.clock.runFor(300);ok('여행도 찾기',(await p.locator('.srow').count())===1)},
async 묻기(){const p=await open(base({habits:[{id:'h1',name:'독서',tag:null,since:'2026-12-01'}],tasks:[T('회의',{src:'m'})]}));
  await p.locator('.row .txt').first().click({button:'right'});await p.locator('.sheet .chips .chip',{hasText:'집'}).click();await p.locator('.shx').click();ok('칩만 바꿔도 묻기',await p.locator('.leave-ask').isVisible());await p.locator('.la-save').click();ok('묻고 저장',(await S(p)).tasks[0].tag===1);
  await p.locator('.row .txt').first().click({button:'right'});await p.locator('.sheet input').first().fill('회의 준비');await p.evaluate(()=>window.__openShare('공유 글'));ok('공유받을 때도 묻기',await p.locator('.leave-ask').isVisible());await p.locator('.la-save').click();await p.clock.runFor(100);ok('저장 뒤 공유 창 이어서',(await S(p)).tasks[0].text==='회의 준비'&&(await p.inputValue('#shTxt'))==='공유 글');
  await p.keyboard.press('Escape');ok('Esc로 닫기',(await p.locator('.sheet').count())===0);
  await tab(p,'습관');await p.locator('.ht-r button',{hasText:'독서'}).first().click();await p.fill('#hName','책 읽기');await p.locator('.shx').click();ok('습관 고치기도 묻기',await p.locator('.leave-ask').isVisible());await p.locator('.la-save').click();ok('습관 저장',(await S(p)).habits[0].name==='책 읽기')},
async 약속(){const p=await open(base());const go=async v=>{await p.locator('.cal button[data-d="2026-12-30"]').click();await p.locator('.pop button',{hasText:'+ 일정'}).click();await p.fill('#aName',v);await p.locator('.sheet .btn.pri').click()};
  await go('3시 병원 정기검진 예약');let s=await S(p);ok('시간 적은 일정은 할 일로',s.tasks.length===1&&s.tasks[0].time==='15:00'&&s.tasks[0].text==='병원 정기검진 예약'&&s.tasks[0].day==='2026-12-30',s.tasks);
  await p.reload();await p.clock.runFor(500);await go('엄마 생신');s=await S(p);ok('시간 없는 일정은 그대로',s.annivs.length===1&&s.tasks.length===1)},
async 습관으로(){const p=await open(base({reps:[{id:'r1',text:'영어',tag:1,type:'week',dows:[1],start:'2026-12-29',skip:[]}],tasks:[T('t1',{text:'영어',rep:'r1',day:'2026-12-29',week:4,done:true,doneAt:'2026-12-29'})],logs:{'2026-12-29':{60:'t1',61:'t1'}}}));
  await tab(p,'습관');await p.locator('button',{hasText:'습관으로'}).first().click();let s=await S(p);const v=s.logs['2026-12-29'][60];ok('칠한 시간이 남음',v.startsWith('e:')&&s.ents[v.slice(2)].text==='영어',s.logs);await p.locator('.toast button').click();s=await S(p);ok('습관으로 되돌리기',s.reps.length===1&&s.habits.length===0&&s.logs['2026-12-29'][60]==='t1')},
async 습관계산(){const hchk={};for(let i=0;i<600;i++){const x=new Date(Date.UTC(2026,11,29)-i*864e5),d=x.toISOString().slice(0,10);hchk[d]=['h1'];if([1,3,5].includes(x.getUTCDay()))hchk[d].push('h2')}
  const p=await open(base({hchk,habits:[{id:'h1',name:'물',tag:null,since:'2025-01-01'},{id:'h2',name:'헬스',tag:null,goal:3,since:'2025-01-01'}]}));await tab(p,'습관');const t=await p.locator('#app').innerText();ok('600일 연속',t.includes('600'),t.slice(0,300));ok('다 한 달은 100%',!/9[0-9]%/.test(t)&&t.includes('100%'),t.match(/\d+%/g))},
async 화면(){const D='2026-12-29',tasks=Array.from({length:8},(_,i)=>T('바쁜 일 '+i,{day:D,week:4,time:'1'+i+':00',src:'m'}));const d=base({tasks,annivs:[{id:'a',name:'엄마 생신',date:D,rule:{k:'once'}}],diary:{[D]:'바빴다 정말로 바빴던 하루였다'}});
  for(const [w,h,f] of [[360,740,1],[360,740,1.3],[320,640,1.3],[740,360,1]]){d.settings.font=f;const p=await open(d,undefined,{w,h});await p.locator('.cal button[data-d="'+D+'"]').click();await p.clock.runFor(300);
    await p.locator('.pop-a button',{hasText:'데일리'}).click();ok(w+'×'+h+' '+f+'배 말풍선 버튼 눌림',(await p.locator('.dhead').count())===1);await tab(p,'먼슬리');await p.locator('.row .txt').last().click();ok(w+'×'+h+' '+f+'배 할 일 눌림',(await S(p)).tasks.some(t=>t.done));await tab(p,'데일리');const o=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);ok('데일리 안 넘침',o<=2,o)}},
async 저장(){const p=await open(base());await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('Quota')}});await p.fill('#mQuick','하나');await p.press('#mQuick','Enter');ok('저장 실패 띠',(await p.locator('.demo').innerText()).includes('저장되지 않아요'));
  const q=await open({diary:{'2026-12-01':'글'}});ok('모양 틀린 기록은 따로 보관',await q.evaluate(()=>(localStorage.getItem('dumpu.v1.broken')||'').includes('글')))},
async 새기능(){const p=await open(base({tasks:[T('회의',{day:'2026-12-29',week:4,time:'10:00',src:'d'}),T('전화',{day:'2026-12-29',week:4,src:'d'}),T('청소',{day:'2026-12-29',week:4,src:'d'}),T('빨래',{day:'2026-12-29',week:4,src:'d'}),...Array.from({length:7},(_,i)=>T('이달 '+i))]}),'2026-12-29T17:00:00+09:00');
  const pk=async(id,v)=>{await p.fill(id,v);return p.locator('.peek').innerText()};
  let v=await pk('#mQuick','내년 1월 5일 3시 치과');ok('미리 보기 날짜·시간',v==='→ 2027년 1/5(화) 15:00 · 치과',v);v=await pk('#mQuick','다음 달 이사');ok('날짜 없음도 알려 주기',v.includes('12월 · 날짜 없음'),v);
  await p.locator('.tags .chip',{hasText:'집'}).first().click();ok('다시 그려도 미리 보기 유지',(await p.locator('.peek').innerText()).includes('이사'));await p.fill('#mQuick','');
  await tab(p,'위클리');v=await pk('#wAdd','장보기');ok('위클리 미리 보기',v==='→ 5주차 · 장보기',v);await p.fill('#wAdd','');
  await tab(p,'데일리');v=await pk('#dAdd','밤 12시 카운트');ok('데일리 미리 보기',v==='→ 12/30(수) 00:00 · 카운트',v);await p.press('#dAdd','Enter');let s=await S(p),l=s.tasks[s.tasks.length-1];ok('미리 본 대로 저장',l.day==='2026-12-30'&&l.time==='00:00'&&l.month==='2026-12',l);
  ok('6시 전엔 마무리 없음',!(await p.locator('#app').innerText()).includes('하루 마무리'));
  const g=p.locator('.row',{hasText:/^이달/});ok('이번 달에서 5개만',(await g.count())===5);await p.locator('button',{hasText:'더 보기 2개'}).click();ok('더 보기',(await g.count())===7);await g.first().locator('button').click();s=await S(p);ok('이날로 가져오기',s.tasks.find(t=>t.id==='이달 0').day==='2026-12-29');await p.locator('.toast button').click();ok('가져오기 되돌리기',(await S(p)).tasks.find(t=>t.id==='이달 0').day===null);
  await p.locator('.row',{hasText:'빨래'}).locator('.morebtn').click();await p.locator('.sheet button',{hasText:'내일로 미루기'}).click();ok('⋯ 미루기',(await S(p)).tasks.find(t=>t.id==='빨래').day==='2026-12-30');await p.locator('.toast button').click();
  await p.locator('.row',{hasText:'빨래'}).locator('.morebtn').click();await p.locator('.sheet .btn.del').click();ok('⋯ 지우기',!(await S(p)).tasks.some(t=>t.id==='빨래'));await p.locator('.toast button').click();
  await p.locator('.row',{hasText:'빨래'}).locator('.morebtn').click();await p.locator('.sheet button',{hasText:'고치기'}).click();ok('⋯ 고치기',(await p.locator('.sheet h3').innerText())==='할 일 고치기');await p.locator('.shx').click();
  await back(p,'2026-12-29T21:00:00+09:00');await p.locator('.late-box button',{hasText:'정리하기'}).click();const c=(t,k)=>p.locator('.wrapl .set',{hasText:t}).locator('button',{hasText:k}).click();await c('전화','이번 주');await c('청소','지우기');await c('빨래','그대로');await p.locator('.sheet .btn.pri').click();s=await S(p);const f=x=>s.tasks.find(t=>t.id===x);
  ok('하루 마무리',f('회의').day==='2026-12-30'&&f('회의').time==='10:00'&&f('전화').day===null&&f('전화').week===4&&!f('청소')&&f('빨래').day==='2026-12-29',s.tasks.slice(0,4));await p.locator('.toast button').click();s=await S(p);ok('마무리 되돌리기',f('회의').day==='2026-12-29'&&!!f('청소'));
  for(const w of [320,360]){await p.setViewportSize({width:w,height:640});for(const t of ['먼슬리','위클리','데일리']){await tab(p,t);const o=await p.evaluate(()=>[document.documentElement.scrollWidth-document.documentElement.clientWidth,Math.min(...[...document.querySelectorAll('.row .txt')].map(e=>e.clientWidth||e.offsetWidth))]);ok(w+' '+t+' 안 넘침',o[0]<=2&&o[1]>60,o)}}},
async 창둘(){const p=await open(base());const q=await p.context().newPage();q.on('pageerror',e=>errs.push(e.message));await q.goto(URL);await q.fill('#mQuick','창2');await q.press('#mQuick','Enter');await p.waitForFunction(()=>document.body.innerText.includes('창2'),null,{timeout:4000}).catch(()=>{});await p.fill('#mQuick','창1');await p.press('#mQuick','Enter');const s=await S(p);ok('창 두 개에서 적은 일이 모두 남음',s.tasks.map(t=>t.text).sort().join()==='창1,창2',s.tasks.map(t=>t.text))}
};
await Promise.all(Object.entries(jobs).filter(([k])=>!process.argv[2]||k===process.argv[2]).map(async([k,f])=>{try{await f()}catch(e){ok(k+' 중단',false,e.message.slice(0,300))}}));
ok('화면 오류 없음',!errs.length,errs.slice(0,3));await b.close();srv.close()})();
