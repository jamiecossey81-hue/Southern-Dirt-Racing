
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = id => document.getElementById(id);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb5c8);
scene.fog = new THREE.Fog(0x9bb5c8, 100, 330);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 600);
const renderer = new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
$('game').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc9e2ff, 0x59402b, 2));

const sun = new THREE.DirectionalLight(0xffe0b0, 3);
sun.position.set(-70, 100, -40);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left = -120;
sun.shadow.camera.right = 120;
sun.shadow.camera.top = 120;
sun.shadow.camera.bottom = -120;
scene.add(sun);

const materials = {
 clay: new THREE.MeshStandardMaterial({color:0x98502c, roughness:1}),
 darkClay: new THREE.MeshStandardMaterial({color:0x63351f, roughness:1}),
 grass: new THREE.MeshStandardMaterial({color:0x425b32, roughness:1}),
 metal: new THREE.MeshStandardMaterial({color:0x292d32, metalness:.7, roughness:.35}),
 tire: new THREE.MeshStandardMaterial({color:0x101114, roughness:.95}),
 glass: new THREE.MeshStandardMaterial({color:0x172c39, metalness:.3, roughness:.2}),
 white: new THREE.MeshStandardMaterial({color:0xe5e5dc, roughness:.5}),
 red: new THREE.MeshStandardMaterial({color:0xc52620, metalness:.25, roughness:.4}),
 yellow: new THREE.MeshStandardMaterial({color:0xe4ad22, metalness:.2, roughness:.4})
};

function box(parent,w,h,d,mat,x,y,z) {
 const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
 m.position.set(x,y,z);
 m.castShadow = true;
 m.receiveShadow = true;
 parent.add(m);
 return m;
}

function cylinder(parent,r1,r2,h,mat,x,y,z,segments=16) {
 const m = new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,segments),mat);
 m.position.set(x,y,z);
 m.castShadow = true;
 parent.add(m);
 return m;
}

// Ground
const ground = new THREE.Mesh(
 new THREE.PlaneGeometry(500,500),
 materials.grass
);
ground.rotation.x = -Math.PI/2;
ground.position.y = -.3;
ground.receiveShadow = true;
scene.add(ground);

// Dirt oval
const trackGroup = new THREE.Group();
scene.add(trackGroup);

const RX = 65;
const RZ = 39;
const trackWidth = 19;

function ovalPoint(t, offset=0) {
 return new THREE.Vector3(
  (RX+offset)*Math.cos(t),
  0,
  (RZ+offset)*Math.sin(t)
 );
}

