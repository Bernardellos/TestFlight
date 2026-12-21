import { heightAt } from './world.js';

export const FLIGHT = {
  minSpeed: 25,
  maxSpeed: 160,
  stallSpeed: 45,
  throttleResponse: 0.6,
  gravitySpeedEffect: 9.81 * 0.5,
  pitchRate: 1.1,
  rollRate: 2.4,
  yawRate: 0.5,
  turnRate: 0.9,
  throttleRate: 0.5,
  maxPitch: 1.35,
};

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export function createFlightState({
  x = 0,
  y = 90,
  z = 0,
  yaw = 0,
  pitch = 0,
  roll = 0,
  speed = 75,
  throttle = 0.75,
} = {}) {
  return { x, y, z, yaw, pitch, roll, speed, throttle, crashed: false };
}

export function forwardVector(state) {
  const cp = Math.cos(state.pitch);
  return {
    x: -Math.sin(state.yaw) * cp,
    y: Math.sin(state.pitch),
    z: -Math.cos(state.yaw) * cp,
  };
}

export function updateFlight(state, input, dt, groundAt = heightAt) {
  const authority = clamp(state.speed / 80, 0.25, 1.2);

  state.throttle = clamp(state.throttle + input.throttle * FLIGHT.throttleRate * dt, 0, 1);
  state.pitch = clamp(
    state.pitch + input.pitch * FLIGHT.pitchRate * authority * dt,
    -FLIGHT.maxPitch,
    FLIGHT.maxPitch
  );
  state.roll += input.roll * FLIGHT.rollRate * dt;
  state.yaw += input.yaw * FLIGHT.yawRate * authority * dt;
  state.yaw += Math.sin(state.roll) * FLIGHT.turnRate * authority * dt;

  const targetSpeed = FLIGHT.minSpeed + state.throttle * (FLIGHT.maxSpeed - FLIGHT.minSpeed);
  const gravityEffect = -Math.sin(state.pitch) * FLIGHT.gravitySpeedEffect;
  state.speed +=
    (targetSpeed - state.speed) * FLIGHT.throttleResponse * dt + gravityEffect * dt;
  state.speed = clamp(state.speed, 0, FLIGHT.maxSpeed * 1.3);

  if (state.speed < FLIGHT.stallSpeed) {
    const stallFactor = (FLIGHT.stallSpeed - state.speed) / FLIGHT.stallSpeed;
    state.pitch -= stallFactor * 1.5 * dt;
  }

  const f = forwardVector(state);
  state.x += f.x * state.speed * dt;
  state.y += f.y * state.speed * dt;
  state.z += f.z * state.speed * dt;

  const ground = groundAt(state.x, state.z);
  state.crashed = state.y <= ground + 1.5;
  if (state.crashed) {
    state.y = ground + 1.5;
  }

  return state;
}
