
import * as THREE from "three";

/* =========================================
   SOUTHERN DIRT RACING
   Track detail, race cars, damage and
   a drivable water truck.
========================================= */

const $ = id => document.getElementById(id);
const game = $("game");

if (!game) throw new Error("Game screen not found.");

game.innerHTML = "";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91a9bd);
scene.fog = new THREE.Fog(0x91a9bd, 115, 300);

const camera = new THREE.PerspectiveCamera(
  62, innerWidth / innerHeight, .1, 600
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
game.appendChild(renderer.domElement);

/* LIGHTING */

scene.add(new THREE.HemisphereLight(0xdceaff, 0x51402e, 2.1));

const sun = new THREE.DirectionalLight(0xffe4bd, 2.8);
sun.position.set(-50, 90, 45);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -120;
sun.shadow.camera.right = 120;
sun.shadow.camera.top = 120;
sun.shadow.camera.bottom = -120;
scene.add(sun);

const fillLight = new THREE.DirectionalLight(0xb6d6ff, .7);
fillLight.position.set(60, 35, -50);
scene.add(fillLight);

/* MATERIALS */

function material(color, roughness=.9, metalness=0) {
  return new THREE.MeshStandardMaterial({
    color, roughness, metalness
  });
}

const grassMat = material(0x36502c);
const clayMat = material(0x8c5030);
const wallMat = material(0x85898b, .8, .25);
const metalMat = material(0x252a2d, .45, .7);
const rubberMat = material(0x111214);
const chromeMat = material(0xa4a8aa, .3, .8);

/* PROCEDURAL CLAY TEXTURE */

function makeClayTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#8d5333";
  ctx.fillRect(0, 0, 512, 512);

  for (let i=0; i<9500; i++) {
    const x=Math.random()*512;
    const y=Math.random()*512;
    const shade=70+Math.floor(Math.random()*65);
    ctx.fillStyle=`rgba(${shade+65},${shade},${shade-25},${Math.random()*.35})`;
    ctx.beginPath();
    ctx.ellipse(x,y,Math.random()*5+1,Math.random()*2+1,Math.random(),0,Math.PI*2);
    ctx.fill();
  }

  for (let i=0; i<100; i++) {
    ctx.strokeStyle="rgba(45,24,14,.17)";
    ctx.lineWidth=Math.random()*3+.5;
    ctx.beginPath();
    const x=Math.random()*512;
    const y=Math.random()*512;
    ctx.moveTo(x,y);
    ctx.lineTo(x+Math.random()*40-20,y+Math.random()*12);
    ctx.stroke();
  }

  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(8,8);
  texture.anisotropy=4;
  return texture;
}

const clayTexture=makeClayTexture();
clayMat.map=clayTexture;
clayMat.color.set(0xffffff);
clayMat.needsUpdate=true;

/* GROUND */

const ground=new THREE.Mesh(
  new THREE.PlaneGeometry(450,450),
  grassMat
);
ground.rotation.x=-Math.PI/2;
ground.position.y=-.3;
ground.receiveShadow=true;
scene.add(ground);

/* TRACK DIMENSIONS */

const RX=65;
const RZ=40;
const TRACK_WIDTH=19;

const trackGroup=new THREE.Group();
scene.add(trackGroup);

const wetPatches=[];
const vehicles=[];
const waterDrops=[];

let player=null;
let waterTruck=null;
let activeVehicle="car";
let mode="quick";
let cameraMode=0;
let spraying=false;
let speed=0;
let steering=0;
let tankAmount=100;
let damage=0;

const keys={
  gas:false,
  brake:false,
  left:false,
  right:false
};

const clock=new THREE.Clock();

function ovalPoint(t,offset=0) {
  return new THREE.Vector3(
    (RX+offset)*Math.cos(t),
    0,
    (RZ+offset)*Math.sin(t)
  );
}

function ovalHeading(t) {
  const dx=-RX*Math.sin(t);
  const dz=RZ*Math.cos(t);
  return Math.atan2(dx,dz);
}

/* TRACK SURFACE */