function makeTrackBand(inner, outer, mat, y=0) {
 const verts=[], indices=[];
 const count=240;
 for(let i=0;i<=count;i++){
  const t=i/count*Math.PI*2;
  const a=ovalPoint(t,inner);
  const b=ovalPoint(t,outer);
  verts.push(a.x,y,a.z,b.x,y,b.z);
  if(i<count){
   const n=i*2;
   indices.push(n,n+2,n+1,n+1,n+2,n+3);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
 geo.setIndex(indices);
 geo.computeVertexNormals();
 const mesh=new THREE.Mesh(geo,mat);
 mesh.receiveShadow=true;
 trackGroup.add(mesh);
 return mesh;
}

makeTrackBand(-10,10,materials.clay,.02);
makeTrackBand(-12,-10,materials.darkClay,.035);
makeTrackBand(10,12,materials.darkClay,.035);

// Raised outside banking
const bankMat = new THREE.MeshStandardMaterial({color:0x754027,roughness:1});
for(let i=0;i<180;i++){
 const t=i/180*Math.PI*2;
 const p=ovalPoint(t,13);
 const wall=box(trackGroup,2.2,1.25,1.1,bankMat,p.x,.5,p.z);
 wall.rotation.y=-t;
}

// Tire grooves and racing lines
const grooveMat=new THREE.MeshStandardMaterial({color:0x754027,roughness:1});
for(let lane of [-6,-2,2,6]){
 const points=[];
 for(let i=0;i<=240;i++) points.push(ovalPoint(i/240*Math.PI*2,lane));
 const line=new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(points),
  new THREE.LineBasicMaterial({color:0x754027,transparent:true,opacity:.75})
 );
 line.position.y=.07;
 trackGroup.add(line);
}

// Dirt clumps outside track
for(let i=0;i<450;i++){
 const t=Math.random()*Math.PI*2;
 const offset=15+Math.random()*35;
 const p=ovalPoint(t,offset);
 const size=.15+Math.random()*.65;
 const mound=new THREE.Mesh(
  new THREE.DodecahedronGeometry(size,0),
  i%2?materials.darkClay:materials.clay
 );
 mound.position.set(p.x,size*.3,p.z);
 mound.scale.y=.35;
 mound.receiveShadow=true;
 trackGroup.add(mound);
}

// Outer fence
const fenceMat=new THREE.MeshStandardMaterial({color:0x777b7b,metalness:.65,roughness:.5});
for(let i=0;i<180;i++){
 const p=ovalPoint(i/180*Math.PI*2,17);
 const post=box(scene,.18,2.2,.18,fenceMat,p.x,1.1,p.z);
}
for(let h of [1.2,2]){
 const pts=[];
 for(let i=0;i<=240;i++) pts.push(ovalPoint(i/240*Math.PI*2,17).setY(h));
 const rail=new THREE.Line(
  new THREE.BufferGeometry().setFromPoints(pts),
  new THREE.LineBasicMaterial({color:0xaaaaaa})
 );
 scene.add(rail);
}

// Grandstands
const standMat=new THREE.MeshStandardMaterial({color:0x777d85,metalness:.45});
for(let side of [-1,1]){
 for(let i=0;i<26;i++){
  const x=-60+i*4.7;
  const z=side*65;
  const stand=box(scene,4.3,5,12,standMat,x,2.5,z);
  stand.rotation.y=side===1?0:Math.PI;
  for(let row=0;row<3;row++){
   box(scene,4,.25,1.2,materials.white,x,1+row*.9,z+side*(row*1.1));
  }
 }
}

// Trees
const trunkMat=new THREE.MeshStandardMaterial({color:0x48301d});
const leavesMat=new THREE.MeshStandardMaterial({color:0x27472b});
for(let i=0;i<95;i++){
 const t=Math.random()*Math.PI*2;
 const p=ovalPoint(t,90+Math.random()*65);
 const trunk=cylinder(scene,.4,.55,3,trunkMat,p.x,1.5,p.z);
 const leaves=new THREE.Mesh(new THREE.ConeGeometry(3.2,9,7),leavesMat);
 leaves.position.set(p.x,7,p.z);
 leaves.castShadow=true;
 scene.add(leaves);
}

// Track lights
const poleMat=new THREE.MeshStandardMaterial({color:0x343a40,metalness:.8});
for(let i=0;i<12;i++){
 const p=ovalPoint(i/12*Math.PI*2,30);
 cylinder(scene,.28,.38,17,poleMat,p.x,8.5,p.z);
 const lamp=box(scene,3,.35,1.2,materials.white,p.x,17.2,p.z);
 const light=new THREE.PointLight(0xffe4b3,35,65);
 light.position.set(p.x,16.5,p.z);
 scene.add(light);
}


function makeCar(color=0xc52620, number='7', type='stock') {
 const car = new THREE.Group();

 const paint = new THREE.MeshStandardMaterial({
  color, metalness:.3, roughness:.38, side:THREE.DoubleSide
 });
 const glass = new THREE.MeshStandardMaterial({
  color:0x142631, metalness:.25, roughness:.2, side:THREE.DoubleSide
 });
 const chrome = new THREE.MeshStandardMaterial({
  color:0xaeb5b9, metalness:.8, roughness:.25
 });
 const black = new THREE.MeshStandardMaterial({
  color:0x151719, roughness:.75
 });

 // Build a rounded body from curved cross-sections.
 function loft(sections, material, segments=24) {
  const vertices=[];
  const indices=[];

  sections.forEach(([z,width,centerY,height])=>{
   for(let j=0;j<segments;j++){
    const a=j/segments*Math.PI*2;
    const c=Math.cos(a);
    const s=Math.sin(a);
    const x=width*Math.sign(c)*Math.pow(Math.abs(c),.8);
    const y=centerY+height*Math.sign(s)*Math.pow(Math.abs(s),.8);
    vertices.push(x,y,z);
   }
  });

  for(let i=0;i<sections.length-1;i++){
   for(let j=0;j<segments;j++){
    const a=i*segments+j;
    const b=i*segments+(j+1)%segments;
    const c=(i+1)*segments+j;
    const d=(i+1)*segments+(j+1)%segments;
    indices.push(a,b,c,b,d,c);
   }
  }

  const first=vertices.length/3;
  vertices.push(0,sections[0][2],sections[0][0]);
  const last=vertices.length/3;
  const end=sections[sections.length-1];
  vertices.push(0,end[2],end[0]);

  for(let j=0;j<segments;j++){
   indices.push(first,(j+1)%segments,j);
   const a=(sections.length-1)*segments+j;
   const b=(sections.length-1)*segments+(j+1)%segments;
   indices.push(last,a,b);
  }

  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',
   new THREE.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const mesh=new THREE.Mesh(geometry,material);
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  car.add(mesh);
  return mesh;
 }

 function bar(a,b,r,material){
  const start=new THREE.Vector3(...a);
  const end=new THREE.Vector3(...b);
  const direction=end.clone().sub(start);
  const mesh=new THREE.Mesh(
   new THREE.CylinderGeometry(r,r,direction.length(),10),
   material
  );
  mesh.position.copy(start.add(end).multiplyScalar(.5));
  mesh.quaternion.setFromUnitVectors(
   new THREE.Vector3(0,1,0),direction.normalize()
  );
  mesh.castShadow=true;
  car.add(mesh);
  return mesh;
 }

 // Sculpted lower Street Stock body.
 loft([
  [-2.25,.72,1.12,.28],
  [-2.05,.96,1.17,.39],
  [-1.65,1.10,1.18,.43],
  [-1.10,1.13,1.18,.43],
  [0,1.12,1.17,.43],
  [.95,1.12,1.17,.43],
  [1.55,1.04,1.15,.39],
  [2.05,.91,1.12,.32],
  [2.25,.72,1.10,.25]
 ],paint);

 // Rounded cabin and sloping roofline.
 loft([
  [-1.05,.78,1.67,.12],
  [-.78,.78,1.91,.52],
  [-.48,.75,2.08,.65],
  [.25,.73,2.10,.65],
  [.67,.76,1.99,.57],
  [1.02,.81,1.62,.13]
 ],paint);

 // Dark curved window sections.
 loft([
  [-.73,.786,1.94,.40],
  [-.43,.765,2.09,.49],
  [.20,.748,2.10,.49],
  [.57,.765,2.00,.40]
 ],glass);

 // Roof panel.
 loft([
  [-.48,.68,2.57,.07],
  [-.30,.70,2.65,.08],
  [.28,.69,2.65,.08],
  [.49,.66,2.56,.07]
 ],paint);

 // Window frame and roll cage.
 for(const side of [-1,1]){
  bar([side*.78,1.65,-.85],[side*.72,2.55,-.35],.045,chrome);
  bar([side*.72,2.55,-.35],[side*.70,2.62,.3],.045,chrome);
  bar([side*.70,2.62,.3],[side*.80,1.65,.95],.045,chrome);
  bar([side*.76,1.8,-.65],[side*.76,1.8,.8],.025,chrome);
 }

 bar([-.72,2.62,-.3],[.72,2.62,-.3],.045,chrome);
 bar([-.72,2.62,.3],[.72,2.62,.3],.045,chrome);

 // Windshield frame.
 bar([-.72,1.72,-.91],[ -.58,2.45,-.52],.035,chrome);
 bar([.72,1.72,-.91],[.58,2.45,-.52],.035,chrome);
 bar([-.58,2.45,-.52],[.58,2.45,-.52],.035,chrome);

 // Four wide racing tires and detailed rims.
 const wheels=[];
 for(const x of [-1.18,1.18]){
  for(const z of [-1.42,1.42]){
   const wheel=new THREE.Group();
   wheel.position.set(x,.67,z);

   const tire=new THREE.Mesh(
    new THREE.CylinderGeometry(.57,.57,.42,32),
    materials.tire
   );
   tire.rotation.z=Math.PI/2;
   tire.castShadow=true;
   wheel.add(tire);

   const rim=new THREE.Mesh(
    new THREE.CylinderGeometry(.32,.32,.44,24),
    chrome
   );
   rim.rotation.z=Math.PI/2;
   wheel.add(rim);

   const hub=new THREE.Mesh(
    new THREE.CylinderGeometry(.12,.12,.47,16),
    black
   );
   hub.rotation.z=Math.PI/2;
   wheel.add(hub);

   for(let i=0;i<8;i++){
    const angle=i*Math.PI/4;
    const spoke=bar(
     [0,Math.cos(angle)*.12,Math.sin(angle)*.12],
     [0,Math.cos(angle)*.29,Math.sin(angle)*.29],
     .025,black
    );
    wheel.add(spoke);
   }

   car.add(wheel);
   wheels.push(wheel);
  }
 }

 // Front grille and bumpers.
 const grille=new THREE.Mesh(
  new THREE.BoxGeometry(1.15,.27,.08),black
 );
 grille.position.set(0,1.13,-2.23);
 car.add(grille);

 bar([-1.25,.77,-2.27],[1.25,.77,-2.27],.09,chrome);
 bar([-1.2,.77,2.25],[1.2,.77,2.25],.09,chrome);

 // Rear spoiler with supports.
 bar([-.78,1.55,1.72],[-.78,2.05,2.02],.055,chrome);
 bar([.78,1.55,1.72],[.78,2.05,2.02],.055,chrome);

 const spoiler=new THREE.Mesh(
  new THREE.BoxGeometry(2.15,.10,.65),black
 );
 spoiler.position.set(0,2.07,2.02);
 spoiler.rotation.x=-.08;
 car.add(spoiler);

 // Racing number panels.
 const canvas=document.createElement('canvas');
 canvas.width=256;
 canvas.height=256;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#f2eee3';
 ctx.fillRect(0,0,256,256);
 ctx.fillStyle='#101010';
 ctx.font='bold 175px Arial';
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 ctx.fillText(number,128,132);

 const texture=new THREE.CanvasTexture(canvas);
 const numberMat=new THREE.MeshBasicMaterial({
  map:texture,side:THREE.DoubleSide
 });

 for(const side of [-1,1]){
  const plate=new THREE.Mesh(
   new THREE.PlaneGeometry(.85,.7),numberMat
  );
  plate.position.set(side*1.125,1.4,.1);
  plate.rotation.y=side*Math.PI/2;
  car.add(plate);
 }

 // Headlights and tail lamps.
 for(const x of [-.78,.78]){
  const head=new THREE.Mesh(
   new THREE.CircleGeometry(.14,20),
   new THREE.MeshBasicMaterial({color:0xfff0c9})
  );
  head.position.set(x,1.35,-2.18);
  car.add(head);

  const tail=new THREE.Mesh(
   new THREE.CircleGeometry(.12,20),
   new THREE.MeshBasicMaterial({color:0xff2424})
  );
  tail.position.set(x,1.35,2.05);
  car.add(tail);
 }

 car.userData.wheels=wheels;
 car.userData.paint=paint;
 car.userData.damage=0;

 return car;
}





// Water truck
function makeTruck(){
 const truck=new THREE.Group();
 const blue=new THREE.MeshStandardMaterial({color:0x244d83,metalness:.2,roughness:.45});
 const tank=new THREE.MeshStandardMaterial({color:0xb8c2c6,metalness:.65,roughness:.3});
 box(truck,2.6,.6,5,materials.metal,0,1,0);
 box(truck,2.5,1.4,1.8,blue,0,1.9,-1.4);
 box(truck,2.2,1.3,3,tank,0,1.9,1.1);
 box(truck,2.3,.1,3.3,materials.metal,0,2.65,1);
 box(truck,2.9,.2,.3,materials.metal,0,.9,2.7);
 for(let x of [-1.4,1.4]){
  for(let z of [-1.6,1.6]){
   const w=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,.4,20),materials.tire);
   w.rotation.z=Math.PI/2;
   w.position.set(x,.6,z);
   truck.add(w);
  }
 }
 for(let x of [-1,0,1]){
  const nozzle=cylinder(truck,.08,.08,.15,materials.metal,x,.7,2.5);
  nozzle.rotation.x=Math.PI/2;
 }
 return truck;
}

