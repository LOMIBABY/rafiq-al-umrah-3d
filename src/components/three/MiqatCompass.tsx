'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { LanguageCode, UmrahStageId } from '@/types/umrah';
import { t } from '@/lib/i18n';

interface MiqatCompassProps {
  currentStage: UmrahStageId;
  language: LanguageCode;
  isDaylight: boolean;
}

const COMPASS_LABEL = {
  ar: 'نحو مكة المكرمة',
  en: 'Direction to Makkah',
  fr: 'Direction de La Mecque',
  ur: 'مکہ مکرمہ کی سمت',
  id: 'Arah ke Makkah',
  tr: 'Mekke Yönü',
};

export function MiqatCompass({
  currentStage,
  language,
  isDaylight,
}: MiqatCompassProps) {
  const outerRingRef = useRef<THREE.Mesh>(null);
  const pulsePathRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z = elapsed * 0.15;
    }
    if (pulsePathRef.current) {
      pulsePathRef.current.children.forEach((child, idx) => {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = 0.25 + 0.55 * Math.abs(Math.sin(elapsed * 2.2 - idx * 0.6));
      });
    }
  });

  if (currentStage !== 'ihram') return null;

  return (
    <group position={[-9.5, 0, 9.5]}>
      {/* Minimalist Marble Base Pedestal */}
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <cylinderGeometry args={[2.3, 2.5, 0.1, 36]} />
        <meshStandardMaterial
          color={isDaylight ? '#eae2d3' : '#122923'}
          roughness={0.35}
        />
      </mesh>

      {/* Stylized Golden Astrolabe Outer Ring */}
      <mesh
        ref={outerRingRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.16, 0]}
      >
        <ringGeometry args={[1.65, 1.85, 48]} />
        <meshStandardMaterial
          color="#d4af37"
          metalness={0.85}
          roughness={0.22}
          emissive="#8a6816"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* Compass Needle pointing directly toward Kaaba at [0, 0, 0] (angle = -3*PI/4 in XZ -> rotated +45deg) */}
      <group rotation={[0, -Math.PI / 4, 0]} position={[0, 0.25, 0]}>
        <mesh position={[0, 0, -0.55]} rotation={[-Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.26, 1.2, 4]} />
          <meshStandardMaterial
            color="#f5d061"
            metalness={0.85}
            roughness={0.2}
            emissive="#d4af37"
            emissiveIntensity={0.5}
          />
        </mesh>
        <mesh position={[0, 0, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.18, 0.85, 4]} />
          <meshStandardMaterial color="#334155" roughness={0.5} />
        </mesh>
      </group>

      {/* Animated Golden Path Chevrons toward Kaaba */}
      <group
        ref={pulsePathRef}
        rotation={[0, -Math.PI / 4, 0]}
        position={[0, 0.08, 0]}
      >
        {[1, 2, 3, 4].map((step) => (
          <mesh
            key={step}
            position={[0, 0, -2.4 - step * 1.4]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <ringGeometry args={[0.22, 0.36, 3]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.6} />
          </mesh>
        ))}
      </group>

      <Html position={[0, 1.4, 0]} center distanceFactor={10}>
        <div className="pointer-events-none whitespace-nowrap rounded-full border border-amber-400/50 bg-stone-950/85 px-3 py-1 text-xs font-semibold text-amber-200 shadow-lg backdrop-blur">
          {t(COMPASS_LABEL, language)}
        </div>
      </Html>
    </group>
  );
}
