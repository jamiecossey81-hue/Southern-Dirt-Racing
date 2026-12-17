
import * as THREE from 'three';

const game = document.getElementById('game');

if (!game) {
  throw new Error('Game screen not found');
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a9c0);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);

const renderer = new THREE.WebGLRenderer({ antialias: true });

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

game.innerHTML = '';
game.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffffff, 0x59402b, 2));

const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(-30, 60, 20);
sun.castShadow = true;
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(100, 80),
  new THREE.MeshStandardMaterial({ color: 0x765039 })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.2;
scene.add(ground);

const trackMaterial = new THREE.MeshStandardMaterial({
  color: 0x996744,
  roughness: 1
});


const trackMaterial = new THREE.MeshStandardMaterial({
  color: 0x996744,
  roughness: 1
});

const trackShape = new THREE.Shape();
trackShape.absellipse(0, 0, 26, 18, 0, Math.PI * 2, false, 0);

const trackHole = new THREE.Path();
trackHole.absellipse(0, 0, 17, 9, 0, Math.PI * 2, true, 0);
trackShape.holes.push(trackHole);

const trackGeometry = new THREE.ShapeGeometry(trackShape, 96);

const track = new THREE.Mesh(trackGeometry, trackMaterial);
track.rotation.x = -Math.PI / 2;
track.position.y = 0.05;
track.receiveShadow = true;
scene.add(track);

const grooveMaterial = new THREE.MeshStandardMaterial({
  color: 0x70472f,
  roughness: 1
});

for (const radius of [19, 21, 23, 24.5]) {
  const groove = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.09, 6, 120),
    grooveMaterial
  );

  groove.rotation.x = Math.PI / 2;
  groove.scale.set(1, 0.69, 1);
  groove.position.y = 0.09;
  scene.add(groove);
}

const wallMaterial = new THREE.MeshStandardMaterial({
  color: 0xb8b8b8,
  roughness: 0.85
});

const outerWall = new THREE.Mesh(
  new THREE.TorusGeometry(26, 0.35, 8, 120),
  wallMaterial
);

outerWall.rotation.x = Math.PI / 2;
outerWall.position.y = 0.45;
outerWall.scale.set(1, 0.69, 1);
outerWall.castShadow = true;
scene.add(outerWall);

const signBoard = new THREE.Mesh(
  new THREE.BoxGeometry(12, 3, 0.5),
  new THREE.MeshStandardMaterial({
    color: 0x171717,
    roughness: 0.7
  })
);

signBoard.position.set(0, 5, 31);
scene.add(signBoard);

const buildingMaterial = new THREE.MeshStandardMaterial({
  color: 0x77716a,
  roughness: 0.9
});

const roofMaterial = new THREE.MeshStandardMaterial({
  color: 0x252525,
  roughness: 0.8
});

const pitBuilding = new THREE.Mesh(
  new THREE.BoxGeometry(16, 4, 5),
  buildingMaterial
);

pitBuilding.position.set(-35, 2, 5);
scene.add(pitBuilding);

const pitRoof = new THREE.Mesh(
  new THREE.BoxGeometry(17, 0.5, 6),
  roofMaterial
);

pitRoof.position.set(-35, 4.25, 5);
scene.add(pitRoof);

for (let i = 0; i < 4; i++) {
  const garage = new THREE.Mesh(
    new THREE.BoxGeometry(3, 2.5, 0.15),
    roofMaterial
  );

  garage.position.set(-29 + i * -4, 1.8, 2.42);
  scene.add(garage);
}

const signText = new THREE.Mesh(
  new THREE.BoxGeometry(10, 1.1, 0.08),
  new THREE.MeshStandardMaterial({
    color: 0xffcc33,
    emissive: 0x553300
  })
);

signText.position.set(0, 5, 30.7);
scene.add(signText);

const signPosts = [-5, 5];

for (const x of signPosts) {
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 5, 8),
    poleMaterial
  );

  post.position.set(x, 2.5, 31);
  scene.add(post);
}

const fenceMaterial = new THREE.MeshStandardMaterial({
  color: 0x777777,
  metalness: 0.65
});

for (let i = 0; i < 30; i++) {
  const angle = (i / 30) * Math.PI * 2;

  const x = Math.cos(angle) * 29;
  const z = Math.sin(angle) * 20;

  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 3, 6),
    fenceMaterial
  );

  post.position.set(x, 2, z);
  scene.add(post);
}

const fenceRail = new THREE.Mesh(
  new THREE.TorusGeometry(29, 0.045, 5, 120),
  fenceMaterial
);

fenceRail.rotation.x = Math.PI / 2;
fenceRail.scale.set(1, 0.69, 1);
fenceRail.position.y = 3.4;
scene.add(fenceRail);

const innerWall = new THREE.Mesh(
  new THREE.TorusGeometry(17, 0.2, 8, 120),
  wallMaterial
);

innerWall.rotation.x = Math.PI / 2;
innerWall.position.y = 0.3;
innerWall.scale.set(1, 0.53, 1);
scene.add(innerWall);

