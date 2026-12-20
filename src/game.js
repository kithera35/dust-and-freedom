import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb7a47c);
scene.fog = new THREE.Fog(0xb7a47c, 42, 150);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 260);
const hemi = new THREE.HemisphereLight(0xf5e4c2, 0x61503a, 2.0);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffdfad, 3.0);
sun.position.set(-35, 55, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -90;
sun.shadow.camera.right = 90;
sun.shadow.camera.top = 90;
sun.shadow.camera.bottom = -90;
sun.shadow.normalBias = 0.03;
scene.add(sun);

const townRoot = new THREE.Group();
const saloonRoot = new THREE.Group();
scene.add(townRoot, saloonRoot);
saloonRoot.visible = false;

const mats = {
  sand: new THREE.MeshStandardMaterial({ color: 0x9b875b, roughness: 1 }),
  road: new THREE.MeshStandardMaterial({ color: 0xb59b6d, roughness: 1 }),
  wood: new THREE.MeshStandardMaterial({ color: 0x795035, roughness: 0.92 }),
  darkWood: new THREE.MeshStandardMaterial({ color: 0x422b1c, roughness: 0.95 }),
  roof: new THREE.MeshStandardMaterial({ color: 0x56372a, roughness: 1 }),
  trim: new THREE.MeshStandardMaterial({ color: 0xc08d50, roughness: 0.8 }),
  glass: new THREE.MeshStandardMaterial({ color: 0x273f47, roughness: 0.35, metalness: 0.12 }),
  green: new THREE.MeshStandardMaterial({ color: 0x53613a, roughness: 1 }),
  cactus: new THREE.MeshStandardMaterial({ color: 0x3e6846, roughness: 1 }),
  player: new THREE.MeshStandardMaterial({ color: 0x405d72, roughness: 0.85 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xc9956e, roughness: 0.9 }),
  hat: new THREE.MeshStandardMaterial({ color: 0x38251b, roughness: 1 }),
  horse: new THREE.MeshStandardMaterial({ color: 0x75462c, roughness: 0.95 }),
  deer: new THREE.MeshStandardMaterial({ color: 0x806043, roughness: 1 }),
  black: new THREE.MeshStandardMaterial({ color: 0x211b17, roughness: 0.75 }),
  gold: new THREE.MeshStandardMaterial({ color: 0xd2a35e, metalness: 0.25, roughness: 0.5 })
};

function box(parent, x, y, z, w, h, d, material, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function cylinder(parent, x, y, z, rt, rb, h, material, sides = 8) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, sides), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function sphere(parent, x, y, z, sx, sy, sz, material) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 9, 7), material);
  mesh.position.set(x, y, z);
  mesh.scale.set(sx, sy, sz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
function labelSprite(message, color = '#f2d9a7') {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(34,23,15,.82)';
  g.fillRect(8, 8, 496, 80);
  g.strokeStyle = '#b98a51'; g.lineWidth = 5; g.strokeRect(8, 8, 496, 80);
  g.font = 'bold 42px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = color; g.fillText(message, 256, 49);
  const tex = new THREE.CanvasTexture(c);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(5.2, 0.98, 1);
  return sprite;
}
function makeGround() {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mats.sand);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  townRoot.add(ground);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(115, 11), mats.road);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0.005, 0);
  road.receiveShadow = true;
  townRoot.add(road);

  const trail = new THREE.Mesh(new THREE.PlaneGeometry(8, 95), mats.road);
  trail.rotation.x = -Math.PI / 2;
  trail.position.set(43, 0.008, -39);
  trail.rotation.z = -0.36;
  trail.receiveShadow = true;
  townRoot.add(trail);

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x75684d, roughness: 1 });
  for (let i = 0; i < 90; i++) {
    const x = Math.sin(i * 19.17) * 92;
    const z = Math.cos(i * 8.13) * 92;
    if (Math.abs(x) < 28 && Math.abs(z) < 24) continue;
    const size = 0.4 + (i % 5) * 0.17;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 0), rockMat);
    rock.position.set(x, size * 0.45, z);
    rock.rotation.set(i, i * 0.4, i * 0.2);
    rock.castShadow = true;
    rock.receiveShadow = true;
    townRoot.add(rock);
  }
  for (let i = 0; i < 16; i++) {
    const x = (i % 8) * 28 - 98;
    const z = i < 8 ? -75 - (i % 3) * 6 : 72 + (i % 3) * 7;
    const hill = new THREE.Mesh(new THREE.ConeGeometry(13 + (i % 4) * 4, 13 + (i % 5) * 3, 5), new THREE.MeshStandardMaterial({ color: i % 2 ? 0x806d4b : 0x927b53, roughness: 1 }));
    hill.position.set(x, 3.2, z);
    hill.scale.z = 1.3;
    hill.rotation.y = i * 0.7;
    hill.receiveShadow = true;
    townRoot.add(hill);
  }
}
function makeCactus(x, z, scale = 1) {
  const g = new THREE.Group();
  cylinder(g, 0, 1.0, 0, 0.22, 0.25, 2.0, mats.cactus, 7);
  cylinder(g, -0.43, 1.05, 0, 0.13, 0.15, 0.9, mats.cactus, 7).rotation.z = -0.55;
  cylinder(g, -0.74, 1.35, 0, 0.13, 0.13, 0.65, mats.cactus, 7);
  cylinder(g, 0.42, 1.42, 0, 0.13, 0.15, 0.85, mats.cactus, 7).rotation.z = 0.55;
  cylinder(g, 0.68, 1.72, 0, 0.13, 0.13, 0.65, mats.cactus, 7);
  g.position.set(x, 0, z); g.scale.setScalar(scale);
  townRoot.add(g);
}
function makeTree(x, z) {
  const g = new THREE.Group();
  cylinder(g, 0, 1.1, 0, 0.2, 0.28, 2.2, mats.darkWood, 6);
  sphere(g, 0, 2.7, 0, 1.1, 1.2, 1.0, mats.green);
  sphere(g, -0.65, 2.35, 0.15, 0.7, 0.8, 0.7, mats.green);
  sphere(g, 0.6, 2.4, -0.15, 0.7, 0.85, 0.75, mats.green);
  g.position.set(x, 0, z); townRoot.add(g);
}