// Dust
const dustMaterial=new THREE.MeshBasicMaterial({
 color:0xc18a5a,transparent:true,opacity:.25
});
const dustParticles=[];
for(let i=0;i<100;i++){
 const particle=new THREE.Mesh(new THREE.SphereGeometry(.25,6,6),dustMaterial.clone());
 particle.visible=false;
 scene.add(particle);
 dustParticles.push(particle);
}

const cars=[];
let player=null;
let vehicle=null;
let waterTruck=false;
let running=false;
let mode='QUICK RACE';
let speed=0;
let steering=0;
let water=100;
let cameraMode=0;
let waterOn=false;
const keys={};
const wetPatches=[];
const clock=new THREE.Clock();

const colors=[0xc52620,0xe3b52d,0x2458b3,0xe7e7e7,0x27834b,0x8b3d9a];

function spawnCars(){
 for(const c of cars) scene.remove(c);
 cars.length=0;
 const division=$('division').value;
 waterTruck=division==='Water Truck';
 player=waterTruck?makeTruck():makeCar(0xc52620,'7',division);
 vehicle=player;
 scene.add(player);
 player.position.set(0,.05,-RZ);
 player.rotation.y=Math.PI/2;

 if(!waterTruck){
  for(let i=0;i<5;i++){
   const ai=makeCar(colors[i],String(i+2));
   ai.position.copy(ovalPoint(Math.PI+i*.45,0));
   ai.position.y=.05;
   ai.rotation.y=-Math.PI/2;
   scene.add(ai);
   cars.push(ai);
  }
 }
}

