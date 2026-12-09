// 할 일 글에서 시각 읽기(splitTime) 회귀 테스트: node tests/split_time.js
const fs=require('fs');const L=fs.readFileSync(__dirname+'/../android/assets/app.js','utf8').split('\n');
const i=L.findIndex(l=>l.startsWith('function splitTime'));let j=i;while(L[j]!=='}')j++;
const splitTime=new Function('const pad=n=>(n<10?"0":"")+n;\n'+L.slice(i,j+1).join('\n')+'\nreturn splitTime;')();
const cases=[['새벽 3시 공항 출발','03:00'],['새벽 12시 30분 야식','00:30'],['점심 1시 약속','13:00'],['낮 2시 미팅','14:00'],['점심 12시 밥','12:00'],
  ['점심 11시 브런치','11:00'],['3시 병원','15:00'],['오전 9시 회의','09:00'],['밤 11시 정리','23:00'],['7시 저녁 약속','19:00'],
  ['정오 점심','12:00'],['자정 정리','00:00'],['세 시 병원','15:00'],['오후 세시 약속','15:00'],['두시 반 회의','14:30'],['한 시간 운동',null],['세시봉 공연',null],
  ['3시에 병원','15:00','병원'],['세시에 약속','15:00','약속'],['15:30에 회의','15:30','회의'],['3시 반에 미팅','15:30','미팅'],['15:30 에어컨 청소','15:30','에어컨 청소']];
let bad=0;for(const [s,t,x] of cases){const r=splitTime(s);if(r.time!==t||(x&&r.text!==x)){bad++;console.log('❌',s,JSON.stringify(r))}}
console.log(bad?'❌ '+bad+'개 실패':'✅ 시각 읽기 '+cases.length+'개');process.exit(bad?1:0);