const obstacles = [];
function createBuilding(x, z, width, depth, title, options = {}) {
  const g = new THREE.Group();
  const wall = new THREE.MeshStandardMaterial({ color: options.wall || 0x90633e, roughness: 1 });
  const roof = new THREE.MeshStandardMaterial({ color: options.roof || 0x56362a, roughness: 1 });
  box(g, 0, 0.22, 0, width, 0.44, depth, mats.darkWood);
  box(g, 0, 2.0, -depth / 2 + 0.2, width, 3.2, 0.4, wall);
  box(g, -width / 2 + 0.2, 2.0, 0, 0.4, 3.2, depth, wall);
  box(g, width / 2 - 0.2, 2.0, 0, 0.4, 3.2, depth, wall);
  // Front wall is split around the entrance.
  box(g, -width * 0.34, 2.0, depth / 2 - 0.2, width * 0.32, 3.2, 0.4, wall);
  box(g, width * 0.34, 2.0, depth / 2 - 0.2, width * 0.32, 3.2, 0.4, wall);
  box(g, 0, 3.7, depth / 2 - 0.2, width * 0.36, 0.65, 0.4, wall);
  box(g, 0, 3.7, 0, width + 0.8, 0.5, depth + 0.8, roof);
  const roofTop = new THREE.Mesh(new THREE.ConeGeometry(width * 0.72, 2.1, 4), roof);
  roofTop.position.set(0, 4.65, 0); roofTop.rotation.y = Math.PI / 4; roofTop.scale.z = depth / width * 1.45;
  roofTop.castShadow = true; g.add(roofTop);
  // Door, frame, windows and porch.
  box(g, 0, 1.05, depth / 2 + 0.01, 1.45, 2.1, 0.16, mats.darkWood);
  box(g, -0.76, 1.08, depth / 2 + 0.05, 0.12, 2.25, 0.2, mats.trim);
  box(g, 0.76, 1.08, depth / 2 + 0.05, 0.12, 2.25, 0.2, mats.trim);
  box(g, 0, 2.22, depth / 2 + 0.05, 1.65, 0.12, 0.2, mats.trim);
  for (const wx of [-width * 0.32, width * 0.32]) {
    box(g, wx, 2.25, depth / 2 + 0.04, 1.15, 1.1, 0.1, mats.darkWood);
    box(g, wx, 2.25, depth / 2 + 0.11, 0.9, 0.85, 0.05, mats.glass);
    box(g, wx, 2.25, depth / 2 + 0.15, 0.05, 0.9, 0.05, mats.trim);
  }
  box(g, 0, 0.2, depth / 2 + 1.1, width * 0.72, 0.25, 2.2, mats.wood);
  const sign = labelSprite(title);
  sign.position.set(0, 3.05, depth / 2 + 0.28); sign.scale.set(4.5, 0.84, 1); g.add(sign);
  g.position.set(x, 0, z);
  townRoot.add(g);
  obstacles.push({ x, z, w: width, d: depth, doorZ: z + depth / 2 + 1.7, doorX: x });
  return { x, z, door: new THREE.Vector3(x, 0, z + depth / 2 + 2.0), group: g, title };
}

function createPerson(shirtMat, hatMat = mats.hat) {
  const g = new THREE.Group();
  const torso = cylinder(g, 0, 1.12, 0, 0.34, 0.42, 0.95, shirtMat, 8);
  sphere(g, 0, 1.82, 0, 0.27, 0.3, 0.26, mats.skin);
  cylinder(g, 0, 2.12, 0, 0.48, 0.48, 0.09, hatMat, 10);
  cylinder(g, 0, 2.26, 0, 0.29, 0.31, 0.25, hatMat, 8);
  const leftArm = cylinder(g, -0.43, 1.22, 0, 0.12, 0.14, 0.76, shirtMat, 7);
  leftArm.rotation.z = -0.18;
  const rightArm = cylinder(g, 0.43, 1.22, 0, 0.12, 0.14, 0.76, shirtMat, 7);
  rightArm.rotation.z = 0.18;
  const leftLeg = cylinder(g, -0.18, 0.42, 0, 0.14, 0.16, 0.78, mats.darkWood, 7);
  const rightLeg = cylinder(g, 0.18, 0.42, 0, 0.14, 0.16, 0.78, mats.darkWood, 7);
  box(g, 0.24, 0.92, -0.34, 0.11, 0.08, 0.62, mats.black);
  const gun = box(g, 0.45, 1.06, -0.47, 0.11, 0.1, 0.58, mats.black);
  gun.rotation.x = -0.1;
  g.userData.limbs = { leftArm, rightArm, leftLeg, rightLeg, torso };
  g.userData.walkPhase = Math.random() * 6;
  return g;
}

