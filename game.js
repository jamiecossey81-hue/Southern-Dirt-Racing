import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// SOUTHERN DIRT RACING — MAGNOLIA MOTOR SPEEDWAY
// Procedural game-scale interpretation. Not a survey-accurate digital twin.
const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9baebb);
scene.fog = new THREE.Fog(0x9baebb, 230, 620);
const camera = new THREE.PerspectiveCamera(60, innerWidth/innerHeight, .1, 1200);
camera.position.set(0, 25, 90);

const renderer = new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.1;
document.body.appendChild(renderer.domElement);
Object.assign(renderer.domElement.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'0',touchAction:'none'});
scene.add(new THREE.HemisphereLight(0xddeaff,0x503b29,1.7));
const sun=new THREE.DirectionalLight(0xffe5c4,2.3);
sun.position.set(-100,150,90); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-160; sun.shadow.camera.right=160; sun.shadow.camera.top=160; sun.shadow.camera.bottom=-160; scene.add(sun);

const mat=(c,r=.9,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const M={
 grass:mat(0x3d5933), infield:mat(0x536a3e), clay:mat(0x98613e), clayDark:mat(0x70452f),
 groove:mat(0xb27a51), wall:mat(0xc9c6bd), concrete:mat(0x777a78), steel:mat(0x53616a,.6,.55),
 black:mat(0x17191c,.75), white:mat(0xe7e4da), red:mat(0xb52b25), yellow:mat(0xe3bd35),
 glass:mat(0x18313b,.25,.15), tire:mat(0x101113), roof:mat(0x25282b),
 lamp:new THREE.MeshStandardMaterial({color:0xffedc2,emissive:0xffd17a,emissiveIntensity:1.8})
};
function box(parent,w,h,d,material,x,y,z){
 const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);o.position.set(x,y,z);
 o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
function cylinder(parent,rt,rb,h,material,x,y,z,n=12){
 const o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),material);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o;
}

// Game-scale 3/8-mile-style oval proportions.
const T={a:76,b:46,width:19,bank:2.35};
function point(t,lane=0){
 const p=new THREE.Vector3((T.a-lane)*Math.cos(t),0,(T.b-lane*.62)*Math.sin(t));
 const turn=Math.pow(Math.abs(Math.cos(t)),2.1);
 p.y=.1+Math.max(0,lane/T.width)*T.bank*turn;
 return p;
}
function makeSurface(){
 const rows=44,cols=360,v=[],uv=[],idx=[];
 for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
  const lane=r/rows*T.width,t=c/cols*Math.PI*2,p=point(t,lane);
  v.push(p.x,p.y,p.z);uv.push(c/cols*15,r/rows*3);
 }
 for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
  const a=r*(cols+1)+c,b=a+cols+1;idx.push(a,b,a+1,b,b+1,a+1);
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=M.clay.clone();m.side=THREE.DoubleSide;m.map=clayTexture();m.needsUpdate=true;
 const mesh=new THREE.Mesh(g,m);mesh.receiveShadow=true;scene.add(mesh);
}
function clayTexture(){
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
 x.fillStyle='#98613e';x.fillRect(0,0,512,512);
 for(let i=0;i<24000;i++){x.fillStyle=Math.random()>.5?'rgba(42,25,17,.12)':'rgba(230,174,120,.12)';x.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*3,1+Math.random()*2);}
 for(let i=0;i<35;i++){x.strokeStyle='rgba(55,32,20,.10)';x.lineWidth=1+Math.random()*3;x.beginPath();let y=Math.random()*512;x.moveTo(0,y);x.bezierCurveTo(150,y-8,350,y+8,512,y);x.stroke();}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(7,2);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const ground=new THREE.Mesh(new THREE.PlaneGeometry(700,600),M.grass);
ground.rotation.x=-Math.PI/2;ground.position.y=-.6;ground.receiveShadow=true;scene.add(ground);
makeSurface();
// infield and outer berm
const infield=new THREE.Mesh(new THREE.CircleGeometry(1,128),M.infield);
infield.scale.set(57,1,31);infield.rotation.x=-Math.PI/2;infield.position.y=-.28;scene.add(infield);
const apron=new THREE.Mesh(new THREE.RingGeometry(49,54,180),M.clayDark);
apron.rotation.x=-Math.PI/2;apron.position.y=-.12;apron.scale.set(1,.63,1);scene.add(apron);
// visible polished grooves, inside/middle/high lanes
function ringLine(lane,radius,material,yAdd=.08){
 const pts=[];for(let i=0;i<=300;i++){const p=point(i/300*Math.PI*2,lane);p.y+=yAdd;pts.push(p);}
 const curve=new THREE.CatmullRomCurve3(pts);
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,360,radius,5,false),material);scene.add(mesh);
}
ringLine(4,.36,M.clayDark);ringLine(9,.52,M.groove);ringLine(14,.34,M.clayDark);
// outer cushion
ringLine(21,1.25,mat(0x70452f),.24);

