
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

const $ = id => document.getElementById(id);

// =====================================================
// SOUTHERN DIRT RACING
// REAL 3D STOCK CAR MODEL + DIRT TRACK + WATER TRUCK
// =====================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db5c7);
scene.fog = new THREE.Fog(0x9db5c7, 150, 390);

const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 700);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

$('game').innerHTML = '';
$('game').appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.HemisphereLight(0xc8e1ff, 0x63432b, 2));

const sunlight = new THREE.DirectionalLight(0xffe0ba, 3);
sunlight.position.set(-80, 110, -60);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
sunlight.shadow.camera.left = -140;
sunlight.shadow.camera.right = 140;
sunlight.shadow.camera.top = 140;
sunlight.shadow.camera.bottom = -140;
scene.add(sunlight);

// Materials
const mat = {
  grass: new THREE.MeshStandardMaterial({color:0x425c32, roughness:1}),
  clay: new THREE.MeshStandardMaterial({color:0xffffff, roughness:1}),
  dirt: new THREE.MeshStandardMaterial({color:0x774127, roughness:1}),
  darkDirt: new THREE.MeshStandardMaterial({color:0x482b1d, roughness:1}),
  metal: new THREE.MeshStandardMaterial({color:0x777d81, metalness:.75, roughness:.35}),
  black: new THREE.MeshStandardMaterial({color:0x111315, roughness:.8}),
  tire: new THREE.MeshStandardMaterial({color:0x101113, roughness:.95})
};

// =====================================================
// CLAY TEXTURE
// =====================================================

function makeClayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#984f2e';
  ctx.fillRect(0,0,1024,1024);

  for(let i=0;i<26000;i++) {
    const x=Math.random()*1024;
    const y=Math.random()*1024;
    const size=Math.random()*5+.5;

    ctx.fillStyle=Math.random()>.5
      ? 'rgba(57,29,18,0.13)'
      : 'rgba(225,142,85,0.13)';

    ctx.beginPath();
    ctx.ellipse(x,y,size,size*.45,Math.random(),0,Math.PI*2);
    ctx.fill();
  }

  const texture=new THREE.CanvasTexture(canvas);
  texture.wrapS=THREE.RepeatWrapping;
  texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(5,5);
  texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

mat.clay.map=makeClayTexture();
mat.clay.needsUpdate=true;

// Ground
const ground=new THREE.Mesh(
  new THREE.PlaneGeometry(650,650),
  mat.grass
);
ground.rotation.x=-Math.PI/2;
ground.position.y=-.5;
ground.receiveShadow=true;
scene.add(ground);

// =====================================================
// DIRT OVAL TRACK
// =====================================================

const RX=65;
const RZ=39;
const trackWidth=24;

function oval(t,offset=0) {
  const nx=Math.cos(t);
  const nz=Math.sin(t);

  const normal=new THREE.Vector3(nx/RX,0,nz/RZ).normalize();

  return new THREE.Vector3(
    RX*nx+normal.x*offset,
    0,
    RZ*nz+normal.z*offset
  );
}

function trackHeight(offset) {
  return .03 + Math.max(0,Math.abs(offset)-5)*.055;
}

function makeTrackSurface(inner,outer,material) {
  const vertices=[];
  const uvs=[];
  const indices=[];
  const steps=300;
  const across=16;

  for(let i=0;i<=steps;i++) {
    const t=i/steps*Math.PI*2;

    for(let j=0;j<=across;j++) {
      const offset=inner+(outer-inner)*j/across;
      const p=oval(t,offset);

      vertices.push(p.x,trackHeight(offset),p.z);
      uvs.push(i/steps*12,j/across*3);
    }
  }

  for(let i=0;i<steps;i++) {
    for(let j=0;j<across;j++) {
      const a=i*(across+1)+j;
      const b=a+1;
      const c=a+across+1;
      const d=c+1;
      indices.push(a,c,b,b,c,d);
    }
  }

  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh=new THREE.Mesh(geo,material);
  mesh.receiveShadow=true;
  scene.add(mesh);
}

makeTrackSurface(-12,12,mat.clay);

makeTrackSurface(-15,-12,
  new THREE.MeshStandardMaterial({color:0x683a27,roughness:1})
);

