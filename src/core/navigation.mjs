import { canOccupy, GROUND_Y, PLAYER_HEIGHT, PLAYER_RADIUS } from './exploration.mjs';

const normalize = value => value.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const distance = (a,b) => Math.hypot(a[0]-b[0],a[1]-b[1]);
function edits(a,b){
 let row=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=0;i<a.length;i++){
  const next=[i+1];
  for(let j=0;j<b.length;j++)next.push(Math.min(row[j]+(a[i]!==b[j]),row[j+1]+1,next[j]+1));
  row=next;
 }
 return row[b.length];
}
export function searchPlaces(places,query,category='全部'){
 const q=normalize(query);
 if(/^\d+$/.test(q))return places.filter(p=>p.id===q.padStart(2,'0')&&(category==='全部'||p.category===category));
 return places.flatMap(p=>{
  if(category!=='全部'&&category!==p.category)return [];
  if(!q)return [{p,rank:0}];
  const exact=[p.name,p.id].map(normalize), aliases=p.aliases.map(normalize);
  const terms=[...exact,...aliases,normalize(p.label)];
  const words=query.trim().split(/\s+/).map(normalize);
  const content=normalize([p.name,p.label,p.description,p.category,...p.aliases].join(' '));
  const rank=exact.includes(q)?0:aliases.includes(q)?1:words.every(w=>content.includes(w))?2:
   q.length>1&&terms.some(w=>edits(w,q)<=1||Array.from({length:Math.max(0,w.length-q.length+1)},(_,i)=>w.slice(i,i+q.length)).some(part=>edits(part,q)<=1&&q.length>=3))?3:Infinity;
  return Number.isFinite(rank)?[{p,rank}]:[];
 }).sort((a,b)=>a.rank-b.rank).map(({p})=>p);
}

export function aStar(start,goal,neighbors,heuristic=()=>0){
 const open=new Set([start]), costs=new Map([[start,0]]), parents=new Map();
 while(open.size){
  let next;
  for(const node of open)if(next===undefined||costs.get(node)+heuristic(node)<costs.get(next)+heuristic(next))next=node;
  if(next===goal){
   const path=[goal];
   while(parents.has(path.at(-1)))path.push(parents.get(path.at(-1)));
   return path.reverse();
  }
  open.delete(next);
  for(const [node,weight] of neighbors(next)){
   const cost=costs.get(next)+weight;
   if(cost>=(costs.get(node)??Infinity))continue;
   parents.set(node,next);costs.set(node,cost);open.add(node);
  }
 }
 return null;
}

export function createRoadNetwork(outline,solids,places){
 const safe=(p,r=PLAYER_RADIUS+.06)=>canOccupy(outline,solids,p[0],GROUND_Y,p[1],r,PLAYER_HEIGHT);
 const clear=(a,b,r)=>{
  const steps=Math.max(1,Math.ceil(distance(a,b)/.08));
  for(let i=0;i<=steps;i++){const t=i/steps;if(!safe([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],r))return false;}
  return true;
 };
 const key=(x,z)=>x+','+z, nodes=new Map(), edges=new Map(), offsets=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
 for(let x=Math.floor(Math.min(...outline.map(p=>p[0])));x<=Math.max(...outline.map(p=>p[0]));x++)
  for(let z=Math.floor(Math.min(...outline.map(p=>p[1])));z<=Math.max(...outline.map(p=>p[1]));z++)
   if(safe([x,z]))nodes.set(key(x,z),[x,z]);
 for(const [id,[x,z]] of nodes)edges.set(id,offsets.flatMap(([dx,dz])=>{
  const target=key(x+dx,z+dz);
  return nodes.has(target)&&clear([x,z],nodes.get(target))?[[target,Math.hypot(dx,dz)]]:[];
 }));
 const spawn=key(-10,-8), component=new Set([spawn]), queue=[spawn];
 for(let i=0;i<queue.length;i++)for(const [id] of edges.get(queue[i])??[])if(!component.has(id)){component.add(id);queue.push(id);}
 const closest=(p,predicate)=>{let best,min=Infinity;for(const [id,point] of nodes){const d=distance(p,point);if(d<min&&predicate(id,point,d)){best=id;min=d;}}return best;};
 const entrances=new Map(places.flatMap(p=>{
  const id=p.entrances?.map(point=>key(...point)).find(id=>component.has(id))??
   closest(p.position,(id,_,d)=>component.has(id)&&d<=Math.max(p.size[0],p.size[2])+2);
  return id?[[p.id,id]]:[];
 }));
 return {nodes,edges,entrances,clear,safe,route(start,placeId){
  const from=closest(start,(_,point,d)=>d<=2&&clear(start,point,PLAYER_RADIUS)),to=entrances.get(placeId);
  if(!from||!to)return null;
  const ids=aStar(from,to,id=>edges.get(id),id=>distance(nodes.get(id),nodes.get(to)));
  return ids?[start,...ids.map(id=>nodes.get(id))]:null;
 }};
}
