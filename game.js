
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = id => document.getElementById(id);

// =====================================================
// SOUTHERN DIRT RACING
// REALISTIC TRACK + STOCK CARS + WATER TRUCK
// FREE ROAM CAMERA
// =====================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb2c4);
scene.fog = new THREE.Fog(0x9bb2c4, 180, 480);

const camera = new THREE.PerspectiveCamera(
  65, innerWidth / innerHeight, .1, 900
);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});

renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

$('game').innerHTML = '';
$('game').appendChild(renderer.domElement);

// =====================================================
// LIGHTING
// =====================================================

scene.add(new THREE.HemisphereLight(
  0xd8e9ff, 0x49301e, 2.2
));

const sun = new THREE.DirectionalLight(0xffdfb4, 3.2);
sun.position.set(-100, 130, -80);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -170;
sun.shadow.camera.right = 170;
sun.shadow.camera.top = 170;
sun.shadow.camera.bottom = -170;
scene.add(sun);

// =====================================================
// MATERIALS
// =====================================================

const mat = {
  grass: new THREE.MeshStandardMaterial({
    color: 0x536b38,
    roughness: 1
  }),

  clay: new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: .98
  }),

  dirt: new THREE.MeshStandardMaterial({
    color: 0x75432b,
    roughness: 1
  }),

  darkDirt: new THREE.MeshStandardMaterial({
    color: 0x42281c,
    roughness: 1
  }),

  metal: new THREE.MeshStandardMaterial({
    color: 0x899095,
    metalness: .75,
    roughness: .35
  }),

  black: new THREE.MeshStandardMaterial({
    color: 0x111315,
    roughness: .85
  }),

  tire: new THREE.MeshStandardMaterial({
    color: 0x101113,
    roughness: .95
  }),

  concrete: new THREE.MeshStandardMaterial({
    color: 0x77716a,
    roughness: .9
  })
};


// =====================================================
// REALISTIC CLAY TEXTURE
// =====================================================

function makeClayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#98512f';
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 35000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const size = Math.random() * 5 + .4;

    ctx.fillStyle = Math.random() > .5
      ? 'rgba(42,22,14,0.18)'
      : 'rgba(235,151,93,0.16)';

    ctx.beginPath();
    ctx.ellipse(
      x, y, size, size * .45,
      Math.random(), 0, Math.PI * 2
    );
    ctx.fill();
  }

  for (let i = 0; i < 160; i++) {
    ctx.strokeStyle = 'rgba(55,28,17,0.12)';
    ctx.lineWidth = Math.random() * 3 + 1;
    ctx.beginPath();

    const x = Math.random() * 1024;
    const y = Math.random() * 1024;

    ctx.moveTo(x, y);
    ctx.lineTo(
      x + Math.random() * 80,
      y + Math.random() * 12
    );

    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 4);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

mat.clay.map = makeClayTexture();
mat.clay.needsUpdate = true;

// =====================================================
// TRACK DIMENSIONS
// =====================================================

const RX = 68;
const RZ = 41;
const TRACK_IN = -13;
const TRACK_OUT = 13;

function oval(t, offset = 0) {
  const nx = Math.cos(t);
  const nz = Math.sin(t);

  const normal = new THREE.Vector3(
    nx / RX, 0, nz / RZ
  ).normalize();

  return new THREE.Vector3(
    RX * nx + normal.x * offset,
    0,
    RZ * nz + normal.z * offset
  );
}

function trackHeight(offset) {
  const bank = Math.max(0, Math.abs(offset) - 3);
  return .05 + bank * .045;
}


// =====================================================
// REALISTIC SPEEDWAY GROUND AND INFIELD
// =====================================================

// Procedural grass texture
const grassCanvas = document.createElement("canvas");
grassCanvas.width = 1024;
grassCanvas.height = 1024;

const grassCtx = grassCanvas.getContext("2d");

grassCtx.fillStyle = "#426b32";
grassCtx.fillRect(0, 0, 1024, 1024);

// Grass variation
for (let i = 0; i < 18000; i++) {
  const x = Math.random() * 1024;
  const y = Math.random() * 1024;
  const shade = Math.random();

  grassCtx.fillStyle = shade > 0.5
// =====================================================
// REALISTIC CLAY TEXTURE
// =====================================================

function makeClayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;

  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#98512f';
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 35000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const size = Math.random() * 5 + .4;

    ctx.fillStyle = Math.random() > .5
      ? 'rgba(42,22,14,0.18)'
      : 'rgba(235,151,93,0.16)';

    ctx.beginPath();
    ctx.ellipse(
      x, y, size, size * .45,
      Math.random(), 0, Math.PI * 2
    );
    ctx.fill();
  }

  for (let i = 0; i < 160; i++) {
    ctx.strokeStyle = 'rgba(55,28,17,0.12)';
    ctx.lineWidth = Math.random() * 3 + 1;
    ctx.beginPath();

    const x = Math.random() * 1024;
    const y = Math.random() * 1024;

    ctx.moveTo(x, y);
    ctx.lineTo(
      x + Math.random() * 80,
      y + Math.random() * 12
    );

    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(7, 4);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

mat.clay.map = makeClayTexture();
mat.clay.needsUpdate = true;

// =====================================================
// TRACK DIMENSIONS
// =====================================================

const RX = 68;
const RZ = 41;
const TRACK_IN = -13;
const TRACK_OUT = 13;

function oval(t, offset = 0) {
  const nx = Math.cos(t);
  const nz = Math.sin(t);

  const normal = new THREE.Vector3(
    nx / RX, 0, nz / RZ
  ).normalize();

  return new THREE.Vector3(
    RX * nx + normal.x * offset,
    0,
    RZ * nz + normal.z * offset
  );
}

function trackHeight(offset) {
  const bank = Math.max(0, Math.abs(offset) - 3);
  return .05 + bank * .045;
}


// =====================================================
// REALISTIC SPEEDWAY GROUND AND INFIELD
// =====================================================

// Procedural grass texture
const grassCanvas = document.createElement("canvas");
grassCanvas.width = 1024;
grassCanvas.height = 1024;

const grassCtx = grassCanvas.getContext("2d");

grassCtx.fillStyle = "#426b32";
grassCtx.fillRect(0, 0, 1024, 1024);

// Grass variation
for (let i = 0; i < 18000; i++) {
  const x = Math.random() * 1024;
  const y = Math.random() * 1024;
  const shade = Math.random();

  grassCtx.fillStyle = shade > 0.5
    ? "rgba(125,155,75,0.20)"
    : "rgba(20,55,20,0.24)";

  grassCtx.fillRect(x, y, 2 + Math.random() * 5, 2);
}

const grassTexture = new THREE.CanvasTexture(grassCanvas);
grassTexture.wrapS = THREE.RepeatWrapping;
grassTexture.wrapT = THREE.RepeatWrapping;
grassTexture.repeat.set(8, 8);
grassTexture.colorSpace = THREE.SRGBColorSpace;

// Main ground
const groundMaterial = new THREE.MeshStandardMaterial({
  map: grassTexture,
  roughness: 1
});

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(900, 900),
  groundMaterial
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.7;
ground.receiveShadow = true;
scene.add(ground);

// Detailed infield
const infieldMaterial = new THREE.MeshStandardMaterial({
  map: grassTexture,
  color: 0xb6c89a,
  roughness: 1
});

const infield = new THREE.Mesh(
  new THREE.CircleGeometry(1, 160),
  infieldMaterial
);

infield.scale.set(52, 31, 1);
infield.rotation.x = -Math.PI / 2;
infield.position.y = -0.12;
infield.receiveShadow = true;
scene.add(infield);

// Infield maintenance stripes
for (let i = 0; i < 18; i++) {
  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 0.12),
    new THREE.MeshBasicMaterial({
      color: 0x526f3b,
      transparent: true,
      opacity: 0.22
    })
  );

  stripe.rotation.x = -Math.PI / 2;
  stripe.position.set(-35 + i * 4, -0.10, 0);
  scene.add(stripe);
}


