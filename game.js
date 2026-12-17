
import * as THREE from "three";

/* SOUTHERN DIRT RACING
   Updated track, race cars and drivable water truck.
*/

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91a9bd);
scene.fog = new THREE.Fog(0x91a9bd, 100, 280);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 500);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
$("game").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdceaff, 0x59402a, 2));
const sun = new THREE.DirectionalLight(0xffe0b0, 3);
sun.position.set(-45, 85, 35);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const mat = (color, roughness=.9, metalness=0) =>
  new THREE.MeshStandardMaterial({color, roughness, metalness});

const clay = mat(0x874b2d);
const darkClay = mat(0x63351f);
const grass = mat(0x35502a);
const concrete = mat(0x777b7d);
const metal = mat(0x252a2d,.55,.7);
const rubber = mat(0x101113);
const glass = new THREE.MeshStandardMaterial({
  color:0x172b36, metalness:.4, roughness:.2,
  transparent:true, opacity:.75
});

const ground = new THREE.Mesh(new THREE.PlaneGeometry(400,400), grass);
ground.rotation.x=-Math.PI/2;
ground.position.y=-.25;
ground.receiveShadow=true;
scene.add(ground);

const track = new THREE.Group();
scene.add(track);

const RX=65, RZ=39, TRACK_WIDTH=18;
const wetPatches=[];
const vehicles=[];
let player, waterTruck;
let activeVehicle="car";
let mode="race";
let cameraMode=0;
let spraying=false;
let speed=0, steering=0;
const keys={gas:false,brake:false,left:false,right:false};
const clock=new THREE.Clock();

function ovalPoint(t, offset=0) {
  return new THREE.Vector3(
    (RX+offset)*Math.cos(t),
    0,
    (RZ+offset)*Math.sin(t)
  );
}

function ovalAngle(t) {
  return -t-Math.PI/2;
}

function makeOvalSurface() {
  const shape=new THREE.Shape();
  shape.absellipse(0,0,RX+TRACK_WIDTH/2,RZ+TRACK_WIDTH/2,0,Math.PI*2,false,0);
  const hole=new THREE.Path();
  hole.absellipse(0,0,RX-TRACK_WIDTH/2,RZ-TRACK_WIDTH/2,0,Math.PI*2,true,0);
  shape.holes.push(hole);
  const geo=new THREE.ShapeGeometry(shape,100);
  const mesh=new THREE.Mesh(geo,clay);
  mesh.rotation.x=-Math.PI/2;
  mesh.position.y=.02;
  mesh.receiveShadow=true;
  track.add(mesh);

  // Clay racing grooves
  for(let lane=0;lane<5;lane++){
    const points=[];
    const offset=-7+lane*3.4;
    for(let i=0;i<=180;i++){
      const p=ovalPoint(i/180*Math.PI*2,offset);
      p.y=.09+lane*.002;
      points.push(p);
    }
    const groove=new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),240,.09,5,false),
      mat(lane%2?0x754027:0x9b6040)
    );
    track.add(groove);
  }

  // Outside and inside retaining walls
  for(const offset of [TRACK_WIDTH/2+.6,-TRACK_WIDTH/2-.6]){
    const pts=[];
    for(let i=0;i<=180;i++){
      const p=ovalPoint(i/180*Math.PI*2,offset);
      p.y=1.1;
      pts.push(p);
    }
    const wall=new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),240,1.1,8,false),
      concrete
    );
    wall.castShadow=true;
    wall.receiveShadow=true;
    track.add(wall);
  }

  // Dirt berms outside the track
  for(let i=0;i<100;i++){
    const t=i/100*Math.PI*2;
    const p=ovalPoint(t,TRACK_WIDTH/2+4);
    const mound=new THREE.Mesh(
      new THREE.SphereGeometry(2.4,8,5),
      darkClay
    );
    mound.position.set(p.x,.5,p.z);
    mound.scale.y=.35;
    track.add(mound);
  }
}
makeOvalSurface();

