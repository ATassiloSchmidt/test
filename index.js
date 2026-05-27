import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ─── Scene Setup ───────────────────────────────────────────────────────────────
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0e1a);
scene.fog = new THREE.Fog(0x0a0e1a, 60, 150);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 500);
camera.position.set(0, 12, 40);
camera.lookAt(0, 3, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('root').appendChild(renderer.domElement);

// ─── Lights ───────────────────────────────────────────────────────────────────
const ambient = new THREE.AmbientLight(0x1a2a4a, 1.5);
scene.add(ambient);

const sunLight = new THREE.DirectionalLight(0xffeedd, 1.2);
sunLight.position.set(20, 40, 10);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 1;
sunLight.shadow.camera.far = 120;
sunLight.shadow.camera.left = -60;
sunLight.shadow.camera.right = 60;
sunLight.shadow.camera.top = 40;
sunLight.shadow.camera.bottom = -40;
sunLight.shadow.bias = -0.001;
scene.add(sunLight);

// Orange security floodlight
const floodLight = new THREE.SpotLight(0xff6600, 3, 40, Math.PI / 5, 0.5, 1.5);
floodLight.position.set(-8, 14, 5);
floodLight.castShadow = true;
scene.add(floodLight);
const floodTarget = new THREE.Object3D();
floodTarget.position.set(0, 0, 5);
scene.add(floodTarget);
floodLight.target = floodTarget;

// Scan beam light (green)
const scanLight = new THREE.SpotLight(0x00ff88, 0, 30, Math.PI / 18, 0.2, 2);
scanLight.position.set(-8, 12, 6);
scene.add(scanLight);
const scanTarget = new THREE.Object3D();
scene.add(scanTarget);
scanLight.target = scanTarget;

// ─── Ground / Yard ────────────────────────────────────────────────────────────
const groundGeo = new THREE.PlaneGeometry(200, 200);
const groundMat = new THREE.MeshLambertMaterial({ color: 0x1a1f2e });
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.name = 'ground';
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Road markings
function makeLine(x, z, w, d, color = 0xffffff) {
  const geo = new THREE.PlaneGeometry(w, d);
  const mat = new THREE.MeshLambertMaterial({ color });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.01, z);
  scene.add(m);
}
// Road surface
const roadGeo = new THREE.PlaneGeometry(12, 200);
const roadMat = new THREE.MeshLambertMaterial({ color: 0x282c3a });
const road = new THREE.Mesh(roadGeo, roadMat);
road.name = 'road';
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0.005, 0);
road.receiveShadow = true;
scene.add(road);

// Dashed center line
for (let i = -80; i < 80; i += 6) makeLine(0, i, 0.15, 3, 0xffcc00);
// Road edges
makeLine(-5.8, 0, 0.1, 160, 0xffffff);
makeLine(5.8, 0, 0.1, 160, 0xffffff);

// ─── Yard Markings ────────────────────────────────────────────────────────────
// Parking bays
for (let i = 0; i < 4; i++) {
  makeLine(15 + i * 8, -10, 0.15, 14, 0xffffff);
  makeLine(10 + i * 8, -16.9, 6, 0.12, 0xffffff);
}
// Yard floor tarmac
const yardGeo = new THREE.PlaneGeometry(60, 40);
const yardMat = new THREE.MeshLambertMaterial({ color: 0x1e2330 });
const yardMesh = new THREE.Mesh(yardGeo, yardMat);
yardMesh.name = 'yard';
yardMesh.rotation.x = -Math.PI / 2;
yardMesh.position.set(20, 0.003, -10);
yardMesh.receiveShadow = true;
scene.add(yardMesh);

