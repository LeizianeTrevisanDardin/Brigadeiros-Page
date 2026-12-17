
'use client';

import { useMemo, useEffect } from 'react';
import * as THREE from 'three';

function createRandom(initialSeed: number) {
  let seed = initialSeed;

  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

// Criação das pequenas fibras de coco
function createCoconutFlake(
  random: () => number
) {
  const geometry = new THREE.SphereGeometry(
    1,
    12,
    8
  );

  const positions = geometry.attributes.position;

  const width = 0.009 + random() * 0.010;
  const height = 0.025 + random() * 0.025;
  const depth = 0.005 + random() * 0.006;

  const curve = 0.004 + random() * 0.007;
  const phase = random() * Math.PI * 2;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);

    const irregularity =
      1 + Math.sin(y * 5 + phase) * 0.18;

    const nx =
      x * width * irregularity;

    const ny =
      y * height;

    const nz =
      z * depth +
      Math.cos(y * 2.5 + phase) * curve;

    positions.setXYZ(
      i,
      nx + ny * 0.12,
      ny,
      nz
    );
  }

  positions.needsUpdate = true;

  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}

export default function CoconutBrigadeiro() {
  const model = useMemo(() => {
    const group = new THREE.Group();
    const random = createRandom(87);

    // MASSA INTERNA

    const coreRadius = 0.76;

    const coreGeometry = new THREE.SphereGeometry(
      coreRadius,
      64,
      48
    );

    const coreMaterial = new THREE.MeshStandardMaterial({
      color: '#d9c8a7',
      roughness: 0.95,
      metalness: 0,
      envMapIntensity: 0.2,
    });

    const core = new THREE.Mesh(
      coreGeometry,
      coreMaterial
    );

    core.castShadow = true;
    core.receiveShadow = true;

    group.add(core);

    // FIBRAS DE COCO

    const variants = 12;
    const total = 3400;

    const flakes: THREE.InstancedMesh[] = [];

    const flakeMaterial =
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.95,
        metalness: 0,
        envMapIntensity: 0.2,
      });

    for (let k = 0; k < variants; k++) {
      const geometry =
        createCoconutFlake(random);

      const count =
        Math.floor(total / variants) +
        (k < total % variants ? 1 : 0);

      const mesh = new THREE.InstancedMesh(
        geometry,
        flakeMaterial,
        count
      );

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      flakes.push(mesh);
      group.add(mesh);
    }

    // TONS NATURAIS DO COCO

    const colors = [
      '#f5ecd9',
      '#f1e4ce',
      '#e8dbc3',
      '#fff5e4',
      '#e4d3b6',
      '#f7edda',
      '#eddfc7',
      '#dac3a0',
      '#f9f0df',
      '#e6d5b7',
    ];

    const dummy = new THREE.Object3D();
    const normal = new THREE.Vector3();
    const axis = new THREE.Vector3(0, 0, 1);
    const color = new THREE.Color();

    const goldenAngle =
      Math.PI * (3 - Math.sqrt(5));

    // DISTRIBUIÇÃO DAS FIBRAS

    for (let i = 0; i < total; i++) {
      const y =
        1 - (2 * (i + 0.5)) / total;

      const radius = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;

      normal.set(
        Math.cos(theta) * radius,
        y,
        Math.sin(theta) * radius
      );

      normal.x +=
        (random() - 0.5) * 0.035;

      normal.y +=
        (random() - 0.5) * 0.035;

      normal.z +=
        (random() - 0.5) * 0.035;

      normal.normalize();

      const distance =
        coreRadius +
        0.004 +
        random() * 0.014;

      dummy.position
        .copy(normal)
        .multiplyScalar(distance);

      dummy.quaternion.setFromUnitVectors(
        axis,
        normal
      );

      dummy.rotateZ(
        random() * Math.PI * 2
      );

      dummy.rotateX(
        (random() - 0.5) * 0.9
      );

      dummy.rotateY(
        (random() - 0.5) * 0.9
      );

      dummy.scale.set(
        0.65 + random() * 0.85,
        0.7 + random() * 0.9,
        0.8 + random() * 0.4
      );

      dummy.updateMatrix();

      const variant = i % variants;
      const index = Math.floor(i / variants);

      flakes[variant].setMatrixAt(
        index,
        dummy.matrix
      );

      color.set(
        colors[Math.floor(random() * colors.length)]
      );

      flakes[variant].setColorAt(
        index,
        color
      );
    }

    flakes.forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;

      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
    });

    return group;
  }, []);

  useEffect(() => {
    return () => {
      const materials = new Set<THREE.Material>();

      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return;

        object.geometry.dispose();

        if (object instanceof THREE.InstancedMesh) {
          object.dispose();
        }

        const list = Array.isArray(object.material)
          ? object.material
          : [object.material];

        list.forEach((material) => {
          materials.add(material);
        });
      });

      materials.forEach((material) => {
        material.dispose();
      });
    };
  }, [model]);

  return <primitive object={model} />;
}
