import { fresh, recoverSave, SAVE_KEY, progressEvent, summary, exploration, quests, requirements, hiddenUnlocked } from './progress.mjs';

const node=(tag,text)=>{
 const element=document.createElement(tag);
 if(text!==undefined)element.textContent=text;
 return element;
};
const button=(label,action)=>{
 const el=node('button',label);el.type='button';el.className='pill';el.onclick=action;return el;
};

export function createProgressUI({places,show,applySettings}){
 const $=id=>document.getElementById(id);
 let state=fresh(), message='', levelMessage='', resetPending=false;
 const warn=text=>{$('saveWarning').textContent=text;$('saveWarning').hidden=!text;};
 try{state=recoverSave(localStorage.getItem(SAVE_KEY));}catch{message='無法讀取存檔。可開始遊戲或於個人頁重置。';warn(message);}
 function save(){
  if(resetPending)return;
  const {xp,level,badges,rewardEvents}=summary(state);
  try{localStorage.setItem(SAVE_KEY,JSON.stringify({...state,xp,level,badges,rewardEvents}));message='進度已儲存於此瀏覽器。';warn('');}
  catch{message='無法儲存。進度目前只保留在此分頁。';warn(message);}
  $('saveStatus').textContent=message;$('progressStatus').textContent=levelMessage||message;
  $('continueGame').disabled=!state.position;
 }
 function render(){
  const result=summary(state);
  const stats='Lv. '+result.level+' · '+result.xp+' EXP · '+(result.next?result.levelXP+'/'+result.next+' 本級 EXP':'已達等級上限')+' · 探索 '+result.complete+'/21（'+Math.round(result.complete/21*100)+'%）';
  $('taskStats').textContent=$('personalStats').textContent=stats;
  $('saveStatus').textContent=message;$('progressStatus').textContent=levelMessage||message;
  $('continueGame').disabled=!state.position;
  $('personalLow').checked=state.settings.lowQuality===true;
  $('explorationList').replaceChildren(...places.map(p=>node('li',p.name+' · '+exploration(state,p.id).label)));
  $('questList').replaceChildren(...quests.map(q=>{
   const article=node('article');article.className='mvp-card';
   article.append(node('h2',q.name),node('p',q.description));
   if(q.id==='hidden'&&!hiddenUnlocked(state)){article.append(node('p','完成三個不同支線後解鎖。'));return article;}
   const checks=requirements(state,q);
   const list=node('ul');list.append(...checks.map(([label,met])=>node('li',(met?'已達成：':'待達成：')+label)));
   article.append(list);
   if(state.finished.includes(q.id))article.append(node('p','已完成 · '+q.xp+' EXP'));
   else if(!state.started.includes(q.id))article.append(button('開始追蹤',()=>record('start',q.id)));
   else{
    const claim=button('領取 '+q.xp+' EXP',()=>record('claim',q.id));claim.disabled=!checks.every(([,met])=>met);article.append(claim);
    if(q.id==='hidden'&&!state.quiz){
     article.append(node('p','依校方導覽，06 的地點名稱是？'),
      button('言論廣場',()=>record('quiz','hidden')),
      button('學校廣場',()=>{$('progressStatus').textContent='請再查閱地圖上的地點編號。';}));
    }
    article.append(button('停止追蹤',()=>record('abandon',q.id)));
   }
   return article;
  }));
  $('badgeList').replaceChildren(...result.badges.map(([label,met])=>node('li',label+' · '+(met?'已解鎖':'未解鎖'))));
  $('completedQuests').textContent=quests.filter(q=>state.finished.includes(q.id)).map(q=>q.name).join('、')||'尚未完成任務';
 }
 function record(type,id){
  const old=summary(state).level;
  if(!progressEvent(state,type,id))return false;
  const level=summary(state).level;
  levelMessage=level>old?'升級至 Lv. '+level+'！':levelMessage;
  save();if(['start','abandon','claim','quiz'].includes(type))render();
  return true;
 }
 $('personalLow').onchange=()=>{state.settings.lowQuality=$('personalLow').checked;applySettings(state.settings);save();};
 $('resetProgress').onclick=()=>{
  if(!window.confirm('清除本機探索進度並重新開始？'))return;
  try{localStorage.removeItem(SAVE_KEY);resetPending=true;location.reload();}
  catch{$('saveStatus').textContent='無法清除本機存檔。';}
 };
 $('continueGame').onclick=()=>show('explore');
 return {get state(){return state;},record,render,save,checkpoint(position){
  state.position=position;
 }};
}

export function createMapUI({places,outline,read,plan,show}){
 const select=document.getElementById('mapPlaces'), canvas=document.getElementById('campusMap');
 const context=canvas.getContext('2d');
 const scale=8, xy=([x,z])=>[(x+44)*scale,(z+33)*scale];
 for(const p of places){const option=node('option',p.id+' '+p.name);option.value=p.id;select.append(option);}
 function details(id){
  const p=places.find(place=>place.id===id);
  if(!p)return;
  select.value=id;read(id);
  const panel=document.getElementById('mapInfo');
  panel.replaceChildren(node('h2',p.name),node('p',p.description),
   node('p','用途／分類：'+p.usage+'。'+p.verificationStatus+'。'+(p.verifiedAt?'查證：'+p.verifiedAt:'')));
  if(p.sourceUrl){const link=node('a','校方導覽來源');link.href=p.sourceUrl;panel.append(link);}
  panel.append(button('規劃路線',()=>plan(id)),button('前往探索',()=>{plan(id);show('explore');}));
 }
 select.onchange=()=>{details(select.value);};
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect(), x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height;
  let chosen=null,best=30;
  for(const p of places){const [px,py]=xy(p.position),d=Math.hypot(x-px,y-py);if(d<best){chosen=p;best=d;}}
  if(chosen)details(chosen.id);
 };
 function draw(network,position,destination,route){
  if(!context)return;
  const line=(points,color,width,fill)=>{
   if(!points.length)return;
   context.beginPath();context.moveTo(...xy(points[0]));for(const p of points.slice(1))context.lineTo(...xy(p));
   if(fill){context.closePath();context.fillStyle=fill;context.fill();}
   context.strokeStyle=color;context.lineWidth=width;context.stroke();
  };
  context.clearRect(0,0,canvas.width,canvas.height);
  line(outline,'#668773',2,'#e6efe0');
  if(network)for(const [id,neighbors] of network.edges)for(const [to] of neighbors)if(id<to)line([network.nodes.get(id),network.nodes.get(to)],'#b2c4ac',.55);
  for(const p of places){
   const [x,y]=xy(p.position),w=p.size[0]*scale,d=p.size[2]*scale;
   context.fillStyle=p.id===destination?'#f1bc58':p.color;context.fillRect(x-w/2,y-d/2,w,d);
   context.strokeStyle='#664a29';context.strokeRect(x-w/2,y-d/2,w,d);
   context.fillStyle='#412b1b';context.font='bold 13px system-ui';context.fillText(p.id,x-8,y+4);
  }
  if(route)line(route,'#a34416',4);
  const mark=(p,color)=>{if(!p)return;context.beginPath();context.arc(...xy(p),6,0,2*Math.PI);context.fillStyle=color;context.fill();context.strokeStyle='white';context.lineWidth=2;context.stroke();};
  mark(route?.at(-1),'#a34416');mark(position,'#175d82');
 }
 return {details,draw};
}