makeTrackSurface(12,17,
  new THREE.MeshStandardMaterial({color:0x754027,roughness:1})
);

// Dirt cushion
for(let i=0;i<240;i++) {
  const t=i/240*Math.PI*2;
  const p=oval(t,15.5);
  const size=.5+Math.random()*.8;

  const mound=new THREE.Mesh(
    new THREE.DodecahedronGeometry(size,1),
    i%2?mat.dirt:mat.darkDirt
  );

  mound.position.set(p.x,trackHeight(15.5)+.2,p.z);
  mound.scale.y=.4;
  mound.castShadow=true;
  scene.add(mound);
}

// Tire grooves
const grooveMat=new THREE.MeshStandardMaterial({color:0x693b27,roughness:1});

function makeGroove(offset) {
  const points=[];

  for(let i=0;i<=300;i++) {
    const p=oval(i/300*Math.PI*2,offset);
    p.y=trackHeight(offset)+.045;
    points.push(p);
  }

  scene.add(new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),400,.075,5,false
    ),
    grooveMat
  ));
}

[-8,-5,-2,2,5,8].forEach(makeGroove);

// Track wall and fence
for(let i=0;i<200;i++) {
  const t=i/200*Math.PI*2;
  const p=oval(t,18);

  const wall=new THREE.Mesh(
    new THREE.BoxGeometry(2.3,1.4,.7),
    new THREE.MeshStandardMaterial({color:0x503d32})
  );

  wall.position.set(p.x,trackHeight(18)+.7,p.z);
  wall.rotation.y=-t;
  wall.castShadow=true;
  scene.add(wall);

  const f=oval(t,20);
  const post=new THREE.Mesh(
    new THREE.BoxGeometry(.16,2.5,.16),
    mat.metal
  );

  post.position.set(f.x,1.25,f.z);
  scene.add(post);
}

for(const h of [1.2,2.1]) {
  const points=[];

  for(let i=0;i<=300;i++) {
    const p=oval(i/300*Math.PI*2,20);
    p.y=h;
    points.push(p);
  }

  scene.add(new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),400,.045,6,false
    ),
    mat.metal
  ));
}

// =====================================================
// GRANDSTANDS
// =====================================================

for(const side of [-1,1]) {
  for(let i=0;i<30;i++) {
    const x=-70+i*4.8;
    const z=side*74;

    const stand=new THREE.Mesh(
      new THREE.BoxGeometry(4.5,5.5,13),
      new THREE.MeshStandardMaterial({
        color:0x747c83,metalness:.35,roughness:.65
      })
    );

    stand.position.set(x,2.75,z);
    stand.castShadow=true;
    scene.add(stand);

    for(let row=0;row<4;row++) {
      const seat=new THREE.Mesh(
        new THREE.BoxGeometry(4,.18,1),
        mat.metal
      );

      seat.position.set(x,.9+row*1.05,z+side*row*1.25);
      scene.add(seat);
    }
  }
}

// Trees
for(let i=0;i<100;i++) {
  const t=Math.random()*Math.PI*2;
  const p=oval(t,100+Math.random()*55);

  const trunk=new THREE.Mesh(
    new THREE.CylinderGeometry(.3,.45,3.5,8),
    new THREE.MeshStandardMaterial({color:0x48301e})
  );

  trunk.position.set(p.x,1.75,p.z);
  scene.add(trunk);

  const leaves=new THREE.Mesh(
    new THREE.ConeGeometry(3.5,9,8),
    new THREE.MeshStandardMaterial({color:0x24472b})
  );

  leaves.position.set(p.x,7,p.z);
  scene.add(leaves);
}

// Light poles
for(let i=0;i<12;i++) {
  const p=oval(i/12*Math.PI*2,31);

  const pole=new THREE.Mesh(
    new THREE.CylinderGeometry(.18,.28,18,12),
    mat.black
  );

  pole.position.set(p.x,9,p.z);
  scene.add(pole);

  const fixture=new THREE.Mesh(
    new THREE.BoxGeometry(3.2,.4,1.2),
    mat.metal
  );

  fixture.position.set(p.x,18,p.z);
  scene.add(fixture);

  const lamp=new THREE.PointLight(0xffe5bd,25,65);
  lamp.position.set(p.x,17,p.z);
  scene.add(lamp);
}