// ─── Gate / Gantry ────────────────────────────────────────────────────────────
const gantryMat = new THREE.MeshLambertMaterial({ color: 0x3a4055 });
const gatePosts = [
  { x: -7, z: 4 }, { x: 7, z: 4 }
];
gatePosts.forEach((p, i) => {
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 10, 0.5), gantryMat);
  post.name = `gatePost${i}`;
  post.position.set(p.x, 5, p.z);
  post.castShadow = true;
  scene.add(post);
});
const beam = new THREE.Mesh(new THREE.BoxGeometry(15, 0.5, 0.5), gantryMat);
beam.name = 'gantryBeam';
beam.position.set(0, 10, 4);
beam.castShadow = true;
scene.add(beam);

// Gate barrier arm
const barrier = new THREE.Mesh(new THREE.BoxGeometry(6, 0.2, 0.2), new THREE.MeshLambertMaterial({ color: 0xff3300 }));
barrier.name = 'barrierArm';
barrier.position.set(-4, 6, 4);
scene.add(barrier);

// ─── Security Camera ──────────────────────────────────────────────────────────
const camGroup = new THREE.Group();
camGroup.name = 'secCamera';

// Pole
const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 10, 8), new THREE.MeshLambertMaterial({ color: 0x555f70 }));
pole.name = 'camPole';
pole.position.set(0, 5, 0);
camGroup.add(pole);

// Mount arm
const arm = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.2, 0.2), new THREE.MeshLambertMaterial({ color: 0x444e5e }));
arm.name = 'camArm';
arm.position.set(-1, 10.1, 0);
camGroup.add(arm);

// Camera body
const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.5, 1.2), new THREE.MeshLambertMaterial({ color: 0x2a2e3e }));
camBody.name = 'camBody';
camBody.position.set(-2.3, 10.1, 0);
camGroup.add(camBody);

// Lens
const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.3, 12), new THREE.MeshLambertMaterial({ color: 0x111522 }));
lens.name = 'camLens';
lens.rotation.x = Math.PI / 2;
lens.position.set(-2.3, 10.1, -0.7);
camGroup.add(lens);

// Lens glass
const lensGlass = new THREE.Mesh(new THREE.CircleGeometry(0.15, 12), new THREE.MeshLambertMaterial({ color: 0x00aaff, emissive: 0x0055aa }));
lensGlass.name = 'camLensGlass';
lensGlass.rotation.x = Math.PI / 2;
lensGlass.position.set(-2.3, 10.1, -0.86);
camGroup.add(lensGlass);

// Red LED
const led = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshLambertMaterial({ color: 0xff0000, emissive: 0xff0000 }));
led.name = 'camLed';
led.position.set(-2.6, 10.35, -0.3);
camGroup.add(led);

camGroup.position.set(-8, 0, 6);
camGroup.rotation.y = Math.PI / 6;
scene.add(camGroup);

// Scan beam cone
const coneGeo = new THREE.ConeGeometry(0.05, 15, 8, 1, true);
const coneMat = new THREE.MeshLambertMaterial({ color: 0x00ff88, transparent: true, opacity: 0, side: THREE.DoubleSide });
const scanCone = new THREE.Mesh(coneGeo, coneMat);
scanCone.name = 'scanCone';
scanCone.rotation.x = -Math.PI / 2;
scanCone.position.set(-2.3, 10.1, -0.86);
camGroup.add(scanCone);

// ─── Warehouse Building ────────────────────────────────────────────────────────
const buildingMat = new THREE.MeshLambertMaterial({ color: 0x2a3048 });
const building = new THREE.Mesh(new THREE.BoxGeometry(35, 14, 20), buildingMat);
building.name = 'warehouse';
building.position.set(30, 7, -30);
building.castShadow = true;
building.receiveShadow = true;
scene.add(building);

// Roof stripe
const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(35, 0.5, 20.1), new THREE.MeshLambertMaterial({ color: 0x3a4565 }));
roofStripe.name = 'roofStripe';
roofStripe.position.set(30, 14.25, -30);
scene.add(roofStripe);

// Warehouse doors
[-5, 5].forEach((dx, i) => {
  const door = new THREE.Mesh(new THREE.BoxGeometry(4, 7, 0.2), new THREE.MeshLambertMaterial({ color: 0x1a2030 }));
  door.name = `warehouseDoor${i}`;
  door.position.set(30 + dx, 3.5, -20.1);
  scene.add(door);
});