function buildTrack() {
  const shape=new THREE.Shape();
  shape.absellipse(
    0,0,
    RX+TRACK_WIDTH/2,
    RZ+TRACK_WIDTH/2,
    0,Math.PI*2,false,0
  );

  const hole=new THREE.Path();
  hole.absellipse(
    0,0,
    RX-TRACK_WIDTH/2,
    RZ-TRACK_WIDTH/2,
    0,Math.PI*2,true,0
  );
  shape.holes.push(hole);

  const surface=new THREE.Mesh(
    new THREE.ShapeGeometry(shape,160),
    clayMat
  );
  surface.rotation.x=-Math.PI/2;
  surface.position.y=.02;
  surface.receiveShadow=true;
  trackGroup.add(surface);

  // Multiple racing grooves
  for(let lane=0;lane<7;lane++) {
    const points=[];
    const offset=-8+lane*2.7;

    for(let i=0;i<=240;i++) {
      const p=ovalPoint(i/240*Math.PI*2,offset);
      p.y=.09;
      points.push(p);
    }

    const groove=new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points),
        300,.10,5,false
      ),
      material(lane%2?0x75442c:0xa26742)
    );
    trackGroup.add(groove);
  }

  // Inner and outer walls
  for(const offset of [
    TRACK_WIDTH/2+.8,
    -TRACK_WIDTH/2-.8
  ]) {
    const points=[];
    for(let i=0;i<=240;i++) {
      const p=ovalPoint(i/240*Math.PI*2,offset);
      p.y=1;
      points.push(p);
    }

    const wall=new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points),
        300,1.05,10,false
      ),
      wallMat
    );
    wall.castShadow=true;
    wall.receiveShadow=true;
    trackGroup.add(wall);
  }

  // Dirt banking mounds
  for(let i=0;i<130;i++) {
    const t=i/130*Math.PI*2;
    const p=ovalPoint(t,TRACK_WIDTH/2+3.5);
    const mound=new THREE.Mesh(
      new THREE.SphereGeometry(2.5,9,7),
      material(i%2?0x70402a:0x895034)
    );
    mound.position.set(p.x,.35,p.z);
    mound.scale.y=.3;
    trackGroup.add(mound);
  }

  // Starting line
  const line=new THREE.Mesh(
    new THREE.BoxGeometry(2,.025,TRACK_WIDTH),
    material(0xe6e0cf)
  );
  line.position.set(RX, .12, 0);
  trackGroup.add(line);
}

buildTrack();

/* BUILDING HELPERS */

function addBox(parent,w,h,d,mat,x,y,z) {
  const mesh=new THREE.Mesh(
    new THREE.BoxGeometry(w,h,d),mat
  );
  mesh.position.set(x,y,z);
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

function addCylinder(parent,r1,r2,h,mat,x,y,z) {
  const mesh=new THREE.Mesh(
    new THREE.CylinderGeometry(r1,r2,h,12),
    mat
  );
  mesh.position.set(x,y,z);
  mesh.castShadow=true;
  parent.add(mesh);
  return mesh;
}

/* TRACK SCENERY */

function buildScenery() {
  // Grandstands
  for(let row=0;row<6;row++) {
    addBox(
      trackGroup,48,1.2,2.5,
      material(0x55595d),
      -3,1+row*1.1,-59-row*2
    );
  }

  // Seating
  const seatColors=[
    0x214b7a,0xb13b30,0xc7a23c,0xd4d4d4
  ];

  for(let row=0;row<5;row++) {
    for(let i=0;i<28;i++) {
      const seat=new THREE.Mesh(
        new THREE.BoxGeometry(.55,.55,.45),
        material(seatColors[(i+row)%4])
      );
      seat.position.set(
        -22+i*1.5,
        3+row*1.1,
        -57-row*2
      );
      trackGroup.add(seat);
    }
  }

  // Fence posts
  for(let i=0;i<120;i++) {
    const t=i/120*Math.PI*2;
    const p=ovalPoint(t,TRACK_WIDTH/2+7);
    addBox(
      trackGroup,.18,4,.18,
      metalMat,p.x,2,p.z
    );
  }

  // Fence rails
  for(const height of [2.8,3.8]) {
    const points=[];
    for(let i=0;i<=240;i++) {
      const p=ovalPoint(
        i/240*Math.PI*2,
        TRACK_WIDTH/2+7
      );
      p.y=height;
      points.push(p);
    }

    trackGroup.add(new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points),
        300,.045,5,false
      ),
      chromeMat
    ));
  }

  // Light poles and lamps
  for(let i=0;i<10;i++) {
    const t=i/10*Math.PI*2;
    const p=ovalPoint(t,TRACK_WIDTH/2+19);

    addCylinder(
      trackGroup,.22,.35,20,
      metalMat,p.x,10,p.z
    );

    addBox(
      trackGroup,3,.5,1,
      material(0xf0ead8),
      p.x,20,p.z
    );
  }

  // Trees
  for(let i=0;i<100;i++) {
    const t=i/100*Math.PI*2;
    const p=ovalPoint(
      t,TRACK_WIDTH/2+29+(i%4)*2
    );

    addCylinder(
      trackGroup,.25,.5,3,
      material(0x49301d),
      p.x,1.5,p.z
    );

    const leaves=new THREE.Mesh(
      new THREE.SphereGeometry(2.8+(i%3),9,8),
      material(0x244b29)
    );
    leaves.position.set(p.x,4.2,p.z);
    leaves.castShadow=true;
    trackGroup.add(leaves);
  }

  // Pit buildings
  addBox(
    trackGroup,22,7,12,
    material(0x777c7f),
    -42,3.5,-65
  );
  addBox(
    trackGroup,24,.6,13,
    material(0x30383d),
    -42,7.2,-65
  );

  // Garage doors
  for(let i=0;i<5;i++) {
    addBox(
      trackGroup,3.2,3,.15,
      material(0x333b40),
      -50+i*4,1.7,-58.8
    );
  }

  // Track entrance sign
  addBox(
    trackGroup,20,5,.8,
    material(0x171d21),
    0,8,82
  );
  addBox(
    trackGroup,18,.3,.15,
    material(0xf0b33a),
    0,8,81.5
  );
}

