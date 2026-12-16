import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { lstat, mkdtemp, realpath, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const browserPath = process.env.SHU_BROWSER || [
 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
 'C:/Program Files/Google/Chrome/Application/chrome.exe',
 '/usr/bin/chromium', '/usr/bin/google-chrome',
].find(existsSync);
if (!browserPath) throw Error('Set SHU_BROWSER to an existing Chromium browser executable.');
const instrument = `
window.audit={
 nav:()=>({destination,autoWalking,route,position:playerXZ()}),
 reach:id=>{const [x,z]=getNetwork().nodes.get(getNetwork().entrances.get(id));playerCharacter.position.set(x,GROUND_Y,z);grounded=true;verticalSpeed=0;lastNavCheck=-1000;updateNavigation(performance.now());},
 meet:place=>openGuideDialogue(guideCharacters.find(g=>g.placeId===place)),
 select:id=>selectLocation(id,false), closeGuide:()=>closeGuideDialogue(),
 oneStep:id=>{const net=getNetwork(),goal=net.entrances.get(id),[near]=net.edges.get(goal)[0];const [x,z]=net.nodes.get(near);audit.reset(x,z);planRoute(id);},
 progress:()=>progress.state,
 snapshot:()=>({ready:sceneReady,raf:!!animationHandle,player:playerCharacter?.position.toArray(),yaw:controls?.getAzimuthalAngle(),distance:controls?.getDistance(),actual:renderedCamera?.position.toArray(),keys:[...movementKeys],stick:[stick.id,stick.x,stick.z],pointers:[...canvasPointers],panel:currentPage,guide:!!activeDialogueGuide,detail:$('detailCard').classList.contains('show'),selectedId,spin:autoSpin,tween:!!cameraTween,labels:labelsVisible,places:modelById.size,crowd:crowdAgents.length,guides:guideCharacters.length,mode:viewMode,low:lowQuality,dpr:renderer?.getPixelRatio(),over:overview}),
 reset:(x=0,z=0)=>{clearInput();closeGuideDialogue();hideDetails();controls.enableDamping=false;controls.update();controls.enableDamping=true;playerCharacter.position.set(x,GROUND_Y,z);playerCharacter.rotation.y=0;verticalSpeed=0;grounded=true;viewMode=3;autoSpin=false;cameraTween=null;resetChase();following=true;},
 nearGuide:()=>{const p=guideCharacters[0].mesh.position;playerCharacter.position.set(p.x+1,GROUND_Y,p.z);},
 pick:()=>{const c=$('sceneCanvas'),r=c.getBoundingClientRect();for(const label of labelById.values()){const p=label.getWorldPosition(new THREE.Vector3()).project(renderedCamera),x=Math.round(r.left+(p.x/2+.5)*r.width),y=Math.round(r.top+(.5-p.y/2)*r.height);if(p.z>0&&p.z<1&&document.elementFromPoint(x,y)===c)return [x,y];}},
 world:()=>{
  const routes=[...new Set(crowdAgents.map(a=>a.route))];
  const legalRoutes=routes.every(route=>Array.from({length:Math.ceil(route.total*8)+1},(_,i)=>routeSample(route,Math.min(route.total,i/8)).position).every(p=>canNpcStand(p.x,p.z)));
  return {routes:routes.length,legalRoutes,legalAgents:crowdAgents.every(a=>canNpcStand(a.mesh.position.x,a.mesh.position.z)),guides:guideCharacters.map(g=>({id:g.id,z:g.mesh.position.z,x:g.mesh.position.x,legal:canWalk(g.mesh.position.x,GROUND_Y,g.mesh.position.z,NPC_RADIUS)})),
   gate:[canWalk(-18,GROUND_Y,18),canWalk(-18+4*.38,GROUND_Y,18)],edge:canWalk(-39,GROUND_Y,-26),spawn:canWalk(-10,GROUND_Y,-8),ground:new THREE.Box3().setFromObject(scene.getObjectByName('campusGround')).max.y};
 },
 timing:()=>{
  const saved=playerCharacter.position.clone();const result=[];
  for(const hz of [15,30,60]){
   audit.reset(0,0);movementKeys.add('w');
   for(let frame=0;frame<hz;frame++){const n=Math.ceil(60/hz);for(let i=0;i<n;i++)updatePlayerMovement(1/hz/n,1500+frame*1000/hz);}
   result.push(Math.hypot(playerCharacter.position.x,playerCharacter.position.z));
  }
  audit.reset(saved.x,saved.z);return result;
 },
 knock:()=>{
  const agent=crowdAgents.find(({mesh})=>canNpcStand(mesh.position.x-.6,mesh.position.z));
  const start=agent.mesh.position.clone(),now=performance.now();
  agent.bumpCooldownUntil=0;agent.knockbackAt=0;
  playerCharacter.position.copy(start).add(new THREE.Vector3(.85,0,0));
  bumpCrowdAgent(agent,now);updateCrowd(.15,now+150);
  const end=agent.mesh.position;return {moved:end.distanceTo(start),legal:canNpcStand(end.x,end.z)};
 },
 wallCamera:()=>{
  audit.reset(-21,-7);const box=solids.find(b=>b.min.x<-16&&b.max.x>-16&&b.min.z<-7&&b.max.z>-7);
  const x=box.min.x-PLAYER_RADIUS-.15;playerCharacter.position.set(x,GROUND_Y,-7);
  controls.target.set(x,1.8,-7);camera.position.set(box.max.x+2,2,-7);controls.update();updateRenderedCamera();
  const actual=renderedCamera.position.x;
  camera.position.set(x-5,2,-7);controls.update();
  updateRenderedCamera(.016);const first=renderedCamera.position.distanceTo(playerCharacter.position);
  updateRenderedCamera(.18);const later=renderedCamera.position.distanceTo(playerCharacter.position);
  return {actual,wall:box.min.x,first,later};
 },
 invalid:()=>playerCharacter.position.set(-100,GROUND_Y,-100),
 lose:()=>renderer.getContext().getExtension('WEBGL_lose_context').loseContext(),
 perf:(duration=3500)=>new Promise(resolve=>{
  let begin, prior, frames=0, maxGap=0;
  function sample(now){
   begin??=now;if(prior)maxGap=Math.max(maxGap,now-prior);prior=now;frames++;
   if(now-begin<duration){requestAnimationFrame(sample);return;}
   const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
   resolve({fps:(frames-1)*1000/(now-begin),maxGap,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,dpr:renderer.getPixelRatio(),width:renderer.domElement.width,height:renderer.domElement.height,shadows:renderer.shadowMap.enabled,gpu:gl.getParameter(debug?debug.UNMASKED_RENDERER_WEBGL:gl.RENDERER)});
  }
  requestAnimationFrame(sample);
 })
};
`;
const html=readFileSync(path.join(root,'index.html'),'utf8');
const files=new Map([
 ['/', ['text/html; charset=utf-8',html]],
 ['/probe', ['text/html; charset=utf-8',html.replace('const showPage=initPages(page=>', instrument+'\nconst showPage=initPages(page=>')]],
 ...['/src/core/app.js','/src/core/exploration.mjs','/data/places.mjs','/data/scene-colliders.mjs','/src/core/navigation.mjs','/src/core/mvp-ui.mjs','/src/core/progress.mjs','/css/home.css','/assets/icons/compass.svg'].map(file=>[
  file,[file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':'text/javascript',readFileSync(path.join(root,file))],
 ]),
]);
const server=createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname.replace(/^\/shu-campus-adventure(?=\/)/,'');
 const item=files.get(pathname);
 if(!item){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':item[0]}).end(item[1]);
});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
async function until(fn, timeout=9000){
 for(const end=Date.now()+timeout;Date.now()<end;){
  const value=await fn();
  if(value)return value;
  await delay(50);
 }
 throw Error('Timed out');
}
const profile=await mkdtemp(path.join(tmpdir(),'shu-day02-'));
let browser, socket;
const totals={PASS:0,FAIL:0,BLOCKED:0};
async function run(label,fn){
 if(process.env.SHU_TEST_MATCH&&!label.includes(process.env.SHU_TEST_MATCH))return;
 try{const evidence=await fn();totals.PASS++;console.log('PASS',label,JSON.stringify(evidence??{}));}
 catch(error){totals.FAIL++;console.log('FAIL',label,error.message);}
}
try {
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const base='http://127.0.0.1:'+server.address().port+'/shu-campus-adventure';
 browser=spawn(browserPath,[...(process.env.SHU_HEADED?[]:['--headless=new']),'--remote-debugging-port=0','--user-data-dir='+profile,'--no-first-run','--disable-extensions','--disable-background-networking','--enable-unsafe-swiftshader','about:blank'],{windowsHide:true,stdio:'ignore'});
 let launchError;browser.once('error',error=>{launchError=error;});
 const port=await until(()=>{
  if(launchError)throw launchError;
  try{return readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split(/\r?\n/)[0];}catch{return null;}
 });
 const tab=await until(async()=> (await (await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(t=>t.type==='page'&&t.url==='about:blank'));
 socket=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((resolve,reject)=>{socket.addEventListener('open',resolve,{once:true});socket.addEventListener('error',reject,{once:true});});
 let messageId=0;
 const pending=new Map(),exceptions=[],startupErrors=[];
 socket.addEventListener('message',event=>{
  const msg=JSON.parse(event.data);
  if(msg.method==='Runtime.exceptionThrown')exceptions.push(msg.params.exceptionDetails.text);
  if(msg.method==='Runtime.consoleAPICalled'&&msg.params.type==='error'){
   startupErrors.push(msg.params.args.map(arg=>arg.description??arg.value).join(' '));
  }
  if(!pending.has(msg.id))return;
  const [resolve,reject]=pending.get(msg.id);pending.delete(msg.id);
  if(msg.error)reject(Error(msg.error.message));else resolve(msg.result);
 });
 const cdp=(method,params={})=>new Promise((resolve,reject)=>{
  pending.set(++messageId,[resolve,reject]);socket.send(JSON.stringify({id:messageId,method,params}));
 });
 const evaluate=async expression=>{
  const response=await cdp('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
  if(response.exceptionDetails)throw Error(response.exceptionDetails.exception?.description??response.exceptionDetails.text);
  return response.result.value;
 };
 const snap=()=>evaluate('audit.snapshot()');
 const elClick=id=>evaluate('document.getElementById('+JSON.stringify(id)+').click()');
 const panel=page=>evaluate('document.querySelector(".adventure-nav [data-page='+page+']").click()');
 const start=()=>evaluate("document.querySelector('#homePage [data-page=explore]').click()");
 const coords=selector=>evaluate('(()=>{const r=document.querySelector('+JSON.stringify(selector)+').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()');
 const keyInfo={w:['KeyW',87],e:['KeyE',69],v:['KeyV',86],m:['KeyM',77],j:['KeyJ',74],Shift:['ShiftLeft',16],ArrowUp:['ArrowUp',38],Escape:['Escape',27],Enter:['Enter',13],' ':['Space',32]};
 const key=(type,k,more={})=>cdp('Input.dispatchKeyEvent',{type,key:k,code:keyInfo[k][0],windowsVirtualKeyCode:keyInfo[k][1],...more});
 const down=(k='w')=>key('rawKeyDown',k),up=(k='w')=>key('keyUp',k);
 const press=async k=>{await key('keyDown',k,k==='Enter'?{text:'\r'}:k===' '?{text:' '}:{});await up(k);};
 const mouse=(type,x,y,params={})=>cdp('Input.dispatchMouseEvent',{type,x,y,...params});
 const md=(x,y)=>mouse('mousePressed',x,y,{button:'left',buttons:1,clickCount:1});
 const mm=(x,y)=>mouse('mouseMoved',x,y,{buttons:1});
 const mu=(x,y)=>mouse('mouseReleased',x,y,{button:'left',buttons:0,clickCount:1});
 const click=async (x,y)=>{await md(x,y);await mu(x,y);};
 const touch=(type,points)=>cdp('Input.dispatchTouchEvent',{type,touchPoints:points.map(([id,x,y])=>({id,x,y}))});
 const dist=(a,b)=>Math.hypot(...a.player.map((v,i)=>v-b.player[i]));
 const angle=(a,b)=>Math.abs(Math.atan2(Math.sin(b.yaw-a.yaw),Math.cos(b.yaw-a.yaw)))*180/Math.PI;
 const n=value=>Number(value.toFixed(3));
 const delta=(a,b)=>({walk:n(dist(a,b)),yaw:n(angle(a,b)),zoom:n(Math.abs(a.distance-b.distance))});
 const both=(a,b)=>{
  const d=delta(a,b);assert.ok(d.walk>.05&&d.yaw>.7,JSON.stringify(d));return d;
 };
 const reset=async (x=0,z=0)=>{await evaluate('audit.reset('+x+','+z+')');await delay(90);return snap();};
 const drag=async (x,y,width=44)=>{
  for(let i=1;i<=3;i++){await mm(x+width*i/3,y);await delay(55);}
  return snap();
 };
 const resize=(width,height,mobile,deviceScaleFactor=1)=>cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor,mobile});
 await cdp('Page.enable');await cdp('Runtime.enable');await resize(1100,750,false);
 await cdp('Page.navigate',{url:base+'/probe?debugInput'});
 await cdp('Page.bringToFront');
 await until(()=>evaluate('!!window.audit'));
 console.log('ENV',await evaluate('navigator.userAgent'),process.platform,process.version);
 await start();await until(async()=>{
  if(await evaluate("document.getElementById('loading').classList.contains('error')")){
   throw Error((await evaluate("document.getElementById('loadingMessage').textContent"))+' '+startupErrors.join('\n'));
  }
  return (await snap()).ready;
 },15000);
 const [x,y]=await coords('#sceneCanvas');
 await run('TC003 TC005 TC010 TC023 TC025 navigation, counts, search and card',async()=>{
  for(const page of ['map','tasks','personal','home','explore']){await panel(page);assert.equal((await snap()).panel,page);}
  const current=await snap();
  assert.deepEqual([current.places,current.crowd,current.guides],[21,30,3]);
  for(let id=1;id<=21;id++){
   const code=String(id).padStart(2,'0');
   assert.equal(await evaluate(`(()=>{const input=document.getElementById('searchInput');input.value='${code}';input.dispatchEvent(new Event('input'));return document.querySelector('.place-row .num')?.textContent})()`),code);
  }
  await evaluate("document.querySelector('.place-row').click()");assert.equal((await snap()).selectedId,'21');
  await evaluate("const input=document.getElementById('searchInput');input.value='';input.dispatchEvent(new Event('input'));");
 });
 await run('TC007 TC008 TC009 TC010 legal gate, edge, spawn, all patrols and guides',async()=>{
  const w=await evaluate('audit.world()');
  assert.deepEqual(w.gate,[true,false]);assert.equal(w.edge,false);assert.ok(w.spawn);
  assert.ok(Math.abs(w.ground-.05)<.002,JSON.stringify(w));
  assert.equal(w.routes,8);assert.ok(w.legalRoutes&&w.legalAgents);
  assert.ok(w.guides.every(guide=>guide.legal));assert.equal(w.guides[2].z,6);
  return w;
 });
 await run('T01 mouse after W',async()=>{await reset();await down();await delay(125);const a=await snap();await md(x,y);const b=await drag(x,y);await mu(x+44,y);await up();
  try{return both(a,b);}catch(error){
   console.log('T01 input trace',await evaluate("window.shuInputTrace.filter(e=>e.event!=='frame').slice(-18)"));
   throw error;
  }
 });
 await run('T02 W after mouse',async()=>{await reset();await md(x,y);await mm(x+12,y);await down();const a=await snap();const b=await drag(x+12,y);await mu(x+56,y);await up();return both(a,b);});
 await run('T03 arrow and mouse',async()=>{await reset();await down('ArrowUp');await delay(100);const a=await snap();await md(x,y);const b=await drag(x,y);await mu(x+44,y);await up('ArrowUp');return both(a,b);});
 await run('T04 repeat five drags',async()=>{
  await reset();await down();const evidence=[];
  try{for(let i=0;i<5;i++){const a=await snap(),width=i%2?-30:30;await md(x,y);const b=await drag(x,y,width);await mu(x+width,y);evidence.push(both(a,b));}}
  finally{await up();}
  return evidence;
 });
 await run('T05 wheel and W',async()=>{await reset();await down();const a=await snap();await mouse('mouseWheel',x,y,{deltaX:0,deltaY:-180});await delay(180);const b=await snap();await up();const d=delta(a,b);assert.ok(d.walk>.05&&d.zoom>.1,JSON.stringify(d));return d;});
 await run('T06 release mouse first',async()=>{await reset();await down();await md(x,y);await drag(x,y);await mu(x+44,y);const a=await snap();await delay(170);const b=await snap();await up();assert.ok(dist(a,b)>.05);return delta(a,b);});
 await run('T07 release W first',async()=>{await reset();await down();await md(x,y);await mm(x+10,y);await delay(75);await up();const a=await snap();const b=await drag(x+10,y);await mu(x+54,y);assert.equal(dist(a,b),0);assert.ok(angle(a,b)>1);return delta(a,b);});
 await run('T08 move while operating buttons and location selection',async()=>{
  await reset();await down();const a=await snap();
  await click(...await coords('#labelsButton'));await delay(120);const b=await snap();assert.notEqual(a.labels,b.labels);assert.ok(dist(a,b)>.05);
  await click(...await coords('#labelsButton'));await click(...await coords('#spinButton'));await delay(110);assert.ok((await snap()).spin);await click(...await coords('#spinButton'));
  const [px,py]=await until(()=>evaluate('audit.pick()'));await click(px,py);const c=await snap();await delay(140);const d=await snap();await up();
  assert.ok(c.detail&&c.selectedId&&d.tween&&dist(c,d)>.05,JSON.stringify({c,d}));
  return {button:delta(a,b),pick:c.selectedId,afterPick:delta(c,d)};
 });
 await run('decorative scene overlays pass input through to the canvas',async()=>{
  for(const selector of ['.scene-hint','.scene-credit']){
   const [px,py]=await coords(selector);
   assert.equal(await evaluate('document.elementFromPoint('+px+','+py+')?.id'),'sceneCanvas');
  }
 });
 await run('T10 dialogue and navigation stop held movement',async()=>{
  await reset();await evaluate('audit.nearGuide()');await down();await delay(70);await press('e');
  const a=await snap();assert.ok(a.guide);await delay(100);assert.equal(dist(a,await snap()),0);
  await press('Escape');assert.equal((await snap()).guide,false);await up();await down();await panel('home');const b=await snap();await delay(100);
  assert.equal(dist(b,await snap()),0);assert.equal(b.raf,false);await panel('explore');await key('rawKeyDown','w',{autoRepeat:true});await delay(100);assert.equal(dist(b,await snap()),0);await up();
 });
 await run('D2-01 native focus, text, release, search and Escape',async()=>{
  await reset();await evaluate("document.getElementById('labelsButton').focus()");await down();assert.deepEqual((await snap()).keys,['w']);
  await evaluate("document.getElementById('searchInput').focus()");await up();assert.deepEqual((await snap()).keys,[]);
  await cdp('Input.insertText',{text:'08'});assert.equal(await evaluate("document.querySelector('#searchInput').value"),'08');await press('Enter');assert.equal((await snap()).selectedId,'08');
  await press('Escape');assert.equal((await snap()).detail,false);await evaluate("document.getElementById('labelsButton').focus()");
  const a=await snap();await press('Enter');assert.notEqual((await snap()).labels,a.labels);await press(' ');assert.equal((await snap()).labels,a.labels);
  await press('m');assert.equal((await snap()).panel,'map');await panel('explore');await press('j');assert.equal((await snap()).panel,'tasks');await panel('explore');
 });
 await run('TC011 TC012 TC013 walking, Shift run, jump and landing',async()=>{
  const a=await reset();await down();await delay(380);await up();const b=await snap();
  const c=await reset();await down('Shift');await down();await delay(380);await up();await up('Shift');const d=await snap();
  assert.ok(dist(c,d)>dist(a,b)*1.2,JSON.stringify({walk:dist(a,b),run:dist(c,d)}));
  await reset();await evaluate("document.activeElement.blur()");await press(' ');await delay(230);const air=await snap();assert.ok(air.player[1]>.4);
  await until(async()=> (await snap()).player[1]===.05);
  return {walk:n(dist(a,b)),run:n(dist(c,d)),jumpY:n(air.player[1])};
 });
 await run('D2-04 simulated 15, 30 and 60 Hz in the browser',async()=>{
  const travel=await evaluate('audit.timing()');
  for(const meters of travel)assert.ok(Math.abs(meters-4.8)<.03,JSON.stringify(travel));
  return travel.map(n);
 });
 await run('TC014 TC015 TC028 two cameras, wall clearance and safe recovery',async()=>{
  await reset();await press('v');const first=await until(async()=>{const s=await snap();return s.mode===1&&Math.abs(s.actual[1]-s.player[1]-1.83)<.02?s:null;});
  await press('v');assert.equal((await snap()).mode,3);
  const wall=await evaluate('audit.wallCamera()');assert.ok(wall.actual<wall.wall,JSON.stringify(wall));
  assert.ok(wall.later>wall.first,JSON.stringify(wall));
  await evaluate('audit.invalid()');await elClick('recoverButton');const p=(await snap()).player;assert.ok(p[0]>-40&&p[2]>-28);
  return {eye:n(first.actual[1]-first.player[1]),wall,recovered:p};
 });
 await run('D2-08 NPC moves away within the legal campus',async()=>{
  await reset();const evidence=await evaluate('audit.knock()');
  assert.ok(evidence.legal&&evidence.moved>.01,JSON.stringify(evidence));return evidence;
 });
 await run('TC017 TC022 background clears input and halts RAF',async()=>{
  await reset();await down();await evaluate("Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));");
  const a=await snap();await delay(120);assert.equal(dist(a,await snap()),0);assert.equal(a.raf,false);assert.deepEqual(a.keys,[]);
  await evaluate("delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));");await up();assert.ok((await snap()).raf);
 });
 await run('TC029 IMM-027 IMM-028 high and low quality sample',async()=>{
  await resize(1098,750,false,1.5);await reset();
  const perf='Promise.race([audit.perf(),new Promise((_,reject)=>setTimeout(()=>reject(new Error("Animation frame sampling timed out")),12000))])';
  const high=await evaluate(perf);await elClick('qualityButton');assert.ok((await snap()).low);
  const low=await evaluate(perf);assert.ok(low.dpr<=1&&low.width<high.width&&high.shadows&&!low.shadows,JSON.stringify({high,low}));
  const a=await snap();await down();await delay(150);await up();assert.ok(dist(a,await snap())>.05);
  await elClick('qualityButton');return {high,low};
 });
 await resize(520,780,true);await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await evaluate("if(!document.getElementById('sidebar').classList.contains('collapsed'))document.getElementById('sidebarToggleMobile').click();");
 await delay(310);
 await run('T09 stick and orbit in both orders',async()=>{
  const [sx,sy]=await coords('#stick'),[cx,cy]=await coords('#sceneCanvas'),results=[];
  for(const stickFirst of [true,false]){
   await reset();
   if(stickFirst){await touch('touchStart',[[1,sx+35,sy]]);await touch('touchStart',[[1,sx+35,sy],[2,cx,cy]]);}
   else{await touch('touchStart',[[2,cx,cy]]);await touch('touchMove',[[2,cx+8,cy]]);await touch('touchStart',[[2,cx+8,cy],[1,sx+35,sy]]);}
   const a=await snap();await touch('touchMove',[[1,sx+37,sy],[2,cx+46,cy]]);await delay(180);const b=await snap();
   await touch('touchCancel',[]);assert.deepEqual((await snap()).stick,[null,0,0]);results.push(both(a,b));
  }
  return results;
 });
 await run('D2-06 touch buttons both orders, tap, pinch and cancellation',async()=>{
  await reset();const [sx,sy]=await coords('#stick'),[cx,cy]=await coords('#sceneCanvas'),[bx,by]=await coords('#labelsButton');
  for(const stickFirst of [true,false]){
   const a=await snap();
   if(stickFirst)await touch('touchStart',[[1,sx+36,sy]]);else await touch('touchStart',[[2,bx,by]]);
   await touch('touchStart',[[1,sx+36,sy],[2,bx,by]]);
   try{await touch('touchEnd',[[2,bx,by]]);}catch{await touch('touchMove',[[1,sx+38,sy]]);}
   await delay(110);const b=await snap();await touch('touchEnd',[]);
   assert.notEqual(a.labels,b.labels);assert.ok(b.stick[1]>.8&&dist(a,b)>.05);
  }
  await touch('touchStart',[[3,sx+4,sy]]);assert.deepEqual((await snap()).stick.slice(1),[0,0]);
  await touch('touchMove',[[3,sx+30,sy-30]]);const d=(await snap()).stick;assert.ok(d[1]>0&&d[2]<0&&Math.abs(Math.hypot(d[1],d[2])-1)<.01);
  await evaluate("document.getElementById('stick').releasePointerCapture(audit.snapshot().stick[0]);");
  await touch('touchMove',[[3,sx+65,sy-50]]);await until(async()=> (await snap()).stick[0]===null);await touch('touchEnd',[]);
  await touch('touchStart',[[4,cx,cy]]);await touch('touchMove',[[4,cx+40,cy]]);await touch('touchMove',[[4,cx,cy]]);await touch('touchEnd',[]);assert.equal((await snap()).detail,false);
  await touch('touchStart',[[5,cx,cy],[6,cx+48,cy]]);await touch('touchMove',[[5,cx-22,cy],[6,cx+70,cy]]);await touch('touchEnd',[]);assert.equal((await snap()).detail,false);
  await elClick('viewDefault');await delay(180);
  const [px,py]=await until(()=>evaluate('audit.pick()'));await touch('touchStart',[[7,px,py]]);await touch('touchEnd',[]);assert.ok((await snap()).detail);
 });
 await cdp('Emulation.setTouchEmulationEnabled',{enabled:false});await resize(1100,750,false);
 await run('Day 3 map planning, 3D autowalk, takeover and cancellation',async()=>{
  await reset();await panel('map');
  await evaluate("document.getElementById('mapPlaces').value='06';document.getElementById('mapPlaces').dispatchEvent(new Event('change'));");
  await evaluate("document.querySelector('#mapInfo button').click()");
  const planned=await evaluate('audit.nav()');assert.equal(planned.destination,'06');assert.ok(planned.route.length>2);
  await panel('explore');await elClick('autoRoute');
  await until(async()=> (await evaluate('audit.nav()')).autoWalking);
  await until(async()=>{const now=await evaluate('audit.nav()');return Math.hypot(now.position[0]-planned.position[0],now.position[1]-planned.position[1])>.3;});
  await down();await until(async()=> !(await evaluate('audit.nav()')).autoWalking);await up();
  await elClick('cancelRoute');assert.equal((await evaluate('audit.nav()')).route,null);
  await evaluate("audit.oneStep('06')");await elClick('autoRoute');
  await until(async()=> (await evaluate('audit.nav()')).destination===null);
  assert.ok(await evaluate("document.getElementById('routeStatus').textContent.startsWith('已抵達')"));
 });
 await run('Day 4 real UI, visits, quest rewards, hidden quiz and persistent checkpoint',async()=>{
  await reset();
  for(const [i,id] of ['06','01','08'].entries()){
   await evaluate("audit.select('"+id+"');audit.reach('"+id+"');audit.meet('"+id+"');audit.closeGuide()");
   const before=await evaluate('audit.progress()');
   assert.ok(before.read.includes(id)&&before.visited.includes(id)&&before.talked.includes(['plaza-guide','gate-guide','library-guide'][i]),JSON.stringify(before));
   await panel('tasks');
   const index=[2,0,1][i];
   await evaluate('document.querySelectorAll("#questList article")['+index+'].querySelector("button").click()');
   if(i===0){
    await evaluate('Array.from(document.querySelectorAll("#questList article")['+index+'].querySelectorAll("button")).at(-1).click()');
    assert.ok(!(await evaluate('audit.progress()')).started.includes('square'));
    await evaluate('document.querySelectorAll("#questList article")['+index+'].querySelector("button").click()');
   }
   await evaluate('document.querySelectorAll("#questList article")['+index+'].querySelector("button").click()');
   const after=await evaluate('audit.progress()');
   assert.equal(after.finished.length,i+1,JSON.stringify(after));
   await panel('explore');
  }
  await evaluate("audit.select('14');audit.reach('14')");
  await panel('tasks');
  await evaluate('document.querySelectorAll("#questList article")[3].querySelector("button").click()');
  await evaluate('document.querySelectorAll("#questList article")[3].querySelectorAll("button")[1].click()');
  await evaluate('document.querySelectorAll("#questList article")[3].querySelector("button").click()');
  await panel('personal');await elClick('saveProgress');
  assert.deepEqual((await evaluate('audit.progress()')).finished,['square','gate','library','hidden']);
  await cdp('Page.reload');await until(()=>evaluate("!!window.audit&&!document.getElementById('continueGame').disabled"));
  await elClick('continueGame');await until(async()=> (await snap()).ready);
  assert.equal((await evaluate('audit.progress()')).finished.length,4);
  assert.equal((await evaluate('audit.nav()')).autoWalking,false);
  await panel('personal');
  const confirm=new Promise(resolve=>{
   function onDialog(event){if(JSON.parse(event.data).method==='Page.javascriptDialogOpening'){socket.removeEventListener('message',onDialog);resolve();}}
   socket.addEventListener('message',onDialog);
  });
  const resetClick=elClick('resetProgress').catch(()=>{});
  await Promise.race([confirm,delay(3000).then(()=>{throw Error('Reset confirmation absent');})]);
  await cdp('Page.handleJavaScriptDialog',{accept:true});await resetClick;
  await until(()=>evaluate("!!window.audit&&document.getElementById('continueGame').disabled"));
  assert.equal((await evaluate('audit.progress()')).finished.length,0);
  await start();await until(async()=> (await snap()).ready);
 });
 await run('TC027 runtime WebGL context loss yields 21 text entries',async()=>{
  await evaluate('audit.lose()');await until(()=>evaluate("document.querySelector('#loading').classList.contains('error')"));
  assert.equal(await evaluate("document.querySelectorAll('#textFallback details').length"),21);assert.equal((await snap()).raf,false);
 });
 await run('TC027 unavailable WebGL yields 21 text entries in the production HTML',async()=>{
  const injected=await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`const get=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')||type==='experimental-webgl'?null:get.call(this,type,...args);};`});
  await cdp('Page.navigate',{url:base+'/?nogpu=1'});await until(()=>evaluate("location.search==='?nogpu=1'&&document.readyState==='complete'"));
  await start();await until(()=>evaluate("document.querySelector('#loading').classList.contains('error')"));
  assert.equal(await evaluate("document.querySelectorAll('#textFallback details').length"),21);
  await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:injected.identifier});
 });
 await run('TC027 CDN failure yields 21 text entries in the production HTML',async()=>{
  await cdp('Network.enable');await cdp('Network.setCacheDisabled',{cacheDisabled:true});
  await cdp('Network.setBlockedURLs',{urls:['*cdn.jsdelivr.net/npm/three@0.160.0/*']});
  await cdp('Page.navigate',{url:base+'/?fail=1'});await until(()=>evaluate("location.search==='?fail=1'&&document.readyState==='complete'"));
  await start();await until(()=>evaluate("document.querySelector('#loading').classList.contains('error')"));
  assert.equal(await evaluate("document.querySelectorAll('#textFallback details').length"),21);
  await panel('map');await evaluate("document.getElementById('mapPlaces').value='08';document.getElementById('mapPlaces').dispatchEvent(new Event('change'));document.querySelector('#mapInfo button').click()");
  assert.ok(await evaluate("document.getElementById('mapStatus').textContent.includes('目的地')"));
  await panel('map');await evaluate("document.getElementById('mapPlaces').value='08';document.getElementById('mapPlaces').dispatchEvent(new Event('change'));document.querySelector('#mapInfo button').click()");
  assert.ok(await evaluate("document.getElementById('mapStatus').textContent.includes('08')||document.getElementById('mapStatus').textContent.includes('目的地')"));
 });
 await run('TC027 stalled CDN request times out into text exploration',async()=>{
  await cdp('Network.setBlockedURLs',{urls:[]});
  await cdp('Fetch.enable',{patterns:[{urlPattern:'*cdn.jsdelivr.net/npm/three@0.160.0/*'}]});
  try{
   await cdp('Page.navigate',{url:base+'/?slow=1'});await until(()=>evaluate("location.search==='?slow=1'&&document.readyState==='complete'"));
   const startTime=Date.now();await start();
   await until(()=>evaluate("document.querySelector('#loading').classList.contains('error')"),14500);
   const elapsed=Date.now()-startTime;
   assert.ok(elapsed>=11900&&elapsed<=14500,elapsed);
   assert.equal(await evaluate("document.querySelectorAll('#textFallback details').length"),21);
   return {milliseconds:elapsed};
  } finally {await cdp('Fetch.disable');}
 });
 await run('no uncaught browser exceptions',async()=>assert.deepEqual(exceptions,[]));
} catch(error) {
 totals.BLOCKED++;
 console.error('BLOCKED browser session',error.stack);
} finally {
 socket?.close();browser?.kill();server.close();
 await delay(350);
 try{
  const resolved=await realpath(profile),temp=await realpath(tmpdir());
  if(path.dirname(resolved)===temp&&path.basename(resolved)===path.basename(profile)&&!(await lstat(profile)).isSymbolicLink()){
   await rm(resolved,{recursive:true,force:true,maxRetries:3,retryDelay:150});
  }
 }catch(error){console.error('Temporary browser profile:',error.message);}
}
console.log('TOTAL',JSON.stringify(totals));
if(totals.FAIL||totals.BLOCKED)process.exitCode=1;
