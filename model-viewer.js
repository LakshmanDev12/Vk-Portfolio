(function(){
// Simple viewer that uses global THREE and GLTFLoader (loaded in index.html)
// Tries to load "model.glb" from project root. On error, shows a fallback spinning geometry.

if (typeof THREE === 'undefined') {
  console.warn('THREE not found. model-viewer requires three.js to be loaded before this script.');
  return;
}

let container = document.getElementById('canvasContainer');
if (!container) {
  console.warn('No #canvasContainer found in DOM');
  return;
}

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
camera.position.set(0,1.2,3);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.outputEncoding = THREE.sRGBEncoding;
container.appendChild(renderer.domElement);

const light = new THREE.HemisphereLight(0xffffff, 0x444444, 1.2);
scene.add(light);
const dir = new THREE.DirectionalLight(0xffffff, 0.8);
dir.position.set(5,10,7.5);
scene.add(dir);

let mixer = null;
let modelRoot = new THREE.Group();
scene.add(modelRoot);

function onWindowResize(){
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
}
window.addEventListener('resize', onWindowResize);

function animate(){
  requestAnimationFrame(animate);
  const dt = Math.min(0.04, (performance.now() - (animate._last||performance.now()))/1000);
  animate._last = performance.now();
  if (mixer) mixer.update(dt);
  modelRoot.rotation.y += 0.002 * (dt*60);
  renderer.render(scene, camera);
}

// Try to load model.glb using GLTFLoader (global from examples)
function loadModel(url){
  if (typeof THREE.GLTFLoader === 'undefined' && typeof GLTFLoader === 'undefined'){
    console.warn('GLTFLoader not found. Falling back to demo geometry.');
    addFallback();
    animate();
    return;
  }

  const Loader = (typeof GLTFLoader !== 'undefined') ? GLTFLoader : THREE.GLTFLoader;
  const loader = new Loader();
  loader.load(url, function(gltf){
    modelRoot.add(gltf.scene);
    if (gltf.animations && gltf.animations.length){
      mixer = new THREE.AnimationMixer(gltf.scene);
      gltf.animations.forEach(clip=>mixer.clipAction(clip).play());
    }
    // Fit camera
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3()).length();
    const center = box.getCenter(new THREE.Vector3());
    camera.position.copy(center).add(new THREE.Vector3(size*0.6, size*0.2, size*1.2));
    camera.lookAt(center);
    animate();
  }, undefined, function(err){
    console.warn('Failed to load', url, err);
    addFallback();
    animate();
  });
}

function addFallback(){
  const geo = new THREE.TorusKnotGeometry(0.6, 0.2, 120, 16);
  const mat = new THREE.MeshStandardMaterial({ color: 0x22c55e, metalness: 0.3, roughness: 0.35, emissive: 0x052017, emissiveIntensity: 0.05 });
  const mesh = new THREE.Mesh(geo, mat);
  modelRoot.add(mesh);
}

// Kick off
loadModel('model.glb');

})();