// =====================================================
// REAL 3D STOCK CAR MODEL LOADER
// =====================================================

const gltfLoader=new GLTFLoader();
let stockCarTemplate=null;
let carLoadPromise=null;

function loadStockCar() {
  if(stockCarTemplate) return Promise.resolve(stockCarTemplate);
  if(carLoadPromise) return carLoadPromise;

  carLoadPromise=new Promise((resolve,reject)=>{
    gltfLoader.load(
      './stock-car-glb',
      gltf=>{
        const model=gltf.scene;

        model.updateMatrixWorld(true);

        // Find the model's original dimensions.
        const originalBox=new THREE.Box3().setFromObject(model);
        const originalSize=originalBox.getSize(new THREE.Vector3());

        if(originalSize.length()===0) {
          reject(new Error('The stock car model is empty.'));
          return;
        }

        // Turn the longest horizontal dimension toward the game's
        // length direction (Z axis).
        if(originalSize.x>originalSize.z) {
          model.rotation.y=Math.PI/2;
        }

        model.updateMatrixWorld(true);

        // Center the model.
        const box=new THREE.Box3().setFromObject(model);
        const center=box.getCenter(new THREE.Vector3());

        model.position.sub(center);
        model.updateMatrixWorld(true);

        // Fit the model to the game's vehicle size.
        const size=new THREE.Box3().setFromObject(model)
          .getSize(new THREE.Vector3());

        const scale=4.5/Math.max(size.x,size.z);
        model.scale.multiplyScalar(scale);
        model.updateMatrixWorld(true);

        // Place the bottom of the vehicle on the ground.
        const finalBox=new THREE.Box3().setFromObject(model);
        model.position.y-=finalBox.min.y;

        model.traverse(object=>{
          if(object.isMesh) {
            object.castShadow=true;
            object.receiveShadow=true;
          }
        });

        stockCarTemplate=model;

        console.log('3D stock car loaded successfully.',size);
        resolve(stockCarTemplate);
      },
      undefined,
      error=>{
        console.error('Could not load stock-car-glb:',error);
        carLoadPromise=null;
        reject(error);
      }
    );
  });

  return carLoadPromise;
}

function makeCar(color=0xc52620,number='7') {
  if(!stockCarTemplate) {
    throw new Error('Stock car model has not loaded yet.');
  }

  const car=new THREE.Group();
  const model=stockCarTemplate.clone(true);

  car.add(model);

  car.userData.damage=0;
  car.userData.wheels=[];

  return car;
}

// =====================================================
// WATER TRUCK
// =====================================================

function makeTruck() {
  const truck=new THREE.Group();

  const blue=new THREE.MeshStandardMaterial({color:0x244d83,metalness:.25});
  const tank=new THREE.MeshStandardMaterial({color:0xb9c4c9,metalness:.65});

  function part(w,h,d,material,x,y,z) {
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
    mesh.position.set(x,y,z);
    mesh.castShadow=true;
    truck.add(mesh);
  }

  part(2.5,.6,5,mat.black,0,1,0);
  part(2.35,1.5,1.8,blue,0,1.85,-1.4);
  part(2.2,1.3,2.8,tank,0,1.9,1);
  part(2.8,.18,.3,mat.metal,0,.9,2.6);

  for(const x of [-1.35,1.35]) {
    for(const z of [-1.6,1.6]) {
      const wheel=new THREE.Mesh(
        new THREE.CylinderGeometry(.58,.58,.4,24),
        mat.tire
      );

      wheel.rotation.z=Math.PI/2;
      wheel.position.set(x,.6,z);
      truck.add(wheel);
    }
  }

  part(2.7,.1,.15,mat.metal,0,.68,2.4);

  for(let i=-4;i<=4;i++) {
    const nozzle=new THREE.Mesh(
      new THREE.CylinderGeometry(.045,.07,.18,8),
      mat.black
    );

    nozzle.position.set(i*.28,.58,2.4);
    truck.add(nozzle);
  }

  return truck;
}

// =====================================================
// VEHICLES AND GAMEPLAY
// =====================================================

const cars=[];
const wetPatches=[];
const dustParticles=[];

