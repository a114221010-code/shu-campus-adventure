import test from 'node:test';
import assert from 'node:assert/strict';
import { locations,campusOutline } from '../data/places.mjs';
import { offlineSolids } from '../data/scene-colliders.mjs';
import { searchPlaces,createRoadNetwork,aStar } from '../src/core/navigation.mjs';
const network=createRoadNetwork(campusOutline,offlineSolids,locations);

test('21 unique IDs, exact search, checked aliases, fuzzy results and ambiguity',()=>{
 assert.equal(new Set(locations.map(p=>p.placeId)).size,21);
 for(const p of locations){
  assert.equal(searchPlaces(locations,p.id)[0],p);
  assert.equal(searchPlaces(locations,p.name)[0],p);
 }
 assert.equal(searchPlaces(locations,'圖書舘')[0].id,'08');
 assert.deepEqual(searchPlaces(locations,'廣電大樓').slice(0,2).map(p=>p.id),['07','10']);
 assert.equal(searchPlaces(locations,'Library').length,0);
});
test('five representative routes and all 21 entrances are clear',()=>{
 for(const [from,to] of [['01','08'],['01','12'],['06','04'],['08','11'],['14','18'],...locations.map(p=>['01',p.id])]){
  const start=network.nodes.get(network.entrances.get(from));
  const route=network.route(start,to);
  assert.ok(route,from+' -> '+to);
  assert.deepEqual(route.at(-1),network.nodes.get(network.entrances.get(to)));
  for(let i=1;i<route.length;i++)assert.ok(network.clear(route[i-1],route[i]));
 }
 assert.equal(network.route([100,100],'01'),null);
});
test('A* equals Dijkstra distances and handles no route and same node',()=>{
 const start=network.entrances.get('01'),goal=network.entrances.get('18');
 const neighbors=id=>network.edges.get(id);
 const estimate=id=>Math.hypot(...network.nodes.get(id).map((v,i)=>v-network.nodes.get(goal)[i]));
 const cost=path=>path.slice(1).reduce((sum,id,i)=>sum+neighbors(path[i]).find(([n])=>n===id)[1],0);
 assert.ok(Math.abs(cost(aStar(start,goal,neighbors,estimate))-cost(aStar(start,goal,neighbors)))<1e-9);
 assert.deepEqual(aStar(start,start,neighbors),[start]);
 assert.equal(aStar('a','b',()=>[]),null);
});