// Warehouse sign strip
const signMat = new THREE.MeshLambertMaterial({ color: 0xff6600, emissive: 0x331100 });
const sign = new THREE.Mesh(new THREE.BoxGeometry(14, 1, 0.3), signMat);
sign.name = 'warehouseSign';
sign.position.set(30, 12, -20.2);
scene.add(sign);

// ─── Lamp Posts ───────────────────────────────────────────────────────────────
[[-15, -5], [15, -5], [-15, -20], [15, -20]].forEach(([x, z], i) => {
  const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 9, 6), new THREE.MeshLambertMaterial({ color: 0x556070 }));
  lp.name = `lampPost${i}`;
  lp.position.set(x, 4.5, z);
  scene.add(lp);
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 0.5), new THREE.MeshLambertMaterial({ color: 0xffeeaa, emissive: 0x887700 }));
  head.name = `lampHead${i}`;
  head.position.set(x, 9.3, z);
  scene.add(head);
  const ptLight = new THREE.PointLight(0xffeeaa, 1.5, 20);
  ptLight.position.set(x, 9, z);
  scene.add(ptLight);
});

// ─── Parked Containers ────────────────────────────────────────────────────────
const containerColors = [0x2255aa, 0xaa3311, 0x117733, 0x887700];
containerColors.forEach((col, i) => {
  const ct = new THREE.Mesh(new THREE.BoxGeometry(9, 3.5, 2.8), new THREE.MeshLambertMaterial({ color: col }));
  ct.name = `parkedContainer${i}`;
  ct.position.set(14 + i * 10, 1.75, -16);
  ct.castShadow = true;
  scene.add(ct);
  // White stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(9, 0.3, 2.82), new THREE.MeshLambertMaterial({ color: 0xffffff }));
  stripe.name = `containerStripe${i}`;
  stripe.position.set(14 + i * 10, 3.05, -16);
  scene.add(stripe);
});

// ─── TRUCK ────────────────────────────────────────────────────────────────────
const truck = new THREE.Group();
truck.name = 'truckGroup';

// Cab body
const cabMat = new THREE.MeshLambertMaterial({ color: 0x1155cc });
const cab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.5, 2.6), cabMat);
cab.name = 'truckCab';
cab.position.set(0, 2.3, 0);
cab.castShadow = true;
truck.add(cab);

// Cab top fairing
const fairing = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.0, 2.5), new THREE.MeshLambertMaterial({ color: 0x0d44aa }));
fairing.name = 'truckFairing';
fairing.position.set(-0.1, 4.3, 0);
fairing.castShadow = true;
truck.add(fairing);

// Windshield
const windshield = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshLambertMaterial({ color: 0x88ccff, transparent: true, opacity: 0.7 }));
windshield.name = 'windshield';
windshield.position.set(1.62, 2.8, 0);
windshield.rotation.y = Math.PI / 2;
truck.add(windshield);

// Front grille
const grille = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.0), new THREE.MeshLambertMaterial({ color: 0x111111 }));
grille.name = 'truckGrille';
grille.position.set(1.62, 1.5, 0);
grille.rotation.y = Math.PI / 2;
truck.add(grille);

// Headlights
[-0.8, 0.8].forEach((z, i) => {
  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.4, 0.6), new THREE.MeshLambertMaterial({ color: 0xffffcc, emissive: 0xaaaa44 }));
  hl.name = `headlight${i}`;
  hl.position.set(1.65, 1.0, z);
  truck.add(hl);
});

// Side mirrors
[-1.35, 1.35].forEach((z, i) => {
  const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.08), new THREE.MeshLambertMaterial({ color: 0x0d44aa }));
  mirror.name = `mirror${i}`;
  mirror.position.set(1.1, 3.3, z);
  truck.add(mirror);
});