function createHorse() {
  const g = new THREE.Group();
  sphere(g, 0, 1.22, 0, 0.72, 0.55, 1.15, mats.horse);
  const neck = cylinder(g, 0, 1.77, -0.72, 0.26, 0.42, 1.05, mats.horse, 7);
  neck.rotation.x = -0.52;
  sphere(g, 0, 2.15, -1.08, 0.34, 0.33, 0.48, mats.horse);
  sphere(g, -0.18, 2.03, -1.42, 0.08, 0.07, 0.08, mats.black);
  sphere(g, 0.18, 2.03, -1.42, 0.08, 0.07, 0.08, mats.black);
  sphere(g, 0, 1.98, -1.58, 0.13, 0.11, 0.16, mats.black);
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.75), mats.darkWood);
  mane.position.set(0, 2.0, -0.7); mane.rotation.x = -0.55; g.add(mane);
  const tail = cylinder(g, 0, 1.15, 1.08, 0.1, 0.06, 0.8, mats.darkWood, 6);
  tail.rotation.x = -0.6;
  const legs = [];
  for (const x of [-0.42, 0.42]) for (const z of [-0.75, 0.75]) {
    const pivot = new THREE.Group(); pivot.position.set(x, 1.0, z);
    cylinder(pivot, 0, -0.48, 0, 0.12, 0.09, 0.95, mats.horse, 6);
    g.add(pivot); legs.push(pivot);
  }
  box(g, 0, 1.78, 0.05, 0.72, 0.18, 0.75, mats.darkWood);
  g.userData.legs = legs;
  return g;
}

function createDeer() {
  const g = new THREE.Group();
  sphere(g, 0, 1.0, 0, 0.65, 0.43, 0.95, mats.deer);
  const neck = cylinder(g, 0, 1.35, -0.62, 0.18, 0.28, 0.82, mats.deer, 7);
  neck.rotation.x = -0.42;
  sphere(g, 0, 1.72, -0.94, 0.25, 0.22, 0.32, mats.deer);
  const antlerMat = new THREE.MeshStandardMaterial({ color: 0x6b5034 });
  for (const side of [-1, 1]) {
    const antler = cylinder(g, side * 0.18, 2.0, -0.96, 0.035, 0.04, 0.52, antlerMat, 5);
    antler.rotation.z = side * -0.55;
    const branch = cylinder(g, side * 0.32, 2.12, -0.98, 0.025, 0.03, 0.28, antlerMat, 5);
    branch.rotation.z = side * 0.9;
  }
  const legs = [];
  for (const x of [-0.38, 0.38]) for (const z of [-0.62, 0.62]) {
    const leg = cylinder(g, x, 0.48, z, 0.075, 0.09, 0.85, mats.darkWood, 6);
    legs.push(leg);
  }
  g.userData.legs = legs;
  return g;
}

makeGround();
for (let i = 0; i < 35; i++) {
  const x = Math.sin(i * 12.7) * 105;
  const z = Math.cos(i * 7.7) * 105;
  if (Math.abs(x) < 29 && Math.abs(z) < 25) continue;
  if (i % 4 === 0) makeTree(x, z);
  else makeCactus(x, z, 0.65 + (i % 5) * 0.12);
}

const saloon = createBuilding(-14, -14, 12, 8, 'THE DUSTY SPUR', { wall: 0x8e5c39, roof: 0x4a3025 });
const sheriffOffice = createBuilding(0, -14, 9, 7, 'SHERIFF', { wall: 0x98764c });
const store = createBuilding(14, -14, 10, 7, 'GENERAL STORE', { wall: 0xa17d4e });
const hotel = createBuilding(-14, 12, 10, 7, 'WAYFARER HOTEL', { wall: 0x82563b });
const stable = createBuilding(14, 12, 12, 9, 'LIVERY & STABLE', { wall: 0x79553a, roof: 0x4c3528 });

const state = {
  location: 'town',
  player: new THREE.Vector3(0, 0, 5),
  yaw: 0,
  money: 25, health: 100, ammo: 6, rep: 0, day: 1,
  mounted: false, horse: null, horsePosition: new THREE.Vector3(17, 0, 15),
  whiskey: 0, bountyAccepted: false, bountyDone: false,
  bandit: null, banditAlive: false, pokerWins: 0, musicOn: false,
  lastShot: 0
};
const player = createPerson(mats.player);
townRoot.add(player);
state.horse = createHorse();
state.horse.position.copy(state.horsePosition);
townRoot.add(state.horse);

