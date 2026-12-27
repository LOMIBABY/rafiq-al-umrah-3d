'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createHaramTextures } from './proceduralTextures';
import { KaabaComplex } from './KaabaComplex';
import { MasaCorridor } from './MasaCorridor';
import { MiqatCompass } from './MiqatCompass';
import { CameraController } from './CameraController';
import { useUmrahStore } from '@/store/useUmrahStore';

function GoldenParticles({
  enabled,
  isDaylight,
}: {
  enabled: boolean;
  isDaylight: boolean;
}) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i * 2.39996) % (Math.PI * 2);
      const radius = 2.2 + ((i * 17) % 100) / 16;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = 0.6 + ((i * 31) % 100) / 22;
      arr[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (!enabled || !pointsRef.current) return;
    pointsRef.current.rotation.y = clock.getElapsedTime() * 0.035;
  });

  if (!enabled) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color={isDaylight ? '#d4af37' : '#fde68a'}
        transparent
        opacity={isDaylight ? 0.45 : 0.72}
        sizeAttenuation
      />
    </points>
  );
}

interface HaramSceneContentProps {
  isDaylight: boolean;
}

function HaramSceneContent({ isDaylight }: HaramSceneContentProps) {
  const currentStage = useUmrahStore((s) => s.currentStage);
  const tawafLap = useUmrahStore((s) => s.tawafLap);
  const tawafCompleted = useUmrahStore((s) => s.tawafCompleted);
  const saiLap = useUmrahStore((s) => s.saiLap);
  const saiCompleted = useUmrahStore((s) => s.saiCompleted);
  const gender = useUmrahStore((s) => s.gender);
  const language = useUmrahStore((s) => s.language);
  const performanceMode = useUmrahStore((s) => s.performanceMode);
  const inspectMode = useUmrahStore((s) => s.inspectMode);

  const textures = useMemo(() => createHaramTextures(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  const bgColor = isDaylight ? '#f4ede0' : '#051512';
  const fogColor = isDaylight ? '#f4ede0' : '#051512';

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[fogColor, 18, 42]} />

      <ambientLight intensity={isDaylight ? 0.95 : 0.55} />
      <directionalLight
        position={[9, 14, 7]}
        intensity={isDaylight ? 1.5 : 0.95}
        color={isDaylight ? '#fff6e0' : '#fde68a'}
        castShadow={performanceMode === 'high'}
      />
      <hemisphereLight
        args={[
          isDaylight ? '#fffaf0' : '#0d3b31',
          isDaylight ? '#d5c7ad' : '#061310',
          isDaylight ? 0.55 : 0.45,
        ]}
      />

      {currentStage === 'tahallul' && (
        <pointLight position={[0, 4.5, 0]} color="#fbbf24" intensity={2.6} distance={12} />
      )}

      <KaabaComplex
        textures={textures}
        currentStage={currentStage}
        tawafLap={tawafLap}
        tawafCompleted={tawafCompleted}
        language={language}
        performanceMode={performanceMode}
        isDaylight={isDaylight}
      />

      <MasaCorridor
        textures={textures}
        currentStage={currentStage}
        saiLap={saiLap}
        saiCompleted={saiCompleted}
        gender={gender}
        language={language}
        isDaylight={isDaylight}
      />

      <MiqatCompass
        currentStage={currentStage}
        language={language}
        isDaylight={isDaylight}
      />

      <GoldenParticles
        enabled={performanceMode === 'high'}
        isDaylight={isDaylight}
      />

      <CameraController
        currentStage={currentStage}
        inspectMode={inspectMode}
      />
    </>
  );
}

export function HaramScene({ isDaylight }: { isDaylight: boolean }) {
  const performanceMode = useUmrahStore((s) => s.performanceMode);

  return (
    <div className="fixed inset-0 z-0 h-full w-full">
      <Canvas
        shadows={performanceMode === 'high'}
        dpr={performanceMode === 'high' ? [1, 2] : [1, 1]}
        camera={{ position: [5.4, 3.6, 5.4], fov: 46, near: 0.1, far: 100 }}
        gl={{
          antialias: performanceMode === 'high',
          powerPreference: performanceMode === 'high' ? 'high-performance' : 'low-power',
        }}
      >
        <HaramSceneContent isDaylight={isDaylight} />
      </Canvas>
    </div>
  );
}
