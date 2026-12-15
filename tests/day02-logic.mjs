import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GROUND_Y, insideCampus, canOccupy, stopVertical, moveHorizontal, cameraFraction, patrolRoute } from '../src/core/exploration.mjs';

const outline = [[0,0],[10,0],[10,10],[0,10]];
const wall = {min:{x:4,y:0,z:2}, max:{x:4.4,y:3,z:8}};
const slab = {min:{x:2,y:1,z:2}, max:{x:3,y:1.4,z:3}};
const walk = (x,y,z) => canOccupy(outline,[wall],x,y,z,.35,2.16);

test('Campus polygon includes a clearance margin', () => {
 assert.ok(insideCampus(1, 1, outline, .35));
 assert.equal(insideCampus(.1, 1, outline, .35), false);
 assert.equal(insideCampus(11, 1, outline), false);
});

test('Running substeps cannot tunnel through a wall and still slide along it', () => {
 const p={x:2,y:GROUND_Y,z:3};
 moveHorizontal(p,6,2,walk);
 assert.ok(p.x<4&&p.x>3&&p.z>4);
});

test('Vertical motion lands on obstacles or ground and stops against a ceiling', () => {
 assert.equal(stopVertical([slab],{x:2.5,y:2,z:2.5},.3,.35,.7),1.4);
 assert.ok(Math.abs(stopVertical([slab],{x:2.5,y:.1,z:2.5},.5,.35,.7)-.3)<1e-8);
 assert.equal(stopVertical([],{x:2.5,y:.2,z:2.5},-2,.35,.7),GROUND_Y);
});

test('Camera segment shortens before an obstacle and restores the clear distance', () => {
 const eye={x:2,y:1.8,z:5}, behind={x:8,y:2,z:5};
 const fraction=cameraFraction([wall],eye,behind);
 assert.ok(fraction>.18&&fraction<.34);
 assert.equal(cameraFraction([wall],eye,{x:2,y:2,z:8}),1);
});

test('A blocked patrol section receives a locally walkable detour', () => {
 const path=patrolRoute([[2,4],[8,4]],(x,z)=>walk(x,GROUND_Y,z));
 assert.deepEqual(path[0],[2,4]);
 assert.deepEqual(path.at(-1),[8,4]);
 assert.ok(path.length>2);
 for(let i=1;i<path.length;i++){
  const a=path[i-1], b=path[i];
  for(let j=0;j<=20;j++){
   const t=j/20;
   assert.ok(walk(a[0]+t*(b[0]-a[0]),GROUND_Y,a[1]+t*(b[1]-a[1])));
  }
 }
});
