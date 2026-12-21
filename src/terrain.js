import * as THREE from 'three';
import { heightAt } from './world.js';

export function createTerrain() {
  const group = new THREE.Group();

  const size = 6000;
  const segments = 96;
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2);
  const positions = geometry.attributes.position;
  for (let i = 0; i < positions.count; i++) {
    positions.setY(i, heightAt(positions.getX(i), positions.getZ(i)));
  }
  geometry.computeVertexNormals();

  const ground = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({ color: 0x5a7d4a, flatShading: true })
  );
  group.add(ground);

  const water = new THREE.Mesh(
    new THREE.PlaneGeometry(20000, 20000),
    new THREE.MeshLambertMaterial({ color: 0x2e5d7b })
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = -15;
  group.add(water);

  return group;
}