// concrete retaining walls and catch fence
for(let i=0;i<180;i++){
 const t=i/180*Math.PI*2,p=point(t,-1.3),q=point(t+.012,-1.3);
 const wall=box(scene,2.9,1,.7,M.wall,p.x,.58,p.z);
 wall.rotation.y=-Math.atan2(q.z-p.z,q.x-p.x);
}
for(let i=0;i<120;i++){
 const t=i/120*Math.PI*2,p=point(t,25);
 cylinder(scene,.13,.18,7,M.steel,p.x,3.5,p.z,8);
}
for(const h of [2,4,6]){
 const pts=[];for(let i=0;i<=240;i++){const p=point(i/240*Math.PI*2,25);pts.push(new THREE.Vector3(p.x,h,p.z));}
 const curve=new THREE.CatmullRomCurve3(pts);scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve,300,.09,5,false),M.steel));
}

// grandstands, bleachers, roof, crowd and press box
const stands=new THREE.Group();scene.add(stands);
for(let r=0;r<13;r++){
 const z=-67-r*1.05,y=.7+r*.55;box(stands,105,.42,1.1,r%2?M.steel:M.concrete,0,y,z);
}
for(const x of [-48,-24,0,24,48])box(stands,.65,11,.65,M.steel,x,5.5,-76);
box(stands,114,.9,18,M.roof,0,8.8,-79);
box(stands,116,.5,1.3,M.red,0,8.1,-88);
for(let i=0;i<120;i++){
 const x=-51+(i%60)*1.72,row=Math.floor(i/60);
 const colors=[0xb52b25,0x245c91,0xe3bd35,0xe8e5dc,0x25282b];
 box(stands,.38,.65,.35,mat(colors[i%5]),x,1.2+row*2.0,-66-row*3.5);
}
box(scene,14,16,11,M.concrete,70,8,-54);box(scene,15,2,12,M.roof,70,17,-54);
box(scene,15,.3,12,M.red,70,18.2,-54);
for(let y=4;y<15;y+=2)box(scene,13,.16,10,M.glass,70,y,-48.3);

// pit road, pit stalls, haulers and garages
const road=new THREE.Mesh(new THREE.PlaneGeometry(175,19),M.concrete);
road.rotation.x=-Math.PI/2;road.position.set(0,-.25,76);scene.add(road);
for(let i=0;i<12;i++){
 const x=-78+i*14;
 box(scene,12,.25,11,M.black,x,-.05,95);
 box(scene,12,.35,11,M.roof,x,4.4,95);
 box(scene,12,.35,.6,i%2?M.red:M.white,x,4.1,89.7);
 for(const dx of [-5.8,5.8])box(scene,.25,4,11,M.steel,x+dx,2,95);
}
for(let i=0;i<5;i++){
 const x=-88+i*44;box(scene,23,7,9,i%2?M.white:M.red,x,3.5,117);
 box(scene,8,3,9,M.black,x-7.5,1.5,117);
}
box(scene,34,8,20,M.concrete,-135,4,-90);box(scene,36,.8,22,M.roof,-135,8.4,-90);