// Exhaust stacks
[-0.9, 0.9].forEach((z, i) => {
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.5, 8), new THREE.MeshLambertMaterial({ color: 0x888888 }));
  stack.name = `exhaust${i}`;
  stack.position.set(-1.3, 3.8, z);
  truck.add(stack);
});

// Trailer
const trailerMat = new THREE.MeshLambertMaterial({ color: 0xeeeeee });
const trailer = new THREE.Mesh(new THREE.BoxGeometry(11, 4, 2.6), trailerMat);
trailer.name = 'trailer';
trailer.position.set(-7.5, 3, 0);
trailer.castShadow = true;
truck.add(trailer);

// Trailer top
const trailerTop = new THREE.Mesh(new THREE.BoxGeometry(11, 0.15, 2.62), new THREE.MeshLambertMaterial({ color: 0xdddddd }));
trailerTop.name = 'trailerTop';
trailerTop.position.set(-7.5, 5.08, 0);
truck.add(trailerTop);

// Trailer logo strip
const logoStrip = new THREE.Mesh(new THREE.BoxGeometry(11, 0.7, 0.02), new THREE.MeshLambertMaterial({ color: 0x0033aa, emissive: 0x001144 }));
logoStrip.name = 'logoStrip';
logoStrip.position.set(-7.5, 3.5, 1.32);
truck.add(logoStrip);

// Trailer rear
const rearDoor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4, 2.6), new THREE.MeshLambertMaterial({ color: 0xbbbbbb }));
rearDoor.name = 'rearDoor';
rearDoor.position.set(-13.1, 3, 0);
truck.add(rearDoor);

// Door handle detail
const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.8, 6), new THREE.MeshLambertMaterial({ color: 0x888888 }));
handle.name = 'doorHandle';
handle.rotation.z = Math.PI / 2;
handle.position.set(-13.15, 3, 0.3);
truck.add(handle);

// Container ID label panel
const labelPanel = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.7), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x444444 }));
labelPanel.name = 'labelPanel';
labelPanel.position.set(-9.5, 4.6, 1.33);
truck.add(labelPanel);

// Chassis / undercarriage
const chassis = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.4, 2.0), new THREE.MeshLambertMaterial({ color: 0x333333 }));
chassis.name = 'chassis';
chassis.position.set(-6, 0.9, 0);
truck.add(chassis);

// Wheels (front + rear x2 sets)
const wheelPositions = [
  [1.2, 0.55, 1.5], [1.2, 0.55, -1.5],
  [-5.5, 0.55, 1.5], [-5.5, 0.55, -1.5],
  [-7.5, 0.55, 1.5], [-7.5, 0.55, -1.5],
  [-9.5, 0.55, 1.5], [-9.5, 0.55, -1.5],
];
const wheelGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.5, 16);
const wheelMat = new THREE.MeshLambertMaterial({ color: 0x1a1a1a });
const hubMat = new THREE.MeshLambertMaterial({ color: 0x888888 });
const wheels = [];
wheelPositions.forEach((pos, i) => {
  const wg = new THREE.Group();
  wg.name = `wheelGroup${i}`;
  const w = new THREE.Mesh(wheelGeo, wheelMat);
  w.name = `wheel${i}`;
  w.rotation.x = Math.PI / 2;
  wg.add(w);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.52, 8), hubMat);
  hub.name = `hub${i}`;
  hub.rotation.x = Math.PI / 2;
  wg.add(hub);
  wg.position.set(...pos);
  wg.castShadow = true;
  truck.add(wg);
  wheels.push(wg);
});

// License plate
const plateMat = new THREE.MeshLambertMaterial({ color: 0xffffcc, emissive: 0x333300 });
const plate = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.05), plateMat);
plate.name = 'licensePlate';
plate.position.set(1.66, 0.9, 0);
truck.add(plate);

truck.position.set(0, 0, 85);
truck.rotation.y = Math.PI; // facing toward -Z
scene.add(truck);