// =====================================================
// REALISTIC BANKED DIRT TRACK SURFACE
// =====================================================

function smoothTrack(a, b, x) {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function makeTrackSurface(inner, outer, material, options = {}) {
  const vertices = [];
  const uvs = [];
  const indices = [];
  const colors = [];

  const steps = 440;
  const across = 42;

  const baseColor = new THREE.Color(
    options.color || 0xffffff
  );

  for (let i = 0; i <= steps; i++) {
    const t = i / steps * Math.PI * 2;

    for (let j = 0; j <= across; j++) {
      const fraction = j / across;
      const offset = inner + (outer - inner) * fraction;

      const p = oval(t, offset);

      // Raised outside cushion
      const cushion =
        smoothTrack(13.5, 15.5, offset) *
        (1 - smoothTrack(17, 20, offset)) *
        0.32;

      // Natural packed-clay banking
      let height = trackHeight(offset) + cushion;

      // Slight natural surface variation
      const roughness =
        Math.sin(t * 95 + offset * 13) * 0.012 +
        Math.sin(t * 170 - offset * 22) * 0.006;

      height += roughness;

      vertices.push(
        p.x,
        height,
        p.z
      );

      uvs.push(
        i / steps * 30,
        fraction * 8
      );

      // Natural clay color variation
      let variation =
        0.94 +
        Math.sin(t * 110 + offset * 8) * 0.025 +
        Math.sin(t * 230 - offset * 19) * 0.018;

      // Darker packed racing grooves
      const grooves = [-9, -5, -1, 3, 7, 11];

      for (const groove of grooves) {
        const distance = Math.abs(offset - groove);
        const strength = Math.exp(
          -(distance * distance) / 0.75
        );

        variation -= strength * 0.12;
      }

      // Darker outside racing cushion
      const cushionDark =
        smoothTrack(14, 15.5, offset) *
        (1 - smoothTrack(17, 19, offset));

      variation -= cushionDark * 0.08;

      // Subtle random-looking dirt variation
      variation +=
        Math.sin(i * 12.9898 + j * 78.233) * 0.012;

      const vertexColor = baseColor.clone();
      vertexColor.multiplyScalar(variation);

      colors.push(
        vertexColor.r,
        vertexColor.g,
        vertexColor.b
      );
    }
  }

  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < across; j++) {
      const a = i * (across + 1) + j;
      const b = a + 1;
      const c = a + across + 1;
      const d = c + 1;

      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();

  geo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(vertices, 3)
  );

  geo.setAttribute(
    "uv",
    new THREE.Float32BufferAttribute(uvs, 2)
  );

  geo.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(colors, 3)
  );

  geo.setIndex(indices);
  geo.computeVertexNormals();

  const trackMaterial = material.clone();
  trackMaterial.vertexColors = true;
  trackMaterial.roughness = 1;
  trackMaterial.metalness = 0;

  const mesh = new THREE.Mesh(geo, trackMaterial);

  mesh.receiveShadow = true;
  mesh.castShadow = true;

  scene.add(mesh);

  return mesh;
}

// Main racing surface
makeTrackSurface(-16, 16, mat.clay, {
  color: 0xc07848
});

// Inner packed dirt shoulder
makeTrackSurface(-19, -16, mat.darkDirt, {
  color: 0x805139
});

// Outside loose dirt shoulder
makeTrackSurface(16, 20, mat.dirt, {
  color: 0x9c6845
});

// Raised outside cushion
makeTrackSurface(19, 22, mat.darkDirt, {
  color: 0x70442f
});

// =====================================================
// CLAY GROOVES AND TIRE MARKS
// =====================================================

const grooveMat = new THREE.MeshStandardMaterial({
  color: 0x693b27,
  roughness: 1
});

const tireMarkMat = new THREE.MeshStandardMaterial({
  color: 0x493024,
  roughness: 1
});

function makeGroove(offset, radius) {
  const points = [];

  for (let i = 0; i <= 400; i++) {
    const p = oval(i / 400 * Math.PI * 2, offset);
    p.y = trackHeight(offset) + .065;
    points.push(p);
  }

  scene.add(new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),
      500,
      radius,
      5,
      false
    ),
    grooveMat
  ));
}

[-11, -8, -5, -2, 2, 5, 8, 11].forEach(
  offset => makeGroove(offset, .09)
);