buildScenery();

/* VEHICLE WHEELS */

function makeWheel(parent,x,y,z,radius=.85,width=.55) {
  const wheel=new THREE.Mesh(
    new THREE.CylinderGeometry(
      radius,radius,width,24
    ),
    rubberMat
  );
  wheel.rotation.z=Math.PI/2;
  wheel.position.set(x,y,z);
  wheel.castShadow=true;
  parent.add(wheel);

  const hub=new THREE.Mesh(
    new THREE.CylinderGeometry(
      radius*.42,radius*.42,width+.04,20
    ),
    chromeMat
  );
  hub.rotation.z=Math.PI/2;
  hub.position.copy(wheel.position);
  parent.add(hub);

  return wheel;
}

/* RACE CAR BUILDER */

function makeRaceCar(division,color,number) {
  const car=new THREE.Group();
  const paint=material(color,.35,.22);
  const dark=material(0x17191b,.65,.2);
  const windowMat=new THREE.MeshPhysicalMaterial({
    color:0x263c49,
    roughness:.18,
    metalness:.35,
    transparent:true,
    opacity:.78
  });

  // Body shape
  addBox(car,4.3,.7,8,paint,0,1.2,0);
  addBox(car,4.1,.25,7.6,dark,0,.85,0);

  // Hood and trunk
  addBox(car,3.9,.35,2.8,paint,0,1.65,2.1);
  addBox(car,3.9,.35,2.1,paint,0,1.65,-2.8);

  // Cabin
  addBox(car,2.9,1.25,3.2,paint,0,2.25,-.2);
  addBox(car,2.6,.12,2.8,windowMat,0,2.9,-.2);

  // Front and rear windows
  addBox(car,2.5,.9,.1,windowMat,0,2.3,1.4);
  addBox(car,2.5,.9,.1,windowMat,0,2.3,-1.8);

  // Roll cage bars
  for(const x of [-1.35,1.35]) {
    for(const z of [-1.55,1.25]) {
      const bar=addCylinder(
        car,.065,.065,2.1,
        chromeMat,x,2.25,z
      );
      bar.rotation.z=.12;
    }
  }

  // Side bars
  for(const x of [-1.5,1.5]) {
    addBox(
      car,.12,.1,2.7,
      chromeMat,x,2.05,-.15
    );
  }

  // Wide racing fenders
  for(const x of [-2.1,2.1]) {
    for(const z of [-2.55,2.55]) {
      const fender=new THREE.Mesh(
        new THREE.SphereGeometry(1,16,12),
        paint
      );
      fender.scale.set(.35,.28,1.4);
      fender.position.set(x,1.35,z);
      car.add(fender);
    }
  }

  // Wheels
  for(const x of [-2.05,2.05]) {
    makeWheel(car,x,.95,2.55,.9,.6);
    makeWheel(car,x,.95,-2.55,.9,.6);
  }

  // Bumpers and grille
  addBox(car,4.6,.35,.35,dark,0,1,-4.15);
  addBox(car,4.6,.35,.35,dark,0,1,4.15);
  addBox(car,1.6,.55,.12,dark,0,1.4,4.05);

  // Spoiler
  const spoiler=addBox(
    car,4.2,.16,1.05,paint,
    0,2.55,-3.65
  );

  // Headlights
  for(const x of [-1.35,1.35]) {
    const light=new THREE.Mesh(
      new THREE.CircleGeometry(.28,18),
      new THREE.MeshStandardMaterial({
        color:0xfff0bd,
        emissive:0x554422
      })
    );
    light.position.set(x,1.65,4.18);
    car.add(light);
  }

  // Number panel
  const panel=addBox(
    car,2.8,.8,.08,
    material(0xf0e9d7),0,2.25,1.55
  );

  const numberCanvas=document.createElement("canvas");
  numberCanvas.width=256;
  numberCanvas.height=128;
  const ctx=numberCanvas.getContext("2d");
  ctx.fillStyle="#f4f0e5";
  ctx.fillRect(0,0,256,128);
  ctx.fillStyle="#171717";
  ctx.font="bold 100px Arial";
  ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.fillText(number,128,67);

  const numberTexture=new THREE.CanvasTexture(numberCanvas);
  const numberFace=new THREE.Mesh(
    new THREE.PlaneGeometry(2.6,.7),
    new THREE.MeshBasicMaterial({
      map:numberTexture,
      side:THREE.DoubleSide
    })
  );
  numberFace.position.set(0,2.25,1.6);
  car.add(numberFace);

  // Division-specific visual differences
  if(division==="Modified") {
    addBox(car,3.7,.4,1.3,paint,0,1.85,3.1);
    addBox(car,3.6,.3,1.3,paint,0,1.85,-3.4);
  }

  if(division==="Super Late Model") {
    addBox(car,4.3,.2,1.5,paint,0,1.75,3);
    addBox(car,4.1,.25,1.4,paint,0,1.75,-3.3);
  }

  car.userData={
    kind:"car",
    division,
    damage:0,
    handling:1,
    spoiler,
    number
  };

  car.traverse(o=>{
    if(o.isMesh) {
      o.castShadow=true;
      o.receiveShadow=true;
    }
  });

  return car;
}

