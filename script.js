// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Scene setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0f0f0f);
scene.fog = new THREE.FogExp2(0x0f0f0f, 0.015);

// Camera setup
const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);
camera.position.set(0, 3, 20);

// Renderer setup
const renderer = new THREE.WebGLRenderer({ 
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
document.getElementById('canvas-container').appendChild(renderer.domElement);

// Lighting setup - softer, more atmospheric
const ambientLight = new THREE.AmbientLight(0xf5f0e8, 0.3);
scene.add(ambientLight);

// Main directional light
const mainLight = new THREE.DirectionalLight(0xfff8e8, 0.6);
mainLight.position.set(10, 20, 10);
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 2048;
mainLight.shadow.mapSize.height = 2048;
mainLight.shadow.camera.far = 100;
mainLight.shadow.camera.left = -30;
mainLight.shadow.camera.right = 30;
mainLight.shadow.camera.top = 30;
mainLight.shadow.camera.bottom = -30;
scene.add(mainLight);

// Accent lights for each "room"
const accentLights = [
  { color: 0xffd700, pos: [0, 8, 10] },
  { color: 0x98d8c8, pos: [5, 8, -10] },
  { color: 0xf582ae, pos: [-5, 8, -30] },
  { color: 0xb8b8ff, pos: [0, 8, -50] }
];

accentLights.forEach(light => {
  const pointLight = new THREE.PointLight(light.color, 0.8, 30);
  pointLight.position.set(...light.pos);
  scene.add(pointLight);
  
  // Add glowing sphere at light position
  const sphereGeo = new THREE.SphereGeometry(0.3, 16, 16);
  const sphereMat = new THREE.MeshBasicMaterial({ 
    color: light.color,
    transparent: true,
    opacity: 0.6
  });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  sphere.position.copy(pointLight.position);
  scene.add(sphere);
});

// Create architectural environment
function createRoom(z, width = 12, height = 10, depth = 25) {
  const floorGeo = new THREE.PlaneGeometry(width, depth);
  const floorMat = new THREE.MeshStandardMaterial({ 
    color: 0x1a1a1a,
    roughness: 0.9,
    metalness: 0.1
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.z = z;
  floor.receiveShadow = true;
  scene.add(floor);

  // Ceiling
  const ceiling = new THREE.Mesh(floorGeo, floorMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = height;
  ceiling.position.z = z;
  scene.add(ceiling);

  // Walls
  const wallGeo = new THREE.PlaneGeometry(depth, height);
  const wallMat = new THREE.MeshStandardMaterial({ 
    color: 0x2a2520,
    roughness: 0.95
  });

  const leftWall = new THREE.Mesh(wallGeo, wallMat);
  leftWall.position.set(-width/2, height/2, z);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(wallGeo, wallMat);
  rightWall.position.set(width/2, height/2, z);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.receiveShadow = true;
  scene.add(rightWall);
}

// Create multiple rooms
createRoom(5, 12, 10, 25);
createRoom(-20, 14, 12, 30);
createRoom(-55, 16, 14, 35);

// Create doorways (arched portals)
function createDoorway(z) {
  const doorFrameGeo = new THREE.TorusGeometry(2.5, 0.3, 16, 100, Math.PI);
  const doorFrameMat = new THREE.MeshStandardMaterial({
    color: 0x8b7355,
    roughness: 0.6,
    metalness: 0.3
  });
  const doorFrame = new THREE.Mesh(doorFrameGeo, doorFrameMat);
  doorFrame.position.set(0, 2.5, z);
  doorFrame.castShadow = true;
  scene.add(doorFrame);

  // Door pillars
  const pillarGeo = new THREE.CylinderGeometry(0.4, 0.4, 5, 12);
  const leftPillar = new THREE.Mesh(pillarGeo, doorFrameMat);
  leftPillar.position.set(-2.5, 2.5, z);
  leftPillar.castShadow = true;
  scene.add(leftPillar);

  const rightPillar = new THREE.Mesh(pillarGeo, doorFrameMat);
  rightPillar.position.set(2.5, 2.5, z);
  rightPillar.castShadow = true;
  scene.add(rightPillar);
}

createDoorway(-8);
createDoorway(-35);

// Floating exhibition pieces
const exhibitMaterial = new THREE.MeshStandardMaterial({
  roughness: 0.2,
  metalness: 0.8,
  emissive: 0x111111
});

// Golden cube
const cube1 = new THREE.Mesh(
  new THREE.BoxGeometry(1.5, 1.5, 1.5),
  exhibitMaterial.clone()
);
cube1.material.color.setHex(0xffd700);
cube1.position.set(-3, 3, 0);
cube1.castShadow = true;
scene.add(cube1);

// Torus
const torus = new THREE.Mesh(
  new THREE.TorusGeometry(1.2, 0.4, 16, 100),
  exhibitMaterial.clone()
);
torus.material.color.setHex(0x98d8c8);
torus.position.set(3, 3.5, -15);
torus.castShadow = true;
scene.add(torus);

// Octahedron
const octa = new THREE.Mesh(
  new THREE.OctahedronGeometry(1.3),
  exhibitMaterial.clone()
);
octa.material.color.setHex(0xf582ae);
octa.position.set(-2.5, 4, -28);
octa.castShadow = true;
scene.add(octa);

// Dodecahedron
const dodeca = new THREE.Mesh(
  new THREE.DodecahedronGeometry(1.1),
  exhibitMaterial.clone()
);
dodeca.material.color.setHex(0xb8b8ff);
dodeca.position.set(2, 3.5, -45);
dodeca.castShadow = true;
scene.add(dodeca);

// Enhanced particle system
const particleCount = 1500;
const particlesGeo = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
const velocities = new Float32Array(particleCount);

for (let i = 0; i < particleCount * 3; i += 3) {
  positions[i] = (Math.random() - 0.5) * 20;      // x
  positions[i + 1] = Math.random() * 15;          // y
  positions[i + 2] = (Math.random() - 0.5) * 120 - 20; // z
  velocities[i / 3] = Math.random() * 0.02 + 0.005;
}

particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

const particlesMat = new THREE.PointsMaterial({
  size: 0.04,
  color: 0xffffff,
  transparent: true,
  opacity: 0.5,
  sizeAttenuation: true,
  blending: THREE.AdditiveBlending
});

const particleSystem = new THREE.Points(particlesGeo, particlesMat);
scene.add(particleSystem);

// Define curved camera path using CatmullRomCurve3
const cameraPath = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 3, 20),
  new THREE.Vector3(0, 3.5, 10),
  new THREE.Vector3(0, 3, 0),
  new THREE.Vector3(0, 3.5, -10),
  new THREE.Vector3(0, 4, -25),
  new THREE.Vector3(0, 4.5, -40),
  new THREE.Vector3(0, 5, -60)
]);

// Visualize camera path (debug - remove in production)
// const pathPoints = cameraPath.getPoints(100);
// const pathGeometry = new THREE.BufferGeometry().setFromPoints(pathPoints);
// const pathMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
// const pathLine = new THREE.Line(pathGeometry, pathMaterial);
// scene.add(pathLine);

// Camera progress object
const cameraProgress = { value: 0 };

// Scroll-driven camera animation along curve
gsap.to(cameraProgress, {
  value: 1,
  ease: 'none',
  scrollTrigger: {
    trigger: '.scroll-content',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1.5, // Smooth scroll with lag
    onUpdate: () => {
      const point = cameraPath.getPointAt(cameraProgress.value);
      camera.position.copy(point);
      
      // Look ahead along path
      const tangent = cameraPath.getTangentAt(cameraProgress.value);
      const lookAtPoint = point.clone().add(tangent.multiplyScalar(10));
      camera.lookAt(lookAtPoint);
    }
  }
});

// Animation loop
let animationId;
let time = 0;

function animate() {
  animationId = requestAnimationFrame(animate);
  time += 0.01;

  // Rotate exhibition pieces
  cube1.rotation.x += 0.008;
  cube1.rotation.y += 0.008;
  cube1.position.y = 3 + Math.sin(time) * 0.3;

  torus.rotation.x += 0.01;
  torus.rotation.y += 0.005;
  torus.position.y = 3.5 + Math.sin(time + 1) * 0.3;

  octa.rotation.x += 0.012;
  octa.rotation.y += 0.012;
  octa.position.y = 4 + Math.sin(time + 2) * 0.3;

  dodeca.rotation.x += 0.009;
  dodeca.rotation.y += 0.009;
  dodeca.position.y = 3.5 + Math.sin(time + 3) * 0.3;

  // Animate particles
  const positions = particleSystem.geometry.attributes.position.array;
  for (let i = 0; i < positions.length; i += 3) {
    positions[i + 1] -= velocities[i / 3]; // Drift down
    if (positions[i + 1] < 0) {
      positions[i + 1] = 15; // Reset to top
    }
    // Subtle horizontal sway
    positions[i] += Math.sin(time + i) * 0.001;
    positions[i + 2] += Math.cos(time + i) * 0.001;
  }
  particleSystem.geometry.attributes.position.needsUpdate = true;

  // Subtle particle rotation
  particleSystem.rotation.y += 0.0001;

  renderer.render(scene, camera);
}

// Handle window resize
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener('resize', onWindowResize);

// Fade out loading screen
setTimeout(() => {
  document.querySelector('.loading').classList.add('hidden');
}, 1000);

// Start animation
animate();

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  cancelAnimationFrame(animationId);
  renderer.dispose();
  scene.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    if (object.material) {
      if (Array.isArray(object.material)) {
        object.material.forEach(material => material.dispose());
      } else {
        object.material.dispose();
      }
    }
  });
});

console.log('✨ 3D Gallery Walk loaded successfully');
console.log('📸 Camera path points:', cameraPath.getLength());
