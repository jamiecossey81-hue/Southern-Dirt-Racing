import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/*
  SOUTHERN DIRT RACING
  Mobile-first Three.js racing game starter.
  Requires index.html to load this file as a module and the GLB files
  to be placed in /assets using the exact filenames listed below.
*/

const $ = (id) => document.getElementById(id);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb6cc);
scene.fog = new THREE.Fog(0x9bb6cc, 95, 260);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 700);
camera.position.set(0, 8, 18);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.style.margin = '0';
document.body.style.overflow = 'hidden';
document.body.style.background = '#111';
document.body.appendChild(renderer.domElement);
renderer.domElement.style.position = 'fixed';
renderer.domElement.style.inset = '0';
renderer.domElement.style.touchAction = 'none';

scene.add(new THREE.HemisphereLight(0xdceeff, 0x5b4633, 2.0));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
sun.position.set(-55, 85, 35);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -100;
sun.shadow.camera.right = 100;
sun.shadow.camera.top = 100;
sun.shadow.camera.bottom = -100;
scene.add(sun);

const mats = {
  dirt: new THREE.MeshStandardMaterial({ color: 0x98643d, roughness: 1 }),
  darkDirt: new THREE.MeshStandardMaterial({ color: 0x67452e, roughness: 1 }),
  grass: new THREE.MeshStandardMaterial({ color: 0x3f6238, roughness: 1 }),
  wall: new THREE.MeshStandardMaterial({ color: 0xd8d5c9, roughness: 0.9 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x17191d, roughness: 0.75 }),
  metal: new THREE.MeshStandardMaterial({ color: 0x68727a, metalness: 0.65, roughness: 0.42 }),
  red: new THREE.MeshStandardMaterial({ color: 0xc62b24, roughness: 0.55 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf0eee8, roughness: 0.6 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xf0c329, roughness: 0.6 }),
  blue: new THREE.MeshStandardMaterial({ color: 0x1756a3, roughness: 0.6 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x182b38, metalness: 0.2, roughness: 0.2 }),
  light: new THREE.MeshStandardMaterial({ color: 0xffe8a0, emissive: 0xffc45b, emissiveIntensity: 1.2 })
};

const track = { rx: 42, rz: 25, width: 11, y: 0.15 };
const ovalPoint = (t, lane = 0) => {
  const x = (track.rx - lane) * Math.cos(t);
  const z = (track.rz - lane * 0.62) * Math.sin(t);
  return new THREE.Vector3(x, track.y, z);
};

function addBox(parent, w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeOvalBand(innerRx, innerRz, outerRx, outerRz, material, y = 0.1) {
  const shape = new THREE.Shape();
  const n = 160;
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = outerRx * Math.cos(t), z = outerRz * Math.sin(t);
    if (i === 0) shape.moveTo(x, z); else shape.lineTo(x, z);
  }
  const hole = new THREE.Path();
  for (let i = 0; i <= n; i++) {
    const t = (1 - i / n) * Math.PI * 2;
    const x = innerRx * Math.cos(t), z = innerRz * Math.sin(t);
    if (i === 0) hole.moveTo(x, z); else hole.lineTo(x, z);
  }
  shape.holes.push(hole);
  const geo = new THREE.ShapeGeometry(shape, 2);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.y = y;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// Infield and surrounding grounds
const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 300), mats.grass);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.24;
ground.receiveShadow = true;
scene.add(ground);

const infield = new THREE.Mesh(new THREE.CircleGeometry(1, 96), mats.grass);
infield.scale.set(30.5, 1, 14.2);
infield.rotation.x = -Math.PI / 2;
infield.position.set(0, -0.03, 0);
scene.add(infield);

makeOvalBand(30.8, 14.8, 53.8, 32.0, mats.dirt, 0.02);
makeOvalBand(31.2, 15.1, 42.2, 25.2, mats.darkDirt, 0.08);
makeOvalBand(30.9, 14.9, 41.9, 24.9, mats.dirt, 0.11);

