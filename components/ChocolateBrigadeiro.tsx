
'use client';

import { useMemo, useEffect } from 'react';
import * as THREE from 'three';

// Seeded random number generator
function createRandom(initialSeed: number) {
  let seed = initialSeed;

  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

// ==========================================
// CHOCOLATE PIECE GEOMETRY
// ==========================================

function createChocolatePiece(
  random: () => number
) {
  const geometry = new THREE.SphereGeometry(
    1,
    20,
    16
  );

  const positions = geometry.attributes.position;

  const width = 0.055 + random() * 0.035;
  const height = 0.045 + random() * 0.025;
  const depth = 0.023 + random() * 0.012;

  const roundness = 0.48 + random() * 0.18;
  const phase = random() * Math.PI * 2;

  // Create rounded and organic edges
  function rounded(value: number) {
    return (
      Math.sign(value) *
      Math.pow(Math.abs(value), roundness)
    );
  }

  // Apply natural geometric variations
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);

    const variation =
      1 +
      Math.sin(x * 4 + phase) *
      Math.cos(y * 5) * 0.06;

    positions.setXYZ(
      i,
      rounded(x) * width * variation,
      rounded(y) * height * variation,
      rounded(z) * depth * variation
    );
  }

  positions.needsUpdate = true;

  geometry.computeVertexNormals();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();

  return geometry;
}

// ==========================================
// CHOCOLATE BRIGADEIRO MODEL
// ==========================================

export default function ChocolateBrigadeiro() {
  const model = useMemo(() => {
    const group = new THREE.Group();
    const random = createRandom(42);

    const coreRadius = 0.76;

    // ======================================
    // CHOCOLATE CORE
    // ======================================

    const coreGeometry = new THREE.SphereGeometry(
      coreRadius,
      64,
      48
    );

    const coreMaterial = new THREE.MeshStandardMaterial({
      color: '#60351f',
      roughness: 0.85,
      metalness: 0,
      envMapIntensity: 0.35,
    });

    const core = new THREE.Mesh(
      coreGeometry,
      coreMaterial
    );

    core.castShadow = true;
    core.receiveShadow = true;

    group.add(core);

    // ======================================
    // CHOCOLATE COATING
    // ======================================

    const variants = 12;
    const total = 600;

    const chunks: THREE.InstancedMesh[] = [];

    const chocolateMaterial =
      new THREE.MeshStandardMaterial({
        color: '#ffffff',
        roughness: 0.68,
        metalness: 0,
        envMapIntensity: 0.45,
      });

    // Create geometry variants using instanced meshes
    // to reduce the number of draw calls

    for (let k = 0; k < variants; k++) {
      const geometry =
        createChocolatePiece(random);

      const count =
        Math.floor(total / variants) +
        (k < total % variants ? 1 : 0);

      const mesh = new THREE.InstancedMesh(
        geometry,
        chocolateMaterial,
        count
      );

      mesh.castShadow = true;
      mesh.receiveShadow = true;

      chunks.push(mesh);
      group.add(mesh);
    }

    // ======================================
    // NATURAL CHOCOLATE COLOR PALETTE
    // ======================================

    const colors = [
      '#895436',
      '#925c3e',
      '#a16a49',
      '#835032',
      '#986142',
      '#a87351',
      '#79472e',
      '#90593b',
    ];

    // Reusable objects for instance transformations

    const dummy = new THREE.Object3D();
    const normal = new THREE.Vector3();
    const axis = new THREE.Vector3(0, 0, 1);
    const color = new THREE.Color();

    const goldenAngle =
      Math.PI * (3 - Math.sqrt(5));

    // ======================================
    // CHOCOLATE PIECE DISTRIBUTION
    // ======================================

    for (let i = 0; i < total; i++) {
      const y =
        1 - (2 * (i + 0.5)) / total;

      const radius = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;

      // Distribute pieces across the sphere
      // using the Fibonacci sphere method

      normal.set(
        Math.cos(theta) * radius,
        y,
        Math.sin(theta) * radius
      );

      // Add subtle randomness to the distribution

      normal.x +=
        (random() - 0.5) * 0.035;

      normal.y +=
        (random() - 0.5) * 0.035;

      normal.z +=
        (random() - 0.5) * 0.035;

      normal.normalize();

      // Position each piece on the chocolate surface

      const distance =
        coreRadius + 0.005 + random() * 0.012;

      dummy.position
        .copy(normal)
        .multiplyScalar(distance);

      // Align each piece with the surface normal

      dummy.quaternion.setFromUnitVectors(
        axis,
        normal
      );

      // Apply random rotations for an organic appearance

      dummy.rotateZ(
        random() * Math.PI * 2
      );

      dummy.rotateX(
        (random() - 0.5) * 0.4
      );

      dummy.rotateY(
        (random() - 0.5) * 0.4
      );

      // Apply natural size variations

      dummy.scale.set(
        0.85 + random() * 0.45,
        0.85 + random() * 0.45,
        0.85 + random() * 0.25
      );

      dummy.updateMatrix();

      const variant = i % variants;
      const index = Math.floor(i / variants);

      // Update the instance transformation

      chunks[variant].setMatrixAt(
        index,
        dummy.matrix
      );

      // Assign a random chocolate color

      color.set(
        colors[Math.floor(random() * colors.length)]
      );

      chunks[variant].setColorAt(
        index,
        color
      );
    }

    // ======================================
    // UPDATE INSTANCE BUFFERS
    // ======================================

    chunks.forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;

      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
    });

    return group;
  }, []);

  // ==========================================
  // RESOURCE CLEANUP
  // ==========================================

  useEffect(() => {
    return () => {
      const materials = new Set<THREE.Material>();

      // Dispose of geometries and instanced meshes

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

      // Dispose of shared materials

      materials.forEach((material) => {
        material.dispose();
      });
    };
  }, [model]);

  // Render the procedural 3D model

  return <primitive object={model} />;
}