const poleMaterial = new THREE.MeshStandardMaterial({
  color: 0x333333,
  metalness: 0.7
});

const lampMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  emissive: 0xffffff,
  emissiveIntensity: 1.5
});

const lightPositions = [
  [-30, 0, -20],
  [30, 0, -20],
  [-30, 0, 20],
  [30, 0, 20]
];

for (const [x, y, z] of lightPositions) {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.22, 18, 8),
    poleMaterial
  );

  pole.position.set(x, 9, z);
  scene.add(pole);

  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.4, 0.8),
    lampMaterial
  );

  lamp.position.set(x, 18, z);
  scene.add(lamp);

  const light = new THREE.PointLight(0xffffff, 35, 65);
  light.position.set(x, 17, z);
  scene.add(light);
}

const poleMaterial = new THREE.MeshStandardMaterial({
  color: 0x333333,
  metalness: 0.7
});

const lampMaterial = new THREE.MeshStandardMaterial({
  color: 0xffffff,
  emissive: 0xffffff,
  emissiveIntensity: 1.5
});

const lightPositions = [
  [-30, 0, -20],
  [30, 0, -20],
  [-30, 0, 20],
  [30, 0, 20]
];

for (const [x, y, z] of lightPositions) {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.22, 18, 8),
    poleMaterial
  );

  pole.position.set(x, 9, z);
  scene.add(pole);

  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.4, 0.8),
    lampMaterial
  );

  lamp.position.set(x, 18, z);
  scene.add(lamp);

  const light = new THREE.PointLight(0xffffff, 35, 65);
  light.position.set(x, 17, z);
  scene.add(light);
}

const standMaterial = new THREE.MeshStandardMaterial({
  color: 0x777777,
  roughness: 0.9
});

const seatMaterial = new THREE.MeshStandardMaterial({
  color: 0x183b70
});

for (let i = 0; i < 2; i++) {
  const stand = new THREE.Mesh(
    new THREE.BoxGeometry(15, 2.5, 3),
    standMaterial
  );

  stand.position.set(-5, 1.4, 24 + i * 3);
  scene.add(stand);

  for (let row = 0; row < 4; row++) {
    const seats = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.18, 0.35),
      seatMaterial
    );

    seats.position.set(-5, 2 + row * 0.4, 22.8 + i * 3);
    scene.add(seats);
  }
}

const innerGrass = new THREE.Mesh(
  new THREE.CircleGeometry(1, 96),
  new THREE.MeshStandardMaterial({ color: 0x356331 })
);

innerGrass.scale.set(17, 1, 9);
innerGrass.rotation.x = -Math.PI / 2;
innerGrass.position.y = 0.04;
scene.add(innerGrass);