/* VISIBLE DAMAGE */

function applyDamage(car) {
  if(!car || car.userData.kind!=="car") return;

  car.userData.damage=Math.min(
    10,(car.userData.damage||0)+1
  );

  car.userData.handling=Math.max(
    .5,1-car.userData.damage*.045
  );

  const dentMat=material(0x282828);

  for(let i=0;i<2;i++) {
    const dent=new THREE.Mesh(
      new THREE.SphereGeometry(.3,9,7),
      dentMat
    );
    dent.scale.set(.25,.55,1);
    dent.position.set(
      i===0?2.05:-2.05,
      1.3,
      Math.random()*4-2
    );
    car.add(dent);
  }

  car.userData.spoiler.rotation.z+=.04;
}

/* WATER TRUCK */

function makeWaterTruck() {
  const truck=new THREE.Group();

  const blue=material(0x205c89,.35,.25);
  const white=material(0xd8dce0,.4,.2);
  const dark=material(0x22282c,.5,.5);

  // Chassis
  addBox(truck,3.7,.7,8,dark,0,1,0);

  // Cab
  addBox(truck,3.5,1.9,2.9,blue,0,2,2.15);
  addBox(truck,3.2,1.2,.12,windowMatForTruck(),0,2.25,3.62);
  addBox(truck,3.4,.25,1.2,blue,0,3.05,1.9);

  // Water tank
  const tank=new THREE.Mesh(
    new THREE.CylinderGeometry(1.5,1.5,4.5,32),
    white
  );
  tank.rotation.x=Math.PI/2;
  tank.position.set(0,2.2,-1.25);
  tank.castShadow=true;
  truck.add(tank);

  // Tank bands
  for(const z of [-3.2,-1.25,.7]) {
    const band=new THREE.Mesh(
      new THREE.TorusGeometry(1.5,.07,8,32),
      chromeMat
    );
    band.rotation.x=Math.PI/2;
    band.position.set(0,2.2,z);
    truck.add(band);
  }

  // Rear water spray bar
  addBox(truck,4.3,.2,.25,dark,0,.85,-4.2);

  for(let x=-1.8;x<=1.8;x+=.45) {
    const nozzle=new THREE.Mesh(
      new THREE.CylinderGeometry(.07,.11,.3,10),
      chromeMat
    );
    nozzle.position.set(x,.65,-4.2);
    truck.add(nozzle);
  }

  // Wheels
  for(const x of [-1.9,1.9]) {
    makeWheel(truck,x,.9,2.45,.78,.55);
    makeWheel(truck,x,.9,-2.45,.78,.55);
  }

  // Mirrors
  for(const x of [-2,2]) {
    addBox(truck,.5,.12,.4,dark,x,2.6,2.3);
  }

  truck.userData={
    kind:"truck",
    velocity:0,
    tank:100
  };

  truck.traverse(o=>{
    if(o.isMesh) o.castShadow=true;
  });

  return truck;
}