function setMode(newMode){
 mode=newMode;
 $('menu').style.display='none';
 $('hud').style.display='flex';
 $('controls').style.display='flex';
 $('back').style.display='block';
 $('modeLabel').textContent=mode;
 $('trackLabel').textContent=$('venue').value;
 spawnCars();
 running=true;
}

$('career').onclick=()=>setMode('CAREER MODE');
$('quick').onclick=()=>setMode('QUICK RACE');
$('prep').onclick=()=>{
 $('division').value='Water Truck';
 setMode('TRACK PREPARATION');
};

$('back').onclick=()=>{
 running=false;
 $('menu').style.display='flex';
 $('hud').style.display='none';
 $('controls').style.display='none';
 $('back').style.display='none';
 speed=0;
};

function setControl(name,value){
 keys[name]=value;
}
document.querySelectorAll('[data-control]').forEach(button=>{
 const name=button.dataset.control;
 button.addEventListener('pointerdown',e=>{
  e.preventDefault();
  button.setPointerCapture(e.pointerId);
  setControl(name,true);
  button.classList.add('active');
 });
 const release=e=>{
  setControl(name,false);
  button.classList.remove('active');
 };
 button.addEventListener('pointerup',release);
 button.addEventListener('pointercancel',release);
 button.addEventListener('lostpointercapture',release);
});