// Random short tire marks
for (let i = 0; i < 260; i++) {
  const t = Math.random() * Math.PI * 2;
  const offset = -12 + Math.random() * 24;
  const p = oval(t, offset);

  const mark = new THREE.Mesh(
    new THREE.BoxGeometry(
      .12 + Math.random() * .12,
      .025,
      1.2 + Math.random() * 3
    ),
    tireMarkMat
  );

  mark.position.set(
    p.x,
    trackHeight(offset) + .075,
    p.z
  );

  mark.rotation.y = -t;
  scene.add(mark);
}

// =====================================================
// TRACK CUSHION
// =====================================================

for (let i = 0; i < 300; i++) {
  const t = i / 300 * Math.PI * 2;
  const p = oval(t, 18);
  const size = .35 + Math.random() * .9;

  const mound = new THREE.Mesh(
    new THREE.DodecahedronGeometry(size, 1),
    i % 2 ? mat.dirt : mat.darkDirt
  );

  mound.position.set(
    p.x,
    trackHeight(18) + .15,
    p.z
  );

  mound.scale.y = .35;
  mound.castShadow = true;
  scene.add(mound);
}

// =====================================================
// OUTER CONCRETE WALL
// =====================================================

const wallMat = new THREE.MeshStandardMaterial({
  color: 0x77716a,
  roughness: .9
});

for (let i = 0; i < 220; i++) {
  const t = i / 220 * Math.PI * 2;
  const p = oval(t, 21);

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 1.8, .8),
    wallMat
  );

  wall.position.set(
    p.x,
    trackHeight(21) + .9,
    p.z
  );

  wall.rotation.y = -t;
  wall.castShadow = true;
  wall.receiveShadow = true;
  scene.add(wall);
}

// =====================================================
// SAFETY FENCE
// =====================================================

for (let i = 0; i < 220; i++) {
  const t = i / 220 * Math.PI * 2;
  const p = oval(t, 23);

  const post = new THREE.Mesh(
    new THREE.BoxGeometry(.16, 5, .16),
    mat.metal
  );

  post.position.set(p.x, 3, p.z);
  post.castShadow = true;
  scene.add(post);
}

for (const height of [2, 3.5, 4.8]) {
  const points = [];

  for (let i = 0; i <= 400; i++) {
    const p = oval(i / 400 * Math.PI * 2, 23);
    p.y = height;
    points.push(p);
  }

  scene.add(new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),
      500,
      .055,
      6,
      false
    ),
    mat.metal
  ));
}


// =====================================================
// REALISTIC PIT ROAD AND PIT STALLS
// =====================================================

const pitAsphalt = new THREE.MeshStandardMaterial({
  color: 0x343638,
  roughness: 0.95
});

const pitConcrete = new THREE.MeshStandardMaterial({
  color: 0x99958b,
  roughness: 0.9
});

const pitLineMat = new THREE.MeshBasicMaterial({
  color: 0xf1e8d2
});

const pitRoad = new THREE.Mesh(
  new THREE.PlaneGeometry(90, 16),
  pitAsphalt
);

pitRoad.rotation.x = -Math.PI / 2;
pitRoad.position.set(0, .025, -58);
pitRoad.receiveShadow = true;
scene.add(pitRoad);

// Pit road outer concrete wall
const pitWall = new THREE.Mesh(
  new THREE.BoxGeometry(92, 1.1, .8),
  pitConcrete
);

pitWall.position.set(0, .55, -67);
pitWall.castShadow = true;
scene.add(pitWall);

// Pit road inner wall
const innerPitWall = new THREE.Mesh(
  new THREE.BoxGeometry(92, .65, .5),
  pitConcrete
);

innerPitWall.position.set(0, .325, -49.5);
scene.add(innerPitWall);

// Pit stall markings
for (let i = 0; i < 10; i++) {
  const x = -32 + i * 7;

  // Stall divider
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(.13, .035, 8),
    pitLineMat
  );

  line.position.set(x, .07, -58);
  scene.add(line);

  // Stall number plate
  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, .08, 1.2),
    new THREE.MeshStandardMaterial({
      color: 0xd9d5c9
    })
  );

  plate.position.set(x + 2.5, .09, -54);
  scene.add(plate);
}

// Pit lane entrance and exit markings
for (const x of [-43, 43]) {
  const marking = new THREE.Mesh(
    new THREE.BoxGeometry(.25, .04, 15),
    pitLineMat
  );

  marking.position.set(x, .08, -58);
  scene.add(marking);
}

// Pit road safety posts
for (let x = -44; x <= 44; x += 4) {
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(.12, .12, 1.4, 8),
    new THREE.MeshStandardMaterial({
      color: 0xd7d0bd
    })
  );

  post.position.set(x, .7, -68);
  scene.add(post);
}



// =====================================================
// REALISTIC DIRT SPEEDWAY GRANDSTANDS
// =====================================================

const standSteel = new THREE.MeshStandardMaterial({
  color: 0x414950,
  metalness: 0.65,
  roughness: 0.55
});

const standConcrete = new THREE.MeshStandardMaterial({
  color: 0x777b7c,
  roughness: 0.9
});

const standSeats = [
  new THREE.MeshStandardMaterial({ color: 0xb51f27, roughness: 0.8 }),
  new THREE.MeshStandardMaterial({ color: 0x263e62, roughness: 0.8 }),
  new THREE.MeshStandardMaterial({ color: 0x9c9c95, roughness: 0.8 })
];

const standRoof = new THREE.MeshStandardMaterial({
  color: 0x343c43,
  metalness: 0.55,
  roughness: 0.65,
  side: THREE.DoubleSide
});

function standBox(w, h, d, material, x, y, z) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);

  return mesh;
}

