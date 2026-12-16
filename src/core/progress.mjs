export const SAVE_KEY='shu-campus-mvp';
export const quests=[
 {id:'gate',name:'校門初探',place:'01',guide:'gate-guide',description:'閱讀前校門資料、到訪前校門並與小世交談。',xp:50},
 {id:'library',name:'圖書館探索',place:'08',guide:'library-guide',description:'閱讀圖書館資料、到訪圖書館並與書書交談。',xp:50},
 {id:'square',name:'廣場觀察',place:'06',guide:'plaza-guide',description:'閱讀言論廣場資料、到訪言論廣場並與阿廣交談。',xp:50},
 {id:'hidden',name:'隱藏關卡：校園回顧',place:'14',description:'到訪學校廣場，並完成校園回顧題。',xp:100}
];
const ids=new Set(Array.from({length:21},(_,i)=>String(i+1).padStart(2,'0')));
const questIds=new Set(quests.map(q=>q.id)), guides=new Set(quests.flatMap(q=>q.guide?[q.guide]:[]));
export const fresh=()=>({version:1,read:[],visited:[],talked:[],started:[],finished:[],quiz:false,position:null,settings:{lowQuality:null}});
const list=(value,allowed)=>Array.isArray(value)?[...new Set(value.filter(item=>allowed.has(item)))]:[];
export function recoverSave(raw){
 if(!raw)return fresh();
 const value=JSON.parse(raw);
 if(!value||value.version!==1)throw Error('Unknown save version');
 const state=fresh();
 state.read=list(value.read,ids);state.visited=list(value.visited,ids);state.talked=list(value.talked,guides);
 state.started=list(value.started,questIds);
 state.quiz=value.quiz===true;
 state.finished=list(value.finished,questIds).filter(id=>state.started.includes(id)&&requirements(state,quests.find(q=>q.id===id)).every(([,met])=>met));
 if(!hiddenUnlocked(state)){state.started=state.started.filter(id=>id!=='hidden');state.finished=state.finished.filter(id=>id!=='hidden');state.quiz=false;}
 const p=value.position;
 if(Array.isArray(p)&&p.length===3&&p.every(Number.isFinite))state.position=p.slice();
 if(typeof value.settings?.lowQuality==='boolean')state.settings.lowQuality=value.settings.lowQuality;
 return state;
}
export const hiddenUnlocked=s=>quests.slice(0,3).every(q=>s.finished.includes(q.id));
export function requirements(s,q){
 return q.guide?[
  ['閱讀地點資料',s.read.includes(q.place)],['抵達地點',s.visited.includes(q.place)],['與導覽員交談',s.talked.includes(q.guide)]
 ]:[['抵達學校廣場',s.visited.includes(q.place)],['答對回顧題',s.quiz]];
}
export function exploration(s,id){
 const read=s.read.includes(id),visited=s.visited.includes(id),guide=quests.find(q=>q.place===id)?.guide;
 const deep=guide?s.talked.includes(guide):id==='14'?s.quiz:read&&visited;
 const complete=read&&visited&&deep;
 return {read,visited,deep,complete,label:complete?'完整探索':deep&&(read||visited)?'深度探索':visited?'地點到訪':read?'初步認識':'尚未探索'};
}
export function summary(s){
 const completeIds=[...ids].filter(id=>exploration(s,id).complete),complete=completeIds.length;
 const badges=[
  ['初次閱讀',s.read.length>=1],['踏入校園',s.visited.length>=1],['校園問候',s.talked.length>=1],
  ['熟門熟路',s.visited.length>=5],['支線探險家',hiddenUnlocked(s)],['幕後探險家',s.finished.includes('hidden')]
 ];
 const rewardEvents=Object.fromEntries([
  ...s.read.map(id=>['read:'+id,10]),...s.visited.map(id=>['visit:'+id,20]),...s.talked.map(id=>['guide:'+id,20]),
  ...completeIds.map(id=>['place:'+id,50]),...(s.quiz?[['quiz:hidden',30]]:[]),
  ...quests.filter(q=>s.finished.includes(q.id)).map(q=>['quest:'+q.id,q.xp]),
  ...badges.flatMap(([,met],i)=>met?[['badge:'+i,15]]:[])
 ]);
 const xp=Object.values(rewardEvents).reduce((total,value)=>total+value,0);
 const threshold=level=>10*(level-1)*(level+8);
 let level=1;while(level<50&&xp>=threshold(level+1))level++;
 return {xp,level,complete,badges,rewardEvents,levelXP:xp-threshold(level),next:level===50?0:threshold(level+1)-threshold(level)};
}
export function progressEvent(s,type,id){
 const direct={read:[s.read,ids],visited:[s.visited,ids],talked:[s.talked,guides]}[type];
 if(direct){const [values,allowed]=direct;if(!allowed.has(id)||values.includes(id))return false;values.push(id);return true;}
 const q=quests.find(q=>q.id===id);
 if(!q||(id==='hidden'&&!hiddenUnlocked(s)))return false;
 if(type==='start'&&!s.started.includes(id)){s.started.push(id);return true;}
 if(!s.started.includes(id)||s.finished.includes(id))return false;
 if(type==='abandon'){s.started=s.started.filter(value=>value!==id);return true;}
 if(type==='quiz'&&id==='hidden'&&!s.quiz){s.quiz=true;return true;}
 if(type==='claim'&&requirements(s,q).every(([,met])=>met)){s.finished.push(id);return true;}
 return false;
}