window.addEventListener('keydown',e=>{
 keys[e.key.toLowerCase()]=true;
 if(e.key.toLowerCase()==='c') cameraMode=(cameraMode+1)%2;
 if(e.key.toLowerCase()==='w') waterOn=!waterOn;
});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

$('water').onclick=()=>waterOn=!waterOn;

function makeWetPatch(){
 const p=player.position.clone();
 const mesh=new THREE.Mesh(
  new THREE.CircleGeometry(2.2,16),
  new THREE.MeshStandardMaterial({
   color:0x493d35,roughness:.35,metalness:.1
  })
 );
 mesh.rotation.x=-Math.PI/2;
 mesh.position.set(p.x,.09,p.z);
 scene.add(mesh);
 wetPatches.push({mesh,life:1});
 if(wetPatches.length>100){
  scene.remove(wetPatches.shift().mesh);
 }
}

function updateWater(dt){
 if(!waterTruck||!waterOn||water<=0)return;
 water=Math.max(0,water-dt*4);
 makeWetPatch();
 $('surface').textContent='WATERING TRACK';
}

function updateWet(dt){
 for(const patch of wetPatches){
  patch.life-=dt*.003;
  patch.mesh.material.opacity=Math.max(.15,patch.life);
  patch.mesh.material.transparent=true;
 }
 $('surface').textContent=wetPatches.length?'MOIST CLAY':'DRY CLAY';
}