for (const side of [-1, 1]) {

  const standZ = side * 88;

  // Main concrete foundation
  standBox(
    174, 1.2, 20,
    standConcrete,
    0, 0.6, standZ
  );

  // Steel support framework
  for (let i = 0; i < 18; i++) {
    const x = -83 + i * 9.7;

    standBox(
      0.5, 9, 0.5,
      standSteel,
      x, 4.5, standZ
    );

    standBox(
      0.4, 0.4, 17,
      standSteel,
      x, 1.5, standZ
    );
  }

  // Elevated seating platforms
  for (let row = 0; row < 9; row++) {
    const y = 1.5 + row * 0.85;
    const z = standZ + side * row * 1.55;

    standBox(
      174, 0.45, 1.5,
      standConcrete,
      0, y, z
    );

    // Individual seating sections
    for (let section = 0; section < 18; section++) {
      const x = -82 + section * 9.5;

      const seatMaterial =
        standSeats[section % standSeats.length];

      standBox(
        8.4, 0.35, 0.75,
        seatMaterial,
        x, y + 0.35, z
      );

      // Seat backs
      standBox(
        8.4, 0.65, 0.16,
        seatMaterial,
        x, y + 0.75, z - side * 0.32
      );
    }
  }

  // Front safety railings
  for (let i = 0; i < 35; i++) {
    const x = -84 + i * 4.9;

    standBox(
      0.12, 1.2, 0.12,
      standSteel,
      x, 3, standZ - side * 1.5
    );
  }

  // Long handrails
  for (let row = 0; row < 3; row++) {
    const rail = standBox(
      174, 0.12, 0.12,
      standSteel,
      0,
      3 + row * 2.5,
      standZ - side * (2 + row * 3)
    );
  }

  // Roof support columns
  for (let i = 0; i < 9; i++) {
    const x = -82 + i * 20.5;

    standBox(
      0.7, 15, 0.7,
      standSteel,
      x, 7.5, standZ + side * 15
    );

    standBox(
      0.7, 0.7, 24,
      standSteel,
      x, 14.8, standZ + side * 7
    );
  }

  // Covered grandstand roof
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(180, 0.8, 27),
    standRoof
  );

  roof.position.set(
    0,
    15.8,
    standZ + side * 8
  );

  roof.castShadow = true;
  roof.receiveShadow = true;
  scene.add(roof);

  // Roof edge fascia
  standBox(
    180, 1.1, 0.5,
    standSteel,
    0, 15.2, standZ + side * 21
  );
}


// =====================================================
// PIT GARAGES
// =====================================================

const garageWall = new THREE.MeshStandardMaterial({
  color: 0x777d83,
  metalness: 0.35,
  roughness: 0.7
});

const garageRoof = new THREE.MeshStandardMaterial({
  color: 0x343a40,
  metalness: 0.6,
  roughness: 0.5
});

const garageDoor = new THREE.MeshStandardMaterial({
  color: 0x252b30,
  roughness: 0.8
});

for (let i = 0; i < 8; i++) {
  const x = -70 + i * 20;

  standBox(
    17, 9, 12,
    garageWall,
    x, 4.5, -78
  );

  standBox(
    17.5, 0.5, 12.5,
    garageRoof,
    x, 9.1, -78
  );

  standBox(
    9, 6, 0.3,
    garageDoor,
    x, 3.5, -71.8
  );
}

// =====================================================
// RACE CONTROL TOWER
// =====================================================

standBox(
  16, 22, 14,
  garageWall,
  91, 11, -91
);

standBox(
  17, 1, 15,
  garageRoof,
  91, 22.5, -91
);

// Observation windows
const towerGlass = new THREE.MeshStandardMaterial({
  color: 0x263f50,
  metalness: 0.7,
  roughness: 0.2
});

standBox(
  14, 5, 0.25,
  towerGlass,
  91, 17, -83.8
);
// =====================================================
// REALISTIC TRACKSIDE TREES
// =====================================================

const trunkMat = new THREE.MeshStandardMaterial({
  color: 0x49301f,
  roughness: 1
});

const leafMats = [
  new THREE.MeshStandardMaterial({ color: 0x24472b, roughness: 1 }),
  new THREE.MeshStandardMaterial({ color: 0x315a32, roughness: 1 }),
  new THREE.MeshStandardMaterial({ color: 0x1b3924, roughness: 1 }),
  new THREE.MeshStandardMaterial({ color: 0x49663a, roughness: 1 })
];

for (let i = 0; i < 100; i++) {
  const t = Math.random() * Math.PI * 2;
  const distance = 115 + Math.random() * 75;
  const p = oval(t, distance);

  const height = 3.5 + Math.random() * 2.5;
  const width = 0.25 + Math.random() * 0.2;
  const foliage = 4 + Math.random() * 2.5;

  // Tree trunk
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(
      width * 0.7,
      width,
      height,
      8
    ),
    trunkMat
  );

  trunk.position.set(p.x, height / 2, p.z);
  trunk.castShadow = true;
  scene.add(trunk);

  // Main foliage
  const leaves = new THREE.Mesh(
    new THREE.ConeGeometry(foliage, height * 2.2, 9),
    leafMats[i % leafMats.length]
  );

  leaves.position.set(
    p.x,
    height + foliage * 0.65,
    p.z
  );

  leaves.rotation.y = Math.random() * Math.PI;
  leaves.castShadow = true;
  scene.add(leaves);

  // Extra foliage clusters
  for (let j = 0; j < 3; j++) {
    const cluster = new THREE.Mesh(
      new THREE.SphereGeometry(foliage * 0.48, 8, 7),
      leafMats[(i + j + 1) % leafMats.length]
    );

    cluster.position.set(
      p.x + (Math.random() - 0.5) * 3,
      height + foliage * 0.7 + (Math.random() - 0.5) * 3,
      p.z + (Math.random() - 0.5) * 3
    );

    cluster.scale.y = 1.2;
    cluster.castShadow = true;
    scene.add(cluster);
  }
}


// =====================================================
// STADIUM LIGHTING + OVAL SAFETY FENCING
// =====================================================

// LIGHT POLE MATERIALS
const lightPoleMat = new THREE.MeshStandardMaterial({
  color: 0x30343a,
  metalness: 0.8,
  roughness: 0.35
});

const lightFixtureMat = new THREE.MeshStandardMaterial({
  color: 0x252a30,
  metalness: 0.7,
  roughness: 0.3
});

