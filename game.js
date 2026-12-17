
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

const track = new THREE.Mesh(
  new THREE.RingGeometry(13, 23, 96),
  trackMaterial
);

track.rotation.x = -Math.PI / 2;
track.position.y = 0.02;
scene.add(track);

const innerGrass = new THREE.Mesh(
  new THREE.CircleGeometry(13, 96),
  new THREE.MeshStandardMaterial({ color: 0x356331 })
);

innerGrass.rotation.x = -Math.PI / 2;
innerGrass.position.y = 0.03;
scene.add(innerGrass);

const outerGrass = new THREE.Mesh(
  new THREE.RingGeometry(23, 70, 96),
  new THREE.MeshStandardMaterial({ color: 0x356331 })
);

outerGrass.rotation.x = -Math.PI / 2;
outerGrass.position.y = 0.01;
scene.add(outerGrass);

function makeCar(color) {
  const car = new THREE.Group();

  const bodyMaterial = new THREE.MeshStandardMaterial({
    color: color,
    metalness: 0.25,
    roughness: 0.5
  });

  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x151515
  });

  function box(width, height, depth, material, x, y, z) {
    const part = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      material
    );

    part.position.set(x, y, z);
    part.castShadow = true;
    car.add(part);
  }

  box(2.4, 0.55, 4, bodyMaterial, 0, 0.8, 0);
  box(1.6, 0.7, 1.8, bodyMaterial, 0, 1.35, -0.2);
  box(1.4, 0.5, 1.5, darkMaterial, 0, 1.5, -0.2);
  box(2.8, 0.15, 0.5, darkMaterial, 0, 1.3, 2.1);

  for (const x of [-1.2, 1.2]) {
    for (const z of [-1.3, 1.3]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.45, 0.45, 0.35, 20),
        darkMaterial
      );

      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, 0.45, z);
      car.add(wheel);
    }
  }

  scene.add(car);
  return car;
}

const player = makeCar(0xd62828);
player.position.set(0, 0, -18);

const opponent = makeCar(0xf0b52c);
opponent.position.set(5, 0, -15);

let speed = 0;
let steering = 0;

const keys = {
  gas: false,
  brake: false,
  left: false,
  right: false
};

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
