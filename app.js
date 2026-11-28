import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Car Catalog (Later moved to AWS DynamoDB + API)
const CARS = [
  {
    id: 'apex-gtr',
    name: 'Apex GT-R',
    category: 'Twin-Turbo Coupe',
    tagline: '3.8L V6 Twin-Turbo • AWD',
    color: 0xe11d48,
    specs: {
      Power: '565 HP @ 6,800 rpm',
      Torque: '633 Nm',
      '0-100 km/h': '2.9 seconds',
      Drivetrain: 'ATTESA E-TS All-Wheel Drive'
    },
    parts: {
      hood: {
        title: 'Carbon-Fiber Vented Hood & Engine Bay',
        desc: 'Hood opened: Houses a hand-assembled 3.8L twin-turbocharged V6 with twin intercoolers and dry-sump lubrication.'
      },
      door: {
        title: 'Aluminum Lightweight Door & Cabin',
        desc: 'Door opened: Features carbon-shell bucket seats, telemetry HUD, and magnesium paddle shifters.'
      },
      wheel: {
        title: '20" Forged Alloy Wheel & Carbon Brakes',
        desc: '390mm ventilated carbon-ceramic rotors paired with 6-piston monoblock calipers.'
      }
    }
  },
  {
    id: 'volt-evx',
    name: 'Volt EV-X',
    category: 'Performance Electric',
    tagline: 'Dual-Motor 800V Architecture',
    color: 0x0284c7,
    specs: {
      Power: '670 HP Dual-Motor',
      Torque: '840 Nm Instant',
      '0-100 km/h': '2.6 seconds',
      Battery: '100 kWh Solid-State Pack'
    },
    parts: {
      hood: {
        title: 'Front Trunk (Frunk) & Thermal Heat Pump',
        desc: 'Hood opened: Reveals 110L weather-sealed storage and the octovalve battery thermal management system.'
      },
      door: {
        title: 'Frameless Acoustic Glass Door',
        desc: 'Door opened: Dual-pane acoustic glass with minimalist panoramic OLED cockpit.'
      },
      wheel: {
        title: '21" Aero-Blade Wheel & Regenerative Brakes',
        desc: 'Low-drag aero covers boost highway range by 7% with 300 kW regenerative braking.'
      }
    }
  }
];

let currentCar = CARS[0];
const state = { hoodOpen: false, doorOpen: false };

// Scene, Camera & Renderer
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090d16);
scene.fog = new THREE.Fog(0x090d16, 10, 28);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(4.5, 2.4, 5.2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2 - 0.05;

// Lighting & Showroom Floor
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const dirLight = new THREE.DirectionalLight(0xffffff, 2.2);
dirLight.position.set(5, 8, 5);
dirLight.castShadow = true;
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
rimLight.position.set(-5, 3, -4);
scene.add(rimLight);

scene.add(new THREE.GridHelper(24, 24, 0x1e293b, 0x0f172a));

// Modular 3D Car Assembly with Hinges
const carGroup = new THREE.Group();
scene.add(carGroup);

const bodyMat = new THREE.MeshStandardMaterial({ color: currentCar.color, metalness: 0.6, roughness: 0.25 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.6 });
const glassMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.9, roughness: 0.1, transparent: true, opacity: 0.55 });
const engineMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.3 });

const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.55, 4.2), bodyMat);
chassis.position.y = 0.55;
chassis.castShadow = true;
carGroup.add(chassis);

const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 2.0), glassMat);
cabin.position.set(0, 1.05, -0.2);
carGroup.add(cabin);

// Engine Block (Revealed when Hood opens)
const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 1.0), engineMat);
engineBlock.position.set(0, 0.72, 1.35);
carGroup.add(engineBlock);

// Interactive Hinged Hood
const hoodPivot = new THREE.Group();
hoodPivot.position.set(0, 0.84, 0.8);
const hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 1.25), bodyMat);
hoodMesh.position.set(0, 0, 0.62);
hoodMesh.name = 'hood';
hoodPivot.add(hoodMesh);
carGroup.add(hoodPivot);

// Interactive Hinged Door
const doorPivot = new THREE.Group();
doorPivot.position.set(0.96, 0.6, 0.55);
const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.52, 1.2), bodyMat);
doorMesh.position.set(0, 0, -0.6);
doorMesh.name = 'door';
doorPivot.add(doorMesh);
carGroup.add(doorPivot);

// 4 Interactive Wheels
const interactiveMeshes = [hoodMesh, doorMesh];
const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 24);
wheelGeo.rotateZ(Math.PI / 2);
[
  [-0.98, 0.38, 1.3],
  [0.98, 0.38, 1.3],
  [-0.98, 0.38, -1.3],
  [0.98, 0.38, -1.3]
].forEach(([x, y, z]) => {
  const wheel = new THREE.Mesh(wheelGeo, darkMat);
  wheel.position.set(x, y, z);
  wheel.name = 'wheel';
  carGroup.add(wheel);
  interactiveMeshes.push(wheel);
});

// Raycasting for Clicking 3D Parts
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

window.addEventListener('pointerdown', (event) => {
  if (event.target !== renderer.domElement) return;
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes);
  if (hits.length > 0) {
    const partName = hits[0].object.name;
    if (partName === 'hood') state.hoodOpen = !state.hoodOpen;
    if (partName === 'door') state.doorOpen = !state.doorOpen;
    updatePartPanel(partName);
  }
});

// UI Sync & Search
const carSelect = document.getElementById('car-select');
const searchInput = document.getElementById('search-input');

function renderCarUI(car) {
  currentCar = car;
  state.hoodOpen = false;
  state.doorOpen = false;
  bodyMat.color.setHex(car.color);

  document.getElementById('car-category').textContent = car.category;
  document.getElementById('car-name').textContent = car.name;
  document.getElementById('car-tagline').textContent = car.tagline;
  document.getElementById('part-title').textContent = 'Click any part on the 3D car';
  document.getElementById('part-desc').innerHTML =
    'Click the <strong>Hood</strong> to pop it open and inspect the powertrain, or click the <strong>Door</strong> and <strong>Wheels</strong> for mechanical specs.';

  const specsList = document.getElementById('specs-list');
  specsList.innerHTML = Object.entries(car.specs)
    .map(([k, v]) => `<div class="spec-row"><span>${k}</span><strong>${v}</strong></div>`)
    .join('');
}

function updatePartPanel(partKey) {
  const part = currentCar.parts[partKey];
  if (!part) return;
  document.getElementById('part-title').textContent = part.title;
  document.getElementById('part-desc').textContent = part.desc;
}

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

// Smooth Animation Loop
function animate() {
  requestAnimationFrame(animate);

  const targetHoodAngle = state.hoodOpen ? -0.65 : 0;
  const targetDoorAngle = state.doorOpen ? 0.85 : 0;
  hoodPivot.rotation.x += (targetHoodAngle - hoodPivot.rotation.x) * 0.12;
  doorPivot.rotation.y += (targetDoorAngle - doorPivot.rotation.y) * 0.12;

  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