let player=null;
let speed=0;
let steering=0;
let water=100;
let running=false;
let waterTruck=false;
let waterOn=false;
let mode='QUICK RACE';
let startRequest=0;

const keys={};
const clock=new THREE.Clock();

const colors=[
  0xc52620,0xe4b52a,0x2458b3,
  0xe9e9e9,0x287d48,0x853b9a
];

async function spawnCars() {
  for(const car of cars) scene.remove(car);
  cars.length=0;

  if(player) scene.remove(player);

  waterTruck=$('division').value==='Water Truck';

  if(!waterTruck) {
    $('surface').textContent='LOADING 3D STOCK CAR...';

    await loadStockCar();
  }

  player=waterTruck?makeTruck():makeCar(0xc52620,'7');

  scene.add(player);

  player.position.set(0,.1,-RZ);
  player.rotation.y=Math.PI/2;

  if(!waterTruck) {
    for(let i=0;i<5;i++) {
      const ai=makeCar(colors[i],String(i+2));
      const p=oval(Math.PI+i*.38,0);

      ai.position.set(p.x,.1,p.z);
      ai.rotation.y=-Math.PI/2;
      ai.userData.angle=Math.PI+i*.38;

      scene.add(ai);
      cars.push(ai);
    }
  }
}

async function setMode(newMode) {
  const request=++startRequest;

  mode=newMode;
  running=false;

  $('menu').style.display='none';
  $('hud').style.display='flex';
  $('controls').style.display='flex';
  $('back').style.display='block';

  $('modeLabel').textContent=mode;
  $('trackLabel').textContent=$('venue').value;

  speed=0;
  water=100;
  waterOn=false;

  try {
    await spawnCars();

    if(request!==startRequest) return;

    $('surface').textContent='DRY CLAY';
    running=true;
  } catch(error) {
    if(request!==startRequest) return;

    console.error(error);

    $('surface').textContent='3D CAR MODEL ERROR';
    alert(
      'The stock car model could not load. Check that stock-car-glb is in the main repository folder.'
    );
  }
}

$('career').onclick=()=>setMode('CAREER MODE');
$('quick').onclick=()=>setMode('QUICK RACE');

$('prep').onclick=()=>{
  $('division').value='Water Truck';
  setMode('TRACK PREPARATION');
};

$('back').onclick=()=>{
  startRequest++;
  running=false;
  speed=0;

  if(player) scene.remove(player);
  for(const car of cars) scene.remove(car);
  cars.length=0;
  player=null;

  $('menu').style.display='flex';
  $('hud').style.display='none';
  $('controls').style.display='none';
  $('back').style.display='none';
};

// Controls
function setControl(name,value) {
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

  const release=()=>{
    setControl(name,false);
    button.classList.remove('active');
  };

  button.addEventListener('pointerup',release);
  button.addEventListener('pointercancel',release);
  button.addEventListener('lostpointercapture',release);
});

window.addEventListener('keydown',e=>{
  keys[e.key.toLowerCase()]=true;
  if(e.key.toLowerCase()==='w') waterOn=!waterOn;
});

window.addEventListener('keyup',e=>{
  keys[e.key.toLowerCase()]=false;
});

$('water').onclick=()=>waterOn=!waterOn;

// =====================================================
// TRACK WATERING
// =====================================================

function makeWetPatch() {
  if(!player)return;

  const mesh=new THREE.Mesh(
    new THREE.CircleGeometry(2.5,20),
    new THREE.MeshStandardMaterial({
      color:0x493b32,
      roughness:.35,
      transparent:true,
      opacity:.8
    })
  );

  mesh.rotation.x=-Math.PI/2;
  mesh.position.set(player.position.x,.12,player.position.z);
  scene.add(mesh);

  wetPatches.push({mesh,life:1});

  if(wetPatches.length>120) {
    scene.remove(wetPatches.shift().mesh);
  }
}

function updateWater(dt) {
  if(!waterTruck||!waterOn||water<=0)return;

  water=Math.max(0,water-dt*3.5);

  if(Math.random()<.35)makeWetPatch();

  $('surface').textContent='WATERING TRACK';
  $('water').textContent='WATER: '+Math.round(water)+'%';
}