// ─── Scan Effect Plane ────────────────────────────────────────────────────────
const scanPlaneGeo = new THREE.PlaneGeometry(15, 10);
const scanPlaneMat = new THREE.MeshBasicMaterial({ color: 0x00ff88, transparent: true, opacity: 0, side: THREE.DoubleSide });
const scanPlane = new THREE.Mesh(scanPlaneGeo, scanPlaneMat);
scanPlane.name = 'scanPlane';
scanPlane.rotation.y = Math.PI / 2;
scanPlane.position.set(0, 4, 5);
scene.add(scanPlane);

// ─── HUD HTML ─────────────────────────────────────────────────────────────────
const hud = document.createElement('div');
hud.id = 'scanHUD';
hud.style.cssText = `
  position: fixed; top: 16px; right: 16px; width: 320px;
  font-family: 'Inter', 'Courier New', monospace;
  font-size: 12px; color: #00ff88;
  background: rgba(5, 12, 22, 0.92);
  border: 1px solid rgba(0,255,136,0.35);
  border-radius: 6px; padding: 14px 16px;
  pointer-events: none; z-index: 9999;
  box-sizing: border-box;
`;
hud.innerHTML = `
  <div style="color:#00ff88;font-size:13px;font-weight:600;letter-spacing:2px;margin-bottom:10px;border-bottom:1px solid rgba(0,255,136,0.2);padding-bottom:6px;">
    ⬡ GATE SECURITY SYSTEM v3.1
  </div>
  <div id="scanStatus" style="color:#ff9900;font-size:11px;letter-spacing:1px;margin-bottom:10px;">
    ● SCANNING ZONE CLEAR — AWAITING VEHICLE
  </div>
  <div id="scanFields"></div>
  <div id="scanBar" style="margin-top:10px;display:none;">
    <div style="color:#888;font-size:10px;margin-bottom:3px;">SCAN PROGRESS</div>
    <div style="background:rgba(0,255,136,0.1);border:1px solid rgba(0,255,136,0.3);border-radius:2px;height:6px;overflow:hidden;">
      <div id="scanBarFill" style="height:100%;width:0%;background:#00ff88;transition:width 0.1s;border-radius:2px;"></div>
    </div>
  </div>
  <div id="scanTimestamp" style="color:#334;font-size:10px;margin-top:10px;"></div>
`;
document.body.appendChild(hud);

// Camera overlay reticle
const reticle = document.createElement('div');
reticle.id = 'reticle';
reticle.style.cssText = `
  position: fixed; bottom: 16px; right: 16px; width: 200px; height: 130px;
  border: 1px solid rgba(0,255,136,0.4);
  background: rgba(5,12,22,0.8);
  border-radius: 4px; z-index: 9999; pointer-events: none;
  overflow: hidden; display: flex; align-items: center; justify-content: center;
  box-sizing: border-box;
`;
reticle.innerHTML = `
  <div style="position:absolute;top:4px;left:6px;font-family:monospace;font-size:9px;color:#00ff88;letter-spacing:1px;">CAM-01 GATE</div>
  <div style="position:absolute;top:4px;right:6px;font-family:monospace;font-size:9px;color:#ff6600;" id="recLight">● REC</div>
  <div id="reticleContent" style="color:rgba(0,255,136,0.2);font-size:22px;">⊕</div>
  <div style="position:absolute;bottom:4px;left:6px;font-family:monospace;font-size:9px;color:#556;" id="camZoom">ZOOM 1.0x</div>
  <div style="position:absolute;bottom:4px;right:6px;font-family:monospace;font-size:9px;color:#556;" id="camFocus">AF</div>
  <div style="position:absolute;top:0;left:0;width:8px;height:8px;border-top:1px solid #00ff88;border-left:1px solid #00ff88;"></div>
  <div style="position:absolute;top:0;right:0;width:8px;height:8px;border-top:1px solid #00ff88;border-right:1px solid #00ff88;"></div>
  <div style="position:absolute;bottom:0;left:0;width:8px;height:8px;border-bottom:1px solid #00ff88;border-left:1px solid #00ff88;"></div>
  <div style="position:absolute;bottom:0;right:0;width:8px;height:8px;border-bottom:1px solid #00ff88;border-right:1px solid #00ff88;"></div>
`;
document.body.appendChild(reticle);

