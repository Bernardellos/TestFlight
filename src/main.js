import * as THREE from 'three';
import { createPlane } from './plane.js';
import { createTerrain } from './terrain.js';
import { heightAt } from './world.js';
import { createFlightState, updateFlight, forwardVector } from './flightModel.js';

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87a7c4);
scene.fog = new THREE.Fog(0x87a7c4, 800, 4500);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.5,
  9000
);

scene.add(new THREE.HemisphereLight(0xbfd4e6, 0x4a5d3a, 0.9));
const sun = new THREE.DirectionalLight(0xfff2d0, 1.2);
sun.position.set(200, 300, 100);
scene.add(sun);

const plane = createPlane();
plane.rotation.order = 'YXZ';
scene.add(plane);
scene.add(createTerrain());

const keys = new Set();
const blockedKeys = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
]);

window.addEventListener('keydown', (event) => {
  if (blockedKeys.has(event.code)) event.preventDefault();
  keys.add(event.code);
  if (event.code === 'KeyR') resetFlight('Remise en vol');
  if (event.code === 'KeyH') help.classList.toggle('hidden');
});
window.addEventListener('keyup', (event) => keys.delete(event.code));

const help = document.getElementById('help');
const message = document.getElementById('message');
const hud = {
  speed: document.getElementById('hud-speed'),
  altitude: document.getElementById('hud-altitude'),
  throttle: document.getElementById('hud-throttle'),
  vertical: document.getElementById('hud-vertical'),
};

let state = createFlightState();
let messageTimer = 0;

function resetFlight(text) {
  state = createFlightState();
  message.textContent = text;
  messageTimer = 2.5;
}

function readInput() {
  return {
    pitch: (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) -
      (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0),
    roll: (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0) -
      (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0),
    yaw: (keys.has('KeyQ') ? 1 : 0) - (keys.has('KeyE') ? 1 : 0),
    throttle:
      (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 1 : 0) -
      (keys.has('ControlLeft') || keys.has('ControlRight') ? 1 : 0),
  };
}

const clock = new THREE.Clock();
const cameraOffset = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

function animate() {
  const dt = Math.min(clock.getDelta(), 0.05);

  updateFlight(state, readInput(), dt);

  if (state.crashed) {
    resetFlight('Crash ! Avion réinitialisé en vol (R pour recommencer)');
  }

  plane.position.set(state.x, state.y, state.z);
  plane.rotation.set(state.pitch, state.yaw, state.roll);
  plane.userData.prop.rotation.z += dt * (10 + state.throttle * 60);

  cameraOffset.set(0, 2.5, 9).applyQuaternion(plane.quaternion);
  camera.position.lerp(
    lookTarget.copy(plane.position).add(cameraOffset),
    1 - Math.exp(-dt * 4)
  );
  const forward = forwardVector(state);
  lookTarget.set(
    state.x + forward.x * 8,
    state.y + forward.y * 8,
    state.z + forward.z * 8
  );
  camera.lookAt(lookTarget);

  const agl = state.y - heightAt(state.x, state.z);
  hud.speed.textContent = `${Math.round(state.speed * 3.6)} km/h`;
  hud.altitude.textContent = `${Math.round(agl)} m`;
  hud.throttle.textContent = `${Math.round(state.throttle * 100)} %`;
  hud.vertical.textContent = `${(forward.y * state.speed).toFixed(1)} m/s`;

  if (messageTimer > 0) {
    messageTimer -= dt;
    if (messageTimer <= 0) message.textContent = '';
  }

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
