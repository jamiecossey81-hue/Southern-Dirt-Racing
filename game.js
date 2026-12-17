
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const $ = id => document.getElementById(id);

// =====================================================
// SOUTHERN DIRT RACING - UPDATED 3D GRAPHICS ENGINE
// =====================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9db5c7);
scene.fog = new THREE.Fog(0x9db5c7, 150, 390);

const camera = new THREE.PerspectiveCamera(
  62, innerWidth / innerHeight, .1, 700
);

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
  tire: new THREE.MeshStandardMaterial({color:0x101113, roughness:.95}),
  glass: new THREE.MeshStandardMaterial({
    color:0x19313e, metalness:.2, roughness:.25,
    transparent:true, opacity:.78, side:THREE.DoubleSide
  })
};

// =====================================================
// PROCEDURAL CLAY TEXTURE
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
    const shade=Math.random();

    ctx.fillStyle=shade>.5
      ? 'rgba(57,29,18,0.13)'
      : 'rgba(225,142,85,0.13)';

    ctx.beginPath();
    ctx.ellipse(x,y,size,size*.45,Math.random(),0,Math.PI*2);
    ctx.fill();
  }

  // Fine clay marks
  for(let i=0;i<500;i++) {
    const x=Math.random()*1024;
    const y=Math.random()*1024;
    ctx.strokeStyle='rgba(53,28,18,0.13)';
    ctx.lineWidth=Math.random()*2+.5;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(x+Math.random()*35,y+Math.random()*5);
    ctx.stroke();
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
// DETAILED DIRT OVAL TRACK
// =====================================================

const RX=65;
const RZ=39;
const trackWidth=24;

function oval(t,offset=0) {
  const nx=Math.cos(t);
  const nz=Math.sin(t);

  const normal=new THREE.Vector3(
    nx/RX,0,nz/RZ
  ).normalize();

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
  return mesh;
}

makeTrackSurface(-12,12,mat.clay);

// Inner and outer dark clay edges
const innerEdge=new THREE.MeshStandardMaterial({color:0x683a27,roughness:1});
const cushionMat=new THREE.MeshStandardMaterial({color:0x754027,roughness:1});

makeTrackSurface(-15,-12,innerEdge);
makeTrackSurface(12,17,cushionMat);

// Raised outside dirt cushion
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
const grooveMat=new THREE.MeshStandardMaterial({
  color:0x693b27, roughness:1
});

function makeGroove(offset) {
  const points=[];
  for(let i=0;i<=300;i++) {
    const p=oval(i/300*Math.PI*2,offset);
    p.y=trackHeight(offset)+.045;
    points.push(p);
  }

  const curve=new THREE.CatmullRomCurve3(points);
  const groove=new THREE.Mesh(
    new THREE.TubeGeometry(curve,400,.075,5,false),
    grooveMat
  );
  scene.add(groove);
}

[-8,-5,-2,2,5,8].forEach(makeGroove);

// Track wall and fence
const wallMat=new THREE.MeshStandardMaterial({
  color:0x503d32, roughness:.9
});

for(let i=0;i<200;i++) {
  const t=i/200*Math.PI*2;
  const p=oval(t,18);

  const wall=new THREE.Mesh(
    new THREE.BoxGeometry(2.3,1.4,.7),
    wallMat
  );
  wall.position.set(p.x,trackHeight(18)+.7,p.z);
  wall.rotation.y=-t;
  wall.castShadow=true;
  scene.add(wall);

  const fencePost=new THREE.Mesh(
    new THREE.BoxGeometry(.16,2.5,.16),
    mat.metal
  );
  const f=oval(t,20);
  fencePost.position.set(f.x,1.25,f.z);
  fencePost.castShadow=true;
  scene.add(fencePost);
}

// Fence rails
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
// GRANDSTANDS AND SPEEDWAY ENVIRONMENT
// =====================================================

const standMaterial=new THREE.MeshStandardMaterial({
  color:0x747c83, metalness:.35, roughness:.65
});

for(const side of [-1,1]) {
  for(let i=0;i<30;i++) {
    const x=-70+i*4.8;
    const z=side*74;

    const stand=new THREE.Mesh(
      new THREE.BoxGeometry(4.5,5.5,13),
      standMaterial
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
const trunkMaterial=new THREE.MeshStandardMaterial({color:0x48301e});
const leafMaterial=new THREE.MeshStandardMaterial({color:0x24472b});

for(let i=0;i<100;i++) {
  const t=Math.random()*Math.PI*2;
  const p=oval(t,100+Math.random()*55);

  const trunk=new THREE.Mesh(
    new THREE.CylinderGeometry(.3,.45,3.5,8),
    trunkMaterial
  );
  trunk.position.set(p.x,1.75,p.z);
  scene.add(trunk);

  const leaves=new THREE.Mesh(
    new THREE.ConeGeometry(3.5,9,8),
    leafMaterial
  );
  leaves.position.set(p.x,7,p.z);
  leaves.castShadow=true;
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
// REALISTIC-STYLE DIRT STREET STOCK CAR
// =====================================================

function makeCar(color=0xc52620,number='7') {
  const car=new THREE.Group();

  const paint=new THREE.MeshStandardMaterial({
    color, metalness:.25, roughness:.4
  });

  const darkPaint=new THREE.MeshStandardMaterial({
    color:0x202326, metalness:.2, roughness:.55
  });

  const glass=new THREE.MeshStandardMaterial({
    color:0x162b38, metalness:.2, roughness:.25,
    transparent:true, opacity:.72, side:THREE.DoubleSide
  });

  const chrome=new THREE.MeshStandardMaterial({
    color:0xadb3b7, metalness:.8, roughness:.25
  });

  function bar(a,b,r,material=chrome) {
    const start=new THREE.Vector3(...a);
    const end=new THREE.Vector3(...b);
    const dir=end.clone().sub(start);

    const mesh=new THREE.Mesh(
      new THREE.CylinderGeometry(r,r,dir.length(),10),
      material
    );

    mesh.position.copy(start.add(end).multiplyScalar(.5));
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0,1,0),dir.normalize()
    );
    mesh.castShadow=true;
    car.add(mesh);
    return mesh;
  }

  function bodyMesh(sections,material) {
    const vertices=[];
    const indices=[];
    const segments=32;

    for(const [z,width,center,height] of sections) {
      for(let j=0;j<segments;j++) {
        const a=j/segments*Math.PI*2;
        vertices.push(
          width*Math.cos(a),
          center+height*Math.sin(a),
          z
        );
      }
    }

    for(let i=0;i<sections.length-1;i++) {
      for(let j=0;j<segments;j++) {
        const a=i*segments+j;
        const b=i*segments+(j+1)%segments;
        const c=(i+1)*segments+j;
        const d=(i+1)*segments+(j+1)%segments;
        indices.push(a,b,c,b,d,c);
      }
    }

    const geo=new THREE.BufferGeometry();
    geo.setAttribute(
      'position',new THREE.Float32BufferAttribute(vertices,3)
    );
    geo.setIndex(indices);
    geo.computeVertexNormals();

    const mesh=new THREE.Mesh(geo,material);
    mesh.material.side=THREE.DoubleSide;
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    car.add(mesh);
    return mesh;
  }

  function box(w,h,d,material,x,y,z) {
    const mesh=new THREE.Mesh(
      new THREE.BoxGeometry(w,h,d,3,2,4),
      material
    );
    mesh.position.set(x,y,z);
    mesh.castShadow=true;
    mesh.receiveShadow=true;
    car.add(mesh);
    return mesh;
  }

  // Main rounded lower body
  bodyMesh([
    [-2.25,.68,1.12,.25],
    [-2.05,.92,1.17,.36],
    [-1.7,1.07,1.18,.42],
    [-1.1,1.12,1.18,.43],
    [0,1.12,1.18,.43],
    [1.0,1.10,1.17,.42],
    [1.65,1.03,1.14,.38],
    [2.05,.87,1.12,.3],
    [2.25,.68,1.10,.23]
  ],paint);

  // Separate hood and rear deck
  box(1.9,.12,1.35,paint,0,1.57,-1.35);
  box(1.85,.12,.95,paint,0,1.55,1.65);

  // Fenders and wheel arch trim
  for(const side of [-1,1]) {
    for(const z of [-1.42,1.42]) {
      const archPoints=[];
      for(let i=0;i<=24;i++) {
        const angle=Math.PI+i/24*Math.PI;
        archPoints.push(new THREE.Vector3(
          side*1.12,
          .68+Math.sin(angle)*.68,
          z+Math.cos(angle)*.68
        ));
      }

      const arch=new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3(archPoints),40,.095,8,false
        ),
        paint
      );
      car.add(arch);
    }
  }

  // Cockpit: separate open frame, not a solid cabin box
  const roof=box(1.32,.13,1.25,paint,0,2.55,.08);
  roof.rotation.x=.015;

  // Windshield
  const windshield=new THREE.Mesh(
    new THREE.PlaneGeometry(1.25,.68),
    glass
  );
  windshield.position.set(0,2.02,-.69);
  windshield.rotation.x=-.48;
  car.add(windshield);

  // Rear glass
  const rearGlass=new THREE.Mesh(
    new THREE.PlaneGeometry(1.2,.62),
    glass
  );
  rearGlass.position.set(0,2.02,.76);
  rearGlass.rotation.x=.48;
  car.add(rearGlass);

  // Roll cage
  for(const side of [-1,1]) {
    bar([side*.76,1.55,-.95],[side*.66,2.5,-.45],.055);
    bar([side*.66,2.5,-.45],[side*.66,2.58,.45],.055);
    bar([side*.66,2.58,.45],[side*.78,1.55,.96],.055);

    // Window net
    for(let i=0;i<5;i++) {
      const z=-.7+i*.34;
      bar([side*.78,1.67,z],[side*.68,2.34,z],.018,darkPaint);
    }
  }

  bar([-.66,2.58,-.45],[.66,2.58,-.45],.05);
  bar([-.66,2.58,.45],[.66,2.58,.45],.05);

  // Dashboard and seat
  box(1.35,.13,.28,darkPaint,0,1.7,-.5);
  box(.48,.58,.43,darkPaint,0,1.65,.25);
  box(.55,.1,.45,darkPaint,0,1.33,.45);

  // Steering wheel
  const steering=new THREE.Mesh(
    new THREE.TorusGeometry(.2,.025,8,24),
    chrome
  );
  steering.position.set(0,1.91,-.48);
  steering.rotation.x=.4;
  car.add(steering);

  // Wheels and rims
  const wheels=[];

  for(const x of [-1.18,1.18]) {
    for(const z of [-1.42,1.42]) {
      const wheel=new THREE.Group();
      wheel.position.set(x,.66,z);

      const tire=new THREE.Mesh(
        new THREE.CylinderGeometry(.58,.58,.43,32),
        mat.tire
      );
      tire.rotation.z=Math.PI/2;
      tire.castShadow=true;
      wheel.add(tire);

      const rim=new THREE.Mesh(
        new THREE.CylinderGeometry(.34,.34,.45,24),
        chrome
      );
      rim.rotation.z=Math.PI/2;
      wheel.add(rim);

      const hub=new THREE.Mesh(
        new THREE.CylinderGeometry(.12,.12,.47,16),
        darkPaint
      );
      hub.rotation.z=Math.PI/2;
      wheel.add(hub);

      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4;
        const spoke=new THREE.Mesh(
          new THREE.BoxGeometry(.035,.035,.24),
          darkPaint
        );
        spoke.position.set(
          0,Math.cos(a)*.22,Math.sin(a)*.22
        );
        spoke.rotation.x=-a;
        wheel.add(spoke);
      }

      car.add(wheel);
      wheels.push(wheel);
    }
  }

  // Front grille
  box(1.1,.25,.08,darkPaint,0,1.15,-2.18);

  for(let i=-4;i<=4;i++) {
    box(.025,.18,.025,chrome,i*.12,1.15,-2.23);
  }

  // Bumpers
  bar([-1.25,.77,-2.25],[1.25,.77,-2.25],.09);
  bar([-1.25,.77,2.22],[1.25,.77,2.22],.09);

  // Spoiler
  bar([-.72,1.55,1.75],[-.72,2.02,2.02],.05);
  bar([.72,1.55,1.75],[.72,2.02,2.02],.05);
  box(2.05,.11,.6,darkPaint,0,2.04,2.02);

  // Number panels
  const canvas=document.createElement('canvas');
  canvas.width=256;
  canvas.height=256;
  const ctx=canvas.getContext('2d');

  ctx.fillStyle='#f5f1e8';
  ctx.fillRect(0,0,256,256);
  ctx.fillStyle='#111';
  ctx.font='bold 175px Arial';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.fillText(number,128,132);

  const texture=new THREE.CanvasTexture(canvas);
  const numberMaterial=new THREE.MeshBasicMaterial({
    map:texture,side:THREE.DoubleSide
  });

  for(const side of [-1,1]) {
    const plate=new THREE.Mesh(
      new THREE.PlaneGeometry(.85,.7),
      numberMaterial
    );
    plate.position.set(side*1.13,1.42,.05);
    plate.rotation.y=side*Math.PI/2;
    car.add(plate);
  }

  // Lights
  for(const x of [-.78,.78]) {
    const head=new THREE.Mesh(
      new THREE.CircleGeometry(.13,20),
      new THREE.MeshBasicMaterial({color:0xfff0c9})
    );
    head.position.set(x,1.35,-2.18);
    car.add(head);

    const tail=new THREE.Mesh(
      new THREE.CircleGeometry(.11,20),
      new THREE.MeshBasicMaterial({color:0xff2424})
    );
    tail.position.set(x,1.34,2.08);
    car.add(tail);
  }

  car.userData.wheels=wheels;
  car.userData.paint=paint;
  car.userData.damage=0;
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
    const mesh=new THREE.Mesh(
      new THREE.BoxGeometry(w,h,d),material
    );
    mesh.position.set(x,y,z);
    mesh.castShadow=true;
    truck.add(mesh);
    return mesh;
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

  // Spray bar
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

const keys={};
const clock=new THREE.Clock();

const colors=[
  0xc52620,0xe4b52a,0x2458b3,
  0xe9e9e9,0x287d48,0x853b9a
];

function spawnCars() {
  for(const car of cars) scene.remove(car);
  cars.length=0;

  waterTruck=$('division').value==='Water Truck';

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

function setMode(newMode) {
  mode=newMode;
  $('menu').style.display='none';
  $('hud').style.display='flex';
  $('controls').style.display='flex';
  $('back').style.display='block';

  $('modeLabel').textContent=mode;
  $('trackLabel').textContent=$('venue').value;

  speed=0;
  water=100;
  waterOn=false;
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
  speed=0;
  $('menu').style.display='flex';
  $('hud').style.display='none';
  $('controls').style.display='none';
  $('back').style.display='none';
};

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
// TRACK WATERING AND MOISTURE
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

const dustMaterial=new THREE.MeshBasicMaterial({
  color:0xb77b4d,transparent:true,opacity:.25
});

for(let i=0;i<100;i++) {
  const particle=new THREE.Mesh(
    new THREE.SphereGeometry(.28,7,7),
    dustMaterial.clone()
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

  if(player.userData.wheels) {
    for(const wheel of player.userData.wheels) {
      wheel.rotation.x+=speed*dt*.2;
    }
  }

  // AI cars
  for(let i=0;i<cars.length;i++) {
    const ai=cars[i];
    ai.userData.angle+=dt*(.23+i*.018);

    const t=ai.userData.angle;
    const p=oval(t,(i-2)*1.6);

    ai.position.set(p.x,.1,p.z);
    ai.rotation.y=-t;
  }

  updateWater(dt);
  updateDust(dt);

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

console.log('Southern Dirt Racing graphics engine loaded.');