function windowMatForTruck() {
  return new THREE.MeshStandardMaterial({
    color:0x1a3548,
    roughness:.18,
    metalness:.3,
    transparent:true,
    opacity:.8
  });
}

/* WATER EFFECTS */

function makeWetPatch(position) {
  const patch=new THREE.Mesh(
    new THREE.CircleGeometry(3.3,24),
    new THREE.MeshStandardMaterial({
      color:0x39271f,
      roughness:.3,
      metalness:.04,
      transparent:true,
      opacity:.8
    })
  );

  patch.rotation.x=-Math.PI/2;
  patch.position.set(position.x,.14,position.z);
  scene.add(patch);

  wetPatches.push({
    mesh:patch,
    moisture:1
  });
}

function makeWaterDrop(position) {
  const drop=new THREE.Mesh(
    new THREE.SphereGeometry(.09,6,6),
    new THREE.MeshBasicMaterial({
      color:0x9bd7f4,
      transparent:true,
      opacity:.7
    })
  );

  drop.position.copy(position);
  scene.add(drop);

  waterDrops.push({
    mesh:drop,
    life:.5
  });
}

function updateWater(dt) {
  if(!spraying || activeVehicle!=="truck") return;

  if(waterTruck.userData.tank<=0) {
    spraying=false;
    $("water").textContent="WATER: OFF";
    showToast("WATER TANK EMPTY");
    return;
  }

  waterTruck.userData.tank-=dt*2.2;

  const rear=new THREE.Vector3(
    0,0,-4.5
  ).applyQuaternion(waterTruck.quaternion);

  const position=waterTruck.position.clone().add(rear);

  if(Math.random()<.45) {
    makeWetPatch(position);
  }

  for(let i=0;i<3;i++) {
    const side=(Math.random()-.5)*3;
    const dropPosition=position.clone();
    dropPosition.x+=side;
    dropPosition.y=.8+Math.random();
    makeWaterDrop(dropPosition);
  }

  $("surface").textContent="WET";
}

function updateWaterEffects(dt) {
  for(let i=wetPatches.length-1;i>=0;i--) {
    const patch=wetPatches[i];
    patch.moisture-=dt*.003;

    patch.mesh.material.opacity=
      Math.max(.05,.8*patch.moisture);

    if(patch.moisture<=0) {
      scene.remove(patch.mesh);
      patch.mesh.geometry.dispose();
      patch.mesh.material.dispose();
      wetPatches.splice(i,1);
    }
  }

  for(let i=waterDrops.length-1;i>=0;i--) {
    const drop=waterDrops[i];
    drop.life-=dt;
    drop.mesh.position.y-=dt*2.5;

    if(drop.life<=0) {
      scene.remove(drop.mesh);
      drop.mesh.geometry.dispose();
      drop.mesh.material.dispose();
      waterDrops.splice(i,1);
    }
  }
}

/* VEHICLE SETUP */

