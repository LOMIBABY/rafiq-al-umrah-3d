'use client';

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { HaramTextures } from './proceduralTextures';
import type { LanguageCode, PilgrimGender, UmrahStageId } from '@/types/umrah';
import { t } from '@/lib/i18n';

interface MasaCorridorProps {
  textures: HaramTextures;
  currentStage: UmrahStageId;
  saiLap: number;
  saiCompleted: boolean;
  gender: PilgrimGender;
  language: LanguageCode;
  isDaylight: boolean;
}

const LABELS = {
  safa: {
    ar: 'جبل الصفا (البداية)',
    en: 'Mount Safa (Start)',
    fr: 'Mont Safa (Départ)',
    ur: 'کوہِ صفا (آغاز)',
    id: 'Bukit Shafa (Mulai)',
    tr: 'Safa Tepesi (Başlangıç)',
  },
  marwa: {
    ar: 'جبل المروة (النهاية)',
    en: 'Mount Marwa (End)',
    fr: 'Mont Marwa (Fin)',
    ur: 'کوہِ مروہ (اختتام)',
    id: 'Bukit Marwah (Akhir)',
    tr: 'Merve Tepesi (Bitiş)',
  },
  greenZone: {
    ar: 'الميلان الأخضران',
    en: 'Green Lights Zone',
    fr: 'Zone des lumières vertes',
    ur: 'سبز بتیوں کا مقام',
    id: 'Zona Lampu Hijau',
    tr: 'Yeşil Işıklar Bölgesi',
  },
};

