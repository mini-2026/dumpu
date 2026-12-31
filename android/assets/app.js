/* 이미지로 저장할 때도 우리 글꼴이 쓰이게 미리 불러와요 */
try{['400 16px NotoKR','700 16px NotoKR','16px AppSym','16px AppEmoji'].forEach(function(f){document.fonts.load(f).catch(function(){})})}catch(e){}
(function(){
const B=window.Bridge&&window.Bridge.isApp&&window.Bridge.isApp()?window.Bridge:null; // 안드로이드 앱일 때만
const KEY='dumpu.v1';
const DOW=['월','화','수','목','금','토','일'];
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const dowOf=s=>(parse(s).getDay()+6)%7;
const md=s=>{if(!isDate(s))return '';const d=parse(s);return (d.getMonth()+1)+'/'+d.getDate()+'('+DOW[dowOf(s)]+')'};
const todayS=()=>ymd(new Date());
// 조사 고르기: 받침에 따라 을/를, 으로/로 (받침이 ㄹ이면 로)
const jong=w=>{const d=String(w).replace(/["'”’)\]\s.…]+$/,'').slice(-1),c=d.charCodeAt(0);if(c>=0xAC00&&c<=0xD7A3)return (c-0xAC00)%28;return /[036]/.test(d)?1:/[178]/.test(d)?8:/[LMN]/i.test(d)?4:0};
const eul=w=>w+(jong(w)?'을':'를');
const ro=w=>{const j=jong(w);return w+(j&&j!==8?'으로':'로')};
const mkOf=s=>s.slice(0,7);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const isDate=s=>{if(typeof s!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s))return false;const d=parse(s);return ymd(d)===s&&d.getFullYear()>=2000&&d.getFullYear()<=2100};
const isTime=s=>typeof s==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(s);
// 끝나는 시간(end): 시작(time)이 있을 때만. 시작보다 이르면 다음 날로 보되 12시간까지만 (23:00~01:00)
const tMin=s=>+s.slice(0,2)*60+ +s.slice(3),minT=m=>pad(Math.floor(m/60)%24)+':'+pad(m%60);
function endMin(t){if(!isTime(t.time)||!isTime(t.end))return null;const s=tMin(t.time);let e=tMin(t.end);if(e<=s){e+=1440;if(e-s>720)return null}return e}
function setEnd(t,e){t.end=e;if(endMin(t)==null)delete t.end}
const tmOf=t=>t.time?t.time+(endMin(t)!=null?'~'+t.end:''):'';
const MOODS=['😆','😊','🙂','😐','😔','😢','😠','😴']; // 오늘 기분
const MOOD_NAMES=['아주 좋음','좋음','괜찮음','보통','울적함','슬픔','화남','피곤함']; // 화면 읽기용 이름
// 기분은 이모지로 저장하고(예전 기록·백업 그대로), 화면과 이미지에서만 그림으로 보여요
const MOOD_IMGS=(window.MOOD_PICS||[]).map(u=>{const i=new Image();i.src=u;return i});
function moodPic(m){const i=MOODS.indexOf(m);return h('img',{class:'mpic',src:(window.MOOD_PICS||[])[i]||'',alt:MOOD_NAMES[i]||''})}
function moodDraw(g,m,x,y,size,tx){const im=MOOD_IMGS[MOODS.indexOf(m)],ok=im&&im.complete&&im.naturalWidth;if(ok)g.drawImage(im,x,y-size*.86,size,size);else g.fillText(m,x,y);g.fillText(tx,x+size+10,y);return size+10+g.measureText(tx).width}
const blank=()=>({tasks:[],reps:[],annivs:[],aways:[],routines:[],logs:{},ents:{},diary:{},mood:{},habits:[],hchk:{},hnote:{},settings:{remind:10,alarm:false,time:'08:00',tags:['회사','집','약속'],tagColor:[4,2,0],hol:true,early:false,late:false,hourly:false,hFrom:9,hTo:22,palV:2,theme:'light',thLight:true}});

// ── 공휴일 (한국천문연구원 월력요항·정부 발표 기준, 2026~2028)
const HOL={
 2026:{'01-01':'신정','02-16':'설 연휴','02-17':'설날','02-18':'설 연휴','03-01':'삼일절','03-02':'대체공휴일','05-01':'노동절','05-05':'어린이날','05-24':'부처님오신날','05-25':'대체공휴일','06-03':'지방선거','06-06':'현충일','07-17':'제헌절','08-15':'광복절','08-17':'대체공휴일','09-24':'추석 연휴','09-25':'추석','09-26':'추석 연휴','10-03':'개천절','10-05':'대체공휴일','10-09':'한글날','12-25':'성탄절'},
 2027:{'01-01':'신정','02-06':'설 연휴','02-07':'설날','02-08':'설 연휴','02-09':'대체공휴일','03-01':'삼일절','05-01':'노동절','05-03':'대체공휴일','05-05':'어린이날','05-13':'부처님오신날','06-06':'현충일','07-17':'제헌절','07-19':'대체공휴일','08-15':'광복절','08-16':'대체공휴일','09-14':'추석 연휴','09-15':'추석','09-16':'추석 연휴','10-03':'개천절','10-04':'대체공휴일','10-09':'한글날','10-11':'대체공휴일','12-25':'성탄절','12-27':'대체공휴일'},
 2028:{'01-01':'신정','01-26':'설 연휴','01-27':'설날','01-28':'설 연휴','03-01':'삼일절','04-12':'국회의원선거','05-01':'노동절','05-02':'부처님오신날','05-05':'어린이날','06-06':'현충일','07-17':'제헌절','08-15':'광복절','10-02':'추석 연휴','10-03':'추석·개천절','10-04':'추석 연휴','10-05':'대체공휴일','10-09':'한글날','12-25':'성탄절'}
};
// 표가 없는 해는 날짜가 고정된 공휴일만 (설·추석·부처님오신날은 음력이라 빠짐)
const FIX={'01-01':'신정','03-01':'삼일절','05-01':'노동절','05-05':'어린이날','06-06':'현충일','07-17':'제헌절','08-15':'광복절','10-03':'개천절','10-09':'한글날','12-25':'성탄절'};
const MEMO={'05-08':'어버이날','05-15':'스승의날'};
function holOf(s){
  if(!data().settings.hol)return null;
  const y=+s.slice(0,4),k=s.slice(5);
  if(HOL[y])return HOL[y][k]||null;
  const f=FIX[k];if(!f)return null;
  if(y<2026&&(k==='05-01'||k==='07-17'))return null;
  return f;
}
// 음력: 기기에 있는 한국 음력(단기) 달력으로 계산 (인터넷 안 씀)
const LUNAR_OK=(()=>{try{const p=new Intl.DateTimeFormat('en-u-ca-dangi',{month:'numeric',day:'numeric'}).formatToParts(new Date(2026,1,17));return p.some(x=>x.type==='month'&&x.value==='1')&&p.some(x=>x.type==='day'&&x.value==='1')}catch(e){return false}})();
const lunarCache=new Map();
function lunarOf(s){
  if(!LUNAR_OK)return null;
  if(lunarCache.has(s))return lunarCache.get(s);
  let r=null;
  try{const p=new Intl.DateTimeFormat('en-u-ca-dangi',{month:'numeric',day:'numeric'}).formatToParts(parse(s));
    const mo=(p.find(x=>x.type==='month')||{}).value||'',dd=(p.find(x=>x.type==='day')||{}).value||'';
    const m=parseInt(mo,10),d=parseInt(dd,10);if(m>=1&&m<=12&&d>=1&&d<=30)r={m,d,leap:/bis/.test(mo)}}catch(e){}
  if(lunarCache.size>3000)lunarCache.clear();
  lunarCache.set(s,r);return r;
}
// 여행·휴가처럼 시간표를 쉬는 날 (기간으로 한 번에)
function awayOf(s){return (data().aways||[]).find(a=>a.from<=s&&s<=a.to)||null}
function labelsOf(s){
  const out=[];const k=s.slice(5);
  const aw=awayOf(s);if(aw)out.push({t:'✈️ '+aw.name,c:'away'});
  const hl=holOf(s);if(hl)out.push({t:hl,c:'hol'});
  if(data().settings.hol&&MEMO[k])out.push({t:MEMO[k],c:'memo'});
  for(const a of data().annivs)if(ruleHits(annivRule(a),a.date,s))out.push({t:a.name,c:'ann',a});
  return out;
}

// 저장 (이 폰에만)
let real=blank();
let brokenSaved=false;
try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v&&!Array.isArray(v.tasks))throw 0;if(v){real=Object.assign(blank(),v);real.settings=Object.assign(blank().settings,{tagColor:undefined,palV:1},v.settings||{})}}catch(e){
/* 화면 색 기본은 밝게(12/21): 예전 기본값 '폰 설정 따라'는 한 번만 밝게로 */
if(!real.settings.thLight2||!['auto','light','dark'].includes(real.settings.theme))real.settings.theme='light';real.settings.thLight=true;real.settings.thLight2=true;/* 12/21 저장된 화면 색을 한 번 밝게 */
  // 저장된 글을 읽지 못하면 덮어쓰기 전에 따로 옮겨 두고 한 번 알려 줘요
  try{const raw=localStorage.getItem(KEY);if(raw){localStorage.setItem(KEY+'.broken',raw);brokenSaved=true}}catch(e2){}}
// 저장 데이터 일부가 망가져도 앱이 빈 화면이 되지 않게 모양 맞추기
if(!Array.isArray(real.tasks))real.tasks=[];real.tasks=real.tasks.filter(t=>t&&typeof t==='object'&&typeof t.text==='string'&&t.text.trim()&&typeof t.id==='string');
// 할 일 하나하나 모양 맞추기 (예전 백업으로 완료 날짜가 비어 흰 화면이 되던 문제 등)
for(const t of real.tasks){if(t.day!=null&&!isDate(t.day))t.day=null;if(t.time!=null&&!isTime(t.time))t.time=null;setEnd(t,t.end);
  if(typeof t.month!=='string'||!/^\d{4}-\d\d$/.test(t.month))t.month=t.day?t.day.slice(0,7):todayS().slice(0,7);
  if(t.week!=null&&!(Number.isInteger(t.week)&&t.week>=0&&t.week<6))t.week=null;
  {const sb=cleanSubs(t.subs);if(sb)t.subs=sb;else delete t.subs}
  t.done=t.done===true;if(t.done){if(!isDate(t.doneAt))t.doneAt=t.day||todayS()}else t.doneAt=null}
if(!Array.isArray(real.reps))real.reps=[];real.reps=real.reps.filter(r=>r&&typeof r==='object'&&typeof r.text==='string'&&['week','month','nthM'].includes(r.type));for(const r of real.reps){if(!isDate(r.start))r.start=todayS();if(!Array.isArray(r.skip))r.skip=[];if(r.time!=null&&!isTime(r.time))r.time=null;setEnd(r,r.end)}
// 예전 버전 데이터 고치기: 매주 반복이 요일 하나였던 것 → 여러 요일
for(const r of real.reps){if(r.type==='week'&&!Array.isArray(r.dows))r.dows=[r.dow|0]}
if(!Array.isArray(real.annivs))real.annivs=[];real.annivs=real.annivs.filter(x=>x&&typeof x==='object'&&typeof x.name==='string'&&isDate(x.date));
if(!Array.isArray(real.aways))real.aways=[];real.aways=real.aways.filter(x=>x&&typeof x==='object'&&typeof x.name==='string'&&isDate(x.from)&&isDate(x.to)&&x.from<=x.to).slice(0,300);
if(!Array.isArray(real.routines))real.routines=[];if(!real.rtAuto||typeof real.rtAuto!=='object'||Array.isArray(real.rtAuto))real.rtAuto={};real.routines=real.routines.filter(x=>x&&typeof x==='object'&&typeof x.name==='string'&&Array.isArray(x.items));for(const r of real.routines){r.tag=Number.isInteger(r.tag)&&r.tag>=0&&r.tag<8?r.tag:null;r.dows=Array.isArray(r.dows)?[...new Set(r.dows.filter(v=>Number.isInteger(v)&&v>=0&&v<7))].sort():null;if(r.dows&&!r.dows.length)r.dows=null;r.noTime=r.noTime===true;r.items=r.items.filter(i=>i&&typeof i.text==='string'&&i.text).map(i=>({text:i.text.slice(0,200),time:isTime(i.time)?i.time:null,end:endMin(i)!=null?i.end:undefined,tag:(Number.isInteger(i.tag)&&i.tag>=0&&i.tag<8?i.tag:null)}))}
if(!real.logs||typeof real.logs!=='object'||Array.isArray(real.logs))real.logs={};
if(!real.ents||typeof real.ents!=='object'||Array.isArray(real.ents))real.ents={};
if(!real.diary||typeof real.diary!=='object'||Array.isArray(real.diary))real.diary={};
if(!Array.isArray(real.habits))real.habits=[];real.habits=real.habits.filter(x=>x&&typeof x==='object'&&typeof x.id==='string'&&typeof x.name==='string');
if(!real.hchk||typeof real.hchk!=='object'||Array.isArray(real.hchk))real.hchk={};
if(!real.hnote||typeof real.hnote!=='object'||Array.isArray(real.hnote))real.hnote={};
if(!real.mood||typeof real.mood!=='object'||Array.isArray(real.mood))real.mood={};
for(const k in real.mood)if(!isDate(k)||!MOODS.includes(real.mood[k]))delete real.mood[k];
for(const k in real.hchk)if(!Array.isArray(real.hchk[k]))delete real.hchk[k];for(const k in real.diary)if(typeof real.diary[k]!=='string')delete real.diary[k];
if(real.timer&&!(real.timer&&typeof real.timer.id==='string'&&Number.isFinite(real.timer.start)&&real.timer.start<=Date.now()&&Date.now()-real.timer.start<24*3600e3))delete real.timer; // 24시간 넘게 켜진 타이머는 꺼요
if(real.timer&&real.timer.focus!=null&&real.timer.focus!==25)delete real.timer.focus;
{const S=real.settings;if(!Array.isArray(S.tags)||!S.tags.length)S.tags=['회사','집','약속'];S.tags=S.tags.slice(0,8);
 if(!Array.isArray(S.tagColor))S.tagColor=[];S.tags.forEach((_,i)=>{if(!(S.tagColor[i]>=0&&S.tagColor[i]<8))S.tagColor[i]=i%8});S.tagColor.length=S.tags.length
 if(S.palV!==2){const MAP=[4,3,1,6,5,2,3,7];S.tagColor=S.tagColor.map(o=>MAP[o]);S.palV=2} // 예전 색(파랑·청록·주황·분홍·보라·노랑·초록·회색) → 가장 비슷한 새 색
}
let demo=null;
const data=()=>demo||real;
let saveWarnT=0,saveFail=false;
// 웹에서 창 두 개를 켜 두고 고치면, 다른 창이 저장한 것과 내가 바꾼 것을 함께 남겨요 (b: 마지막으로 읽은 것, m: 이 창, t: 저장된 것)
let lastRaw=null;try{lastRaw=brokenSaved?null:localStorage.getItem(KEY)}catch(e){}
function merge3(b,m,t){
  const J=JSON.stringify,jm=J(m),jt=J(t),jb=J(b),ob=x=>x&&typeof x==='object'&&!Array.isArray(x),own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  if(jt===jm||jt===jb)return m;if(jm===jb)return t;
  const idA=x=>Array.isArray(x)&&x.every(y=>ob(y)&&typeof y.id==='string');
  if(idA(m)&&idA(t)){const B2=new Map((idA(b)?b:[]).map(x=>[x.id,x])),T2=new Map(t.map(x=>[x.id,x])),M2=new Set(m.map(x=>x.id)),o=[];
    for(const x of m){if(T2.has(x.id))o.push(merge3(B2.get(x.id),x,T2.get(x.id)));else if(!B2.has(x.id)||J(x)!==J(B2.get(x.id)))o.push(x)}
    for(const x of t)if(!M2.has(x.id)&&!B2.has(x.id))o.push(x);return o}
  if(ob(m)&&ob(t)){const bb=ob(b)?b:{},o={};for(const k of new Set([...Object.keys(m),...Object.keys(t)])){
      if(!own(m,k)){if(!own(bb,k))o[k]=t[k]}else if(!own(t,k)){if(!own(bb,k)||J(m[k])!==J(bb[k]))o[k]=m[k]}else o[k]=merge3(bb[k],m[k],t[k])}
    return Object.assign(Object.keys(m).reduce((x,k)=>(delete x[k],x),m),o)} // 열린 창이 잡고 있는 할 일이 바뀌지 않게 같은 것을 고쳐요
  return m}
function syncOther(){
  if(B||lastRaw==null)return;const raw=localStorage.getItem(KEY);if(!raw||raw===lastRaw)return;
  let t,b;try{t=JSON.parse(raw);b=JSON.parse(lastRaw)}catch(e){return}if(!t||!Array.isArray(t.tasks))return;
  real=merge3(b,real,t);const seen=new Map();real.tasks=real.tasks.filter(x=>{if(!x.rep||!x.day)return true;const k=x.rep+'|'+x.day,y=seen.get(k);if(!y){seen.set(k,x);return true}if(x.done&&!y.done){y.done=true;y.doneAt=x.doneAt}return false})}
// 두 달 넘게 남은 반복 할 일 중 손대지 않은 것은 저장하지 않아요 (그 달을 열면 다시 만들어져요).
// 달을 넘겨 보기만 해도 미래 반복이 계속 쌓이던 문제를 막아요.
const STD_KEYS=new Set(['id','text','tag','rep','month','week','day','time','end','done','doneAt']);
function slimTasks(k,v){
  if(k!=='tasks'||!Array.isArray(v)||!this||!Array.isArray(this.reps)||!this.reps.length)return v;
  const lim=ymd(new Date(Date.now()+62*864e5)),R=new Map(this.reps.map(r=>[r.id,r]));
  return v.filter(t=>{if(!t||!t.rep||t.done||!t.day||t.day<=lim)return true;const r=R.get(t.rep);
    if(!r||t.text!==r.text||(t.tag??null)!==(r.tag??null)||(t.time||null)!==(r.time||null)||(t.end||null)!==(r.end||null))return true;
    for(const x in t)if(!STD_KEYS.has(x))return true;return false})}
function save(){quickCache=null;if(demo)return;try{syncOther();const raw=JSON.stringify(real,slimTasks);localStorage.setItem(KEY,raw);lastRaw=raw;saveFail=false}catch(e){saveFail=true;
  // 저장 공간이 꽉 찼을 때 조용히 넘어가지 않고 알려 주기 (30초에 한 번)
  if(Date.now()-saveWarnT>30000){saveWarnT=Date.now();setTimeout(()=>toast('앱 저장 공간이 가득 차서 방금 적은 내용을 저장하지 못했어요. 설정에서 백업해 둔 뒤 끝낸 할 일을 지워 주세요'),0)}}
  syncNative()}
const byOrd=(a,b)=>(a.ord??1e9)-(b.ord??1e9);
const byTime=(a,b)=>(a.time||'99')<(b.time||'99')?-1:(a.time||'99')>(b.time||'99')?1:0;
// 위젯·알림이 쓸 오늘부터 2주치 할 일만 앱(네이티브)에 넘긴다
function syncNative(){
  if(!B)return;
  try{
    const days={};const base=parse(todayS());const t0s=todayS();
    for(let i=0;i<14;i++){const x=new Date(base);x.setDate(base.getDate()+i);const s=ymd(x);
      days[s]=real.tasks.filter(t=>t.day===s&&!awayHide(t,s)).sort(byTime).slice(0,30).map(t=>({id:t.id,text:((t.time?tmOf(t)+' ':'')+t.text).slice(0,60),done:!!t.done}))}
    // 습관 ♥ 줄: 앞으로 2주 날짜마다 넘겨서, 앱을 안 연 날에도 위젯에 그날 습관이 보이게
    for(const s of Object.keys(days))days[s]=days[s].concat(real.habits.filter(x=>!x.arch&&habitOn(x,s)).map(x=>({id:'h:'+x.id,text:(x.icon?x.icon+' ':'')+x.name.slice(0,20),done:((real.hchk||{})[s]||[]).includes(x.id),r:true})));
    const t0=todayS(),L=real.logs[t0]||{},filled=[];
    for(let hh=0;hh<24;hh++){let n=0;for(let k=0;k<6;k++)if(L[hh*6+k])n++;if(n>=3)filled.push(hh)} // 반 이상 적은 시간은 안 물어봄
    const S=real.settings;
    const hab=real.habits.filter(x=>!x.arch&&x.time).map(x=>({id:x.id,text:(x.icon?x.icon+' ':'')+x.name.slice(0,20),time:x.time,dows:x.goal?[]:(x.dows||[]),pauses:x.pauses||[],met:!!x.goal&&weekCount(x,t0s)>=x.goal}));
    // 할 일 시간 알림 (앞으로 2주, 끝내지 않은 일) + 25분 집중 끝 알림. 울릴 시각(ms)과 글을 미리 만들어 넘김
    const rem=[],now=Date.now(),R=[-1,0,10,30,60].includes(S.remind)?S.remind:10;
    if(R>=0)for(const t of real.tasks){if(t.done||!t.time||!isDate(t.day)||!isTime(t.time))continue;
      const [hh,mm]=t.time.split(':').map(Number),at=parse(t.day).getTime()+(hh*60+mm-R)*60e3;
      if(at>now&&at<now+15*864e5)rem.push({id:t.id,at,t:'⏰ '+t.time+' '+t.text.slice(0,40)+(R?' · '+(R===60?'1시간':R+'분')+' 뒤예요':' · 지금 할 시간이에요')})}
    rem.sort((a,b)=>a.at-b.at);rem.length=Math.min(rem.length,60);
    const T=real.timer;if(T&&T.focus){const t=real.tasks.find(x=>x.id===T.id);const at=T.start+T.focus*60e3;if(at>now)rem.unshift({id:'focus',at,t:'🍅 '+T.focus+'분 집중 끝! '+(t?'"'+t.text.slice(0,20)+'" ':'')+'5분 쉬어요'})}
    if(rem.length&&!S.remAsked&&!demo){S.remAsked=true;try{localStorage.setItem(KEY,JSON.stringify(real))}catch(e){}B.requestNoti()}
    B.sync(JSON.stringify({days,alarm:!!S.alarm,time:S.time,hourly:!!S.hourly,hFrom:S.hFrom|0,hTo:S.hTo|0,filledDay:t0,filled,hab,rem}));
  }catch(e){}
}
// 위젯에서 체크한 것을 앱 데이터에 반영
function applyWidgetOps(){
  if(!B)return;
  let ops=[];try{ops=JSON.parse(B.takeOps()||'[]')}catch(e){}
  if(!Array.isArray(ops)||!ops.length)return;
  for(const o of ops){
    if(typeof o.id==='string'&&o.id.startsWith('h:')&&typeof o.done==='boolean'){ // 위젯에서 습관 체크
      const hb=real.habits.find(x=>x.id===o.id.slice(2));const d=isDate(o.at)?o.at:todayS();if(!hb)continue;
      const a=real.hchk[d]||[];real.hchk[d]=o.done?[...new Set([...a,hb.id])]:a.filter(x=>x!==hb.id);if(!real.hchk[d].length)delete real.hchk[d];continue}
    const t=real.tasks.find(x=>x.id===o.id);if(!t||typeof o.done!=='boolean')continue;
    t.done=o.done;t.doneAt=o.done?(isDate(o.at)?o.at:todayS()):null}
  save();
}

const now=new Date();
let st={tab:'monthly',y:now.getFullYear(),m:now.getMonth(),week:null,day:todayS(),sel:todayS(),addTag:null,pick:null};

// 같은 달을 여러 번 계산하지 않게 기억해 둬요 (할 일이 많을 때 빨라져요)
const wkCache=new Map();
function weeksOf(y,m){const k=y*12+m;let v=wkCache.get(k);if(!v){v=weeksOf0(y,m);if(wkCache.size>48)wkCache.clear();wkCache.set(k,v)}return v}
function weeksOf0(y,m){
  const first=new Date(y,m,1),last=new Date(y,m+1,0);
  const s=new Date(first);s.setDate(1-((first.getDay()+6)%7));
  const out=[];
  for(let d=new Date(s);d<=last;d.setDate(d.getDate()+7)){
    const days=[];for(let i=0;i<7;i++){const x=new Date(d);x.setDate(d.getDate()+i);days.push(ymd(x))}
    out.push(days);
  }
  return out;
}
const mKey=()=>st.y+'-'+pad(st.m+1);
function sameWeek(t,first){if(!t.month||t.week==null)return false;const [y,m]=t.month.split('-').map(Number);const ws=weeksOf(y,m-1)[t.week];return !!ws&&ws[0]===first}
function weekOfDay(s){const d=parse(s);return weeksOf(d.getFullYear(),d.getMonth()).findIndex(w=>w.includes(s))}
function curWeekIdx(){const ws=weeksOf(st.y,st.m);const i=ws.findIndex(w=>w.includes(todayS()));return i<0?0:i}
const isThisMonth=()=>mKey()===mkOf(todayS());
function setDay(t,s){t.day=s;if(s){t.month=mkOf(s);t.week=weekOfDay(s)}}

// 할 일이 끝나야 하는 마지막 날 (날짜 > 주차 > 달)
function dueEnd(t){
  if(t.day)return t.day;
  const[y,m]=t.month.split('-').map(Number);
  if(t.week!=null){const w=weeksOf(y,m-1)[t.week];if(w)return w[6]}
  return ymd(new Date(y,m,0));
}
const isLate=t=>!t.done&&!t.rep&&!(t.ra&&t.ra===t.day)&&dueEnd(t)<todayS();
const lateList=()=>data().tasks.filter(isLate);

// ── 반복 규칙 공통 (구글 캘린더·타임트리처럼 'N째 주 X요일', '마지막 주'까지)
const ORD=['첫째','둘째','셋째','넷째','다섯째'];
const lastDayOf=s=>new Date(+s.slice(0,4),+s.slice(5,7),0).getDate();
const nthOf=s=>Math.ceil(+s.slice(8)/7);
const isLastWd=s=>+s.slice(8)+7>lastDayOf(s);
function nthHit(n,w,s){return dowOf(s)===w&&(n===-1?isLastWd(s):nthOf(s)===n)}
const nthName=n=>n===-1?'마지막':ORD[n-1];
// rule.k: once | week(dows) | month(dom) | nthM(n,w) | year | nthY(m,n,w) | lunar(lm,ld)
function ruleHits(r,start,s){
  const k=r.k;
  if(k==='once')return s===start;
  if(k==='year')return s.slice(5)===start.slice(5)||(start.slice(5)==='02-29'&&s.slice(5)==='02-28'&&lastDayOf(s)===28); // 2/29는 윤년이 아니면 2/28에
  if(k==='lunar'){const L=lunarOf(s);return !!(L&&!L.leap&&L.m===r.lm&&L.d===r.ld&&s.slice(0,4)>=start.slice(0,4))}
  if(k==='nthY')return +s.slice(5,7)===r.m&&nthHit(r.n,r.w,s);
  if(s<start)return false;
  if(k==='week')return (r.dows||[]).includes(dowOf(s));
  if(k==='month')return +s.slice(8)===Math.min(r.dom,lastDayOf(s));
  if(k==='nthM')return nthHit(r.n,r.w,s);
  return false;
}
function ruleLabel(r,start){
  const k=r.k,sd=parse(start);
  if(k==='once')return sd.getFullYear()+'년 '+(sd.getMonth()+1)+'월 '+sd.getDate()+'일 한 번';
  if(k==='year')return '매년 '+(sd.getMonth()+1)+'월 '+sd.getDate()+'일';
  if(k==='lunar')return '매년 음력 '+r.lm+'월 '+r.ld+'일';
  if(k==='nthY')return '매년 '+r.m+'월 '+nthName(r.n)+' 주 '+DOW[r.w]+'요일';
  if(k==='month')return '매월 '+r.dom+'일';
  if(k==='nthM')return '매월 '+nthName(r.n)+' 주 '+DOW[r.w]+'요일';
  const d=[...(r.dows||[])].sort();return d.length===7?'매일':d.length===5&&d.join()==='0,1,2,3,4'?'평일마다':'매주 '+d.map(i=>DOW[i]).join('·');
}
// 반복 고르기 칸. forAnniv: 기념일용(한 번만·매년·음력까지)
function rulePicker(base,init,forAnniv){
  const sd=parse(base),w=dowOf(base),n=nthOf(base),last=isLastWd(base),M=sd.getMonth()+1,D=sd.getDate();
  const L=forAnniv?lunarOf(base):null;
  let cur=init?JSON.parse(JSON.stringify(init)):{k:forAnniv?'once':null};
  if(!cur.dows)cur.dows=[w];
  const el=h('div');
  const WD='0,1,2,3,4',isWd=()=>cur.k==='week'&&[...new Set(cur.dows)].sort().join()===WD;
  const opt=(r,label)=>{const on=r.k==='week'?(r.dows?isWd():cur.k==='week'&&!isWd()):cur.k===r.k&&(r.n==null||cur.n===r.n);return h('button',{type:'button',class:'chip'+(on?' on':''),'aria-pressed':on?'true':'false',text:label,on:{click:()=>{cur=Object.assign({},cur,r);if(r.k==='week'&&!r.dows&&isWd())cur.dows=[w];draw()}}})};
  const draw=()=>el.replaceChildren(...[
    forAnniv?null:h('p',{class:'hint rule-base',style:'margin:0 0 4px',text:(base===todayS()?'오늘('+md(base).replace(/\(.\)$/,'')+')':md(base))+(cur.k?'부터 반복해요':'부터 반복하려면 아래에서 골라 주세요')}),
    h('div',{class:'chips rules'},
      forAnniv?opt({k:'once'},'한 번만'):opt({k:null},'안 함'),
      forAnniv?opt({k:'year'},'매년 '+M+'월 '+D+'일'):null,
      forAnniv&&n<=4?opt({k:'nthY',m:M,n,w},'매년 '+M+'월 '+ORD[n-1]+' 주 '+DOW[w]+'요일'):null,
      forAnniv&&last?opt({k:'nthY',m:M,n:-1,w},'매년 '+M+'월 마지막 주 '+DOW[w]+'요일'):null,
      L&&!L.leap?opt({k:'lunar',lm:L.m,ld:L.d},'매년 음력 '+L.m+'월 '+L.d+'일'):null,
      opt({k:'month',dom:D},'매월 '+D+'일'),
      n<=4?opt({k:'nthM',n,w},'매월 '+ORD[n-1]+' 주 '+DOW[w]+'요일'):null,
      last?opt({k:'nthM',n:-1,w},'매월 마지막 주 '+DOW[w]+'요일'):null,
      forAnniv?null:opt({k:'week',dows:[0,1,2,3,4]},'평일(월~금)'),
      opt({k:'week'},'매주 (요일 고르기)')),
    cur.k==='week'?[h('div',{class:'chips dows'},DOW.map((x,i)=>{const has=cur.dows.includes(i);return h('button',{type:'button',class:'chip'+(has?' on':''),text:x,'aria-pressed':has?'true':'false',on:{click:()=>{cur.dows=has?cur.dows.filter(y=>y!==i):[...cur.dows,i];draw()}}})})),
      h('div',{class:'chips',style:'padding-left:0'},h('button',{type:'button',class:'chip',text:'월~금',on:{click:()=>{cur.dows=[0,1,2,3,4];draw()}}}),h('button',{type:'button',class:'chip',text:'주말',on:{click:()=>{cur.dows=[5,6];draw()}}}),h('button',{type:'button',class:'chip',text:'매일',on:{click:()=>{cur.dows=[0,1,2,3,4,5,6];draw()}}}))]:null,
    cur.k?h('p',{class:'rule-now',text:cur.k==='week'&&!cur.dows.length?'요일을 하나 이상 골라 주세요':'→ '+ruleLabel(cur,base)}):null].flat(Infinity).filter(x=>x!=null));
  draw();
  return {el,get:()=>cur.k?Object.assign({},cur,{dows:[...new Set(cur.dows)].sort()}):null};
}
const repRule=r=>r.type==='week'?{k:'week',dows:r.dows}:r.type==='nthM'?{k:'nthM',n:r.n,w:r.w}:{k:'month',dom:r.dom};
function ruleToRep(r,rule){r.type=rule.k==='week'?'week':rule.k==='nthM'?'nthM':'month';r.dows=rule.dows||[];if(rule.k==='month')r.dom=rule.dom;if(rule.k==='nthM'){r.n=rule.n;r.w=rule.w}return r}
const annivRule=a=>a.rule||(a.lunar?{k:'lunar',lm:a.lm,ld:a.ld}:a.yearly?{k:'year'}:{k:'once'});
// 반복에서 하나만 빼낼 때: 루틴이었다는 표시는 남김 (달력에서 글자 대신 ♥로)
function detach(t){if(!t.rep)return;const r=data().reps.find(x=>x.id===t.rep);if(r)r.skip=(r.skip||[]).concat(t.day);t.fromRep=t.rep;t.rep=null}

// 반복 할 일: 보고 있는 달에 필요한 만큼만 만든다
function repHits(r,s){return ruleHits(repRule(r),'0000-00-00',s)}
function ensureRepeats(y,m){
  const D=data();if(!D.reps.length)return;
  const last=new Date(y,m+1,0).getDate();let changed=false;
  const have=new Set();for(const t of D.tasks)if(t.rep&&t.day)have.add(t.rep+'|'+t.day);
  for(const r of D.reps){
    for(let i=1;i<=last;i++){
      const s=ymd(new Date(y,m,i));
      if(s<r.start||!repHits(r,s)||(r.skip||[]).includes(s))continue;
      if(have.has(r.id+'|'+s))continue;have.add(r.id+'|'+s);
      D.tasks.push({id:uid(),text:r.text,tag:r.tag,rep:r.id,month:mkOf(s),week:weekOfDay(s),day:s,time:r.time||null,end:r.end,done:false,doneAt:null});changed=true;
    }
  }
  if(changed)save();
}
function repLabel(r){return ruleLabel(repRule(r),todayS())}

function h(tag,a,...kids){const e=document.createElement(tag);
  if(a)for(const k in a){if(k==='on')for(const ev in a.on)e.addEventListener(ev,a.on[ev]);else if(k==='class')e.className=a[k];else if(k==='text')e.textContent=a[k];else if(a[k]!=null)e.setAttribute(k,a[k])}
  for(const c of kids.flat(Infinity)){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(c))}
  return e}
let toastT;function toast(msg,undo,label){const old=document.querySelector('.toast');if(old)old.remove();
  const t=h('div',{role:'status',class:'toast'+(undo?' has-undo':'')+(document.querySelector('#layer .sheet')?' top':'')},h('span',{text:msg}),undo?h('button',{type:'button',text:label||'되돌리기',on:{click:()=>{t.remove();undo()}}}):null);
  document.body.append(t);clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),undo?8000:2400)}
// 지우기 전에 전체 기록을 기억해 두었다가 '되돌리기'로 그대로 살리기
function snapAll(){const j=JSON.stringify(data());return()=>{const o=JSON.parse(j),D=data();for(const k of Object.keys(D))delete D[k];Object.assign(D,o);save();render()}}
// 할 일 하나를 되돌릴 수 있게 지금 상태 기억
function snap(t){const o=JSON.parse(JSON.stringify(t));return ()=>{const D=data();const cur=D.tasks.find(x=>x.id===o.id);if(cur)Object.assign(cur,o);else D.tasks.push(o);save();rerender()}}
function rerender(){const pd=popDay;render();if(pd&&st.tab==='monthly')showPop(pd)}
const svg=p=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('fill','none');s.setAttribute('stroke','currentColor');s.setAttribute('stroke-width','1.8');s.setAttribute('stroke-linecap','round');s.setAttribute('stroke-linejoin','round');const pa=document.createElementNS('http://www.w3.org/2000/svg','path');pa.setAttribute('d',p);s.append(pa);return s};
const GEAR='M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6 M19 12l2-1-1-3-2 .3-1.3-1.3.3-2-3-1-1 2h-2l-1-2-3 1 .3 2L6 7.3 4 7 3 10l2 1v2l-2 1 1 3 2-.3 1.3 1.3-.3 2 3 1 1-2h2l1 2 3-1-.3-2 1.3-1.3 2 .3 1-3-2-1z';

// "3시 병원", "오후 2시반 회의", "15:00 운동" → 시간과 할 일로 나눔
function splitTime(line){
  // "3~5시 회의", "오전 9시~오후 6시 근무", "15:00-17:30 교육", "3시부터 5시까지 회의" → 시작~끝
  {const A='(?:오전|오후|아침|저녁|밤|새벽|낮|점심)',N=['한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한','열두'],H='(?:\\d{1,2}|열한|열두|'+N.slice(0,10).join('|')+')',T='(?:\\s*:\\s*\\d{2}|\\s*시(?:\\s*반|\\s*\\d{1,2}\\s*분)?)';
    const g=line.match(new RegExp('^('+A+'?\\s*'+H+T+'?)\\s*(?:~|-|–|—|〜|부터)\\s*('+A+'?\\s*'+H+T+')\\s*(?:까지)?에?\\s+(.+)$'));
    if(g){const num=x=>x.replace(/열한|열두|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열/,w=>N.indexOf(w)+1);
      let a=num(g[1]).trim();const b=num(g[2]).trim();if(!/[시:]/.test(a))a+=b.includes(':')?':00':'시';
      const p=splitTime(a+' '+(a.includes(':')?'x':g[3])),e=b.match(/^(\D*)(\d{1,2})\s*[:시]\s*(반|\d{1,2})?/),em=e[3]==='반'?30:+(e[3]||0);
      if(p.time&&em<60&&+e[2]<=24){const s=+p.time.slice(0,2)*60+ +p.time.slice(3),q=e[1].trim()?splitTime(b+' x').time:null;
        // 끝에 오전·오후가 없으면 시작 뒤에 처음 오는 그 시각으로 (11시~1시 → 13:00, 밤 11시~1시 → 01:00)
        const h=+e[2],E=(q?[+q.slice(0,2)*60+ +q.slice(3),+q.slice(0,2)*60+ +q.slice(3)+1440]:[h,...(h<=12?[h+12]:[]),h+24].map(x=>x*60+em)).find(x=>x>s);
        if(E!=null&&(E<=1440||E-s<=720))return {text:g[3].trim(),time:p.time,end:pad(Math.floor(E/60)%24)+':'+pad(E%60),guess:p.guess,next:p.next}}
      return {text:line,time:null,bad:true}}}
  const nm=line.match(/^(정오|자정)\s+(.+)$/);if(nm)return {text:nm[2].trim(),time:nm[1]==='정오'?'12:00':'00:00',guess:0}; // "정오 점심" → 12시
  const NH={'한':1,'두':2,'세':3,'네':4,'다섯':5,'여섯':6,'일곱':7,'여덟':8,'아홉':9,'열':10,'열한':11,'열두':12};
  const m=line.replace(/^((?:오전|오후|아침|저녁|밤|새벽|낮|점심)\s*)?(열한|열두|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*시(?=\s|반|에)/,(a,b,w)=>(b||'')+NH[w]+'시').match(/^(오전|오후|아침|저녁|밤|새벽|낮|점심)?\s*(\d{1,2})(?:\s*:\s*(\d{2})|\s*시(?:\s*(반|\d{1,2})\s*분?)?)에?\s+(.+)$/);
  if(!m)return {text:line,time:null};
  let next=false,hh=+m[2],mm=m[3]!=null?+m[3]:m[4]==='반'?30:m[4]?+m[4]:0;
  const ap=m[1];let guess=false;
  if((ap==='오후'||ap==='저녁'||ap==='밤')&&hh<12)hh+=12;
  else if((ap==='오전'||ap==='밤'||ap==='저녁'||ap==='새벽')&&hh===12){hh=0;next=ap==='밤'||ap==='저녁'} // "31일 밤 12시" → 다음 날 0시
  else if((ap==='낮'||ap==='점심')&&hh>=1&&hh<=6)hh+=12; // "점심 1시" → 13시, "새벽 3시" → 3시
  else if(!ap&&m[3]==null&&hh>=1&&hh<=6){hh+=12;guess=true} // "3시 병원" → 오후 3시
  else if(!ap&&hh>=5&&hh<12&&(hh<9?/저녁|밤|야식|회식|퇴근|술|모임|약속|픽업|하원|학원/:/저녁|밤/).test(m[5]))hh+=12; // "7시 저녁 약속" → 19시. 9~11시는 '저녁'·'밤'이라고 적었을 때만
  if(hh>23||mm>59)return {text:line,time:null,bad:true};
  return {text:m[5].trim(),time:pad(hh)+':'+pad(mm),guess:guess?(hh-12):0,next};
}
// "내일 병원", "금요일 장보기", "25일 관리비", "11/20 치과", "다음 주 월요일 회의" → 날짜를 읽고 글에서 뺌
const WDN={'월':0,'화':1,'수':2,'목':3,'금':4,'토':5,'일':6};
// "금요일까지 과제"·"20일까지 보고서"·"내일까지 제출" → '까지'를 빼고 그 날에 (날짜로 못 읽으면 글 그대로)
function splitDate(line,extra){
  const r=splitDate0(line,extra);if(r)return r;
  const l2=line.replace(/^(.{0,12}?(?:\d|일|요일|욜|오늘|내일|낼|모레|글피|월말|달\s*말|주말))까지(?=\s)/,'$1');
  return l2!==line?splitDate0(l2,extra):null}
function splitDate0(line,extra){
  const t0=todayS();let m,day=null,rest=line;
  const addD=(s,n)=>{const x=parse(s);x.setDate(x.getDate()+n);return ymd(x)};
  if((m=line.match(/^(오늘|내일\s*모레|낼\s*모레|내일|낼|모레|글피)에?\s+(.+)$/))){day=addD(t0,/모레$/.test(m[1])&&m[1].length>2?2:{오늘:0,내일:1,낼:1,모레:2,글피:3}[m[1]]);rest=m[2]}
  // "이번 주말 청소"·"주말에 캠핑" → 이번 주 토요일(일요일이면 오늘), "다음 주말 캠핑" → 다음 주 토요일
  else if((m=line.match(/^(이번\s*|다음\s*|담\s*)?주말에?\s+(.+)$/))){const dw=dowOf(t0);day=m[1]&&/다음|담/.test(m[1])?addD(t0,12-dw):dw===6?t0:addD(t0,5-dw);rest=m[2]}
  // "3일 뒤 병원"·"2주 후 검진"·"일주일 뒤 반납"
  else if((m=line.match(/^(?:(\d{1,3})\s*(일|주)|(이틀|사흘|나흘|열흘|일주일|보름))\s*(?:뒤|후)에?\s+(.+)$/))){const n=m[1]?+m[1]*(m[2]==='주'?7:1):{이틀:2,사흘:3,나흘:4,열흘:10,일주일:7,보름:15}[m[3]];if(n<=366){day=addD(t0,n);rest=m[4]}}
  // "다음 달 5일 관리비" → 오늘 기준 다음 달, "이번 달 25일 정산"·"이달 25일" → 오늘 기준 이번 달, 없는 날은 그 달 마지막 날
  else if((m=line.match(/^(다음\s*달|담달|이번\s*달|이달)\s*(\d{1,2})\s*일에?\s+(.+)$/))&&+m[2]>=1&&+m[2]<=31){const x=parse(t0),k=/다음|담/.test(m[1])?1:0,y=x.getMonth()+k>11?x.getFullYear()+1:x.getFullYear(),mo=(x.getMonth()+k)%12;day=y+'-'+pad(mo+1)+'-'+pad(Math.min(+m[2],new Date(y,mo+1,0).getDate()));rest=m[3]}
  // "월말 정산"·"이번 달 말 보고서"·"다음 달 말 카드값" → 그 달 마지막 날
  else if((m=line.match(/^(월말|(?:이번\s*달|이달)\s*말|(?:다음\s*달|담달)\s*말)에?\s+(.+)$/))){const x=parse(t0),k=/다음|담/.test(m[1])?2:1;day=ymd(new Date(x.getFullYear(),x.getMonth()+k,0));rest=m[2]}
  else if((m=line.match(/^(다다음\s*주|다음\s*주|담주|이번\s*주)?\s*([월화수목금토일])(?:요일|욜)에?\s+(.+)$/))){
    const w=WDN[m[2]];let base;
    if(!m[1]&&extra&&Number.isInteger(extra.week)){const W=weeksOf(st.y,st.m)[extra.week];if(W)day=W[w]}
    if(!day){const x=parse(t0);x.setDate(x.getDate()-dowOf(t0));base=ymd(x);
      if(m[1]&&/다다음/.test(m[1]))day=addD(base,14+w);else if(m[1]&&/다음|담/.test(m[1]))day=addD(base,7+w);else if(m[1])day=addD(base,w);else{day=addD(base,w);if(day<t0)day=addD(day,7)}}
    rest=m[3]}
  // "내년 1월 5일 신년회"·"2027년 1월 7일 계약"·"2027-01-08 면접"
  else if((m=line.match(/^(올해|내년|(20\d\d)\s*[년.\/-])\s*(\d{1,2})\s*(?:월|[.\/-])\s*(\d{1,2})(?:\s*일|\.)?에?\s+(.+)$/))&&+m[3]>=1&&+m[3]<=12&&+m[4]>=1&&+m[4]<=31){const y=m[2]?+m[2]:+t0.slice(0,4)+(m[1]==='내년'?1:0),mo=+m[3];const L=new Date(y,mo,0).getDate();if(+m[4]>L)dayFix=mo+'월 '+(+m[4])+'일';day=y+'-'+pad(mo)+'-'+pad(Math.min(+m[4],L));rest=m[5]}
  else if((m=line.match(/^(\d{1,2})\s*(?:\/|월\s*|\.)\s*(\d{1,2})\s*일?에?\s+(.+)$/))){const mo=+m[1],dd=+m[2];
    if(mo>=1&&mo<=12&&dd>=1&&dd<=31){const at=y=>y+'-'+pad(mo)+'-'+pad(Math.min(dd,new Date(y,mo,0).getDate()));let y=+t0.slice(0,4);if(at(y)<addD(t0,-60))y++;
      if(dd>new Date(y,mo,0).getDate())dayFix=mo+'월 '+dd+'일';day=at(y);rest=m[3]}}
  else if((m=line.match(/^(\d{1,2})\s*일에?\s+(.+)$/))){const dn=+m[1];const s=st.y+'-'+pad(st.m+1)+'-'+pad(Math.min(dn,new Date(st.y,st.m+1,0).getDate()));if(dn>=1&&dn<=31&&isDate(s)){day=s;rest=m[2]}}
  return day?{day,rest:rest.trim()}:null}
// "다음 달 이사"·"1월에 치과"·"다음 주 워크숍" → 날짜 없이 그 달·그 주에
// "다음 달 계획 세우기"처럼 달·주가 제목의 일부면 그대로 둬요
function splitSpan(l){
  const t0=todayS(),x=parse(t0);let m;
  const keep=r=>/^(계획|목표|일정|예산|준비|정리|회고|할\s*일|스케줄|식단)/.test(r);
  if((m=l.match(/^(다다음\s*주|다음\s*주|담주)에?\s+(.+)$/))&&!keep(m[2])){x.setDate(x.getDate()-dowOf(t0)+(/다다/.test(m[1])?14:7));const s=ymd(x);return {month:mkOf(s),week:weekOfDay(s),rest:m[2]}}
  if((m=l.match(/^(?:다음\s*달|담달)에?\s+(.+)$/))&&!keep(m[1]))return {month:mkOf(ymd(new Date(x.getFullYear(),x.getMonth()+1,1))),week:null,rest:m[1]};
  if((m=l.match(/^(?:(내년|올해|20\d\d년)\s*)?(\d{1,2})월(?:에\s*|\s+)(\D.*)$/))&&+m[2]>=1&&+m[2]<=12&&!keep(m[3])){
    const y0=x.getFullYear(),y=!m[1]?y0+(+m[2]<x.getMonth()+1?1:0):m[1]==='내년'?y0+1:m[1]==='올해'?y0:parseInt(m[1]);return {month:y+'-'+pad(+m[2]),week:null,rest:m[3]}}
  return null}
// 없는 날짜(2월 30일)를 그 달 마지막 날로 맞췄는지
let dayFix='';
// "매주 금요일 보고서"·"매일 물 마시기"·"평일마다"·"매월 25일"·"매월 첫째 주 월요일" → 루틴
function splitRule(l){
  const D1='[월화수목금토일](?:요일)?',DS='('+D1+'(?:\\s*[·,/]?\\s*'+D1+')*)',days=x=>[...new Set(x.replace(/요일/g,'').match(/[월화수목금토일]/g).map(c=>DOW.indexOf(c)))].sort();
  const wk=(d,r)=>({rule:{k:'week',dows:d},rest:r.trim()}),G={평일:[0,1,2,3,4],주중:[0,1,2,3,4],주말:[5,6]};let m;
  if(m=l.match(/^(?:매일(?:매일)?|날마다)\s+(.+)$/))return wk([0,1,2,3,4,5,6],m[1]);
  if((m=l.match(/^(?:매주|매)\s*(평일|주중|주말)(?:마다|에)?\s+(.+)$/))||(m=l.match(/^(평일|주중|주말)\s*마다\s+(.+)$/)))return wk(G[m[1]],m[2]);
  if((m=l.match(new RegExp('^매주\\s*'+DS+'(?:마다|에)?\\s+(.+)$')))||(m=l.match(new RegExp('^'+DS+'\\s*마다\\s+(.+)$'))))return wk(days(m[1]),m[2]);
  if(m=l.match(/^(?:매월|매달|다달이)\s*(?:(\d{1,2})일|(말일|마지막\s*날))(?:마다|에)?\s+(.+)$/)){const d=m[2]?31:+m[1];return d>=1&&d<=31?{rule:{k:'month',dom:d},rest:m[3].trim()}:null}
  if(m=l.match(/^(?:매월|매달)\s*(첫|둘|셋|넷|마지막)(?:째|번째)?\s*(?:주\s*)?([월화수목금토일])요일(?:마다|에)?\s+(.+)$/))return {rule:{k:'nthM',n:{첫:1,둘:2,셋:3,넷:4,마지막:-1}[m[1]],w:DOW.indexOf(m[2])},rest:m[3].trim()};
  return null}
// 루틴 시작일: 적은 날·보는 주·보는 달 기준, 지난 날짜로는 시작하지 않아요
function ruleStart(extra){const t0=todayS(),w=extra&&Number.isInteger(extra.week)?weeksOf(st.y,st.m)[extra.week]:null,b=extra&&extra.day||(w?w[0]:mKey()+'-01');return b<t0?t0:b}
// 한 줄에서 날짜·시간 읽기 (넣을 때와 미리 보기가 같이 써서 늘 같은 결과)
function readLine(l,extra){
  {let p=null,ru=splitRule(l);if(ru)p=splitTime(ru.rest);else{const q=splitTime(l);if(q.time){ru=splitRule(q.text);if(ru)p=Object.assign(q,{text:ru.rest})}}
   if(ru){const r=ru.rule; // 밤 12시는 다음 날 0시라 요일도 하루 뒤로
     if(p.next){if(r.k==='week')r.dows=r.dows.map(d=>(d+1)%7).sort();else p={text:p.text,time:null,bad:true}}
     const start=ruleStart(extra);return {p,rule:r,start,where:ruleLabel(r,start)}}}
  dayFix='';let dd=splitDate(l,extra),p=splitTime(dd?dd.rest:l);
  if(!dd&&p.time){const d2=splitDate(p.text,extra);if(d2){dd=d2;p.text=d2.rest}} // "3시 금요일 치과"
  let day=dd?dd.day:extra&&extra.day||null;const night=!!(p.next&&day);
  if(night){const x=parse(day);x.setDate(x.getDate()+1);day=ymd(x)}
  const span=dd?null:splitSpan(l);if(span){p=splitTime(span.rest);day=null}
  const month=span?span.month:null,week=span?span.week:null;
  const yr=k=>k.slice(0,4)!==todayS().slice(0,4)?k.slice(0,4)+'년 ':'';
  const where=day?yr(day)+md(day):span?yr(month)+(+month.slice(5))+'월'+(week!=null?' '+(week+1)+'주차':''):extra&&Number.isInteger(extra.week)?(extra.week+1)+'주차':(st.m+1)+'월';
  return {p,dd,day,night:night&&!span,span,where,fix:dayFix,noDay:!day&&week==null&&!(extra&&Number.isInteger(extra.week)&&!span)}}
let addedTo=null; // 한 줄만 넣었을 때 어디에 들어갔는지
const addedMsg=def=>addedTo?addedTo+'에 넣었어요':def;
// 적는 동안 칸 아래에 들어갈 곳을 보여 줘요
function peek(inp,extra){
  const el=h('p',{class:'peek',role:'status'});
  const draw=()=>{const v=inp.value.trim();if(!v){el.textContent='';return}
    const r=readLine(v.slice(0,200),extra);
    if(r.rule){el.textContent='→ ↻ '+r.where+(r.p.time?' '+tmOf(r.p):'')+' 루틴 · '+r.p.text;return}
    el.textContent='→ '+r.where+(r.noDay?' · 날짜 없음':'')+(r.p.time?' '+tmOf(r.p):'')+' · '+r.p.text+(r.fix?' ('+r.fix+'은 없는 날짜예요)':r.day&&r.day<todayS()?' (지난 날짜예요)':'')};
  inp.addEventListener('input',draw);inp.addEventListener('peek',draw);return el}
function addTasks(text,extra){
  const raw=text.split('\n').map(s=>s.trim()).filter(Boolean),cut=raw.filter(s=>s.length>200).length,lines=raw.map(s=>s.slice(0,200));
  if(!lines.length){toast('할 일을 적어 주세요');return 0}
  let bad=0,dated=0,guess=0,memo=0,night=null,fixed='';
  // 카테고리를 안 골랐으면, 전에 같은 이름으로 적은 일의 카테고리를 그대로 (가장 최근 것)
  const nk=x=>String(x||'').replace(/\s+/g,'').toLowerCase(),lastTag=new Map(),Dm=data();
  for(const t of [...Dm.reps,...Dm.tasks])if(Number.isInteger(t.tag)&&t.tag>=0&&t.tag<Dm.settings.tags.length)lastTag.set(nk(t.text),t.tag);
  const added=[],pastT=[],ruled=[];let undo=null;
  for(const l of lines){const rl=readLine(l,extra),{p,dd,day,night:nt,span,where,fix}=rl;
    if(rl.rule){if(!undo)undo=snapAll();if(p.bad)bad++;if(p.guess&&!guess)guess=p.guess;
      const g=st.addTag==null&&lastTag.has(nk(p.text))?lastTag.get(nk(p.text)):st.addTag,r=ruleToRep({id:uid(),text:p.text,tag:g,time:p.time,end:p.end,start:rl.start,skip:[]},rl.rule);
      Dm.reps.push(r);ruled.push({r,where});continue}
    addedTo=lines.length===1?where:null;if(fix)fixed=fix+'은 없는 날짜라 '+md(day)+'에 넣었어요';
    if(p.bad)bad++;if(p.guess&&!guess)guess=p.guess;
    const o=Object.assign({id:uid(),text:p.text,tag:st.addTag,rep:null,month:mKey(),week:null,day:null,time:p.time,end:p.end,done:false,doneAt:null},extra||{});
    if(!o.src)o.src=extra&&Number.isInteger(extra.week)?'w':'m'; // 먼슬리·위클리에서 적은 일은 시간이 있어도 먼슬리 목록에 보여요
    if(dd){o.day=dd.day;o.month=mkOf(dd.day);o.week=weekOfDay(dd.day);dated++;if(dd.day<todayS())pastT.push(o)}
    if(span){o.day=null;o.month=span.month;o.week=span.week;o.src=span.week!=null?'w':'m'}
    if(nt){setDay(o,day);night=day}
    if(o.tag==null&&lastTag.has(nk(o.text))){o.tag=lastTag.get(nk(o.text));memo++}
    data().tasks.push(o);added.push(o)}
  // 이미 지난 날짜(예: 26일에 '25일 관리비')면 '다음 달로' 옮기기
  const nextM=x=>{const [y,m,d]=x.split('-').map(Number),ny=m===12?y+1:y,nm=String(m===12?1:m+1).padStart(2,'0');return ny+'-'+nm+'-'+String(Math.min(d,lastDayOf(ny+'-'+nm+'-01'))).padStart(2,'0')};
  if(pastT.length)setTimeout(()=>{const ids=new Set(pastT.map(o=>o.id));
    toast(pastT.length===1?'이미 지난 날짜예요 · '+md(pastT[0].day):pastT.length+'개가 이미 지난 날짜예요',
      ()=>{let n=0;for(const t of data().tasks)if(ids.has(t.id)&&t.day){t.day=nextM(t.day);t.month=mkOf(t.day);t.week=weekOfDay(t.day);n++}save();render();toast(n===1?'다음 달 '+md([...data().tasks].find(t=>ids.has(t.id)).day)+'로 옮겼어요':n+'개를 다음 달로 옮겼어요')},'다음 달로')},0);
  // 덧붙일 안내는 차례로 하나씩 보여 주기
  const more=[];
  if(ruled.length){ensureRepeats(st.y,st.m);const b=parse(todayS());ensureRepeats(b.getFullYear(),b.getMonth());
    setTimeout(()=>toast(ruled.length===1?'↻ '+ruled[0].where+' 루틴으로 넣었어요':'↻ '+ruled.length+'개를 루틴으로 넣었어요',undo),0)}
  if(cut)more.push(cut===1?'200자가 넘는 줄은 200자까지만 넣었어요':cut+'줄은 200자가 넘어서 200자까지만 넣었어요');
  if(bad)more.push('25시처럼 없는 시간이나 끝이 시작보다 빠른 시간은 시간 없이 넣었어요. 길게 눌러 시간을 고칠 수 있어요');
  if(fixed)more.push(fixed);
  if(night)more.push('밤 12시는 다음 날 0시라 '+md(night)+'에 넣었어요');
  else if(dated&&lines.length>1)more.push(dated+'개는 적은 날짜에 넣었어요 (예: 내일·금요일·25일)');
  if(memo)more.push(memo===lines.length&&memo===1?'전에 고른 "'+(Dm.settings.tags[added[0].tag]||'')+'" 카테고리로 넣었어요':memo+'개는 전에 고른 카테고리로 넣었어요');
  if(guess)more.push(guess+'시는 오후 '+guess+'시로 넣었어요. 새벽이면 "오전 '+guess+'시"로 적어 주세요');
  more.forEach((m,i)=>setTimeout(()=>toast(m),1700+(pastT.length||ruled.length?8200:0)+i*2600));
  save();return lines.length;
}
function toggle(t){const u=snap(t);delete t.autoDone;t.done=!t.done;t.doneAt=t.done?todayS():null;save();rerender();toast(t.done?md(t.doneAt)+' 완료로 기록했어요':'완료를 취소했어요',u)}
const tagName=i=>data().settings.tags[i];
const tagIdx=()=>data().settings.tags.map((_,i)=>i);
const colOf=i=>{const c=data().settings.tagColor;return c&&c[i]!=null?c[i]:i%8};
const hasTag=t=>t.tag!=null&&t.tag<data().settings.tags.length;
// 일정·약속: 시간을 정한 할 일이거나 '약속·일정' 카테고리
// 여행·휴가 날엔 루틴(반복 할 일)을 먼슬리에서 숨겨요
const awayHide=(t,d)=>{if(t.hab||!awayOf(d))return false;if(t.rt||t.rep||t.fromRep)return true;
  return (data().routines||[]).some(r=>(r.items||[]).some(x=>x.text===t.text))};
const isEvent=t=>!!t.time||(hasTag(t)&&/약속|일정/.test(tagName(t.tag)));
const COLORS=['빨강','주황','노랑','초록','파랑','보라','분홍','회색'];
// ── 하위 할 일: 할 일 하나를 나눠 적고 하나씩 체크 (t.subs=[{text,done}], 20개까지)
const SUB_MAX=20;
function cleanSubs(v){const a=(Array.isArray(v)?v:[]).filter(x=>x&&typeof x==='object').map(x=>({text:cleanStr(x.text,100).trim(),done:x.done===true})).filter(x=>x.text).slice(0,20);return a.length?a:undefined}
const subFold=new Map(); // 접기·펴기 (끝낸 일은 접어서 시작)
const subOpen=t=>subFold.has(t.id)?subFold.get(t.id):!t.done;
function subTag(t){const n=t.subs.filter(x=>x.done).length,o=subOpen(t);
  return h('button',{type:'button',class:'chip sub-n','aria-expanded':o?'true':'false','aria-label':'하위 할 일 '+t.subs.length+'개 중 '+n+'개 완료 · '+(o?'접기':'펴기'),text:n+'/'+t.subs.length+(o?' ▴':' ▾'),on:{click:e=>{e.stopPropagation();subFold.set(t.id,!o);rerender()}}})}
function subList(t){return h('div',{class:'subs'},t.subs.map(x=>h('button',{type:'button',class:'sub'+(x.done?' on':''),'aria-pressed':x.done?'true':'false',on:{click:()=>{
    x.done=!x.done;save();rerender();
    if(x.done&&!t.done&&t.subs.every(y=>y.done))toast('하위 할 일을 모두 했어요',()=>{if(!t.done)toggle(t)},'완료')}}},h('i',{'aria-hidden':'true',text:x.done?'✓':''}),h('span',{text:x.text}))))}

function taskRow(t,extra,opt){
  const tags=[];
  if(t.done){if(!(opt&&opt.noDay&&t.doneAt===t.day))tags.push(h('span',{class:'tag',text:(isDate(t.doneAt)?md(t.doneAt)+' ':'')+'완료'}))}
  else if(isLate(t))tags.push(h('span',{class:'tag late',text:'밀린 일 · '+md(dueEnd(t))}));
  else if(t.day&&!(opt&&opt.noDay))tags.push(h('span',{class:'tag day',text:md(t.day)}));
  const pickB=opt&&opt.brush;
  return h('div',{class:'row'+(t.done?' done':'')+(hasTag(t)?' g'+colOf(t.tag):'')+(pickB&&st.brush===t.id?' brushing':''),'data-tid':t.id,'data-drop':opt&&opt.drop?'before:'+t.id:null},
    h('div',{class:'top'},h('button',{class:'txt',type:'button','aria-pressed':t.done?'true':'false','aria-label':(t.time?tmOf(t)+' ':'')+t.text+(t.done?' (완료)':'')+' · 누르면 줄 긋기(완료), 다시 누르면 취소, 길게 누르면 고치기',on:{click:()=>toggle(t),contextmenu:e=>{e.preventDefault();if(DR.on||Date.now()<DR.until)return;editSheet(t)}}},
      t.time&&!(opt&&opt.noTime)?[endMin(t)!=null?h('span',{class:'tm rng'},t.time+'~',h('wbr'),t.end):h('span',{class:'tm',text:t.time}),' ']:null,t.text,t.rep?h('span',{class:'rp',text:'↻'}):null),tags,
      pickB?h('button',{type:'button',class:'brbtn'+(st.brush===t.id?' on':''),'aria-label':st.brush===t.id?t.text+' 칠하기 그만':ro(t.text)+' 10분 칸 칠하기','aria-pressed':st.brush===t.id?'true':'false',text:'🖌',on:{click:e=>{e.stopPropagation();st.brush=st.brush===t.id?null:t.id;render();if(st.brush)toast(ro('"'+t.text.slice(0,10)+'"')+' 칠해요 · 타임라인 칸을 누르거나 길게 누른 채 밀어요')}}}):null,
      opt&&opt.timer&&!t.done?timerBtn(t):null,h('button',{type:'button',class:'morebtn','aria-label':t.text+' 고치기·미루기·지우기',text:'⋯',on:{click:e=>{e.stopPropagation();moreSheet(t)}}}),t.subs?subTag(t):null),t.memo?h('div',{class:'memo-line',text:'📝 '+t.memo}):null,t.subs&&subOpen(t)?subList(t):null,extra||null);
}
function timeChip(t){return h('button',{type:'button',class:'chip'+(t.time?' on':''),text:t.time?'⏰ '+tmOf(t):'⏰ 시간',on:{click:()=>timeSheet(t)}})}
function tagPicker(){
  return h('div',{class:'tags'},h('span',{class:'lb',text:'카테고리'}),
    [null,...tagIdx()].map(i=>h('button',{type:'button',class:'chip'+(st.addTag===i?' on':''),on:{click:()=>{st.addTag=i;render()}}},i==null?'없음':[h('i',{class:'c'+colOf(i)}),tagName(i)])));
}
// 밀린 일 옮기기 (탭마다 같은 기능, 옮겨지는 곳만 다름)
function lateBox(where){
  const L=lateList();if(!L.length)return null;
  const t0=todayS();const label={month:'이번 달로',week:'이번 주로',day:'오늘로'}[where];
  return h('div',{class:'late-box'},h('span',null,'못 한 일 ',h('b',{text:L.length+'개'}),'가 밀려 있어요'),
    h('button',{class:'go',type:'button',style:'padding:6px 12px;font-size:13px',text:label,on:{click:()=>{
      const old=L.map(t=>({t,month:t.month,week:t.week,day:t.day,src:t.src}));
      for(const t of L){t.month=mkOf(t0);t.week=where==='month'?null:weekOfDay(t0);t.day=where==='day'?t0:null;if(where!=='day')delete t.src}
      save();render();toast(L.length+'개를 '+label+' 옮겼어요',()=>{for(const o of old){o.t.month=o.month;o.t.week=o.week;o.t.day=o.day;if(o.src!==undefined)o.t.src=o.src}save();render()})}}}),
    h('button',{class:'chip',type:'button',style:'margin-left:6px',text:'골라서 정리',on:{click:()=>lateSheet(where)}}));
}
// 위클리 여러 개 옮기기: 할 일을 골라 이번 주 요일이나 다음 주로 한 번에 (되돌리기 가능)
function moveSheet(w,L){
  L=L.filter(t=>!t.done);if(!L.length)return;
  const pick=new Set();const list=h('div',{class:'list'});const cnt=h('b');
  const nx=ymd(new Date(parse(w[0]).getTime()+7*864e5+12*36e5));
  const draw=()=>{cnt.textContent=pick.size?pick.size+'개 골랐어요 · 아래에서 옮길 날을 눌러 주세요':'옮길 할 일을 골라 주세요';
    list.replaceChildren(...L.map(t=>h('button',{type:'button',class:'set lpick'+(pick.has(t)?' on':''),'aria-pressed':pick.has(t)?'true':'false',on:{click:()=>{pick.has(t)?pick.delete(t):pick.add(t);draw()}}},
      h('span',{class:'lck',text:pick.has(t)?'☑':'☐'}),h('span',null,t.text,h('small',{text:t.day?md(t.day)+(t.time?' '+tmOf(t):''):'요일 안 정함'})))))};
  const act=(fn,msg)=>{if(!pick.size){toast('옮길 할 일을 골라 주세요');return}const sn=[...pick].map(t=>[t,JSON.stringify(t)]),rs=JSON.stringify(data().reps),n=pick.size;
    [...pick].forEach(t=>{detach(t);fn(t)});save();close();render();
    toast(n+'개를 '+msg+' 옮겼어요',()=>{for(const [t,j] of sn){for(const k of Object.keys(t))delete t[k];Object.assign(t,JSON.parse(j))}data().reps=JSON.parse(rs);save();render()})};
  const close=sheet(h('h3',{text:'여러 개 옮기기'}),h('p',{class:'hint'},cnt),
    h('div',{class:'chips',style:'padding-left:0'},
      h('button',{type:'button',class:'chip',text:'모두 고르기',on:{click:()=>{L.forEach(t=>pick.add(t));draw()}}}),
      h('button',{type:'button',class:'chip',text:'고른 것 풀기',on:{click:()=>{pick.clear();draw()}}})),
    list,
    h('div',{class:'sec',text:'어느 날로 옮길까요?'}),
    h('div',{class:'chips',style:'padding-left:0'},w.map((d,i)=>h('button',{type:'button',class:'chip','aria-label':ro(md(d))+' 옮기기',on:{click:()=>act(t=>setDay(t,d),ro(md(d)))}},DOW[i]+' '+parse(d).getDate()))),
    h('div',{class:'two'},
      h('button',{class:'btn',type:'button',style:'margin:0',text:'요일 없이 두기',on:{click:()=>act(t=>{t.month=mkOf(w[0]);t.week=weekOfDay(w[0]);t.day=null;delete t.time;delete t.end},'요일 없이 이 주로')}}),
      h('button',{class:'btn pri',type:'button',style:'margin:0',text:'다음 주로',on:{click:()=>act(t=>{t.month=mkOf(nx);t.week=weekOfDay(nx);t.day=null;delete t.time;delete t.end;delete t.src},'다음 주로')}})));
  draw();
}
// 밀린 일 고르기: 고른 것만 옮기기 · 완료 · 지우기 (한 달 넘은 것 한 번에 고르기)
function lateSheet(where){
  const L=lateList().slice().sort((a,b)=>dueEnd(a)<dueEnd(b)?-1:1);if(!L.length)return;
  const t0=todayS(),old=ymd(new Date(Date.now()-30*864e5)),wk1=ymd(new Date(Date.now()-7*864e5));const label={month:'이번 달로',week:'이번 주로',day:'오늘로'}[where];
  const pick=new Set();const list=h('div',{class:'list'});const cnt=h('b');
  const draw=()=>{cnt.textContent=pick.size?pick.size+'개 골랐어요':'정리할 일을 골라 주세요';
    list.replaceChildren(...L.map(t=>h('button',{type:'button',class:'set lpick'+(pick.has(t)?' on':''),'aria-pressed':pick.has(t)?'true':'false',on:{click:()=>{pick.has(t)?pick.delete(t):pick.add(t);draw()}}},
      h('span',{class:'lck',text:pick.has(t)?'☑':'☐'}),h('span',null,t.text,h('small',{text:'원래 '+md(dueEnd(t))+(dueEnd(t)<old?' · 한 달 넘음':'')})))))};
  const snap=()=>[...pick].map(t=>[t,JSON.stringify(t)]);
  const undoOf=(sn,del)=>()=>{const D=data();for(const [t,j] of sn){Object.assign(t,JSON.parse(j));if(del&&!D.tasks.includes(t))D.tasks.push(t)}save();render()};
  const act=(fn,msg,del)=>{if(!pick.size){toast('정리할 일을 골라 주세요');return}const sn=snap(),n=pick.size;fn([...pick]);save();close();render();toast(n+'개를 '+msg,undoOf(sn,del))};
  const close=sheet(h('h3',{text:'밀린 일 정리'}),h('p',{class:'hint'},cnt),
    h('div',{class:'chips',style:'padding-left:0'},
      h('button',{type:'button',class:'chip',text:'모두 고르기',on:{click:()=>{L.forEach(t=>pick.add(t));draw()}}}),
      L.some(t=>dueEnd(t)>=wk1)?h('button',{type:'button',class:'chip',text:'최근 일주일 것만',on:{click:()=>{pick.clear();L.filter(t=>dueEnd(t)>=wk1).forEach(t=>pick.add(t));draw()}}}):null,
      L.some(t=>dueEnd(t)<old)?h('button',{type:'button',class:'chip',text:'한 달 넘은 것만',on:{click:()=>{pick.clear();L.filter(t=>dueEnd(t)<old).forEach(t=>pick.add(t));draw()}}}):null,
      h('button',{type:'button',class:'chip',text:'고른 것 풀기',on:{click:()=>{pick.clear();draw()}}})),
    list,
    h('div',{class:'two'},
      h('button',{class:'btn pri',type:'button',style:'margin:0',text:label,on:{click:()=>act(ts=>ts.forEach(t=>{t.month=mkOf(t0);t.week=where==='month'?null:weekOfDay(t0);t.day=where==='day'?t0:null;if(where!=='day')delete t.src}),label+' 옮겼어요')}}),
      h('button',{class:'btn',type:'button',style:'margin:0',text:'완료로 표시',on:{click:()=>act(ts=>ts.forEach(t=>{t.done=true;t.doneAt=t0}),'완료로 표시했어요')}})),
    h('button',{class:'btn warn',type:'button',text:'지우기',on:{click:()=>{if(!pick.size){toast('정리할 일을 골라 주세요');return}const u=snapAll(),D=data(),n=pick.size,k=keepLogs([...pick]);D.tasks=D.tasks.filter(t=>!pick.has(t));save();close();render();toast(n+'개를 '+(k?KEPT:'지웠어요'),u)}}}));
  draw();
}
// 월요일 알림: 이번 주 처음 열 때(월~수) '지난주 못 끝낸 일 N개'를 보여 주고, 일마다 '이번 주'·'오늘' 중 골라 옮겨요
function monNudge(){
  if(demo||closeLayer)return;
  const d=new Date(),dw=(d.getDay()+6)%7;if(dw>2)return; // 월=0 … 수=2
  const t0=todayS(),mon=ymd(new Date(d.getFullYear(),d.getMonth(),d.getDate()-dw));
  let seen='';try{seen=localStorage.getItem('dumpu_monNudge')||''}catch(e){}
  if(seen===mon)return;
  const lastMon=ymd(new Date(d.getFullYear(),d.getMonth(),d.getDate()-dw-7));
  const L=lateList().filter(t=>{const e=dueEnd(t);return e>=lastMon&&e<mon});
  try{localStorage.setItem('dumpu_monNudge',mon)}catch(e){}
  if(!L.length)return;
  const to=new Map(L.map(t=>[t,'week'])); // 일마다 옮길 곳: week=이번 주, day=오늘
  const list=h('div',{class:'list',style:'max-height:46vh;overflow:auto'}),mv=h('button',{class:'btn pri',type:'button',on:{click:()=>move()}});
  const draw=()=>{const nd=L.filter(t=>to.get(t)==='day').length;
    mv.textContent=nd===0?'모두 이번 주로 옮기기':nd===L.length?'모두 오늘로 옮기기':'고른 대로 옮기기 (이번 주 '+(L.length-nd)+' · 오늘 '+nd+')';
    list.replaceChildren(...L.map(t=>h('div',{class:'set'},h('span',{style:'flex:1;min-width:0'},t.text,h('small',{text:'원래 '+md(dueEnd(t))})),
      h('span',{class:'chips',style:'margin:0;flex:none;flex-wrap:nowrap'},...[['week','이번 주'],['day','오늘']].map(([k,lb])=>h('button',{type:'button',class:'chip'+(to.get(t)===k?' on':''),'aria-pressed':to.get(t)===k?'true':'false',text:lb,on:{click:()=>{to.set(t,k);draw()}}}))))))};
  const move=()=>{const old=L.map(t=>({t,month:t.month,week:t.week,day:t.day,src:t.src}));let nd=0;
    for(const t of L){const day=to.get(t)==='day';if(day)nd++;t.month=mkOf(t0);t.week=weekOfDay(t0);t.day=day?t0:null;if(!day)delete t.src}
    const nw=L.length-nd,msg=nd===0?L.length+'개를 이번 주로':nw===0?L.length+'개를 오늘로':'이번 주로 '+nw+'개, 오늘로 '+nd+'개를';
    save();close();render();toast(msg+' 옮겼어요',()=>{for(const o of old){o.t.month=o.month;o.t.week=o.week;o.t.day=o.day;if(o.src!==undefined)o.t.src=o.src}save();render()})};
  const all=k=>{L.forEach(t=>to.set(t,k));draw()};
  const close=sheet(h('h3',{text:'지난주 못 끝낸 일 '+L.length+'개'}),
    h('p',{class:'hint',text:'새로운 한 주예요. 일마다 이번 주로 옮길지, 오늘 할지 골라 주세요.'}),
    L.length>1?h('div',{class:'chips',style:'padding-left:0'},
      h('button',{type:'button',class:'chip',text:'모두 이번 주로',on:{click:()=>all('week')}}),
      h('button',{type:'button',class:'chip',text:'모두 오늘로',on:{click:()=>all('day')}})):null,
    list,mv,
    h('div',{class:'two'},
      h('button',{class:'btn',type:'button',style:'margin:0',text:'골라서 정리',on:{click:()=>{close();lateSheet('week')}}}),
      h('button',{class:'btn',type:'button',style:'margin:0',text:'나중에 할게요',on:{click:()=>close()}})));
  draw();
}
function labelSpans(s,cls){return labelsOf(s).map(l=>labEl(l,s,cls))}
// 기념일 이름을 누르면 고치기·할 일로 옮기기·지우기
function labEl(l,s,cls){return l.a?h('button',{type:'button',class:(cls||'lab')+' '+l.c+' tap','aria-label':l.t+' 일정 고치기·지우기',text:l.t,on:{click:e=>{e.stopPropagation();closePop();annivAct(l.a,s)}}}):h('span',{class:(cls||'lab')+' '+l.c,text:l.t})}

// ── 실제로 한 시간 기록 (10분 칸): 값은 할 일 id 또는 'e:직접 쓴 기록 id'
const ents=()=>{const D=data();if(!D.ents)D.ents={};return D.ents};
function logItem(v){
  if(!v)return null;
  if(v.startsWith('e:')){const e=ents()[v.slice(2)];return e?{kind:'e',id:v.slice(2),text:e.text,tag:e.tag}:null}
  const t=data().tasks.find(x=>x.id===v);return t?{kind:'t',id:v,text:t.text,tag:t.tag,t}:null;
}
const okTag=tag=>tag!=null&&tag<data().settings.tags.length;
const itemCls=it=>okTag(it.tag)?'c'+colOf(it.tag):'cn';
const SLOTS=162; // 0시~다음날 2시 59분
const slotT=n=>pad(Math.floor(n/6)%24)+':'+pad(n%6*10);
// 이미 시작한 칸인지 (앞으로 할 시간만 칠하면 계획일 뿐, 완료로 치지 않음)
const slotPast=(day,n)=>{const t=todayS();if(day<t)return true;if(day>t)return false;const d=new Date();return n*10<=d.getHours()*60+d.getMinutes()};
const hm=m=>m<=0?'0분':(m>=60?Math.floor(m/60)+'시간':'')+(m%60?(m>=60?' ':'')+m%60+'분':'');
function runOf(L,slot){const v=L[slot];let a=slot,b=slot;while(a>0&&L[a-1]===v)a--;while(b<SLOTS-1&&L[b+1]===v)b++;return [a,b]}
function statsFor(days){
  const D=data(),items={},cats={};let total=0;
  for(const d of days){const L=(D.logs||{})[d];if(!L)continue;
    for(const k in L){const it=logItem(L[k]);if(!it)continue;total+=10;
      const key=it.kind==='t'?it.id:'e|'+it.tag+'|'+it.text;
      (items[key]=items[key]||{text:it.text,tag:it.tag,min:0}).min+=10;
      const ck=okTag(it.tag)?it.tag:'n';cats[ck]=(cats[ck]||0)+10}}
  // 계획(시간 정한 할 일) 중 실제로 한 것: 완료했거나 칸을 칠한 것
  const planned=D.tasks.filter(t=>t.time&&days.includes(t.day));
  const did=planned.filter(t=>t.done||Object.values((D.logs||{})[t.day]||{}).includes(t.id));
  return {total,items:Object.values(items).sort((a,b)=>b.min-a.min),cats,planned:planned.length,did:did.length};
}
// 데일리를 그림(PNG)으로: 다이어리 인증용. 인터넷 안 씀, 폰 안에서 그림
function cssVar(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim()||'#888'}
function dayImage(d){
  const D=data(),S=D.settings,L=D.logs[d]||{};
  const ts=D.tasks.filter(t=>t.day===d),timed=ts.filter(t=>t.time).sort(byTime),untimed=ts.filter(t=>!t.time);
  let [h0,h1]=dayHours([d]);
  const dMood=(D.mood||{})[d],diary=((D.diary||{})[d]||'').slice(0,200).trim(),hasD=!!(dMood||diary),mw=dMood?52:0;
  const W=1080,RH=56,top=220+(untimed.length?60+Math.ceil(untimed.length/2)*44:0),H=top+(h1-h0+1)*RH+190+(hasD?110:0);
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const C={bg:cssVar('--paper'),card:cssVar('--card'),ink:cssVar('--ink'),mu:cssVar('--muted'),line:cssVar('--line'),acc:cssVar('--cobalt')};
  const col=it=>it&&okTag(it.tag)?cssVar('--t'+colOf(it.tag)):C.mu;
  const F='NotoKR,NotoKRx,AppSym,AppEmoji,system-ui,sans-serif';
  g.fillStyle=C.bg;g.fillRect(0,0,W,H);
  const dt=parse(d);
  g.fillStyle=C.acc;g.font='800 120px '+F;g.fillText(String(dt.getDate()),60,150);
  g.fillStyle=C.ink;g.font='800 44px '+F;g.fillText(dt.getFullYear()+'년 '+(dt.getMonth()+1)+'월 '+dt.getDate()+'일 '+DOW[dowOf(d)]+'요일',260,105);
  g.fillStyle=C.mu;g.font='500 30px '+F;g.fillText(labelsOf(d).map(l=>l.t).join(' · ')||'덤푸 타임라인',260,150);
  let y=200;
  if(untimed.length){g.fillStyle=C.mu;g.font='700 28px '+F;g.fillText('시간 안 정한 할 일',60,y+30);y+=60;
    untimed.forEach((t,i)=>{const x=60+(i%2)*490,yy=y+Math.floor(i/2)*44;g.fillStyle=hasTag(t)?cssVar('--t'+colOf(t.tag)):C.mu;g.fillRect(x,yy-24,6,30);
      g.fillStyle=t.done?C.mu:C.ink;g.font='600 28px '+F;const tx=t.text.slice(0,16);g.fillText(tx,x+18,yy);
      if(t.done){const tw=g.measureText(tx).width;g.fillRect(x+18,yy-10,tw,3)}});}
  y=top;
  const PX=60,PW=540,HX=PX+PW,HW=60,GX=HX+HW+10,CW=(W-60-GX)/6;
  g.strokeStyle=C.line;g.lineWidth=2;const spans=spansOf(timed);
  for(let hh=h0;hh<=h1;hh++){const ry=y+(hh-h0)*RH;
    g.beginPath();g.moveTo(PX,ry);g.lineTo(W-60,ry);g.stroke();
    g.fillStyle=C.ink;g.font='800 28px '+F;g.textAlign='center';g.fillText(hourLabel(hh),HX+HW/2,ry+38);g.textAlign='left';
    const plans=timed.filter(t=>+t.time.slice(0,2)===hh).map(t=>({tx:(tmOf(t)+' '+t.text).slice(0,t.end?25:20),c:hasTag(t)?cssVar('--t'+colOf(t.tag)):C.ink,done:t.done}));
    for(let k=0;k<6;k++){const sl=hh*6+k,v=L[sl];if(v&&v.startsWith('e:')&&L[sl-1]!==v){const it=logItem(v);if(it)plans.push({tx:('✎ '+slotT(sl)+' '+it.text).slice(0,20),c:col(it)})}}
    if(!plans.length)contAt(spans,hh).slice(0,1).forEach(x=>plans.push({tx:('↳ '+x.t.text).slice(0,20),c:C.mu}));
    plans.slice(0,1).forEach(p=>{g.fillStyle=p.done?C.mu:p.c;g.font='600 26px '+F;const tx=p.tx+(plans.length>1?' (+'+(plans.length-1)+'개)':'');g.fillText(tx,PX+8,ry+37);if(p.done){g.fillRect(PX+8,ry+28,g.measureText(tx).width,3)}});
    for(let k=0;k<6;k++){const it=logItem(L[hh*6+k]);const x=GX+k*CW+3,yy=ry+8;
      g.fillStyle=it?col(it):C.card;g.fillRect(x,yy,CW-6,RH-16);g.strokeStyle=C.line;g.strokeRect(x,yy,CW-6,RH-16);const pl=it?null:spanAt(spans,hh*6+k);if(pl){g.fillStyle=col(pl.t);g.fillRect(x,yy+RH-23,CW-6,7)}}}
  g.beginPath();g.moveTo(PX,y+(h1-h0+1)*RH);g.lineTo(W-60,y+(h1-h0+1)*RH);g.stroke();
  g.beginPath();g.moveTo(HX,y);g.lineTo(HX,y+(h1-h0+1)*RH);g.stroke();
  const St=statsFor([d]);let sy=y+(h1-h0+1)*RH+60;
  g.fillStyle=C.ink;g.font='800 32px '+F;g.fillText('기록한 시간 '+hm(St.total)+(St.planned?'  ·  계획 '+St.did+'/'+St.planned+' ('+Math.round(St.did/St.planned*100)+'%)':''),60,sy);
  g.font='500 26px '+F;g.fillStyle=C.mu;g.fillText(St.items.slice(0,4).map(x=>x.text.slice(0,8)+' '+hm(x.min)).join('  ·  '),60,sy+46);
  if(hasD){g.fillStyle=C.ink;if(dMood)moodDraw(g,dMood,60,sy+110,42,'');g.font='italic 600 30px '+F;
    const lines=[];let cur='';for(const ch of diary?'“'+diary+'”':''){if(g.measureText(cur+ch).width>W-120-mw){lines.push(cur);cur=ch}else cur+=ch}lines.push(cur);
    lines.slice(0,2).forEach((l,i)=>g.fillText(l,60+mw,sy+110+i*40))}
  g.textAlign='right';g.fillStyle=C.mu;g.font='500 26px '+F;g.fillText('덤푸',W-60,H-30);g.textAlign='left';
  showImage(c,md(d)+' 이미지',md(d)+' 타임라인 이미지','dumpu-'+d);
}
// 이번 주 그림: 요일마다 할 일 · 끝낸 수 · 기록한 시간
function weekImage(w){
  const D=data(),F='NotoKR,NotoKRx,AppSym,AppEmoji,system-ui,sans-serif',W=1080;
  const per=w.map(d=>D.tasks.filter(t=>t.day===d).sort(byTime));
  const undated=D.tasks.filter(t=>!t.day&&t.week!=null&&(t.month===mKey()?t.week===st.week:sameWeek(t,w[0])));
  const rowsOf=a=>Math.max(1,Math.min(a.length,6));
  const H=300+per.reduce((n,a)=>n+70+rowsOf(a)*44,0)+(undated.length?90+Math.min(undated.length,8)*44:0)+200;
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const C={bg:cssVar('--paper'),ink:cssVar('--ink'),mu:cssVar('--muted'),line:cssVar('--line'),acc:cssVar('--cobalt')};
  const col=t=>hasTag(t)?cssVar('--t'+colOf(t.tag)):C.mu;
  g.fillStyle=C.bg;g.fillRect(0,0,W,H);
  g.fillStyle=C.acc;g.font='800 100px '+F;g.fillText((st.week+1)+'주차',60,140);
  g.fillStyle=C.ink;g.font='800 42px '+F;g.fillText(md(w[0])+' ~ '+md(w[6]),60,210);
  const all=per.flat().concat(undated),dn=all.filter(t=>t.done).length;
  g.fillStyle=C.mu;g.font='600 30px '+F;g.fillText(all.length?'할 일 '+all.length+'개 중 '+dn+'개 완료':'이번 주 기록',60,260);
  let y=320;
  const line=(t,x,yy)=>{g.fillStyle=col(t);g.fillRect(x,yy-24,6,30);g.fillStyle=t.done?C.mu:C.ink;g.font='600 28px '+F;const tx=((t.time?tmOf(t)+' ':'')+t.text).slice(0,t.end?32:26);g.fillText(tx,x+18,yy);if(t.done)g.fillRect(x+18,yy-10,g.measureText(tx).width,3)};
  w.forEach((d,i)=>{const a=per[i];g.strokeStyle=C.line;g.lineWidth=2;g.beginPath();g.moveTo(60,y-34);g.lineTo(W-60,y-34);g.stroke();
    g.fillStyle=i===5?cssVar('--sat'):i===6?cssVar('--hol'):C.ink;g.font='800 32px '+F;g.fillText(md(d),60,y+6);
    const St=statsFor([d]);g.fillStyle=C.mu;g.font='500 26px '+F;g.textAlign='right';g.fillText((a.length?a.filter(t=>t.done).length+'/'+a.length:'')+(St.total?'  ·  '+hm(St.total):''),W-60,y+6);g.textAlign='left';
    y+=50;if(!a.length){g.fillStyle=C.mu;g.font='500 26px '+F;g.fillText('—',90,y);y+=44}
    a.slice(0,6).forEach(t=>{line(t,90,y);y+=44});if(a.length>6){g.fillStyle=C.mu;g.font='500 24px '+F;g.fillText('외 '+(a.length-6)+'개',W-200,y-44)}
    y+=20});
  if(undated.length){g.fillStyle=C.mu;g.font='700 28px '+F;g.fillText('날짜 안 정한 할 일',60,y+10);y+=56;undated.slice(0,8).forEach(t=>{line(t,90,y);y+=44})}
  g.textAlign='right';g.fillStyle=C.mu;g.font='500 26px '+F;g.fillText('덤푸',W-60,H-40);g.textAlign='left';
  showImage(c,(st.week+1)+'주차 이미지',md(w[0])+'부터 한 주 할 일 이미지','dumpu-week-'+w[0]);
}
// 그림 보여주고 저장·공유 (데일리·월말 돌아보기 공통)
function showImage(c,title,alt,fname){
  const url=c.toDataURL('image/png');
  sheet(h('h3',{text:title}),h('img',{src:url,alt,class:'shot'}),
    B&&B.saveImage?[
      h('button',{class:'btn pri',type:'button',text:'사진첩에 저장',on:{click:()=>{const r=B.saveImage(url.split(',')[1],false);toast(r==='ok'?'사진첩(Pictures/덤푸)에 저장했어요':r==='old'?'이 폰(안드로이드 9 이하)에서는 저장이 안 돼요. "공유하기"로 보내 주세요':'저장하지 못했어요')}}}),
      h('button',{class:'btn',type:'button',text:'공유하기 (카톡·인스타 등)',on:{click:()=>{const r=B.saveImage(url.split(',')[1],true);if(r!=='ok')toast(r==='old'?'이 폰에서는 공유가 안 돼요. "사진첩에 저장"을 눌러 주세요':'공유하지 못했어요')}}})]:
    [h('button',{class:'btn pri',type:'button',text:'이미지 저장·공유',on:{click:()=>{c.toBlob(bl=>{if(!bl)return;const f=new File([bl],fname+'.png',{type:'image/png'});
        if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:'덤푸 '+title}).catch(()=>{});
        else{const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}})}}}),
     h('p',{text:'아이폰은 이미지를 길게 눌러 "사진에 저장"해도 돼요.'})]);
}
// 월말 돌아보기: 습관 달성률 · 한 일 · 실제로 한 시간 · 한 줄 일기 모음
function monthImage(){
  const D=data(),t0=todayS(),last=new Date(st.y,st.m+1,0).getDate();
  const days=[];for(let i=1;i<=last;i++)days.push(mKey()+'-'+pad(i));
  const upto=days.filter(d=>d<=t0);
  const H=D.habits.filter(x=>!x.arch||days.some(d=>habitDone(x,d)));
  const mt=D.tasks.filter(t=>t.month===mKey()&&inMonthList(t));
  const St=statsFor(days);
  const diaries=days.filter(d=>D.diary&&D.diary[d]).slice(-8);
  const mc={};days.forEach(d=>{const m=(D.mood||{})[d];if(m)mc[m]=(mc[m]||0)+1});const moodK=MOODS.filter(m=>mc[m]);
  const catKeys=Object.keys(St.cats).sort((a,b)=>St.cats[b]-St.cats[a]).slice(0,6);
  const W=1080,F='NotoKR,NotoKRx,AppSym,AppEmoji,system-ui,sans-serif';
    const Ht=300+(H.length?120+H.length*(96)+40:0)+(mt.length?150:0)+(St.total?140+catKeys.length*56:0)+(diaries.length?110+diaries.length*92:0)+(moodK.length?150:0)+90;
  const c=document.createElement('canvas');c.width=W;c.height=Ht;const g=c.getContext('2d');
  const C={bg:cssVar('--paper'),card:cssVar('--card'),ink:cssVar('--ink'),mu:cssVar('--muted'),line:cssVar('--line'),acc:cssVar('--cobalt')};
  const col=t=>okTag(t)?cssVar('--t'+colOf(t)):C.mu;
  g.fillStyle=C.bg;g.fillRect(0,0,W,Ht);
  g.fillStyle=C.acc;g.font='800 110px '+F;g.fillText(MON[st.m],60,150);
  g.fillStyle=C.ink;g.font='800 46px '+F;g.fillText(st.y+'년 '+(st.m+1)+'월 돌아보기',60,225);
  let y=300;
  const secT=t=>{g.fillStyle=C.mu;g.font='700 30px '+F;g.fillText(t,60,y);y+=50};
  const bar=(x,yy,w,pc,color)=>{g.fillStyle=C.line;g.fillRect(x,yy,w,18);g.fillStyle=color;g.fillRect(x,yy,Math.max(0,w*pc/100),18)};
  if(H.length){secT('습관 달성률');
    const pm=prevMonthDays();
    for(const hb of H){const r=habitRate(hb,upto),sk=habitStreak(hb,t0>days[last-1]?days[last-1]:t0);
      const pr=pm.some(d=>habitDone(hb,d))?habitRate(hb,pm).pc:null;
      g.fillStyle=col(hb.tag);g.font='800 34px '+F;g.fillText(hbMark(hb)+' '+hb.name.slice(0,9),60,y+30);
      if(pr!=null){const dd=r.pc-pr;g.font='600 24px '+F;g.fillStyle=dd>=0?cssVar('--t3'):cssVar('--t0');g.fillText('지난달 '+pr+'% → 이번 달 '+r.pc+'% ('+(dd>=0?'+':'')+dd+'%p)',440,y+62)}
      bar(440,y+10,380,r.pc,col(hb.tag));
      g.fillStyle=C.ink;g.font='700 30px '+F;g.textAlign='right';g.fillText(r.pc+'%'+(sk>=2?'  🔥'+sk+(hb.goal?'주':''):''),W-60,y+32);g.textAlign='left';y+=96}
    y+=20}
  if(mt.length){secT('이번 달 할 일');const dn=mt.filter(t=>t.done).length,pc=Math.round(dn/mt.length*100);
    g.fillStyle=C.ink;g.font='800 40px '+F;g.fillText(dn+' / '+mt.length+'개 끝냈어요',60,y+30);bar(560,y+12,W-620,pc,C.acc);y+=100}
  if(St.total){secT('기록한 시간 '+hm(St.total));
    for(const k of catKeys){const m=St.cats[k];const nm=k==='n'?'카테고리 없음':tagName(+k);const color=k==='n'?C.mu:cssVar('--t'+colOf(+k));
      g.fillStyle=color;g.fillRect(60,y+4,20,20);g.fillStyle=C.ink;g.font='600 30px '+F;g.fillText(nm.slice(0,8),96,y+26);
      bar(330,y+8,520,Math.round(m/St.total*100),color);g.textAlign='right';g.fillText(hm(m),W-60,y+28);g.textAlign='left';y+=56}
    if(St.items.length){g.fillStyle=C.mu;g.font='500 26px '+F;g.fillText('많이 한 것: '+St.items.slice(0,3).map(x=>x.text.slice(0,8)+' '+hm(x.min)).join(' · '),60,y+24)}
    y+=84}
  if(moodK.length){secT('이번 달 기분');g.fillStyle=C.ink;g.font='600 40px '+F;let x=60;for(const m of moodK)x+=moodDraw(g,m,x,y+36,52,mc[m]+'일')+36;y+=100}
  if(diaries.length){secT('한 줄 일기');
    for(const d of diaries){g.fillStyle=C.acc;g.font='800 28px '+F;g.fillText(md(d),60,y+28);
      g.fillStyle=C.ink;g.font='italic 500 28px '+F;const dm=(D.mood||{})[d],mx=dm?50:0;if(dm)moodDraw(g,dm,240,y+28,40,'');const tx=D.diary[d];let line='';const lines=[];for(const ch of tx){if(g.measureText(line+ch).width>W-320-mx){lines.push(line);line=ch}else line+=ch}lines.push(line);
      lines.slice(0,2).forEach((l,i)=>g.fillText(l,240+mx,y+28+i*36));y+=92}}
  g.fillStyle=C.mu;g.font='500 26px '+F;g.textAlign='right';g.fillText('덤푸',W-60,Ht-34);g.textAlign='left';
  showImage(c,(st.m+1)+'월 돌아보기',st.y+'년 '+(st.m+1)+'월 돌아보기 이미지','dumpu-'+mKey());
}
// 한 해 돌아보기: 달마다 끝낸 할 일 · 습관 달성률 · 기록한 시간 · 기분 (폰 안에서만 그림)
function yearImage(){
  const D=data(),t0=todayS(),Y=st.y,days=[];
  for(let m=1;m<=12;m++){const n=new Date(Y,m,0).getDate();for(let i=1;i<=n;i++)days.push(Y+'-'+pad(m)+'-'+pad(i))}
  const upto=days.filter(d=>d<=t0);
  const keyOf=t=>(t.day||t.month||'').slice(0,7);
  const yt=D.tasks.filter(t=>!t.rep&&keyOf(t).slice(0,4)===String(Y));
  const per=Array(12).fill(0);yt.forEach(t=>{if(t.done)per[+keyOf(t).slice(5,7)-1]++});
  const done=per.reduce((a,b)=>a+b,0),pmax=Math.max(1,...per);
  const H=upto.length?D.habits.filter(x=>!x.arch||upto.some(d=>habitDone(x,d))).slice(0,8):[];
  const St=statsFor(upto);
  const catKeys=Object.keys(St.cats).sort((a,b)=>St.cats[b]-St.cats[a]).slice(0,5);
  const mc={};upto.forEach(d=>{const m=(D.mood||{})[d];if(m)mc[m]=(mc[m]||0)+1});const moodK=MOODS.filter(m=>mc[m]);
  const nDiary=upto.filter(d=>D.diary&&D.diary[d]).length;
  if(!done&&!H.length&&!St.total&&!moodK.length&&!nDiary){toast(Y+'년 기록이 아직 없어요. 할 일을 끝내거나 습관을 체크하면 모여요');return}
  const W=1080,F='NotoKR,NotoKRx,AppSym,AppEmoji,system-ui,sans-serif';
  const Ht=300+(yt.length?150+300:0)+(H.length?80+H.length*80+20:0)+(St.total?140+catKeys.length*56:0)+(moodK.length?150:0)+(nDiary?110:0)+90;
  const c=document.createElement('canvas');c.width=W;c.height=Ht;const g=c.getContext('2d');
  const C={bg:cssVar('--paper'),ink:cssVar('--ink'),mu:cssVar('--muted'),line:cssVar('--line'),acc:cssVar('--cobalt')};
  const col=t=>okTag(t)?cssVar('--t'+colOf(t)):C.mu;
  g.fillStyle=C.bg;g.fillRect(0,0,W,Ht);
  g.fillStyle=C.acc;g.font='800 110px '+F;g.fillText(String(Y),60,150);
  g.fillStyle=C.ink;g.font='800 46px '+F;g.fillText(Y+'년 한 해 돌아보기',60,225);
  let y=300;
  const secT=t=>{g.fillStyle=C.mu;g.font='700 30px '+F;g.fillText(t,60,y);y+=50};
  const bar=(x,yy,w,pc,color)=>{g.fillStyle=C.line;g.fillRect(x,yy,w,18);g.fillStyle=color;g.fillRect(x,yy,Math.max(0,w*pc/100),18)};
  if(yt.length){secT('끝낸 할 일');g.fillStyle=C.ink;g.font='800 40px '+F;g.fillText(done+'개 끝냈어요',60,y+30);y+=80;
    const cw=(W-120)/12,bh=200;
    per.forEach((n,i)=>{const x=60+i*cw,hh=Math.round(bh*n/pmax);g.fillStyle=n?C.acc:C.line;g.fillRect(x+10,y+bh-Math.max(hh,4),cw-20,Math.max(hh,4));
      g.textAlign='center';g.fillStyle=C.mu;g.font='600 22px '+F;g.fillText((i+1)+'월',x+cw/2,y+bh+32);
      if(n){g.fillStyle=C.ink;g.font='700 22px '+F;g.fillText(String(n),x+cw/2,y+bh-Math.max(hh,4)-10)}g.textAlign='left'});
    y+=bh+70}
  if(H.length){secT('습관 달성률');
    for(const hb of H){const r=habitRate(hb,upto);
      g.fillStyle=col(hb.tag);g.font='800 32px '+F;g.fillText(hbMark(hb)+' '+hb.name.slice(0,9),60,y+30);
      bar(440,y+12,380,r.pc,col(hb.tag));
      g.fillStyle=C.ink;g.font='700 30px '+F;g.textAlign='right';g.fillText(r.pc+'%',W-60,y+32);g.textAlign='left';y+=80}
    y+=20}
  if(St.total){secT('기록한 시간 '+hm(St.total));
    for(const k of catKeys){const m=St.cats[k];const nm=k==='n'?'카테고리 없음':tagName(+k);const color=k==='n'?C.mu:cssVar('--t'+colOf(+k));
      g.fillStyle=color;g.fillRect(60,y+4,20,20);g.fillStyle=C.ink;g.font='600 30px '+F;g.fillText(nm.slice(0,8),96,y+26);
      bar(330,y+8,520,Math.round(m/St.total*100),color);g.textAlign='right';g.fillText(hm(m),W-60,y+28);g.textAlign='left';y+=56}
    if(St.items.length){g.fillStyle=C.mu;g.font='500 26px '+F;g.fillText('많이 한 것: '+St.items.slice(0,3).map(x=>x.text.slice(0,8)+' '+hm(x.min)).join(' · '),60,y+24)}
    y+=84}
  if(moodK.length){secT('올해 기분');g.fillStyle=C.ink;g.font='600 40px '+F;let x=60;for(const m of moodK){const tx=mc[m]+'일';if(x+62+g.measureText(tx).width>W-60)break;x+=moodDraw(g,m,x,y+36,52,tx)+28}y+=100}
  if(nDiary){secT('한 줄 일기');g.fillStyle=C.ink;g.font='800 40px '+F;g.fillText(nDiary+'일 남겼어요',60,y+30);y+=60}
  g.fillStyle=C.mu;g.font='500 26px '+F;g.textAlign='right';g.fillText('덤푸',W-60,Ht-34);g.textAlign='left';
  showImage(c,Y+'년 돌아보기',Y+'년 한 해 돌아보기 이미지','dumpu-'+Y);
}
// ── 할 일 타이머: ▶ 누르고 하다가 ■ 누르면 그 시간이 10분 칸에 저절로 칠해져요
const TMAX=12*3600e3; // 깜빡 켜 둔 타이머는 12시간까지만 셈
function timerBtn(t){const on=data().timer&&data().timer.id===t.id;
  return h('button',{type:'button',class:'tmgo'+(on?' on':''),'aria-label':on?t.text+' 타이머 멈추기':t.text+' 타이머 시작',text:on?'■':'▶',on:{click:e=>{e.stopPropagation();on?stopTimer(false):startTimer(t)}}})}
function startTimer(t){const D=data();const r=D.timer?stopTimer(false,true):null;D.timer={id:t.id,start:Date.now()};save();render();toast((r&&r.n?'"'+r.text.slice(0,10)+'" '+hm(r.mins)+' 기록 · ':'')+'⏱ "'+t.text.slice(0,14)+'" 시작! 끝나면 ■를 눌러요')}
function fmtDur(ms){const s=Math.floor(ms/1000),hh=Math.floor(s/3600),mm=Math.floor(s%3600/60),ss=s%60;return (hh?hh+':'+pad(mm):mm)+':'+pad(ss)}
// 타이머 시간 → 날짜·10분 칸 (새벽 0~2시는 전날 24~26시 칸)
function slotOfTime(ms){const x=new Date(ms);let hh=x.getHours(),day=ymd(x);
  if(hh<3){const p=new Date(x);p.setDate(p.getDate()-1);day=ymd(p);hh+=24}
  return {day,slot:hh*6+Math.floor(x.getMinutes()/10)}}
// 할 일 이름과 같은 습관이 있으면 오늘 칸을 저절로 체크 (예: 할 일 "영어 공부" → 습관 "영어 공부")
const normN=x=>String(x||'').replace(/\s+/g,'').toLowerCase();
function habitAuto(text){const k=normN(text);if(k.length<2)return null;const d=todayS();
  const hb=activeHabits().find(x=>{const n=normN(x.name);return n.length>=2&&(n===k||k.includes(n)||n.includes(k))&&habitOn(x,d)&&!habitDone(x,d)});
  if(!hb)return null;const D=data();D.hchk=D.hchk||{};D.hchk[d]=[...(D.hchk[d]||[]),hb.id];save();
  return {hb,undo:()=>{const a=(data().hchk||{})[d]||[];data().hchk[d]=a.filter(x=>x!==hb.id);if(!data().hchk[d].length)delete data().hchk[d];save();render()}}}
function stopTimer(done,quiet){
  const D=data(),T=D.timer;if(!T)return;delete D.timer;
  const t=D.tasks.find(x=>x.id===T.id);let end=Date.now();if(T.focus)end=Math.min(end,T.start+T.focus*60e3);const cut=end-T.start>TMAX;if(cut)end=T.start+TMAX;
  const per={};for(let m=T.start;m<end;m+=60e3){const o=slotOfTime(m),k=o.day+'|'+o.slot;per[k]=(per[k]||0)+Math.min(60e3,end-m)}
  let n=0,kept=0;
  if(t)for(const k in per){if(per[k]<5*60e3)continue;const [day,sl]=k.split('|');if(+sl>=SLOTS)continue;
    D.logs[day]=D.logs[day]||{};if(D.logs[day][sl]&&D.logs[day][sl]!==t.id){kept++;continue}D.logs[day][sl]=t.id;n++}
  if(t&&done&&!t.done){t.done=true;t.doneAt=todayS()}
  save();render();const mins0=Math.round((end-T.start)/60e3);if(quiet)return {n,mins:mins0,text:t?t.text:''};
  const mins=Math.round((end-T.start)/60e3);
  if(!t){toast('할 일이 지워져서 기록하지 않았어요');return}
  const ha=(n||done)?habitAuto(t.text):null;if(ha){render();toast((n?'⏱ '+hm(mins)+' 했어요 · ':'')+'습관 "'+ha.hb.name+'"도 오늘 체크했어요',ha.undo,'체크 취소');return}
  toast(n?'⏱ '+hm(mins)+' 했어요 · 10분 칸 '+n+'개에 칠했어요'+(kept?' (이미 칠한 '+kept+'칸은 그대로)':'')+(cut?' · 12시간까지만 셌어요':''):mins<5?'5분보다 짧아서 기록하지 않았어요':'이미 칠한 칸이라 그대로 뒀어요');
}
// 🍅 끝: 같은 이름 습관 체크 + 5분 쉬기 / 한 번 더
function focusDone(T,r){const t=data().tasks.find(x=>x.id===T.id),ha=t&&r&&r.n?habitAuto(t.text):null;render();
  const close=sheet(h('h3',{text:'🍅 '+T.focus+'분 집중 끝!'}),
    h('p',{text:(r&&r.n?'10분 칸 '+r.n+'개에 칠했어요.':'')+(ha?' 습관 "'+ha.hb.name+'"도 오늘 체크했어요.':'')+' 잠깐 쉬어 갈까요?'}),
    h('button',{class:'btn pri',type:'button',text:'☕ 5분 쉬기 (끝나면 알려 드려요)',on:{click:()=>{st.brk={until:Date.now()+5*60e3,id:T.id};close();render();toast('☕ 5분 쉬어요')}}}),
    t&&!t.done?h('button',{class:'btn',type:'button',text:'🍅 한 번 더 (25분)',on:{click:()=>{data().timer={id:T.id,start:Date.now(),focus:25};save();close();render();toast('🍅 25분 집중 다시 시작!')}}}):null,
    t&&!t.done?h('button',{class:'btn',type:'button',text:'✓ 완료',on:{click:()=>{t.done=true;t.doneAt=todayS();save();close();render();toast('"'+t.text.slice(0,14)+'" 완료로 기록했어요')}}}):null,
    ha?h('button',{class:'btn',type:'button',text:'습관 체크 취소',on:{click:()=>{ha.undo();close();toast('습관 체크를 취소했어요')}}}):null,
    h('button',{class:'btn',type:'button',text:'닫기',on:{click:()=>close()}}))}
function tmText(T){if(!T.focus)return fmtDur(Date.now()-T.start);const left=T.start+T.focus*60e3-Date.now();return left>0?fmtDur(left+999)+' 남음':'끝!'}
function timerBar(){const D=data(),T=D.timer;
  if(!T&&st.brk)return h('div',{class:'tmbar brk',role:'status'},h('span',{class:'tmt'},'☕ 쉬는 중 ',h('span',{class:'tmc',text:fmtDur(Math.max(0,st.brk.until-Date.now())+999)+' 남음'})),h('button',{type:'button',text:'그만 쉬기',on:{click:()=>{st.brk=null;render()}}}));
  if(!T)return null;const t=D.tasks.find(x=>x.id===T.id);
  if(!t){delete D.timer;save();return null}
  return h('div',{class:'tmbar'+(T.focus?' focus':''),role:'status'},h('span',{class:'tmt'},T.focus?'🍅 ':'⏱ ',h('b',{text:t.text.slice(0,14)}),' ',h('span',{class:'tmc',text:tmText(T)})),
    !T.focus?h('button',{type:'button',text:'🍅 25분',title:'25분 동안 집중하고 끝나면 알려 드려요','aria-label':'25분 집중 모드로 바꾸기',on:{click:()=>{const id=T.id,r=stopTimer(false,true);data().timer={id,start:Date.now(),focus:25};save();render();toast((r&&r.n?'지금까지 '+hm(r.mins)+' 기록했어요 · ':'')+'🍅 25분 집중 시작! 끝나면 알려 드려요')}}}):null,
    h('button',{type:'button',text:'■ 그만',on:{click:()=>stopTimer(false)}}),h('button',{type:'button',class:'ok',text:'✓ 완료',on:{click:()=>stopTimer(true)}}))}
setInterval(()=>{
  if(st.brk){const left=st.brk.until-Date.now(),b=document.querySelector('.tmbar.brk .tmc');
    if(left<=0){const id=st.brk.id;st.brk=null;try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(_){}render();
      const tk=data().tasks.find(x=>x.id===id);toast('☕ 쉬는 시간 끝!',tk&&!tk.done?()=>{data().timer={id,start:Date.now(),focus:25};save();render();toast('🍅 25분 집중 시작!')}:null,'🍅 한 번 더');}
    else if(b)b.textContent=fmtDur(left+999)+' 남음'}
  const T=data().timer;if(!T)return;const e=document.querySelector('.tmbar .tmc');
  if(T.focus&&Date.now()>=T.start+T.focus*60e3){const r=stopTimer(false,true);try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(_){}focusDone(T,r);return}
  if(e)e.textContent=tmText(T)},1000);
// ── 기분 모아 보기 (습관 탭): 이번 달 기분, 기분 좋은 날 한 것, 1년 기분 한눈에
const MSCORE={'😆':5,'😊':4,'🙂':4,'😐':3,'😴':3,'😔':2,'😢':1,'😠':1};
function moodBox(){
  const D=data(),M=D.mood||{},keys=Object.keys(M);if(!keys.length)return h('div',{class:'rbox'},h('b',{text:'기분'}),h('p',{class:'hint',style:'margin:4px 0 0',text:'데일리 맨 아래 "오늘의 한 줄"에서 기분을 고르면, 여기서 기분 좋은 날 무엇을 했는지 보여 드려요.'}));
  const mk=mKey(),mon=keys.filter(k=>k.slice(0,7)===mk),cnt={};mon.forEach(k=>cnt[M[k]]=(cnt[M[k]]||0)+1);
  // 습관을 한 날 vs 안 한 날의 '기분 좋은 날' 비율 (최근 90일, 기분을 고른 날만)
  const t0=todayS(),cut=ymd(new Date(parse(t0).getTime()-90*864e5)),days=keys.filter(k=>k>=cut&&k<=t0);
  const good=k=>MSCORE[M[k]]>=4,finds=[];
  for(const hb of activeHabits()){const on=days.filter(k=>habitOn(hb,k));const a=on.filter(k=>habitDone(hb,k)),b=on.filter(k=>!habitDone(hb,k));
    if(a.length<3||b.length<3)continue;const pa=Math.round(a.filter(good).length/a.length*100),pb=Math.round(b.filter(good).length/b.length*100);
    if(pa-pb>=20)finds.push({hb,pa,pb,d:pa-pb})}
  finds.sort((x,y)=>y.d-x.d);
  // 1년 기분 한눈에 (월 12줄 × 날짜)
  const y=st.y,grid=h('div',{class:'ypx','aria-label':y+'년 기분 한눈에'});
  for(let m=0;m<12;m++){const row=h('div',{class:'ypr'},h('span',{class:'ypm',text:(m+1)+''}));const last=new Date(y,m+1,0).getDate();
    for(let d=1;d<=31;d++){const k=y+'-'+pad(m+1)+'-'+pad(d),v=M[k];row.append(h('i',{class:d>last?'x':v?'s'+MSCORE[v]:'',title:v?md(k)+' '+MOOD_NAMES[MOODS.indexOf(v)]:null}))}grid.append(row)}
  return h('div',{class:'rbox'},h('b',{text:(st.m+1)+'월 기분'}),
    mon.length?h('p',{class:'mcnt'},MOODS.filter(m=>cnt[m]).map(m=>h('span',null,moodPic(m),cnt[m]+'일'))):h('p',{class:'hint',style:'margin:4px 0',text:'이번 달은 아직 고른 기분이 없어요.'}),
    finds.length?finds.slice(0,3).map(f=>h('p',{class:'mfind'},h('b',{text:hbMark(f.hb)+' '+f.hb.name}),' 한 날은 기분 좋은 날이 '+f.pa+'%, 안 한 날은 '+f.pb+'%예요')):days.length>=14?h('p',{class:'hint',style:'margin:4px 0',text:'아직 기분과 크게 이어진 습관이 보이지 않아요. 더 쌓이면 알려 드려요.'}):h('p',{class:'hint',style:'margin:4px 0',text:'기분을 2주 넘게 고르면, 기분 좋은 날 어떤 습관을 했는지 알려 드려요.'}),
    h('div',{class:'sec',style:'margin-top:10px',text:y+'년 기분 한눈에'}),grid,
    h('p',{class:'ypl'},h('i',{class:'s5'}),'아주 좋음 ',h('i',{class:'s4'}),'좋음 ',h('i',{class:'s3'}),'보통 ',h('i',{class:'s2'}),'안 좋음 ',h('i',{class:'s1'}),'힘듦'))}
// 오늘 기분 (한 줄 일기 위)
function moodRow(d){const D=data();D.mood=D.mood||{};const cur=D.mood[d];
  return h('div',{class:'moods',role:'group','aria-label':(d===todayS()?'오늘':md(d))+' 기분'},MOODS.map((m,i)=>h('button',{type:'button',class:'mood'+(cur===m?' on':''),'aria-pressed':cur===m?'true':'false','aria-label':MOOD_NAMES[i],title:MOOD_NAMES[i],
    on:{click:()=>{if(cur===m)delete D.mood[d];else D.mood[d]=m;save();render()}}},moodPic(m))))}
// 한 줄 일기
let diaryFlush=null; // 화면이 가려질 때 적던 일기를 바로 저장
function diaryBox(d){
  if(diaryFlush)diaryFlush();
  const ta=h('textarea',{id:'diary','data-nodraft':'1',rows:'2',maxlength:'200',class:'diary',placeholder:d===todayS()?'오늘 어땠나요? 한 줄로 남겨요':'이날 어땠나요? 한 줄로 남겨요','aria-label':(d===todayS()?'오늘':md(d))+'의 한 줄'});
  ta.value=(data().diary||{})[d]||'';
  let tm=null;
  const keep=()=>{const v=ta.value.trim().slice(0,200);const D=data();D.diary=D.diary||{};if(v)D.diary[d]=v;else delete D.diary[d];save()};
  const flush=()=>{if(tm){clearTimeout(tm);tm=null;keep()}};diaryFlush=flush;
  ta.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>{tm=null;keep()},600)});
  ta.addEventListener('blur',flush);
  return h('div',null,moodRow(d),ta,h('p',{class:'hint',style:'margin:2px 0 0;text-align:right',text:'기분 하나 고르고 한 줄 남겨요 · 저절로 저장, 달력·이미지에도 나와요'}));
}
// 끝나는 시간을 정한 일: 그 사이 10분 칸 아래에 카테고리 색 줄, 이어지는 시간에는 '↳ 할 일'
const spansOf=L=>L.map(t=>({t,s:t.time?tMin(t.time):0,e:endMin(t)})).filter(x=>x.e!=null);
const spanAt=(P,n)=>P.find(x=>n*10+10>x.s&&n*10<x.e);
const contAt=(P,hh)=>P.filter(x=>Math.floor(x.s/60)<hh&&x.e>hh*60);
// 한 주 시간표 모아 보기 (잠·일·운동 패턴)
function weekGrid(w){
  const D=data(),S=D.settings;
  if(!w.some(d=>D.logs[d]&&Object.keys(D.logs[d]).length))return null;
  const [h0,h1]=dayHours(w);
  const t0=todayS();
  const g=h('div',{class:'wg'},h('div',{class:'wg-r wg-head'},h('span'),w.map((d,i)=>h('button',{type:'button',class:'wg-d'+(d===t0?' tdy':''),text:DOW[i]+' '+parse(d).getDate(),on:{click:()=>{st.day=d;st.tab='daily';window.scrollTo(0,0);render()}}}))));
  for(let hh=h0;hh<=h1;hh++){
    g.append(h('div',{class:'wg-r'+(hh===24?' mid':'')},h('span',{class:'wg-h',text:hourLabel(hh)}),
      w.map(d=>{const L=D.logs[d]||{};return h('span',{class:'wg-c'},[0,1,2,3,4,5].map(k=>{const it=logItem(L[hh*6+k]);return h('i',{class:it?itemCls(it):''})}))})));
  }
  return [h('div',{class:'sec',text:'이번 주 타임라인 · 요일을 누르면 그 날로'}),g];
}
// 자주 쓴 직접 기록 (최근 60일, 많이 쓴 순 5개) → 한 번 누르고 쓸기만
let quickCache=null;
function quickList(){
  if(quickCache)return quickCache;
  const D=data(),cnt={},meta={};const from=ymd(new Date(Date.now()-60*864e5));
  for(const d in D.logs){if(d<from)continue;const L=D.logs[d];
    for(const k in L){const v=L[k];if(!v.startsWith('e:'))continue;const e=ents()[v.slice(2)];if(!e)continue;
      if(okTag(e.tag)&&e.text===tagName(e.tag))continue; // 카테고리로 칠한 건 빼기
      const key=e.tag+'|'+e.text;cnt[key]=(cnt[key]||0)+1;meta[key]={text:e.text,tag:e.tag}}}
  quickCache=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,5).map(k=>meta[k]);
  return quickCache;
}
// 보여 줄 시간: 기본 6~22시, 새벽은 4시부터, 밤은 23시~새벽 2시. 기록이 있으면 넓힘
function dayHours(ds){
  const D=data(),S=D.settings;let h0=S.early?4:6,h1=S.late?26:22;
  for(const d of ds){for(const t of D.tasks)if(t.day===d&&t.time){const x=+t.time.slice(0,2),e=endMin(t),y=e==null?x:Math.min(26,Math.floor((e-1)/60));if(x<h0)h0=x;if(y>h1)h1=y}
    const L=(D.logs||{})[d]||{};for(const k in L){const x=Math.floor(+k/6);if(x<h0)h0=x;if(x>h1)h1=x}}
  return [h0,h1];
}
const hourLabel=hh=>String(hh%24);
// 계획(시작~끝을 정한 일)과 실제로 칠한 시간을 견줘요
function planCmp(days){
  const D=data(),t0=todayS(),now=new Date(),nm=now.getHours()*60+now.getMinutes(),rows=[];let plan=0,real=0;
  for(const d of days){if(d>t0)continue;const L=(D.logs||{})[d]||{};
    for(const t of D.tasks){if(t.day!==d||!t.time||awayHide(t,d)||awayOf(d))continue;
      const a=tMin(t.time),e=endMin(t),sl=[],mine=mineOf(d,t);
      for(const k in L){const v=L[k];if(mine(v))sl.push(+k)}
      sl.sort((x,y)=>x-y);const r=sl.length*10;
      if(d===t0&&!r&&!t.done&&a>nm)continue; // 아직 안 온 시간은 세지 않아요
      if(e!=null){plan+=e-a;real+=r}
      rows.push({t,a,e,r,s:sl.length?sl[0]*10:null,f:sl.length?sl[sl.length-1]*10+10:null})}}
  return {rows:rows.sort((x,y)=>x.a-y.a),plan,real}}
function planBox(d){
  const {rows}=planCmp([d]);if(!rows.some(x=>x.r))return null;
  const lo=Math.min(...rows.map(x=>Math.min(x.a,x.s??x.a))),hi=Math.max(...rows.map(x=>Math.max(x.e??x.a+10,x.f??0))),pc=v=>(v-lo)/(hi-lo)*100+'%';
  const bar=(c,a,b)=>h('i',{class:c,style:'left:'+pc(a)+';width:'+(b-a)/(hi-lo)*100+'%'});
  const say=x=>{if(!x.r)return x.t.done?'했어요 · 칠한 시간은 없어요':'기록이 없어요';
    const late=x.s-Math.floor(x.a/10)*10,df=x.e==null?0:x.r-(x.e-x.a),o=[hm(x.r)+' 했어요'];
    if(Math.abs(late)>=10)o.push(hm(Math.abs(late))+(late>0?' 늦게':' 일찍')+' 시작');if(x.e!=null)o.push(Math.abs(df)<10?'계획대로':hm(Math.abs(df))+(df>0?' 더 걸림':' 덜 걸림'));return o.join(' · ')};
  return [h('div',{class:'sec',text:'계획과 실제'}),h('div',{class:'pvr'},rows.map(x=>h('div',{class:'pv'},h('b',{text:x.t.text}),h('small',{text:'계획 '+tmOf(x.t)+(x.s!=null?' → 실제 '+minT(x.s)+'~'+minT(x.f):'')}),
      h('div',{class:'pvb','aria-hidden':'true'},bar('pvp',x.a,x.e??x.a+10),
        x.r?runsOf(d,x.t).map(([a,b])=>bar('pva '+itemCls(x.t),a,b)):null),h('span',{text:say(x)}))),
    h('p',{class:'gkey'},h('span',null,h('i',{class:'pvp'}),'계획'),h('span',null,h('i',{class:'pva'}),'실제로 칠한 시간')))]}
// 그 일로 칠한 칸을 이어진 구간으로
// 이름이 같은 직접 쓴 기록도 그 일로 쳐요 (같은 이름의 일이 그날 둘 이상이면 헷갈리니 빼요)
function mineOf(d,t){const one=data().tasks.filter(x=>x.day===d&&x.text===t.text).length<2;return v=>v===t.id||one&&v.startsWith('e:')&&(ents()[v.slice(2)]||{}).text===t.text}
function runsOf(d,t){const mine=mineOf(d,t),L=(data().logs||{})[d]||{},o=[];for(const k of Object.keys(L).map(Number).sort((x,y)=>x-y)){const v=L[k];if(!mine(v))continue;const p=o[o.length-1];if(p&&p[1]===k*10)p[1]+=10;else o.push([k*10,k*10+10])}return o}
function actualBox(days,label){
  const S=statsFor(days);
  if(!S.total&&!S.planned)return null;
  const PC=planCmp(days);
  const catKeys=Object.keys(S.cats).sort((a,b)=>S.cats[b]-S.cats[a]);
  return h('div',{class:'tsum'},
    h('b',{text:label+' 기록한 시간 '+hm(S.total)}),
    S.planned?h('span',{class:'ratio'},'시간 정한 일 '+S.planned+'개 중 '+S.did+'개 했어요 ',h('em',{text:Math.round(S.did/S.planned*100)+'%'})):null,
    PC.plan&&PC.real?h('span',{class:'ratio'},'계획 '+hm(PC.plan)+' → 실제 ',h('em',{text:hm(PC.real)})):null,
    S.total?h('div',{class:'bars'},catKeys.map(k=>h('i',{class:k==='n'?'cn':'c'+colOf(+k),style:'flex:'+S.cats[k],title:(k==='n'?'카테고리 없음':tagName(+k))+' '+hm(S.cats[k])}))):null,
    catKeys.map(k=>h('span',null,h('i',{class:k==='n'?'cn':'c'+colOf(+k)}),(k==='n'?'카테고리 없음':tagName(+k))+' '+hm(S.cats[k]))),
    S.items.length?h('small',{text:'많이 한 것: '+S.items.slice(0,3).map(x=>x.text.slice(0,10)+' '+hm(x.min)).join(' · ')}):null);
}

// ── 통계: 최근 8주·6개월의 끝낸 할 일, 기록한 시간, 습관 달성률 막대그래프
const statBtn=(mode,cls)=>h('button',{type:'button',class:cls||'imgbtn',text:'📊 통계',on:{click:()=>statSheet(mode)}});
function statSpans(mode){const t0=todayS(),b=parse(t0),out=[];
  for(let i=mode==='week'?7:5;i>=0;i--){
    const a=mode==='week'?new Date(b.getFullYear(),b.getMonth(),b.getDate()-dowOf(t0)-7*i):new Date(b.getFullYear(),b.getMonth()-i,1);
    const n=mode==='week'?7:new Date(a.getFullYear(),a.getMonth()+1,0).getDate(),days=[];
    for(let k=0;k<n;k++)days.push(ymd(new Date(a.getFullYear(),a.getMonth(),a.getDate()+k)));
    out.push({days,label:mode==='week'?(a.getMonth()+1)+'/'+a.getDate():(a.getMonth()+1)+'월'})}
  return out}
function statData(mode){
  const D=data(),t0=todayS(),P=statSpans(mode),T=D.tasks.filter(t=>!t.rep),ids=new Set(D.tasks.map(t=>t.id)),first={};
  for(const d of Object.keys(D.hchk||{}).sort())for(const id of D.hchk[d])if(!first[id])first[id]=d;
  for(const p of P){const S=new Set(p.days),a=p.days[0];
    const L=T.filter(t=>mode==='month'?(t.day||t.month).slice(0,7)===a.slice(0,7):t.day?S.has(t.day):t.week!=null?sameWeek(t,a):t.done&&S.has(t.doneAt));
    p.all=L.length;p.done=L.filter(t=>t.done).length;
    p.min=0;for(const d of p.days){const o=(D.logs||{})[d];for(const k in o)if(o[k]&&(o[k].startsWith('e:')?ents()[o[k].slice(2)]:ids.has(o[k])))p.min+=10}
    // 습관: 만든 날(모르면 처음 체크한 날)부터, 습관마다 구한 달성률의 평균
    const R=D.habits.map(x=>{const f=x.since||first[x.id];if(!f||x.arch&&!p.days.some(d=>habitDone(x,d)))return null;const r=habitRate(x,p.days.filter(d=>d<=t0&&d>=f));return r.of?r.pc:null}).filter(v=>v!=null);
    p.hab=R.length?Math.round(R.reduce((x,y)=>x+y,0)/R.length):null}
  return P}
function statChart(P,name,sub,val,txt,max,all){
  const top=max||Math.max(1,...P.map(p=>all?all(p):val(p)||0)),pc=v=>(v?Math.max(2,v/top*100):0)+'%';
  return h('div',{class:'gbox'},h('b',{text:name}),h('small',{text:sub}),
    h('div',{class:'gbars g'+P.length,role:'img','aria-label':name+': '+P.map(p=>p.label+' '+(val(p)==null?'기록 없음':txt(val(p)))).join(', ')},P.map((p,i)=>h('div',{class:'gcol'+(i===P.length-1?' now':'')},
      h('div',{class:'gplot'},all?h('i',{class:'gall',style:'height:'+pc(all(p))}):null,h('i',{class:'gval',style:'height:'+pc(val(p))}),val(p)?h('span',{style:'bottom:'+pc(val(p)),text:txt(val(p))}):null),
      h('em',{text:p.label})))))}
// 1년 달력: 하루 한 칸, 많이 한 날일수록 진해요
function yearSheet(){
  let Y=st.y,mode='done';const body=h('div'),t0=todayS();
  const modes=[['done','끝낸 일'],['time','기록한 시간'],['hab','습관']];
  const draw=()=>{const D=data(),V={};
    if(mode==='done'){for(const t of D.tasks)if(t.done){const d=t.doneAt||t.day;if(d)V[d]=(V[d]||0)+1}}
    else if(mode==='time'){for(const d in D.logs){let n=0;for(const k in D.logs[d])if(logItem(D.logs[d][k]))n+=10;if(n)V[d]=n}}
    else for(const d in D.hchk){const n=D.habits.filter(x=>habitDone(x,d)).length;if(n)V[d]=n}
    const step={done:[1,3,5,8],time:[10,120,300,480],hab:[1,2,4,6]}[mode],lv=v=>v?step.filter(x=>v>=x).length:0,say=v=>mode==='time'?hm(v):v+(mode==='hab'?'번':'개');
    let sum=0,days=0;for(const d in V)if(d.slice(0,4)===String(Y)){sum+=V[d];days++}
    body.replaceChildren(h('div',{class:'yr-h'},h('button',{type:'button',class:'ic','aria-label':'전해',text:'‹',on:{click:()=>{Y--;draw()}}}),h('b',{text:Y+'년'}),h('button',{type:'button',class:'ic','aria-label':'다음 해',text:'›',on:{click:()=>{Y++;draw()}}})),
      h('div',{class:'chips',style:'padding-left:0'},modes.map(([k,l])=>h('button',{type:'button',class:'chip'+(mode===k?' on':''),'aria-pressed':mode===k?'true':'false',text:l,on:{click:()=>{mode=k;draw()}}}))),
      h('p',{class:'hint',text:sum?days+'일 동안 '+say(sum)+' · 달을 누르면 그 달로 가요':Y+'년 기록이 아직 없어요. 달을 누르면 그 달로 가요'}),
      h('div',{class:'yr'},Array.from({length:12},(_,m)=>{const n=new Date(Y,m+1,0).getDate(),off=dowOf(ymd(new Date(Y,m,1)));let ms=0;
        const cells=Array.from({length:n},(_,i)=>{const d=Y+'-'+pad(m+1)+'-'+pad(i+1),v=V[d]||0;ms+=v;return h('i',{class:'l'+lv(v)+(d===t0?' now':''),style:i?null:'grid-column-start:'+(off+1)})});
        return h('button',{type:'button',class:'yr-m','aria-label':(m+1)+'월 '+(ms?say(ms):'기록 없음'),on:{click:()=>{close();st.y=Y;st.m=m;st.week=null;st.sel=null;st.tab='monthly';ensureRepeats(Y,m);render();scrollTo(0,0)}}},h('span',null,h('b',{text:(m+1)+'월'}),h('small',{text:ms?say(ms):''})),h('span',{class:'yr-g'},cells))})),
      h('p',{class:'gkey yr-k'},h('span',{text:'적음'}),[0,1,2,3,4].map(i=>h('i',{class:'l'+i})),h('span',{text:'많음'})),
      h('button',{type:'button',class:'btn',text:'🖼 '+Y+'년 돌아보기 이미지',on:{click:()=>{close();const y=st.y;st.y=Y;try{yearImage()}finally{st.y=y}}}}))};
  draw();const close=sheet(h('h3',{text:'1년 달력'}),body);
}
function statSheet(mode){
  const body=h('div');
  const draw=()=>{const P=statData(mode),c=P[P.length-1],now=mode==='week'?'이번 주':'이번 달';
    body.replaceChildren(...[h('div',{class:'chips'},[['week','주'],['month','월']].map(([k,l])=>h('button',{type:'button',class:'chip'+(mode===k?' on':''),'aria-pressed':mode===k?'true':'false',text:l==='주'?'최근 8주':'최근 6개월',on:{click:()=>{mode=k;draw()}}}))),
      P.some(p=>p.all)?[statChart(P,'끝낸 할 일 (개)',c.all?now+' '+c.all+'개 중 '+c.done+'개 완료 · '+Math.round(c.done/c.all*100)+'%':now+' 할 일이 아직 없어요',p=>p.done,v=>String(v),0,p=>p.all),h('p',{class:'gkey'},h('span',null,h('i',{class:'gval'}),'끝낸 일'),h('span',null,h('i',{class:'gall'}),'적은 일 전체'),h('span',{text:'루틴은 빼고 세요'}))]:null,
      P.some(p=>p.min)?statChart(P,'기록한 시간 (시간)',now+' '+hm(c.min),p=>p.min,v=>String(Math.round(v/6)/10)):null,
      P.some(p=>p.hab!=null)?statChart(P,'습관 달성률 (%)',c.hab==null?now+' 기록이 아직 없어요':now+' 평균 '+c.hab+'%',p=>p.hab,v=>String(v),100):null,
      P.some(p=>p.all||p.min||p.hab!=null)?null:h('p',{text:'아직 모인 기록이 없어요. 할 일을 끝내거나 타임라인을 칠하거나 습관을 체크하면 그래프로 보여 드려요.'})].flat().filter(Boolean))};
  draw();sheet(h('h3',{text:'통계'}),body);
}
// ── 달력 (먼슬리 위쪽)
function calGrid(){
  const ws=weeksOf(st.y,st.m);const t0=todayS();const all=data().tasks;
  const grid=h('div',{class:'cal'+(st.pick?' picking':'')},DOW.map((x,i)=>h('div',{class:'dow'+(i===6?' sun':i===5?' sat':''),text:x})));
  const H=data().habits,HC=data().hchk||{};
  ws.flat().forEach(d=>{const dt=parse(d);const out=dt.getMonth()!==st.m;
    // 달력 칸에는 그날 일정·약속·기념일만 (할 일 점·습관·기분은 위클리·데일리에서)
    const evs=all.filter(t=>t.day===d&&isEvent(t)&&!awayHide(t,d)).sort(byTime);
    const labs=labelsOf(d);const red=dowOf(d)===6||labs.some(l=>l.c==='hol');
    const items=[...labs.map(l=>({t:l.t,c:l.c})),...evs.map(t=>({t:t.text,a:(t.time?tmOf(t)+' ':'')+t.text,c:'ev'+(t.done?' dn':'')+(hasTag(t)?' tc'+colOf(t.tag):'')}))];
    const shown=items.length>2?items.slice(0,1):items; // 칸이 좁으니 2개까지, 3개부터는 1개 + 나머지 개수
    grid.append(h('button',{type:'button',class:(out?'out ':'')+(d===t0?'today ':'')+(d===st.sel&&!st.pick?'sel ':'')+(red?'red ':dowOf(d)===5?'blue ':''),
      'data-d':d,'data-drop':'day:'+d,'aria-label':md(d)+(items.length?' '+items.map(x=>x.a||x.t).join(', '):''),on:{click:()=>calTap(d)}},
      h('span',{class:'d',text:String(dt.getDate())}),
      shown.map(x=>h('span',{class:'lab '+x.c,text:x.t})),
      items.length>2?h('span',{class:'lab more',text:'+'+(items.length-1)}):null))});
  return grid;
}
function calTap(d){
  const dt=parse(d);
  if(st.pick){const t=data().tasks.find(x=>x.id===st.pick);st.pick=null;
    if(t){detach(t)
      setDay(t,d);save();st.sel=d;render();toast('"'+t.text.slice(0,12)+'" '+ro(md(d))+' 정했어요');return}}
  if(popDay===d&&document.querySelector('.pop')){closePop();return}
  st.sel=d;if(dt.getMonth()!==st.m){st.y=dt.getFullYear();st.m=dt.getMonth();st.week=null}render();showPop(d);
}
// 날짜를 누르면 그 날짜 위에 작은 말풍선: 그 날 할 일 몇 개
let popDay=null;
function closePop(){const p=document.querySelector('.pop');if(p)p.remove();popDay=null}
function showPop(d){
  closePop();
  const top=document.querySelector('.mtop'),cell=document.querySelector('.cal button[data-d="'+d+'"]');
  if(!top||!cell)return;
  popDay=d;
  const all=data().tasks;
  const ts=all.filter(t=>t.day===d&&!awayHide(t,d)).sort((a,b)=>(a.done-b.done)||byTime(a,b));
  const hid=all.filter(t=>t.day===d&&awayHide(t,d)).length;
  const dn=all.filter(t=>t.done&&t.doneAt===d&&t.day!==d);
  const list=[...ts,...dn];
  const labs=labelsOf(d);
  const aw=awayOf(d);
  const pop=h('div',{class:'pop',role:'dialog','aria-label':md(d)+' 할 일'},
    h('div',{class:'pop-h'},h('b',{text:md(d)}),labs.map(l=>l.c==='away'&&aw?h('button',{type:'button',class:'lab away tap','aria-label':aw.name+' 기간 고치기',text:l.t,on:{click:e=>{e.stopPropagation();closePop();awaySheet(d,aw)}}}):labEl(l,d))),
    labs.some(l=>l.a||l.c==='away')?h('p',{class:'pop-e',text:'일정·여행 이름을 누르면 고치거나 지울 수 있어요'}):null,
    list.length?list.slice(0,4).map(t=>h('div',{class:'pop-r'+(t.done?' done':'')+(hasTag(t)?' g'+colOf(t.tag):''),'data-tid':t.id},
      h('button',{type:'button',class:'pop-t','aria-pressed':t.done?'true':'false',on:{click:e=>{e.stopPropagation();toggle(t)},contextmenu:e=>{e.preventDefault();if(DR.on||Date.now()<DR.until)return;closePop();editSheet(t)}}},t.time?[h('span',{class:'tm',text:tmOf(t)}),' ']:null,t.text))):h('p',{class:'pop-e',text:'할 일이 없어요'}),
    hid?h('p',{class:'pop-e',text:'✈️ 여행 중이라 루틴 '+hid+'개는 쉬어요'}):null,
    list.length?h('p',{class:'pop-e',text:'길게 눌러 다른 날짜로 끌어요'}):null,
    list.length>4?h('p',{class:'pop-e',text:'+'+(list.length-4)+'개 더'}):null,
    (data().diary||{})[d]||(data().mood||{})[d]?h('p',{class:'pop-d'},(data().mood||{})[d]?moodPic(data().mood[d]):null,(data().diary||{})[d]?'“'+data().diary[d].slice(0,40)+'”':''):null,
    h('div',{class:'pop-a'},
      h('button',{type:'button',text:'+ 할 일',on:{click:e=>{e.stopPropagation();closePop();quickAdd(d)}}}),
      h('button',{type:'button',text:'+ 일정',on:{click:e=>{e.stopPropagation();closePop();annivSheet(d)}}}),
      h('button',{type:'button',text:'데일리 ›',on:{click:e=>{e.stopPropagation();closePop();st.day=d;st.tab='daily';window.scrollTo(0,0);render()}}})));
  top.append(pop);
  // 날짜 위에 놓고, 위에 자리가 없으면 아래에
  const tr=top.getBoundingClientRect(),cr=cell.getBoundingClientRect();
  // 글자 크기(zoom)를 바꿔도 화면 밖으로 안 나가게: 화면 좌표 ↔ 배치 좌표 비율
  const k=top.offsetWidth?tr.width/top.offsetWidth:1,pr=pop.getBoundingClientRect(),pw=pr.width,ph=pr.height;
  let x=cr.left+cr.width/2-tr.left-pw/2;x=Math.max(4,Math.min(x,tr.width-pw-4));
  let y=cr.top-tr.top-ph-8,below=false;
  if(cr.top-ph-8<tr.top+40){y=cr.bottom-tr.top+8;below=true}
  {const bar=document.querySelector('nav.bar'),lo=(bar?bar.getBoundingClientRect().top:innerHeight)-8,hi=8;
    if(tr.top+y+ph>lo){if(ph>lo-hi){pop.style.maxHeight=((lo-hi)/k)+'px';pop.style.overflow='auto'}y=Math.max(hi,lo-ph)-tr.top;pop.classList.add('free')}}
  pop.style.left=(x/k)+'px';pop.style.top=(y/k)+'px';
  pop.style.setProperty('--ax',((cr.left+cr.width/2-tr.left-x)/k)+'px');
  pop.classList.add(below?'below':'above');
}
document.addEventListener('click',e=>{if(popDay&&!e.target.closest('.pop,.cal'))closePop()},true);
window.addEventListener('scroll',()=>{if(popDay&&!document.querySelector('.mtop'))closePop()},{passive:true});
// 먼슬리 할 일 적기 창: 위 달력에 가려 키보드에 안 보이던 문제 해결
function multiAdd(title,extra,where){
  const ta=h('textarea',{rows:'5',placeholder:'한 줄에 하나씩 적어요\n예: 병원 예약\n    운동\n    3시 치과'});
  // 위클리·데일리에서도 먼슬리처럼 루틴으로 넣기 (시작일: 데일리는 그 날, 위클리는 그 주에서 오늘 이후 첫날)
  const t0=todayS(),wk=extra&&Number.isInteger(extra.week)?(weeksOf(st.y,st.m)[extra.week]||[]):[];
  const base=extra&&extra.day?extra.day:wk.length?(wk[6]<t0?wk[0]:wk[0]>t0?wk[0]:t0):t0;
  const picker=rulePicker(base,null,false);
  const close=sheet(h('h3',{text:title}),ta,tagPicker(),
    h('div',{class:'sec',text:'루틴'}),picker.el,
    h('button',{class:'btn pri',type:'button',text:'추가',on:{click:()=>{
      const rule=picker.get();
      if(rule){if(rule.k==='week'&&!rule.dows.length){toast('루틴 요일을 골라 주세요');return}
        const lines=ta.value.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>x.slice(0,200));
        if(!lines.length){toast('할 일을 적어 주세요');return}
        const D=data();for(const l of lines){const p=splitTime(l);D.reps.push(ruleToRep({id:uid(),text:p.text,tag:st.addTag,time:p.time,end:p.end,start:base,skip:[]},rule))}
        const bd=parse(base);save();ensureRepeats(st.y,st.m);ensureRepeats(bd.getFullYear(),bd.getMonth());close();render();toast(lines.length+'개를 '+ruleLabel(rule,base)+' 루틴으로 넣었어요');return}
      const n=addTasks(ta.value,extra);if(n){close();render();toast(addedMsg(n+'개를 '+where+' 추가했어요'))}}}}));
  setTimeout(()=>ta.focus(),60);
}
function monthAddSheet(){
  const ta=h('textarea',{id:'mAdd',rows:'5',placeholder:'한 줄에 하나씩 적어요\n예: 병원 예약\n    운동\n    3시 치과'});
  let tag=st.addTag;const tagRow=h('div',{class:'chips',style:'padding-left:0'});
  const drawT=()=>tagRow.replaceChildren(...[null,...tagIdx()].map(i=>h('button',{type:'button',class:'chip'+(tag===i?' on':''),on:{click:()=>{tag=i;drawT()}}},i==null?'없음':[h('i',{class:'c'+colOf(i)}),tagName(i)])));
  drawT();
  const base=isThisMonth()?todayS():mKey()+'-01';
  const picker=rulePicker(base,null,false);
  const close=sheet(h('h3',{text:(st.m+1)+'월 할 일 적기'}),ta,
    h('div',{class:'sec',text:'카테고리'}),tagRow,
    h('div',{class:'sec',text:'루틴'}),picker.el,h('p',{class:'hint',text:'헬스·영어 공부 같은 습관은 아래 습관 탭에서 체크해요.'}),
    h('button',{class:'btn pri',type:'button',text:'추가',on:{click:()=>{
      const rule=picker.get();if(rule&&rule.k==='week'&&!rule.dows.length){toast('루틴 요일을 골라 주세요');return}
      const lines=ta.value.split('\n').map(x=>x.trim()).filter(Boolean);
      if(!lines.length){toast('할 일을 적어 주세요');return}
      st.addTag=tag;
      if(rule){lines.forEach((x,i)=>lines[i]=x.slice(0,200));const D=data();for(const l of lines){const p=splitTime(l);D.reps.push(ruleToRep({id:uid(),text:p.text,tag,time:p.time,end:p.end,start:base,skip:[]},rule))}
        save();ensureRepeats(st.y,st.m);close();render();toast(lines.length+'개를 '+ruleLabel(rule,base)+' 루틴으로 넣었어요');return}
      const n=addTasks(lines.join('\n'));if(n){close();render();toast(addedMsg(n+'개 추가했어요'))}}}}));
  setTimeout(()=>ta.focus(),60);
}
// 말풍선의 '+ 할 일': 그 날짜에 바로 적기
function quickAdd(d){
  const ci=h('input',{id:'qAdd',placeholder:'예: 3시 병원',maxlength:'200',on:{keydown:e=>{if(e.key==='Enter'&&!e.isComposing)go()}}});
  function go(){const n=addTasks(ci.value,{month:mkOf(d),week:weekOfDay(d),day:d,src:'d'});if(n){close();render();showPop(d);toast(addedMsg(md(d)+'에 추가했어요'))}}
  const close=sheet(h('h3',{text:md(d)+'에 추가'}),ci,h('button',{class:'btn pri',type:'button',text:'추가',on:{click:go}}));
  setTimeout(()=>ci.focus(),50);
}

const isDayItem=t=>!!t.day&&(t.src==='d'||(t.src==null&&!!t.time)); // 데일리에서 적은 하루 일정 (예전 기록은 날짜+시간 있는 것). 날짜가 없으면 먼슬리·위클리 목록에 남김
const inMonthList=t=>!t.rep&&!t.fromRep&&!isDayItem(t);
// ── 먼슬리 (위에 달력 고정 + 아래 한 달 할 일)
function vMonthly(){
  const ws=weeksOf(st.y,st.m);
  const all=data().tasks;
  const ts=all.filter(t=>t.month===mKey()&&inMonthList(t));
  const reps=all.filter(t=>t.month===mKey()&&t.rep);
  const dayItems=all.filter(t=>t.month===mKey()&&!t.rep&&!t.fromRep&&isDayItem(t)).length;
  const pickT=st.pick?all.find(x=>x.id===st.pick):null;
  // 한 달 할 일
  const mq=h('input',{id:'mQuick',placeholder:'예: 25일 관리비, 매일 영양제','aria-label':(st.m+1)+'월 할 일 바로 적기',maxlength:'200',on:{keydown:e=>{if(e.key==='Enter'&&!e.isComposing)mgo()}}});
  function mgo(){const n=addTasks(mq.value);if(n){mq.value='';render();toast(addedMsg((st.m+1)+'월에 추가했어요'))}}
  const box=[h('div',{class:'add'},mq,h('button',{class:'go',type:'button',text:'추가',on:{click:mgo}})),peek(mq),
    tagPicker(),
    h('button',{type:'button',class:'addbig',on:{click:()=>monthAddSheet()}},h('b',{text:'+ 여러 개·루틴으로 적기'}),h('span',{text:'한 번에 여러 줄 · 카테고리 · 루틴(매주·평일·매월)'})),
    (ts.length?h('p',{class:'hint',text:'누르면 완료 · ⋯로 고치기 · 길게 누른 채 달력 날짜로 끌면 그 날로 옮겨져요'}):null)];
  const undone=ts.filter(t=>!t.done).sort(byOrd),done=ts.filter(t=>t.done);
  const row=t=>taskRow(t,h('div',{class:'chips'},
    h('span',{class:'wklb','aria-hidden':'true',text:'주차'}),ws.map((w,i)=>h('button',{class:'chip wk'+(t.week===i&&!t.day?' on':''),type:'button',text:String(i+1),'aria-label':(i+1)+'주차','aria-pressed':t.week===i&&!t.day?'true':'false',on:{click:()=>{if(t.week===i&&!t.day){t.week=null}else{t.week=i;t.day=null}save();render()}}})),
    h('button',{type:'button',class:'chip'+(t.day?' on':'')+(st.pick===t.id?' pk':''),text:t.day?'📅 '+md(t.day):'📅 날짜',on:{click:()=>{st.pick=st.pick===t.id?null:t.id;render();if(st.pick)document.querySelector('.cal').scrollIntoView({behavior:'smooth',block:'center'})}}}),
    t.day?timeChip(t):null),{drop:!t.done});
  const unassigned=undone.filter(t=>t.week==null&&!t.day).length;
  const repDone=reps.filter(t=>t.done).length;
  // 2. 달력은 위에 고정, 아래 할 일만 스크롤
  return [h('div',{class:'mtop'},head('먼슬리',ts.length?'할 일 '+ts.length+'개 · 완료 '+done.length+'개'+(unassigned?' · 날짜 없음 '+unassigned+'개':''):'달력 보며 할 일 정하기'),
    pickT?h('div',{class:'pickbar'},h('span',null,'"',h('b',{text:pickT.text.slice(0,20)}),'" 언제 할까요? 달력에서 날짜를 눌러 주세요'),h('button',{type:'button',text:'취소',on:{click:()=>{st.pick=null;render()}}})):null,
    calGrid()),
    actualBox(weeksOf(st.y,st.m).flat().filter(x=>mkOf(x)===mKey()),'이번 달'),
    h('div',{style:'display:flex;justify-content:flex-end;flex-wrap:wrap;margin:2px 0 8px'},statBtn('month'),h('button',{type:'button',class:'imgbtn',text:'🖼 이번 달 돌아보기',on:{click:()=>monthImage()}}),h('button',{type:'button',class:'imgbtn',text:'🗓 1년 달력',on:{click:()=>yearSheet()}})),
    isThisMonth()?lateBox('month'):null,
    box,
    ts.length?null:emptyBox('아직 이번 달 할 일이 없어요. 위 칸에 "25일 관리비"처럼 적으면 그 날에 들어가요.','write'),
    undone.length?h('div',{class:'list','data-list':'m'},undone.map(row)):null,
    done.length?[h('div',{class:'sec',text:'완료 '+done.length}),h('div',{class:'list'},done.map(row))]:null,
    dayItems?h('p',{class:'hint',style:'margin-top:12px',text:'📅 데일리에서 적은 하루 일정 '+dayItems+'개는 달력 날짜를 누르면 보여요.'}):null,
    reps.length?h('p',{class:'hint',style:'margin-top:12px',text:'↻ 루틴 '+reps.length+'번 중 '+repDone+'번 했어요 (데일리에 나와요). 습관은 습관 탭에서 체크해요.'}):null];
}

// ── 위클리
function vWeekly(){
  const ws=weeksOf(st.y,st.m);
  if(st.week==null||st.week>=ws.length)st.week=curWeekIdx();
  const w=ws[st.week];const t0=todayS();
  const all=data().tasks.filter(t=>t.day?w.includes(t.day):t.week!=null&&(t.month===mKey()?t.week===st.week:sameWeek(t,w[0])));
  const ts=all.filter(inMonthList),dayN=all.length-ts.length;
  const inp=h('input',{id:'wAdd',placeholder:(st.week+1)+'주차에 바로 추가',maxlength:'200',on:{keydown:e=>{if(e.key==='Enter'&&!e.isComposing)go()}}});
  function go(){const n=addTasks(inp.value,{week:st.week});if(n){inp.value='';render();toast(addedMsg((st.week+1)+'주차에 추가했어요'))}}
  const strip=h('div',{class:'strip'},w.map((d,i)=>{const n=data().tasks.filter(t=>t.day===d&&!awayHide(t,d)).length;const labs=labelsOf(d);const red=i===6||labs.some(l=>l.c==='hol');
    return h('button',{type:'button','data-drop':'day:'+d,class:(n?'has ':'')+(d===t0?'tdy ':'')+(red?'red':''),title:labs.map(l=>l.t).join(', '),on:{click:()=>{st.day=d;st.tab='daily';window.scrollTo(0,0);render()}}},DOW[i],h('b',{text:String(parse(d).getDate())}),labs.length?h('small',{class:'lab '+labs[0].c,text:labs[0].t}):null)}));
  const row=t=>taskRow(t,h('div',{class:'chips'},w.map((d,i)=>h('button',{class:'chip'+(t.day===d?' on':''),type:'button',text:DOW[i],'aria-label':ro(md(d))+' 보내기',on:{click:()=>{
      if(t.day===d){t.day=null}else{detach(t);setDay(t,d)}save();render()}}})),
    t.day?timeChip(t):null),{drop:!t.done});
  const sorted=ts.slice().sort((a,b)=>byOrd(a,b)||((a.day||'9')<(b.day||'9')?-1:(a.day||'9')>(b.day||'9')?1:byTime(a,b)));
  const undone=sorted.filter(t=>!t.done),done=sorted.filter(t=>t.done);
  const fromMonth=data().tasks.filter(t=>t.month===mKey()&&t.week==null&&!t.day&&!t.done&&!t.rep);
  const isNow=w.includes(t0);
  return [head('위클리',(st.week+1)+'주차 · '+(parse(w[0]).getMonth()+1)+'/'+parse(w[0]).getDate()+'~'+(parse(w[6]).getMonth()+1)+'/'+parse(w[6]).getDate()),
    h('div',{class:'weeks'},ws.map((_,i)=>h('button',{class:'chip'+(i===st.week?' on':''),type:'button',text:(i+1)+'주차',on:{click:()=>{st.week=i;render()}}}))),
    h('div',{class:'add'},inp,h('button',{class:'go',type:'button',text:'추가',on:{click:go}})),peek(inp,{week:st.week}),
    h('button',{type:'button',class:'linkbtn',text:'+ 여러 개·루틴으로 적기',on:{click:()=>multiAdd((st.week+1)+'주차 할 일 적기',{week:st.week},(st.week+1)+'주차에')}}),tagPicker(),
    isNow?lateBox('week'):null,strip,weekHabits(w,isNow),
    dayN?h('p',{class:'hint',text:'데일리 일정·루틴 '+dayN+'개는 위 요일 칸을 누르면 그 날에서 봐요.'}):null,
    ts.length||dayN?null:emptyBox('아직 이 주 할 일이 없어요. 먼슬리 할 일 아래 주차 숫자를 누르거나, 위 칸에 바로 적어 주세요.','sort'),
    undone.length?[h('div',{class:'sec',text:'할 일 '+undone.length+' · 요일 칸으로 끌면 그 날로, 다른 할 일 위에 놓으면 순서 바꾸기'}),h('div',{class:'list','data-list':'w'},undone.map(row)),
      undone.length>1?h('button',{type:'button',class:'linkbtn',text:'☑ 여러 개 골라서 다른 날로 옮기기',on:{click:()=>moveSheet(w,undone)}}):null]:null,
    done.length?[h('div',{class:'sec',text:'완료 '+done.length}),h('div',{class:'list'},done.map(row))]:null,
    fromMonth.length?[h('div',{class:'sec'},'먼슬리에서 가져오기 '+fromMonth.length,fromMonth.length>1?h('button',{class:'chip',type:'button',style:'margin-left:8px',text:'모두 이번 주로',on:{click:()=>{const L=fromMonth.slice();L.forEach(t=>t.week=st.week);save();render();toast(L.length+'개를 이번 주로 옮겼어요',()=>{L.forEach(t=>t.week=null);save();render()})}}}):null),h('div',{class:'list'},fromMonth.map(t=>h('div',{class:'row'},h('div',{class:'top'},h('span',{class:'txt',text:t.text}),h('button',{class:'chip on',type:'button',text:'이번 주로',on:{click:()=>{t.week=st.week;save();render();toast('이번 주로 옮겼어요',()=>{t.week=null;save();render()})}}})))))]:null,
    ts.length||dayN||w.some(x=>(data().logs||{})[x]&&Object.keys(data().logs[x]).length)?h('div',{style:'display:flex;justify-content:flex-end;flex-wrap:wrap;margin:8px 0'},statBtn('week'),h('button',{type:'button',class:'imgbtn',text:'🖼 이번 주 이미지로 저장·공유',on:{click:()=>weekImage(w)}})):null,
    actualBox(w,'이번 주'),weekGrid(w)];
}

// 위클리 위 '이번 주 습관': 습관마다 이 주에 몇 번 했는지 (누르면 습관 탭으로)
function weekHabits(w,isNow){
  const t0=todayS();if(w[0]>t0)return null;
  const H=activeHabits().filter(hb=>!hb.since||hb.since<=w[6]);if(!H.length)return null;
  // 이 주 내내 쉬는 습관(0/0)은 빼고 보여 주기
  const R=H.map(hb=>({hb,c:w.filter(d=>d<=t0&&habitDone(hb,d)).length,of:hb.goal?hb.goal:w.filter(d=>habitOn(hb,d)&&(!hb.since||d>=hb.since)).length})).filter(x=>x.of||x.c);
  if(!R.length)return null;
  return h('div',{class:'hbar'},h('span',{class:'lb',text:isNow?'이번 주 습관':'이 주 습관'}),
    R.map(({hb,c,of})=>{
      const ok=of>0&&c>=of;
      return h('button',{type:'button',class:'chip'+(ok?' on':''),'aria-label':hb.name+' '+of+'번 중 '+c+'번 했어요 · 습관 탭으로',on:{click:()=>{st.tab='habit';window.scrollTo(0,0);render()}}},(ok?'✓ ':'')+hb.name+' '+c+'/'+of)}));
}

// ── 데일리 (시간 안 정한 일 + 타임라인)
// 오늘 데일리 위에 7일 안에 오는 기념일·생일을 D-3처럼 보여 주기 (누르면 그 날로)
function annivSoon(d){
  const A=data().annivs;if(!A.length)return null;
  const out=[];const x=parse(d);
  for(let i=1;i<=7&&out.length<4;i++){x.setDate(x.getDate()+1);const s=ymd(x);
    for(const a of A)if(ruleHits(annivRule(a),a.date,s))out.push({a,s,i})}
  if(!out.length)return null;
  return h('div',{class:'soon',role:'note'},h('span',{class:'soon-t',text:'📌 다가오는 일정'}),
    out.slice(0,4).map(o=>h('button',{type:'button',class:'soon-b','aria-label':o.a.name+' '+md(o.s)+', '+o.i+'일 남음',on:{click:()=>{st.day=o.s;render()}}},
      h('b',{text:'D-'+o.i}),' '+o.a.name.slice(0,14))));
}
function vDaily(){
  const d=st.day;const dt=parse(d);
  if(dt.getFullYear()!==st.y||dt.getMonth()!==st.m){st.y=dt.getFullYear();st.m=dt.getMonth();st.week=null;ensureRepeats(st.y,st.m)}
  const wi=weekOfDay(d);
  const ts=data().tasks.filter(t=>t.day===d&&!awayHide(t,d));
  const awd=!!awayOf(d),untimed=ts.filter(t=>!t.time||awd).sort((a,b)=>awd&&(a.time||b.time)?byTime(a,b):byOrd(a,b)),timed=ts.filter(t=>t.time).sort(byTime);
  const doneHere=data().tasks.filter(t=>t.done&&t.doneAt===d&&t.day!==d);
  const inp=h('input',{id:'dAdd',placeholder:'예: 3시 병원, 3~5시 회의',maxlength:'200',on:{keydown:e=>{if(e.key==='Enter'&&!e.isComposing)go()}}});
  function go(){const n=addTasks(inp.value,{week:wi,day:d,month:mkOf(d),src:'d'});if(n){inp.value='';render();toast(addedMsg('추가했어요'))}}
  const wFirst=weeksOf(dt.getFullYear(),dt.getMonth())[wi][0];
  const fromWeek=data().tasks.filter(t=>!t.day&&!t.done&&t.week!=null&&(t.month===mkOf(d)?t.week===wi:sameWeek(t,wFirst))); // 11월 6주차 = 12월 1주차처럼 달이 걸친 주도 같은 주로
  // 10분 플래너: 왼쪽 계획(그 시간 할 일) | 시간 | 오른쪽 10분 칸 6개(실제로 한 시간, 손가락으로 칠하기)
  const fromMonth=data().tasks.filter(t=>!t.day&&!t.done&&!t.rep&&t.week==null&&t.month===mkOf(d)).sort(byOrd),mAll=st.mAll===d;
  const pull=t=>h('div',{class:'row'},h('div',{class:'top'},h('span',{class:'txt',text:t.text}),h('button',{class:'chip on',type:'button',text:'이날로',on:{click:()=>{const j=JSON.stringify(t),id=t.id;setDay(t,d);save();render();toast(ro(md(d))+' 옮겼어요',()=>{const x=data().tasks.find(y=>y.id===id);if(x)Object.assign(x,JSON.parse(j));save();render()})}}})));
  const S=data().settings;
  const [h0,h1]=dayHours([d]);
  if(st.anc&&st.anc.day!==d)st.anc=null;
  const nowH=d===todayS()?new Date().getHours():-1,nowM=new Date().getMinutes();
  const log=(data().logs||{})[d]||{};
  if(st.brush&&st.brush!=='erase'&&!st.brush.startsWith('cat:')&&!st.brush.startsWith('q:')&&!ts.some(t=>t.id===st.brush))st.brush=null;
  if(st.brush&&st.brush.startsWith('cat:')&&!okTag(+st.brush.slice(4)))st.brush=null;
  if(st.brush&&st.brush.startsWith('q:')&&!quickList()[+st.brush.slice(2)])st.brush=null;
  const spans=spansOf(timed),pcol=x=>'--pc:var('+(hasTag(x.t)?'--t'+colOf(x.t.tag):'--muted')+')';
  const tt=h('div',{class:'tt','data-day':d},
    h('div',{class:'tt-r tt-head'},h('span',{class:'tt-p',text:'계획 · 기록'}),h('span',{class:'tt-h'}),h('div',{class:'tt-g'},[10,20,30,40,50,60].map(m=>h('span',{class:'cell-l',text:m})))),
    !S.early&&h0>4?h('button',{type:'button',class:'tt-more',text:'▲ 새벽 시간 보기 (4~5시)',on:{click:()=>{S.early=true;save();render()}}}):null);
  for(let hh=h0;hh<=h1;hh++){
    const at=timed.filter(t=>+t.time.slice(0,2)===hh);
    // 이 시간에 시작하는 직접 쓴 기록 (다이어리처럼)
    const notes=[];for(let k=0;k<6;k++){const sl=hh*6+k,v=log[sl];if(v&&v.startsWith('e:')&&log[sl-1]!==v){const it=logItem(v);if(it){const r=runOf(log,sl);notes.push({sl,it,r})}}}
    tt.append(h('div',{class:'tt-r'+(hh===nowH?' now':'')+(hh===24?' mid':'')},
      h('div',{class:'tt-p','data-drop':'hour:'+hh},
        contAt(spans,hh).map(x=>h('div',{class:'tt-cont'+(x.t.done?' done':''),style:pcol(x),'aria-label':x.t.text+' '+x.t.end+'까지 이어서'},'↳ '+x.t.text)),
        at.map(t=>taskRow(t,null,{noDay:true,brush:true,timer:d===todayS()})),
        notes.map(n=>h('button',{type:'button',class:'note-r '+itemCls(n.it).replace('c','tc'),on:{click:()=>writeSheet(d,n.r[0],n.r[1],n.it.id)}},h('span',{class:'tm',text:slotT(n.r[0])}),'✎ '+n.it.text)),
        !at.length&&!notes.length?h('button',{type:'button',class:'tl-add','aria-label':hh+'시에 추가',text:'+',on:{click:()=>{inp.value=hh+':00 ';inp.focus()}}}):null),
      h('span',{class:'tt-h',text:hourLabel(hh),title:hh>=24?'다음날 '+(hh-24)+'시':null}),
      h('div',{class:'tt-g'},[0,1,2,3,4,5].map(k=>{const slot=hh*6+k;const it=logItem(log[slot]),pl=it?null:spanAt(spans,slot);
        return h('span',{style:pl?pcol(pl):null,class:'cell'+(pl?' pl':'')+(it?' '+itemCls(it):'')+(hh===nowH&&Math.floor(nowM/10)===k?' cur':'')+(st.anc&&st.anc.slot===slot?' anc':''),'data-slot':slot,title:it?slotT(slot)+' '+it.text:slotT(slot)+(pl?' 계획: '+pl.t.text:'')})}))));
  }
  if(!S.late&&h1<26)tt.append(h('button',{type:'button',class:'tt-more',text:'▼ 밤 시간 보기 (밤 11시~새벽 2시)',on:{click:()=>{S.late=true;save();render()}}}));
  if(S.early||S.late)tt.append(h('button',{type:'button',class:'tt-more',text:'기본 시간(6~22시)만 보기',on:{click:()=>{S.early=false;S.late=false;save();render()}}}));
  // 칠하기: 직접 쓰기(기본) / 할 일 / 카테고리
  const bTask=st.brush&&st.brush!=='erase'&&!st.brush.startsWith('cat:')&&!st.brush.startsWith('q:')?ts.find(t=>t.id===st.brush):null;
  // 칠하기 색은 할 일 옆 🖌로만 골라요 (위 카테고리와 겹치는 줄은 없앴어요) · 칠하는 중일 때만 그만두기 버튼
  const brush=bTask||st.brush==='erase'?h('div',{class:'brush'},h('button',{type:'button',class:'chip on',on:{click:()=>{st.brush=null;st.anc=null;render()}}},
    bTask?[h('i',{class:hasTag(bTask)?'c'+colOf(bTask.tag):'cn'}),'▶ '+bTask.text.slice(0,10)+' 칠하는 중 · 그만']:'🧽 지우는 중 · 그만')):null;
  const bName=st.brush==null||st.brush==='erase'?null:st.brush.startsWith('q:')?(quickList()[+st.brush.slice(2)]||{text:''}).text:st.brush.startsWith('cat:')?tagName(+st.brush.slice(4)):(data().tasks.find(t=>t.id===st.brush)||{text:''}).text.slice(0,10);
  const sum=actualBox([d],d===todayS()?'오늘':md(d));
  const labs=labelsOf(d);const aw=awayOf(d);
  // 그날 약속: 시간 정한 일(루틴·습관 제외)이나 '약속·일정' 카테고리 — 머리 오른쪽에 기념일과 같이
  const appts=ts.filter(t=>!t.rep&&!t.fromRep&&!t.hab&&(t.time||/약속|일정/.test(hasTag(t)?tagName(t.tag):''))).sort(byTime).slice(0,2);
  return [h('div',{class:'head dhead'},h('div',{class:'num',text:String(dt.getDate())}),
      h('div',{class:'t'},h('b',{text:'데일리'}),h('span',{text:(dt.getMonth()+1)+'월 '+(wi+1)+'주차 · '+DOW[dowOf(d)]+'요일'+(d===todayS()?' · 오늘':'')})),
      labs.length||appts.length?h('div',{class:'dsum','aria-label':'이날 일정·약속'},labelSpans(d,'lab'),appts.map(t=>h('span',{class:'appt'+(t.done?' done':''),text:(t.time?tmOf(t)+' ':'📌 ')+t.text}))):null,
      h('div',{class:'nav'},h('button',{type:'button','aria-label':'전날',text:'‹',on:{click:()=>stepBy(-1)}}),h('button',{type:'button','aria-label':'다음 날',text:'›',on:{click:()=>stepBy(1)}}),searchBtn(),gearBtn())),
    d===todayS()?lateBox('day'):null,
    d===todayS()?pickBox():null,
    d===todayS()?wrapBox():null,
    d===todayS()?annivSoon(d):null,
    habitBar(d),
    h('div',{class:'add'},inp,h('button',{class:'go',type:'button',text:'추가',on:{click:go}})),peek(inp,{week:wi,day:d}),
    h('div',{class:'linkrow'},h('button',{type:'button',class:'linkbtn',text:'+ 여러 개·루틴으로 적기',on:{click:()=>multiAdd(md(d)+' 할 일 적기',{week:wi,day:d,month:mkOf(d),src:'d'},md(d)+'에')}}),
      h('button',{type:'button',class:'linkbtn rt',text:'📦 묶음 한 번에 넣기'+((data().routines||[]).length?'':' (기상·등원 준비처럼)'),on:{click:()=>routineSheet(d)}})),tagPicker(),
    tipP('dadd','앞에 시간을 쓰면(3시 병원, 3~5시 회의) 타임라인에 들어가요. 시간 없이 쓰면 할 일로 들어가고, 했으면 눌러서 줄을 그어요.'),
    d!==todayS()?h('p',{class:'hint'},h('button',{type:'button',style:'color:var(--cobalt);font-weight:700',text:'오늘로 가기',on:{click:()=>{st.day=todayS();render()}}})):null,
    !ts.length?emptyBox(fromWeek.length?'이날 할 일이 없어요. 위에 바로 적거나, 아래 "이번 주에서 가져오기"에서 골라 주세요.':fromMonth.length?'이날 할 일이 없어요. 위에 바로 적거나, 아래 "'+(dt.getMonth()+1)+'월에서 가져오기"에서 골라 주세요.':'이날 할 일이 없어요. 위클리에서 요일을 누르거나 위에 바로 적어 주세요.'):null,
    untimed.length||timed.length?[h('div',{class:'sec','data-drop':awd?null:'notime',text:'할 일'+(untimed.length?' '+untimed.length:'')}),h('div',{class:'list','data-list':awd?null:'u','data-drop':awd?null:'notime'},untimed.map(t=>taskRow(t,null,{noDay:true,drop:true,brush:true,timer:d===todayS()})))]:null,
    h('div',{class:'sec'},'타임라인 (10분 칸) ',aw?null:h('button',{type:'button',class:'imgbtn',text:'🖼 이미지로 저장·공유',on:{click:()=>dayImage(d)}}),aw?null:h('button',{type:'button',class:'imgbtn',text:'✈️ 여행·휴가',on:{click:()=>awaySheet(d)}})),aw?awayBox(aw,d):[brush,(st.brush==='erase'||bName?h('p',{class:'hint',style:'margin:0 0 8px',text:st.brush==='erase'?'지울 시작 칸과 끝 칸을 차례로 눌러 주세요.':ro('"'+bName+'"')+' 칠하는 중 · 칸을 누르거나 길게 누른 채 밀어요.'}):tipP('tline','시작 칸과 끝 칸을 차례로 누르면 그 사이를 칠하고 할 일을 적어요. 할 일 옆 🖌는 그 일로 칠하고, 칠한 칸을 누르면 고치거나 지워요.')),tt],
    st.anc&&st.anc.day===d?h('div',{class:'ancbar'},h('span',null,h('b',{text:slotT(st.anc.slot)}),'부터 · 끝 칸을 눌러요'),
      h('button',{type:'button',text:'이 칸만',on:{click:()=>{const a=st.anc.slot;st.anc=null;applyRange(d,a,a)}}}),h('button',{type:'button',text:'취소',on:{click:()=>{st.anc=null;render()}}})):null,
    sum,planBox(d),
    h('div',{class:'sec',text:d===todayS()?'오늘의 한 줄':md(d)+'의 한 줄'}),diaryBox(d),
    doneHere.length?[h('div',{class:'sec',text:'이날 끝낸 다른 일 '+doneHere.length}),h('div',{class:'list'},doneHere.map(t=>taskRow(t)))]:null,
    fromWeek.length?[h('div',{class:'sec'},'이번 주에서 가져오기 '+fromWeek.length,fromWeek.length>1?h('button',{class:'chip',type:'button',style:'margin-left:8px',text:'모두 이날로',on:{click:()=>{const L=fromWeek.map(t=>[t,JSON.stringify(t)]);L.forEach(([t])=>setDay(t,d));save();render();toast(L.length+'개를 이날로 옮겼어요',()=>{L.forEach(([t,j])=>Object.assign(t,JSON.parse(j)));save();render()})}}}):null),h('div',{class:'list'},fromWeek.map(pull))]:null,
    fromMonth.length?[h('div',{class:'sec',text:(dt.getMonth()+1)+'월에서 가져오기 '+fromMonth.length}),h('div',{class:'list'},(mAll?fromMonth:fromMonth.slice(0,5)).map(pull)),
      fromMonth.length>5&&!mAll?h('button',{type:'button',class:'linkbtn',text:'더 보기 '+(fromMonth.length-5)+'개',on:{click:()=>{st.mAll=d;render()}}}):null]:null];
}

// ── 여행·휴가: 그 기간엔 10분 시간표를 접고 한 줄로만 보여요 (달력에도 ✈️ 표시)
function awayBox(a,d){
  const n=Math.round((parse(a.to)-parse(a.from))/864e5)+1;
  return h('div',{class:'away-box'},h('b',{text:'✈️ '+a.name+(n>1?' · '+md(a.from)+'~'+md(a.to):'')}),h('span',{text:'이날은 타임라인과 루틴을 쉬어요'}),
    h('div',{class:'two'},h('button',{class:'btn',type:'button',style:'margin:0',text:'기간 고치기',on:{click:()=>awaySheet(d,a)}}),
      h('button',{class:'btn',type:'button',style:'margin:0',text:'타임라인 다시 쓰기',on:{click:()=>{const D=data(),i=D.aways.indexOf(a);if(i<0)return;D.aways.splice(i,1);save();render();toast(a.name+' 표시를 풀었어요',()=>{data().aways.splice(Math.min(i,data().aways.length),0,a);save();render()})}}})));
}
function awaySheet(d,a){
  const D=data();D.aways=D.aways||[];
  let name=a?a.name:'여행';
  const ni=h('input',{maxlength:'8',placeholder:'직접 적기 (예: 출장)'});if(a&&!['여행','휴가','출장','쉬는 날'].includes(a.name))ni.value=a.name;
  const nameRow=h('div',{class:'chips',style:'padding-left:0'});
  const drawN=()=>nameRow.replaceChildren(...['여행','휴가','출장','쉬는 날'].map(x=>h('button',{type:'button',class:'chip'+(name===x&&!ni.value.trim()?' on':''),on:{click:()=>{name=x;ni.value='';drawN()}}},x)));
  ni.addEventListener('input',drawN);drawN();
  const fi=h('input',{type:'date'});fi.value=a?a.from:d;
  const ti=h('input',{type:'date'});ti.value=a?a.to:d;
  const daysRow=h('div',{class:'chips',style:'padding-left:0'},[1,2,3,4,5,7].map(k=>h('button',{type:'button',class:'chip',text:k===1?'하루':k+'일',on:{click:()=>{if(!isDate(fi.value))fi.value=d;const x=parse(fi.value);x.setDate(x.getDate()+k-1);ti.value=ymd(x)}}})));
  const go=()=>{const nm=(ni.value.trim()||name).slice(0,8);let f=fi.value,t=ti.value;
    if(!isDate(f)||!isDate(t)){toast('날짜를 골라 주세요');return}if(t<f)[f,t]=[t,f];
    if((parse(t)-parse(f))/864e5>60){toast('기간은 60일까지 정할 수 있어요');return}
    const u=JSON.stringify(D.aways);
    D.aways=D.aways.filter(x=>x!==a&&(x.to<f||x.from>t)); // 겹치는 기간은 새로 고른 걸로 바꿔요
    D.aways.push({id:a?a.id:uid(),name:nm,from:f,to:t});D.aways.sort((x,y)=>x.from<y.from?-1:1);
    save();close();render();toast((f===t?md(f):md(f)+'~'+md(t))+' '+nm+' · 타임라인을 접어 둘게요',()=>{data().aways=JSON.parse(u);save();render()})};
  const close=sheet(h('h3',{text:a?'✈️ 여행·휴가 고치기':md(d)+' 일정'}),a?null:kindRow(true,()=>{close();annivSheet(d)}),
    h('p',{class:'hint',style:'margin:0 2px 10px',text:'이 기간엔 타임라인과 루틴을 쉬고, 달력에 ✈️로 보여요. 할 일은 그대로 있어요.'}),
    h('div',{class:'sec',text:'이름'}),nameRow,ni,
    h('div',{class:'sec',text:'기간'}),h('div',{class:'two'},fi,ti),daysRow,
    h('button',{class:'btn pri',type:'button',text:'저장',on:{click:go}}));
}
// ── 루틴: '6:10 기상, 7:00 등원 준비'처럼 매일 하는 일 묶음을 그 날에 한 번에 넣기
// 시간이 날마다 조금씩 바뀌면 '시간 빼고 넣기' → 데일리 '시간 안 정함'에서 길게 눌러 계획 칸으로 끌어요
const rtPreview=r=>r.items.map(x=>(x.time?tmOf(x)+' ':'')+x.text).join(' · ');
const okTagI=v=>Number.isInteger(v)&&v>=0&&v<8&&v<data().settings.tags.length;
// 루틴 대표 카테고리 (줄마다 다르게 정한 건 그 줄 것이 먼저)
const rtTag=r=>okTagI(r.tag)?r.tag:null;
const itTag=(x,r)=>okTagI(x.tag)?x.tag:rtTag(r);
function routineSheet(d){
  const D=data();D.routines=D.routines||[];
  const L=D.routines;
  const close=sheet(h('h3',{text:'📦 묶음 → '+md(d)+'에 넣기'}),
    h('p',{class:'hint',style:'margin:0 2px 10px',text:'매일 하는 일을 묶어 두면 누를 때마다 그 날에 한꺼번에 들어가요. 고치기에서 요일을 정해 두면 그날 저절로 들어가요. 이미 있는 일은 두 번 넣지 않아요.'}),
    L.length?L.map(r=>h('div',{class:'rtc'},
      h('div',{class:'rth'},h('b',null,rtTag(r)!=null?h('i',{class:'rtd c'+colOf(rtTag(r))}):null,r.name,r.dows?h('span',{class:'rt-auto',text:rtDowLabel(r)+' 자동'}):null),h('button',{type:'button',class:'chip',text:'고치기',on:{click:()=>{close();routineEdit(d,r)}}})),
      h('p',{class:'rtp',text:rtPreview(r)}),
      h('div',{class:'rtb'},
        h('button',{type:'button',class:'btn pri',text:'시간까지 넣기',on:{click:()=>{close();applyRoutine(r,d,true)}}}),
        r.items.some(x=>x.time)?h('button',{type:'button',class:'btn',text:'시간 빼고 넣기',on:{click:()=>{close();applyRoutine(r,d,false)}}}):null))):
      h('p',{class:'pop-e',style:'margin:6px 2px 12px',text:'아직 만든 묶음이 없어요.'}),
    L.some(r=>r.items.some(x=>x.time))?h('p',{class:'hint',style:'margin:2px 2px 10px',text:'시간 빼고 넣으면 "할 일"에 모여요. 그날 시간에 맞춰 길게 눌러 타임라인 칸으로 끌면 돼요.'}):null,
    L.length<20?h('button',{class:'btn',type:'button',text:'+ 새 묶음 만들기',on:{click:()=>{close();routineEdit(d,null)}}}):null);
}
function routineEdit(d,r){
  const D=data();
  const ni=h('input',{maxlength:'12',placeholder:'예: 아침 준비, 퇴근 후'});ni.value=r?r.name:'';
  const ta=h('textarea',{rows:'6',placeholder:'한 줄에 하나씩, 앞에 시간을 써요\n예: 6:10 기상\n    7시 등원 준비\n    8:30 집안일'});
  // 처음 만들 땐 그 날 시간 정한 일을 미리 채워 줘요 (다시 적지 않게) — 카테고리도 같이 가져와요
  const today=D.tasks.filter(t=>t.day===d&&t.time&&!t.fromRep).sort(byTime);
  ta.value=r?r.items.map(x=>(x.time?tmOf(x)+' ':'')+x.text).join('\n'):today.slice(0,30).map(t=>tmOf(t)+' '+t.text).join('\n');
  // 루틴 전체 카테고리 + 줄마다 다르게 (글자 기준으로 기억해서, 줄을 고쳐도 고른 색이 남아요)
  let rTag=r?rtTag(r):null;
  const dows=new Set(r&&r.dows?r.dows:[]);let noTime=!!(r&&r.noTime);
  const lineTag=new Map();
  if(r)for(const x of r.items)if(okTagI(x.tag)&&x.tag!==rTag)lineTag.set(x.text,x.tag);
  if(!r)for(const t of today)if(okTagI(t.tag))lineTag.set(t.text,t.tag);
  const parse=()=>ta.value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,30).map(l=>{const p=splitTime(l.slice(0,200));return {text:(p.text||l).slice(0,200),time:isTime(p.time)?p.time:null,end:p.end}}).filter(x=>x.text);
  const tagRow=h('div',{class:'chips rt-tags'});
  const drawTags=()=>tagRow.replaceChildren(...[null,...tagIdx()].map(i=>h('button',{type:'button',class:'chip'+(rTag===i?' on':''),'aria-pressed':rTag===i?'true':'false',on:{click:()=>{rTag=i;drawTags();drawLines()}}},i==null?'없음':[h('i',{class:'c'+colOf(i)}),tagName(i)])));
  const lines=h('div',{class:'rt-lines'});
  const drawLines=()=>{const L=parse();
    lines.replaceChildren(...L.map(x=>{
      const cur=lineTag.has(x.text)?lineTag.get(x.text):rTag;
      const sel=h('select',{'aria-label':x.text+' 카테고리'},
        [null,...tagIdx()].map(i=>{const o=h('option',{value:i==null?'':String(i),text:i==null?'없음':tagName(i)});if(cur===i)o.selected=true;return o}));
      sel.addEventListener('change',()=>{const v=sel.value===''?null:+sel.value;if(v===rTag)lineTag.delete(x.text);else lineTag.set(x.text,v);dot.className='rtd'+(v==null?' none':' c'+colOf(v))});
      const dot=h('i',{class:'rtd'+(cur==null?' none':' c'+colOf(cur))});
      return h('label',{class:'rt-line'},dot,x.time?h('b',{class:'rt-tm',text:tmOf(x)}):null,h('span',{class:'rt-tx',text:x.text}),sel)}));
    linesBox.hidden=!L.length};
  // 줄마다 카테고리는 '할 일' 바로 아래에 펼쳐 둬요 (적은 줄과 고른 색을 한눈에 맞춰 보게)
  const linesBox=h('div',{class:'rt-each'},h('div',{class:'sec',text:'줄마다 카테고리'}),lines);
  // 적은 줄 수만큼만 칸을 키워서 아래 '줄마다 카테고리'가 바로 보이게 해요
  const fit=()=>{ta.rows=Math.min(10,Math.max(3,ta.value.split('\n').length+1))};fit();
  let tmr=0;ta.addEventListener('input',()=>{fit();clearTimeout(tmr);tmr=setTimeout(drawLines,250)});
  drawTags();drawLines();
  // 요일 정하기: 고른 요일엔 데일리를 열지 않아도 저절로 들어가요
  const dRow=h('div');
  const drawD=()=>{const all=dows.size===7,wk=[0,1,2,3,4].every(i=>dows.has(i))&&dows.size===5;
    dRow.replaceChildren(
      h('div',{class:'chips dows'},DOW.map((x,i)=>h('button',{type:'button',class:'chip'+(dows.has(i)?' on':''),text:x,'aria-pressed':dows.has(i)?'true':'false',on:{click:()=>{dows.has(i)?dows.delete(i):dows.add(i);drawD()}}}))),
      h('div',{class:'chips rt-quick'},
        h('button',{type:'button',class:'chip'+(wk?' on':''),text:'평일',on:{click:()=>{dows.clear();[0,1,2,3,4].forEach(i=>dows.add(i));drawD()}}}),
        h('button',{type:'button',class:'chip'+(all?' on':''),text:'매일',on:{click:()=>{dows.clear();[0,1,2,3,4,5,6].forEach(i=>dows.add(i));drawD()}}}),
        dows.size?h('button',{type:'button',class:'chip',text:'자동으로 넣지 않기',on:{click:()=>{dows.clear();drawD()}}}):null),
      dows.size?h('label',{class:'rt-nt'},(()=>{const c=h('input',{type:'checkbox'});c.checked=noTime;c.addEventListener('change',()=>{noTime=c.checked});return c})(),h('span',{text:'시간은 빼고 넣기 (날마다 시간이 바뀌면)'})):
        h('p',{class:'hint',style:'margin:4px 2px 0',text:'요일을 고르면 그날 저절로 들어가요. 안 고르면 누를 때만 들어가요.'}))};
  drawD();
  const close=sheet(h('h3',{text:r?'묶음 고치기':'새 묶음 만들기'}),
    !r&&today.length?h('p',{class:'hint',style:'margin:0 2px 8px',text:md(d)+'에 시간 정한 일을 미리 넣어 뒀어요. 필요 없는 줄은 지워 주세요.'}):null,
    h('div',{class:'sec',text:'이름'}),ni,h('div',{class:'sec',text:'할 일 (최대 30줄)'}),ta,linesBox,
    h('div',{class:'sec',text:'기본 카테고리'}),h('p',{class:'hint',style:'margin:0 2px 2px',text:'줄마다 따로 고르지 않은 일은 이 카테고리로 들어가요.'}),tagRow,
    h('div',{class:'sec',text:'저절로 넣을 요일'}),dRow,
    h('button',{class:'btn pri',type:'button',text:'저장',on:{click:()=>{
      const name=ni.value.trim().slice(0,12)||'내 묶음';
      const items=parse().map(x=>{const t=lineTag.has(x.text)?lineTag.get(x.text):rTag;return {text:x.text,time:x.time,end:x.end,tag:t===rTag?null:t}});
      if(!items.length){toast('할 일을 한 줄 이상 적어 주세요');ta.focus();return}
      const dw=dows.size?[...dows].sort():null;
      if(r){r.name=name;r.tag=rTag;r.items=items;r.dows=dw;r.noTime=noTime}else{D.routines=D.routines||[];D.routines.push({id:uid(),name,tag:rTag,dows:dw,noTime,items})}
      save();close();render();routineSheet(d);toast('"'+name+'" 묶음을 저장했어요'+(dw&&dw.includes(dowOf(todayS()))&&(real.rtAuto[todayS()]||[]).length?' · 오늘에도 넣었어요':''))}}}),
    r?h('button',{class:'btn del',type:'button',text:'이 묶음 지우기',on:{click:()=>{const L=D.routines,i=L.indexOf(r);if(i>=0)L.splice(i,1);save();close();routineSheet(d);toast('묶음을 지웠어요',()=>{data().routines.splice(Math.min(i,data().routines.length),0,r);save();render()})}}}):null);
  if(!r&&!today.length)setTimeout(()=>ni.focus(),50);
}
// ── 루틴 자동 넣기: 요일을 정해 둔 루틴은 그 요일에 저절로 들어가요 (하루에 한 번만, 지난 날은 건드리지 않아요)
const rtDowLabel=r=>!r.dows?'':r.dows.length===7?'매일':r.dows.join()==='0,1,2,3,4'?'평일':r.dows.join()==='5,6'?'주말':r.dows.map(i=>DOW[i]).join('·');
function autoRoutines(){
  if(demo)return;const D=real;if(!D||!(D.routines||[]).length)return;
  const t0=todayS();const days=[t0];if(st.tab==='daily'&&st.day&&st.day>t0)days.push(st.day);
  D.rtAuto=D.rtAuto||{};for(const k in D.rtAuto)if(k<t0)delete D.rtAuto[k];
  let ch=false;const msgs=[];
  for(const d of days){const dw=dowOf(d);if(awayOf(d))continue; // 여행·휴가 날엔 루틴을 안 넣어요
    for(const r of D.routines){if(!r.dows||!r.dows.includes(dw))continue;
      const done=D.rtAuto[d]||(D.rtAuto[d]=[]);if(done.includes(r.id))continue;
      done.push(r.id);ch=true;
      const res=putRoutine(r,d,!r.noTime);for(const t of res.made)t.ra=d; // 저절로 넣은 날 표시
      if(res.made.length)msgs.push({r,d,res})}}
  if(ch)save();
  if(msgs.length){const m=msgs[0];
    setTimeout(()=>toast('"'+m.r.name+'" 묶음을 '+(m.d===t0?'오늘':md(m.d))+'에 넣었어요'+(msgs.length>1?' 외 '+(msgs.length-1)+'개':''),()=>{for(const x of msgs)undoRoutine(x.res);save();render()}),0)}
}
function putRoutine(r,d,withTime){
  const D=data(),have=new Map(D.tasks.filter(t=>t.day===d).map(t=>[t.text,t]));
  const made=[],fixed=[];
  for(const x of r.items){const tg=itTag(x,r);
    const old=have.get(x.text);
    // 이미 있는 일은 두 번 넣지 않고, 카테고리가 비어 있으면 루틴 카테고리로 채워요
    if(old){if(old.tag==null&&tg!=null&&!old.fromRep){fixed.push(old);old.tag=tg}continue}
    const t={id:uid(),text:x.text,tag:tg,rep:null,month:mkOf(d),week:weekOfDay(d),day:d,time:withTime?x.time:null,end:withTime?x.end:undefined,done:false,doneAt:null,src:'d',rt:r.id};
    D.tasks.push(t);have.set(x.text,t);made.push(t)}
  return {made,fixed};
}
function undoRoutine(res){const L=data().tasks;for(const t of res.made){const i=L.indexOf(t);if(i>=0)L.splice(i,1)}for(const t of res.fixed)t.tag=null}
function applyRoutine(r,d,withTime){
  const res=putRoutine(r,d,withTime),made=res.made,fixed=res.fixed;
  if(!made.length&&!fixed.length){toast('할 일이 이미 다 들어 있어요');return}
  save();render();
  const msg=made.length?md(d)+'에 '+made.length+'개 넣었어요'+(fixed.length?' · '+fixed.length+'개는 이미 있어서 카테고리만 맞췄어요':'')+(withTime?'':' · 길게 눌러 시간 칸으로 끌어요'):'이미 다 들어 있어서 '+fixed.length+'개 카테고리만 맞췄어요';
  toast(msg,()=>{undoRoutine(res);save();render()});
}

// ── 습관: 헬스·영어공부처럼 매일 체크하는 것 (반복 일정과 따로)
// 습관 아이콘 (종류별)
const ICON_SETS=[
 ['운동','💪🏋️🏃🚶🧘🚴🏊⚽🏀🎾🏸⛳🥊🤸🧗⛹️🏓🛹⛷️🩰'],
 ['공부·일','📚📖✏️📝💻🎓🧠🔤🌏🗣️📊💼🧮🔬🎹🎸🎨📷✍️🗂️'],
 ['건강·몸','💧🥗🍎🥦💊🦷😴🛌🧴🚭🍵🥛⚖️🫁❤️🩺🧼🌞🥤🍳'],
 ['마음·생활','🙏📿🧘‍♀️😊📔🌱🪴🧹🧺🛒💰🐶🐱👶🏠🚗📞💌🎁🕯️'],
 ['취미','🎮🎬🎧🎤🧶🧩♟️🎲🍰☕🍷🌸🌙⭐🔥🎯🏆✈️🗓️✅']
];
const iconsOf=t=>{try{return [...new Intl.Segmenter('ko',{granularity:'grapheme'}).segment(t)].map(x=>x.segment)}catch(e){return (t.match(/(\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*|\p{Emoji_Presentation})/gu)||[])}};
const hbMark=hb=>hb.icon||'♥';
// 데일리 맨 위 '오늘 습관' 버튼 줄: 누르면 바로 했어요 표시
// 한 번 읽으면 되는 설명은 ×로 닫고, 설정에서 다시 보기
function tipP(k,text,extra){const S=data().settings;if((S.tips||[]).includes(k))return null;
  return h('p',{class:'hint tip'},text,extra||null,h('button',{type:'button',class:'tip-x','aria-label':'이 설명 닫기',text:'×',on:{click:()=>{S.tips=[...(S.tips||[]),k];save();render();toast('설명을 닫았어요 · 설정에서 다시 볼 수 있어요',()=>{S.tips=(S.tips||[]).filter(x=>x!==k);save();render()},'되돌리기')}}}))}
function habitBar(d){
  if(d>todayS())return null;
  const H=activeHabits().filter(hb=>habitOn(hb,d)&&(!hb.since||hb.since<=d));
  if(!H.length)return null;
  return h('div',{class:'hbar'},h('span',{class:'lb hck',role:'img','aria-label':d===todayS()?'오늘 습관':'이날 습관',title:'습관 체크 · 습관 탭과 같이 체크돼요',text:'✓'}),
    H.map(hb=>{const on=habitDone(hb,d);return h('button',{type:'button',class:'chip'+(on?' on':''),'aria-pressed':String(on),'aria-label':hb.name+(on?' 했어요':' 안 했어요'),on:{click:()=>toggleHabit(hb,d)}},(on?'✓ ':'')+hb.name)}));
}
function habitDone(hb,d){return ((data().hchk||{})[d]||[]).includes(hb.id)}
// 습관 요일: 없으면 매일. 정한 요일만 칸·달성률에 셈
const isPaused=(hb,d)=>Array.isArray(hb.pauses)&&hb.pauses.some(p=>d>=p.a&&d<=p.b);
const habitOn=(hb,d)=>!isPaused(hb,d)&&(!!hb.goal||!Array.isArray(hb.dows)||!hb.dows.length||hb.dows.includes(dowOf(d)));
const activeHabits=()=>data().habits.filter(x=>!x.arch);
const hNote=(hb,d)=>((data().hnote||{})[d]||{})[hb.id]||'';
const habitDays=hb=>hb.goal?'주 '+hb.goal+'번':!Array.isArray(hb.dows)||!hb.dows.length||hb.dows.length===7?'매일':hb.dows.length===5&&[...hb.dows].sort().join()==='0,1,2,3,4'?'평일':[...hb.dows].sort().map(i=>DOW[i]).join('·');
function toggleHabit(hb,d){
  if(d>todayS()){toast('아직 오지 않은 날이에요. 습관은 오늘까지 체크할 수 있어요');return}
  const D=data();D.hchk=D.hchk||{};const a=D.hchk[d]||[];
  const on=!a.includes(hb.id);D.hchk[d]=on?[...a,hb.id]:a.filter(x=>x!==hb.id);
  if(!D.hchk[d].length)delete D.hchk[d];
  // 오늘 습관을 누르면 지금 시간으로 데일리에 저절로 들어가요 (끄면 같이 빠져요)
  const mine=D.tasks.find(t=>t.hab===hb.id&&t.day===d);let added=null;
  if(on&&d===todayS()&&!mine&&D.settings.habDaily){const x=new Date();
    added={id:uid(),text:hb.name,tag:okTag(hb.tag)?hb.tag:null,rep:null,month:mkOf(d),week:weekOfDay(d),day:d,time:pad(x.getHours())+':'+pad(x.getMinutes()),done:true,doneAt:d,src:'d',hab:hb.id};
    D.tasks.push(added)}
  else if(!on&&mine)D.tasks.splice(D.tasks.indexOf(mine),1);
  save();render();
  if(added)toast(added.time+' '+hb.name.slice(0,10)+' · 데일리에 넣었어요',()=>{const T=data().tasks,i=T.findIndex(t=>t.id===added.id);if(i>=0)T.splice(i,1);save();render();toast('데일리에서 뺐어요 · 습관 체크는 그대로예요')},'빼기');
}
function habitStreak(hb,t0){ // 오늘까지 이어서 한 날 (쉬는 요일은 건너뜀). 주 N번이면 이어서 채운 주
  if(hb.goal){let n=0;const x=parse(t0);x.setDate(x.getDate()-dowOf(t0));
    for(let i=0;i<1040;i++,x.setDate(x.getDate()-7)){
      const ds=[];for(let k=0;k<7;k++){const y=new Date(x);y.setDate(x.getDate()+k);const d=ymd(y);if(d<=t0&&!isPaused(hb,d))ds.push(d)}
      const c=ds.filter(d=>habitDone(hb,d)).length,full=i===0?hb.goal:Math.round(hb.goal*ds.length/7);
      if(i===0){if(c>=hb.goal)n++;continue} // 이번 주는 진행 중
      if(!full)continue;if(c>=full)n++;else break}
    return n}
  let n=0;const x=parse(t0);
  for(let i=0;i<7300;i++,x.setDate(x.getDate()-1)){const d=ymd(x);if(!habitOn(hb,d))continue;if(habitDone(hb,d))n++;else if(d!==t0)break}
  return n;
}
// 주 N번 목표가 있으면 주마다 N번 채웠는지로 셈 (월~일)
function weeksIn(days){const m={};for(const d of days){const x=parse(d);x.setDate(x.getDate()-dowOf(d));(m[ymd(x)]=m[ymd(x)]||[]).push(d)}return m}
function weekCount(hb,d){const x=parse(d);x.setDate(x.getDate()-dowOf(d));let n=0;for(let i=0;i<7;i++){if(habitDone(hb,ymd(x)))n++;x.setDate(x.getDate()+1)}return n}
function habitRate(hb,days){
  if(hb.since)days=days.filter(d=>d>=hb.since); // 만든 날부터 셈
  if(hb.goal){const W=weeksIn(days.filter(d=>!isPaused(hb,d)));let got=0,of=0,n=0;
    const t0=todayS();
    for(const k in W){const ds=W[k],c=ds.filter(d=>habitDone(hb,d)).length;n+=c;
      // 달의 처음·끝에 걸친 짧은 주는 날 수만큼만, 지금 주는 아직 진행 중이라 깎지 않음
      let t=ds.length>=7?hb.goal:Math.round(hb.goal*ds.length/7);
      if(ds.includes(t0))t=Math.min(hb.goal,Math.max(c,t));
      if(ds.length<7&&weekCount(hb,ds[0])>=hb.goal)t=Math.min(t,c); // 두 달에 걸친 주를 다 채웠으면 깎지 않음
      if(!t)continue;got+=Math.min(c,t);of+=t}
    return {n,of,pc:of?Math.round(got/of*100):0,goal:true}}
  const on=days.filter(d=>habitOn(hb,d));const n=on.filter(d=>habitDone(hb,d)).length;return {n,of:on.length,pc:on.length?Math.round(n/on.length*100):0}}
function prevMonthDays(){const y=st.m===0?st.y-1:st.y,m=st.m===0?11:st.m-1;const n=new Date(y,m+1,0).getDate();const a=[];for(let i=1;i<=n;i++)a.push(y+'-'+pad(m+1)+'-'+pad(i));return a}
function diffTxt(now,prev){if(prev==null)return '';const d=now-prev;return d===0?' · 지난달과 같아요':' · 지난달보다 '+(d>0?'+':'')+d+'%'}
function vHabit(){
  const D=data(),H=activeHabits(),ARCH=D.habits.filter(x=>x.arch),t0=todayS();
  const last=new Date(st.y,st.m+1,0).getDate();
  const all=false; // 한 달 전체를 옆으로 밀어서 봐요 (1~10일 버튼 없앰)
  const monthDays=[];for(let i=1;i<=last;i++)monthDays.push(mKey()+'-'+pad(i));
  const days=monthDays;
  const upto=monthDays.filter(x=>x<=t0);
  const cell=(hb,d,cls)=>{const on=habitDone(hb,d),pz=isPaused(hb,d),sch=habitOn(hb,d),memo=hNote(hb,d);
    const b=h('button',{type:'button',class:'ht-c'+(on?' on c'+cls:'')+(d>t0?' fut':'')+(sch?'':' off')+(pz?' pz':'')+(d===t0?' now':'')+(memo?' memo':''),'data-hb':hb.id,'data-d':d,
      'aria-label':md(d)+' '+hb.name+(on?' 했어요':pz?' 쉬는 기간':sch?' 안 했어요':' 쉬는 날')+(memo?' · 메모 '+memo:'')+' · 길게 누르면 메모',title:memo||null,'aria-pressed':on?'true':'false',
      text:on?(all?'':(hb.icon||'✓')):pz&&!all?'⏸':(sch||all?'':'·'),on:{click:()=>{if(Date.now()<HL.until)return;toggleHabit(hb,d)},contextmenu:e=>{e.preventDefault();if(Date.now()<HL.until)return;memoSheet(hb,d)}}});
    return b};
  const tbl=h('div',{class:'ht hscroll',style:'--n:'+days.length,'aria-label':'날짜 줄 · 옆으로 밀어서 넘겨요'},
    h('div',{class:'ht-r ht-head'},h('span',{class:'ht-n'}),days.map(d=>{const n=+d.slice(8);return h('span',{class:'ht-d'+(d===t0?' tdy':'')+(dowOf(d)===6||holOf(d)?' red':dowOf(d)===5?' blue':'')},all?(n===1||n%5===0?h('b',{text:String(n)}):h('b',{text:'\u00a0'})):[h('b',{text:String(n)}),DOW[dowOf(d)]])}),h('span',{class:'ht-s',text:'이번 달'})),
    H.map(hb=>{const hi=D.habits.indexOf(hb);const cls=okTag(hb.tag)?colOf(hb.tag):'n';const r=habitRate(hb,upto);
      return h('div',{class:'ht-r','data-hab':hi},
        h('span',{class:'ht-n'},h('span',{class:'grip hg','aria-hidden':'true',text:'≡'}),h('button',{type:'button',class:'ht-nb tc'+cls,title:hb.name+' · '+habitDays(hb),on:{click:()=>habitSheet(hb)}},hb.icon?h('span',{class:'hic',text:hb.icon}):null,hb.name,hb.time?h('small',{class:'htm',text:'⏰'}):null)),
        days.map(d=>cell(hb,d,cls)),
        h('span',{class:'ht-s',text:hb.goal?'주 '+weekCount(hb,t0)+'/'+hb.goal:r.n+'/'+r.of}))}));
  const reps=D.reps;
  const recentMemos=[];for(const d of [...monthDays].reverse()){const o=(D.hnote||{})[d]||{};for(const hb of H)if(o[hb.id])recentMemos.push({d,hb,t:o[hb.id]});if(recentMemos.length>=6)break}
  // 날짜 줄 위치: 체크할 때마다 처음으로 돌아가지 않게 기억, 달이 바뀌면 오늘(지난 며칠이 보이게)로
  const hk=mKey();
  setTimeout(()=>{if(!tbl.isConnected)return;const cw=(tbl.scrollWidth||0)/(days.length+1);
    tbl.scrollLeft=st.hsx&&st.hsx.k===hk?st.hsx.x:(t0.slice(0,7)===hk?Math.max(0,(+t0.slice(8))*cw-tbl.clientWidth+cw*1.5):0);st.hsx={k:hk,x:tbl.scrollLeft};
    tbl.addEventListener('scroll',()=>{st.hsx={k:hk,x:tbl.scrollLeft}},{passive:true})},0);
  return [head('습관',H.length?'습관 '+H.length+'개':'매일 체크'),
    H.length?tbl:h('div',{class:'empty'},emptyPic('water'),h('div',{text:'아직 습관이 없어요. 아래 + 버튼을 눌러 "헬스장"처럼 적어 주세요.'}),!demo&&!real.habits.length?h('button',{type:'button',text:'예시로 둘러보기',on:{click:startDemo}}):null),
    H.length?tipP('htab','날짜 줄은 옆으로 밀어서 넘겨요. 칸을 누르면 체크, 길게 누르면 메모(벤치 60kg 등). 습관 이름을 누르면 아이콘·요일·목표·알림·쉬는 기간을 정해요. ≡를 끌면 순서가 바뀌어요.'):null,
    h('button',{type:'button',class:'fab','aria-label':'습관 추가',text:'+',on:{click:habitAddSheet}}),
    recentMemos.length?h('div',{class:'mlist'},h('b',{text:'최근 메모'}),recentMemos.slice(0,6).map(m=>h('button',{type:'button',class:'mrow',on:{click:()=>memoSheet(m.hb,m.d)}},h('span',{class:'md',text:md(m.d)}),h('span',{class:'tc'+(okTag(m.hb.tag)?colOf(m.hb.tag):'n'),text:(m.hb.icon||'♥')+' '+m.hb.name.slice(0,8)}),h('span',{class:'mt',text:m.t})))):null,
    H.length&&upto.length?h('div',{class:'rbox'},h('b',{text:(st.m+1)+'월 달성률'}),H.map(hb=>{const r=habitRate(hb,upto),cls=okTag(hb.tag)?colOf(hb.tag):'n',streak=habitStreak(hb,t0);
      const pm=prevMonthDays(),pr=pm.some(d=>habitDone(hb,d))?habitRate(hb,pm).pc:null;
      return h('div',{class:'rrow2'},h('div',{class:'rrow'},h('span',{class:'rn tc'+cls,text:(hb.icon?hb.icon+' ':'')+hb.name.slice(0,10)}),h('span',{class:'rbar'},h('i',{class:'c'+cls,style:'width:'+r.pc+'%'})),h('span',{class:'rp',text:r.pc+'%'+(streak>=2?' 🔥'+streak+(hb.goal?'주':''):'')})),
        h('small',{class:'rsub',text:(hb.goal?'주 '+hb.goal+'번 목표 · ':habitDays(hb)+' · ')+(hb.time?'⏰'+hb.time+' · ':'')+r.n+'번 했어요'+diffTxt(r.pc,pr)}))})):null,
    moodBox(),
    H.length?statBtn('month','btn'):null,
    H.length?h('button',{type:'button',class:'btn',style:'margin:8px 0',text:'🖼 이번 달 돌아보기 이미지',on:{click:()=>monthImage()}}):null,
    ARCH.length?[h('div',{class:'sec',text:'보관한 습관 '+ARCH.length+' · 기록은 그대로 남아요'}),h('div',{class:'list'},ARCH.map(hb=>{const n=Object.values(D.hchk||{}).filter(a=>a.includes(hb.id)).length;
      return h('div',{class:'row'},h('div',{class:'top'},h('span',{class:'txt',text:(hb.icon?hb.icon+' ':'')+hb.name+' · '+n+'번 했어요'}),
        h('button',{type:'button',class:'chip on',text:'되살리기',on:{click:()=>{hb.arch=false;save();render();toast(hb.name+' 습관을 되살렸어요')}}}),
        h('button',{type:'button',class:'chip',text:'지우기',on:{click:()=>delHabit(hb)}})))}))]:null,
    reps.length?[h('div',{class:'sec',text:'루틴 중 습관으로 옮기기'}),h('p',{class:'hint',text:'예전에 루틴으로 넣은 것 중 습관(헬스·공부 등)만 옮기면 달력에서 빠지고 여기서 체크해요. 학원·청소 같은 일정은 그대로 두면 돼요.'}),
      h('div',{class:'list'},reps.map(r=>h('div',{class:'row'},h('div',{class:'top'},h('span',{class:'txt',text:r.text+' · '+repLabel(r)}),h('button',{type:'button',class:'chip on',text:'습관으로',on:{click:()=>repToHabit(r)}})))))]:null];
}
// 습관 추가: 아래 + 버튼 → 이름·카테고리 (매일 보일 필요 없어서 위에서 뺐어요)
function habitAddSheet(){
  const D=data();let tag=st.addTag==null?null:st.addTag;
  const inp=h('input',{id:'hAdd',placeholder:'예: 헬스장, 영어 공부, 물 2L',maxlength:'20',enterkeyhint:'done',on:{keydown:e=>{if(e.key==='Enter'&&!e.isComposing)go()}}});
  const tags=h('div',{class:'tags'});
  const drawTags=()=>tags.replaceChildren(h('span',{class:'lb',text:'카테고리'}),...[null,...tagIdx()].map(i=>h('button',{type:'button',class:'chip'+(tag===i?' on':''),'aria-pressed':tag===i?'true':'false',on:{click:()=>{tag=i;drawTags()}}},i==null?'없음':[h('i',{class:'c'+colOf(i)}),tagName(i)])));
  drawTags();
  function go(){const v=inp.value.trim().slice(0,20);if(!v){toast('습관 이름을 적어 주세요');inp.focus();return}
    if(D.habits.some(x=>!x.arch&&x.name.trim().toLowerCase()===v.toLowerCase())){toast('"'+v+'" 습관이 이미 있어요');return}
    const hb={id:uid(),name:v,tag,dows:null,since:todayS()};D.habits.push(hb);st.addTag=tag;save();close();render();toast(v+' 습관을 넣었어요 · 이름을 누르면 요일·목표를 정할 수 있어요')}
  const close=sheet(h('h3',{text:'습관 추가'}),inp,tags,h('button',{class:'btn pri',type:'button',text:'추가',on:{click:go}}));
  setTimeout(()=>inp.focus(),60);
}
// 할 일을 지워도 칠해 둔 시간은 같은 이름의 직접 쓴 기록으로 남겨요 (남긴 칸이 있으면 true)
function keepLogs(L){const D=data(),gone=new Map(L.map(t=>[t.id,t])),ent=new Map();
  for(const d in D.logs)for(const k in D.logs[d]){const t=gone.get(D.logs[d][k]);if(!t)continue;
    if(!ent.has(t.id)){const id=uid();D.ents[id]={text:t.text.slice(0,30),tag:t.tag??null};ent.set(t.id,'e:'+id)}
    D.logs[d][k]=ent.get(t.id)}
  return ent.size>0}
const KEPT='지웠어요 · 기록한 시간은 타임라인에 남아요';
function repToHabit(r){
  const u=snapAll(),D=data();const hb={id:uid(),since:todayS(),name:r.text.slice(0,20),tag:r.tag,dows:r.type==='week'&&Array.isArray(r.dows)&&r.dows.length?[...r.dows]:null};D.habits.push(hb);D.hchk=D.hchk||{};
  for(const t of D.tasks)if((t.rep===r.id||t.fromRep===r.id)&&t.done){const d=t.doneAt||t.day;if(isDate(d)){D.hchk[d]=[...new Set([...(D.hchk[d]||[]),hb.id])]}}
  // 타임라인에 칠한 시간은 직접 쓴 기록으로 바꿔 남겨요
  keepLogs(D.tasks.filter(t=>t.rep===r.id||t.fromRep===r.id));
  D.tasks=D.tasks.filter(t=>t.rep!==r.id&&t.fromRep!==r.id);
  D.reps=D.reps.filter(x=>x!==r);save();render();toast(eul(hb.name)+' 습관으로 옮겼어요',u);
}
function delHabit(hb,after){
  const D=data();
  const close=sheet(h('h3',{text:hb.name+' 지우기'}),h('p',{text:hb.arch?'체크와 메모 기록이 모두 지워져요.':'체크와 메모 기록이 모두 지워져요. 기록을 남기려면 "보관함으로"를 눌러 주세요.'}),
    hb.arch?null:h('button',{class:'btn',type:'button',text:'📦 보관함으로 (기록은 남아요)',on:{click:()=>{hb.arch=true;save();close();render();toast(hb.name+' 습관을 보관했어요')}}}),
    h('button',{class:'btn del',type:'button',text:'완전히 지우기',on:{click:()=>{const u=snapAll();D.habits=D.habits.filter(x=>x!==hb);
      for(const d in D.hchk){D.hchk[d]=D.hchk[d].filter(x=>x!==hb.id);if(!D.hchk[d].length)delete D.hchk[d]}
      for(const d in D.hnote){delete D.hnote[d][hb.id];if(!Object.keys(D.hnote[d]).length)delete D.hnote[d]}
      save();close();render();toast('지웠어요',u)}}}),
    h('button',{class:'btn pri',type:'button',text:'돌아가기',on:{click:()=>{close();if(after)after()}}}));
}
// 습관 칸 메모 (길게 누르기): 적으면 그 날 한 것으로 체크
function memoSheet(hb,d){
  const D=data();const ti=h('input',{id:'hMemo',maxlength:'40',placeholder:'예: 벤치 60kg, 단어 30개, 5km'});ti.value=hNote(hb,d);
  const go=()=>{const v=ti.value.trim().slice(0,40);D.hnote=D.hnote||{};
    if(v){(D.hnote[d]=D.hnote[d]||{})[hb.id]=v;if(!habitDone(hb,d)){D.hchk[d]=[...(D.hchk[d]||[]),hb.id]}}
    else if(D.hnote[d]){delete D.hnote[d][hb.id];if(!Object.keys(D.hnote[d]).length)delete D.hnote[d]}
    save();close();render();toast(v?md(d)+' '+hb.name+' 메모를 남겼어요':'메모를 지웠어요')};
  ti.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)go()});
  const close=sheet(h('h3',{text:md(d)+' '+(hb.icon?hb.icon+' ':'')+hb.name}),h('p',{text:habitDone(hb,d)?'했어요 ✓':'메모를 적으면 했다고 체크돼요'}),ti,
    h('button',{class:'btn pri',type:'button',text:'저장',on:{click:go}}),
    hNote(hb,d)?h('button',{class:'btn del',type:'button',text:'메모 지우기',on:{click:()=>{ti.value='';go()}}}):null);
  setTimeout(()=>ti.focus(),60);
}
// 습관 칸 길게 누르기 → 메모 (손가락)
const HL={timer:null,el:null,x:0,y:0,until:0};
document.addEventListener('touchstart',e=>{const el=e.target.closest('.ht-c[data-hb]');if(!el)return;const p=e.touches[0];
  Object.assign(HL,{el,x:p.clientX,y:p.clientY});clearTimeout(HL.timer);
  HL.timer=setTimeout(()=>{const hb=data().habits.find(x=>x.id===el.dataset.hb);HL.el=null;if(!hb)return;HL.fired=true;HL.until=Date.now()+5000;try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}memoSheet(hb,el.dataset.d)},500)},{passive:true});
document.addEventListener('touchmove',e=>{if(!HL.el)return;const p=e.touches[0];if(Math.abs(p.clientX-HL.x)>8||Math.abs(p.clientY-HL.y)>8){clearTimeout(HL.timer);HL.el=null}},{passive:true});
document.addEventListener('touchend',()=>{clearTimeout(HL.timer);HL.el=null;if(HL.fired){HL.fired=false;HL.until=Date.now()+350}});
function habitSheet(hb){
  const ni=h('input',{id:'hName',maxlength:'20'});ni.value=hb.name;let tag=hb.tag;
  let dows=new Set(Array.isArray(hb.dows)&&hb.dows.length?hb.dows:[0,1,2,3,4,5,6]);
  let icon=hb.icon||null,goal=hb.goal||null,iset=0;
  const iRow=h('div');
  const drawI=()=>iRow.replaceChildren(
    h('div',{class:'chips',style:'padding-left:0'},ICON_SETS.map(([n],i)=>h('button',{type:'button',class:'chip'+(i===iset?' on':''),text:n,on:{click:()=>{iset=i;drawI()}}}))),
    h('div',{class:'icgrid'},h('button',{type:'button',class:'ic'+(icon==null?' on':''),text:'없음',on:{click:()=>{icon=null;drawI()}}}),
      iconsOf(ICON_SETS[iset][1]).map(x=>h('button',{type:'button',class:'ic'+(icon===x?' on':''),text:x,'aria-label':'아이콘 '+x,on:{click:()=>{icon=x;drawI()}}}))));
  drawI();
  const gRow=h('div');
  const drawG=()=>gRow.replaceChildren(h('div',{class:'chips',style:'padding-left:0'},
    h('button',{type:'button',class:'chip'+(!goal?' on':''),text:'정한 요일마다',on:{click:()=>{goal=null;drawG()}}}),
    [1,2,3,4,5,6].map(n=>h('button',{type:'button',class:'chip'+(goal===n?' on':''),text:'주 '+n+'번',on:{click:()=>{goal=n;drawG()}}}))),
    h('p',{text:goal?'요일 상관없이 한 주(월~일)에 '+goal+'번 하면 성공이에요.':'아래 요일마다 하면 성공이에요.'}));
  drawG();
  const dRow=h('div');
  const drawD=()=>dRow.replaceChildren(h('div',{class:'chips dows'},DOW.map((x,i)=>h('button',{type:'button',class:'chip'+(dows.has(i)?' on':''),text:x,'aria-pressed':dows.has(i)?'true':'false',on:{click:()=>{dows.has(i)?dows.delete(i):dows.add(i);drawD()}}}))),
    h('div',{class:'chips',style:'padding-left:0'},[['매일',[0,1,2,3,4,5,6]],['평일',[0,1,2,3,4]],['주말',[5,6]],['월·수·금',[0,2,4]],['화·목',[1,3]]].map(([l,v])=>h('button',{type:'button',class:'chip',text:l,on:{click:()=>{dows=new Set(v);drawD()}}}))));
  drawD();
  const tagRow=h('div',{class:'chips',style:'padding-left:0'});
  const drawT=()=>tagRow.replaceChildren(...[null,...tagIdx()].map(i=>h('button',{type:'button',class:'chip'+(tag===i?' on':''),on:{click:()=>{tag=i;drawT()}}},i==null?'없음':[h('i',{class:'c'+colOf(i)}),tagName(i)])));
  drawT();
  const D=data();
  const tm=h('input',{type:'time',id:'hTime'});tm.value=hb.time||'';
  let pauses=(hb.pauses||[]).map(p=>({a:p.a,b:p.b}));
  const pa=h('input',{type:'date',id:'pA'}),pb=h('input',{type:'date',id:'pB'});
  {const t=todayS(),x=parse(t);x.setDate(x.getDate()+6);pa.value=t;pb.value=ymd(x)}
  const pRow=h('div');
  const drawP=()=>pRow.replaceChildren(...[
    pauses.length?pauses.map((p,i)=>h('div',{class:'set'},h('span',{text:'⏸ '+md(p.a)+' ~ '+md(p.b)}),h('button',{type:'button',class:'chip',text:'빼기',on:{click:()=>{pauses.splice(i,1);drawP()}}}))):h('p',{text:'여행이나 아플 때 기간을 정하면 그동안은 안 세고, 연속 기록도 안 끊겨요.'}),
    h('div',{class:'two'},h('label',null,h('span',{text:'시작'}),pa),h('label',null,h('span',{text:'끝'}),pb)),
    h('button',{type:'button',class:'btn',style:'margin-top:4px',text:'+ 쉬는 기간 넣기',on:{click:()=>{const a=pa.value,b=pb.value;if(!isDate(a)||!isDate(b)){toast('날짜를 골라 주세요');return}
      pauses.push(a<=b?{a,b}:{a:b,b:a});pauses.sort((x,y)=>x.a<y.a?-1:1);drawP()}}})].flat(Infinity).filter(x=>x!=null));
  drawP();
  const close=sheet(h('h3',{text:'습관 고치기'}),ni,h('div',{class:'sec',text:'아이콘'}),iRow,h('div',{class:'sec',text:'목표'}),gRow,h('div',{class:'sec',text:'하는 요일 (요일을 정할 때)'}),dRow,h('div',{class:'sec',text:'색 (카테고리)'}),tagRow,
    h('div',{class:'sec',text:'알림 시간'}),h('div',{class:'set'},h('span',null,'이 시간에 "'+hb.name.slice(0,10)+' 할 시간이에요"',h('small',{text:B?'이미 한 날과 쉬는 날은 울리지 않아요. 비워 두면 알림이 없어요':'알림은 안드로이드 앱에서 울려요'})),tm),
    h('div',{class:'sec',text:'쉬는 기간'}),pRow,
    h('button',{class:'btn pri',type:'button','data-save':'1',text:'저장',on:{click:()=>{const v=ni.value.trim().slice(0,20);if(!v){toast('이름을 적어 주세요');return}if(!dows.size){toast('요일을 하나 이상 골라 주세요');return}
      hb.name=v;hb.tag=tag;hb.icon=icon;hb.goal=goal;hb.dows=dows.size===7?null:[...dows].sort();
      hb.time=isTime(tm.value)?tm.value:null;hb.pauses=pauses.length?pauses:null;if(hb.time&&B&&!demo)B.requestNoti();
      save();close();render();toast((icon?icon+' ':'')+v+' · '+habitDays(hb))}}}),
    h('button',{class:'btn',type:'button',text:'📦 보관함으로 (그만둬도 기록은 남아요)',on:{click:()=>{hb.arch=true;save();close();render();toast(hb.name+' 습관을 보관했어요')}}}),
    h('button',{class:'btn del',type:'button',text:'완전히 지우기',on:{click:()=>{close();delHabit(hb,()=>habitSheet(hb))}}}));
}

function searchBtn(){const b=h('button',{type:'button','aria-label':'찾기',on:{click:searchSheet}});b.append(svg('M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13 M15.5 15.5L20 20'));return b}
// 🔍 전체 찾기: 할 일·반복·기념일·습관·일기·시간표
function searchSheet(){
  const D=data();const inp=h('input',{id:'qAll',type:'search',maxlength:'30',placeholder:'예: 병원, 엄마 생일 (여러 단어도 돼요)',autocomplete:'off'});
  const out=h('div',{class:'list'});let tm=null,close=null;
  const goDay=d=>{const x=parse(d);st.y=x.getFullYear();st.m=x.getMonth();st.day=d;st.week=null;st.tab='daily';close();window.scrollTo(0,0);render()};
  const goMonth=mk=>{const [y,m]=mk.split('-').map(Number);st.y=y;st.m=m-1;st.week=null;st.tab='monthly';close();window.scrollTo(0,0);render()};
  const item=(title,sub,fn)=>h('button',{type:'button',class:'srow',on:{click:fn}},h('b',{text:title}),h('span',{text:sub}));
  let lim=60;
  const run=keep=>{if(!keep)lim=60;const q=inp.value.trim().toLowerCase();if(!q){out.replaceChildren(h('p',{class:'hint',style:'margin:8px 2px',text:'할 일·루틴·일정·여행·습관·일기·타임라인에서 찾아요.'}));return}
    const W=q.split(/\s+/).filter(Boolean);const has=x=>{const v=String(x||'').toLowerCase();return W.every(w=>v.includes(w))}; /* 띄어 쓴 단어는 따로따로 찾기 (모두 들어간 것) */
    const R=[]; // 찾은 것은 모두 세고, 화면에는 60개씩만 그려요 (더 보기)
    // 루틴은 아래 한 줄로만, 할 일은 오늘과 가까운 것부터
    const live=new Set(D.reps.map(r=>r.id)),T0=parse(todayS()).getTime(),far=t=>Math.abs(parse(t.day||t.month+'-15').getTime()-T0);
    D.tasks.filter(t=>!(t.rep&&!t.done&&!t.memo&&!t.subs&&live.has(t.rep))&&has((t.time||'')+' '+t.text+' '+(t.memo||'')+(t.subs?' '+t.subs.map(x=>x.text).join(' '):''))).sort((a,b)=>far(a)-far(b)).forEach(t=>R.push(()=>item((t.done?'✓ ':'')+(t.time?tmOf(t)+' ':'')+t.text,t.day?md(t.day)+' 할 일':(+t.month.slice(5))+'월'+(t.week!=null?' '+(t.week+1)+'주차':'')+' 할 일',()=>t.day?goDay(t.day):goMonth(t.month))));
    D.reps.filter(r=>has(r.text)).forEach(r=>R.push(()=>item('↻ '+r.text,'루틴 · '+repLabel(r),()=>{close();settingsSheet()})));
    D.annivs.filter(a=>has(a.name)).forEach(a=>R.push(()=>item('📌 '+a.name,'일정 · '+annivWhen(a),()=>{close();annivSheet(a.date,null,a)})));
    (D.aways||[]).filter(a=>has(a.name)).forEach(a=>R.push(()=>item('✈️ '+a.name,md(a.from)+(a.to!==a.from?'~'+md(a.to):''),()=>goDay(a.from))));
    (D.routines||[]).filter(r=>has(r.name+' '+r.items.map(x=>x.text).join(' '))).forEach(r=>R.push(()=>item('📦 '+r.name,'묶음 · '+rtPreview(r).slice(0,40),()=>{close();routineEdit(todayS(),r)})));
    for(const d of Object.keys(D.hnote||{}).sort().reverse())for(const id in D.hnote[d])if(has(D.hnote[d][id])){const x=(D.habits||[]).find(y=>y.id===id);if(x)R.push(()=>item('💬 '+D.hnote[d][id],x.name+' 메모 · '+md(d),()=>goDay(d)))}
    (D.habits||[]).filter(x=>!x.arch&&has(x.name)).forEach(x=>R.push(()=>item((x.icon?x.icon+' ':'♡ ')+x.name,'습관',()=>{st.tab='habit';close();window.scrollTo(0,0);render()})));
    Object.keys(D.diary||{}).filter(d=>has(D.diary[d])).sort().reverse().forEach(d=>R.push(()=>item('📝 '+String(D.diary[d]).slice(0,40),md(d)+' 일기',()=>goDay(d))));
    const seen=new Set();Object.keys(D.logs||{}).sort().reverse().forEach(d=>{const L=D.logs[d];for(const k in L){const it=logItem(L[k]);const tx=it&&it.text;if(tx&&has(tx)&&!seen.has(d+tx)){seen.add(d+tx);R.push(()=>item('⏱ '+tx,md(d)+' 타임라인',()=>goDay(d)))}}});
    if(!R.length){out.replaceChildren(h('p',{class:'hint',style:'margin:8px 2px',text:'"'+inp.value.trim()+'"'+(jong(inp.value)?'이':'가')+' 들어간 기록이 없어요.'}));return}
    const more=R.length-lim;
    out.replaceChildren(...[h('div',{class:'sec',text:'찾은 것 '+R.length+'개'}),...R.slice(0,lim).map(f=>f()),
      more>0?h('button',{type:'button',class:'btn',text:'더 보기 ('+more+'개 더 있어요)',on:{click:()=>{lim+=60;run(true)}}}):null].filter(Boolean))};
  inp.addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(()=>run(),150)});
  close=sheet(h('h3',{text:'찾기'}),inp,out);run();setTimeout(()=>inp.focus(),60);
}
function gearBtn(){const b=h('button',{type:'button','aria-label':'설정',on:{click:settingsSheet}});b.append(svg(GEAR));return b}
const MON=['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
function head(title,sub){
  return h('div',{class:'head'},h('div',{class:'num en','aria-label':(st.m+1)+'월',text:MON[st.m]}),
    h('div',{class:'t'},h('b',{text:title}),h('span',{text:st.y+'년 '+(st.m+1)+'월 · '+sub})),
    h('div',{class:'nav'},h('button',{type:'button','aria-label':st.tab==='weekly'?'지난주':'이전 달',text:'‹',on:{click:()=>st.tab==='weekly'?weekStep(-1):mv(-1)}}),h('button',{type:'button','aria-label':st.tab==='weekly'?'다음 주':'다음 달',text:'›',on:{click:()=>st.tab==='weekly'?weekStep(1):mv(1)}}),searchBtn(),gearBtn()));
}
function mv(k){st.m+=k;if(st.m<0){st.m=11;st.y--}if(st.m>11){st.m=0;st.y++}st.week=null;render()}
const emptyPic=k=>(window.EMPTY_PICS||{})[k]?h('img',{class:'epic',src:window.EMPTY_PICS[k],alt:''}):null;
function emptyBox(msg,pic){return h('div',{class:'empty'},emptyPic(pic),h('div',{text:msg}),!demo&&!real.tasks.length?h('button',{type:'button',text:'예시로 둘러보기',on:{click:startDemo}}):null)}

function startDemo(){
  const t=todayS();const tm=mkOf(t);const ws=weeksOf(now.getFullYear(),now.getMonth());const wi=weekOfDay(t);const w=ws[wi];
  const mk=(text,o)=>Object.assign({id:uid(),text:'[예시] '+text,tag:null,rep:null,month:tm,week:null,day:null,time:null,done:false,doneAt:null},o);
  const y=parse(t);y.setDate(y.getDate()-1);const ys=ymd(y);
  const lw=parse(t);lw.setDate(lw.getDate()-7);const lws=ymd(lw);
  demo=blank();
  demo.tasks=[mk('병원 예약하기',{week:wi,day:t,time:'15:00',tag:1}),mk('팀 회의',{week:wi,day:t,time:'10:00',end:'11:30',tag:0}),mk('보고서 초안',{week:wi,day:w[3],tag:0,subs:[{text:'자료 모으기',done:true},{text:'목차 쓰기',done:false}]}),mk('택배 반품',{week:wi,done:true,doneAt:ys,tag:1}),
    mk('엄마 생신 선물',{week:Math.min(wi+1,ws.length-1),tag:2}),mk('자동차 보험 갱신',{}),mk('친구 결혼식 답장',{month:mkOf(lws),week:weekOfDay(lws),day:lws,tag:2})];
  demo.habits=[{id:'h1',name:'[예시] 헬스장',tag:1},{id:'h2',name:'[예시] 영어 공부',tag:0}];demo.hchk={};demo.hchk[ys]=['h1','h2'];demo.hchk[t]=['h1'];
  const a=parse(t);a.setDate(a.getDate()+3);
  demo.annivs=[{id:'a1',name:'[예시] 아빠 생일',date:ymd(a),yearly:true}];
  st.y=now.getFullYear();st.m=now.getMonth();st.sel=t;ensureRepeats(st.y,st.m);
  render();
}

const ICONS={habit:'M5 5h14v14H5z M8.5 12.5l2.5 2.5 5-5',monthly:'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4',weekly:'M4 6h16v12H4z M9 6v12 M14 6v12',daily:'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16 M12 8v4l3 2'};
const TABS=[['monthly','먼슬리'],['weekly','위클리'],['daily','데일리'],['habit','습관']];
/* 화면 색·글자 크기: 정보 창(왼쪽 아래 버전) '화면' 카드에서 바꿈 (모든 앱 같게, 12/21) */
window.APP_VIEW={sizes:[[1,'보통'],[1.15,'크게'],[1.3,'아주 크게']],get:()=>({theme:real.settings.theme||'light',size:data().settings.font||1}),
  set:(k,v)=>{if(k==='theme'&&['auto','light','dark'].includes(v)){real.settings.theme=v;save();applyTheme()}else if(k==='size'&&[1,1.15,1.3].includes(+v)){data().settings.font=+v;save();applyFont()}else return;try{render();draw()}catch(e){}}};
function applyTheme(){const th=real.settings.theme,r=document.documentElement;if(th==='light'||th==='dark')r.dataset.theme=th;else delete r.dataset.theme;
  const dark=th==='dark'||(th!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=dark?'#12151F':'#FBFAF6'}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(e){}
function applyFont(){applyTheme();const z=data().settings.font||1,r=document.documentElement;r.style.zoom=z===1?'':String(z);r.style.setProperty('--vz',z===1?'1':String(1/z));
  const vw=Math.min(window.innerWidth||9999,(window.screen&&screen.width)||9999);r.classList.toggle('nz',vw/z<=380);r.classList.toggle('low',window.innerHeight/z<600)}
// 숨은 동작(길게 누르기 등)을 탭마다 처음 한 번만 알려 주기 · '알겠어요'를 누르면 다시 안 보여요
const TIPS={monthly:'할 일을 누르면 완료, ⋯를 누르면 고치기·미루기·지우기예요. 길게 누른 채 달력 날짜로 끌면 그 날로 옮겨져요. 날짜를 누르고 "+ 일정"으로 약속이나 여행도 바로 넣어요.',
  weekly:'할 일을 누르면 완료, ⋯를 누르면 고치기·미루기·지우기예요. 길게 누른 채 끌면 다른 날로 옮겨져요.',
  daily:'할 일을 누르면 완료, ⋯를 누르면 고치기·미루기·지우기예요. 🖌를 누르면 10분 칸을 그 일로 칠해요. 칠한 칸을 누르면 고치거나 지워요.',
  habit:'칸을 누르면 체크, 길게 누르면 메모예요. 습관 이름을 누르면 요일·알림·쉬는 기간을 정해요.'};
let tipSeen;function tipsSeen(){if(!tipSeen){tipSeen={};try{const v=JSON.parse(localStorage.getItem(KEY+'.tips')||'{}');if(v&&typeof v==='object')for(const k in TIPS)if(v[k]===1)tipSeen[k]=1}catch(e){}}return tipSeen}
function tipBar(){const k=st.tab;if(demo||!TIPS[k]||tipsSeen()[k])return null;
  return h('div',{class:'tipbar',role:'note'},h('span',{text:'💡 '+TIPS[k]+' 잘못 지웠으면 아래에 뜨는 "되돌리기"를 눌러 주세요.'}),
    h('button',{type:'button',class:'chip',text:'알겠어요',on:{click:()=>{tipsSeen()[k]=1;try{localStorage.setItem(KEY+'.tips',JSON.stringify(tipSeen))}catch(e){}render()}}}))}
function render(){
  try{render0()}catch(e){safeScreen()}
}
// 화면을 그리다 문제가 생겨도 흰 화면이 되지 않게: 기록을 지키는 안전 화면
function safeScreen(){
  const app=document.getElementById('app');if(!app)return;
  app.replaceChildren(h('div',{class:'empty',style:'margin-top:40px'},
    h('b',{text:'화면을 여는 중에 문제가 생겼어요'}),
    h('p',{text:'적어 둔 기록은 그대로 있어요. 먼저 백업 파일로 저장해 두고 앱을 다시 열어 주세요.'}),
    h('button',{type:'button',class:'btn',text:'백업 파일로 저장',on:{click:()=>{try{exportSheet()}catch(e){toast('백업 화면을 열지 못했어요. 다시 눌러 주세요')}}}}),
    h('button',{type:'button',class:'btn',text:'백업 불러오기',on:{click:()=>{try{importSheet()}catch(e){toast('백업 화면을 열지 못했어요. 다시 눌러 주세요')}}}}),
    h('button',{type:'button',class:'btn',text:'다시 열어 보기',on:{click:()=>location.reload()}})));
}
function render0(){
  applyFont();
  popDay=null;
  ensureRepeats(st.y,st.m);
  {const nx=new Date(st.y,st.m+1,1);ensureRepeats(nx.getFullYear(),nx.getMonth());const t2=new Date();t2.setDate(t2.getDate()+14);ensureRepeats(t2.getFullYear(),t2.getMonth())}
  autoRoutines();
  const app=document.getElementById('app');
  const sx=window.scrollY,foc=document.activeElement&&document.activeElement.id;
  // 다시 그려도 적던 글자는 그대로 (카테고리를 눌러도 안 지워지게)
  const keep={};app.querySelectorAll('input[id],textarea[id]').forEach(e=>{if(e.value&&e.id!=='diary')keep[e.id]=e.value}); // 일기 칸은 날짜마다 다르니 옮기지 않음
  app.replaceChildren(...[
    demo?h('div',{class:'demo'},h('span',{text:'예시 화면이에요 · 저장되지 않아요'}),h('button',{type:'button',class:'demo-x',text:'예시 닫기',on:{click:()=>{demo=null;st.pick=null;render()}}})):null,
    saveFail&&!demo?h('div',{class:'demo',role:'alert'},h('span',{text:'저장 공간이 가득 차서 지금 적는 내용이 저장되지 않아요'}),h('button',{type:'button',class:'demo-x',text:'백업',on:{click:()=>exportSheet()}})):null,
    timerBar(),
    tipBar(),
    st.tab==='weekly'?vWeekly():st.tab==='daily'?vDaily():st.tab==='habit'?vHabit():vMonthly()].flat(Infinity).filter(x=>x!=null&&x!==false));
  document.getElementById('tabs').replaceChildren(...TABS.map(([k,l])=>{const b=h('button',{type:'button',class:k===st.tab?'on':'',on:{click:()=>{st.tab=k;st.pick=null;st.anc=null;if(k==='weekly'&&st.week==null)st.week=curWeekIdx();window.scrollTo(0,0);render()}}});
    b.append(svg(ICONS[k]),l);return b}));
  for(const id in keep){const e=document.getElementById(id);if(e&&!e.value&&e.closest('#app')){e.value=keep[id];e.dispatchEvent(new Event('peek'))}}
  if(foc){const e=document.getElementById(foc);if(e)e.focus()}
  window.scrollTo(0,sx);
}

// 창
let closeLayer=null;
// 적은 내용이 있을 때 × 나 뒤로 가기로 닫으면 저장할지 묻기 (모든 앱 같은 방식)
function typedIn(t) { return !!(t && t.matches && t.matches('textarea, input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=search]):not([type=file]):not([type=color])')); }
// 묻지 않고 저장했을 때 잠깐 보여 주고, '다시 묻기'로 되돌릴 수 있게
function leaveNote(box) {
  // 저장이 안 됐으면(날짜를 안 넣었을 때 등) 창이 그대로 있으니 알리지 않아요
  setTimeout(function () { if (box && box.isConnected && box.offsetWidth && !box.closest('[hidden]')) return; showLeaveNote(); }, 260);
}
function showLeaveNote() {
  var old = document.querySelector('.leave-note'); if (old) old.remove();
  var n = document.createElement('div'); n.className = 'leave-note'; n.setAttribute('role', 'status');
  var t = document.createElement('span'); t.textContent = '닫으면서 저장했어요'; n.appendChild(t);
  var b = document.createElement('button'); b.type = 'button'; b.textContent = '다시 묻기';
  b.onclick = function () { try { localStorage.removeItem('leave-auto-save:dumpu'); } catch (e) { /* 무시 */ } t.textContent = '다음부터 다시 물어볼게요'; b.remove(); setTimeout(function () { n.remove(); }, 1800); };
  n.appendChild(b); document.body.appendChild(n);
  setTimeout(function () { if (n.parentNode) n.remove(); }, 5000);
}
function askLeave(box, doClose) {
  if (!box) { doClose(); return; }
  var old = box.querySelector('.leave-ask'); if (old) { old.remove(); return; }
  var cands = [];
  Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) {
    var t = (b.textContent || '').replace(/\s+/g, ' ').trim();
    if (!b.disabled && b.offsetWidth >= box.offsetWidth * 0.4 && (b.hasAttribute('data-save') || (t.length <= 14 && /(저장|등록|추가|넣기|만들기|고치기)/.test(t)))) cands.push(b); // 아래쪽 큰 저장 버튼 ('번역해서 넣기'처럼 앞에 말이 붙어도 찾아요)
  });
  var marked = cands.filter(function (b) { return b.hasAttribute('data-save'); }); if (marked.length === 1) cands = marked;
  var save = cands.length === 1 ? cands[0] : null; // 큰 저장 버튼이 딱 하나일 때만 (헷갈리면 묻지 않고 닫아요)
  if (!save) { doClose(); return; } // 저장 버튼이 없는 창(설정 등)은 바로 저장되니 묻지 않아요
  var auto = false; try { auto = localStorage.getItem('leave-auto-save:dumpu') === '1'; } catch (e) { /* 무시 */ }
  if (auto) { save.click(); leaveNote(box); return; } // '다음부터 묻지 않고 저장'을 고른 경우
  var w = document.createElement('div'); w.className = 'leave-ask'; w.setAttribute('role', 'alertdialog');
  var p = document.createElement('p'); p.textContent = '적은 내용이 있어요. 저장할까요?'; w.appendChild(p);
  var row = document.createElement('div'); row.className = 'leave-row'; w.appendChild(row);
  var add = function (txt, cls, fn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.className = cls; b.onclick = function (e) { e.stopPropagation(); w.remove(); fn(); }; row.appendChild(b); return b; };
  add('계속 적기', 'la-keep', function () {});
  add('저장 안 함', 'la-drop', doClose);
  add('저장', 'la-save', function () { save.click(); });
  var never = document.createElement('button'); never.type = 'button'; never.className = 'la-never'; never.textContent = '다음부터 묻지 않고 바로 저장';
  never.onclick = function (e) { e.stopPropagation(); try { localStorage.setItem('leave-auto-save:dumpu', '1'); } catch (er) { /* 무시 */ } w.remove(); save.click(); leaveNote(box); };
  w.appendChild(never);
  box.appendChild(w);
  try { w.scrollIntoView({ block: 'end' }); row.lastChild.focus({ preventScroll: true }); } catch (e) { /* 무시 */ }
}
let leaveCheck=null;
// 고치던 창이 있을 때 밖에서 화면을 열면(공유·알림) 먼저 저장할지 묻고, 닫힌 뒤에 이어서 열어요
let pendOpen=null;
function waitLayer(f){if(!closeLayer)return false;pendOpen=f;if(document.querySelector('.leave-ask')||leaveCheck&&leaveCheck())return true;pendOpen=null;closeLayer();return false}
function sheet(...kids){const L=document.getElementById('layer');const t0=Date.now();let dirty=false;const dim=h('div',{class:'dim',on:{input:e=>{if(typedIn(e.target))dirty=true},click:e=>{if(e.target!==dim&&e.target.closest('.chip,.ic')&&dim.querySelector('[data-save]'))dirty=true;if(e.target===dim&&Date.now()-t0>450){if(dirty){toast('적은 내용이 있어요. 닫으려면 × 버튼을 눌러 주세요');return}close()}}}},h('div',{class:'sheet',role:'dialog','aria-modal':'true'},h('button',{type:'button',class:'shx','aria-label':'닫기',text:'×',on:{click:()=>{if(!leaveCheck||!leaveCheck())close()}}}),...kids));
  function close(){L.replaceChildren();closeLayer=null;leaveCheck=null;setTimeout(()=>reread(),0);if(pendOpen){const f=pendOpen;pendOpen=null;setTimeout(f,0)}}L.replaceChildren(dim);closeLayer=close;leaveCheck=()=>{if(!dirty)return false;askLeave(dim.querySelector('.sheet'),close);return true};return close}

// 시간 정하기 (위클리·먼슬리·데일리 공통)
function timeSheet(t){
  let hh=t.time?+t.time.slice(0,2):9,mm=t.time?+t.time.slice(3):0;
  const e0=endMin(t);let len=e0!=null?e0-tMin(t.time):0;
  const lens=[0,30,60,90,120,180];if(!lens.includes(len))lens.push(len);
  const cur=()=>{const o={time:pad(hh)+':'+pad(mm)};setEnd(o,len?minT(tMin(o.time)+len):null);return o};
  const body=h('div');
  const draw=()=>body.replaceChildren(
    h('div',{class:'sec',text:'몇 시?'}),
    h('div',{class:'hgrid'},Array.from({length:18},(_,i)=>i+6).map(x=>h('button',{type:'button',class:'chip'+(x===hh?' on':''),text:x+'시',on:{click:()=>{hh=x;draw()}}}))),
    h('div',{class:'sec',text:'몇 분?'}),
    h('div',{class:'chips',style:'padding-left:0'},[0,10,15,20,30,40,45,50].map(x=>h('button',{type:'button',class:'chip'+(x===mm?' on':''),text:pad(x)+'분',on:{click:()=>{mm=x;draw()}}}))),
    h('div',{class:'sec',text:'얼마나 걸려요?'}),
    h('div',{class:'chips',style:'padding-left:0'},lens.map(x=>h('button',{type:'button',class:'chip'+(x===len?' on':''),'aria-pressed':x===len?'true':'false',text:x?hm(x):'안 정함',on:{click:()=>{len=x;draw()}}}))),
    h('p',{text:'고른 시간: '+tmOf(cur())}));
  draw();
  const close=sheet(h('h3',{text:(t.day?md(t.day)+' ':'')+'시간 정하기'}),h('p',{text:t.text}),body,
    h('button',{class:'btn pri',type:'button',text:'저장',on:{click:()=>{const o=cur();applyTime(t,o.time,o.end);close();render();toast('⏰ '+tmOf(o)+' · 시간을 정했어요')}}}),
    t.time?h('button',{class:'btn',type:'button',text:'시간 빼기',on:{click:()=>{applyTime(t,null);close();render()}}}):null);
}
function applyTime(t,v,e){
  t.time=v;setEnd(t,e);
  if(t.rep){const r=data().reps.find(x=>x.id===t.rep);if(r){r.time=v;setEnd(r,e);data().tasks.forEach(x=>{if(x.rep===r.id&&!x.done&&x.day>=todayS()){x.time=v;setEnd(x,e)}})}}
  save();
}

// 할 일 옆 ⋯: 길게 누르지 않아도 자주 쓰는 것 바로
const delayName=t=>t.day&&t.day>todayS()?'하루 미루기':'내일로 미루기';
function delayTask(t){const u=snapAll(),t0=todayS(),x=parse(!t.day||t.day<t0?t0:t.day);x.setDate(x.getDate()+1);
  if(t.rep)detach(t);
  setDay(t,ymd(x));save();render();toast(ro(md(t.day))+' 미뤘어요',u)}
function removeTask(t){const u=snapAll(),D=data(),rep=t.rep?D.reps.find(r=>r.id===t.rep):null;if(rep)rep.skip=(rep.skip||[]).concat(t.day);
  const k=keepLogs([t]),i=D.tasks.indexOf(t);if(i>=0)D.tasks.splice(i,1);save();render();toast(k?KEPT:'지웠어요',u)}
function moreSheet(t){
  const close=sheet(h('h3',{text:t.text.slice(0,40)}),
    h('button',{class:'btn',type:'button',text:'✏️ 고치기',on:{click:()=>{close();editSheet(t)}}}),
    t.done?null:h('button',{class:'btn',type:'button',text:'🌙 '+delayName(t),on:{click:()=>{close();delayTask(t)}}}),
    h('button',{class:'btn del',type:'button',text:t.rep?'이번 것만 지우기':'지우기',on:{click:()=>{close();removeTask(t)}}}));
}
// 오늘 고르기: 아침(새벽 4시~낮 12시)에 이번 주·이번 달 할 일 중 오늘 할 것을 한 번에 골라요
const pickSeen=()=>{try{return localStorage.getItem(KEY+'.pick')===todayS()}catch(e){return false}},pickDone=()=>{try{localStorage.setItem(KEY+'.pick',todayS())}catch(e){}};
function pickLists(){const t0=todayS(),w0=weeksOf(+t0.slice(0,4),+t0.slice(5,7)-1)[weekOfDay(t0)][0],F=data().tasks.filter(t=>!t.day&&!t.done&&!t.rep&&!isLate(t));
  const wk=F.filter(t=>t.week!=null&&(t.month===mkOf(t0)?t.week===weekOfDay(t0):sameWeek(t,w0)));
  return [['밀린 일',lateList().slice().sort((a,b)=>dueEnd(a)<dueEnd(b)?1:-1)],['이번 주',wk],['이번 달',F.filter(t=>t.week==null&&t.month===mkOf(t0)).sort(byOrd)]]}
function pickBox(){const n=new Date().getHours();if(n<4||n>=12||pickSeen()||awayOf(todayS()))return null;const P=pickLists();if(!P[1][1].length&&!P[2][1].length)return null;
  return h('div',{class:'late-box pick-box'},h('span',{text:'☀️ 오늘 할 일을 골라 볼까요?'}),h('button',{type:'button',class:'go',style:'padding:6px 12px;font-size:13px',text:'고르기',on:{click:pickSheet}}),
    h('button',{type:'button',class:'tip-x','aria-label':'오늘은 그만 보기',text:'×',on:{click:()=>{pickDone();render()}}}))}
function pickSheet(){
  const t0=todayS(),P=pickLists(),on=new Set(),has=data().tasks.filter(t=>t.day===t0&&!t.done&&!awayHide(t,t0)).length,more=new Set();
  const body=h('div'),btn=h('button',{class:'btn pri stick',type:'button',on:{click:()=>{
    if(!on.size){toast('오늘 할 일을 골라 주세요');return}
    const u=snapAll();for(const t of on)setDay(t,t0);pickDone();save();close();render();toast(on.size+'개를 오늘로 옮겼어요',u)}}});
  const draw=()=>{btn.textContent=on.size?on.size+'개 오늘 하기':'오늘 하기';
    body.replaceChildren(h('p',{class:'hint',text:'오늘 할 일 '+has+'개'+(on.size?' + 고른 일 '+on.size+'개':'')}),...P.filter(([,L])=>L.length).flatMap(([n,L])=>[h('div',{class:'sec',text:n+' '+L.length}),
      h('div',{class:'list'},(more.has(n)?L:L.slice(0,7)).map(t=>h('button',{type:'button',class:'set lpick'+(on.has(t)?' on':''),'aria-pressed':on.has(t)?'true':'false',on:{click:()=>{on.has(t)?on.delete(t):on.add(t);draw()}}},
        h('span',{class:'lck',text:on.has(t)?'☑':'☐'}),h('span',null,t.text,n==='밀린 일'?h('small',{text:'원래 '+md(dueEnd(t))}):null)))),
      L.length>7&&!more.has(n)?h('button',{type:'button',class:'linkbtn',text:'더 보기 '+(L.length-7)+'개',on:{click:()=>{more.add(n);draw()}}}):null].filter(Boolean)))};
  draw();const close=sheet(h('h3',{text:'☀️ 오늘 할 일 고르기'}),body,btn);
}
// 하루 마무리: 저녁 6시부터 데일리에서, 오늘 못 한 일을 한 번에 정리 (루틴·저절로 넣은 묶음은 내일 또 나오니 빼요)
const dayLeft=()=>{const t0=todayS();return data().tasks.filter(t=>t.day===t0&&!t.done&&!t.rep&&t.ra!==t0&&!t.hab&&!awayHide(t,t0)).sort(byTime)};
function wrapBox(){const n=new Date().getHours()>=18?dayLeft().length:0;
  return n?h('div',{class:'late-box'},h('span',null,'🌙 하루 마무리 · 남은 일 ',h('b',{text:n+'개'})),h('button',{type:'button',class:'go',style:'padding:6px 12px;font-size:13px',text:'정리하기',on:{click:wrapSheet}})):null}
function wrapSheet(){
  const L=dayLeft();if(!L.length)return;
  const t0=todayS(),x=parse(t0);x.setDate(x.getDate()+1);const tmr=ymd(x),sun=dowOf(t0)===6;
  const opts=[['day','내일'],['week',sun?'다음 주':'이번 주'],['del','지우기'],['keep','그대로']],to=new Map(L.map(t=>[t,'day']));
  const list=h('div',{class:'list wrapl'});
  const draw=()=>list.replaceChildren(...L.map(t=>h('div',{class:'set'},h('span',{text:(t.time?tmOf(t)+' ':'')+t.text}),
    h('span',{class:'chips'},opts.map(([k,l])=>h('button',{type:'button',class:'chip'+(to.get(t)===k?' on':''),'aria-pressed':to.get(t)===k?'true':'false',text:l,on:{click:()=>{to.set(t,k);draw()}}}))))));
  draw();
  const go=()=>{const u=snapAll(),D=data(),c={day:0,week:0,del:0,keep:0};
    for(const t of L){const k=to.get(t);c[k]++;
      if(k==='day')setDay(t,tmr);
      else if(k==='week'){const w=sun?tmr:t0;t.month=mkOf(w);t.week=weekOfDay(w);t.day=null;delete t.src}}
    const del=new Set(L.filter(t=>to.get(t)==='del'));keepLogs([...del]);if(del.size)D.tasks=D.tasks.filter(t=>!del.has(t));
    save();close();render();if(c.keep<L.length)toast([c.day?'내일로 '+c.day+'개':'',c.week?ro(opts[1][1])+' '+c.week+'개':'',c.del?'지우기 '+c.del+'개':''].filter(Boolean).join(' · ')+' 정리했어요',u)};
  const close=sheet(h('h3',{text:'🌙 하루 마무리'}),list,h('button',{class:'btn pri',type:'button',text:'정리하기',on:{click:go}}));
}
function editSheet(t){
  const D=data();
  const inp=h('input',{id:'eTxt-'+t.id,maxlength:'200'});inp.value=t.text;
  const memo=h('textarea',{id:'eMemo-'+t.id,maxlength:'500',rows:'2',placeholder:'메모 (준비물, 주소, 전화번호 등)','aria-label':'메모'});memo.value=t.memo||'';
  const di=h('input',{type:'date',id:'eDate'});di.value=t.day||'';
  const ti=h('input',{type:'time',id:'eTime'});ti.value=t.time||'';
  const ei=h('input',{type:'time',id:'eEnd'});ei.value=endMin(t)!=null?t.end:'';
  // 시작을 바꾸면 걸리는 시간은 그대로 두고 끝도 같이 옮겨요
  let ti0=ti.value;ti.addEventListener('change',()=>{const e=endMin({time:ti0,end:ei.value});if(e!=null&&isTime(ti.value))ei.value=minT(tMin(ti.value)+e-tMin(ti0));if(isTime(ti.value))ti0=ti.value});
  let tag=t.tag;
  const rep=t.rep?D.reps.find(r=>r.id===t.rep):null;
  // 하위 할 일 칸: 적고 추가(엔터)하면 아래 칸이 비어 바로 이어서 적어요
  const subs=(t.subs||[]).map(x=>({...x})),subBox=h('div',{class:'sub-ed'});
  const subIn=h('input',{id:'eSub-'+t.id,maxlength:'100',placeholder:'예: 여권 챙기기','aria-label':'하위 할 일 적기',on:{keydown:e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();subAdd()}}}});
  const drawSubs=()=>subBox.replaceChildren(...subs.map((x,i)=>{const f=h('input',{maxlength:'100','data-nodraft':'1','aria-label':'하위 할 일 '+(i+1),on:{input:()=>{x.text=f.value}}});f.value=x.text;
    return h('div',{class:'sub-r'},f,h('button',{type:'button',class:'sub-x','aria-label':(x.text||'하위 할 일')+' 지우기',text:'×',on:{click:()=>{f.dispatchEvent(new Event('input',{bubbles:true}));subs.splice(i,1);drawSubs()}}}))}));
  function subAdd(){const v=subIn.value.trim();if(!v)return true;if(subs.length>=SUB_MAX){toast('하위 할 일은 '+SUB_MAX+'개까지 넣을 수 있어요');return false}subs.push({text:v,done:false});subIn.value='';drawSubs();return true}
  drawSubs();
  const tagRow=h('div',{class:'chips'});
  const drawTags=()=>tagRow.replaceChildren(...[null,...tagIdx()].map(i=>h('button',{type:'button',class:'chip'+(tag===i?' on':''),on:{click:()=>{tag=i;drawTags()}}},i==null?'없음':[h('i',{class:'c'+colOf(i)}),tagName(i)])));
  drawTags();
  const baseDay=t.day||todayS();
  const picker=rulePicker(baseDay,rep?repRule(rep):null,false);
  const close=sheet(h('h3',{text:'할 일 고치기'}),inp,memo,
    t.done?h('p',{text:md(t.doneAt)+'에 완료했어요'}):null,
    h('div',{class:'two'},h('label',{style:'grid-column:1/-1'},h('span',{text:'날짜'}),di),h('label',null,h('span',{text:'시작 시간'}),ti),h('label',null,h('span',{text:'끝나는 시간'}),ei)),
    rep?h('p',{text:'날짜를 바꾸면 이번 것만 루틴에서 빠져요. 시간은 루틴 전체에 적용돼요.'}):null,
    h('div',{class:'sec',text:'하위 할 일'}),subBox,h('div',{class:'sub-r'},subIn,h('button',{type:'button',class:'chip sub-add',text:'추가',on:{click:()=>{if(subAdd())subIn.focus()}}})),
    rep?h('p',{text:'하위 할 일은 이번 것에만 들어가요.'}):null,
    h('div',{class:'sec',text:'카테고리'}),tagRow,
    h('div',{class:'sec',text:rep?'루틴 ↻ '+repLabel(rep):'루틴'}),picker.el,
    h('button',{class:'btn pri',type:'button','data-save':'1',text:'저장',on:{click:()=>{
      const v=inp.value.trim();if(!v){toast('내용을 적어 주세요');return}
      const nd=di.value&&isDate(di.value)?di.value:null,nt=ti.value&&isTime(ti.value)?ti.value:null,ne=isTime(ei.value)?ei.value:null;
      if(ne&&!nt){toast('시작 시간도 골라 주세요');return}
      if(ne&&endMin({time:nt,end:ne})==null){toast('끝나는 시간이 시작 시간보다 빨라요. 다시 골라 주세요');return}
      const rule=picker.get();
      if(rule&&rule.k==='week'&&!rule.dows.length){toast('루틴 요일을 골라 주세요');return}
      if(!subAdd())return;{const sb=cleanSubs(subs);if(sb)t.subs=sb;else delete t.subs}
      t.text=v.slice(0,200);t.tag=tag;{const mm=memo.value.trim().slice(0,500);if(mm)t.memo=mm;else delete t.memo}
      if(nd!==t.day){
        if(t.rep)detach(t)
        if(nd)setDay(t,nd);else t.day=null;
      }
      if(nt!==(t.time||null)||ne!==(t.end||null)){if(t.rep)applyTime(t,nt,ne);else{t.time=nt;setEnd(t,ne)}}
      if(rep&&t.rep){ // 반복 내용·규칙 바꾸기
        rep.text=t.text;rep.tag=tag;
        if(!rule){save();close();stopRep(rep);return}
        const before=repLabel(rep);ruleToRep(rep,rule);const changed=before!==repLabel(rep);
        const t0=todayS();
        D.tasks=D.tasks.filter(x=>!(x.rep===rep.id&&!x.done&&x.day>=t0&&!repHits(rep,x.day)));
        D.tasks.forEach(x=>{if(x.rep===rep.id&&!x.done&&x.day>=t0){x.text=t.text;x.tag=tag}});
        save();ensureRepeats(st.y,st.m);close();render();if(changed)toast('루틴을 바꿨어요 · '+repLabel(rep));return}
      if(!rep&&rule){
        const r=ruleToRep({id:uid(),text:t.text,tag,time:t.time||null,end:t.end,start:t.day||todayS(),skip:[]},rule);
        D.reps.push(r);const keep=t.done,mm=t.memo,sb=t.subs;
        if(keep){if(t.day)r.skip=[t.day]}else D.tasks.splice(D.tasks.indexOf(t),1); // 완료한 일은 기록으로 남기고 반복만 새로 만들어요
        save();ensureRepeats(st.y,st.m);
        if((mm||sb)&&!keep){const f=D.tasks.filter(x=>x.rep===r.id&&!x.done).sort((a,b)=>a.day<b.day?-1:1)[0];if(f){if(mm)f.memo=mm;if(sb)f.subs=sb;save()}} // 메모·하위 할 일은 첫 반복 일정으로 옮겨요
        close();render();toast(repLabel(r)+' 루틴으로 넣었어요'+(keep?' · 완료 기록은 그대로 뒀어요':''));return}
      save();close();render()}}}),
    t.day&&!rep?h('button',{class:'btn',type:'button',text:'📌 일정으로 바꾸기 (날짜 옆에 작게 표시)',on:{click:()=>{close();annivSheet(t.day,t)}}}):null,
    h('button',{class:'btn',type:'button',text:t.done?'완료 취소':'✓ 완료 (줄 긋기)',on:{click:()=>{close();toggle(t)}}}),
    !t.done&&t.day?h('button',{class:'btn',type:'button',text:delayName(t),on:{click:()=>{close();delayTask(t)}}}):null,
    h('button',{class:'btn del',type:'button',text:rep?'이번 것만 지우기':'지우기',on:{click:()=>{close();removeTask(t)}}}),
    rep?h('button',{class:'btn del',type:'button',text:'루틴 멈추기 (오늘 이후 것 지우기)',on:{click:()=>stopRep(rep,close)}}):null);
}
// 지난 기록은 루틴 표시를 남겨 둬서 '밀린 일'로 쏟아지지 않아요
function stopRep(rep,close){
  const u=snapAll(),D=data();const t0=todayS();
  keepLogs(D.tasks.filter(x=>x.rep===rep.id&&!x.done&&x.day>=t0));
  D.tasks=D.tasks.filter(x=>!(x.rep===rep.id&&!x.done&&x.day>=t0));
  D.reps=D.reps.filter(r=>r!==rep);save();if(close)close();render();toast('루틴을 멈췄어요',()=>{u();if(document.querySelector('.sheet[data-set]'))settingsSheet()});
}

// 기념일·생일
const kindRow=(isAway,go)=>h('div',{class:'chips',style:'padding-left:0;margin-bottom:6px'},[['📌 일정',false],['✈️ 여행·휴가',true]].map(([t,a])=>h('button',{type:'button',class:'chip'+(a===isAway?' on':''),'aria-pressed':a===isAway?'true':'false',text:t,on:{click:()=>{if(a!==isAway)go()}}})));
function annivSheet(s,fromTask,edit){
  const ni=h('input',{id:'aName',maxlength:'20',placeholder:'예: 병원 예약, 모임, 엄마 생신'});
  ni.value=edit?edit.name:fromTask?fromTask.text.slice(0,20):'';
  const picker=rulePicker(edit?edit.date:s,edit?annivRule(edit):null,true);
  const close=sheet(h('h3',{text:(edit?'일정 고치기':md(s)+' 일정')}),edit||fromTask?null:kindRow(false,()=>{close();awaySheet(s,awayOf(s)||undefined)}),ni,
    h('div',{class:'sec',text:'반복할까요?'}),picker.el,
    h('p',{text:'날짜가 해마다 바뀌는 날은 "매년 5월 둘째 주 일요일", 모임은 "매월 셋째 주 토요일"처럼 골라요.'}),
    h('button',{class:'btn pri',type:'button','data-save':'1',text:'저장',on:{click:()=>{const v=ni.value.trim().slice(0,20);if(!v){toast('이름을 적어 주세요');return}
      const r=picker.get();if(r&&r.k==='week'&&!r.dows.length){toast('요일을 골라 주세요');return}
      const rule=r||{k:'once'};
      // "3시 병원"처럼 시간을 적은 하루 일정은 타임라인·알림에 나오게 할 일로 넣어요
      const tt=!edit&&!fromTask&&rule.k==='once'?splitTime(v):null;
      if(tt&&tt.time){const u=snapAll(),t={id:uid(),text:tt.text,tag:null,rep:null,month:mkOf(s),week:null,day:null,time:tt.time,end:tt.end,done:false,doneAt:null,src:'d'};setDay(t,s);
        if(tt.next){const x=parse(s);x.setDate(x.getDate()+1);setDay(t,ymd(x))}
        data().tasks.push(t);save();close();rerender();toast('⏰ '+md(t.day)+' '+tmOf(t)+' · 시간이 있어서 할 일로 넣었어요',u);return}
      const D=data(),undo=fromTask?snapAll():null;
      if(edit){edit.name=v;edit.rule=rule;delete edit.yearly;delete edit.lunar}
      else D.annivs.push({id:uid(),name:v,date:s,rule});
      if(fromTask){const i=D.tasks.indexOf(fromTask);if(i>=0)D.tasks.splice(i,1)}
      save();close();rerender();toast(v+' · '+ruleLabel(rule,edit?edit.date:s),undo)}}}),
    edit?h('button',{class:'btn del',type:'button',text:'이 일정 지우기',on:{click:()=>{close();delAnniv(edit)}}}):null);
  if(!fromTask&&!edit)setTimeout(()=>ni.focus(),50);
}
const annivWhen=a=>ruleLabel(annivRule(a),a.date);
function annivAct(a,d){
  const once=annivRule(a).k==='once';
  const close=sheet(h('h3',{text:'📌 '+a.name}),h('p',{text:annivWhen(a)+' 일정이에요.'}),
    h('button',{class:'btn pri',type:'button',text:'이름·반복 고치기',on:{click:()=>{close();annivSheet(a.date,null,a)}}}),
    h('button',{class:'btn',type:'button',text:'📋 '+md(d)+' 할 일로 옮기기',on:{click:()=>{close();annivToTask(a,d)}}}),
    once?null:h('p',{class:'hint',style:'margin:-2px 2px 8px',text:'할 일로 옮기면 '+annivWhen(a)+' 반복은 없어지고 '+md(d)+' 하루 할 일로 남아요.'}),
    h('button',{class:'btn del',type:'button',text:'이 일정 지우기',on:{click:()=>{close();delAnniv(a)}}}));
}
function annivToTask(a,d){
  const D=data(),i=D.annivs.indexOf(a);if(i<0)return;
  const t={id:uid(),text:a.name,tag:null,rep:null,month:mkOf(d),week:weekOfDay(d),day:d,time:null,done:false,doneAt:null,src:'d'};
  D.annivs.splice(i,1);D.tasks.push(t);save();render();
  toast('"'+a.name+'" → '+md(d)+' 할 일로 옮겼어요',()=>{const L=data().tasks,j=L.indexOf(t);if(j>=0)L.splice(j,1);data().annivs.splice(Math.min(i,data().annivs.length),0,a);save();render()});
}
function delAnniv(a){
  const close=sheet(h('h3',{text:a.name}),h('p',{text:annivWhen(a)+' 일정을 지울까요?'}),
    h('button',{class:'btn del',type:'button',text:'지우기',on:{click:()=>{const L=data().annivs,i=L.indexOf(a);if(i<0){close();return}L.splice(i,1);save();close();render();toast('지웠어요',()=>{data().annivs.splice(Math.min(i,data().annivs.length),0,a);save();render()})}}}),
    h('button',{class:'btn pri',type:'button',text:'돌아가기',on:{click:()=>close()}}));
}

// 저장 공간: 이 폰에 저장된 기록 크기 (약 10MB까지 저장돼요). 80%가 넘으면 노란 글씨로 알려요
const STORE_MAX=10*1024*1024;
function storageBytes(){let n=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('dumpu'))n+=(k.length+(localStorage.getItem(k)||'').length)*2}}catch(e){}return n}
function fmtSize(b){return b<1024*1024?Math.max(1,Math.round(b/1024))+'KB':(b/1024/1024).toFixed(1)+'MB'}
function storageLine(){if(demo)return null;const b=storageBytes(),pc=Math.min(100,Math.round(b/STORE_MAX*100)),warn=pc>=80;
  return h('div',{class:'store'+(warn?' warn':'')},h('div',{class:'store-t'},h('span',{text:'저장 공간'}),h('b',{text:fmtSize(b)+' / 약 10MB ('+pc+'%)'})),
    h('div',{class:'store-bar'},h('i',{style:'width:'+Math.max(2,pc)+'%'})),
    warn?h('p',{class:'hint',text:'저장 공간이 거의 찼어요. 백업 파일로 저장해 둔 뒤, 끝낸 할 일을 지워 공간을 비워 주세요.'}):null)}
let setY=0;const setScroll=()=>{const e=document.querySelector('.sheet[data-set]');return e?e.scrollTop:0};
function settingsSheet(){
  const y0=setScroll()||setY;setY=0; // 다시 그려도 보던 자리 그대로
  const D=data(),S=D.settings,t0=todayS();
  const today=D.tasks.filter(t=>t.day===t0).sort(byTime);
  const left=today.filter(t=>!t.done);
  const body=h('div');
  const hourSel=(k,v)=>{const x=h('select',{id:'s'+k,class:'hsel','aria-label':k==='hFrom'?'시작 시간':'끝 시간',on:{change:e=>{S[k]=+e.target.value;if(S.hFrom>S.hTo){const t=S.hFrom;S.hFrom=S.hTo;S.hTo=t}save();draw()}}},
    Array.from({length:24},(_,i)=>{const o=h('option',{value:String(i),text:i+'시'});if(i===v)o.selected=true;return o}));return x};
  const draw=()=>{
    const w=h('div',{class:'widget'},h('div',{class:'wh'},h('span',{text:'덤푸 · 오늘 '+md(t0)}),h('span',{text:today.length?today.filter(t=>t.done).length+'/'+today.length:''})),
      D.habits.some(x=>!x.arch&&habitOn(x,t0))?h('div',{class:'wr',style:'color:var(--t6);font-weight:700;flex-wrap:wrap'},D.habits.filter(x=>!x.arch&&habitOn(x,t0)).map(x=>h('button',{type:'button',style:'color:inherit;font-weight:700;margin-right:10px',text:(habitDone(x,t0)?'♥ ':'♡ ')+(x.icon?x.icon+' ':'')+x.name,on:{click:()=>{toggleHabit(x,t0);settingsSheet()}}}))):null,
      today.length?today.slice(0,4).map(t=>h('div',{class:'wr'},h('button',{class:'ck'+(t.done?' on':''),type:'button','aria-label':'완료',on:{click:()=>{t.done=!t.done;t.doneAt=t.done?t0:null;save();render();settingsSheet()}}},t.done?'✓':''),h('span',{text:(t.time?tmOf(t)+' ':'')+t.text,style:t.done?'text-decoration:line-through;color:var(--muted)':''}))):h('div',{class:'wr',style:'color:var(--muted)',text:'오늘 할 일이 없어요'}));
    const sw=h('button',{type:'button',class:'sw'+(S.alarm?' on':''),'aria-label':'아침 알림',on:{click:()=>{S.alarm=!S.alarm;if(S.alarm&&B&&!demo)B.requestNoti();save();draw()}}});
    const hsw=h('button',{type:'button',class:'sw'+(S.hol?' on':''),'aria-label':'공휴일 표시',on:{click:()=>{S.hol=!S.hol;save();render();draw()}}});
    const tm=h('input',{type:'time',id:'sTime',value:S.time,on:{change:e=>{S.time=isTime(e.target.value)?e.target.value:'08:00';save();draw()}}});
    const preview=S.alarm?h('div',{class:'noti'},h('b',{text:'덤푸 · 매일 '+S.time}),left.length?'오늘 할 일 '+left.length+'개: '+(left[0].time?left[0].time+' ':'')+left[0].text+(left.length>1?' 외 '+(left.length-1)+'개':''):'오늘 할 일이 없어요. 데일리에 하나 적어 볼까요?'):null;
    const tagInputs=[S.tags.map((n,i)=>{const x=h('input',{id:'tg'+i,maxlength:'8','aria-label':'카테고리 '+(i+1)+' 이름',style:'margin:4px 0;flex:1;min-width:0'});x.value=n;x.addEventListener('input',()=>{if(x.value.length>=8&&!x.dataset.w){x.dataset.w=1;toast('카테고리 이름은 8글자까지예요')}});x.addEventListener('change',()=>{const v=x.value.trim().slice(0,8)||n;if(S.tags.some((o,k)=>k!==i&&o===v)){x.value=n;toast('"'+v+'" 카테고리가 이미 있어요');return}S.tags[i]=v;save();render();setTimeout(draw,0)});
        return h('div',{class:'catrow','data-cat':i},h('span',{class:'grip','aria-hidden':'true',text:'≡'}),h('button',{type:'button',class:'dot c'+colOf(i),'aria-label':n+' 색 바꾸기 (지금 '+COLORS[colOf(i)]+')',on:{click:()=>{S.tagColor[i]=(colOf(i)+1)%8;save();render();draw()}}}),x,
          S.tags.length>1?h('button',{type:'button',class:'chip',text:'지우기','aria-label':n+' 카테고리 지우기',on:{click:()=>delTag(i,draw)}}):null)}),
      S.tags.length<8?h('button',{type:'button',class:'btn',text:'+ 카테고리 추가 ('+S.tags.length+'/8)',on:{click:()=>{const used=new Set(S.tags.map((_,k)=>colOf(k)));let c=0;while(used.has(c)&&c<7)c++;
        let nn='새 카테고리',q=2;while(S.tags.includes(nn))nn='새 카테고리'+q++;S.tags.push(nn);S.tagColor.push(c);save();render();draw();const e=document.getElementById('tg'+(S.tags.length-1));if(e){e.focus();e.select()}}}}):null,
      h('p',{text:'동그라미를 누르면 색이 바뀌고, ≡를 끌면 순서가 바뀌어요.'})];
    body.replaceChildren(...[
      h('div',{class:'sec',text:'홈 화면 위젯'}),h('p',null,B?'홈 화면 빈 곳을 길게 눌러 위젯 → 덤푸를 추가하면, 앱을 안 열고 오늘 할 일을 체크해요.':'오늘 할 일을 앱을 안 열고 바로 체크해요',B?null:h('span',{class:'app-only',text:'안드로이드 앱에서 돼요'})),w,
      (B?null:h('p',{class:'hint',text:'아이폰·웹에서는 알림이 울리지 않아요. 알림은 안드로이드 앱에서 돼요.'})),h('div',{class:'sec',text:'아침 알림'}),
      h('div',{class:'set'},h('span',null,'매일 아침 오늘 할 일 알려 주기',h('small',{text:'정한 시간에 오늘 할 일을 알려 드려요'})),sw),
      S.alarm?h('div',{class:'set'},h('span',{text:'알림 시간'}),tm):null,preview,
      h('div',{class:'sec',text:'할 일 시간 알림'}),
      h('div',{class:'set'},h('span',null,'"3시 병원"처럼 시간을 정한 할 일',h('small',{text:'정한 때에 알려 드려요. 끝낸 일은 알리지 않아요.'}))),
      h('div',{class:'chips',style:'padding-left:0;margin-bottom:6px'},[[-1,'끄기'],[0,'정각에'],[10,'10분 전'],[30,'30분 전'],[60,'1시간 전']].map(([v,l])=>h('button',{type:'button',class:'chip'+(((S.remind??10)===v)?' on':''),text:l,'aria-pressed':((S.remind??10)===v)?'true':'false',on:{click:()=>{S.remind=v;if(v>=0&&B&&!demo)B.requestNoti();save();draw()}}}))),
      h('div',{class:'sec',text:'매시간 기록 알림'}),
      h('div',{class:'set'},h('span',null,'"지난 1시간 동안 무엇을 했나요?" 알림',h('small',{text:'정한 시간 동안 매시 정각쯤 알려 드려요. 이미 적은 시간은 건너뛰어요.'})),
        h('button',{type:'button',class:'sw'+(S.hourly?' on':''),'aria-label':'매시간 기록 알림',on:{click:()=>{S.hourly=!S.hourly;if(S.hourly&&B&&!demo)B.requestNoti();save();draw()}}})),
      S.hourly?h('div',{class:'set'},h('span',{text:'알림 받을 시간'}),hourSel('hFrom',S.hFrom),h('span',{text:'~',style:'flex:none'}),hourSel('hTo',S.hTo)):null,
      h('div',{class:'sec',text:'타임라인에 보일 시간'}),
      h('div',{class:'set'},h('span',null,'새벽 시간 보기',h('small',{text:'새벽 4시부터 보여요'})),h('button',{type:'button',class:'sw'+(S.early?' on':''),'aria-label':'새벽 시간 보기',on:{click:()=>{S.early=!S.early;save();render();draw()}}})),
      h('div',{class:'set'},h('span',null,'밤 시간 보기',h('small',{text:'밤 11시~새벽 2시까지 보여요'})),h('button',{type:'button',class:'sw'+(S.late?' on':''),'aria-label':'밤 시간 보기',on:{click:()=>{S.late=!S.late;save();render();draw()}}})),
      h('div',{class:'sec',text:'습관'}),
      h('div',{class:'set'},h('span',null,'습관 체크하면 데일리에도 기록',h('small',{text:'오늘 습관을 체크한 지금 시각으로 타임라인에 들어가요. 몰아서 체크하면 꺼 두세요.'})),h('button',{type:'button',class:'sw'+(S.habDaily?' on':''),'aria-label':'습관 체크하면 데일리에도 기록','aria-pressed':S.habDaily?'true':'false',on:{click:()=>{S.habDaily=!S.habDaily;save();draw();toast(S.habDaily?'습관을 체크하면 데일리에도 넣어요':'습관 체크는 습관 탭에만 남아요')}}})),
      (S.tips||[]).length?h('div',{class:'set'},h('span',null,'닫은 설명 다시 보기',h('small',{text:'×로 닫은 사용법 설명 '+S.tips.length+'개'})),h('button',{type:'button',class:'chip',text:'다시 보기',on:{click:()=>{S.tips=[];save();render();draw();toast('설명을 다시 보여 드려요')}}})):null,
      h('div',{class:'sec',text:'달력'}),
      h('div',{class:'set'},h('span',null,'공휴일·기념일 표시',h('small',{text:'설날·추석·대체공휴일, 어버이날 등 (2026~2028년)'})),hsw),
      h('div',{class:'sec',text:'일정 '+D.annivs.length}),
      D.annivs.length?D.annivs.slice().sort((a,b)=>a.date.slice(5)<b.date.slice(5)?-1:1).map(a=>h('div',{class:'set'},h('span',null,a.name,h('small',{text:annivWhen(a)})),h('button',{type:'button',class:'chip',text:'고치기',on:{click:()=>annivSheet(a.date,null,a)}}))):h('p',{text:'먼슬리 달력에서 날짜를 누르고 "+ 일정"으로 넣어요.'}),
      h('div',{class:'sec',text:'카테고리 '+S.tags.length}),tagInputs,
      h('div',{class:'sec',text:'내 기록 백업'}),h('p',{text:'할 일·루틴·일정·습관·기분·일기·타임라인을 한 파일로 저장해요. 폰을 바꿀 때 그대로 옮길 수 있어요.'}),storageLine(),
      backupBlock(),
      h('div',{class:'sec',text:'루틴 '+D.reps.length}),
      D.reps.length?D.reps.map(r=>h('div',{class:'set'},h('span',null,r.text,h('small',{text:'↻ '+repLabel(r)+(r.time?' '+tmOf(r):'')})),h('button',{type:'button',class:'chip',text:'루틴 멈추기',on:{click:()=>{stopRep(r);settingsSheet()}}}))):h('p',{text:'할 일을 길게 누르고 "루틴"을 고르면 여기에 모여요.'})].flat(Infinity).filter(x=>x!=null&&x!==false));
  };
  draw();
  sheet(h('h3',{text:'설정'}),body);
  const sh=document.querySelector('#layer .sheet');sh.dataset.set='1';sh.scrollTop=y0;
}
function delTag(i,redraw){
  const D=data(),S=D.settings,name=S.tags[i];
  const uses=o=>o.tag===i,n=D.tasks.filter(uses).length+D.reps.filter(uses).length+(D.habits||[]).filter(uses).length+(D.routines||[]).filter(r=>uses(r)||r.items.some(uses)).length+Object.values(D.ents||{}).filter(uses).length;
  const fix=o=>{if(o.tag===i)o.tag=null;else if(o.tag!=null&&o.tag>i)o.tag--};
  const ok=()=>{const u=snapAll();D.tasks.forEach(fix);D.reps.forEach(fix);Object.values(D.ents||{}).forEach(fix);(D.habits||[]).forEach(fix);(D.routines||[]).forEach(r=>{fix(r);r.items.forEach(fix)});S.tags.splice(i,1);S.tagColor.splice(i,1);
    if(st.brush==='cat:'+i)st.brush=null;else if(st.brush&&st.brush.startsWith('cat:')&&+st.brush.slice(4)>i)st.brush='cat:'+(+st.brush.slice(4)-1);
    if(st.addTag===i)st.addTag=null;else if(st.addTag!=null&&st.addTag>i)st.addTag--;save();render();settingsSheet();toast('"'+name+'" 카테고리를 지웠어요',()=>{u();if(document.querySelector('#layer .sheet'))settingsSheet()})};
  if(!n){ok();return}
  setY=setScroll();sheet(h('h3',{text:name+' 지우기'}),h('p',{text:'이 카테고리를 쓰는 할 일·루틴·습관·기록 '+n+'개는 지워지지 않고 "없음"이 돼요.'}),
    h('button',{class:'btn del',type:'button',text:'카테고리 지우기',on:{click:ok}}),h('button',{class:'btn pri',type:'button',text:'돌아가기',on:{click:()=>settingsSheet()}}));
}
// ── 끌어서 옮기기
// 할 일: 길게 누른 채 끌기 → 달력·요일 칸(날짜), 타임라인(시간), 다른 할 일(순서). 그냥 길게 누르면 고치기.
// 카테고리: ≡를 끌어서 순서 바꾸기.
const DR={on:false,kind:null,id:null,x0:0,y0:0,moved:false,timer:null,ghost:null,over:null,cat:null,until:0,scrollT:null};
function dragPoint(e){const p=e.touches&&e.touches[0]||e.changedTouches&&e.changedTouches[0]||e;return {x:p.clientX,y:p.clientY}}
function dragStart(e){
  if(e.button>0)return;
  const grip=e.target.closest('.grip');
  if(grip&&grip.closest('.ht-r[data-hab]')){const row=grip.closest('.ht-r[data-hab]');const pt=dragPoint(e);
    Object.assign(DR,{kind:'hab',cat:+row.dataset.hab,x0:pt.x,y0:pt.y,moved:false});beginDrag(pt,(data().habits[+row.dataset.hab]||{name:''}).name);if(e.type==='mousedown')e.preventDefault();return}
  if(grip){const row=grip.closest('.catrow');if(!row)return;
    const pt=dragPoint(e);Object.assign(DR,{kind:'cat',cat:+row.dataset.cat,x0:pt.x,y0:pt.y,moved:false});beginDrag(pt,row.querySelector('input').value);if(e.type==='mousedown')e.preventDefault();return}
  const el=e.target.closest('[data-tid]');
  if(!el||e.target.closest('.chip,input,textarea'))return;
  const pt=dragPoint(e);
  Object.assign(DR,{kind:'task',id:el.dataset.tid,x0:pt.x,y0:pt.y,moved:false});
  clearTimeout(DR.timer);
  DR.timer=setTimeout(()=>{const t=data().tasks.find(x=>x.id===DR.id);if(!t)return;
    try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}
    beginDrag(pt,(t.time?t.time+' ':'')+t.text);el.classList.add('dragging')},480);
}
function beginDrag(pt,label){
  DR.on=true;DR.over=null;
  const pp=document.querySelector('.pop');if(pp)pp.style.visibility='hidden'; // 말풍선 아래 날짜에도 놓을 수 있게
  DR.ghost=h('div',{class:'ghost',text:label.slice(0,30)});document.body.append(DR.ghost);moveGhost(pt);
  document.body.classList.add('is-dragging');
}
function moveGhost(pt){if(DR.ghost){DR.ghost.style.left=pt.x+'px';DR.ghost.style.top=pt.y+'px'}}
function dragMove(e){
  if(!DR.kind)return;
  const pt=dragPoint(e);
  const far=Math.abs(pt.x-DR.x0)>8||Math.abs(pt.y-DR.y0)>8;
  if(!DR.on){if(far){clearTimeout(DR.timer);DR.kind=null}return} // 끌기 전에 움직이면 그냥 스크롤
  if(e.cancelable)e.preventDefault();
  if(far)DR.moved=true;
  moveGhost(pt);
  const hit=document.elementFromPoint(pt.x,pt.y);
  let tgt=null;
  if(DR.kind==='cat')tgt=hit&&hit.closest('.catrow');
  else if(DR.kind==='hab')tgt=hit&&hit.closest('.ht-r[data-hab]');
  else{tgt=hit&&hit.closest('[data-drop]');if(tgt&&tgt.dataset.drop==='before:'+DR.id)tgt=null}
  if(DR.over!==tgt){if(DR.over)DR.over.classList.remove('drop-on');DR.over=tgt;if(tgt)tgt.classList.add('drop-on')}
  // 화면 끝으로 끌면 스크롤
  clearInterval(DR.scrollT);
  const box=DR.kind==='cat'?document.querySelector('.sheet'):null;
  const top=box?box.getBoundingClientRect().top:0,bot=box?box.getBoundingClientRect().bottom:innerHeight-70;
  const v=pt.y<top+60?-10:pt.y>bot-60?10:0;
  if(v)DR.scrollT=setInterval(()=>{box?box.scrollBy(0,v):window.scrollBy(0,v)},16);
}
function dragEnd(e){
  clearTimeout(DR.timer);clearInterval(DR.scrollT);
  if(!DR.on){DR.kind=null;return}
  const kind=DR.kind,over=DR.over,moved=DR.moved;
  if(DR.ghost)DR.ghost.remove();if(over)over.classList.remove('drop-on');
  document.querySelectorAll('.dragging').forEach(x=>x.classList.remove('dragging'));
  document.body.classList.remove('is-dragging');
  DR.on=false;DR.kind=null;DR.until=Date.now()+450; // 손 뗀 뒤 눌림(줄 긋기)으로 처리되지 않게
  if(kind==='hab'){if(over&&+over.dataset.hab!==DR.cat){const pt=dragPoint(e);const r=over.getBoundingClientRect();const H=data().habits;const it=H.splice(DR.cat,1)[0];
    let to=+over.dataset.hab;if(to>DR.cat)to--;if(pt.y>r.top+r.height/2)to++;H.splice(to,0,it);save();render();toast('습관 순서를 바꿨어요')}return}
  if(kind==='cat'){if(over&&+over.dataset.cat!==DR.cat){const pt=dragPoint(e);const r=over.getBoundingClientRect();moveTag(DR.cat,+over.dataset.cat,pt.y>r.top+r.height/2)}return}
  const t=data().tasks.find(x=>x.id===DR.id);if(!t)return;
  if(!moved||!over){const pp=document.querySelector('.pop');if(pp)pp.style.visibility='';if(!moved){closePop();editSheet(t)}return}
  dropTask(t,over);
}
function dropTask(t,over){
  const [k,v]=over.dataset.drop.split(/:(.*)/s);
  const u=snap(t);closePop();
  if(k==='day'&&isDate(v)){
    if(t.day===v)return;
    detach(t)
    setDay(t,v);save();rerender();toast(ro(md(v))+' 옮겼어요',u);return}
  if(k==='hour'){const hh=+v;if(!(hh>=0&&hh<24))return;
    if(st.tab==='daily'&&t.day!==st.day)setDay(t,st.day);
    const e0=endMin(t),len=e0!=null?e0-tMin(t.time):0; // 걸리는 시간은 그대로
    t.time=pad(hh)+':'+(t.time?t.time.slice(3):'00');setEnd(t,len?minT(tMin(t.time)+len):null);save();rerender();toast('⏰ '+tmOf(t)+' · 시간을 정했어요',u);return}
  if(k==='notime'){if(!t.time)return;t.time=null;delete t.end;save();rerender();toast('시간을 뺐어요',u);return}
  if(k==='before'){
    const list=over.closest('[data-list]');if(!list)return;
    const ids=[...list.querySelectorAll(':scope > [data-tid]')].map(x=>x.dataset.tid).filter(x=>x!==t.id);
    const at=ids.indexOf(v);if(at<0)return;ids.splice(at,0,t.id);
    if(list.dataset.list==='u'){if(t.time){t.time=null;delete t.end}if(st.tab==='daily'&&t.day!==st.day)setDay(t,st.day)}
    const D=data();ids.forEach((id,i)=>{const x=D.tasks.find(y=>y.id===id);if(x)x.ord=i});
    save();rerender();toast('순서를 바꿨어요',u)}
}
// 카테고리 순서 바꾸기: 할 일·반복에 붙은 카테고리 번호도 같이 옮김
function moveTag(from,to,after){
  const D=data(),S=D.settings,n=S.tags.length;
  const order=[...Array(n).keys()].filter(i=>i!==from);
  let at=order.indexOf(to)+(after?1:0);order.splice(at,0,from);
  const newOf=[];order.forEach((old,i)=>newOf[old]=i);
  S.tags=order.map(o=>S.tags[o]);S.tagColor=order.map(o=>S.tagColor[o]);
  const fix=o=>{if(o.tag!=null&&o.tag<n)o.tag=newOf[o.tag]};
  D.tasks.forEach(fix);D.reps.forEach(fix);Object.values(D.ents||{}).forEach(fix);(D.habits||[]).forEach(fix);(D.routines||[]).forEach(r=>{fix(r);r.items.forEach(fix)});
  if(st.brush&&st.brush.startsWith('cat:')){const b=+st.brush.slice(4);if(b<n)st.brush='cat:'+newOf[b]}
  if(st.addTag!=null&&st.addTag<n)st.addTag=newOf[st.addTag];
  save();render();settingsSheet();toast('카테고리 순서를 바꿨어요');
}
document.addEventListener('touchstart',dragStart,{passive:true});
document.addEventListener('touchmove',dragMove,{passive:false});
document.addEventListener('touchend',dragEnd);
document.addEventListener('touchcancel',dragEnd);
document.addEventListener('mousedown',e=>{if(e.button===0)dragStart(e)});
document.addEventListener('mousemove',e=>{if(DR.kind)dragMove(e)});
document.addEventListener('mouseup',e=>{if(DR.kind)dragEnd(e)});
document.addEventListener('click',e=>{if(Date.now()<DR.until){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-tid]')&&(DR.on||Date.now()<DR.until))e.preventDefault()});

// ── 10분 칸: 직접 쓰기(쭉 쓸고 적기) / 할 일·카테고리로 칠하기 / 칠한 칸 누르면 고치기
const PT={on:false,mode:null,day:null,val:null,a:0,b:0,moved:false,cat:null};
function cellAt(e){const p=e.touches?e.touches[0]:e;const el=document.elementFromPoint(p.clientX,p.clientY);return el&&el.closest('.tt-g .cell')}
function setSlot(slot){
  const D=data();if(!(slot>=0&&slot<SLOTS))return null;
  D.logs[PT.day]=D.logs[PT.day]||{};const L=D.logs[PT.day];
  if(PT.mode==='erase'){
    const it=logItem(L[slot]);
    if(PT.all||(PT.qt!=null?(it&&it.kind==='e'&&it.text===PT.qt):PT.cat!=null?(it&&it.kind==='e'&&it.tag===PT.cat):L[slot]===PT.val))delete L[slot];
    return null}
  L[slot]=PT.val;return logItem(PT.val);
}
function paintCell(el){
  if(!el||!el.dataset.slot)return;
  const it=setSlot(+el.dataset.slot);
  el.className=el.className.replace(/ c\d| cn/g,'')+(it?' '+itemCls(it):'');
}
// 칠할 것 정하기 (처음 누른 칸 기준: 이미 같은 걸로 칠해져 있으면 지우기)
function prepBrush(day,slot){
  PT.day=day;PT.cat=null;PT.qt=null;PT.a=PT.b=slot;
  const L=(data().logs||{})[day]||{};
  if(st.brush==null){PT.mode='sel';return true}
  if(st.brush==='erase'){PT.mode='erase';PT.all=true;PT.val=null;return true}
  PT.all=false;
  if(st.brush.startsWith('cat:')){
    const i=+st.brush.slice(4);PT.cat=i;const it=logItem(L[slot]);
    if(it&&it.kind==='e'&&it.tag===i)PT.mode='erase';
    else{PT.mode='paint';const id=uid();ents()[id]={text:tagName(i),tag:i};PT.val='e:'+id}
  }else{if(!data().tasks.some(t=>t.id===st.brush)){st.brush=null;PT.mode='sel';return true}PT.val=st.brush;PT.mode=L[slot]===st.brush?'erase':'paint'}
  return true;
}
// 칠한 칸이 지금 고른 칠하기와 같은 것인지
function sameBrush(v){if(!st.brush)return false;if(st.brush.startsWith('cat:')){const it=logItem(v);return !!(it&&it.kind==='e'&&it.tag===+st.brush.slice(4))}return v===st.brush}
// 처음 칸~끝 칸 한 번에
function applyRange(day,lo,hi){
  prepBrush(day,lo);
  if(PT.mode==='sel'){const L=(data().logs||{})[day]||{};render();if(lo===hi&&L[lo])editRun(day,lo);else writeSheet(day,lo,hi);return}
  for(let n=lo;n<=hi;n++)setSlot(n);
  finishPaint();
  toast(slotT(lo)+'~'+slotT(hi+1)+(PT.mode==='erase'?' 지웠어요':' 칠했어요'));
}
// 짧게 톡: 첫 칸 고르기 → 끝 칸 톡
function tapCell(el){
  const tt=el.closest('.tt');if(!tt)return;
  const day=tt.dataset.day,slot=+el.dataset.slot,L=(data().logs||{})[day]||{};
  if(st.anc&&st.anc.day===day){const a=st.anc.slot;st.anc=null;applyRange(day,Math.min(a,slot),Math.max(a,slot));return}
  if(L[slot]&&st.brush!=='erase'&&(st.brush==null||!sameBrush(L[slot]))){editRun(day,slot);return}
  if(st.brush==='erase'&&L[slot]){applyRange(day,slot,slot);return} // 지우개는 한 번 톡으로 그 칸 지우기 (여러 칸은 끌거나 빈 칸부터 눌러요)
  st.anc={day,slot};render();
  try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
}
function markPick(){const lo=Math.min(PT.a,PT.b),hi=Math.max(PT.a,PT.b);
  document.querySelectorAll('.tt .cell').forEach(c=>{const n=+c.dataset.slot;c.classList.toggle('pick',n>=lo&&n<=hi)})}
const PH={el:null,x:0,y:0,timer:null};
function paintBegin(el){
  const tt=el.closest('.tt');if(!tt)return false;
  st.anc=null;document.querySelectorAll('.cell.anc').forEach(c=>c.classList.remove('anc'));
  prepBrush(tt.dataset.day,+el.dataset.slot);PT.on=true;PT.moved=false;
  if(PT.mode==='sel'){markPick();return true}
  paintCell(el);return true;
}
let pGhost=null;
function showPGhost(p){
  if(!pGhost){pGhost=h('div',{class:'ghost pg'});document.body.append(pGhost)}
  const lo=Math.min(PT.a,PT.b),hi=Math.max(PT.a,PT.b);
  const nm=PT.mode==='sel'?'칠하고 적기':PT.mode==='erase'?'지우기':(logItem(PT.val)||{text:''}).text.slice(0,10);
  pGhost.textContent='↕ '+nm+' '+slotT(lo)+'~'+slotT(hi+1);
  pGhost.style.left=p.x+'px';pGhost.style.top=p.y+'px';
}
function paintStart(e){
  const el=e.target.closest('.tt-g .cell');if(!el)return;
  if(e.type==='mousedown'){if(e.cancelable)e.preventDefault();const tt=el.closest('.tt'),L=tt?((data().logs||{})[tt.dataset.day]||{}):{},v=L[+el.dataset.slot];if(tt&&v&&st.brush&&st.brush!=='erase'&&!sameBrush(v)){editRun(tt.dataset.day,+el.dataset.slot);return}paintBegin(el);return}
  // 손가락: 0.35초 가만히 누르고 있으면 칠하기 시작, 그 전에 움직이면 그냥 스크롤
  const p=e.touches[0];clearTimeout(PH.timer);
  Object.assign(PH,{el,x:p.clientX,y:p.clientY});
  PH.timer=setTimeout(()=>{const t=PH.el;if(!t)return;PH.el=null;try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}if(paintBegin(t)){t.classList.add('hold');document.body.classList.add('painting');showPGhost({x:PH.x,y:PH.y})}},350);
}
function paintMove(e){
  if(PH.el&&e.touches){const p=e.touches[0];if(Math.abs(p.clientX-PH.x)>8||Math.abs(p.clientY-PH.y)>8){clearTimeout(PH.timer);PH.el=null}return}
  if(!PT.on)return;if(e.cancelable)e.preventDefault();
  const el=cellAt(e);if(!el)return;
  const n=+el.dataset.slot;if(n!==PT.b){PT.moved=true;PT.b=n}
  if(PT.mode==='sel')markPick();else paintCell(el);
  if(e.touches)showPGhost({x:e.touches[0].clientX,y:e.touches[0].clientY});
}
function paintEnd(){
  if(PH.el){ // 짧게 톡: 첫 칸 → 끝 칸
    clearTimeout(PH.timer);const el=PH.el;PH.el=null;tapCell(el);return}
  document.querySelectorAll('.cell.hold').forEach(c=>c.classList.remove('hold'));
  document.body.classList.remove('painting');if(pGhost){pGhost.remove();pGhost=null}
  if(!PT.on)return;PT.on=false;finishPaint();
}
function finishPaint(){
  const D=data();
  if(PT.mode==='sel'){
    document.querySelectorAll('.tt .cell.pick').forEach(c=>c.classList.remove('pick'));
    const lo=Math.min(PT.a,PT.b),hi=Math.max(PT.a,PT.b),L=(D.logs||{})[PT.day]||{};
    if(lo===hi&&L[lo])editRun(PT.day,lo);else writeSheet(PT.day,lo,hi);
    return}
  // 할 일로 칠하면 그 일은 한 것으로 (줄 긋기)
  if(PT.mode==='paint'&&PT.val&&!PT.val.startsWith('e:')&&slotPast(PT.day,Math.min(PT.a,PT.b))){const t=D.tasks.find(x=>x.id===PT.val);if(t&&!t.done){t.done=true;t.doneAt=PT.day;t.autoDone=true}}
  if(D.logs[PT.day]&&!Object.keys(D.logs[PT.day]).length)delete D.logs[PT.day];
  if(PT.mode==='erase')undoAutoDone();
  pruneEnts();save();render();
}
// 칠해서 저절로 완료된 할 일은, 칠한 칸을 모두 지우면 다시 안 한 일로 (사용자 의견: 실수로 칠했다 지워도 완료가 남던 문제)
function undoAutoDone(){const D=data(),used=new Set();for(const d in D.logs)for(const k in D.logs[d])used.add(D.logs[d][k]);
  for(const t of D.tasks)if(t.autoDone&&t.done&&!used.has(t.id)){t.done=false;t.doneAt=null;delete t.autoDone}}
// 어디에도 안 쓰는 직접 쓴 기록은 지움
function pruneEnts(){const D=data(),used=new Set();for(const d in D.logs)for(const k in D.logs[d]){const v=D.logs[d][k];if(v.startsWith('e:'))used.add(v.slice(2))}
  for(const id in ents())if(!used.has(id))delete ents()[id]}
// 쭉 쓴 칸에 무엇을 했는지 적기 (다이어리처럼)
function writeSheet(day,lo,hi,entId){
  const e=entId?ents()[entId]:null;
  const ti=h('input',{id:'wTxt',maxlength:'30',placeholder:'예: 아침밥, 출근, 독서'});ti.value=e?e.text:'';
  let tag=e?e.tag:null;
  const tagRow=h('div',{class:'chips',style:'padding-left:0'});
  const drawT=()=>tagRow.replaceChildren(...[null,...tagIdx()].map(i=>h('button',{type:'button',class:'chip'+(tag===i?' on':''),on:{click:()=>{tag=i;drawT()}}},i==null?'없음':[h('i',{class:'c'+colOf(i)}),tagName(i)])));
  drawT();
  // 카테고리를 직접 안 골랐으면, 전에 같은 글로 적은 기록·할 일의 카테고리를 미리 골라 둠 (바꿀 수 있어요)
  let tagPicked=!!e;tagRow.addEventListener('click',()=>{tagPicked=true});
  ti.addEventListener('input',()=>{if(tagPicked)return;const k=ti.value.replace(/\s+/g,'').toLowerCase();if(!k)return;let f=null;
    for(const x of [...Object.values(ents()),...data().tasks])if(x&&Number.isInteger(x.tag)&&x.tag<data().settings.tags.length&&String(x.text||'').replace(/\s+/g,'').toLowerCase()===k)f=x.tag;
    if(f!=null&&f!==tag){tag=f;drawT()}});
  const go=()=>{let v=ti.value.trim().slice(0,30);if(!v&&tag!=null)v=tagName(tag);if(!v){toast('무엇을 했는지 적어 주세요');return}
    const D=data();
    if(!entId){const tk=D.tasks.find(x=>x.day===day&&x.text.trim().toLowerCase()===v.toLowerCase());
      if(tk){D.logs[day]=D.logs[day]||{};for(let n=lo;n<=hi;n++)D.logs[day][n]=tk.id;if(!tk.done&&slotPast(day,lo)){tk.done=true;tk.doneAt=day;tk.autoDone=true}
        pruneEnts();save();close();render();toast(slotT(lo)+'~'+slotT(hi+1)+' '+tk.text+' (계획한 일로 칠했어요)');return}}
    const id=entId||uid();ents()[id]={text:v,tag:tag==null?null:tag};
    D.logs[day]=D.logs[day]||{};for(let n=lo;n<=hi;n++)D.logs[day][n]='e:'+id;
    pruneEnts();save();close();render();toast(slotT(lo)+'~'+slotT(hi+1)+' '+v)};
  ti.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&!ev.isComposing)go()});
  const close=sheet(h('h3',{text:md(day)+' '+(lo>=144?'다음날 ':'')+slotT(lo)+' ~ '+slotT(hi+1)}),h('p',{text:(hi-lo+1)*10+'분 동안 무엇을 했나요?'}),ti,
    h('div',{class:'sec',text:'카테고리 (색)'}),tagRow,
    h('button',{class:'btn pri',type:'button',text:'저장',on:{click:go}}),
    e?h('button',{class:'btn del',type:'button',text:'이 기록 지우기',on:{click:()=>{const u=snapAll(),L=data().logs[day]||{};for(let n=lo;n<=hi;n++)if(L[n]==='e:'+entId)delete L[n];
      if(!Object.keys(L).length)delete data().logs[day];pruneEnts();save();close();render();toast('지웠어요',u)}}}):null);
  if(!e)setTimeout(()=>ti.focus(),60);
}
// 칠한 칸 누르기: 직접 쓴 기록은 고치기, 할 일로 칠한 칸은 지우기·고치기
function editRun(day,slot){
  const L=data().logs[day]||{};const v=L[slot];const it=logItem(v);if(!it)return;
  const [a,b]=runOf(L,slot);
  if(it.kind==='e'){writeSheet(day,a,b,it.id);return}
  const close=sheet(h('h3',{text:it.text}),h('p',{text:slotT(a)+' ~ '+slotT(b+1)+' ('+(b-a+1)*10+'분) 동안 했어요'}),
    h('button',{class:'btn del',type:'button',text:'이 시간 지우기',on:{click:()=>{const u=snapAll();for(let n=a;n<=b;n++)delete L[n];if(!Object.keys(L).length)delete data().logs[day];undoAutoDone();save();close();render();toast('지웠어요',u)}}}),
    h('button',{class:'btn',type:'button',text:'할 일 고치기',on:{click:()=>{close();editSheet(it.t)}}}));
}
document.addEventListener('touchstart',paintStart,{passive:true});
document.addEventListener('touchmove',paintMove,{passive:false});
document.addEventListener('touchend',paintEnd);
document.addEventListener('touchcancel',paintEnd);
document.addEventListener('mousedown',e=>{if(e.button===0&&!('ontouchstart' in window))paintStart(e)});
document.addEventListener('mousemove',e=>{if(PT.on)paintMove(e)});
document.addEventListener('mouseup',paintEnd);

// ── 백업: 백업 파일로 저장·백업 불러오기 (폰을 바꿀 때)
function cntTxt(o){const n=k=>Object.keys(o[k]||{}).length;const p=[['할 일',(o.tasks||[]).length],['루틴',(o.reps||[]).length],['일정',(o.annivs||[]).length],['묶음',(o.routines||[]).length],['습관',(o.habits||[]).length],['기분',n('mood')],['일기',n('diary')],['타임라인',n('logs')+'일']].filter(x=>x[1]&&x[1]!=='0일');
  return p.length?p.map(x=>x[0]+' '+x[1]+(String(x[1]).endsWith('일')?'':'개')).join(', '):'기록 없음'}
// 백업 잠금: 비밀번호로 암호화 (PBKDF2-SHA256 60만 번 + AES-GCM, 7개 앱 같은 방식 · 폰 안에서만 처리)
// 파일에 반복 횟수를 it 칸으로 적어요. it 칸이 없는 옛 백업은 예전 값(20만 번)으로 열어요.
const LOCK=(()=>{
  const IT=600000,OLD=200000;
  const ok=()=>!!(window.crypto&&crypto.subtle&&crypto.getRandomValues&&window.TextEncoder);
  const b64=u=>{let t='';for(let i=0;i<u.length;i+=0x8000)t+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(t)};
  const unb64=t=>{const b=atob(String(t||'')),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
  const key=(pw,salt,it)=>crypto.subtle.importKey('raw',new TextEncoder().encode(String(pw)),'PBKDF2',false,['deriveKey']).then(k=>crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']));
  const seal=(text,pw)=>{const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    return key(pw,salt,IT).then(k=>crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(text))).then(ct=>({v:1,it:IT,s:b64(salt),i:b64(iv),d:b64(new Uint8Array(ct))}))};
  const open=(o,pw)=>{if(!o||typeof o.s!=='string'||typeof o.i!=='string'||typeof o.d!=='string')return Promise.reject(0);
    const it=o.it==null?OLD:o.it;if(!Number.isInteger(it)||it<100000||it>1000000)return Promise.reject(0);
    return key(pw,unb64(o.s),it).then(k=>crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(o.i)},k,unb64(o.d))).then(pt=>new TextDecoder().decode(pt))};
  return {ok,seal,open};
})();
const PW_HINT='비밀번호 (선택, 8글자 이상)';
// 새로 잠글 비밀번호 확인: 8글자 이상, 숫자만이면 한 번 더 확인 (막지는 않아요)
let pwNumOk='';
function pwCheck(v){
  if(v.length<8){toast('비밀번호는 8글자 이상으로 해 주세요');return false}
  if(/^\d+$/.test(v)&&pwNumOk!==v){pwNumOk=v;toast('숫자만 쓴 비밀번호는 알아내기 쉬워요. 글자를 섞어 주세요. 그래도 쓰려면 한 번 더 눌러 주세요');return false}
  return true}
function backupPlain(){return JSON.stringify({app:'dumpu',v:1,at:new Date().toISOString(),data:real})}
function backupCode(plain,v){if(!v)return Promise.resolve(plain);if(!pwCheck(v))return Promise.reject('short');
  return LOCK.seal(plain,v).then(o=>'DUMPU2L:'+JSON.stringify(o),()=>{toast('이 폰에서는 잠글 수 없어요. 비밀번호 칸을 비우면 잠그지 않고 저장돼요');throw 'lock'})}
// 백업 파일 저장 (앱은 저장 위치 고르기, 웹은 다운로드)
function backupFile(c,locked,onDone){
  const fname='dumpu-backup-'+todayS()+'.json';
  window.__bkDone=(ok,why)=>{if(ok){window.__bakMark&&window.__bakMark();onDone&&onDone();toast((locked?'잠근 ':'')+'백업 파일을 저장했어요. 새 폰에서는 "백업 불러오기"로 넣으면 돼요')}else if(why!=='cancel')toast('백업 파일을 저장하지 못했어요. 다시 해 주세요')};
  if(B&&B.backupSave){B.backupSave(fname,c);return}
  try{const url=URL.createObjectURL(new Blob([c],{type:'application/json'}));const a=h('a',{href:url,download:fname});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
    onDone&&onDone();toast((locked?'잠근 ':'')+'백업 파일을 저장했어요 (다운로드 폴더)')}catch(e){toast('이 브라우저에서는 파일로 저장이 안 돼요. "다른 방법"의 글로 복사하기를 써 주세요')}}
// 설정·정보 창에 바로 들어가는 백업 칸 (비밀번호 칸 + 저장·불러오기, 두 번째 창 없이)
function backupBlock(after){
  const pw=LOCK.ok()?h('input',{type:'password',maxlength:'40',autocomplete:'new-password',placeholder:PW_HINT,'aria-label':PW_HINT}):null;
  const saveNow=()=>{if(demo){toast('예시 화면에서는 백업할 수 없어요. 예시를 닫은 뒤 해 주세요');return}
    const v=pw?pw.value:'';backupCode(backupPlain(),v).then(c=>backupFile(c,!!v,()=>{if(pw)pw.value='';after&&after()}),()=>{})};
  return [h('p',{class:'hint',style:'margin:4px 0 0',text:'일기·기분이 들어 있어서 비밀번호로 잠가 두면 안전해요. 비밀번호를 잊으면 열 수 없어요. 잠근 백업을 불러올 때도 이 칸에 넣어요.'}),pw,
    h('div',{class:'two'},h('button',{class:'btn pri',style:'margin:0',type:'button',text:'백업 파일로 저장',on:{click:saveNow}}),
      h('button',{class:'btn',style:'margin:0',type:'button',text:'백업 불러오기',on:{click:()=>{const v=pw?pw.value:'';after&&after();importSheet(v)}}})),
    h('button',{class:'btn',type:'button',text:'다른 방법 (글로 복사 · 카톡으로 보내기)',on:{click:()=>{const v=pw?pw.value:'';after&&after();backupSaveClick(v)}}})];
}
function exportSheet(pre){
  const plain=backupPlain();
  const pw=LOCK.ok()?h('input',{type:'password',id:'expPw',maxlength:'40',autocomplete:'new-password',placeholder:PW_HINT,'aria-label':PW_HINT}):null;
  if(pw&&pre)pw.value=pre;
  // 비밀번호를 넣었으면 잠근 글, 비었으면 그냥 글
  const code=()=>backupCode(plain,pw?pw.value:'');
  let close;
  const saveFile=()=>code().then(c=>backupFile(c,c!==plain,()=>{if(close)close()}),()=>{});
  const copy=()=>code().then(c=>{
    const fb=()=>{const ta=h('textarea',{readonly:'readonly',class:'code',rows:'4'});ta.value=c;close&&document.querySelector('.sheet').append(ta);ta.focus();ta.select();toast('글을 모두 골라 뒀어요. 길게 눌러 복사해 주세요')};
    try{navigator.clipboard.writeText(c).then(()=>toast(c===plain?'복사했어요 (잠그지 않은 글이에요)':'잠근 백업을 복사했어요'),fb)}catch(e){fb()}},()=>{});
  close=sheet(h('h3',{text:'백업 파일로 저장'}),
    h('p',{text:'들어 있는 기록: '+cntTxt(real)+'. 폰을 바꿀 때 이 파일을 새 폰으로 옮긴 뒤 "백업 불러오기"로 넣으면 그대로 옮겨져요.'}),
    pw?[h('p',{class:'hint',style:'margin:8px 0 0',text:'🔒 일기·기분이 들어 있어서 잠가 두면 안전해요. 비밀번호를 잊으면 열 수 없어요.'}),pw]:null,
    h('button',{class:'btn pri',type:'button',text:'백업 파일로 저장',on:{click:saveFile}}),
    h('button',{class:'btn',type:'button',text:'글로 복사하기 (카톡·메모에 붙여 두기)',on:{click:copy}}),
    B&&B.share?h('button',{class:'btn',type:'button',text:'카톡·메모로 보내기',on:{click:()=>code().then(c=>{if(c.length>200000){toast('기록이 많아서 메시지로 보낼 수 없어요. 백업 파일로 저장해 주세요');return}B.share(c)},()=>{})}}):
      navigator.share?h('button',{class:'btn',type:'button',text:'카톡·메모로 보내기',on:{click:()=>code().then(c=>navigator.share({title:'덤푸 백업',text:c}).catch(()=>{}),()=>{})}}):null);
}
function backupSaveClick(pre){if(demo){toast('예시 화면에서는 백업할 수 없어요. 예시를 닫은 뒤 해 주세요');return}exportSheet(typeof pre==='string'?pre:'')}
function cleanStr(x,n){return typeof x==='string'?x.slice(0,n):''}
function importData(o){
  if(!o||o.app!=='dumpu'||!o.data||typeof o.data!=='object')throw 0;
  const d=o.data,out=blank();
  const okId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,40}$/.test(x)&&!(x in {})&&x!=='prototype'; // 예약된 이름은 받지 않아요
  if(!Array.isArray(d.tasks)||d.tasks.length>20000)throw 0;
  for(const t of d.tasks){if(!t||!okId(t.id))continue;
    const text=cleanStr(t.text,200).trim();if(!text)continue;
    out.tasks.push({id:t.id,text,tag:Number.isInteger(t.tag)&&t.tag>=0&&t.tag<8?t.tag:null,rep:okId(t.rep)?t.rep:null,
      month:typeof t.month==='string'&&/^\d{4}-\d\d$/.test(t.month)?t.month:mkOf(todayS()),week:Number.isInteger(t.week)&&t.week>=0&&t.week<6?t.week:null,
      day:isDate(t.day)?t.day:null,time:isTime(t.time)?t.time:null,end:endMin(t)!=null?t.end:undefined,done:t.done===true,doneAt:t.done===true?(isDate(t.doneAt)?t.doneAt:(isDate(t.day)?t.day:todayS())):null,
      ord:Number.isFinite(t.ord)?t.ord:undefined,src:['d','m','w'].includes(t.src)?t.src:undefined,fromRep:okId(t.fromRep)?t.fromRep:undefined,rt:okId(t.rt)?t.rt:undefined,ra:isDate(t.ra)?t.ra:undefined,autoDone:t.autoDone===true&&t.done===true?true:undefined,memo:cleanStr(t.memo,500).trim()||undefined,subs:cleanSubs(t.subs),hab:okId(t.hab)?t.hab:undefined})}
  for(const r of (Array.isArray(d.reps)?d.reps:[]).slice(0,500)){if(!r||!okId(r.id))continue;
    const text=cleanStr(r.text,200).trim();if(!text||(r.type!=='week'&&r.type!=='month'&&r.type!=='nthM'))continue;
    const dows=Array.isArray(r.dows)?[...new Set(r.dows.filter(x=>Number.isInteger(x)&&x>=0&&x<7))]:Number.isInteger(r.dow)&&r.dow>=0&&r.dow<7?[r.dow]:[]; // 옛 버전: 요일 하나(dow)
    if(r.type==='week'&&!dows.length)continue;
    out.reps.push({id:r.id,text,tag:Number.isInteger(r.tag)&&r.tag>=0&&r.tag<8?r.tag:null,type:r.type,dows,n:r.type==='nthM'?(r.n===-1||(Number.isInteger(r.n)&&r.n>=1&&r.n<=5)?r.n:1):undefined,w:r.type==='nthM'&&Number.isInteger(r.w)&&r.w>=0&&r.w<7?r.w:undefined,dom:Number.isInteger(r.dom)&&r.dom>=1&&r.dom<=31?r.dom:1,
      time:isTime(r.time)?r.time:null,end:endMin(r)!=null?r.end:undefined,start:isDate(r.start)?r.start:todayS(),skip:(Array.isArray(r.skip)?r.skip:[]).filter(isDate).slice(-2000)})}
  for(const a of (Array.isArray(d.annivs)?d.annivs:[]).slice(0,500)){if(!a||!okId(a.id)||!isDate(a.date))continue;
    const name=cleanStr(a.name,20).trim();if(!name)continue;
    const x={id:a.id,name,date:a.date,yearly:a.yearly!==false};
    const r=a.rule;
    if(r&&typeof r==='object'&&['once','week','month','nthM','year','nthY','lunar'].includes(r.k)){const y={k:r.k};const I=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
      if(r.k==='week'){y.dows=Array.isArray(r.dows)?[...new Set(r.dows.filter(v=>I(v,0,6)))]:[];if(!y.dows.length)y.dows=[dowOf(a.date)]}
      if(r.k==='month')y.dom=I(r.dom,1,31)?r.dom:+a.date.slice(8);
      if(r.k==='nthM'||r.k==='nthY'){y.n=r.n===-1||I(r.n,1,5)?r.n:1;y.w=I(r.w,0,6)?r.w:dowOf(a.date)}
      if(r.k==='nthY')y.m=I(r.m,1,12)?r.m:+a.date.slice(5,7);
      if(r.k==='lunar'){if(I(r.lm,1,12)&&I(r.ld,1,30)){y.lm=r.lm;y.ld=r.ld}else y.k='year'}
      x.rule=y}
    if(a.lunar===true&&Number.isInteger(a.lm)&&a.lm>=1&&a.lm<=12&&Number.isInteger(a.ld)&&a.ld>=1&&a.ld<=30){x.lunar=true;x.lm=a.lm;x.ld=a.ld}
    out.annivs.push(x)}
  for(const a of (Array.isArray(d.aways)?d.aways:[]).slice(0,300)){if(!a||!okId(a.id)||!isDate(a.from)||!isDate(a.to)||a.from>a.to)continue;const name=cleanStr(a.name,8).trim();if(name)out.aways.push({id:a.id,name,from:a.from,to:a.to})}
  for(const r of (Array.isArray(d.routines)?d.routines:[]).slice(0,20)){if(!r||!okId(r.id)||!Array.isArray(r.items))continue;
    const name=cleanStr(r.name,12).trim()||'내 묶음';
    const okTg=v=>Number.isInteger(v)&&v>=0&&v<8?v:null;
    const items=r.items.slice(0,30).map(x=>x&&typeof x==='object'?{text:cleanStr(x.text,200).trim(),time:isTime(x.time)?x.time:null,end:endMin(x)!=null?x.end:undefined,tag:okTg(x.tag)}:null).filter(x=>x&&x.text);
    const dw=Array.isArray(r.dows)?[...new Set(r.dows.filter(v=>Number.isInteger(v)&&v>=0&&v<7))].sort():[];
    if(items.length)out.routines.push({id:r.id,name,tag:okTg(r.tag),dows:dw.length?dw:null,noTime:r.noTime===true,items})}
  if(d.mood&&typeof d.mood==='object'&&!Array.isArray(d.mood)){for(const k in d.mood){if(isDate(k)&&MOODS.includes(d.mood[k]))out.mood[k]=d.mood[k]}}
  if(d.diary&&typeof d.diary==='object'&&!Array.isArray(d.diary)){let n=0;for(const k in d.diary){if(!isDate(k)||++n>20000)continue;const v=cleanStr(d.diary[k],200).trim();if(v)out.diary[k]=v}}
  if(d.logs&&typeof d.logs==='object'&&!Array.isArray(d.logs)){let n=0;
    for(const day in d.logs){if(!isDate(day)||++n>5000)continue;const v=d.logs[day];if(!v||typeof v!=='object')continue;const o={};
      for(const k in v){const i=+k,x=v[k];if(Number.isInteger(i)&&i>=0&&i<162&&typeof x==='string'&&(okId(x)||(/^e:/.test(x)&&okId(x.slice(2)))))o[i]=x}if(Object.keys(o).length)out.logs[day]=o}}
  if(d.ents&&typeof d.ents==='object'&&!Array.isArray(d.ents)){let n=0;
    for(const id in d.ents){if(!okId(id)||++n>50000)continue;const e=d.ents[id];if(!e)continue;const text=cleanStr(e.text,30).trim();if(!text)continue;
      out.ents[id]={text,tag:Number.isInteger(e.tag)&&e.tag>=0&&e.tag<8?e.tag:null}}}
  for(const day in out.logs){const o=out.logs[day];for(const k in o)if(o[k].startsWith('e:')&&!Object.hasOwn(out.ents,o[k].slice(2)))delete o[k];if(!Object.keys(o).length)delete out.logs[day]}
  for(const x of (Array.isArray(d.habits)?d.habits:[]).slice(0,100)){if(!x||!okId(x.id))continue;const name=cleanStr(x.name,20).trim();if(!name)continue;
    const dw=Array.isArray(x.dows)?[...new Set(x.dows.filter(v=>Number.isInteger(v)&&v>=0&&v<7))].sort():[];
    const okIcon=typeof x.icon==='string'&&ICON_SETS.some(([,v])=>iconsOf(v).includes(x.icon));
    const ps=(Array.isArray(x.pauses)?x.pauses:[]).filter(p=>p&&isDate(p.a)&&isDate(p.b)).slice(0,50).map(p=>p.a<=p.b?{a:p.a,b:p.b}:{a:p.b,b:p.a});
    out.habits.push({id:x.id,arch:x.arch===true,time:isTime(x.time)?x.time:null,pauses:ps.length?ps:null,name,tag:Number.isInteger(x.tag)&&x.tag>=0&&x.tag<8?x.tag:null,dows:dw.length&&dw.length<7?dw:null,since:isDate(x.since)?x.since:undefined,icon:okIcon?x.icon:null,goal:Number.isInteger(x.goal)&&x.goal>=1&&x.goal<=7?x.goal:null})}
  if(d.hchk&&typeof d.hchk==='object'&&!Array.isArray(d.hchk)){const ids=new Set(out.habits.map(x=>x.id));let n=0;
    for(const k in d.hchk){if(!isDate(k)||++n>20000||!Array.isArray(d.hchk[k]))continue;const a=[...new Set(d.hchk[k].filter(v=>ids.has(v)))];if(a.length)out.hchk[k]=a}}
  if(d.hnote&&typeof d.hnote==='object'&&!Array.isArray(d.hnote)){const ids=new Set(out.habits.map(x=>x.id));let n=0;
    for(const k in d.hnote){if(!isDate(k)||++n>20000)continue;const v=d.hnote[k];if(!v||typeof v!=='object')continue;const o={};
      for(const id in v){if(ids.has(id)){const t=cleanStr(v[id],40).trim();if(t)o[id]=t}}if(Object.keys(o).length)out.hnote[k]=o}}
  const S=d.settings||{};
  out.settings.alarm=S.alarm===true;out.settings.theme=['auto','light','dark'].includes(S.theme)&&S.thLight2?S.theme:'light';out.settings.thLight=true;out.settings.thLight2=true;/* 기본 밝게(12/21), 예전 기본 auto는 한 번만 밝게 */out.settings.font=[1,1.15,1.3].includes(S.font)?S.font:1;out.settings.time=isTime(S.time)?S.time:'08:00';out.settings.hol=S.hol!==false;out.settings.early=S.early===true;out.settings.late=S.late===true;out.settings.palV=2;out.settings.remind=[-1,0,10,30,60].includes(S.remind)?S.remind:10;out.settings.hourly=S.hourly===true;out.settings.habDaily=S.habDaily===true;out.settings.tips=Array.isArray(S.tips)?[...new Set(S.tips.filter(x=>['dadd','tline','htab'].includes(x)))]:[];out.settings.hFrom=Number.isInteger(S.hFrom)&&S.hFrom>=0&&S.hFrom<24?S.hFrom:9;out.settings.hTo=Number.isInteger(S.hTo)&&S.hTo>=0&&S.hTo<24?S.hTo:22;
  if(Array.isArray(S.tags)&&S.tags.length){const seen=new Set();out.settings.tags=S.tags.slice(0,8).map((x,i)=>{let v=cleanStr(x,8).trim()||('카테고리'+(i+1)),q=2;const b=v.slice(0,7);while(seen.has(v))v=b+q++;seen.add(v);return v})}
  out.settings.tagColor=out.settings.tags.map((_,i)=>Array.isArray(S.tagColor)&&Number.isInteger(S.tagColor[i])&&S.tagColor[i]>=0&&S.tagColor[i]<8?S.tagColor[i]:i%8);
  if(S.palV!==2){const MAP=[4,3,1,6,5,2,3,7];out.settings.tagColor=out.settings.tagColor.map(o=>MAP[o])}
  const nT=out.settings.tags.length;out.tasks.forEach(t=>{if(t.tag!=null&&t.tag>=nT)t.tag=null});Object.values(out.ents).forEach(e=>{if(e.tag!=null&&e.tag>=nT)e.tag=null});out.habits.forEach(e=>{if(e.tag!=null&&e.tag>=nT)e.tag=null});out.routines.forEach(r=>[r,...r.items].forEach(e=>{if(e.tag!=null&&e.tag>=nT)e.tag=null}));out.reps.forEach(r=>{if(r.tag!=null&&r.tag>=nT)r.tag=null});
  return out;
}
/* 백업 파일을 골랐는데 못 읽음: 너무 큼(크기 모르면 -1) · 읽기 실패. 고르기 취소(__bkOpened(null,'cancel'))와 구분. 앱(네이티브)도 같은 한도(15MB) */
const BK_MAX=15000000;
function bkOpenFail(kind,bytes){const b=+bytes||0;
  if(kind==='big')toast('백업 파일이 너무 커요'+(b>0?' ('+(b/1e6).toFixed(1)+'MB)':'')+'. '+(BK_MAX/1e6)+'MB까지 불러올 수 있어요');
  else toast('백업 파일을 읽지 못했어요. 다시 골라 주세요')}
// 백업 합치기: 지금 기록은 그대로 두고, 백업에만 있는 것을 더해요 (같은 것이 서로 다르면 지금 기록을 남겨요)
function mergeBackup(cur,inc){
  const o=JSON.parse(JSON.stringify(cur)),nz=x=>String(x||'').replace(/\s+/g,'').toLowerCase(),J=JSON.stringify,c={add:0,diary:0};
  // 카테고리는 이름으로 맞춰요
  const S=o.settings,tm=(inc.settings.tags||[]).map((n,i)=>{let k=S.tags.findIndex(x=>nz(x)===nz(n));
    const used=[inc.tasks,inc.reps,inc.habits,inc.routines,Object.values(inc.ents)].some(a=>a.some(x=>x.tag===i||(x.items||[]).some(y=>y.tag===i)));
    if(k<0&&used&&S.tags.length<8){k=S.tags.push(n)-1;S.tagColor[k]=inc.settings.tagColor[i]??k%8}return k<0?null:k}),tg=x=>x.tag==null?null:tm[x.tag]??null;
  // 이름이 같은 루틴·습관은 하나로
  const join=(k,key,fix)=>{const L=o[k]=o[k]||[],ids=new Map(L.map(x=>[x.id,x])),by=new Map(L.map(x=>[key(x),x])),m=new Map();
    for(const x of inc[k]||[]){const y=ids.get(x.id)||by.get(key(x));if(y){m.set(x.id,y.id);if(fix)fix(y,x);continue}
      const z=Object.assign({},x);if('tag' in z)z.tag=tg(x);if(z.items)z.items=z.items.map(i=>({...i,tag:tg(i)}));L.push(z);m.set(x.id,x.id);c.add++}return m};
  const rk=r=>J([nz(r.text),r.type,r.type==='week'?[...(r.dows||[])].sort():r.type==='month'?r.dom:[r.n,r.w],r.time||null]);
  const oldSkip=new Map((o.reps||[]).map(r=>[r.id,new Set(r.skip||[])])),newSkip=new Set();
  const rm=join('reps',rk,(y,x)=>{const has=new Set(y.skip||[]);for(const d of x.skip||[])if(!has.has(d)){has.add(d);newSkip.add(y.id+'|'+d)}y.skip=[...has]});
  const hm2=join('habits',x=>nz(x.name));
  join('annivs',a=>J([nz(a.name),annivRule(a),a.date]));join('aways',a=>J([nz(a.name),a.from,a.to]));join('routines',r=>J([nz(r.name),r.items.map(i=>nz(i.text))]));
  // 백업에서 뺀 루틴 날: 여기서 손대지 않은 것만 같이 빼요
  const used=new Set();for(const d in o.logs)for(const k in o.logs[d])used.add(o.logs[d][k]);
  o.tasks=o.tasks.filter(t=>!(t.rep&&newSkip.has(t.rep+'|'+t.day)&&!t.done&&!t.memo&&!t.subs&&!used.has(t.id)));
  const ids=new Map(o.tasks.map(t=>[t.id,t])),reps=new Map(),same=new Map(),tk=t=>J([nz(t.text),t.day||null,t.time||null,t.day?0:t.month,t.day?0:t.week??null]),im=new Map(),iu=new Set();
  for(const d in inc.logs)for(const k in inc.logs[d])iu.add(inc.logs[d][k]);
  for(const t of o.tasks){if(t.rep)reps.set(t.rep+'|'+t.day,t);else if(!inc.tasks.some(x=>x.id===t.id)){const k=tk(t);same.set(k,(same.get(k)||[]).concat(t))}}
  for(const t of inc.tasks){const rep=t.rep?rm.get(t.rep)||null:null;
    const y=ids.get(t.id)||(rep?reps.get(rep+'|'+t.day):(same.get(tk(t))||[]).shift());
    if(y){im.set(t.id,y.id);if(t.done&&!y.done){y.done=true;y.doneAt=t.doneAt}if(!y.memo&&t.memo)y.memo=t.memo;if(!y.subs&&t.subs)y.subs=t.subs;continue}
    if(rep&&!t.done&&!iu.has(t.id)&&oldSkip.has(rep)&&oldSkip.get(rep).has(t.day))continue;
    const z=Object.assign({},t,{rep,tag:tg(t)});if(z.fromRep)z.fromRep=rm.get(z.fromRep)||z.fromRep;if(z.hab)z.hab=hm2.get(z.hab)||z.hab;
    o.tasks.push(z);ids.set(z.id,z);if(rep)reps.set(rep+'|'+t.day,z);im.set(t.id,z.id);c.add++}
  o.ents=o.ents||{};const em=new Map();for(const id in inc.ents){const e=inc.ents[id],y=o.ents[id];let k=id;if(y&&y.text!==e.text)k=uid();if(!o.ents[k])o.ents[k]={...e,tag:tg(e)};em.set(id,k)}
  for(const d in inc.logs){const L=o.logs[d]=o.logs[d]||{};for(const k in inc.logs[d]){if(L[k])continue;const v=inc.logs[d][k],w=v.startsWith('e:')?'e:'+em.get(v.slice(2)):im.get(v);if(w)L[k]=w}if(!Object.keys(L).length)delete o.logs[d]}
  for(const d in inc.mood)if(!(o.mood=o.mood||{})[d])o.mood[d]=inc.mood[d];
  for(const d in inc.diary){const a=o.diary[d]||'',b=inc.diary[d];if(!a||b.includes(a))o.diary[d]=b;else if(!a.includes(b)){if(a.length+b.length+3<=200)o.diary[d]=a+' / '+b;else c.diary++}}
  for(const d in inc.hchk)o.hchk[d]=[...new Set([...(o.hchk[d]||[]),...inc.hchk[d].map(x=>hm2.get(x))].filter(Boolean))];
  o.hnote=o.hnote||{};for(const d in inc.hnote)for(const id in inc.hnote[d]){const k=hm2.get(id);if(k){const n=o.hnote[d]=o.hnote[d]||{};if(!n[k])n[k]=inc.hnote[d][id]}}
  return {out:o,c}}
function importSheet(pre){
  const ta=h('textarea',{id:'impTxt',rows:'4',class:'code',placeholder:'또는 복사해 둔 백업 글을 여기에 붙여 넣어요'});
  const pw=h('input',{type:'password',id:'impPw',maxlength:'40',autocomplete:'off',placeholder:'잠근 백업이면 비밀번호','aria-label':'백업 비밀번호'});
  if(typeof pre==='string'&&pre)pw.value=pre;
  const go=()=>{
      const txt=ta.value.trim();if(!txt){toast('백업 파일을 고르거나 백업 글을 붙여 넣어 주세요');return}
      if(txt.length>BK_MAX){bkOpenFail('big',txt.length);return}
      const bad=()=>toast('덤푸 백업이 아니에요. 덤푸에서 저장한 백업 파일을 골라 주세요');
      if(txt.startsWith('DUMPU2L:')){if(!pw.value){toast('비밀번호가 걸린 백업이에요. 비밀번호를 넣고 "불러오기"를 눌러 주세요');pw.focus();return}
        let o;try{o=JSON.parse(txt.slice(8))}catch(e){bad();return}
        LOCK.open(o,pw.value).then(t=>{let out;try{out=importData(JSON.parse(t))}catch(e){bad();return}confirmImp(out)},()=>toast('비밀번호가 맞지 않아요. 백업할 때 넣은 비밀번호를 다시 넣어 주세요'));return}
      let out;try{out=importData(JSON.parse(txt))}catch(e){bad();return}
      confirmImp(out)};
  const got=t=>{if(t==null){return}ta.value=t;go()};
  window.__bkOpened=(t,why)=>{if(t==null){if(why!=='cancel')toast('파일을 읽지 못했어요. 다시 골라 주세요');return}got(t)};
  const fi=h('input',{type:'file',accept:'.json,.txt,application/json,text/plain',hidden:'hidden',on:{change:()=>{const f=fi.files&&fi.files[0];fi.value='';if(!f)return;if(f.size>BK_MAX){bkOpenFail('big',f.size);return}
    const r=new FileReader();r.onload=()=>got(String(r.result||''));r.onerror=()=>bkOpenFail('read');r.readAsText(f)}}});
  sheet(h('h3',{text:'백업 불러오기'}),h('p',{text:'불러오기 전에 지금 기록과 백업에 든 개수를 보여 드리고 한 번 더 물어봐요.'}),pw,
    h('button',{class:'btn pri',type:'button',text:'백업 파일 고르기',on:{click:()=>{if(B&&B.backupOpen)B.backupOpen();else fi.click()}}}),fi,
    h('div',{class:'sec',text:'백업 글로 불러오기'}),ta,
    h('button',{class:'btn',type:'button',text:'불러오기',on:{click:go}}));
  function confirmImp(out){
      const swap=(next,msg)=>{const prev=real;demo=null;real=next;save();c2();render();toast(msg,()=>{real=prev;save();render();toast('원래 기록으로 돌아왔어요')})};
      let mg=null;try{mg=mergeBackup(real,out)}catch(e){} // 지금 기록이 망가져 합칠 수 없어도 바꾸기는 되게
      const big=!mg||mg.out.tasks.length>20000||mg.out.reps.length>500||mg.out.habits.length>100||mg.out.routines.length>20;
      const empty=!real.tasks.length&&!real.reps.length&&!real.habits.length&&!Object.keys(real.diary).length&&!Object.keys(real.logs).length&&!real.annivs.length;
      const c2=sheet(h('h3',{text:'백업을 어떻게 불러올까요?'}),h('p',{text:'이 폰의 기록: '+cntTxt(real)}),h('p',{text:'백업에 든 기록: '+cntTxt(out)}),
        empty?null:[h('div',{class:'sec',text:'합치기'}),
          h('p',{text:!mg?'지금 기록에 문제가 있어서 합칠 수 없어요.':big?'합치면 기록이 너무 많아서 합칠 수 없어요.':'이 폰의 기록은 그대로 두고, 백업에만 있는 '+mg.c.add+'개를 더해요. 서로 다르면 이 폰 것을 남겨요. 한쪽에서만 지운 일은 다시 나올 수 있어요.'+(mg.c.diary?' 한 줄 일기 '+mg.c.diary+'개는 너무 길어서 이 폰 것만 남겨요.':'')}),
          big?null:h('button',{class:'btn pri',type:'button',text:'합치기',on:{click:()=>swap(mg.out,'백업을 합쳤어요')}})],
        h('div',{class:'sec',text:'바꾸기'}),h('p',{text:empty?'백업 내용을 그대로 가져와요.':'백업 내용으로 바뀌고, 지금 이 폰의 기록은 지워져요. 바꾸기 전에 지금 기록을 백업 파일로 저장해 두면 안전해요.'}),
        h('button',{class:'btn'+(empty?' pri':' del'),type:'button',text:'바꾸기',on:{click:()=>swap(out,'백업을 불러왔어요')}}),
        h('button',{class:'btn',type:'button',text:'돌아가기',on:{click:()=>c2()}}))}
}

// 옆으로 밀기: 먼슬리는 달, 위클리는 주, 데일리는 날
function weekStep(k){
  const ws=weeksOf(st.y,st.m);const w=ws[st.week==null?curWeekIdx():st.week];
  const x=parse(w[0]);x.setDate(x.getDate()+7*k);const s=ymd(x);
  st.y=x.getFullYear();st.m=x.getMonth();st.week=weekOfDay(s);render();
}
function stepBy(k){
  const app=document.getElementById('app');
  if(st.tab==='daily'){const x=parse(st.day);x.setDate(x.getDate()+k);st.day=ymd(x);render()}
  else if(st.tab==='weekly')weekStep(k);
  else mv(k);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){app.classList.remove('slide-l','slide-r');void app.offsetWidth;app.classList.add(k>0?'slide-l':'slide-r')}
}
(function(){
  let x0=null,y0=0,t0=0;
  const el=document.getElementById('app');
  el.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||closeLayer||(window.AppInfo&&AppInfo.isOpen())||st.pick){x0=null;return}
    if(e.target.closest('input,textarea,.weeks,.hgrid,.tl-add,.tt-g,.brush,.hscroll')){x0=null;return}
    x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now()},{passive:true});
  el.addEventListener('touchend',e=>{
    if(x0==null)return;if(DR.on||Date.now()<DR.until){x0=null;return}const t=e.changedTouches[0];const dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
    if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.8&&Date.now()-t0<700)stepBy(dx<0?1:-1)},{passive:true});
})();
window.onBackKey=function(){
  if(window.AppInfo&&AppInfo.close())return true;
  if(closeLayer){if(!leaveCheck||!leaveCheck())closeLayer();return true}
  if(popDay){closePop();return true}
  if(st.anc){st.anc=null;render();return true}
  if(st.pick){st.pick=null;render();return true}
  if(demo){demo=null;render();toast('예시를 닫았어요');return true} // 예시 중 뒤로 가기는 예시 닫기
  if(st.tab!=='monthly'){st.tab='monthly';render();return true}
  return false};
try{const v=JSON.parse(sessionStorage.getItem('dumpu_re')||'null');sessionStorage.removeItem('dumpu_re');if(v&&TABS.some(x=>x[0]===v.tab)&&isDate(v.day)&&Number.isInteger(v.y)&&Number.isInteger(v.m)&&weeksOf(v.y,v.m)[v.week||0])Object.assign(st,{tab:v.tab,y:v.y,m:v.m,week:v.week??null,day:v.day})}catch(e){}
applyWidgetOps();
render();
syncNative();
setTimeout(monNudge,700);
if(brokenSaved)setTimeout(()=>toast('저장된 기록을 읽지 못해 새로 시작했어요. 예전 기록은 앱 안에 따로 남겨 두었으니, 앱을 지우지 말고 그대로 두어 주세요'),300);
if(window.APP_INFO)window.APP_INFO.backup={busy:()=>!!closeLayer||!!real.timer||!!document.querySelector('.toast.has-undo'),save:backupSaveClick,open:importSheet,block:backupBlock}; // 버전 창에서도 백업
if(window.AppInfo){AppInfo.backupOpenFail=(k,b)=>bkOpenFail(k,b);AppInfo.init()}
// 날짜가 바뀌었는데 '어제의 오늘'을 보고 있으면 새 오늘로 옮겨요 (일부러 다른 날을 보던 중이면 그대로)
let lastToday=todayS(),lastTouch=0;
function rollDay(){
  const t=todayS(),p=lastToday;if(t===p||closeLayer||demo)return false;lastToday=t;
  const W=st.week!=null&&weeksOf(st.y,st.m)[st.week],seeW=st.tab==='weekly'?!!W&&W.includes(p):mkOf(p)===mKey();
  if(st.day===p)st.day=t;if(st.sel===p)st.sel=t;st.anc=null;
  if(seeW){st.y=+t.slice(0,4);st.m=+t.slice(5,7)-1;st.week=st.tab==='weekly'?weekOfDay(t):null}
  return true}
document.addEventListener('pointerdown',()=>{lastTouch=Date.now()},true);
document.addEventListener('keydown',()=>{lastTouch=Date.now()},true);
setInterval(()=>{if(document.visibilityState==='visible'&&Date.now()-lastTouch>60e3&&rollDay()){render();syncNative()}},30e3); // 쓰는 중에는 옮기지 않아요
// 웹에서 창을 두 개 열었을 때: 다른 창에서 저장하면 다시 읽어 와서 서로 덮어쓰지 않게
let stale=false;
function reread(){if(stale&&!closeLayer&&!demo){try{sessionStorage.setItem('dumpu_re',JSON.stringify({tab:st.tab,y:st.y,m:st.m,week:st.week,day:st.day}))}catch(e){}location.reload()}}
if(!B)window.addEventListener('storage',e=>{if(e.key===KEY){stale=true;reread()}});
function onBack2App(){rollDay();applyWidgetOps();render();syncNative();setTimeout(monNudge,400)}
window.__onResume=onBack2App;
document.addEventListener('focusin',e=>{if(e.target.closest('#app input,#app textarea'))document.body.classList.add('typing')});
document.addEventListener('focusout',()=>document.body.classList.remove('typing'));
window.__openHabit=function(){closePop();if(waitLayer(window.__openHabit))return true;const now=new Date();st.tab='habit';st.y=now.getFullYear();st.m=now.getMonth();st.hpage=null;render();return true};
/* 다른 앱에서 글·링크를 공유하면 할 일로 담아요 (네이티브가 부름) */
window.__openShare=function(t){
  closePop();if(waitLayer(()=>window.__openShare(t)))return true;
  const raw=String(t||'').replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean);
  if(!raw.length){toast('공유한 글이 비어 있어요');return true}
  const cut=raw.length>20,txt=raw.slice(0,20).map(x=>x.slice(0,200)).join('\n');
  const ta=h('textarea',{id:'shTxt',rows:'5',maxlength:'4000','aria-label':'공유한 글'});ta.value=txt;
  function go(day){
    const n=addTasks(ta.value,day?{month:mkOf(day),week:weekOfDay(day),day:day,src:'d'}:null);
    if(n){close();render();toast(addedMsg(day?md(day)+'에 추가했어요':(st.m+1)+'월에 추가했어요'))}
  }
  const close=sheet(h('h3',{text:'공유한 글 담기'}),
    h('p',{class:'hint',text:'줄마다 할 일 하나로 담겨요. 필요 없는 줄은 지워 주세요.'+(cut?' 20줄까지만 가져왔어요.':'')}),
    ta,
    h('button',{class:'btn pri',type:'button',text:'이번 달에 담기',on:{click:()=>go(null)}}),
    h('button',{class:'btn',type:'button',text:'오늘 할 일로',on:{click:()=>go(todayS())}}));
  setTimeout(()=>ta.focus(),50);
  return true;
};
window.__openDaily=function(){closePop();if(waitLayer(window.__openDaily))return true;st.day=todayS();st.tab='daily';render();setTimeout(()=>{const n=document.querySelector('.tt-r.now');if(n)n.scrollIntoView({block:'center'})},50)};
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')onBack2App();else if(!stale&&diaryFlush)diaryFlush()});
window.addEventListener('resize',applyFont);
// PC 키보드: Esc로 열린 창·말풍선 닫기
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.isComposing&&(closeLayer||popDay||st.anc||st.pick)){e.preventDefault();window.onBackKey()}});
})();
/* DRAFTKEEP v1 — 적던 글 남겨 두기: 앱이 꺼져도 적던 글을 폰 안에만 남겨 두었다가, 같은 칸을 다시 열면 이어서 써요 */
(function () {
  'use strict';
  var KEY = '__drafts_v1:dumpu', MAXAGE = 3 * 864e5, MAXLEN = 5000;
  var SKIP = /pw|pass|비밀|계좌|acc|card|카드|bank|은행|예금주|holder|search|검색|^q$|find|otp|pin/i;
  var store = {}, pending = {}, live = {}, timer = null, tick = null, mo = null;
  function load() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function save() {
    var o = {}, k;
    for (k in pending) o[k] = pending[k];
    for (k in live) o[k] = live[k];
    try { if (Object.keys(o).length) localStorage.setItem(KEY, JSON.stringify(o)); else localStorage.removeItem(KEY); } catch (e) {}
  }
  function keyOf(el) {
    if (!el || el.disabled || el.readOnly || el.hasAttribute('data-nodraft')) return '';
    var tag = el.tagName;
    if (tag === 'INPUT') { var t = (el.getAttribute('type') || 'text').toLowerCase(); if (t !== 'text') return ''; }
    else if (tag !== 'TEXTAREA') return '';
    var k = el.id || el.getAttribute('name') || el.getAttribute('placeholder') || '';
    if (!k || SKIP.test(k) || SKIP.test(el.getAttribute('placeholder') || '') || /one-time|cc-/.test(el.getAttribute('autocomplete') || '')) return '';
    return k.slice(0, 80);
  }
  function find(k) {
    var el = document.getElementById(k);
    if (el && keyOf(el) === k) return el;
    var all = document.querySelectorAll('textarea,input'), i;
    for (i = 0; i < all.length; i++) if (keyOf(all[i]) === k) return all[i];
    return null;
  }
  // 저장했거나 창을 닫아서 칸이 사라지면/비면 남긴 글도 지워요
  function sync() {
    var ch = false, k, el;
    for (k in live) {
      el = find(k);
      if (!el || !el.value.trim() || !el.getClientRects().length) { delete live[k]; ch = true; } // 창이 닫혀 칸이 숨겨져도 지워요
      else if (el.value !== live[k].v) { live[k] = { v: el.value.slice(0, MAXLEN), t: Date.now() }; ch = true; }
    }
    if (ch) save();
    if (!Object.keys(live).length && tick) { clearInterval(tick); tick = null; }
  }
  function later() { clearTimeout(timer); timer = setTimeout(sync, 400); }
  function onInput(e) {
    var el = e.target, k = keyOf(el);
    if (!k) return;
    if (el.value.trim().length < 2) delete live[k];
    else live[k] = { v: el.value.slice(0, MAXLEN), t: Date.now() };
    delete pending[k];
    save();
    if (!tick) tick = setInterval(sync, 2000);
  }
  var tw = null;
  function toast(msg, btn, fn) {
    if (tw && tw.parentNode) tw.parentNode.removeChild(tw);
    tw = document.createElement('div');
    tw.setAttribute('role', 'status');
    tw.style.cssText = 'position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:2147483000;width:min(92vw,420px);max-width:min(92vw,420px);box-sizing:border-box;padding:10px 12px 10px 14px;border-radius:14px;background:rgba(32,32,36,.94);color:#fff;font:14px/1.45 NotoKR,NotoKRx,AppSym,AppEmoji,system-ui,sans-serif;display:flex;gap:10px;align-items:center;box-shadow:0 6px 20px rgba(0,0,0,.25)';
    var sp = document.createElement('span'); sp.textContent = msg; sp.style.flex = '1'; tw.appendChild(sp);
    if (btn) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = btn;
      b.style.cssText = 'flex:none;border:0;border-radius:10px;padding:8px 12px;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-weight:700;min-height:36px';
      b.onclick = function () { fn(); if (tw && tw.parentNode) tw.parentNode.removeChild(tw); };
      tw.appendChild(b);
    }
    var me = tw;
    (document.body || document.documentElement).appendChild(tw);
    setTimeout(function () { if (me.parentNode) me.parentNode.removeChild(me); }, 6000);
  }
  function restoreIn(root) {
    var ks = Object.keys(pending), i, el, k, n = 0, last = null;
    for (i = 0; i < ks.length; i++) {
      k = ks[i]; el = find(k);
      if (!el || !(root === document || root.contains(el))) continue;
      if (el.value) { continue; }
      el.value = pending[k].v; live[k] = pending[k]; delete pending[k]; n++; last = el;
      try { el.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    }
    if (n) {
      save(); if (!tick) tick = setInterval(sync, 2000);
      var t = last;
      toast('📝 앱이 꺼지기 전에 적던 글을 이어서 불러왔어요', '지우기', function () {
        t.value = ''; try { t.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
        var kk = keyOf(t); delete live[kk]; save();
      });
    }
    if (!Object.keys(pending).length && mo) { mo.disconnect(); mo = null; }
  }
  function start() {
    store = load();
    var now = Date.now(), k;
    for (k in store) if (k !== 'diary' && store[k] && typeof store[k].v === 'string' && now - (store[k].t || 0) < MAXAGE) pending[k] = store[k];
    save();
    document.addEventListener('input', onInput, true);
    document.addEventListener('click', later, true);
    window.addEventListener('popstate', later);
    document.addEventListener('visibilitychange', function () { if (document.hidden) sync(); });
    window.addEventListener('pagehide', sync);
    if (!Object.keys(pending).length) return;
    setTimeout(function () {
      restoreIn(document);
      if (!Object.keys(pending).length) return;
      var first = pending[Object.keys(pending)[0]].v.replace(/\s+/g, ' ');
      toast('📝 적던 글이 남아 있어요: "' + (first.length > 14 ? first.slice(0, 14) + '…' : first) + '" 같은 칸을 다시 열면 이어서 써요', '버리기', function () { pending = {}; save(); if (mo) { mo.disconnect(); mo = null; } });
      if (window.MutationObserver) {
        mo = new MutationObserver(function (ms) { for (var i = 0; i < ms.length; i++) if (ms[i].addedNodes.length) { setTimeout(function () { restoreIn(document); }, 60); return; } });
        mo.observe(document.body, { childList: true, subtree: true });
      }
    }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