function setupVehicles() {
  const division=$("division").value;
  const colors=[
    0xd22c24,0x286eb5,0xd3a52b,0xe5e5e5
  ];

  player=makeRaceCar(division,colors[0],"7");
  player.position.set(RX,0,0);
  player.rotation.y=Math.PI/2;
  scene.add(player);

  for(let i=0;i<4;i++) {
    const ai=makeRaceCar("AI",colors[i],String(21+i));
    const t=.7+i*.8;
    const p=ovalPoint(t,-2);
    ai.position.copy(p);
    ai.rotation.y=ovalHeading(t);
    scene.add(ai);

    vehicles.push({
      mesh:ai,
      t,
      pace:.045+i*.004
    });
  }

  waterTruck=makeWaterTruck();
  const start=ovalPoint(Math.PI*.8,0);
  waterTruck.position.copy(start);
  waterTruck.rotation.y=ovalHeading(Math.PI*.8);
  scene.add(waterTruck);
}

/* MENU AND BUTTONS */

function showToast(message) {
  const toast=$("toast");
  if(!toast) return;

  toast.textContent=message;
  toast.style.display="block";

  clearTimeout(showToast.timer);
  showToast.timer=setTimeout(()=>{
    toast.style.display="none";
  },2200);
}

function setMode(next) {
  mode=next;
  activeVehicle=next==="prep"?"truck":"car";
  spraying=false;

  $("menu").style.display="none";
  $("controls").style.display="block";
  $("hud").style.display="flex";
  $("extra").style.display="flex";

  $("modeLabel").textContent=
    next==="prep"?"TRACK PREPARATION":next.toUpperCase();

  $("trackLabel").textContent=$("venue").value.toUpperCase();

  updateVehicleButton();
  showToast(
    next==="prep"?
    "WATER TRUCK READY":
    "RACE READY"
  );
}

$("career").onclick=()=>setMode("career");
$("quick").onclick=()=>setMode("quick");
$("prep").onclick=()=>setMode("prep");
$("resume").onclick=()=>setMode("quick");

$("back").onclick=()=>{
  spraying=false;
  $("menu").style.display="flex";
  $("controls").style.display="none";
  $("hud").style.display="none";
  $("extra").style.display="none";
};

$("camera").onclick=()=>{
  cameraMode=(cameraMode+1)%2;
  $("camera").textContent=
    cameraMode?"CAMERA: COCKPIT":"CAMERA: CHASE";
};

$("water").onclick=()=>{
  if(activeVehicle!=="truck") {
    showToast("SELECT THE WATER TRUCK FIRST");
    return;
  }

  spraying=!spraying;
  $("water").textContent=
    spraying?"WATER: ON":"WATER: OFF";

  showToast(
    spraying?"WATER SPRAY STARTED":"WATER SPRAY STOPPED"
  );
};

/* ADD A VEHICLE SWITCH BUTTON */

const switchButton=document.createElement("button");
switchButton.textContent="SWITCH VEHICLE";
switchButton.style.cssText=
  "padding:10px;font-size:11px;background:#17232c;color:white;border:1px solid #ffffff55;border-radius:9px;";
$("extra").appendChild(switchButton);

function updateVehicleButton() {
  switchButton.textContent=
    activeVehicle==="truck"?
    "VEHICLE: WATER TRUCK":
    "VEHICLE: RACE CAR";

  $("water").style.display=
    activeVehicle==="truck"?"block":"block";
}

switchButton.onclick=()=>{
  if(mode!=="prep") {
    showToast("OPEN TRACK PREPARATION FIRST");
    return;
  }

  spraying=false;
  activeVehicle=
    activeVehicle==="truck"?"car":"truck";

  $("water").textContent="WATER: OFF";
  updateVehicleButton();

  showToast(
    activeVehicle==="truck"?
    "WATER TRUCK SELECTED":
    "RACE CAR SELECTED"
  );
};

/* TOUCH CONTROLS */

document.querySelectorAll("[data-control]").forEach(button=>{
  const key=button.dataset.control;

  function down(e) {
    e.preventDefault();
    keys[key]=true;
    button.classList.add("active");
  }

  function up(e) {
    e.preventDefault();
    keys[key]=false;
    button.classList.remove("active");
  }

  button.addEventListener("pointerdown",down);
  button.addEventListener("pointerup",up);
  button.addEventListener("pointerleave",up);
  button.addEventListener("pointercancel",up);
});