// Racing groove and lane markers
const grooveMat = new THREE.MeshStandardMaterial({ color: 0xb47c4e, roughness: 1 });
makeOvalBand(34.8, 17.1, 39.3, 22.7, grooveMat, 0.14);
const whiteLine = new THREE.MeshStandardMaterial({ color: 0xf4eee0 });
for (const lane of [1.1, 9.7]) {
  const points = [];
  for (let i = 0; i <= 220; i++) points.push(ovalPoint((i / 220) * Math.PI * 2, lane).setY(0.19));
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({ color: 0xe8dfc9 }));
  scene.add(line);
}

// Track walls, catch fence and light poles
for (const side of [-1, 1]) {
  const lane = side < 0 ? -1.3 : 11.1;
  for (let i = 0; i < 100; i++) {
    const t = (i / 100) * Math.PI * 2;
    const p = ovalPoint(t, lane);
    const next = ovalPoint(t + 0.02, lane);
    const angle = Math.atan2(next.z - p.z, next.x - p.x);
    const wall = addBox(scene, 2.8, 0.9, 0.65, mats.wall, p.x, 0.55, p.z);
    wall.rotation.y = -angle;
  }
}
for (let i = 0; i < 18; i++) {
  const t = (i / 18) * Math.PI * 2;
  const p = ovalPoint(t, -5.8);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 15, 8), mats.dark);
  pole.position.set(p.x, 7.4, p.z);
  pole.castShadow = true;
  scene.add(pole);
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.7), mats.light);
  lamp.position.set(p.x, 14.7, p.z);
  scene.add(lamp);
}

// Grandstands on the front straight
const stand = new THREE.Group();
scene.add(stand);
for (let tier = 0; tier < 7; tier++) {
  const row = addBox(stand, 38, 0.55, 1.2, tier % 2 ? mats.metal : mats.dark, 0, 1.1 + tier * 0.72, -42 - tier * 0.72);
  row.rotation.x = -0.08;
}
const roof = addBox(stand, 43, 0.8, 8, mats.dark, 0, 7.5, -48);
roof.rotation.x = 0.05;
for (let x of [-20, 20]) addBox(stand, 0.55, 7, 0.55, mats.metal, x, 4, -48);
for (let i = 0; i < 42; i++) {
  const x = -19 + (i % 21) * 1.9;
  const y = 1.7 + Math.floor(i / 21) * 1.4;
  const person = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.7, 0.28), new THREE.MeshStandardMaterial({ color: [0x283c70, 0xb33c30, 0xe2d4a5, 0x333333][i % 4] }));
  person.position.set(x, y, -42 - Math.floor(i / 21) * 1.5);
  stand.add(person);
}

// Simple race control building and pit area
const tower = new THREE.Group();
scene.add(tower);
addBox(tower, 8, 11, 7, mats.white, 51, 5.5, -27);
addBox(tower, 8.4, 2.4, 7.4, mats.dark, 51, 11.9, -27);
addBox(tower, 8.5, 0.25, 7.5, mats.red, 51, 13.2, -27);
for (let y = 3; y < 10; y += 2) addBox(tower, 8.1, 0.12, 7.1, mats.dark, 51, y, -23.4);

for (let i = 0; i < 7; i++) {
  const x = -27 + i * 9;
  const stall = addBox(scene, 7.8, 0.2, 8, mats.dark, x, 0.05, 39);
  addBox(scene, 0.18, 3.8, 8, mats.metal, x - 3.8, 1.9, 39);
  addBox(scene, 0.18, 3.8, 8, mats.metal, x + 3.8, 1.9, 39);
  addBox(scene, 8, 0.22, 8, mats.white, x, 3.8, 39);
}

// Checkered start/finish stripe
for (let i = 0; i < 12; i++) {
  const tile = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.035, 1.3), i % 2 ? mats.white : mats.dark);
  tile.position.set(-5.5 + i * 1.0, 0.205, -24.8);
  scene.add(tile);
}