function updateWet(dt) {
  for(let i=wetPatches.length-1;i>=0;i--) {
    const patch=wetPatches[i];

    patch.life-=dt*.004;
    patch.mesh.material.opacity=Math.max(.12,patch.life);

    if(patch.life<=0) {
      scene.remove(patch.mesh);
      wetPatches.splice(i,1);
    }
  }

  if(!waterOn) {
    $('surface').textContent=
      wetPatches.length?'MOIST CLAY':'DRY CLAY';
  }
}

// =====================================================
// DUST PARTICLES
// =====================================================

const dustParticlesMaterial=new THREE.MeshBasicMaterial({
  color:0xb77b4d,
  transparent:true,
  opacity:.25
});

for(let i=0;i<100;i++) {
  const particle=new THREE.Mesh(
    new THREE.SphereGeometry(.28,7,7),
    dustParticlesMaterial.clone()
  );

  particle.visible=false;
  particle.userData.life=0;
  scene.add(particle);
  dustParticles.push(particle);
}

function updateDust(dt) {
  if(!player)return;

  if(Math.abs(speed)>18&&Math.random()<.65) {
    const p=dustParticles.find(x=>!x.visible);

    if(p) {
      p.visible=true;
      p.position.copy(player.position);
      p.position.y=.5;
      p.userData.life=1;
    }
  }

  for(const p of dustParticles) {
    if(!p.visible)continue;

    p.position.y+=dt*2;
    p.scale.multiplyScalar(1+dt*.5);
    p.userData.life-=dt;
    p.material.opacity=Math.max(0,p.userData.life*.22);

    if(p.userData.life<=0) {
      p.visible=false;
      p.scale.setScalar(1);
    }
  }
}

// =====================================================
// DRIVING PHYSICS
// =====================================================

function drive(dt) {
  if(!running||!player)return;

  const gas=keys.gas||keys.arrowup||keys.w;
  const brake=keys.brake||keys.arrowdown||keys.s;
  const left=keys.left||keys.arrowleft||keys.a;
  const right=keys.right||keys.arrowright||keys.d;

  if(gas)speed+=dt*17;
  if(brake)speed-=dt*23;

  if(!gas&&!brake)speed*=.985;

  speed=THREE.MathUtils.clamp(
    speed,-12,waterTruck?32:115
  );

  const steer=(left?1:0)-(right?1:0);
  steering=THREE.MathUtils.lerp(steering,steer,dt*4);

  const wet=wetPatches.some(p=>
    player.position.distanceTo(p.mesh.position)<5
  );

  const grip=wet?.78:1;

  player.rotation.y+=steering*dt*speed*.025*grip;

  const forward=new THREE.Vector3(
    -Math.sin(player.rotation.y),
    0,
    -Math.cos(player.rotation.y)
  );

  player.position.addScaledVector(forward,speed*dt*.13);

  updateWater(dt);
  updateDust(dt);

  for(let i=0;i<cars.length;i++) {
    const ai=cars[i];

    ai.userData.angle+=dt*(.23+i*.018);

    const t=ai.userData.angle;
    const p=oval(t,(i-2)*1.6);

    ai.position.set(p.x,.1,p.z);
    ai.rotation.y=-t;
  }

  $('speed').textContent=Math.round(Math.abs(speed));
  $('rpm').textContent=Math.round(1000+Math.abs(speed)*65);
}

// =====================================================
// CHASE CAMERA
// =====================================================

function updateCamera(dt) {
  if(!player)return;

  const behind=new THREE.Vector3(
    Math.sin(player.rotation.y)*14,
    7,
    Math.cos(player.rotation.y)*14
  );

  const target=player.position.clone().add(behind);

  camera.position.lerp(target,Math.min(1,dt*3.5));

  camera.lookAt(
    player.position.x,
    player.position.y+1.2,
    player.position.z
  );
}

// =====================================================
// MAIN LOOP
// =====================================================

function animate() {
  requestAnimationFrame(animate);

  const dt=Math.min(clock.getDelta(),.04);

  drive(dt);
  updateWet(dt);
  updateCamera(dt);

  renderer.render(scene,camera);
}

animate();

// Resize
window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});

console.log('Southern Dirt Racing 3D engine loaded.');