// STADIUM LIGHT POLES
for (let i = 0; i < 14; i++) {
  const p = oval(i / 14 * Math.PI * 2, 34);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(.18, .28, 20, 12),
    lightPoleMat
  );

  pole.position.set(p.x, 10, p.z);
  pole.castShadow = true;
  scene.add(pole);

  const fixture = new THREE.Mesh(
    new THREE.BoxGeometry(4.5, .5, 1.8),
    lightFixtureMat
  );

  fixture.position.set(p.x, 20, p.z);
  scene.add(fixture);

  // Individual stadium floodlights
  for (let j = 0; j < 5; j++) {
    const bulb = new THREE.Mesh(
      new THREE.BoxGeometry(.55, .18, .4),
      new THREE.MeshBasicMaterial({ color: 0xfff1cf })
    );

    bulb.position.set(
      p.x - 1.7 + j * .85,
      19.7,
      p.z
    );

    scene.add(bulb);
  }

  const lamp = new THREE.PointLight(0xffe5bd, 18, 85);
  lamp.position.set(p.x, 19, p.z);
  scene.add(lamp);
}

// =====================================================
// OUTER DIRT TRACK SAFETY BARRIER
// =====================================================

{
  const barrierMat = new THREE.MeshStandardMaterial({
    color: 0xb9b8b1,
    metalness: .65,
    roughness: .55
  });

  const fenceMat = new THREE.LineBasicMaterial({
    color: 0x777e83
  });

  const fencePoints = [];
  const railParts = 360;
  const barrierOffset = 24;

  function makeFencePost(x1, y1, z1, x2, y2, z2, radius, material) {
    const start = new THREE.Vector3(x1, y1, z1);
    const end = new THREE.Vector3(x2, y2, z2);
    const direction = new THREE.Vector3().subVectors(end, start);

    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius, radius, direction.length(), 6),
      material
    );

    mesh.position.copy(start).add(end).multiplyScalar(.5);
    mesh.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.normalize()
    );

    scene.add(mesh);
  }

  // Curved concrete/metal barrier rail
  for (let i = 0; i < railParts; i++) {
    const t1 = i / railParts * Math.PI * 2;
    const t2 = (i + 1) / railParts * Math.PI * 2;

    const a = oval(t1, barrierOffset);
    const b = oval(t2, barrierOffset);

    const y1 = trackHeight(barrierOffset);
    const y2 = trackHeight(barrierOffset);

    makeFencePost(
      a.x, y1 + .8, a.z,
      b.x, y2 + .8, b.z,
      .22,
      barrierMat
    );

    // Upper guardrail
    makeFencePost(
      a.x, y1 + 1.8, a.z,
      b.x, y2 + 1.8, b.z,
      .09,
      barrierMat
    );

    // Catch-fence grid lines
    for (let h = 2.5; h <= 8; h += 1.1) {
      fencePoints.push(
        a.x, y1 + h, a.z,
        b.x, y2 + h, b.z
      );
    }
  }

  // Vertical catch-fence supports
  for (let i = 0; i < railParts; i += 6) {
    const t = i / railParts * Math.PI * 2;
    const p = oval(t, barrierOffset);

    const y = trackHeight(barrierOffset);

    makeFencePost(
      p.x, y + 1.8, p.z,
      p.x, y + 8, p.z,
      .055,
      barrierMat
    );
  }

  const fenceGeometry = new THREE.BufferGeometry();

  fenceGeometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(fencePoints, 3)
  );

  const catchFence = new THREE.LineSegments(
    fenceGeometry,
    fenceMat
  );

  scene.add(catchFence);
}


// =====================================================
// 3D MODEL LOADER
// =====================================================

const loader = new GLTFLoader();

let stockCarTemplate = null;
let waterTruckTemplate = null;

function loadModel(url) {
  return new Promise((resolve, reject) => {
    loader.load(
      url,
      gltf => resolve(gltf.scene),
      undefined,
      error => reject(error)
    );
  });
}

function prepareModel(model, targetLength) {
  model.updateMatrixWorld(true);

  let box = new THREE.Box3().setFromObject(model);
  let size = box.getSize(new THREE.Vector3());

  if (size.length() === 0) {
    throw new Error('The 3D model is empty.');
  }

  // Put the longest horizontal side along the game's forward axis.
  if (size.x > size.z) {
    model.rotation.y = Math.PI / 2;
  }

  model.updateMatrixWorld(true);

  box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());

  model.position.sub(center);
  model.updateMatrixWorld(true);

  box = new THREE.Box3().setFromObject(model);
  size = box.getSize(new THREE.Vector3());

  const scale = targetLength / Math.max(size.x, size.z);
  model.scale.multiplyScalar(scale);

  model.updateMatrixWorld(true);

  box = new THREE.Box3().setFromObject(model);
  model.position.y -= box.min.y;

  model.traverse(object => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });

  return model;
}

async function loadStockCar() {
  if (stockCarTemplate) return stockCarTemplate;

  try {
    const model = await loadModel('./stock-car-glb');
    stockCarTemplate = prepareModel(model, 4.8);
    return stockCarTemplate;
  } catch (error) {
    console.warn('Stock car model unavailable; using fallback.', error);
    return null;
  }
}

async function loadWaterTruck() {
  if (waterTruckTemplate) return waterTruckTemplate;

  try {
    const model = await loadModel('./water-truck-glb');
    waterTruckTemplate = prepareModel(model, 7);
    return waterTruckTemplate;
  } catch (error) {
    console.warn('Water truck model unavailable; using fallback.', error);
    return null;
  }
}

// =====================================================
// FALLBACK STOCK CAR
// =====================================================

function makeFallbackCar(color = 0xc52620) {
  const car = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color,
    metalness: .25,
    roughness: .45
  });

  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x151e25,
    metalness: .35,
    roughness: .2
  });

  function part(w, h, d, material, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    car.add(mesh);
  }

  part(2.1, .65, 4.1, bodyMat, 0, 1, 0);
  part(1.75, .75, 1.9, bodyMat, 0, 1.65, -.15);
  part(1.7, .6, .9, glassMat, 0, 1.8, .05);

  for (const x of [-1.1, 1.1]) {
    for (const z of [-1.35, 1.35]) {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(.52, .52, .35, 24),
        mat.tire
      );

      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x, .65, z);
      car.add(wheel);
    }
  }

  part(2.5, .12, .25, mat.black, 0, 1.1, -2.1);

  return car;
}