function makeCar(color) 
function applyDamage(car, amount = 1) {
  car.userData.damage = Math.min(
    (car.userData.damage || 0) + amount,
    10
  );

  const damageLevel = car.userData.damage;

  const dentMaterial = new THREE.MeshStandardMaterial({
    color: 0x292929,
    roughness: 1
  });

  // Add visible dents and damaged body marks
  for (let i = 0; i < 3; i++) {
    const dent = new THREE.Mesh(
      new THREE.SphereGeometry(0.16 + damageLevel * 0.012, 10, 8),
      dentMaterial
    );

    dent.scale.set(0.25, 0.6, 1);
    dent.position.set(
      i % 2 === 0 ? 1.18 : -1.18,
      1.05,
      0.5 - i * 0.7
    );

    car.add(dent);
    car.userData.damageMarks.push(dent);
  }

  // Bent rear spoiler
  const spoiler = car.children.find(
    part => part.geometry?.type === 'BoxGeometry' &&
    Math.abs(part.position.z - 2.05) < 0.1
  );

  if (spoiler) {
    spoiler.rotation.x = damageLevel * 0.035;
    spoiler.rotation.z = damageLevel * 0.025;
  }

  // Damage affects handling
  car.userData.handling = 1 - damageLevel * 0.045;
}
{
  const car = new THREE.Group();

  const paint = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.3,
    roughness: 0.48
  });

  const dark = new THREE.MeshStandardMaterial({ color: 0x17191b });
  const glass = new THREE.MeshStandardMaterial({
    color: 0x263d49,
    metalness: 0.5,
    roughness: 0.2
  });
  const chrome = new THREE.MeshStandardMaterial({
    color: 0x999999,
    metalness: 0.85,
    roughness: 0.25
  });

  function box(w, h, d, material, x, y, z) {
    const part = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      material
    );
    part.position.set(x, y, z);
    part.castShadow = true;
    part.receiveShadow = true;
    car.add(part);
    return part;
  }

  // Main body and lower chassis
  box(2.45, 0.35, 4.25, dark, 0, 0.65, 0);
  box(2.35, 0.48, 3.8, paint, 0, 0.91, 0);

  // Hood and trunk
  box(2.25, 0.2, 1.35, paint, 0, 1.13, -1.25);
  box(2.2, 0.2, 0.85, paint, 0, 1.12, 1.55);

  // Cabin and roof
  box(1.75, 0.12, 1.85, paint, 0, 1.85, 0.05);
  box(1.75, 0.55, 0.12, paint, 0, 1.57, -0.85);
  box(1.75, 0.55, 0.12, paint, 0, 1.57, 0.95);

  // Windows
  box(1.48, 0.43, 0.04, glass, 0, 1.57, -0.77);
  box(1.48, 0.43, 0.04, glass, 0, 1.57, 0.87);

  // Side window openings and roll cage bars
  for (const x of [-0.88, 0.88]) {
    for (const z of [-0.72, 0.72]) {
      const bar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 0.95, 8),
        chrome
      );
      bar.position.set(x, 1.58, z);
      car.add(bar);
    }
  }

  // Wide stock-car fenders
  for (const x of [-1.2, 1.2]) {
    for (const z of [-1.35, 1.35]) {
      const fender = new THREE.Mesh(
        new THREE.SphereGeometry(0.7, 16, 10),
        paint
      );
      fender.scale.set(0.35, 0.48, 1.0);
      fender.position.set(x, 0.92, z);
      car.add(fender);
    }
  }

  // Four racing tires and wheel hubs
  for (const x of [-1.25, 1.25]) {
    for (const z of [-1.35, 1.35]) {
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(0.49, 0.49, 0.38, 24),
        dark
      );
      tire.rotation.z = Math.PI / 2;
      tire.position.set(x, 0.5, z);
      car.add(tire);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.24, 0.4, 20),
        chrome
      );
      hub.rotation.z = Math.PI / 2;
      hub.position.copy(tire.position);
      car.add(hub);
    }
  }

  // Front grille and bumper
  box(1.05, 0.3, 0.08, dark, 0, 0.91, -2.12);
  box(2.5, 0.16, 0.2, chrome, 0, 0.58, -2.15);

  // Rear bumper and spoiler
  box(2.5, 0.16, 0.2, chrome, 0, 0.58, 2.15);
  box(2.55, 0.13, 0.65, dark, 0, 1.35, 2.05);

  // Headlights
  for (const x of [-0.78, 0.78]) {
    const light = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xffffdd,
        emissive: 0x333322
      })
    );
    light.position.set(x, 1.02, -2.17);
    car.add(light);
  }

  car.userData.damage = 0;
  car.userData.damageMarks = [];

  scene.add(car);
  return car;
}


window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowUp') keys.gas = true;
  if (event.key === 'ArrowDown') keys.brake = true;
  if (event.key === 'ArrowLeft') keys.left = true;
  if (event.key === 'ArrowRight') keys.right = true;
});

window.addEventListener('keyup', (event) => {
  if (event.key === 'ArrowUp') keys.gas = false;
  if (event.key === 'ArrowDown') keys.brake = false;
  if (event.key === 'ArrowLeft') keys.left = false;
  if (event.key === 'ArrowRight') keys.right = false;
});

function drive(dt) {
  if (keys.gas) speed += 12 * dt;
  else speed -= 3 * dt;

  if (keys.brake) speed -= 15 * dt;

  speed = THREE.MathUtils.clamp(speed, 0, 35);

  if (keys.left) steering = 1;
  else if (keys.right) steering = -1;
  else steering = 0;

  player.rotation.y += steering * speed * dt * 0.025;
  player.translateZ(-speed * dt * 0.2);

if (typeof collisionCooldown === 'undefined') {
  collisionCooldown = 0;
}

collisionCooldown = Math.max(0, collisionCooldown - dt);

const distance = player.position.distanceTo(opponent.position);

if (distance < 3.2 && collisionCooldown === 0) {
  applyDamage(player, 1);
  applyDamage(opponent, 1);

  speed *= 0.55;
  collisionCooldown = 1.5;
}

  opponent.rotation.y += 0.001;
}

let raceStarted = false;

function startRace() {
  raceStarted = true;

  const menu = document.getElementById('menu');
  if (menu) menu.style.display = 'none';

  const controls = document.getElementById('controls');
  if (controls) controls.style.display = 'block';
}

['career', 'quick', 'resume'].forEach(id => {
  const button = document.getElementById(id);
  if (button) button.addEventListener('click', startRace);
});

document.querySelectorAll('[data-control]').forEach(button => {
  const key = button.dataset.control;

  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    keys[key] = true;
  });

  ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => {
    button.addEventListener(type, () => {
      keys[key] = false;
    });
  });
});

camera.position.set(0, 12, 30);
camera.lookAt(0, 0, 0);


const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.04);

  drive(dt);

  camera.position.x += (player.position.x - camera.position.x) * 0.04;
  camera.position.z += (player.position.z + 12 - camera.position.z) * 0.04;
  camera.lookAt(player.position.x, 0, player.position.z);

  renderer.render(scene, camera);
}

animate();
