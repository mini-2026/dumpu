// 위클리 이번 주 습관: 이 주 내내 쉬는 습관은 0/0으로 보이지 않아야 해요 (node tests/week_habits.js)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:360,height:740}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{if(sessionStorage.getItem('x'))return;sessionStorage.setItem('x',1);const f=x=>x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');const n=new Date();const m=new Date(n);m.setDate(n.getDate()-((n.getDay()+6)%7));const su=new Date(m);su.setDate(m.getDate()+6);const A=f(m),B=f(su),T=f(n);const d={tasks:[],reps:[],annivs:[],aways:[],routines:[],logs:{},ents:{},diary:{},mood:{},habits:[{id:'h1',name:'헬스',tag:'',dows:null,since:'2020-01-01',pauses:[{a:A,b:B}]},{id:'h2',name:'독서',tag:'',dows:null,since:'2020-01-01'}],hchk:{[T]:['h2']},hnote:{},settings:{remind:10,alarm:false,time:'08:00',tags:['회사','집','약속'],tagColor:[4,2,0],hol:true,early:false,late:false,hourly:false,hFrom:9,hTo:22,palV:2}};localStorage.setItem('dumpu.v1',JSON.stringify(d));localStorage.setItem('dumpu.v1.tips',JSON.stringify({monthly:1,weekly:1,daily:1,habit:1}))});
await p.goto('file://'+require('path').resolve(__dirname,'../android/assets/index.html'));await p.waitForTimeout(1000);
await p.locator('nav.bar button',{hasText:'위클리'}).click();await p.waitForTimeout(400);
const t=(await p.locator('.hbar').allInnerTexts()).join(' ');if(t.includes('0/0')||!t.includes('독서 1/7')){console.log('❌ 이번 주 습관',t);process.exitCode=1}else console.log('✅ 이번 주 습관: 쉬는 습관 숨김');
if(errs.length){console.log('❌ 오류',errs);process.exitCode=1}await b.close()})();