function makeFallbackCar(color = 0xc52c24) {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, metalness: 0.22, roughness: 0.45 });
  addBox(car, 2.2, 0.62, 4.1, bodyMat, 0, 0.85, 0);
  addBox(car, 1.65, 0.7, 1.85, mats.glass, 0, 1.45, -0.15);
  addBox(car, 2.0, 0.16, 0.7, mats.white, 0, 1.12, -2.0);
  addBox(car, 2.3, 0.14, 0.35, mats.dark, 0, 1.18, 2.1);
  for (const x of [-1.08, 1.08]) {
    for (const z of [-1.35, 1.35]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.34, 16), mats.dark);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.55, z);
      wheel.castShadow = true;
      car.add(wheel);
    }
  }
  const number = addBox(car, 0.08, 0.5, 0.55, mats.white, 0, 1.47, 0.35);
  number.rotation.y = Math.PI / 2;
  car.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return car;
}

const divisionModels = {
  'Street Stock': 'assets/update5.glb',
  'Factory Stock': 'assets/update5.glb',
  'Modified': 'assets/update 2.glb',
  'Super Late Model': 'assets/update3.glb',
  'Asphalt Late Model': 'assets/update4.glb'
};
const loader = new GLTFLoader();
const modelCache = new Map();
async function loadDivisionCar(division, color = 0xc52c24) {
  const path = divisionModels[division];
  if (!path) return makeFallbackCar(color);
  try {
    if (!modelCache.has(path)) {
      const promise = new Promise((resolve, reject) => loader.load(path, gltf => resolve(gltf.scene), undefined, reject));
      modelCache.set(path, promise);
    }
    const template = await modelCache.get(path);
    const model = template.clone(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    const max = Math.max(size.x, size.y, size.z) || 1;
    model.scale.setScalar(4.4 / max);
    const scaledBox = new THREE.Box3().setFromObject(model);
    model.position.y -= scaledBox.min.y;
    model.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return model;
  } catch (err) {
    console.warn(`Could not load ${path}; using fallback car.`, err);
    return makeFallbackCar(color);
  }
}

const cars = [];
let playerCar = null;
let playerAngle = Math.PI;
let playerSpeed = 0;
let steering = 0;
let throttle = 0;
let brake = 0;
let raceStarted = false;
let freeCamera = false;
let cameraYaw = 0;
let cameraPitch = 0.24;
let cameraDistance = 12;
let lastTime = performance.now();
let dustTimer = 0;

const ui = document.createElement('div');
ui.innerHTML = `
<style>
#sdr-hud{position:fixed;inset:0;pointer-events:none;color:#fff;font-family:Arial,sans-serif;text-shadow:0 2px 4px #000}
#sdr-top{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
#sdr-panel{background:#10151dcc;border:1px solid #ffffff55;border-radius:10px;padding:8px 11px;font-weight:700}
#sdr-speed{font-size:26px;line-height:1.05}#sdr-small{font-size:11px;opacity:.9}
#sdr-menu{pointer-events:auto;background:#10151ddd;border:1px solid #ffffff55;border-radius:10px;color:white;padding:8px;max-width:175px}
#sdr-menu select,#sdr-menu button{font-size:12px;margin:3px 0;padding:7px;border-radius:6px;border:0;width:100%}
#sdr-controls{position:absolute;bottom:18px;left:12px;right:12px;display:flex;justify-content:space-between;align-items:end;pointer-events:auto}
.sdr-pad{display:flex;gap:8px}.sdr-btn{width:62px;height:62px;border-radius:50%;border:2px solid #ffffffaa;background:#18212dcc;color:#fff;font-size:20px;font-weight:bold;touch-action:none}
.sdr-btn.long{height:78px;border-radius:13px;width:70px;font-size:13px}.sdr-btn:active{background:#b52c24}
#sdr-help{position:absolute;bottom:105px;left:50%;transform:translateX(-50%);font-size:11px;background:#111a;padding:5px 8px;border-radius:6px;white-space:nowrap}
</style>
<div id="sdr-hud">
 <div id="sdr-top">
  <div id="sdr-panel"><div id="sdr-speed">0 MPH</div><div id="sdr-small">SOUTHERN DIRT RACING</div></div>
  <div id="sdr-menu"><select id="sdr-division"><option>Street Stock</option><option>Modified</option><option>Factory Stock</option><option>Super Late Model</option><option>Asphalt Late Model</option></select><button id="sdr-start">START RACE</button><button id="sdr-camera">FREE CAMERA: OFF</button></div>
 </div>
 <div id="sdr-help">WASD / arrows to drive • drag screen to look around</div>
 <div id="sdr-controls">
  <div class="sdr-pad"><button class="sdr-btn" id="sdr-left">◀</button><button class="sdr-btn" id="sdr-right">▶</button></div>
  <div class="sdr-pad"><button class="sdr-btn long" id="sdr-brake">BRAKE</button><button class="sdr-btn long" id="sdr-gas">GAS</button></div>
 </div>
</div>`;
document.body.appendChild(ui);
const hud = (id) => document.getElementById(id);

function bindHold(id, setter) {
  const el = hud(id);
  const on = e => { e.preventDefault(); setter(true); };
  const off = e => { e.preventDefault(); setter(false); };
  el.addEventListener('pointerdown', on);
  ['pointerup','pointercancel','pointerleave'].forEach(type => el.addEventListener(type, off));
}
bindHold('sdr-left', v => steering = v ? -1 : (steering < 0 ? 0 : steering));
bindHold('sdr-right', v => steering = v ? 1 : (steering > 0 ? 0 : steering));
bindHold('sdr-gas', v => throttle = v ? 1 : 0);
bindHold('sdr-brake', v => brake = v ? 1 : 0);

const keys = {};
window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

let dragging = false, previousPointer = { x: 0, y: 0 };
renderer.domElement.addEventListener('pointerdown', e => { dragging = true; previousPointer.x = e.clientX; previousPointer.y = e.clientY; });
window.addEventListener('pointerup', () => dragging = false);
window.addEventListener('pointermove', e => {
  if (!dragging) return;
  const dx = e.clientX - previousPointer.x, dy = e.clientY - previousPointer.y;
  previousPointer.x = e.clientX; previousPointer.y = e.clientY;
  if (freeCamera) { cameraYaw -= dx * 0.006; cameraPitch = THREE.MathUtils.clamp(cameraPitch + dy * 0.004, -0.1, 1.05); }
});

async function spawnCars() {
  for (const c of cars) scene.remove(c.mesh);
  cars.length = 0;
  const division = hud('sdr-division').value;
  const colors = [0xc52c24, 0xe3c12d, 0x1e63b2, 0xe7e7e7, 0x23915a, 0xd46b20];
  for (let i = 0; i < 6; i++) {
    const mesh = i === 0 ? await loadDivisionCar(division, colors[i]) : makeFallbackCar(colors[i]);
    scene.add(mesh);
    cars.push({ mesh, angle: Math.PI + i * 0.12, speed: 0, ai: i !== 0, color: colors[i] });
  }
  playerCar = cars[0].mesh;
  cars.forEach((c, i) => {
    const p = ovalPoint(c.angle, 4.5 + (i % 2) * 2);
    c.mesh.position.set(p.x, 0.2, p.z);
    c.mesh.rotation.y = -c.angle;
  });
  hud('sdr-start').textContent = 'START RACE';
  raceStarted = false;
}
hud('sdr-division').addEventListener('change', spawnCars);
hud('sdr-start').addEventListener('click', () => {
  raceStarted = !raceStarted;
  hud('sdr-start').textContent = raceStarted ? 'PAUSE RACE' : 'START RACE';
});
hud('sdr-camera').addEventListener('click', () => {
  freeCamera = !freeCamera;
  hud('sdr-camera').textContent = `FREE CAMERA: ${freeCamera ? 'ON' : 'OFF'}`;
});

function makeDust(position) {
  const geo = new THREE.SphereGeometry(0.18 + Math.random() * 0.2, 6, 5);
  const mat = new THREE.MeshBasicMaterial({ color: 0xb98a62, transparent: true, opacity: 0.45 });
  const puff = new THREE.Mesh(geo, mat);
  puff.position.copy(position);
  scene.add(puff);
  const start = performance.now();
  const animatePuff = () => {
    const age = (performance.now() - start) / 700;
    if (age >= 1) { scene.remove(puff); geo.dispose(); mat.dispose(); return; }
    puff.position.y += 0.012;
    puff.scale.multiplyScalar(1.012);
    mat.opacity = 0.45 * (1 - age);
    requestAnimationFrame(animatePuff);
  };
  requestAnimationFrame(animatePuff);
}

function update(dt) {
  const keyThrottle = keys.w || keys.arrowup ? 1 : 0;
  const keyBrake = keys.s || keys.arrowdown ? 1 : 0;
  const keySteer = (keys.a || keys.arrowleft ? -1 : 0) + (keys.d || keys.arrowright ? 1 : 0);
  const gas = Math.max(throttle, keyThrottle);
  const stopping = Math.max(brake, keyBrake);
  const turn = keySteer || steering;

  if (raceStarted) {
    playerSpeed += gas * 31 * dt;
    playerSpeed -= stopping * 52 * dt;
    playerSpeed -= playerSpeed * 0.24 * dt;
    playerSpeed = THREE.MathUtils.clamp(playerSpeed, 0, 52);
    playerAngle += turn * (0.65 + playerSpeed / 35) * dt * (playerSpeed > 1 ? 1 : 0.25);
    cars[0].angle = playerAngle;
    cars[0].speed = playerSpeed;
    for (let i = 1; i < cars.length; i++) {
      const c = cars[i];
      c.speed += (26 + Math.sin(performance.now() * 0.0007 + i) * 4 - c.speed) * dt * 0.35;
      c.angle += (c.speed / 42) * dt * (i % 2 ? 1 : 1.01);
    }
  } else {
    playerSpeed *= Math.max(0, 1 - dt * 2);
    cars[0].speed = playerSpeed;
  }

  for (let i = 0; i < cars.length; i++) {
    const c = cars[i];
    const lane = i === 0 ? 4.5 : 4.3 + (i % 3) * 2.1;
    const p = ovalPoint(c.angle, lane);
    c.mesh.position.set(p.x, 0.2, p.z);
    c.mesh.rotation.y = -c.angle;
  }
  if (playerCar) {
    const p = playerCar.position;
    if (freeCamera) {
      const offset = new THREE.Vector3(Math.sin(cameraYaw) * cameraDistance, 5 + cameraPitch * 8, Math.cos(cameraYaw) * cameraDistance);
      camera.position.copy(p).add(offset);
      camera.lookAt(p.x, p.y + 0.8, p.z);
    } else {
      const behind = new THREE.Vector3(Math.sin(playerAngle) * 11, 5.5, Math.cos(playerAngle) * 11);
      camera.position.lerp(new THREE.Vector3(p.x + behind.x, p.y + behind.y, p.z + behind.z), 1 - Math.exp(-dt * 4));
      camera.lookAt(p.x, p.y + 0.8, p.z);
    }
    hud('sdr-speed').textContent = `${Math.round(playerSpeed * 2.2)} MPH`;
    dustTimer += dt;
    if (playerSpeed > 12 && dustTimer > 0.12) {
      makeDust(new THREE.Vector3(p.x - Math.sin(playerAngle) * 2, 0.35, p.z - Math.cos(playerAngle) * 2));
      dustTimer = 0;
    }
  }
}

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.04);
  lastTime = now;
  update(dt);
  renderer.render(scene, camera);
}
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
});

spawnCars().then(() => requestAnimationFrame(animate));
