
import * as THREE from 'three';

// SOUTHERN DIRT RACING
// Complete playable mobile prototype

const game = document.getElementById('game');
const menu = document.getElementById('menu');
const controls = document.getElementById('controls');
const hud = document.getElementById('hud');
const extra = document.getElementById('extra');
const toast = document.getElementById('toast');
const modeLabel = document.getElementById('modeLabel');
const trackLabel = document.getElementById('trackLabel');
const speedLabel = document.getElementById('speed');
const rpmLabel = document.getElementById('rpm');
const venueSelect = document.getElementById('venue');
const divisionSelect = document.getElementById('division');

if (!game) throw new Error('Missing game element');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb3c1);
scene.fog = new THREE.Fog(0x9bb3c1, 75, 180);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  300
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

game.innerHTML = '';
game.appendChild(renderer.domElement);

// LIGHTING
scene.add(new THREE.HemisphereLight(0xffffff, 0x58412e, 2.1));

const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(-35, 55, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

// GROUND
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(240, 240),
  new THREE.MeshStandardMaterial({
    color: 0x42613a,
    roughness: 1
  })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.18;
ground.receiveShadow = true;
scene.add(ground);

// COLUMBUS BULLRING-INSPIRED CLAY OVAL
const trackMat = new THREE.MeshStandardMaterial({
  color: 0x966744,
  roughness: 1
});

const oval = new THREE.Shape();
oval.absellipse(0, 0, 27, 19, 0, Math.PI * 2, false, 0);

const infieldCutout = new THREE.Path();
infieldCutout.absellipse(0, 0, 15, 8, 0, Math.PI * 2, true, 0);
oval.holes.push(infieldCutout);

const clay = new THREE.Mesh(
  new THREE.ShapeGeometry(oval, 128),
  trackMat
);

clay.rotation.x = -Math.PI / 2;
clay.position.y = 0.02;
clay.receiveShadow = true;
scene.add(clay);

const infield = new THREE.Mesh(
  new THREE.CircleGeometry(1, 96),
  new THREE.MeshStandardMaterial({ color: 0x47733d })
);

infield.scale.set(15, 1, 8);
infield.rotation.x = -Math.PI / 2;
infield.position.y = 0.01;
scene.add(infield);

// RACING GROOVES
const grooveMat = new THREE.MeshStandardMaterial({
  color: 0x71492f,
  roughness: 1
});

for (const [rx, rz] of [
  [19, 11.5],
  [22, 14],
  [24.5, 16.3]
]) {
  const groove = new THREE.Mesh(
    new THREE.TorusGeometry(1, 0.09, 6, 128),
    grooveMat
  );

  groove.scale.set(rx, rz, 1);
  groove.rotation.x = Math.PI / 2;
  groove.position.y = 0.08;
  scene.add(groove);
}

// TRACK WALLS
const wallMat = new THREE.MeshStandardMaterial({
  color: 0xb8b9b5,
  roughness: 0.85
});

function ovalWall(rx, rz, y, tube) {
  const wall = new THREE.Mesh(
    new THREE.TorusGeometry(1, tube, 8, 128),
    wallMat
  );

  wall.scale.set(rx, rz, 1);
  wall.rotation.x = Math.PI / 2;
  wall.position.y = y;
  wall.castShadow = true;
  scene.add(wall);
}

ovalWall(27, 19, 0.45, 0.32);
ovalWall(15, 8, 0.28, 0.2);

// OUTSIDE FENCING
const fenceMat = new THREE.MeshStandardMaterial({
  color: 0x555b5d,
  metalness: 0.55,
  roughness: 0.6
});

for (let i = 0; i < 48; i++) {
  const a = i / 48 * Math.PI * 2;

  const post = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 3.5, 0.12),
    fenceMat
  );

  post.position.set(
    Math.cos(a) * 30,
    2.1,
    Math.sin(a) * 21.5
  );

  post.castShadow = true;
  scene.add(post);
}

// GRANDSTANDS
const standMat = new THREE.MeshStandardMaterial({
  color: 0x777b80,
  roughness: 0.9
});

const seatMat = new THREE.MeshStandardMaterial({
  color: 0x183b70,
  roughness: 0.8
});

const stand = new THREE.Mesh(
  new THREE.BoxGeometry(18, 3, 4),
  standMat
);

stand.position.set(-4, 1.8, 25);
scene.add(stand);

for (let r = 0; r < 5; r++) {
  const row = new THREE.Mesh(
    new THREE.BoxGeometry(17, 0.18, 0.42),
    seatMat
  );

  row.position.set(
    -4,
    2.2 + r * 0.43,
    22.9 + r * 0.42
  );

  scene.add(row);
}

// PIT BUILDING
const buildingMat = new THREE.MeshStandardMaterial({
  color: 0x77716a,
  roughness: 0.95
});

const pitBuilding = new THREE.Mesh(
  new THREE.BoxGeometry(17, 4, 6),
  buildingMat
);

pitBuilding.position.set(-37, 2, 3);
scene.add(pitBuilding);

