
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

// ==========================
// TEXTURA DE LEITE EM PÓ
// ==========================

function createPowderTextures() {
  const size = 1024;
  const random = createRandom(218);

  const colorData = new Uint8Array(
    size * size * 4
  );

  const bumpData = new Uint8Array(
    size * size * 4
  );

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 4;

      const fine = random();

      const medium =
        Math.sin(x * 0.55 + Math.sin(y * 0.31)) *
        Math.cos(y * 0.48);

      const coarse =
        Math.sin(x * 0.12) *
        Math.cos(y * 0.15);

      const grain =
        fine * 0.5 +
        medium * 0.3 +
        coarse * 0.2;

      // Creme amarelinho e dourado

      colorData[index] =
        THREE.MathUtils.clamp(
          238 + grain * 22, 0, 255
        );

      colorData[index + 1] =
        THREE.MathUtils.clamp(
          201 + grain * 25, 0, 255
        );

      colorData[index + 2] =
        THREE.MathUtils.clamp(
          133 + grain * 32, 0, 255
        );

      colorData[index + 3] = 255;

      const bump =
        THREE.MathUtils.clamp(
          128 + grain * 170,
          0,
          255
        );

      bumpData[index] = bump;
      bumpData[index + 1] = bump;
      bumpData[index + 2] = bump;
      bumpData[index + 3] = 255;
    }
  }

  function makeTexture(data: Uint8Array<ArrayBuffer>) {
  const texture = new THREE.DataTexture(
    data,
    size,
    size,
    THREE.RGBAFormat
  );

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    texture.magFilter = THREE.LinearFilter;

    texture.minFilter =
      THREE.LinearMipmapLinearFilter;

    texture.generateMipmaps = true;
    texture.anisotropy = 4;
    texture.needsUpdate = true;

    return texture;
  }

  const colorMap = makeTexture(colorData);
  colorMap.colorSpace = THREE.SRGBColorSpace;

  const bumpMap = makeTexture(bumpData);

  return { colorMap, bumpMap };
}

// ==========================
// AGLOMERADOS DE LEITE EM PÓ
// ==========================

function createPowderGrain(
  random: () => number
) {
  const geometry =
    new THREE.IcosahedronGeometry(1, 0);

  const positions =
    geometry.attributes.position;

  const width = 0.007 + random() * 0.009;
  const height = 0.007 + random() * 0.010;
  const depth = 0.005 + random() * 0.008;

  const phase =
    random() * Math.PI * 2;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);

    const variation =
      1 +
      Math.sin(
        x * 8 +
        y * 6 +
        z * 7 +
        phase
      ) * 0.22;

    positions.setXYZ(
      i,
      x * width * variation,
      y * height * variation,
      z * depth * variation
    );
  }

  positions.needsUpdate = true;

  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

// ==========================
// FORMATO ARTESANAL
// ==========================

function surfaceVariation(
  x: number,
  y: number,
  z: number
) {
  return (
    1 +

    Math.sin(x * 9) *
      Math.cos(y * 8) *
      Math.sin(z * 7) * 0.015 +

    Math.sin(x * 22 + y * 17) *
      Math.cos(z * 19) * 0.005 +

    Math.sin(x * 45 + z * 32) *
      Math.cos(y * 38) * 0.0015
  );
}

// ==========================
// MODELO PRINCIPAL
// ==========================