function makeCar(color = 0xc52620) {
  if (stockCarTemplate) {
    const car = new THREE.Group();
    car.add(stockCarTemplate.clone(true));
    return car;
  }

  return makeFallbackCar(color);
}

// =====================================================
// REALISTIC FALLBACK WATER TRUCK
// =====================================================

function makeFallbackTruck() {
  const truck = new THREE.Group();

  const blue = new THREE.MeshStandardMaterial({
    color: 0x183f70,
    metalness: .3,
    roughness: .4
  });

  const silver = new THREE.MeshStandardMaterial({
    color: 0xb9c4c9,
    metalness: .75,
    roughness: .3
  });

  const glass = new THREE.MeshStandardMaterial({
    color: 0x15212c,
    metalness: .4,
    roughness: .18
  });

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xd5d9dc,
    metalness: .9,
    roughness: .2
  });

  function part(w, h, d, material, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    truck.add(mesh);
    return mesh;
  }

  // Chassis
  part(2.5, .45, 6.8, mat.black, 0, 1, 0);

  // Cab
  part(2.6, 1.45, 2.05, blue, 0, 2, -2.0);
  part(2.25, 1.05, .12, glass, 0, 2.35, -3.08);

  // Cab roof
  part(2.65, .18, 1.9, blue, 0, 2.82, -2);

  // Cab side windows
  for (const x of [-1.31, 1.31]) {
    part(.08, .85, 1.25, glass, x, 2.35, -2);
  }

  // Mirrors
  for (const x of [-1.55, 1.55]) {
    part(.12, .45, .12, mat.black, x, 2.4, -2.7);
    part(.32, .28, .18, chrome, x * 1.08, 2.55, -2.7);
  }

  // Water tank
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 3.8, 32),
    silver
  );

  tank.rotation.x = Math.PI / 2;
  tank.position.set(0, 2.05, .9);
  tank.castShadow = true;
  truck.add(tank);

  // Tank bands
  for (const z of [-.55, .3, 1.15, 2.0]) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(1.16, .055, 8, 32),
      chrome
    );

    band.rotation.x = Math.PI / 2;
    band.position.set(0, 2.05, z);
    truck.add(band);
  }

  // Tank hatch
  const hatch = new THREE.Mesh(
    new THREE.CylinderGeometry(.32, .32, .12, 24),
    mat.black
  );

  hatch.position.set(0, 3.22, .9);
  truck.add(hatch);

  // Rear bumper
  part(2.9, .22, .25, chrome, 0, .85, 3.4);

  // Spray bar
  part(3.1, .14, .16, mat.black, 0, .63, 3.1);

  // Spray nozzles
  for (let i = -5; i <= 5; i++) {
    const nozzle = new THREE.Mesh(
      new THREE.CylinderGeometry(.045, .07, .18, 10),
      chrome
    );

    nozzle.position.set(i * .25, .53, 3.1);
    truck.add(nozzle);
  }

  // Wheels
  for (const x of [-1.42, 1.42]) {
    for (const z of [-2.0, 1.9]) {
      const tire = new THREE.Mesh(
        new THREE.CylinderGeometry(.65, .65, .45, 32),
        mat.tire
      );

      tire.rotation.z = Math.PI / 2;
      tire.position.set(x, .65, z);
      tire.castShadow = true;
      truck.add(tire);

      const hub = new THREE.Mesh(
        new THREE.CylinderGeometry(.25, .25, .47, 20),
        chrome
      );

      hub.rotation.z = Math.PI / 2;
      hub.position.set(x, .65, z);
      truck.add(hub);
    }
  }

  // Headlights
  for (const x of [-.85, .85]) {
    const lamp = new THREE.Mesh(
      new THREE.BoxGeometry(.4, .3, .12),
      new THREE.MeshStandardMaterial({
        color: 0xffffdd,
        emissive: 0x665522
      })
    );

    lamp.position.set(x, 1.8, -3.1);
    truck.add(lamp);
  }

  return truck;
}

function makeTruck() {
  if (waterTruckTemplate) {
    const truck = new THREE.Group();
    truck.add(waterTruckTemplate.clone(true));
    return truck;
  }

  return makeFallbackTruck();
}

// =====================================================
// VEHICLE STATE
// =====================================================

const cars = [];
const wetPatches = [];
const dustParticles = [];

let player = null;
let speed = 0;
let steering = 0;
let water = 100;
let running = false;
let waterTruck = false;
let waterOn = false;
let mode = 'QUICK RACE';
let startRequest = 0;

const keys = {};
const clock = new THREE.Clock();

const carColors = [
  0xc52620,
  0xe4b52a,
  0x2458b3,
  0xe9e9e9,
  0x287d48,
  0x853b9a
];

// =====================================================
// SPAWN VEHICLES
// =====================================================

async function spawnCars() {
  for (const car of cars) scene.remove(car);
  cars.length = 0;

  if (player) scene.remove(player);

  waterTruck = $('division').value === 'Water Truck';

  if (waterTruck) {
    $('surface').textContent = 'LOADING WATER TRUCK...';
    await loadWaterTruck();
  } else {
    $('surface').textContent = 'LOADING STOCK CARS...';
    await loadStockCar();
  }

  player = waterTruck ? makeTruck() : makeCar();

  scene.add(player);

  player.position.set(0, .1, -RZ);
  player.rotation.y = Math.PI / 2;

  if (!waterTruck) {
    for (let i = 0; i < 5; i++) {
      const ai = makeCar(carColors[i]);
      const p = oval(Math.PI + i * .38, 0);

      ai.position.set(p.x, .1, p.z);
      ai.rotation.y = -Math.PI / 2;
      ai.userData.angle = Math.PI + i * .38;

      scene.add(ai);
      cars.push(ai);
    }
  }
}

// =====================================================
// GAME MODES
// =====================================================

