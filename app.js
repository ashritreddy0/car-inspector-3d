import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// 1. Vehicle Database (Zero external .glb dependencies — renders immediately)
const CARS = [
  {
    id: 'apex-gtr',
    name: 'Apex GT-R',
    category: 'Twin-Turbo Coupe',
    tagline: '3.8L V6 Twin-Turbo • All-Wheel Drive',
    bodyColor: 0xe11d48,
    accentColor: 0xf59e0b,
    cabinScaleY: 0.95,
    rideHeight: 0.0,
    specs: {
      Engine: '3.8L Twin-Turbo V6',
      Power: '565 HP @ 6,800 rpm',
      Torque: '633 Nm',
      '0–100 km/h': '2.9 seconds',
      Transmission: '6-Speed Dual-Clutch'
    },
    parts: {
      hood: {
        title: 'Carbon-Fiber Vented Hood',
        desc: 'Hood popped open: Lightweight autoclave carbon hood with NACA cooling ducts feeding air directly to the twin turbochargers.'
      },
      engine: {
        title: '3.8L VR-Series Twin-Turbo V6 Powertrain',
        desc: 'Plasma-sprayed cylinder bores, twin IHI turbochargers, dry-sump oil system, and titanium exhaust headers.'
      },
      door: {
        title: 'Die-Cast Aluminum Door & Side Aero',
        desc: 'Door swung open: Side-impact beams with flush aero handles and sculpted lower side skirts.'
      },
      cabin: {
        title: 'Driver-Focused Telemetry Cockpit',
        desc: 'Recaro carbon-shell bucket seats, multi-function G-force telemetry display, and magnesium paddle shifters.'
      },
      wheel: {
        title: '20" Forged RAYS Alloy & Carbon Brakes',
        desc: '390mm cross-drilled carbon-ceramic rotors with 6-piston monoblock calipers and Michelin Pilot Sport 4S tires.'
      }
    }
  },
  {
    id: 'volt-evx',
    name: 'Volt EV-X',
    category: 'Performance Electric',
    tagline: 'Dual-Motor 800V Architecture',
    bodyColor: 0x0284c7,
    accentColor: 0x38bdf8,
    cabinScaleY: 1.05,
    rideHeight: 0.04,
    specs: {
      Powertrain: 'Dual Permanent-Magnet Motors',
      Power: '670 HP Instant Output',
      Torque: '840 Nm',
      '0–100 km/h': '2.6 seconds',
      Battery: '100 kWh 800V Structural Pack'
    },
    parts: {
      hood: {
        title: 'Aero-Sealed Front Hood & Active Grille',
        desc: 'Hood popped open: Active lower aero shutters close at highway speed to achieve a 0.21 drag coefficient.'
      },
      engine: {
        title: 'Front Inverter, Heat Pump & 110L Frunk',
        desc: 'Silicon-carbide inverter module paired with an octovalve thermal heat pump and weather-sealed front cargo bay.'
      },
      door: {
        title: 'Frameless Acoustic Glass Door',
        desc: 'Door swung open: Double-glazed acoustic glass with electronic soft-close latches.'
      },
      cabin: {
        title: 'Panoramic Glass Roof & Minimalist Cabin',
        desc: '17-inch ultra-wide OLED center console, steer-by-wire yoke, and recycled microsuede sport seats.'
      },
      wheel: {
        title: '21" Aero-Blade Wheel & Regen System',
        desc: 'Aerodynamic turbine covers extend highway range by 7% with 300 kW regenerative braking.'
      }
    }
  },
  {
    id: 'titan-v8',
    name: 'Titan Off-Road V8',
    category: '4x4 Performance SUV',
    tagline: '4.4L Twin-Scroll V8 • Locking Diffs',
    bodyColor: 0x10b981,
    accentColor: 0xf97316,
    cabinScaleY: 1.28,
    rideHeight: 0.14,
    specs: {
      Engine: '4.4L Twin-Scroll V8',
      Power: '617 HP @ 6,000 rpm',
      Torque: '750 Nm',
      'Ground Clearance': '260 mm Adaptive Air',
      Drivetrain: '4WD with Triple Diff Locks'
    },
    parts: {
      hood: {
        title: 'Reinforced Aluminum Power-Dome Hood',
        desc: 'Hood popped open: Raised center dome accommodates high-mount charge-air coolers and deep-water intake snorkels.'
      },
      engine: {
        title: '4.4L Hot-V Twin-Turbo V8 & Heavy Cooling',
        desc: 'Twin turbochargers nestled inside the cylinder bank V for instant throttle response and 900mm wading protection.'
      },
      door: {
        title: 'High-Clearance Reinforced Steel Door',
        desc: 'Door swung open: Triple-sealed dust and water weatherstripping with integrated rock-slider sills.'
      },
      cabin: {
        title: 'Command-View 5-Seat Adventure Cabin',
        desc: 'Roll-cage reinforced pillars, inclinometer off-road telemetry, and waterproof floor drainage.'
      },
      wheel: {
        title: '22" Beadlock Wheel & All-Terrain Tires',
        desc: '35-inch Kevlar-reinforced all-terrain tires with adaptive air-suspension dampers.'
      }
    }
  }
];