const pitRoof = new THREE.Mesh(
  new THREE.BoxGeometry(18, 0.5, 7),
  new THREE.MeshStandardMaterial({ color: 0x252525 })
);

pitRoof.position.set(-37, 4.25, 3);
scene.add(pitRoof);

// STADIUM LIGHTS
const poleMat = new THREE.MeshStandardMaterial({
  color: 0x303438,
  metalness: 0.65
});

for (const [x, z] of [
  [-34, -23],
  [34, -23],
  [-34, 23],
  [34, 23]
]) {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.23, 17, 8),
    poleMat
  );

  pole.position.set(x, 8.5, z);
  scene.add(pole);

  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.45, 0.9),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.7
    })
  );

  lamp.position.set(x, 17.1, z);
  scene.add(lamp);
}

// STREET STOCK CAR BUILDER
function makeCar(color, number) {
  const car = new THREE.Group();

  const paint = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.22,
    roughness: 0.48
  });

  const dark = new THREE.MeshStandardMaterial({
    color: 0x17191b,
    roughness: 0.9
  });

  const glass = new THREE.MeshStandardMaterial({
    color: 0x263d49,
    metalness: 0.35,
    roughness: 0.25
  });

  const metal = new THREE.MeshStandardMaterial({
    color: 0x9b9b9b,
    metalness: 0.8,
    roughness: 0.25
  });

  function box(w, h, d, mat, x, y, z) {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      mat
    );

    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    car.add(m);
    return m;
  }

  box(2.35, 0.38, 4.1, dark, 0, 0.62, 0);
  box(2.3, 0.48, 3.75, paint, 0, 0.92, 0);
  box(2.2, 0.18, 1.35, paint, 0, 1.18, -1.25);
  box(2.15, 0.18, 0.8, paint, 0, 1.16, 1.55);

  box(1.72, 0.13, 1.8, paint, 0, 1.82, 0.05);
  box(1.7, 0.52, 0.12, paint, 0, 1.55, -0.82);
  box(1.7, 0.52, 0.12, paint, 0, 1.55, 0.9);
  box(1.45, 0.38, 0.035, glass, 0, 1.55, -0.75);

  for (const x of [-0.86, 0.86]) {
    for (const z of [-0.68, 0.68]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.04, 0.9, 8),
        metal
      );

      bar.position.set(x, 1.58, z);
      car.add(bar);
    }
  }

  for (const x of [-1.2, 1.2]) {
    for (const z of [-1.35, 1.35]) {
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.48, 0.38, 20),
        dark
      );

      tire.rotation.z = Math.PI / 2;
      tire.position.set(x, 0.48, z);
      tire.castShadow = true;
      car.add(tire);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 0.4, 16),
        metal
      );

      hub.rotation.z = Math.PI / 2;
      hub.position.copy(tire.position);
      car.add(hub);
    }
  }

  box(2.45, 0.15, 0.2, metal, 0, 0.55, -2.12);
  box(2.45, 0.15, 0.2, metal, 0, 0.55, 2.12);
  box(2.5, 0.12, 0.55, dark, 0, 1.35, 2.02);

  box(
    0.7,
    0.035,
    0.8,
    new THREE.MeshStandardMaterial({ color: 0xffffff }),
    0,
    1.91,
    0.05
  );

  car.userData.damage = 0;
  car.userData.number = number;

  scene.add(car);
  return car;
}

// RACE CARS
const player = makeCar(0xd62828, 7);
player.position.set(0, 0, -13);

const opponent = makeCar(0xf0b52c, 18);
opponent.position.set(-4.2, 0, -15.5);
opponent.rotation.y = -0.08;

// VISUAL DAMAGE
function applyDamage(car) {
  if (car.userData.damage >= 5) return;

  car.userData.damage++;

  const mark = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.28, 0.65),
    new THREE.MeshStandardMaterial({
      color: 0x292929,
      roughness: 1
    })
  );

  mark.position.set(
    car.userData.damage % 2 ? 1.17 : -1.17,
    1.02,
    0.35 - car.userData.damage * 0.22
  );

  car.add(mark);
}

// GAME VARIABLES
const keys = {
  gas: false,
  brake: false,
  left: false,
  right: false
};

let speed = 0;
let steering = 0;
let collisionCooldown = 0;
let raceStarted = false;
let cameraMode = 0;
let waterOn = false;

// MESSAGE DISPLAY
function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.style.display = 'block';

  window.clearTimeout(showToast.timer);

  showToast.timer = window.setTimeout(() => {
    toast.style.display = 'none';
  }, 1800);
}

// START RACE
function startRace(mode) {
  raceStarted = true;

  if (menu) menu.style.display = 'none';
  if (controls) controls.style.display = 'block';
  if (hud) hud.style.display = 'flex';
  if (extra) extra.style.display = 'flex';

  const venue = venueSelect
    ? venueSelect.value
    : 'Columbus Speedway - The Bullring';

  const division = divisionSelect
    ? divisionSelect.value
    : 'Dirt Street Stock';

  if (modeLabel) {
    modeLabel.textContent = mode + ' • ' + division.toUpperCase();
  }

  if (trackLabel) {
    trackLabel.textContent = venue.toUpperCase();
  }

  showToast('GREEN FLAG! HOLD GAS TO ACCELERATE');
}