async function setMode(newMode) {
  const request = ++startRequest;

  mode = newMode;
  running = false;

  $('menu').style.display = 'none';
  $('hud').style.display = 'flex';
  $('controls').style.display = 'flex';
  $('back').style.display = 'block';
cameraMode = 'CHASE';
cameraToggle.textContent = 'FREE CAM';
cameraToggle.style.display = 'block';
cameraPad.style.display = 'none';
  $('modeLabel').textContent = mode;
  $('trackLabel').textContent = $('venue').value;

  speed = 0;
  water = 100;
  waterOn = false;
  steering = 0;

  try {
    await spawnCars();

    if (request !== startRequest) return;

    $('surface').textContent = 'DRY CLAY';
    running = true;

    $('toast').textContent = waterTruck
      ? 'WATER TRUCK READY'
      : 'RACE READY';

  } catch (error) {
    console.error(error);
    $('toast').textContent = 'VEHICLE LOADING ERROR';
  }
}

$('career').onclick = () => setMode('CAREER MODE');
$('quick').onclick = () => setMode('QUICK RACE');

$('prep').onclick = () => {
  $('division').value = 'Water Truck';
  setMode('TRACK PREPARATION');
};

$('back').onclick = () => {
  startRequest++;
  running = false;
  speed = 0;

  if (player) scene.remove(player);

  for (const car of cars) scene.remove(car);

  cars.length = 0;
  player = null;

  $('menu').style.display = 'flex';
  $('hud').style.display = 'none';
  $('controls').style.display = 'none';
  $('back').style.display = 'none';

  cameraToggle.style.display = 'none';
  cameraPad.style.display = 'none';
};

// =====================================================
// TOUCH DRIVING CONTROLS
// =====================================================

document.querySelectorAll('[data-control]').forEach(button => {
  const name = button.dataset.control;

  button.addEventListener('pointerdown', e => {
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    keys[name] = true;
    button.classList.add('active');
  });

  const release = () => {
    keys[name] = false;
    button.classList.remove('active');
  };

  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
});

// =====================================================
// FREE ROAM CAMERA
// =====================================================

let cameraMode = 'CHASE';
let cameraYaw = 0;
let cameraHeight = 10;
let cameraDistance = 18;

const cameraKeys = {};

function updateCamera(dt) {
  if (!player) return;

  if (cameraMode === 'FREE') {
    if (cameraKeys.left) cameraYaw += dt * 1.5;
    if (cameraKeys.right) cameraYaw -= dt * 1.5;
    if (cameraKeys.up) cameraHeight += dt * 8;
    if (cameraKeys.down) cameraHeight -= dt * 8;
    if (cameraKeys.zoomIn) cameraDistance -= dt * 10;
    if (cameraKeys.zoomOut) cameraDistance += dt * 10;

    cameraHeight = THREE.MathUtils.clamp(
      cameraHeight, 2, 65
    );

    cameraDistance = THREE.MathUtils.clamp(
      cameraDistance, 5, 100
    );

    const target = new THREE.Vector3(
      player.position.x + Math.sin(cameraYaw) * cameraDistance,
      player.position.y + cameraHeight,
      player.position.z + Math.cos(cameraYaw) * cameraDistance
    );

    camera.position.lerp(target, Math.min(1, dt * 4));
    camera.lookAt(player.position);

  } else {
    const behind = new THREE.Vector3(
      Math.sin(player.rotation.y) * 14,
      7,
      Math.cos(player.rotation.y) * 14
    );

    const target = player.position.clone().add(behind);

    camera.position.lerp(target, Math.min(1, dt * 3.5));

    camera.lookAt(
      player.position.x,
      player.position.y + 1.2,
      player.position.z
    );
  }
}

// =====================================================
// CAMERA TOUCH PANEL
// =====================================================

const cameraToggle = document.createElement('button');

cameraToggle.textContent = 'FREE CAM';
cameraToggle.style.cssText =
  'position:fixed;top:70px;right:12px;width:110px;z-index:12;display:none';

document.body.appendChild(cameraToggle);

const cameraPad = document.createElement('div');

cameraPad.style.cssText = `
position:fixed;
left:50%;
bottom:105px;
transform:translateX(-50%);
display:none;
grid-template-columns:repeat(3,48px);
gap:5px;
z-index:12;
`;

const cameraButtons = [
  ['left', '◀'],
  ['up', '▲'],
  ['right', '▶'],
  ['zoomOut', '−'],
  ['down', '▼'],
  ['zoomIn', '+']
];

for (const [name, label] of cameraButtons) {
  const button = document.createElement('button');

  button.textContent = label;
  button.style.cssText =
    'width:48px;height:44px;padding:0;margin:0;background:#222d;color:white;border:1px solid white;touch-action:none';

  button.addEventListener('pointerdown', e => {
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    cameraKeys[name] = true;
  });

  const release = () => cameraKeys[name] = false;

  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);

  cameraPad.appendChild(button);
}

document.body.appendChild(cameraPad);

cameraToggle.onclick = () => {
  cameraMode = cameraMode === 'CHASE' ? 'FREE' : 'CHASE';

  cameraToggle.textContent =
    cameraMode === 'FREE' ? 'CHASE CAM' : 'FREE CAM';

  cameraPad.style.display =
    cameraMode === 'FREE' ? 'grid' : 'none';

  $('toast').textContent =
    cameraMode === 'FREE'
      ? 'FREE ROAM CAMERA'
      : 'CHASE CAMERA';
};

// =====================================================
// WATER TRUCK WATERING
// =====================================================

$('water').onclick = () => {
  if (!waterTruck) {
    $('toast').textContent = 'SELECT WATER TRUCK FIRST';
    return;
  }

  waterOn = !waterOn;

  $('water').textContent = waterOn ? 'STOP' : '💧';
};

function makeWetPatch() {
  if (!player) return;

  const mesh = new THREE.Mesh(
    new THREE.CircleGeometry(2.5, 24),
    new THREE.MeshStandardMaterial({
      color: 0x493b32,
      roughness: .35,
      transparent: true,
      opacity: .8
    })
  );

  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(
    player.position.x, .13, player.position.z
  );

  scene.add(mesh);
  wetPatches.push({ mesh, life: 1 });

  if (wetPatches.length > 160) {
    scene.remove(wetPatches.shift().mesh);
  }
}

function updateWater(dt) {
  if (!waterTruck || !waterOn || water <= 0) return;

  water = Math.max(0, water - dt * 3.5);

  if (Math.random() < .5) makeWetPatch();

  $('surface').textContent = 'WATERING TRACK';
  $('water').textContent = 'WATER ' + Math.round(water) + '%';
}