// stadium light poles and fixtures
for(let i=0;i<20;i++){
 const t=i/20*Math.PI*2,p=point(t,37);
 cylinder(scene,.25,.4,25,M.black,p.x,12.5,p.z,10);
 box(scene,7,.6,1.3,M.lamp,p.x,25.2,p.z);
}
// flagstand, start/finish checker stripe and sponsor boards
box(scene,7,1,6,M.roof,-8,5,-76);
for(const x of [-10.5,-5.5])cylinder(scene,.13,.18,5,M.steel,x,2.5,-76);
for(let i=0;i<24;i++)box(scene,1.1,.05,1.4,i%2?M.white:M.black,-13+i*1.1,.22,-46);
for(let i=0;i<22;i++){
 const p=point(i/22*Math.PI*2,29);const sign=box(scene,5,1.7,.25,i%3===0?M.red:(i%3===1?M.white:M.yellow),p.x,3,p.z);
 sign.rotation.y=-i/22*Math.PI*2;
}
// infield water truck: recognizable tanker silhouette
const waterTruck=new THREE.Group();scene.add(waterTruck);waterTruck.position.set(-29,.1,13);
box(waterTruck,7,2.1,3.2,M.blue,0,1.3,0);box(waterTruck,2.2,1.8,2.9,M.white,-2.4,2,0);
const tank=cylinder(waterTruck,1.15,1.15,4,M.steel,1.4,2.5,0,20);tank.rotation.z=Math.PI/2;
for(const x of [-2.3,2.3])for(const z of [-1.35,1.35]){
 const w=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.35,16),M.tire);w.rotation.z=Math.PI/2;w.position.set(x,.62,z);waterTruck.add(w);
}
// pine tree perimeter
function pine(x,z,s){
 const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(s);scene.add(g);
 cylinder(g,.3,.42,4,mat(0x57432e),0,2,0,8);
 for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(2.6-i*.4,4.6,8),mat(i%2?0x29462c:0x365a35));c.position.y=4.4+i*2;g.add(c);}
}
for(let i=0;i<90;i++){
 const side=i%4,a=(Math.random()-.5)*520;
 pine(side<2?a:(side===2?-245:245),side<2?(side===0?-220:220):a,.7+Math.random()*.7);
}

// Detailed stock-car fallback, not primitive box cars.
function detailedCar(color){
 const g=new THREE.Group(),paint=mat(color,.38,.18),dark=mat(0x151719,.72),chrome=mat(0x9ba3a8,.35,.8);
 // lower chassis and sculpted body sections
 box(g,2.35,.42,4.45,dark,0,.62,0);
 const body=box(g,2.45,.72,4.2,paint,0,1.02,0);
 const hood=box(g,2.22,.24,1.42,paint,0,1.42,1.15);
 const trunk=box(g,2.18,.22,.85,paint,0,1.4,-1.58);
 const cabin=box(g,1.68,.76,1.85,M.glass,0,1.68,-.1);
 cabin.rotation.x=-.06;
 // roof panel, windshield and side window frames
 box(g,1.72,.12,1.55,paint,0,2.08,-.13);
 box(g,1.72,.09,.12,chrome,0,1.77,.83);
 for(const x of [-.88,.88])for(const z of [-.85,.7])box(g,.09,.75,.09,chrome,x,1.67,z);
 // front valance, grille and rear spoiler
 box(g,2.35,.25,.16,dark,0,.78,2.12);
 box(g,1.05,.24,.08,chrome,0,.95,2.22);
 box(g,2.5,.12,.42,dark,0,1.72,-2.0);
 for(const x of [-1.23,1.23])for(const z of [-1.45,1.45]){
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.49,.49,.38,24),dark);
  tire.rotation.z=Math.PI/2;tire.position.set(x,.54,z);tire.castShadow=true;g.add(tire);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,.395,20),chrome);
  rim.rotation.z=Math.PI/2;rim.position.copy(tire.position);g.add(rim);
 }
 // number panel, door stripe and simple sponsor blocks
 box(g,.045,.48,1.0,M.white,-1.25,1.1,0);
 box(g,.045,.48,1.0,M.white,1.25,1.1,0);
 box(g,2.15,.08,.16,M.yellow,0,1.47,.2);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;
}
const loader=new GLTFLoader(),modelPromises=new Map();
const modelPaths={
 'Super Late Model':'assets/update3.glb','Modified':'assets/update 2.glb',
 'Street Stock':'assets/update5.glb','Factory Stock':'assets/update5.glb',
 'Asphalt Late Model':'assets/update4.glb'
};
async function loadDivisionCar(division,color){
 const path=modelPaths[division];
 if(path){
  try{
   if(!modelPromises.has(path))modelPromises.set(path,new Promise((res,rej)=>loader.load(path,g=>res(g.scene),undefined,rej)));
   const template=await modelPromises.get(path),clone=template.clone(true);
   const bounds=new THREE.Box3().setFromObject(clone),size=bounds.getSize(new THREE.Vector3());
   clone.scale.setScalar(5.0/(Math.max(size.x,size.y,size.z)||1));
   const b=new THREE.Box3().setFromObject(clone);clone.position.y-=b.min.y;
   clone.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
   return clone;
  }catch(err){console.warn('Could not load',path,'using detailed car fallback.',err);}
 }
 return detailedCar(color);
}
function recolorFallback(model,color){
 model.traverse(o=>{if(o.isMesh && o.material && o.material.color && o.material!==M.glass && o.material!==M.black){o.material=o.material.clone();o.material.color.setHex(color);}});
}

