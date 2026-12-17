
'use client';

import { Canvas, useFrame } from '@react-three/fiber';

import {
  ContactShadows,
  Environment,
  Float,
  OrbitControls,
} from '@react-three/drei';

import {
  Suspense,
  useRef,
  useEffect,
} from 'react';

import * as THREE from 'three';

import ChocolateBrigadeiro from './ChocolateBrigadeiro';
import CoconutBrigadeiro from './CoconutBrigadeiro';
import NinhoBrigadeiro from './NinhoBrigadeiro';

// ==========================
// Types
// ==========================

type Flavor = {
  id: string;
  color: string;
  sprinkle: string;
  coating: string;
};

// ==========================
// Brigadeiros Models
// ==========================

function BrigadeiroModel({
  flavor,
}: {
  flavor: Flavor;
}) {
  const group = useRef<THREE.Group>(null);

  // Avoid that Three.js hides some parts of the model during rotation
  // parts of models can be hidden when they are outside the camera frustum, so we disable frustum culling for all meshes in the group. This ensures that all parts of the brigadeiro are always rendered, regardless of their position relative to the camera.

  useEffect(() => {
    if (!group.current) return;

    group.current.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.frustumCulled = false;
      }
    });

  }, [flavor.id]);

  return (
    <group ref={group}>

      {flavor.id === 'chocolate' && (
        <ChocolateBrigadeiro />
      )}

      {flavor.id === 'coconut' && (
        <CoconutBrigadeiro />
      )}

      {flavor.id === 'ninho' && (
        <NinhoBrigadeiro />
      )}

    </group>
  );
}

// ==========================
// Exposure Control
// ==========================

function SceneExposure({
  exposure,
}: {
  exposure: number;
}) {

  useFrame(({ gl }) => {
    gl.toneMappingExposure = exposure;
  });

  return null;
}

// ==========================
// LOADING
// ==========================

function Loading() {
  return null;
}

// ==========================
// Main Brigadeiro Scene
// ==========================

export default function BrigadeiroScene({
  flavor,
}: {
  flavor: Flavor;
}) {

  const isChocolate =
    flavor.id === 'chocolate';

  const isCoconut =
    flavor.id === 'coconut';

  const isNinho =
    flavor.id === 'ninho';

  const exposure = isChocolate
    ? 0.85
    : isCoconut
    ? 0.92
    : 0.78;

  return (
    <Canvas

      shadows

      dpr={[1, 1.7]}

      camera={{
        position: [0, 0, 3.6],
        fov: 38,
        near: 0.1,
        far: 100,
      }}

      gl={{
        antialias: true,
        alpha: true,

        toneMapping:
          THREE.ACESFilmicToneMapping,

        toneMappingExposure: exposure,

        powerPreference: 'high-performance',
      }}

      style={{
        touchAction: 'none',
      }}

    >

      <SceneExposure exposure={exposure} />

      {/* ==========================
          Environment Lighting
      ========================== */}

      <ambientLight

        intensity={
          isChocolate
            ? 0.15
            : isCoconut
            ? 0.22
            : 0.28
        }

      />

      {/* ==========================
          Main Light
      ========================== */}

      <directionalLight

        position={[-3, 4, 5]}

        intensity={
          isChocolate
            ? 1.5
            : isCoconut
            ? 1.35
            : 1.4
        }

        color="#ffffff"

        castShadow

        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}

        shadow-normalBias={0.003}
        shadow-bias={-0.0001}

        shadow-camera-left={-1.5}
        shadow-camera-right={1.5}

        shadow-camera-top={1.5}
        shadow-camera-bottom={-1.5}

        shadow-camera-near={0.5}
        shadow-camera-far={15}

      />

      {/* ==========================
          FILL LIGHT
      ========================== */}

      <directionalLight

        position={[4, 1, 2]}

        intensity={
          isChocolate
            ? 0.3
            : isCoconut
            ? 0.4
            : 0.36
        }

        color="#ffffff"

      />

      {/* ==========================
          Against light
      ========================== */}

      <directionalLight

        position={[0, 3, -4]}

        intensity={
          isChocolate
            ? 0.6
            : isCoconut
            ? 0.75
            : 0.7
        }

        color="#fff5e8"

      />

      <Suspense fallback={<Loading />}>

        {/* ==========================
            Studio Environment
        ========================== */}

        <Environment

          preset="studio"

          environmentIntensity={
            isChocolate
              ? 0.35
              : isCoconut
              ? 0.45
              : 0.38
          }

        />

        {/* ==========================
            Moving Brigadeiro
        ========================== */}

        <Float

          speed={1.25}

          rotationIntensity={0.04}

          floatIntensity={0.12}

          floatingRange={[-0.08, 0.08]}

        >

          <BrigadeiroModel flavor={flavor} />

        </Float>

      </Suspense>

      {/* ==========================
          Rotation 360° controls
      ========================== */}

      <OrbitControls

        makeDefault

        target={[0, 0, 0]}

        // Permite girar o brigadeiro
        enableRotate={true}

        // avoid zooming in and out
        enableZoom={false}

        // avoid panning the camera (moving it up/down/left/right)
        enablePan={false}

        // light movement damping for smoother rotation
        enableDamping={true}
        dampingFactor={0.08}

        // manual rotation speed (when dragging the mouse)
        rotateSpeed={0.65}

        // automatic rotation of the brigadeiro when the user is not interacting with it
        autoRotate={true}
        autoRotateSpeed={0.65}

        // distance limits to prevent the camera from getting too close or too far from the brigadeiro
        minDistance={3.6}
        maxDistance={3.6}

        // vertical rotation limits to prevent the camera from going below or above the brigadeiro
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={(Math.PI * 2) / 3}

        // unlimited horizontal rotation to allow the user to rotate the brigadeiro freely around its vertical axis
        minAzimuthAngle={-Infinity}
        maxAzimuthAngle={Infinity}

      />

      {/* ==========================
          Brilliance and Shadows
      ========================== */}

      <ContactShadows

        position={[0, -1.05, 0]}

        opacity={
          isCoconut
            ? 0.22
            : isNinho
            ? 0.24
            : 0.28
        }

        scale={3.2}
        blur={3.5}
        far={2}

        resolution={512}

      />

    </Canvas>
  );
}