function drive(dt){
 if(!running)return;

 const gas=keys['gas']||keys['arrowup']||keys['w'];
 const brake=keys['brake']||keys['arrowdown']||keys['s'];
 const left=keys['left']||keys['arrowleft']||keys['a'];
 const right=keys['right']||keys['arrowright']||keys['d'];

 if(gas)speed+=dt*15;
 if(brake)speed-=dt*22;
 if(!gas&&!brake)speed*=.985;
 speed=THREE.MathUtils.clamp(speed,-12,waterTruck?35:115);

 const steer=(left?1:0)-(right?1:0);
 steering=THREE.MathUtils.lerp(steering,steer,dt*4);

 const wet=wetPatches.some(p=>player.position.distanceTo(p.mesh.position)<5);
 const grip = wet ? 0.78 : 1;
 player.rotation.y+=steering*dt*(speed*.025)*grip;
 const forward=new THREE.Vector3(
  -Math.sin(player.rotation.y),0,-Math.cos(player.rotation.y)
 );
 player.position.addScaledVector(forward,speed*dt*.13);

 // Keep car in the general track area
 const dx=player.position.x;
 const dz=player.position.z;
 const ovalDistance=Math.sqrt(
  Math.pow(dx/RX,2)+Math.pow(dz/RZ,2)
 );
 if(ovalDistance>1.7){
  speed*=.94;
 }

 // Wheel rotation
 if(player.userData.wheels){
  for(const w of player.userData.wheels) w.rotation.x+=speed*dt*.2;
 }

 // AI cars
 for(let i=0;i<cars.length;i++){
  const ai=cars[i];
  ai.userData.angle=(ai.userData.angle||Math.PI)+dt*(.25+i*.025);
  const t=ai.userData.angle;
  const p=ovalPoint(t,(i-2)*1.5);
  ai.position.set(p.x,.05,p.z);
  ai.rotation.y=-t;
 }

 // Dust particles
 if(Math.abs(speed)>15){
  for(let i=0;i<2;i++){
   const particle=dustParticles[Math.floor(Math.random()*dustParticles.length)];
   if(!particle.visible){
    particle.visible=true;
    particle.position.copy(player.position);
    particle.position.y=.5;
    particle.userData.life=1;
    break;
   }
  }
 }
 for(const p of dustParticles){
  if(p.visible){
   p.position.y+=dt*2;
   p.scale.multiplyScalar(1+dt*.5);
   p.userData.life-=dt;
   p.material.opacity=Math.max(0,p.userData.life*.25);
   if(p.userData.life<=0){
    p.visible=false;
    p.scale.setScalar(1);
   }
  }
 }

 updateWater(dt);
 $('speed').textContent=Math.round(Math.abs(speed));
 $('rpm').textContent=Math.round(1000+Math.abs(speed)*65);
}

function updateCamera(dt){
 if(!player)return;
 const behind=new THREE.Vector3(
  Math.sin(player.rotation.y)*13,
  7,
  Math.cos(player.rotation.y)*13
 );
 const target=player.position.clone().add(behind);
 camera.position.lerp(target,dt*3.5);
 camera.lookAt(player.position.x,player.position.y+1,player.position.z);
}

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 drive(dt);
 updateWet(dt);
 updateCamera(dt);
 renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
});

console.log('Southern Dirt Racing graphics engine loaded');