// Info banner at top-left
const infoBanner = document.createElement('div');
infoBanner.style.cssText = `
  position: fixed; top: 16px; left: 16px;
  font-family: monospace; font-size: 11px; color: #556677;
  background: rgba(5,12,22,0.7);
  border: 1px solid rgba(100,120,150,0.2);
  border-radius: 4px; padding: 8px 12px;
  pointer-events: none; z-index: 9999;
  box-sizing: border-box;
`;
infoBanner.innerHTML = `YARD GATE — SECTOR 7<br>AUTOMATED ENTRY SYSTEM<br>24H SURVEILLANCE ACTIVE`;
document.body.appendChild(infoBanner);

// ─── Truck Data ────────────────────────────────────────────────────────────────
const truckData = {
  'LICENSE PLATE':   { value: 'TRK-4821-NL', icon: '🔲', delay: 0 },
  'CONTAINER ID':    { value: 'MSCU 847362-4', icon: '📦', delay: 0.4 },
  'SHIPPING NO.':    { value: 'SHP-2024-08291', icon: '📋', delay: 0.8 },
  'CARRIER':         { value: 'MERIDIAN LOGISTICS', icon: '🚛', delay: 1.2 },
  'DESTINATION':     { value: 'WAREHOUSE ZONE B', icon: '📍', delay: 1.6 },
  'WEIGHT CLASS':    { value: '44T / HEAVY', icon: '⚖️', delay: 2.0 },
  'HAZMAT':          { value: 'NEGATIVE', icon: '☢', delay: 2.3 },
  'CLEARANCE':       { value: 'AUTHORIZED ✓', icon: '✅', delay: 2.7 },
};

// ─── Animation State ──────────────────────────────────────────────────────────
let phase = 'driving';   // driving | scanning | done
let scanProgress = 0;
let scanStarted = false;
let scanTime = 0;
let barrierAngle = 0;
let barrierOpen = false;
let truckStopZ = 5;
let truckStopped = false;
let revealedFields = new Set();
let blinkT = 0;

const clock = new THREE.Clock();

function now() {
  const d = new Date();
  return d.toLocaleString('en-GB', { hour12: false });
}

function revealField(key, data) {
  const fields = document.getElementById('scanFields');
  if (!fields) return;
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;justify-content:space-between;margin-bottom:5px;align-items:center;';
  const labelColor = key === 'CLEARANCE' ? '#00ff88' : key === 'HAZMAT' ? '#ff4444' : '#aabbcc';
  const valColor = key === 'CLEARANCE' ? '#00ff88' : key === 'HAZMAT' ? '#ff4444' : '#ffffff';
  row.innerHTML = `
    <span style="color:#556677;font-size:10px;letter-spacing:1px;">${data.icon} ${key}</span>
    <span style="color:${valColor};font-size:11px;font-weight:600;">${data.value}</span>
  `;
  row.style.opacity = 0;
  row.style.transform = 'translateX(10px)';
  row.style.transition = 'all 0.3s ease';
  fields.appendChild(row);
  setTimeout(() => { row.style.opacity = 1; row.style.transform = 'translateX(0)'; }, 20);
}