let currentCar = CARS[0];
const state = { hoodOpen: false, doorsOpen: false, xray: false };

// 2. Scene, Camera & Renderer
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b14);
scene.fog = new THREE.Fog(0x070b14, 11, 30);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
const defaultCamPos = new THREE.Vector3(4.6, 2.3, 5.2);
camera.position.copy(defaultCamPos);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minDistance = 2.8;
controls.maxDistance = 12;

// 3. Studio Lighting & Showroom Pedestal
scene.add(new THREE.AmbientLight(0xffffff, 0.75));

const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
keyLight.position.set(5, 9, 6);
keyLight.castShadow = true;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.3);
rimLight.position.set(-6, 4, -5);
scene.add(rimLight);

scene.add(new THREE.GridHelper(26, 26, 0x1e293b, 0x0f172a));

const ringGeo = new THREE.RingGeometry(2.6, 2.66, 64);
ringGeo.rotateX(-Math.PI / 2);
const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
scene.add(new THREE.Mesh(ringGeo, ringMat));

// 4. Sculpted Multi-Part 3D Car Assembly
const carGroup = new THREE.Group();
scene.add(carGroup);

const bodyMat = new THREE.MeshStandardMaterial({ color: currentCar.bodyColor, metalness: 0.65, roughness: 0.22 });
const trimMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.5, roughness: 0.5 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.08, transparent: true, opacity: 0.45 });
const engineMat = new THREE.MeshStandardMaterial({ color: currentCar.accentColor, metalness: 0.85, roughness: 0.25 });
const seatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
const headLightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
const tailLightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });

const interactiveMeshes = [];
const shellMaterials = [bodyMat, glassMat];

// Lower Chassis Floor & Bumpers
const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.22, 4.35), trimMat);
floorPan.position.y = 0.36;
floorPan.castShadow = true;
carGroup.add(floorPan);

const mainBody = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.38, 4.3), bodyMat);
mainBody.position.y = 0.64;
mainBody.castShadow = true;
carGroup.add(mainBody);

// Front Splitter & Rear Spoiler
const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.06, 0.3), trimMat);
splitter.position.set(0, 0.32, 2.15);
carGroup.add(splitter);

const spoilerWing = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.05, 0.26), trimMat);
spoilerWing.position.set(0, 1.02, -2.02);
carGroup.add(spoilerWing);

// Headlights & Taillights
[-0.68, 0.68].forEach((x) => {
  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.06), headLightMat);
  hl.position.set(x, 0.68, 2.15);
  carGroup.add(hl);

  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.06), tailLightMat);
  tl.position.set(x, 0.72, -2.15);
  carGroup.add(tl);
});