// UI: main menu, track prep and race HUD are always explicitly available.
const ui=document.createElement('div');ui.id='sdr-ui';
ui.innerHTML=`
<style>
#sdr-ui{position:fixed;inset:0;z-index:5;color:#fff;font:700 14px Arial,sans-serif;text-shadow:0 2px 4px #000;pointer-events:none}
.sdr-screen{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:linear-gradient(120deg,#080b0ddd,#101820bb);pointer-events:auto}
.sdr-card{width:min(560px,96vw);max-height:92vh;overflow:auto;background:#111923ed;border:1px solid #ffffff55;border-radius:15px;padding:20px;box-shadow:0 14px 45px #000b}
.sdr-title{font-size:clamp(25px,6vw,42px);letter-spacing:1px;margin:0 0 5px;color:#f4f0e8}
.sdr-sub{color:#d7c7b6;font-size:12px;line-height:1.5;margin-bottom:16px}
.sdr-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.sdr-field{display:flex;flex-direction:column;gap:5px;margin:9px 0;color:#ddd;font-size:12px}
.sdr-field select,.sdr-field input{width:100%;padding:11px;border-radius:7px;border:1px solid #71808a;background:#26313b;color:#fff;font-weight:bold}
.sdr-btn{border:0;border-radius:8px;padding:13px 12px;background:#b42e25;color:white;font-weight:900;font-size:14px;cursor:pointer;margin-top:9px;width:100%}
.sdr-btn.alt{background:#354553}.sdr-btn.gold{background:#9b7224}
.sdr-small{font-size:11px;color:#c6cbd0;line-height:1.5}
#racehud{position:absolute;inset:0;pointer-events:none;display:none}
#readout{position:absolute;top:10px;left:10px;background:#101820dd;border:1px solid #ffffff55;border-radius:9px;padding:9px 12px}
#speed{font-size:27px}#raceTitle{font-size:10px;letter-spacing:1px}
#raceButtons{position:absolute;top:10px;right:10px;pointer-events:auto;display:flex;gap:6px}
#raceButtons button{border:0;border-radius:7px;padding:10px;background:#17212ddd;color:#fff;font-weight:bold}
#touch{position:absolute;bottom:12px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:end;pointer-events:auto}
.touchgroup{display:flex;gap:7px}.touch{width:58px;height:58px;border-radius:50%;border:2px solid #fff9;background:#17212ddd;color:#fff;font-size:19px;font-weight:bold;touch-action:none}
.touch.pedal{height:70px;width:66px;border-radius:12px;font-size:12px}
#toast{position:absolute;bottom:100px;left:50%;transform:translateX(-50%);background:#111d;padding:7px 10px;border-radius:7px;font-size:10px;white-space:nowrap}
@media(max-width:430px){.sdr-card{padding:15px}.sdr-grid{gap:6px}.touch{width:52px;height:52px}.touch.pedal{width:60px;height:65px}}
</style>
<section class="sdr-screen" id="mainMenu">
 <div class="sdr-card">
  <h1 class="sdr-title">SOUTHERN DIRT RACING</h1>
  <div class="sdr-sub">MAGNOLIA MOTOR SPEEDWAY · COLUMBUS, MISSISSIPPI<br>Mobile dirt-track racing</div>
  <div class="sdr-small">Choose your division, prepare the racing surface, then head to the track.</div>
  <button class="sdr-btn" id="goPrep">TRACK PREPARATION</button>
  <button class="sdr-btn alt" id="quickRace">QUICK RACE</button>
  <div class="sdr-small" style="margin-top:12px">Track layout and facilities are a game-scale interpretation, not an exact surveyed recreation.</div>
 </div>
</section>
<section class="sdr-screen" id="prepScreen" style="display:none">
 <div class="sdr-card">
  <h2 class="sdr-title">TRACK PREPARATION</h2>
  <div class="sdr-sub">Set up the Magnolia clay before the feature.</div>
  <label class="sdr-field">Racing division
   <select id="divisionSelect">
    <option>Super Late Model</option><option>Modified</option><option>Street Stock</option><option>Factory Stock</option><option>Asphalt Late Model</option>
   </select>
  </label>
  <div class="sdr-grid">
   <label class="sdr-field">Track moisture
    <select id="moisture"><option value="dry">Dry / slick</option><option value="medium" selected>Moist / tacky</option><option value="wet">Heavy / wet</option></select>
   </label>
   <label class="sdr-field">Track prep
    <select id="prepType"><option value="packed">Packed surface</option><option value="graded">Freshly graded</option><option value="rough">Rough / rutted</option></select>
   </label>
   <label class="sdr-field">Race length
    <select id="laps"><option>10</option><option selected>20</option><option>30</option><option>50</option></select>
   </label>
   <label class="sdr-field">AI difficulty
    <select id="difficulty"><option value=".78">Rookie</option><option value="1" selected>Normal</option><option value="1.18">Tough</option></select>
   </label>
  </div>
  <button class="sdr-btn gold" id="applyPrep">APPLY TRACK PREPARATION</button>
  <button class="sdr-btn" id="enterRace">ENTER RACE</button>
  <button class="sdr-btn alt" id="backMenu">BACK TO MAIN MENU</button>
  <div class="sdr-small" id="prepStatus">Current surface: moist clay · packed racing line.</div>
 </div>
</section>
<div id="racehud">
 <div id="readout"><div id="speed">0 MPH</div><div id="raceTitle">MAGNOLIA MOTOR SPEEDWAY</div></div>
 <div id="raceButtons"><button id="pauseRace">PAUSE</button><button id="returnMenu">MENU</button></div>
 <div id="toast">Hold GAS / BRAKE · use ◀ ▶ to steer</div>
 <div id="touch">
  <div class="touchgroup"><button class="touch" id="leftBtn">◀</button><button class="touch" id="rightBtn">▶</button></div>
  <div class="touchgroup"><button class="touch pedal" id="brakeBtn">BRAKE</button><button class="touch pedal" id="gasBtn">GAS</button></div>
 </div>
</div>`;
document.body.appendChild(ui);
const show=id=>$(id).style.display='flex';
const hide=id=>$(id).style.display='none';
let settings={division:'Super Late Model',moisture:'medium',prep:'packed',laps:20,difficulty:1};
let cars=[],player=null,playerT=Math.PI,playerSpeed=0,steer=0,gas=0,brake=0,playing=false,paused=false;
let lapsDone=0,lastAngle=playerT,camFree=false;
function applyPrep(){
 settings.division=$('divisionSelect').value;settings.moisture=$('moisture').value;
 settings.prep=$('prepType').value;settings.laps=+$('laps').value;settings.difficulty=+$('difficulty').value;
 const colors={dry:0x895438,medium:0x98613e,wet:0x65432f};
 M.clay.color.setHex(colors[settings.moisture]);
 M.clay.roughness=settings.moisture==='wet'?.64:1;
 const text={dry:'Dry / slick clay',medium:'Moist / tacky clay',wet:'Heavy / wet clay'};
 $('prepStatus').textContent=`Applied: ${text[settings.moisture]} · ${settings.prep} surface · ${settings.laps} laps.`;
}
$('goPrep').onclick=()=>{hide('mainMenu');show('prepScreen');};
$('backMenu').onclick=()=>{hide('prepScreen');show('mainMenu');};
$('applyPrep').onclick=()=>{applyPrep();};
$('quickRace').onclick=async()=>{applyPrep();hide('mainMenu');await startRace();};
$('enterRace').onclick=async()=>{applyPrep();hide('prepScreen');await startRace();};
$('pauseRace').onclick=()=>{paused=!paused;$('pauseRace').textContent=paused?'RESUME':'PAUSE';};
$('returnMenu').onclick=()=>{playing=false;hide('racehud');show('mainMenu');camera.position.set(0,25,90);};
function hold(id,on,off){
 const e=$(id);e.addEventListener('pointerdown',ev=>{ev.preventDefault();e.setPointerCapture(ev.pointerId);on();});
 ['pointerup','pointercancel','lostpointercapture'].forEach(type=>e.addEventListener(type,ev=>{ev.preventDefault();off();}));
}
hold('leftBtn',()=>steer=-1,()=>{if(steer<0)steer=0;});
hold('rightBtn',()=>steer=1,()=>{if(steer>0)steer=0;});
hold('gasBtn',()=>gas=1,()=>gas=0);hold('brakeBtn',()=>brake=1,()=>brake=0);
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
async function startRace(){
 $('racehud').style.display='block';playing=false;paused=false;playerSpeed=0;playerT=Math.PI;lastAngle=playerT;lapsDone=0;
 cars.forEach(c=>scene.remove(c.mesh));cars=[];
 const colors=[0xc42e25,0xe0bb32,0x245d9a,0xe9e5dc,0x2d8b56,0xd16a22];
 // Every AI car loads the selected division GLB too. No AI box placeholders.
 for(let i=0;i<6;i++){
  const mesh=await loadDivisionCar(settings.division,colors[i]);
  if(i>0 && !modelPaths[settings.division])recolorFallback(mesh,colors[i]);
  scene.add(mesh);cars.push({mesh,t:Math.PI+i*.12,lane:-5+(i%3)*5,speed:0,ai:i!==0});
 }
 player=cars[0].mesh;
 cars.forEach((c,i)=>placeCar(c));
 playing=true;$('raceTitle').textContent=`MAGNOLIA · ${settings.division.toUpperCase()}`;
}
function placeCar(c){
 const p=point(c.t,c.lane);c.mesh.position.set(p.x,p.y+.35,p.z);
 const tangent=new THREE.Vector3(-T.a*Math.sin(c.t),0,T.b*Math.cos(c.t));
 c.mesh.rotation.y=-Math.atan2(tangent.z,tangent.x);
}
let dustTimer=0;
function makeDust(p){
 const puff=new THREE.Mesh(new THREE.SphereGeometry(.38,7,6),new THREE.MeshBasicMaterial({color:0xb78a68,transparent:true,opacity:.4}));
 puff.position.copy(p);scene.add(puff);let age=0;
 const step=()=>{age+=.045;if(age>1){scene.remove(puff);puff.geometry.dispose();puff.material.dispose();return;}
 puff.position.y+=.025;puff.scale.multiplyScalar(1.035);puff.material.opacity=.4*(1-age);requestAnimationFrame(step);};
 requestAnimationFrame(step);
}
function update(dt){
 if(!playing||paused)return;
 const throttle=Math.max(gas,(keys.w||keys.arrowup)?1:0);
 const stop=Math.max(brake,(keys.s||keys.arrowdown)?1:0);
 const turn=steer||((keys.a||keys.arrowleft)?-1:0)+((keys.d||keys.arrowright)?1:0);
 const grip=settings.moisture==='wet'?.78:(settings.moisture==='dry'?.92:1);
 playerSpeed+=throttle*31*dt;playerSpeed-=stop*52*dt;playerSpeed-=playerSpeed*(.18+(1-grip)*.5)*dt;
 playerSpeed=THREE.MathUtils.clamp(playerSpeed,0,54);
 playerT+=playerSpeed/Math.max(20,Math.hypot(T.a*Math.sin(playerT),T.b*Math.cos(playerT)))*dt;
 cars[0].t=playerT;cars[0].lane=-3.5;
 for(let i=1;i<cars.length;i++){
  const c=cars[i],target=(28+Math.sin(performance.now()*.0007+i)*3)*settings.difficulty;
  c.speed+=(target-c.speed)*dt*.55;c.t+=c.speed/Math.max(20,Math.hypot(T.a*Math.sin(c.t),T.b*Math.cos(c.t)))*dt;
 }
 cars.forEach(placeCar);
 dustTimer+=dt;if(playerSpeed>8&&dustTimer>.13){const p=player.position.clone();p.x-=Math.sin(player.rotation.y)*2;p.z-=Math.cos(player.rotation.y)*2;makeDust(p);dustTimer=0;}
 const angle=playerT%(Math.PI*2);if(lastAngle>5.7&&angle<.5)lapsDone++;lastAngle=angle;
 $('speed').textContent=`${Math.round(playerSpeed*2.2)} MPH`;
 $('raceTitle').textContent=`${settings.division.toUpperCase()} · LAP ${Math.min(lapsDone+1,settings.laps)}/${settings.laps}`;
}
function updateCamera(){
 if(!player){camera.lookAt(0,0,0);return;}
 const behind=new THREE.Vector3(Math.sin(player.rotation.y)*-17,8,Math.cos(player.rotation.y)*-17);
 const target=player.position.clone().add(behind);camera.position.lerp(target,.08);
 camera.lookAt(player.position.x,player.position.y+1,player.position.z);
}
let last=performance.now();
function animate(now){
 requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;
 update(dt);if(playing)updateCamera();renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