export function MasaCorridor({
  textures,
  currentStage,
  saiLap,
  saiCompleted,
  gender,
  language,
  isDaylight,
}: MasaCorridorProps) {
  const walkerRef = useRef<THREE.Group>(null);
  const greenArchGlowRef = useRef<THREE.MeshStandardMaterial>(null);

  // Odd laps (1, 3, 5, 7): Safa (+8.5) -> Marwa (-8.5)
  // Even laps (2, 4, 6): Marwa (-8.5) -> Safa (+8.5)
  const isOddLap = saiLap % 2 === 1;

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();

    if (greenArchGlowRef.current) {
      greenArchGlowRef.current.emissiveIntensity =
        1.1 + Math.sin(elapsed * 3.0) * 0.35;
    }

    if (walkerRef.current && currentStage === 'sai') {
      const baseSpeed = gender === 'male' ? 0.25 : 0.21;
      const u = saiCompleted ? 1 : ((elapsed * baseSpeed) % 1);
      const startZ = isOddLap ? 8.5 : -8.5;
      const endZ = isOddLap ? -8.5 : 8.5;
      const currentZ = THREE.MathUtils.lerp(startZ, endZ, u);
      walkerRef.current.position.set(13.5, 0.28, currentZ);
    }
  });

  const pillarPositions = [-7, -3.5, 0, 3.5, 7];

  return (
    <group position={[0, 0, 0]}>
      {/* Marble Corridor Floor */}
      <mesh position={[13.5, -0.01, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.08, 21]} />
        <meshStandardMaterial
          color={isDaylight ? '#eee6d6' : '#1b2b27'}
          roughness={0.35}
          metalness={0.08}
        />
      </mesh>

      {/* Center Lane Divider */}
      <mesh position={[13.5, 0.035, 0]}>
        <boxGeometry args={[0.12, 0.01, 17.5]} />
        <meshBasicMaterial color="#d4af37" transparent opacity={0.45} />
      </mesh>

      {/* Mount Safa (+Z = +9.6) */}
      <group position={[13.5, 0, 9.6]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[1.6, 2.2, 0.9, 9]} />
          <meshStandardMaterial map={textures.stoneTerrain} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.95, 0.35]}>
          <dodecahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial map={textures.stoneTerrain} roughness={0.95} />
        </mesh>
        {currentStage === 'sai' && (
          <Html position={[0, 1.9, 0]} center distanceFactor={11}>
            <div
              className={`pointer-events-none whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shadow backdrop-blur ${
                isOddLap
                  ? 'border-amber-400/70 bg-amber-950/90 text-amber-200'
                  : 'border-white/25 bg-stone-900/80 text-stone-200'
              }`}
            >
              {t(LABELS.safa, language)}
            </div>
          </Html>
        )}
      </group>

      {/* Mount Marwa (-Z = -9.6) */}
      <group position={[13.5, 0, -9.6]}>
        <mesh position={[0, 0.42, 0]} castShadow>
          <cylinderGeometry args={[1.55, 2.1, 0.84, 9]} />
          <meshStandardMaterial map={textures.stoneTerrain} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.88, -0.3]}>
          <dodecahedronGeometry args={[0.7, 0]} />
          <meshStandardMaterial map={textures.stoneTerrain} roughness={0.95} />
        </mesh>
        {currentStage === 'sai' && (
          <Html position={[0, 1.85, 0]} center distanceFactor={11}>
            <div
              className={`pointer-events-none whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[10px] font-semibold shadow backdrop-blur ${
                !isOddLap
                  ? 'border-amber-400/70 bg-amber-950/90 text-amber-200'
                  : 'border-white/25 bg-stone-900/80 text-stone-200'
              }`}
            >
              {t(LABELS.marwa, language)}
            </div>
          </Html>
        )}
      </group>

      {/* Side Colonnade Pillars */}
      {pillarPositions.map((zPos) => (
        <group key={zPos}>
          <mesh position={[11.6, 1.4, zPos]}>
            <cylinderGeometry args={[0.16, 0.19, 2.8, 12]} />
            <meshStandardMaterial
              color={isDaylight ? '#e9e0cf' : '#263834'}
              roughness={0.5}
            />
          </mesh>
          <mesh position={[15.4, 1.4, zPos]}>
            <cylinderGeometry args={[0.16, 0.19, 2.8, 12]} />
            <meshStandardMaterial
              color={isDaylight ? '#e9e0cf' : '#263834'}
              roughness={0.5}
            />
          </mesh>
        </group>
      ))}

      {/* Green Lights Zone (Al-Milayn Al-Akhdarayn) in the middle (z = -2.4 to +2.4) */}
      <group position={[13.5, 0, 0]}>
        {/* Emerald Floor Strip */}
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[4.1, 0.02, 4.8]} />
          <meshBasicMaterial color="#10b981" transparent opacity={0.22} />
        </mesh>

        {/* Two Overhead Green Light Arches */}
        {[-2.4, 2.4].map((archZ) => (
          <group key={archZ} position={[0, 2.75, archZ]}>
            <mesh>
              <boxGeometry args={[4.0, 0.14, 0.22]} />
              <meshStandardMaterial
                ref={archZ === 2.4 ? greenArchGlowRef : undefined}
                color="#10b981"
                emissive="#10b981"
                emissiveIntensity={1.2}
              />
            </mesh>
          </group>
        ))}

        {currentStage === 'sai' && (
          <Html position={[0, 3.2, 0]} center distanceFactor={11}>
            <div className="pointer-events-none whitespace-nowrap rounded-full border border-emerald-400/60 bg-emerald-950/90 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200 shadow backdrop-blur">
              {t(LABELS.greenZone, language)}
            </div>
          </Html>
        )}
      </group>

      {/* Animated Sa'i Pilgrim Orb */}
      {currentStage === 'sai' && (
        <group ref={walkerRef} position={[13.5, 0.28, 8.5]}>
          <mesh>
            <sphereGeometry args={[0.24, 20, 20]} />
            <meshStandardMaterial
              color="#34d399"
              emissive="#10b981"
              emissiveIntensity={1.5}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]}>
            <ringGeometry args={[0.3, 0.46, 24]} />
            <meshBasicMaterial color="#6ee7b7" transparent opacity={0.8} />
          </mesh>
        </group>
      )}
    </group>
  );
}
