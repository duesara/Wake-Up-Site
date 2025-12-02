
import * as THREE from 'https://cdn.skypack.dev/three@0.128.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.skypack.dev/three@0.128.0/examples/jsm/controls/OrbitControls.js';
import { OBJLoader } from 'https://cdn.skypack.dev/three@0.128.0/examples/jsm/loaders/OBJLoader.js';
import { MTLLoader } from 'https://cdn.skypack.dev/three@0.128.0/examples/jsm/loaders/MTLLoader.js';

const container = document.getElementById('three-container');

// Scene setup
const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.z = 5;

// Renderer setup
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.enableZoom = false;
controls.enableRotate = false;

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.9); // Increased from 0.6
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2); // Increased from 0.5
directionalLight.position.set(5, 10, 7.5);
scene.add(directionalLight);

// Load Model with Materials
const mtlLoader = new MTLLoader();
mtlLoader.load('images/buddha.mtl', (materials) => {
  materials.preload();

  const objLoader = new OBJLoader();
  objLoader.setMaterials(materials);
  objLoader.load(
    'images/buddha.obj',
    (object) => {
      model = object;

      // Center the model
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.sub(center); // Center the model at (0,0,0)

      // Scale - User requested 0.025 previously, but this is a new model.
      // I'll stick to 0.025 for now, but it might need adjustment.
      model.scale.set(0.025, 0.025, 0.025);

      // Soften the appearance
      model.traverse((child) => {
        if (child.isMesh) {
          // Compute vertex normals for smoother geometry shading
          child.geometry.computeVertexNormals();

          if (child.material) {
            // Create a fresh material to ensure no hidden "shiny" properties persist
            const oldMat = child.material;

            const newMat = new THREE.MeshStandardMaterial({
              map: oldMat.map, // Keep the color texture
              color: 0xffffff,
              roughness: 1.0, // Fully matte
              metalness: 0.0, // No metal
              flatShading: false,
            });

            child.material = newMat;
          }
        }
      });

      scene.add(model);
    },
    (xhr) => {
      console.log((xhr.loaded / xhr.total * 100) + '% loaded');
    },
    (error) => {
      console.error('An error happened loading the OBJ:', error);
      showError('Error loading 3D model (OBJ). Check console.');
    }
  );
}, (xhr) => {
  console.log((xhr.loaded / xhr.total * 100) + '% loaded (MTL)');
}, (error) => {
  console.error('An error happened loading the MTL:', error);
  showError('Error loading 3D materials (MTL). Check console.');
});

let model;

// Animation Loop
function animate() {
  requestAnimationFrame(animate);

  if (model) {
    model.rotation.y += 0.005; // Slow spin
    model.position.y = 0.5 + Math.sin(Date.now() * 0.001) * 0.1; // Lift up by 0.5 and float
  }

  controls.update();
  renderer.render(scene, camera);
}

animate();

// Handle Resize
window.addEventListener('resize', () => {
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});

function showError(msg) {
  const div = document.createElement('div');
  div.style.position = 'absolute';
  div.style.top = '10px';
  div.style.left = '10px';
  div.style.color = 'red';
  div.innerText = msg;
  document.body.appendChild(div);
}