function addBox(parent,w,h,d,material,x,y,z) {
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
  mesh.position.set(x,y,z);
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function buildScenery() {
  // Grandstands along the front straight
  for(let row=0;row<5;row++){
    const stand=addBox(
      track,42,1.3,2.5,mat(0x55585b),
      -5,1+row*1.25,-57-row*2
    );
    stand.rotation.x=-.12;
  }

  for(let i=0;i<45;i++){
    const x=-27+(i%15)*3.7;
    const z=-55-Math.floor(i/15)*2.5;
    const person=new THREE.Mesh(
      new THREE.BoxGeometry(.45,.8,.4),
      mat([0x284e83,0xb83e30,0xd0b33e,0xdddddd][i%4])
    );
    person.position.set(x,3,z);
    track.add(person);
  }

  // Fence posts and rails around the venue
  for(let i=0;i<70;i++){
    const t=i/70*Math.PI*2;
    const p=ovalPoint(t,TRACK_WIDTH/2+5);
    const post=addBox(track,.22,4,.22,metal,p.x,2,p.z);
    post.rotation.y=t;
  }

  // Light poles
  for(let i=0;i<8;i++){
    const t=i/8*Math.PI*2;
    const p=ovalPoint(t,TRACK_WIDTH/2+17);
    addBox(track,.5,18,.5,metal,p.x,9,p.z);
    const lamp=addBox(track,3,.4,1,mat(0xe5dfc8),p.x,18,p.z);
  }

  // Trees around the outside
  for(let i=0;i<85;i++){
    const t=i/85*Math.PI*2;
    const p=ovalPoint(t,TRACK_WIDTH/2+24+(i%3)*3);
    const trunk=new THREE.Mesh(
      new THREE.CylinderGeometry(.3,.5,3,7),
      mat(0x49301e)
    );
    trunk.position.set(p.x,1.5,p.z);
    track.add(trunk);
    const leaves=new THREE.Mesh(
      new THREE.SphereGeometry(2.5+(i%3),8,7),
      mat(0x244a28)
    );
    leaves.position.set(p.x,4,p.z);
    track.add(leaves);
  }

  // Trackside buildings
  addBox(track,18,7,10,mat(0x777d80),-35,3.5,-65);
  addBox(track,13,5,8,mat(0x9a9b95),37,2.5,-58);
  addBox(track,10,4,8,mat(0x6c777d),-55,2,-15);
}
buildScenery();

function makeWheel(parent,x,y,z,r=.85,width=.5) {
  const wheel=new THREE.Mesh(
    new THREE.CylinderGeometry(r,r,width,20),
    rubber
  );
  wheel.rotation.z=Math.PI/2;
  wheel.position.set(x,y,z);
  wheel.castShadow=true;
  parent.add(wheel);

  const hub=new THREE.Mesh(
    new THREE.CylinderGeometry(r*.42,r*.42,width+.04,16),
    mat(0x85898b,.35,.8)
  );
  hub.rotation.z=Math.PI/2;
  hub.position.copy(wheel.position);
  parent.add(hub);
  return wheel;
}

function makeRaceCar(name,color,number) {
  const car=new THREE.Group();
  const body=mat(color,.38,.2);
  const white=mat(0xe4e1d9,.4,.15);

  // Lower chassis and body
  addBox(car,4.4,.65,8.2,body,0,1.2,0);
  addBox(car,4.1,.35,7.5,white,0,1.55,0);

  // Hood and rear deck
  addBox(car,3.9,.32,2.6,body,0,1.8,2.1);
  addBox(car,3.9,.32,2.1,body,0,1.8,-2.5);

  // Cabin
  addBox(car,2.7,1.25,3.1,body,0,2.35,-.25);
  addBox(car,2.5,.12,2.9,glass,0,3,-.25);

  // Roll cage
  const cageMat=mat(0x15191b,.4,.8);
  for(const x of [-1.25,1.25]){
    for(const z of [-1.5,1.15]){
      const bar=new THREE.Mesh(
        new THREE.CylinderGeometry(.07,.07,2,8),
        cageMat
      );
      bar.position.set(x,2.25,z);
      car.add(bar);
    }
  }

  // Wide fenders
  for(const x of [-2.15,2.15]){
    for(const z of [-2.55,2.55]){
      addBox(car,.5,.35,2.5,body,x,1.65,z);
    }
  }

  for(const x of [-2.1,2.1]){
    makeWheel(car,x,.9,2.5,.9,.55);
    makeWheel(car,x,.9,-2.5,.9,.55);
  }

  // Front and rear bumpers
  addBox(car,4.5,.35,.35,metal,0,1,-4.1);
  addBox(car,4.5,.35,.35,metal,0,1,4.1);

  // Rear spoiler
  addBox(car,4.1,.16,1.1,body,0,2.4,-3.65);

  // Number panel
  addBox(car,2.9,.65,.08,white,0,2.45,1.35);

  // Headlights
  for(const x of [-1.4,1.4]){
    addBox(car,.5,.25,.08,mat(0xffe9a6),x,1.65,4.12);
  }

  car.userData={kind:"race",name,damage:0};
  car.traverse(o=>{if(o.isMesh)o.castShadow=true;});
  return car;
}

function makeWaterTruck() {
  const truck=new THREE.Group();
  const blue=mat(0x1e5982,.4,.25);
  const white=mat(0xd8dce0,.45,.15);

  // Truck frame and cab
  addBox(truck,3.3,.65,7,metal,0,1,0);
  addBox(truck,3.2,1.7,2.6,blue,0,2,2.0);
  addBox(truck,3.05,1.1,.12,glass,0,2.2,3.32);
  addBox(truck,3.2,.3,1.2,blue,0,3.05,1.8);

  // Water tank
  const tank=new THREE.Mesh(
    new THREE.CylinderGeometry(1.45,1.45,4.2,24),
    white
  );
  tank.rotation.x=Math.PI/2;
  tank.position.set(0,2.1,-1.35);
  tank.castShadow=true;
  truck.add(tank);

  // Tank bands
  for(const z of [-2.5,-.3]){
    const band=new THREE.Mesh(
      new THREE.TorusGeometry(1.45,.07,8,24),
      metal
    );
    band.rotation.x=Math.PI/2;
    band.position.set(0,2.1,z);
    truck.add(band);
  }

  // Rear spray bar
  addBox(truck,3.8,.18,.25,metal,0,.8,-3.8);
  for(let x=-1.5;x<=1.5;x+=.5){
    const nozzle=new THREE.Mesh(
      new THREE.CylinderGeometry(.07,.1,.3,8),
      mat(0x22282a)
    );
    nozzle.position.set(x,.65,-3.8);
    truck.add(nozzle);
  }

  for(const x of [-1.7,1.7]){
    makeWheel(truck,x,.85,2.2,.75,.45);
    makeWheel(truck,x,.85,-2.3,.75,.45);
  }

  truck.userData={kind:"truck",tank:100};
  return truck;
}

function createWaterVisual(position) {
  const patch=new THREE.Mesh(
    new THREE.CircleGeometry(4.2,24),
    new THREE.MeshStandardMaterial({
      color:0x39251c,
      roughness:.28,
      metalness:.04,
      transparent:true,
      opacity:.72
    })
  );
  patch.rotation.x=-Math.PI/2;
  patch.position.set(position.x,.12,position.z);
  scene.add(patch);
  wetPatches.push({mesh:patch,moisture:1});
}

function makeSpray(truck) {
  for(let side=-1;side<=1;side++){
    const spray=new THREE.Mesh(
      new THREE.ConeGeometry(.45,3,12,1,true),
      new THREE.MeshBasicMaterial({
        color:0x9acde8,
        transparent:true,
        opacity:.38,
        side:THREE.DoubleSide
      })
    );
    spray.rotation.x=Math.PI/2;
    spray.position.set(side*1.1,.8,-4.7);
    truck.add(spray);
  }
}

function setupVehicles() {
  const colors=[0xd22c24,0x2471bd,0xd5aa23,0xeeeeee];
  const division=$("division").value;
  player=makeRaceCar(division,colors[0],"7");
  player.position.set(RX,0,0);
  player.rotation.y=-Math.PI/2;
  scene.add(player);

  for(let i=0;i<4;i++){
    const ai=makeRaceCar("AI",colors[i],String(21+i));
    const t=i*.45;
    const p=ovalPoint(t,-2);
    ai.position.set(p.x,0,p.z);
    ai.rotation.y=ovalAngle(t);
    scene.add(ai);
    vehicles.push({mesh:ai,t,pace:.08+i*.008});
  }

  waterTruck=makeWaterTruck();
  const start=ovalPoint(Math.PI*.85,0);
  waterTruck.position.set(start.x,0,start.z);
  waterTruck.rotation.y=ovalAngle(Math.PI*.85);
  makeSpray(waterTruck);
  scene.add(waterTruck);
}

function showToast(message) {
  const toast=$("toast");
  toast.textContent=message;
  toast.style.display="block";
  clearTimeout(showToast.timer);
  showToast.timer=setTimeout(()=>toast.style.display="none",2200);
}

function setMode(next) {
  mode=next;
  activeVehicle=next==="prep"?"truck":"car";
  $("menu").style.display="none";
  $("controls").style.display="block";
  $("hud").style.display="flex";
  $("extra").style.display="flex";
  $("modeLabel").textContent=next==="prep"?"TRACK PREPARATION":next.toUpperCase();
  $("trackLabel").textContent=$("venue").value.toUpperCase();
  showToast(next==="prep"?"WATER TRUCK READY":"RACE READY");
}

$("career").onclick=()=>setMode("career");
$("quick").onclick=()=>setMode("quick");
$("prep").onclick=()=>setMode("prep");
$("resume").onclick=()=>setMode("quick");
$("back").onclick=()=>{
  $("menu").style.display="flex";
  $("controls").style.display="none";
  $("hud").style.display="none";
  $("extra").style.display="none";
};

$("camera").onclick=()=>{
  cameraMode=(cameraMode+1)%2;
  $("camera").textContent=cameraMode?"CAMERA: COCKPIT":"CAMERA: CHASE";
};

$("water").onclick=()=>{
  if(activeVehicle!=="truck"){
    showToast("SWITCH TO WATER TRUCK IN TRACK PREPARATION");
    return;
  }
  spraying=!spraying;
  $("water").textContent=spraying?"WATER: ON":"WATER: OFF";
  showToast(spraying?"WATER SPRAY ON":"WATER SPRAY OFF");
};

// Touch controls
document.querySelectorAll("[data-control]").forEach(button=>{
  const key=button.dataset.control;
  const down=e=>{
    e.preventDefault();
    keys[key]=true;
    button.classList.add("active");
  };
  const up=e=>{
    e.preventDefault();
    keys[key]=false;
    button.classList.remove("active");
  };
  button.addEventListener("pointerdown",down);
  button.addEventListener("pointerup",up);
  button.addEventListener("pointerleave",up);
  button.addEventListener("pointercancel",up);
});

window.addEventListener("keydown",e=>{
  if(e.key==="ArrowUp"||e.key==="w")keys.gas=true;
  if(e.key==="ArrowDown"||e.key==="s")keys.brake=true;
  if(e.key==="ArrowLeft"||e.key==="a")keys.left=true;
  if(e.key==="ArrowRight"||e.key==="d")keys.right=true;
  if(e.key===" "){spraying=true;}
});
window.addEventListener("keyup",e=>{
  if(e.key==="ArrowUp"||e.key==="w")keys.gas=false;
  if(e.key==="ArrowDown"||e.key==="s")keys.brake=false;
  if(e.key==="ArrowLeft"||e.key==="a")keys.left=false;
  if(e.key==="ArrowRight"||e.key==="d")keys.right=false;
  if(e.key===" ")spraying=false;
});

// Switch between race car and water truck with CAMERA button held
$("camera").addEventListener("contextmenu",e=>e.preventDefault());
$("camera").addEventListener("dblclick",()=>{
  if(mode==="prep"){
    activeVehicle=activeVehicle==="truck"?"car":"truck";
    showToast(activeVehicle==="truck"?"WATER TRUCK SELECTED":"RACE CAR SELECTED");
  }
});

function driveVehicle(vehicle,dt,maxSpeed,accel) {
  const isTruck=vehicle.userData.kind==="truck";
  const steer=(keys.left?1:0)-(keys.right?1:0);
  const gas=keys.gas?1:0;
  const brake=keys.brake?1:0;
  vehicle.userData.velocity ??=0;
  vehicle.userData.velocity+=gas*accel*dt;
  vehicle.userData.velocity-=brake*accel*1.5*dt;
  vehicle.userData.velocity*=Math.pow(.985,dt*60);
  vehicle.userData.velocity=THREE.MathUtils.clamp(vehicle.userData.velocity,-5,maxSpeed);
  const v=vehicle.userData.velocity;
  vehicle.rotation.y+=steer*dt*(.75+Math.abs(v)*.035)*Math.sign(v||1);
  const forward=new THREE.Vector3(0,0,1).applyQuaternion(vehicle.quaternion);
  vehicle.position.addScaledVector(forward,v*dt);
  vehicle.position.y=0;
  return v;
}

function updateWater(dt) {
  if(!spraying||activeVehicle!=="truck")return;
  const truck=waterTruck;
  if(truck.userData.tank<=0){
    spraying=false;
    $("water").textContent="WATER: OFF";
    showToast("WATER TANK EMPTY");
    return;
  }
  truck.userData.tank-=dt*2.5;
  const rear=new THREE.Vector3(0,0,-4.4).applyQuaternion(truck.quaternion);
  const p=truck.position.clone().add(rear);
  if(Math.random()<.5)createWaterVisual(p);
  $("surface").textContent="WET";
}

function updateWetness(dt) {
  for(const patch of wetPatches){
    patch.moisture-=dt*.002;
    patch.mesh.material.opacity=Math.max(.15,.72*patch.moisture);
    patch.mesh.scale.setScalar(.8+.2*patch.moisture);
  }
}

function updateAI(dt) {
  for(const ai of vehicles){
    ai.t+=ai.pace*dt;
    const p=ovalPoint(ai.t,-2);
    ai.mesh.position.set(p.x,0,p.z);
    ai.mesh.rotation.y=ovalAngle(ai.t);
  }
}

function updateCamera() {
  const target=activeVehicle==="truck"?waterTruck:player;
  if(!target)return;
  const offset=cameraMode===0?
    new THREE.Vector3(0,7,-15):
    new THREE.Vector3(0,2.5,1.1);
  offset.applyQuaternion(target.quaternion);
  const desired=target.position.clone().add(offset);
  camera.position.lerp(desired,.09);
  const look=target.position.clone();
  look.y+=cameraMode===0?1.4:2;
  camera.lookAt(look);
}

function animate() {
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);

  if(player&&waterTruck){
    if(activeVehicle==="truck"){
      speed=driveVehicle(waterTruck,dt,18,10);
      driveVehicle(player,0,0,0);
    }else{
      speed=driveVehicle(player,dt,42,19);
    }
    updateWater(dt);
    updateWetness(dt);
    updateAI(dt);
    updateCamera();

    $("speed").textContent=Math.round(Math.abs(speed)*3);
    $("rpm").textContent=Math.round(900+Math.abs(speed)*180);
  }
  renderer.render(scene,camera);
}

function start() {
  setupVehicles();
  camera.position.set(0,20,-30);
  animate();
}
start();

window.addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
