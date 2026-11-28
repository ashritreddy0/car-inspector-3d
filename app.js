import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// 1. Car Catalog (Upload matching .glb files into a /models folder in GitHub)
const CARS = [
  {
    id: 'apex-gtr',
    name: 'Apex GT-R',
    category: 'Twin-Turbo Coupe',
    tagline: '3.8L V6 Twin-Turbo • AWD',
    modelPath: './models/sports-coupe.glb',
    specs: {
      Power: '565 HP @ 6,800 rpm',
      Torque: '633 Nm',
      '0-100 km/h': '2.9 seconds',
      Drivetrain: 'ATTESA E-TS All-Wheel Drive'
    },
    parts: {
      hood: {
        title: 'Carbon-Fiber Vented Hood & Engine Bay',
        desc: 'Houses a hand-assembled 3.8L twin-turbocharged V6 with twin intercoolers and dry-sump lubrication.'
      },
      door: {
        title: 'Aluminum Lightweight Door & Cabin',
        desc: 'Features carbon-shell bucket seats, telemetry HUD, and magnesium paddle shifters.'
      },
      wheel: {
        title: '20" Forged Alloy Wheel & Carbon Brakes',
        desc: '390mm ventilated carbon-ceramic rotors paired with 6-piston monoblock calipers.'
      },
      body: {
        title: 'Aerodynamic Monocoque Chassis',
        desc: 'High-strength aluminum and carbon-composite body with 0.26 drag coefficient and underbody diffuser.'
      }
    }
  },
  {
    id: 'volt-evx',
    name: 'Volt EV-X',
    category: 'Performance Electric',
    tagline: 'Dual-Motor 800V Architecture',
    modelPath: './models/ev-suv.glb',
    specs: {
      Power: '670 HP Dual-Motor',
      Torque: '840 Nm Instant',
      '0-100 km/h': '2.6 seconds',
      Battery: '100 kWh Solid-State Pack'
    },
    parts: {
      hood: {
        title: 'Front Trunk (Frunk) & Thermal Heat Pump',
        desc: '110L weather-sealed storage compartment housing the octovalve battery thermal management system.'
      },
      door: {
        title: 'Frameless Acoustic Glass Door',
        desc: 'Dual-pane acoustic glass with minimalist panoramic OLED cockpit.'
      },
      wheel: {
        title: '21" Aero-Blade Wheel & Regenerative Brakes',
        desc: 'Low-drag aero covers boost highway range by 7% with 300 kW regenerative braking.'
      },
      body: {
        title: 'Skateboard Battery Platform',
        desc: 'Structural floor-mounted 800V battery pack lowering center of gravity for sharper cornering.'
      }
    }
  }
];

let currentCar = CARS[0];
let activeModel = null;
let interactiveMeshes = [];
let xrayMode = false;

// 2. Scene, Camera & Renderer
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x090d16);
scene.fog = new THREE.Fog(0x090d16, 10, 28);

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(4.2, 2.2, 4.8);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2 - 0.05;

// 3. Showroom Lighting
scene.add(new THREE.AmbientLight(0xffffff, 1.1));
const dirLight = new THREE.DirectionalLight(0xffffff, 2.4);
dirLight.position.set(5, 8, 5);
dirLight.castShadow = true;
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
rimLight.position.set(-5, 3, -4);
scene.add(rimLight);

scene.add(new THREE.GridHelper(24, 24, 0x1e293b, 0x0f172a));

// 4. Load .GLB Model & Normalize Scale/Position
const loader = new GLTFLoader();

function loadCarModel(car) {
  if (activeModel) {
    scene.remove(activeModel);
    activeModel = null;
  }
  interactiveMeshes = [];
  xrayMode = false;

  document.getElementById('part-title').textContent = 'Loading 3D model...';
  document.getElementById('part-desc').textContent = `Fetching ${car.modelPath}...`;

  loader.load(
    car.modelPath,
    (gltf) => {
      const model = gltf.scene;

      // Auto-scale model so longest side = 4.2 units and sit cleanly on floor (y = 0)
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 4.2 / maxDim;
      model.scale.setScalar(scale);

      const scaledBox = new THREE.Box3().setFromObject(model);
      const center = scaledBox.getCenter(new THREE.Vector3());
      model.position.set(-center.x, -scaledBox.min.y, -center.z);

      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          child.userData.originalMaterial = child.material.clone();
          interactiveMeshes.push(child);
        }
      });

      activeModel = model;
      scene.add(model);

      document.getElementById('part-title').textContent = 'Click any part on the 3D car';
      document.getElementById('part-desc').innerHTML =
        'Click the <strong>Hood</strong>, <strong>Door</strong>, <strong>Wheels</strong>, or <strong>Body</strong> to inspect component specs.';
    },
    undefined,
    (error) => {
      console.error('GLB Load Error:', error);
      document.getElementById('part-title').textContent = 'Model file not found yet';
      document.getElementById('part-desc').innerHTML =
        `Upload a <code>.glb</code> file to <code>${car.modelPath}</code> in your GitHub repo to render this car.`;
    }
  );
}

// 5. Raycast Part Detection (Maps Mesh Names to Car Components)
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function classifyMeshName(rawName) {
  const name = rawName.toLowerCase();
  if (name.includes('hood') || name.includes('bonnet') || name.includes('engine') || name.includes('front')) return 'hood';
  if (name.includes('door') || name.includes('window') || name.includes('glass') || name.includes('cabin')) return 'door';
  if (name.includes('wheel') || name.includes('tire') || name.includes('tyre') || name.includes('rim')) return 'wheel';
  return 'body';
}

window.addEventListener('pointerdown', (event) => {
  if (event.target !== renderer.domElement || interactiveMeshes.length === 0) return;
  pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(interactiveMeshes, true);
  if (hits.length > 0) {
    const clickedMesh = hits[0].object;
    const partKey = classifyMeshName(clickedMesh.name || '');

    // If the .glb has an individual hood/door mesh, animate it open on click
    if ((partKey === 'hood' || partKey === 'door') && clickedMesh.parent !== activeModel) {
      clickedMesh.userData.isOpen = !clickedMesh.userData.isOpen;
      clickedMesh.rotation.x = partKey === 'hood' && clickedMesh.userData.isOpen ? -0.55 : 0;
      clickedMesh.rotation.y = partKey === 'door' && clickedMesh.userData.isOpen ? 0.65 : 0;
    }

    const part = currentCar.parts[partKey];
    document.getElementById('part-title').textContent = part.title;
    document.getElementById('part-desc').textContent = part.desc;
  }
});

// 6. UI Sync & Search
const carSelect = document.getElementById('car-select');
const searchInput = document.getElementById('search-input');

function renderCarUI(car) {
  currentCar = car;
  document.getElementById('car-category').textContent = car.category;
  document.getElementById('car-name').textContent = car.name;
  document.getElementById('car-tagline').textContent = car.tagline;

  const specsList = document.getElementById('specs-list');
  specsList.innerHTML = Object.entries(car.specs)
    .map(([k, v]) => `<div class="spec-row"><span>${k}</span><strong>${v}</strong></div>`)
    .join('');

  loadCarModel(car);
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

// 7. Render Loop
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