function updateWet(dt) {
  for (let i = wetPatches.length - 1; i >= 0; i--) {
    const patch = wetPatches[i];

    patch.life -= dt * .004;
    patch.mesh.material.opacity = Math.max(.12, patch.life);

    if (patch.life <= 0) {
      scene.remove(patch.mesh);
      wetPatches.splice(i, 1);
    }
  }

  if (!waterOn) {
    $('surface').textContent =
      wetPatches.length ? 'MOIST CLAY' : 'DRY CLAY';
  }
}

// =====================================================
// WATER SPRAY EFFECT
// =====================================================

const sprayParticles = [];

const sprayMaterial = new THREE.MeshBasicMaterial({
  color: 0x9ac9df,
  transparent: true,
  opacity: .5
});

for (let i = 0; i < 45; i++) {
  const drop = new THREE.Mesh(
    new THREE.SphereGeometry(.09, 6, 6),
    sprayMaterial.clone()
  );

  drop.visible = false;
  scene.add(drop);

  sprayParticles.push(drop);
}

function updateSpray(dt) {
  if (!waterTruck || !waterOn || !player) return;

  for (const drop of sprayParticles) {
    if (!drop.visible && Math.random() < .15) {
      drop.visible = true;

      drop.position.set(
        player.position.x + (Math.random() - .5) * 3,
        .65,
        player.position.z + 3
      );

      drop.userData.life = .6 + Math.random() * .4;
    }

    if (drop.visible) {
      drop.position.y -= dt * 1.8;
      drop.userData.life -= dt;

      if (drop.userData.life <= 0) {
        drop.visible = false;
      }
    }
  }
}

// =====================================================
// DUST PARTICLES
// =====================================================

for (let i = 0; i < 120; i++) {
  const particle = new THREE.Mesh(
    new THREE.SphereGeometry(.28, 7, 7),
    new THREE.MeshBasicMaterial({
      color: 0xb77b4d,
      transparent: true,
      opacity: .22
    })
  );

  particle.visible = false;
  particle.userData.life = 0;
  scene.add(particle);
  dustParticles.push(particle);
}

function updateDust(dt) {
  if (!player) return;

  if (Math.abs(speed) > 18 && Math.random() < .65) {
    const p = dustParticles.find(x => !x.visible);

    if (p) {
      p.visible = true;
      p.position.copy(player.position);
      p.position.y = .5;
      p.userData.life = 1;
    }
  }

  for (const p of dustParticles) {
    if (!p.visible) continue;

    p.position.y += dt * 2;
    p.scale.multiplyScalar(1 + dt * .5);
    p.userData.life -= dt;
    p.material.opacity = Math.max(0, p.userData.life * .22);

    if (p.userData.life <= 0) {
      p.visible = false;
      p.scale.setScalar(1);
    }
  }
}

// =====================================================
// DRIVING PHYSICS
// =====================================================

function drive(dt) {
  if (!running || !player) return;

  const gas =
    keys.gas || keys.arrowup || keys.w;

  const brake =
    keys.brake || keys.arrowdown || keys.s;

  const left =
    keys.left || keys.arrowleft || keys.a;

  const right =
    keys.right || keys.arrowright || keys.d;

  if (gas) speed += dt * (waterTruck ? 12 : 38);
  if (brake) speed -= dt * 35;

  if (!gas && !brake) {
    speed *= Math.pow(.985, dt * 60);
  }

  speed = THREE.MathUtils.clamp(
    speed,
    -25,
    waterTruck ? 45 : 180
  );

  const steer = (left ? 1 : 0) - (right ? 1 : 0);

  steering = THREE.MathUtils.lerp(
    steering, steer, dt * 4
  );

  const wet = wetPatches.some(p =>
    player.position.distanceTo(p.mesh.position) < 5
  );

  const grip = wet ? .78 : 1;

  player.rotation.y +=
    steering * dt * speed * .025 * grip;

  const forward = new THREE.Vector3(
    -Math.sin(player.rotation.y),
    0,
    -Math.cos(player.rotation.y)
  );

  player.position.addScaledVector(
    forward, speed * dt * .13
  );

  updateWater(dt);
  updateSpray(dt);
  updateDust(dt);

  for (let i = 0; i < cars.length; i++) {
    const ai = cars[i];

    ai.userData.angle += dt * (.23 + i * .018);

    const t = ai.userData.angle;
    const p = oval(t, (i - 2) * 1.6);

    ai.position.set(p.x, .1, p.z);
    ai.rotation.y = -t;
  }

  $('speed').textContent = Math.round(Math.abs(speed));
  $('rpm').textContent =
    Math.round(1000 + Math.abs(speed) * 65);
}

// =====================================================
// KEYBOARD CONTROLS
// =====================================================

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();

  keys[k] = true;

  if (k === 'j') cameraKeys.left = true;
  if (k === 'l') cameraKeys.right = true;
  if (k === 'i') cameraKeys.up = true;
  if (k === 'k') cameraKeys.down = true;
  if (k === 'u') cameraKeys.zoomIn = true;
  if (k === 'o') cameraKeys.zoomOut = true;
});

window.addEventListener('keyup', e => {
  const k = e.key.toLowerCase();

  keys[k] = false;

  if (k === 'j') cameraKeys.left = false;
  if (k === 'l') cameraKeys.right = false;
  if (k === 'i') cameraKeys.up = false;
  if (k === 'k') cameraKeys.down = false;
  if (k === 'u') cameraKeys.zoomIn = false;
  if (k === 'o') cameraKeys.zoomOut = false;
});

// =====================================================
// BACK BUTTON
// =====================================================

$('back').addEventListener('click', () => {
  cameraToggle.style.display = 'none';
  cameraPad.style.display = 'none';
});

// =====================================================
// MAIN LOOP
// =====================================================

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), .04);

  drive(dt);
  updateWet(dt);
  updateCamera(dt);

  renderer.render(scene, camera);
}

animate();

// =====================================================
// RESIZE
// =====================================================

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// =====================================================
// STARTUP
// =====================================================

console.log('Southern Dirt Racing realistic edition loaded.');

$('toast').textContent = 'SOUTHERN DIRT RACING READY';
