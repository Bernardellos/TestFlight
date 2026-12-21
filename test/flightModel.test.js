import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFlightState,
  updateFlight,
  forwardVector,
  FLIGHT,
} from '../src/flightModel.js';
import { heightAt } from '../src/world.js';

const neutral = { pitch: 0, roll: 0, yaw: 0, throttle: 0 };
const step = (state, input = neutral, seconds = 1) => {
  const dt = 1 / 60;
  for (let t = 0; t < seconds; t += dt) updateFlight(state, input, dt);
  return state;
};

test('forwardVector : cap neutre pointe vers -Z', () => {
  const f = forwardVector(createFlightState());
  assert.deepEqual(f, { x: -0, y: 0, z: -1 });
});

test('forwardVector : pitch à 90° pointe vers le haut', () => {
  const f = forwardVector(createFlightState({ pitch: Math.PI / 2 }));
  assert.ok(Math.abs(f.y - 1) < 1e-9);
});

test('vol horizontal : l altitude ne dérive pas', () => {
  const s = step(createFlightState({ y: 100, speed: 80 }), neutral, 10);
  assert.ok(Math.abs(s.y - 100) < 1e-6, `altitude = ${s.y}`);
  assert.equal(s.crashed, false);
});

test('en montée, la vitesse reste inférieure au vol horizontal', () => {
  const level = step(createFlightState({ speed: 100 }), neutral, 5);
  const climb = step(
    createFlightState({ speed: 100 }),
    { ...neutral, pitch: 1 },
    5
  );
  assert.ok(climb.speed < level.speed, `montée ${climb.speed} vs palier ${level.speed}`);
  assert.ok(climb.y > 100);
});

test('décrochage : le nez plonge quand la vitesse est trop faible', () => {
  const s = step(createFlightState({ speed: 20, throttle: 0 }), neutral, 2);
  assert.ok(s.speed < FLIGHT.stallSpeed);
  assert.ok(s.pitch < 0, `pitch = ${s.pitch}`);
});

test('inclinaison : un roulis à gauche amorce un virage à gauche', () => {
  const s = step(createFlightState({ roll: 0.5 }), neutral, 2);
  assert.ok(s.yaw > 0, `yaw = ${s.yaw}`);
});

test('collision sol : crash détecté au ras du relief', () => {
  const s = createFlightState({ x: 0, z: 0, y: 0.5 });
  updateFlight(s, neutral, 1 / 60);
  assert.equal(s.crashed, true);
  assert.ok(s.y >= heightAt(s.x, s.z) + 1.5);
});

test('zone de départ : relief plat autour de l origine', () => {
  assert.equal(heightAt(0, 0), 0);
  assert.equal(heightAt(30, -20), 0);
});