// Cabin Roof & Windows + Interior Bucket Seats
const cabinGroup = new THREE.Group();
const cabinShell = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.48, 1.95), glassMat);
cabinShell.position.set(0, 1.06, -0.25);
cabinShell.name = 'cabin';
cabinGroup.add(cabinShell);
interactiveMeshes.push(cabinShell);

const roofPanel = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.06, 1.55), bodyMat);
roofPanel.position.set(0, 1.31, -0.32);
cabinGroup.add(roofPanel);

[-0.4, 0.4].forEach((x) => {
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.45, 0.48), seatMat);
  seat.position.set(x, 0.72, -0.25);
  seat.name = 'cabin';
  cabinGroup.add(seat);
  interactiveMeshes.push(seat);
});
carGroup.add(cabinGroup);

// Detailed Engine / Powertrain Bay (Revealed under Hood or in X-Ray)
const engineGroup = new THREE.Group();
engineGroup.position.set(0, 0.68, 1.38);

const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.34, 0.92), engineMat);
engineBlock.name = 'engine';
engineGroup.add(engineBlock);
interactiveMeshes.push(engineBlock);

[-0.32, 0.32].forEach((x) => {
  const turbo = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.68, 16), trimMat);
  turbo.rotation.x = Math.PI / 2;
  turbo.position.set(x, 0.18, 0);
  turbo.name = 'engine';
  engineGroup.add(turbo);
  interactiveMeshes.push(turbo);
});
carGroup.add(engineGroup);

// Hinged Interactive Hood
const hoodPivot = new THREE.Group();
hoodPivot.position.set(0, 0.85, 0.78);
const hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.07, 1.34), bodyMat);
hoodMesh.position.set(0, 0, 0.67);
hoodMesh.castShadow = true;
hoodMesh.name = 'hood';
hoodPivot.add(hoodMesh);
interactiveMeshes.push(hoodMesh);
carGroup.add(hoodPivot);

// Hinged Left & Right Doors
const leftDoorPivot = new THREE.Group();
leftDoorPivot.position.set(0.98, 0.64, 0.58);
const leftDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 1.24), bodyMat);
leftDoorMesh.position.set(0, 0, -0.62);
leftDoorMesh.name = 'door';
leftDoorPivot.add(leftDoorMesh);
interactiveMeshes.push(leftDoorMesh);
carGroup.add(leftDoorPivot);

const rightDoorPivot = new THREE.Group();
rightDoorPivot.position.set(-0.98, 0.64, 0.58);
const rightDoorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 1.24), bodyMat);
rightDoorMesh.position.set(0, 0, -0.62);
rightDoorMesh.name = 'door';
rightDoorPivot.add(rightDoorMesh);
interactiveMeshes.push(rightDoorMesh);
carGroup.add(rightDoorPivot);

// 4 Detailed Wheels + Brake Calipers
const tireGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.28, 28);
tireGeo.rotateZ(Math.PI / 2);
const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.3, 18);
rimGeo.rotateZ(Math.PI / 2);

[
  [-1.0, 0.38, 1.35],
  [1.0, 0.38, 1.35],
  [-1.0, 0.38, -1.35],
  [1.0, 0.38, -1.35]
].forEach(([x, y, z]) => {
  const tire = new THREE.Mesh(tireGeo, trimMat);
  tire.position.set(x, y, z);
  tire.castShadow = true;
  tire.name = 'wheel';
  carGroup.add(tire);
  interactiveMeshes.push(tire);

  const rim = new THREE.Mesh(rimGeo, engineMat);
  rim.position.set(x, y, z);
  rim.name = 'wheel';
  carGroup.add(rim);
  interactiveMeshes.push(rim);
});

// 5. Raycaster Interaction
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

window.addEventListener('pointerdown', (event) => {
  if (event.target !== renderer.domElement) return;
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes);
  if (hits.length > 0) {
    const partKey = hits[0].object.name;
    if (partKey === 'hood') state.hoodOpen = !state.hoodOpen;
    if (partKey === 'door') state.doorsOpen = !state.doorsOpen;
    syncButtons();
    showPartDetails(partKey);
  }
});