const npcs = [];
function addNpc(name, type, x, z, shirt = 0xb59a74) {
  const model = createPerson(new THREE.MeshStandardMaterial({ color: shirt, roughness: 0.9 }));
  model.position.set(x, 0, z); townRoot.add(model);
  npcs.push({ name, type, position: new THREE.Vector3(x, 0, z), model });
}
addNpc('SHERIFF HAYES', 'sheriff', 0, -8.8, 0xc4b18d);
addNpc('MR. WELLS', 'shop', 14, -8.9, 0xc49a65);
addNpc('ELI', 'hotel', -14, 17.5, 0xafa08a);
addNpc('TOM', 'stable', 14, 18.0, 0xb77f52);

const horseSpot = stable.door.clone().add(new THREE.Vector3(4, 0, 0));
state.horsePosition.copy(horseSpot);
state.horse.position.copy(horseSpot);

const deerList = [];
for (let i = 0; i < 20; i++) {
  const angle = i * 2.399;
  const radius = 28 + (i % 6) * 7;
  const x = Math.cos(angle) * radius + (i % 3) * 3;
  const z = Math.sin(angle) * radius - 10;
  if (Math.abs(x) < 23 && Math.abs(z) < 24) continue;
  const model = createDeer();
  model.position.set(x, 0, z);
  model.rotation.y = angle;
  townRoot.add(model);
  const deer = { model, alive: true, x, z, dir: angle + 1.1, timer: 1 + (i % 4), death: 0 };
  model.traverse(o => { o.userData.deer = deer; });
  deerList.push(deer);
}

const saloonFloor = new THREE.Mesh(new THREE.PlaneGeometry(22, 20), new THREE.MeshStandardMaterial({ color: 0x704a2f, roughness: 1 }));
saloonFloor.rotation.x = -Math.PI / 2; saloonFloor.position.y = 0.01; saloonRoot.add(saloonFloor);
box(saloonRoot, 0, 5.0, -9.6, 22, 0.4, 0.5, mats.darkWood);
box(saloonRoot, -10.8, 2.5, 0, 0.4, 5, 20, mats.wood);
box(saloonRoot, 10.8, 2.5, 0, 0.4, 5, 20, mats.wood);
box(saloonRoot, -5.4, 2.5, -9.6, 11, 5, 0.4, mats.wood);
box(saloonRoot, 5.4, 2.5, -9.6, 11, 5, 0.4, mats.wood);
box(saloonRoot, 0, 5.0, 0, 22, 0.4, 20, mats.darkWood);
for (let i = 0; i < 8; i++) {
  box(saloonRoot, -8.8 + i * 2.5, 4.9, -9.1, 0.12, 0.12, 0.12, mats.gold);
}
box(saloonRoot, 0, 1.1, -6.6, 11, 0.35, 1.5, mats.darkWood);
box(saloonRoot, 0, 1.38, -6.6, 11.3, 0.18, 1.65, mats.trim);
for (let i = 0; i < 13; i++) {
  const bottle = cylinder(saloonRoot, -4.8 + i * 0.8, 1.72, -6.8, 0.11, 0.13, 0.55, [mats.green, mats.gold, mats.glass][i % 3], 7);
  bottle.rotation.z = (i % 2 ? 0.08 : -0.08);
}
for (const x of [-7, 7]) {
  box(saloonRoot, x, 0.7, -2.0, 2.8, 0.22, 2.8, mats.wood);
  cylinder(saloonRoot, x, 0.35, -2.0, 0.12, 0.14, 0.6, mats.darkWood, 7);
}
for (const x of [-4.8, 0, 4.8]) {
  const table = cylinder(saloonRoot, x, 1.05, 1.6, 1.15, 1.2, 0.18, mats.wood, 10);
  cylinder(saloonRoot, x, 0.5, 1.6, 0.16, 0.2, 1.0, mats.darkWood, 7);
  for (const dx of [-1.3, 1.3]) {
    box(saloonRoot, x + dx, 0.65, 1.6, 0.45, 0.85, 0.45, mats.darkWood);
    box(saloonRoot, x + dx, 1.1, 1.6, 0.55, 0.12, 0.55, mats.wood);
  }
}
const cardObjects = [];
const cardMat = new THREE.MeshStandardMaterial({ color: 0xe6d8b7, roughness: 0.7 });
for (let i = 0; i < 3; i++) {
  const card = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.035, 0.82), cardMat);
  card.position.set(-0.75 + i * 0.75, 1.17, 1.6);
  card.rotation.y = -0.6 + i * 0.6;
  saloonRoot.add(card); cardObjects.push(card);
}
const piano = new THREE.Group();
box(piano, 0, 0.75, 0, 2.1, 1.4, 0.8, mats.darkWood);
box(piano, 0, 1.48, 0.08, 2.05, 0.12, 0.82, mats.wood);
for (let i = 0; i < 12; i++) box(piano, -0.85 + i * 0.155, 1.57, 0.5, 0.14, 0.08, 0.42, i % 7 === 0 ? mats.black : cardMat);
piano.position.set(7.8, 0, -5.5); saloonRoot.add(piano);
const bartenderModel = createPerson(new THREE.MeshStandardMaterial({ color: 0x9c4835 }));
bartenderModel.position.set(0, 0, -4.8); saloonRoot.add(bartenderModel);
const pokerPlayerA = createPerson(new THREE.MeshStandardMaterial({ color: 0x6c7751 }));
pokerPlayerA.position.set(-4.8, 0, 1.6); saloonRoot.add(pokerPlayerA);
const pokerPlayerB = createPerson(new THREE.MeshStandardMaterial({ color: 0x8a6b4b }));
pokerPlayerB.position.set(4.8, 0, 1.6); saloonRoot.add(pokerPlayerB);
const pianist = createPerson(new THREE.MeshStandardMaterial({ color: 0x4f6174 }));
pianist.position.set(7.5, 0, -3.6); saloonRoot.add(pianist);
const interiorLabel = labelSprite('THE DUSTY SPUR');
interiorLabel.position.set(0, 3.85, -9.0); interiorLabel.scale.set(7, 1.25, 1); saloonRoot.add(interiorLabel);
const doorLabel = labelSprite('EXIT  ·  E');
doorLabel.position.set(0, 2.5, 8.7); doorLabel.scale.set(2.5, 0.55, 1); saloonRoot.add(doorLabel);