// ─── Animate ──────────────────────────────────────────────────────────────────
function animate() {
  const delta = clock.getDelta();
  const elapsed = clock.elapsedTime;
  blinkT += delta;

  // Wheel spin while moving
  const moving = phase === 'driving' && !truckStopped;
  wheels.forEach(wg => {
    if (moving) wg.rotation.x += delta * 8;
  });

  // Truck driving
  if (phase === 'driving') {
    if (!truckStopped) {
      truck.position.z -= delta * 10;
      if (truck.position.z <= truckStopZ) {
        truck.position.z = truckStopZ;
        truckStopped = true;
        phase = 'scanning';
        scanTime = elapsed;
        document.getElementById('scanStatus').textContent = '◈ VEHICLE DETECTED — INITIATING SCAN';
        document.getElementById('scanStatus').style.color = '#00ff88';
        document.getElementById('scanBar').style.display = 'block';
        document.getElementById('scanTimestamp').textContent = `TIMESTAMP: ${now()}`;
        // Start scan beam
        scanCone.material.opacity = 0.12;
        scanLight.intensity = 4;
      }
    }

    // Barrier opens after scan
    if (barrierOpen && barrierAngle < Math.PI / 2) {
      barrierAngle += delta * 1.2;
      if (barrierAngle > Math.PI / 2) barrierAngle = Math.PI / 2;
      barrier.rotation.y = barrierAngle;
    }
  }

  // Scanning phase
  if (phase === 'scanning') {
    const t = elapsed - scanTime;
    scanProgress = Math.min(t / 4.0, 1.0);
    const fill = document.getElementById('scanBarFill');
    if (fill) fill.style.width = (scanProgress * 100).toFixed(1) + '%';

    // Animate scan beam sweeping
    const sweep = Math.sin(elapsed * 6) * 0.4;
    scanTarget.position.set(
      truck.position.x + Math.sin(elapsed * 3) * 3,
      2,
      truck.position.z + 2
    );
    scanLight.intensity = 3 + Math.sin(elapsed * 20) * 0.5;
    scanCone.material.opacity = 0.08 + Math.sin(elapsed * 8) * 0.04;

    // Zoom reticle
    const zoom = 1 + scanProgress * 3;
    const camZoom = document.getElementById('camZoom');
    if (camZoom) camZoom.textContent = `ZOOM ${zoom.toFixed(1)}x`;
    const camFocus = document.getElementById('camFocus');
    if (camFocus) camFocus.textContent = scanProgress < 0.5 ? 'AF...' : 'LOCKED';

    // Reveal fields progressively
    Object.entries(truckData).forEach(([key, data]) => {
      const triggerAt = data.delay / 3.2;
      if (scanProgress >= triggerAt && !revealedFields.has(key)) {
        revealedFields.add(key);
        revealField(key, data);
      }
    });

    // Scan complete
    if (scanProgress >= 1.0 && phase === 'scanning') {
      phase = 'done';
      scanLight.intensity = 0;
      scanCone.material.opacity = 0;
      document.getElementById('scanStatus').textContent = '✓ SCAN COMPLETE — ENTRY GRANTED';
      document.getElementById('scanStatus').style.color = '#00ff88';
      document.getElementById('scanBarFill').style.width = '100%';
      // Open barrier
      barrierOpen = true;
      phase = 'driving';

      // Drive into yard
      setTimeout(() => {
        truckStopped = false;
        truckStopZ = -40;
      }, 1200);
    }
  }

  // After entry: truck drives into yard and parks
  if (phase === 'driving' && barrierOpen && !truckStopped) {
    if (truck.position.z <= -30) {
      // Turn into bay
      truck.rotation.y += delta * 0.8;
      if (truck.rotation.y >= Math.PI * 1.5) truck.rotation.y = Math.PI * 1.5;
    }
  }

  // Blink REC light
  const recLight = document.getElementById('recLight');
  if (recLight) recLight.style.opacity = Math.sin(blinkT * 4) > 0 ? 1 : 0.2;

  // Reticle cross animation during scan
  const rc = document.getElementById('reticleContent');
  if (phase === 'scanning' && rc) {
    const scale = 0.9 + Math.sin(elapsed * 12) * 0.1;
    rc.style.transform = `scale(${scale})`;
    rc.style.color = `rgba(0,255,136,${0.4 + Math.abs(Math.sin(elapsed * 8)) * 0.4})`;
  }

  // Gentle camera drift
  camera.position.x = Math.sin(elapsed * 0.08) * 3;
  camera.lookAt(truck.position.x, 3, truck.position.z - 10);

  renderer.render(scene, camera);
}
renderer.setAnimationLoop(animate);

// ─── Resize ────────────────────────────────────────────────────────────────────
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
