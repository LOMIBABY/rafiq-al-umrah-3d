'use client';

import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import type { UmrahStageId } from '@/types/umrah';

interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<UmrahStageId, CameraPreset> = {
  welcome: {
    position: [5.4, 3.6, 5.4],
    target: [0, 1.35, 0],
  },
  ihram: {
    position: [-12.2, 4.4, 13.6],
    target: [-6.5, 0.8, 6.5],
  },
  masjid: {
    position: [7.6, 4.2, 7.6],
    target: [0, 1.5, 0],
  },
  tawaf: {
    position: [0.4, 8.2, 7.8],
    target: [0, 0.9, 0],
  },
  maqam: {
    position: [6.4, 2.8, 4.0],
    target: [3.2, 0.9, 0.6],
  },
  sai: {
    position: [6.2, 6.6, 12.2],
    target: [13.5, 0.9, 1.5],
  },
  tahallul: {
    position: [4.8, 3.2, 5.8],
    target: [0, 1.5, 0],
  },
};

interface CameraControllerProps {
  currentStage: UmrahStageId;
  inspectMode: boolean;
}

export function CameraController({
  currentStage,
  inspectMode,
}: CameraControllerProps) {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const desiredPos = useRef(new THREE.Vector3(...CAMERA_PRESETS.welcome.position));
  const desiredTarget = useRef(new THREE.Vector3(...CAMERA_PRESETS.welcome.target));
  const isTransitioning = useRef(false);

  useEffect(() => {
    const preset = CAMERA_PRESETS[currentStage] ?? CAMERA_PRESETS.welcome;
    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);
    isTransitioning.current = true;
  }, [currentStage]);

  useFrame((_, delta) => {
    if (inspectMode) return;
    if (!isTransitioning.current && currentStage !== 'welcome') return;

    const damping = Math.min(1, delta * 3.2);
    camera.position.lerp(desiredPos.current, damping);

    if (controlsRef.current) {
      controlsRef.current.target.lerp(desiredTarget.current, damping);
      controlsRef.current.update();
    } else {
      camera.lookAt(desiredTarget.current);
    }

    if (
      camera.position.distanceTo(desiredPos.current) < 0.04 &&
      (!controlsRef.current ||
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04)
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={inspectMode}
      enableDamping
      dampingFactor={0.07}
      minDistance={3.2}
      maxDistance={26}
      maxPolarAngle={Math.PI / 2 - 0.06}
      minPolarAngle={0.2}
    />
  );
}