const playerStart = state.player.clone();
const cameraTarget = new THREE.Vector3();
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();
const screenCenter = new THREE.Vector2(0, 0);
const keys = {};
let nearest = null;
let toastLife = 0;
let musicTimer = null;
let audio = null;
let pianoStep = 0;
let lastInteract = 0;
const pianoNotes = [392, 440, 523.25, 440, 349.23, 392, 329.63, 293.66, 349.23, 392, 440, 349.23];

function updateHud() {
  $('money').textContent = state.money;
  $('health').textContent = state.health;
  $('ammo').textContent = state.ammo;
  $('rep').textContent = state.rep;
  $('day').textContent = state.day;
}
function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('show');
  toastLife = 2.5;
}
function showDialog(title, body, buttons, extra = '') {
  $('dialog-title').textContent = title;
  $('dialog-text').textContent = body;
  $('dialog-extra').innerHTML = extra;
  const actions = $('dialog-actions');
  actions.innerHTML = '';
  buttons.forEach(item => {
    const b = document.createElement('button');
    b.textContent = item.label;
    if (item.secondary) b.className = 'secondary';
    b.addEventListener('click', () => {
      if (item.action) item.action();
      if (item.close !== false) hideDialog();
    });
    actions.appendChild(b);
  });
  $('dialog').classList.add('open');
}
function hideDialog() {
  $('dialog').classList.remove('open');
  $('dialog-extra').innerHTML = '';
}
function distanceXZ(a, b) {
  return Math.hypot(a.x - b.x, a.z - b.z);
}
function currentInteractables() {
  if (state.location === 'saloon') {
    return [
      { type: 'bartender', name: 'MABEL', position: new THREE.Vector3(0, 0, -4.8) },
      { type: 'poker', name: 'POKER TABLE', position: new THREE.Vector3(0, 0, 1.6) },
      { type: 'piano', name: 'PIANO PLAYER', position: new THREE.Vector3(7.5, 0, -3.6) },
      { type: 'exit', name: 'EXIT', position: new THREE.Vector3(0, 0, 8.0) }
    ];
  }
  const list = npcs.map(n => ({ type: n.type, name: n.name, position: n.position }));
  list.push({ type: 'saloonDoor', name: 'THE DUSTY SPUR', position: saloon.door });
  if (!state.mounted) list.push({ type: 'horse', name: 'YOUR HORSE', position: state.horse.position });
  return list;
}
function findNearest() {
  const list = currentInteractables();
  let best = null;
  let bestDistance = 2.9;
  for (const item of list) {
    const d = distanceXZ(state.player, item.position);
    if (d < bestDistance) { bestDistance = d; best = item; }
  }
  return best;
}
function enterSaloon() {
  state.location = 'saloon';
  townRoot.visible = false;
  saloonRoot.visible = true;
  state.player.set(0, 0, 6.4);
  state.yaw = 0;
  townRoot.remove(player); saloonRoot.add(player);
  $('place').textContent = 'THE DUSTY SPUR  ·  INSIDE';
  toast('The saloon doors swing shut behind you.');
}
function exitSaloon() {
  state.location = 'town';
  saloonRoot.visible = false;
  townRoot.visible = true;
  saloonRoot.remove(player); townRoot.add(player);
  state.player.copy(saloon.door).add(new THREE.Vector3(0, 0, 1.5));
  state.yaw = 0;
  $('place').textContent = 'DRY CREEK  ·  NEW AUSTIN';
  toast('You step back into the dusty street.');
}
function toggleHorse() {
  state.mounted = !state.mounted;
  if (state.mounted) {
    state.horse.position.copy(state.player);
    state.horse.rotation.y = state.yaw;
    toast('You swung into the saddle. Ride on, partner.');
  } else {
    state.player.x += 1.2;
    state.horse.position.copy(state.player).add(new THREE.Vector3(-1.2, 0, 0));
    toast('You dismounted.');
  }
}
function playPoker() {
  if (state.money < 10) { toast('You need $10 to sit in.'); return; }
  state.money -= 10;
  const win = Math.random() > 0.48;
  if (win) { state.money += 24; state.pokerWins++; }
  updateHud();
  const faces = win ? ['A♠', 'K♦', 'A♥'] : ['4♣', '8♦', '2♠'];
  const cards = '<div class="cards">' + faces.map((face, i) => '<div class="playing-card" style="animation-delay:' + (i * 130) + 'ms"><span>' + face + '</span></div>').join('') + '</div>';
  setTimeout(() => showDialog('THE POKER HAND', win ? 'A fine hand, stranger. You collect $24 and the table goes quiet.' : 'The river card breaks your luck. You lose the $10 ante.', [
    { label: 'Back to the saloon', secondary: true }
  ], cards), 160);
}
function interact() {
  if (performance.now() - lastInteract < 280) return;
  lastInteract = performance.now();
  nearest = findNearest();
  if (!nearest) { toast('Nothing close enough to interact with.'); return; }
  switch (nearest.type) {
    case 'saloonDoor': enterSaloon(); break;
    case 'exit': exitSaloon(); break;
    case 'horse': toggleHorse(); break;
    case 'bartender':
      showDialog('MABEL · THE BARTENDER', 'The piano is playing, the whiskey is flowing, and nobody asks where you came from.', [
        { label: 'Whiskey — $5', action: () => {
          if (state.money >= 5) { state.money -= 5; state.whiskey++; state.health = Math.min(100, state.health + 15); updateHud(); toast('A strong drink. You feel better.'); }
          else toast('Not enough cash.');
        }},
        { label: 'Ask about the town', action: () => toast('Mabel: Keep your eyes open east of town. Silas Reed is trouble.') },
        { label: 'Leave', secondary: true }
      ]);
      break;
    case 'poker':
      showDialog('THE POKER TABLE', 'Two locals make room. The ante is $10. Are you feeling lucky?', [
        { label: 'Play a hand — $10', action: playPoker },
        { label: 'Not now', secondary: true }
      ]);
      break;
    case 'piano':
      showDialog('THE PIANO PLAYER', 'Old Jonah knows every tune from Amarillo to Abilene. The music is better with a little company.', [
        { label: state.musicOn ? 'Stop the music' : 'Play live piano', action: toggleMusic },
        { label: 'Leave', secondary: true }
      ]);
      break;
    case 'sheriff':
      showDialog('SHERIFF HAYES', state.bountyDone ? 'Silas Reed will trouble this county no more. You have earned your reputation.' : state.bountyAccepted ? 'Silas was last seen east of town, near the red rocks. Bring him in.' : 'A wanted outlaw named Silas Reed has a price on his head. Find him east of Dry Creek. The county pays $50.', [
        { label: state.bountyAccepted ? 'Check the bounty' : 'Accept bounty', action: () => {
          if (state.bountyDone) { toast('That bounty is already complete.'); return; }
          if (!state.bountyAccepted) spawnBandit();
          else toast('Look east, beyond the trail and red rocks.');
        }},
        { label: 'Leave', secondary: true }
      ]);
      break;
    case 'shop':
      showDialog('WELLS GENERAL STORE', 'Ammunition, food and the odd thing a traveler needs. Cash only.', [
        { label: '6 bullets — $8', action: () => { if (state.money >= 8) { state.money -= 8; state.ammo += 6; updateHud(); toast('Ammo restocked.'); } else toast('Not enough cash.'); }},
        { label: 'A hot meal — $7', action: () => { if (state.money >= 7) { state.money -= 7; state.health = Math.min(100, state.health + 35); updateHud(); toast('Health restored.'); } else toast('Not enough cash.'); }},
        { label: 'Leave', secondary: true }
      ]);
      break;
    case 'hotel':
      showDialog('THE WAYFARER HOTEL', 'A real bed, clean sheets and a roof that does not leak. Luxury on the frontier.', [
        { label: 'Rest until morning — $10', action: () => { if (state.money >= 10) { state.money -= 10; state.health = 100; state.day++; updateHud(); toast('A new day begins.'); } else toast('Not enough cash.'); }},
        { label: 'Leave', secondary: true }
      ]);
      break;
    case 'stable':
      showDialog('LIVERY & STABLE', 'Tom keeps the horses watered and the tack in good shape.', [
        { label: state.mounted ? 'Dismount' : 'Saddle up', action: toggleHorse },
        { label: 'Leave', secondary: true }
      ]);
      break;
  }
}