// 6. Control Buttons & UI Sync
const btnHood = document.getElementById('btn-hood');
const btnDoors = document.getElementById('btn-doors');
const btnXray = document.getElementById('btn-xray');
const btnReset = document.getElementById('btn-reset');

function syncButtons() {
  btnHood.classList.toggle('active', state.hoodOpen);
  btnDoors.classList.toggle('active', state.doorsOpen);
  btnXray.classList.toggle('active', state.xray);

  shellMaterials.forEach((mat) => {
    mat.transparent = true;
    mat.opacity = state.xray ? 0.22 : (mat === glassMat ? 0.45 : 1.0);
  });
}

btnHood.addEventListener('click', () => {
  state.hoodOpen = !state.hoodOpen;
  syncButtons();
  showPartDetails(state.hoodOpen ? 'engine' : 'hood');
});

btnDoors.addEventListener('click', () => {
  state.doorsOpen = !state.doorsOpen;
  syncButtons();
  showPartDetails(state.doorsOpen ? 'cabin' : 'door');
});

btnXray.addEventListener('click', () => {
  state.xray = !state.xray;
  syncButtons();
  showPartDetails(state.xray ? 'engine' : 'hood');
});

btnReset.addEventListener('click', () => {
  state.hoodOpen = false;
  state.doorsOpen = false;
  state.xray = false;
  syncButtons();
  camera.position.copy(defaultCamPos);
  controls.target.set(0, 0.6, 0);
});

function showPartDetails(partKey) {
  const part = currentCar.parts[partKey];
  if (!part) return;
  document.getElementById('part-title').textContent = part.title;
  document.getElementById('part-desc').textContent = part.desc;
}

function renderCarUI(car) {
  currentCar = car;
  state.hoodOpen = false;
  state.doorsOpen = false;
  state.xray = false;
  syncButtons();

  bodyMat.color.setHex(car.bodyColor);
  engineMat.color.setHex(car.accentColor);
  cabinGroup.scale.y = car.cabinScaleY;
  carGroup.position.y = car.rideHeight;

  document.getElementById('car-category').textContent = car.category;
  document.getElementById('car-name').textContent = car.name;
  document.getElementById('car-tagline').textContent = car.tagline;
  document.getElementById('part-title').textContent = 'Interactive 3D Inspection';
  document.getElementById('part-desc').innerHTML =
    'Click directly on the <strong>Hood</strong>, <strong>Doors</strong>, <strong>Engine</strong>, <strong>Cabin</strong>, or <strong>Wheels</strong>—or use the buttons at the bottom to open panels.';

  document.getElementById('specs-list').innerHTML = Object.entries(car.specs)
    .map(([k, v]) => `<div class="spec-row"><span>${k}</span><strong>${v}</strong></div>`)
    .join('');
}

const carSelect = document.getElementById('car-select');
const searchInput = document.getElementById('search-input');

function populateDropdown(filter = '') {
  const filtered = CARS.filter((c) => c.name.toLowerCase().includes(filter.toLowerCase()));
  carSelect.innerHTML = filtered.map((c) => `<option value="${c.id}">${c.name}</option>`).join('');
  if (filtered.length > 0) renderCarUI(filtered[0]);
}

carSelect.addEventListener('change', (e) => {
  const found = CARS.find((c) => c.id === e.target.value);
  if (found) renderCarUI(found);
});
searchInput.addEventListener('input', (e) => populateDropdown(e.target.value));
populateDropdown();

// 7. Animation Loop
function animate() {
  requestAnimationFrame(animate);

  const targetHood = state.hoodOpen ? -0.68 : 0;
  const targetDoor = state.doorsOpen ? 0.85 : 0;

  hoodPivot.rotation.x += (targetHood - hoodPivot.rotation.x) * 0.12;
  leftDoorPivot.rotation.y += (targetDoor - leftDoorPivot.rotation.y) * 0.12;
  rightDoorPivot.rotation.y += (-targetDoor - rightDoorPivot.rotation.y) * 0.12;

  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