export default function NinhoBrigadeiro() {
  const model = useMemo(() => {
    const group = new THREE.Group();

    const random = createRandom(133);

    const { colorMap, bumpMap } =
      createPowderTextures();

    const coreRadius = 0.78;

    // ==========================
    // MASSA INTERNA
    // ==========================

    const coreGeometry =
      new THREE.SphereGeometry(
        coreRadius,
        128,
        96
      );

    const corePositions =
      coreGeometry.attributes.position;

    for (
      let i = 0;
      i < corePositions.count;
      i++
    ) {
      const x = corePositions.getX(i);
      const y = corePositions.getY(i);
      const z = corePositions.getZ(i);

      const variation =
        surfaceVariation(x, y, z);

      corePositions.setXYZ(
        i,
        x * variation,
        y * variation,
        z * variation
      );
    }

    corePositions.needsUpdate = true;

    coreGeometry.computeVertexNormals();
    coreGeometry.computeBoundingSphere();

    const coreMaterial =
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',

        map: colorMap,

        bumpMap: bumpMap,
        bumpScale: 0.012,

        roughness: 1,
        metalness: 0,

        clearcoat: 0,
        specularIntensity: 0.08,

        envMapIntensity: 0.10,
      });

    const core = new THREE.Mesh(
      coreGeometry,
      coreMaterial
    );

    core.castShadow = true;
    core.receiveShadow = true;

    group.add(core);

    // ==========================
    // COBERTURA DE LEITE EM PÓ
    // ==========================

    const variants = 10;
    const total = 28000;

    const grains: THREE.InstancedMesh[] = [];

    const grainMaterial =
      new THREE.MeshPhysicalMaterial({
        color: '#ffffff',

        roughness: 1,
        metalness: 0,

        clearcoat: 0,
        specularIntensity: 0.08,

        envMapIntensity: 0.08,
      });

    for (let k = 0; k < variants; k++) {
      const geometry =
        createPowderGrain(random);

      const count =
        Math.floor(total / variants) +
        (k < total % variants ? 1 : 0);

      const mesh = new THREE.InstancedMesh(
        geometry,
        grainMaterial,
        count
      );

      mesh.castShadow = false;
      mesh.receiveShadow = true;

      grains.push(mesh);
      group.add(mesh);
    }

    // ==========================
    // PALETA AMARELINHA
    // ==========================

    const colors = [
      '#efd49b',
      '#f5dfa9',
      '#e8ca90',
      '#f8e5b7',
      '#f0d7a0',
      '#e5c58b',
      '#f4dca5',
      '#f9e7bd',
      '#ebcf95',
      '#f2d9a3',
    ];

    const dummy = new THREE.Object3D();

    const normal = new THREE.Vector3();

    const axis = new THREE.Vector3(
      0,
      0,
      1
    );

    const color = new THREE.Color();

    const goldenAngle =
      Math.PI * (3 - Math.sqrt(5));

    // ==========================
    // DISTRIBUIÇÃO DO PÓ
    // ==========================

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
        (random() - 0.5) * 0.025;

      normal.y +=
        (random() - 0.5) * 0.025;

      normal.z +=
        (random() - 0.5) * 0.025;

      normal.normalize();

      const variation = surfaceVariation(
        normal.x * coreRadius,
        normal.y * coreRadius,
        normal.z * coreRadius
      );

      // Cobertura aderida à massa

      const distance =
        coreRadius * variation -
        0.003 +
        random() * 0.007;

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
        (random() - 0.5) * 0.65
      );

      dummy.rotateY(
        (random() - 0.5) * 0.65
      );

      // Aglomerados naturais de pó

      const cluster =
        1 +

        Math.sin(normal.x * 32) *
          Math.cos(normal.y * 29) *
          Math.sin(normal.z * 27) * 0.30;

      const scale =
        (0.65 + random() * 0.75) *
        cluster;

      dummy.scale.set(
        scale,
        scale * (0.85 + random() * 0.35),
        scale * 0.85
      );

      dummy.updateMatrix();

      const variant = i % variants;

      const index =
        Math.floor(i / variants);

      grains[variant].setMatrixAt(
        index,
        dummy.matrix
      );

      color.set(
        colors[
          Math.floor(random() * colors.length)
        ]
      );

      color.multiplyScalar(
        0.94 + random() * 0.10
      );

      grains[variant].setColorAt(
        index,
        color
      );
    }

    grains.forEach((mesh) => {
      mesh.instanceMatrix.needsUpdate = true;

      if (mesh.instanceColor) {
        mesh.instanceColor.needsUpdate = true;
      }

      mesh.computeBoundingBox();
      mesh.computeBoundingSphere();
    });

    // Formato ligeiramente artesanal

    group.scale.set(
      1.02,
      0.98,
      1.01
    );

    return group;
  }, []);

  // ==========================
  // LIBERAÇÃO DE MEMÓRIA
  // ==========================

  useEffect(() => {
    return () => {
      const materials =
        new Set<THREE.Material>();

      const textures =
        new Set<THREE.Texture>();

      model.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) {
          return;
        }

        object.geometry.dispose();

        if (
          object instanceof THREE.InstancedMesh
        ) {
          object.dispose();
        }

        const list = Array.isArray(
          object.material
        )
          ? object.material
          : [object.material];

        list.forEach((material) => {
          materials.add(material);

          if (
            material instanceof
            THREE.MeshStandardMaterial
          ) {
            if (material.map) {
              textures.add(material.map);
            }

            if (material.bumpMap) {
              textures.add(material.bumpMap);
            }
          }
        });
      });

      materials.forEach((material) => {
        material.dispose();
      });

      textures.forEach((texture) => {
        texture.dispose();
      });
    };
  }, [model]);

  return <primitive object={model} />;
}