function spawnBandit() {
  if (state.bountyAccepted || state.bountyDone) return;
  state.bountyAccepted = true;
  state.banditAlive = true;
  const model = createPerson(new THREE.MeshStandardMaterial({ color: 0x392b27 }));
  model.position.set(43, 0, -34);
  model.rotation.y = Math.PI;
  townRoot.add(model);
  state.bandit = { model, position: new THREE.Vector3(43, 0, -34) };
  toast('Bounty accepted: Silas Reed is east of town.');
}
function setMusic(on) {
  state.musicOn = on;
  $('sound').textContent = on ? '♫ PIANO ON' : '♫ PIANO OFF';
  if (!on) {
    if (musicTimer) clearInterval(musicTimer);
    musicTimer = null;
    return;
  }
  if (!audio) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audio = new AudioCtx();
  }
  if (!audio) { state.musicOn = false; $('sound').textContent = '♫ NO AUDIO'; return; }
  audio.resume();
  if (musicTimer) clearInterval(musicTimer);
  musicTimer = setInterval(() => {
    if (!state.musicOn || !audio) return;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.value = pianoNotes[pianoStep++ % pianoNotes.length];
    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, audio.currentTime + 0.035);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.48);
    osc.connect(gain); gain.connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + 0.5);
  }, 560);
}
function toggleMusic() { setMusic(!state.musicOn); }
function shoot() {
  if ($('dialog').classList.contains('open') || state.location !== 'town') return;
  if (state.ammo <= 0) { toast('Out of bullets. Visit Wells General Store.'); return; }
  const now = performance.now();
  if (now - state.lastShot < 260) return;
  state.lastShot = now;
  state.ammo--; updateHud();
  raycaster.setFromCamera(screenCenter, camera);
  const targets = deerList.filter(d => d.alive).map(d => d.model);
  if (state.banditAlive && state.bandit) targets.push(state.bandit.model);
  const hits = raycaster.intersectObjects(targets, true);
  let end = raycaster.ray.origin.clone().add(raycaster.ray.direction.clone().multiplyScalar(65));
  if (hits.length) {
    end = hits[0].point.clone();
    let obj = hits[0].object;
    let deer = null;
    while (obj) { if (obj.userData.deer) { deer = obj.userData.deer; break; } obj = obj.parent; }
    if (deer && deer.alive) {
      deer.alive = false;
      deer.death = 0;
      state.money += 4;
      updateHud();
      toast('Direct hit! The deer is down. Pelt sold for $4.');
    } else if (state.banditAlive && state.bandit && hits[0].object.parent) {
      let hitBandit = false;
      let p = hits[0].object;
      while (p) { if (p === state.bandit.model) { hitBandit = true; break; } p = p.parent; }
      if (hitBandit) {
        state.banditAlive = false;
        state.bountyDone = true;
        state.money += 50; state.rep += 10; updateHud();
        state.bandit.model.rotation.z = Math.PI / 2;
        toast('Silas Reed is down. Sheriff reward: $50!');
      }
    }
  }
  const start = state.player.clone().add(new THREE.Vector3(0, state.mounted ? 2.0 : 1.55, 0));
  const lineGeom = new THREE.BufferGeometry().setFromPoints([start, end]);
  const line = new THREE.Line(lineGeom, new THREE.LineBasicMaterial({ color: 0xffdf9b, transparent: true, opacity: 0.9 }));
  scene.add(line);
  setTimeout(() => { scene.remove(line); line.geometry.dispose(); line.material.dispose(); }, 120);
}
function blocked(x, z) {
  for (const o of obstacles) {
    const insideX = Math.abs(x - o.x) < o.w / 2 + 0.35;
    const insideZ = Math.abs(z - o.z) < o.d / 2 + 0.35;
    const atDoor = Math.abs(x - o.doorX) < 1.15 && z > o.z - o.d / 2 - 0.8 && z < o.doorZ + 0.8;
    if (insideX && insideZ && !atDoor) return true;
  }
  return false;
}
function updatePlayer(dt) {
  if ($('dialog').classList.contains('open')) return;
  if (state.location === 'saloon') {
    let f = 0, s = 0;
    if (keys.KeyW || keys.ArrowUp) f += 1;
    if (keys.KeyS || keys.ArrowDown) f -= 1;
    if (keys.KeyA || keys.ArrowLeft) s -= 1;
    if (keys.KeyD || keys.ArrowRight) s += 1;
    const v = new THREE.Vector3(s, 0, -f);
    if (v.lengthSq()) {
      v.normalize().multiplyScalar(4.2 * dt);
      const nx = THREE.MathUtils.clamp(state.player.x + v.x, -9.4, 9.4);
      const nz = THREE.MathUtils.clamp(state.player.z + v.z, -8.7, 8.5);
      state.player.set(nx, 0, nz);
    }
    return;
  }
  let forwardInput = 0, sideInput = 0;
  if (keys.KeyW || keys.ArrowUp) forwardInput += 1;
  if (keys.KeyS || keys.ArrowDown) forwardInput -= 1;
  if (keys.KeyA || keys.ArrowLeft) sideInput -= 1;
  if (keys.KeyD || keys.ArrowRight) sideInput += 1;
  const forward = new THREE.Vector3(-Math.sin(state.yaw), 0, -Math.cos(state.yaw));
  const right = new THREE.Vector3(Math.cos(state.yaw), 0, -Math.sin(state.yaw));
  const velocity = forward.multiplyScalar(forwardInput).add(right.multiplyScalar(sideInput));
  if (velocity.lengthSq() > 0) {
    velocity.normalize();
    const speed = (state.mounted ? 10.5 : 5.1) * (keys.ShiftLeft || keys.ShiftRight ? 1.45 : 1);
    velocity.multiplyScalar(speed * dt);
    const nx = state.player.x + velocity.x;
    const nz = state.player.z + velocity.z;
    if (!blocked(nx, state.player.z)) state.player.x = nx;
    if (!blocked(state.player.x, nz)) state.player.z = nz;
    state.player.x = THREE.MathUtils.clamp(state.player.x, -135, 135);
    state.player.z = THREE.MathUtils.clamp(state.player.z, -135, 135);
    state.player.rotation = Math.atan2(velocity.x, velocity.z);
  }
  if (state.mounted) {
    state.horse.position.copy(state.player);
    state.horse.rotation.y = state.player.rotation || state.yaw;
  }
}
function updateCamera(dt) {
  const followDistance = state.location === 'saloon' ? 9.5 : 7.6;
  const height = state.location === 'saloon' ? 5.0 : 4.3;
  const desired = new THREE.Vector3(
    state.player.x + Math.sin(state.yaw) * followDistance,
    state.player.y + height,
    state.player.z + Math.cos(state.yaw) * followDistance
  );
  camera.position.lerp(desired, 1 - Math.exp(-7 * dt));
  cameraTarget.set(
    state.player.x - Math.sin(state.yaw) * 9,
    state.player.y + 1.35,
    state.player.z - Math.cos(state.yaw) * 9
  );
  camera.lookAt(cameraTarget);
}
function animatePeople(t) {
  const all = npcs.map(n => n.model).concat([bartenderModel, pokerPlayerA, pokerPlayerB, pianist]);
  all.forEach((p, i) => {
    if (!p || !p.userData.limbs) return;
    const phase = t * 1.7 + i * 1.7;
    p.userData.limbs.leftArm.rotation.x = Math.sin(phase) * 0.08;
    p.userData.limbs.rightArm.rotation.x = Math.cos(phase) * 0.08;
  });
  if (state.location === 'saloon' && state.musicOn) {
    pianist.userData.limbs.leftArm.rotation.x = Math.sin(t * 8) * 0.45;
    pianist.userData.limbs.rightArm.rotation.x = Math.cos(t * 8) * 0.45;
    cardObjects.forEach((card, i) => { card.rotation.z = Math.sin(t * 3 + i) * 0.04; });
  }
}
function animateAnimals(dt, t) {
  deerList.forEach((d, i) => {
    if (d.alive) {
      d.timer -= dt;
      if (d.timer <= 0) { d.dir += (Math.random() - 0.5) * 2.2; d.timer = 1.5 + Math.random() * 3; }
      d.model.position.x += Math.sin(d.dir) * dt * 0.8;
      d.model.position.z += Math.cos(d.dir) * dt * 0.8;
      d.model.rotation.y = Math.atan2(Math.sin(d.dir), Math.cos(d.dir));
      d.model.userData.legs.forEach((leg, j) => { leg.rotation.x = Math.sin(t * 6 + j + i) * 0.12; });
    } else if (d.death < 0.42) {
      d.death += dt;
      d.model.rotation.z = (d.death / 0.42) * (d.model.position.x > state.player.x ? 1 : -1) * 1.25;
      d.model.position.y = Math.max(0, 0.15 - d.death * 0.35);
    }
  });
  if (!state.mounted) state.horse.userData.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(t * 2.5 + i * Math.PI) * 0.04; });
  else state.horse.userData.legs.forEach((leg, i) => { leg.rotation.x = Math.sin(t * 10 + i * Math.PI) * 0.48; });
}
function renderPrompt() {
  nearest = findNearest();
  if (nearest) {
    $('prompt').textContent = 'E  ·  ' + nearest.name;
    $('prompt').classList.add('visible');
  } else $('prompt').classList.remove('visible');
}
function frame() {
  const dt = Math.min(clock.getDelta(), 0.04);
  const elapsed = clock.elapsedTime;
  updatePlayer(dt);
  updateCamera(dt);
  animateAnimals(dt, elapsed);
  animatePeople(elapsed);
  renderPrompt();
  if (toastLife > 0) {
    toastLife -= dt;
    if (toastLife <= 0) $('toast').classList.remove('show');
  }
  player.position.copy(state.player);
  player.rotation.y = state.player.rotation || state.yaw;
  if (state.mounted) player.position.y = 1.55;
  else player.position.y = 0;
  if (state.location === 'saloon') {
    player.position.y = 0;
    player.rotation.y = Math.PI;
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
}
window.addEventListener('resize', onResize);
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyE' && !e.repeat) interact();
  if (e.code === 'Escape') hideDialog();
});
window.addEventListener('keyup', e => { keys[e.code] = false; });
canvas.addEventListener('click', () => {
  if (!document.pointerLockElement && state.location === 'town') canvas.requestPointerLock?.();
  if (audio && audio.state === 'suspended') audio.resume();
  shoot();
});
document.addEventListener('mousemove', (e) => {
  if (document.pointerLockElement === canvas && state.location === 'town') state.yaw -= e.movementX * 0.0025;
});
$('sound').addEventListener('click', () => toggleMusic());
$('close-dialog').addEventListener('click', hideDialog);
window.addEventListener('blur', () => { Object.keys(keys).forEach(k => keys[k] = false); });
if (new URLSearchParams(window.location.search).has('e2e')) {
  window.__dustAndFreedomTest = {
    snapshot: () => ({
      location: state.location,
      mounted: state.mounted,
      money: state.money,
      ammo: state.ammo,
      deerAlive: deerList.filter(d => d.alive).length,
      player: { x: state.player.x, z: state.player.z },
      townVisible: townRoot.visible,
      saloonVisible: saloonRoot.visible,
      playerInSaloon: player.parent === saloonRoot,
      webgl: renderer.getContext().getParameter(renderer.getContext().VERSION)
    }),
    teleport: (x, z) => {
      state.player.set(x, 0, z);
      updateCamera(1 / 60);
    },
    interact,
    shoot
  };
}
updateHud();
updateCamera(1);
requestAnimationFrame(frame);
