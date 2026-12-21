import * as THREE from 'three';

export function createPlane() {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshLambertMaterial({ color: 0x5b6b3a });
  const wingMat = new THREE.MeshLambertMaterial({ color: 0x4c5a30 });
  const darkMat = new THREE.MeshLambertMaterial({ color: 0x2e3320 });
  const glassMat = new THREE.MeshLambertMaterial({ color: 0x223344 });
  const metalMat = new THREE.MeshLambertMaterial({ color: 0x777777 });

  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.35, 6, 8), bodyMat);
  fuselage.rotation.x = Math.PI / 2;
  group.add(fuselage);

  const cowling = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.55, 1, 8), darkMat);
  cowling.rotation.x = Math.PI / 2;
  cowling.position.z = -3;
  group.add(cowling);

  const prop = new THREE.Group();
  prop.position.z = -3.6;
  const bladeGeo = new THREE.BoxGeometry(0.18, 2.6, 0.06);
  prop.add(new THREE.Mesh(bladeGeo, darkMat));
  const blade2 = new THREE.Mesh(bladeGeo, darkMat);
  blade2.rotation.z = Math.PI / 2;
  prop.add(blade2);
  const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.5, 8), metalMat);
  spinner.rotation.x = -Math.PI / 2;
  spinner.position.z = -0.3;
  prop.add(spinner);
  group.add(prop);
  group.userData.prop = prop;

  const wing = new THREE.Mesh(new THREE.BoxGeometry(11, 0.18, 1.7), wingMat);
  wing.position.set(0, -0.15, -0.4);
  group.add(wing);

  const stabilizer = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.12, 1), wingMat);
  stabilizer.position.set(0, 0.1, 2.7);
  group.add(stabilizer);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.4, 1.2), wingMat);
  fin.position.set(0, 0.8, 2.7);
  group.add(fin);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), glassMat);
  canopy.scale.set(1, 0.8, 1.6);
  canopy.position.set(0, 0.5, -0.8);
  group.add(canopy);

  const strutGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6);
  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.15, 10);
  for (const side of [-1, 1]) {
    const strut = new THREE.Mesh(strutGeo, metalMat);
    strut.position.set(side * 1.2, -0.65, -0.4);
    group.add(strut);
    const wheel = new THREE.Mesh(wheelGeo, darkMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(side * 1.2, -1.05, -0.4);
    group.add(wheel);
  }
  const tailWheel = new THREE.Mesh(wheelGeo, darkMat);
  tailWheel.rotation.z = Math.PI / 2;
  tailWheel.scale.set(0.6, 0.6, 0.6);
  tailWheel.position.set(0, -0.45, 2.8);
  group.add(tailWheel);

  return group;
}