window.addEventListener("keydown",e=>{
  if(e.key==="ArrowUp"||e.key==="w") keys.gas=true;
  if(e.key==="ArrowDown"||e.key==="s") keys.brake=true;
  if(e.key==="ArrowLeft"||e.key==="a") keys.left=true;
  if(e.key==="ArrowRight"||e.key==="d") keys.right=true;
  if(e.key===" ") spraying=true;
});

window.addEventListener("keyup",e=>{
  if(e.key==="ArrowUp"||e.key==="w") keys.gas=false;
  if(e.key==="ArrowDown"||e.key==="s") keys.brake=false;
  if(e.key==="ArrowLeft"||e.key==="a") keys.left=false;
  if(e.key==="ArrowRight"||e.key==="d") keys.right=false;
  if(e.key===" ") spraying=false;
});

/* DRIVING */

function drive(vehicle,dt,maxSpeed,acceleration) {
  const truck=vehicle.userData.kind==="truck";
  const steer=
    (keys.left?1:0)-(keys.right?1:0);

  const gas=keys.gas?1:0;
  const brake=keys.brake?1:0;

  vehicle.userData.velocity ??=0;

  const grip=wetPatches.some(p=>
    vehicle.position.distanceTo(p.mesh.position)<5
  )?.78:1;

  vehicle.userData.velocity+=
    gas*acceleration*dt;

  vehicle.userData.velocity-=
    brake*acceleration*1.7*dt;

  vehicle.userData.velocity*=
    Math.pow(.988,dt*60);

  vehicle.userData.velocity=THREE.MathUtils.clamp(
    vehicle.userData.velocity,
    -5,
    maxSpeed*grip
  );

  const v=vehicle.userData.velocity;

  vehicle.rotation.y+=
    steer*dt*(.65+Math.abs(v)*.035)*
    Math.sign(v||1);

  const forward=new THREE.Vector3(0,0,1)
    .applyQuaternion(vehicle.quaternion);

  vehicle.position.addScaledVector(forward,v*dt);
  vehicle.position.y=0;

  return v;
}

/* AI CARS */

function updateAI(dt) {
  for(const ai of vehicles) {
    ai.t+=ai.pace*dt;

    const p=ovalPoint(ai.t,-2);
    ai.mesh.position.copy(p);
    ai.mesh.rotation.y=ovalHeading(ai.t);
  }
}

/* CAMERA */

function updateCamera() {
  const target=
    activeVehicle==="truck"?waterTruck:player;

  if(!target) return;

  let offset;

  if(cameraMode===0) {
    offset=new THREE.Vector3(0,7,-16);
  } else {
    offset=new THREE.Vector3(0,2.8,1.3);
  }

  offset.applyQuaternion(target.quaternion);

  const desired=target.position.clone().add(offset);
  camera.position.lerp(desired,.09);

  const look=target.position.clone();
  look.y+=cameraMode===0?1.5:2.1;
  camera.lookAt(look);
}

/* HUD */

function updateHUD() {
  const target=
    activeVehicle==="truck"?waterTruck:player;

  if(!target) return;

  const velocity=target.userData.velocity||0;
  $("speed").textContent=
    Math.round(Math.abs(velocity)*3);

  $("rpm").textContent=
    Math.round(900+Math.abs(velocity)*180);

  if(activeVehicle==="truck") {
    $("surface").textContent=
      "WATER "+Math.round(waterTruck.userData.tank)+"%";
  } else {
    $("surface").textContent=
      wetPatches.length>0?"CHANGING":"TACKY";
  }
}

/* MAIN LOOP */

function animate() {
  requestAnimationFrame(animate);

  const dt=Math.min(clock.getDelta(),.04);

  if(player&&waterTruck) {
    if(activeVehicle==="truck") {
      speed=drive(waterTruck,dt,17,8);
    } else {
      speed=drive(player,dt,38,17);
    }

    updateWater(dt);
    updateWaterEffects(dt);
    updateAI(dt);
    updateCamera();
    updateHUD();
  }

  renderer.render(scene,camera);
}

/* START */

setupVehicles();
camera.position.set(0,25,-35);
animate();

window.addEventListener("resize",()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