// MENU BUTTONS
['career', 'quick', 'resume'].forEach(id => {
  const button = document.getElementById(id);

  if (button) {
    button.addEventListener('click', () => {
      startRace(id === 'career' ? 'CAREER' : 'QUICK RACE');
    });
  }
});

const prepButton = document.getElementById('prep');

if (prepButton) {
  prepButton.addEventListener('click', () => {
    showToast('TRACK PREPARATION: CLAY SURFACE READY');
  });
}

const backButton = document.getElementById('back');

if (backButton) {
  backButton.addEventListener('click', () => {
    raceStarted = false;
    speed = 0;

    if (menu) menu.style.display = 'flex';
    if (controls) controls.style.display = 'none';
    if (hud) hud.style.display = 'none';
    if (extra) extra.style.display = 'none';
  });
}

// CAMERA BUTTON
const cameraButton = document.getElementById('camera');

if (cameraButton) {
  cameraButton.addEventListener('click', () => {
    cameraMode = (cameraMode + 1) % 2;

    cameraButton.textContent = cameraMode
      ? 'CAMERA: HIGH'
      : 'CAMERA: CHASE';
  });
}

// WATER BUTTON
const waterButton = document.getElementById('water');

if (waterButton) {
  waterButton.addEventListener('click', () => {
    waterOn = !waterOn;

    waterButton.textContent = waterOn
      ? 'WATER: ON'
      : 'WATER: OFF';

    trackMat.color.set(waterOn ? 0x765b49 : 0x966744);

    showToast(waterOn ? 'CLAY WATERED' : 'WATERING OFF');
  });
}

// TOUCH CONTROLS
document.querySelectorAll('[data-control]').forEach(button => {
  const key = button.dataset.control;

  if (!(key in keys)) return;

  const release = event => {
    if (event) event.preventDefault();
    keys[key] = false;
    button.classList.remove('active');
  };

  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    keys[key] = true;
    button.classList.add('active');

    if (button.setPointerCapture) {
      button.setPointerCapture(event.pointerId);
    }
  });

  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
});

// KEYBOARD CONTROLS
window.addEventListener('keydown', event => {
  if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') keys.gas = true;
  if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') keys.brake = true;
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') keys.left = true;
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') keys.right = true;
});

window.addEventListener('keyup', event => {
  if (event.key === 'ArrowUp' || event.key.toLowerCase() === 'w') keys.gas = false;
  if (event.key === 'ArrowDown' || event.key.toLowerCase() === 's') keys.brake = false;
  if (event.key === 'ArrowLeft' || event.key.toLowerCase() === 'a') keys.left = false;
  if (event.key === 'ArrowRight' || event.key.toLowerCase() === 'd') keys.right = false;
});

// DRIVING PHYSICS
function drive(dt) {
  if (!raceStarted) return;

  if (keys.gas) speed += 15 * dt;
  else speed -= 2.8 * dt;

  if (keys.brake) speed -= 22 * dt;

  speed = THREE.MathUtils.clamp(speed, 0, 42);

  steering = (keys.left ? 1 : 0) - (keys.right ? 1 : 0);

  player.rotation.y += steering * dt * (0.65 + speed * 0.025);
  player.translateZ(-speed * dt * 0.23);

  player.position.x = THREE.MathUtils.clamp(player.position.x, -25, 25);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -17, 17);

  collisionCooldown = Math.max(0, collisionCooldown - dt);

  if (
    player.position.distanceTo(opponent.position) < 2.8 &&
    collisionCooldown === 0
  ) {
    applyDamage(player);
    applyDamage(opponent);
    speed *= 0.55;
    collisionCooldown = 1.2;
    showToast('CONTACT! VEHICLE DAMAGE');
  }

  opponent.rotation.y += dt * 0.08;

  opponent.position.x =
    -4.2 + Math.sin(performance.now() * 0.00025) * 1.8;

  opponent.position.z =
    -15.5 + Math.cos(performance.now() * 0.00025) * 1.2;
}

// CAMERA
camera.position.set(0, 10, 25);
camera.lookAt(0, 0, 0);

// GAME LOOP
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  drive(dt);

  if (raceStarted) {
    const target = cameraMode === 0
      ? new THREE.Vector3(
          player.position.x,
          player.position.y + 7,
          player.position.z + 12
        )
      : new THREE.Vector3(
          player.position.x,
          player.position.y + 16,
          player.position.z + 17
        );

    camera.position.lerp(target, 0.06);

    camera.lookAt(
      player.position.x,
      player.position.y + 0.5,
      player.position.z - 2
    );
  }

  if (speedLabel) {
    speedLabel.textContent = String(Math.round(speed * 2.2));
  }

  if (rpmLabel) {
    rpmLabel.textContent = String(Math.round(900 + speed * 115));
  }

  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
