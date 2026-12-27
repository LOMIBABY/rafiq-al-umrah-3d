'use client';

import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import type { HaramTextures } from './proceduralTextures';
import type { LanguageCode, PerformanceMode, UmrahStageId } from '@/types/umrah';
import { t } from '@/lib/i18n';

interface KaabaComplexProps {
  textures: HaramTextures;
  currentStage: UmrahStageId;
  tawafLap: number;
  tawafCompleted: boolean;
  language: LanguageCode;
  performanceMode: PerformanceMode;
  isDaylight: boolean;
}

const LABELS = {
  blackStone: {
    ar: 'الحجر الأسود (البداية والنهاية)',
    en: 'Black Stone (Start / End)',
    fr: 'Pierre Noire (Départ / Fin)',
    ur: 'حجرِ اسود (آغاز و اختتام)',
    id: 'Hajar Aswad (Mulai / Akhir)',
    tr: 'Hacer-ül Esved (Başlangıç / Bitiş)',
  },
  yemeniCorner: {
    ar: 'الركن اليماني',
    en: 'Yemeni Corner',
    fr: 'Coin Yéménite',
    ur: 'رکنِ یمانی',
    id: 'Rukun Yamani',
    tr: 'Rükn-i Yemani',
  },
  hijrIsmail: {
    ar: 'حجر إسماعيل (طُف من خارجه)',
    en: 'Hijr Ismail (Walk Outside)',
    fr: 'Hijr Ismail (Passez à l’extérieur)',
    ur: 'حجرِ اسماعیل (باہر سے طواف)',
    id: 'Hijr Ismail (Berjalan di Luar)',
    tr: 'Hicr-i İsmail (Dışından Yürüyün)',
  },
  maqamIbrahim: {
    ar: 'مقام إبراهيم',
    en: 'Maqam Ibrahim',
    fr: 'Maqam Ibrahim',
    ur: 'مقامِ ابراہیم',
    id: 'Maqam Ibrahim',
    tr: 'Makam-ı İbrahim',
  },
  zamzam: {
    ar: 'ماء زمزم',
    en: 'Zamzam Water',
    fr: 'Eau de Zamzam',
    ur: 'آبِ زمزم',
    id: 'Air Zamzam',
    tr: 'Zemzem Suyu',
  },
};

export function KaabaComplex({
  textures,
  currentStage,
  tawafLap,
  tawafCompleted,
  language,
  performanceMode,
  isDaylight,
}: KaabaComplexProps) {
  const pilgrimOrbRef = useRef<THREE.Group>(null);
  const blackStoneGlowRef = useRef<THREE.Mesh>(null);
  const yemeniGlowRef = useRef<THREE.Mesh>(null);
  const kaabaHeroGroupRef = useRef<THREE.Group>(null);

  // Materials for the 6 faces of the Kaaba cube:
  // [+X (Door/NE), -X (SW), +Y (Roof), -Y (Bottom), +Z (South/Yemeni-BlackStone), -Z (North/Hijr)]
  const kaabaMaterials = useMemo(() => {
    const darkRoof = new THREE.MeshStandardMaterial({
      color: '#1b1d22',
      roughness: 0.85,
      metalness: 0.1,
    });
    const wallMat = new THREE.MeshStandardMaterial({
      map: textures.kiswaWall,
      roughness: 0.65,
      metalness: 0.18,
    });
    const doorMat = new THREE.MeshStandardMaterial({
      map: textures.kiswaDoorWall,
      roughness: 0.55,
      metalness: 0.25,
    });
    return [doorMat, wallMat, darkRoof, darkRoof, wallMat, wallMat];
  }, [textures]);

  // Semi-circular Hijr Ismail (Hatim) arc on -Z side
  const hatimGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const outerR = 1.65;
    const innerR = 1.42;
    shape.absarc(0, 0, outerR, 0, Math.PI, false);
    shape.absarc(0, 0, innerR, Math.PI, 0, true);
    shape.closePath();

    const extrude = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 28,
    });
    extrude.rotateX(-Math.PI / 2);
    return extrude;
  }, []);

  // Counter-clockwise Tawaf path ring (radius 3.45 clears Hijr Ismail cleanly)
  const tawafRadius = 3.45;
  const startAngle = -Math.PI / 4; // SE corner = Black Stone (+X, +Z)

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();

    if (currentStage === 'welcome' && kaabaHeroGroupRef.current) {
      kaabaHeroGroupRef.current.rotation.y = elapsed * 0.08;
    } else if (kaabaHeroGroupRef.current) {
      kaabaHeroGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        kaabaHeroGroupRef.current.rotation.y,
        0,
        0.06
      );
    }

    // Pulse Black Stone & Yemeni Corner beacons
    const pulse = 0.85 + Math.sin(elapsed * 2.6) * 0.2;
    if (blackStoneGlowRef.current) {
      blackStoneGlowRef.current.scale.setScalar(pulse);
    }
    if (yemeniGlowRef.current) {
      yemeniGlowRef.current.scale.setScalar(0.9 + Math.cos(elapsed * 2.2) * 0.15);
    }

    // Animate pilgrim marker along counter-clockwise Tawaf loop
    if (pilgrimOrbRef.current && currentStage === 'tawaf') {
      const lapSpeed = performanceMode === 'battery' ? 0.28 : 0.42;
      const lapProgress = tawafCompleted ? 1 : ((elapsed * lapSpeed) % 1);
      // Counter-clockwise: angle increases from startAngle (-PI/4) by 2*PI
      const theta = startAngle + lapProgress * Math.PI * 2;
      const px = Math.cos(theta) * tawafRadius;
      const pz = -Math.sin(theta) * tawafRadius;
      pilgrimOrbRef.current.position.set(px, 0.26, pz);
    }
  });

  const showTawafMarkers =
    currentStage === 'tawaf' ||
    currentStage === 'masjid' ||
    currentStage === 'maqam' ||
    currentStage === 'tahallul';

  return (
    <group ref={kaabaHeroGroupRef}>
      {/* Mataf Circular Marble Plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[10.2, 64]} />
        <meshStandardMaterial
          map={textures.matafMarble}
          roughness={isDaylight ? 0.32 : 0.25}
          metalness={0.08}
        />
      </mesh>

      {/* Subtle Outer Haram Colonnade Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
        <ringGeometry args={[10.2, 12.6, 64]} />
        <meshStandardMaterial
          color={isDaylight ? '#d5c7ad' : '#122822'}
          roughness={0.75}
        />
      </mesh>

      {/* Shadharwan (White Marble Plinth under Kaaba) */}
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[2.76, 0.24, 2.76]} />
        <meshStandardMaterial color="#efe9dc" roughness={0.28} metalness={0.08} />
      </mesh>

      {/* Holy Kaaba Cube */}
      <mesh position={[0, 1.62, 0]} material={kaabaMaterials} castShadow>
        <boxGeometry args={[2.45, 2.8, 2.45]} />
      </mesh>

      {/* Hijr Ismail (Hatim) semi-circular wall on -Z (North-West) side */}
      <mesh
        geometry={hatimGeometry}
        position={[0, 0.01, -1.35]}
        castShadow
      >
        <meshStandardMaterial color="#f5f0e4" roughness={0.3} metalness={0.06} />
      </mesh>

      {/* Hijr Ismail Warning Arc (Walk Outside) */}
      {showTawafMarkers && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -1.35]}>
          <ringGeometry args={[1.68, 1.82, 32, 1, 0, Math.PI]} />
          <meshBasicMaterial color="#e67e22" transparent opacity={0.75} />
        </mesh>
      )}

      {/* Black Stone (Hajar Al-Aswad) Corner (+X, +Z) */}
      <group position={[1.26, 0.72, 1.26]}>
        <mesh>
          <cylinderGeometry args={[0.14, 0.16, 0.24, 20]} />
          <meshStandardMaterial color="#c0c7cf" metalness={0.85} roughness={0.2} />
        </mesh>
        <mesh position={[0.04, 0, 0.04]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color="#18181b" roughness={0.25} />
        </mesh>
        <mesh ref={blackStoneGlowRef}>
          <sphereGeometry args={[0.24, 16, 16]} />
          <meshBasicMaterial
            color="#10b981"
            transparent
            opacity={currentStage === 'tawaf' ? 0.55 : 0.28}
          />
        </mesh>
      </group>

      {/* Green Start/Finish Line extending from Black Stone across the Mataf */}
      {showTawafMarkers && (
        <mesh
          rotation={[-Math.PI / 2, -Math.PI / 4, 0]}
          position={[2.7, 0.02, 2.7]}
        >
          <planeGeometry args={[4.2, 0.16]} />
          <meshBasicMaterial
            color="#10b981"
            transparent
            opacity={currentStage === 'tawaf' ? 0.85 : 0.35}
          />
        </mesh>
      )}

      {/* Yemeni Corner (-X, +Z) Golden Beacon */}
      <group position={[-1.25, 0.72, 1.25]}>
        <mesh ref={yemeniGlowRef}>
          <sphereGeometry args={[0.22, 16, 16]} />
          <meshBasicMaterial
            color="#f59e0b"
            transparent
            opacity={currentStage === 'tawaf' ? 0.65 : 0.25}
          />
        </mesh>
      </group>

      {/* Tawaf Counter-Clockwise Path Ring & Yemeni-to-Black-Stone Golden Arc */}
      {currentStage === 'tawaf' && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
            <ringGeometry args={[tawafRadius - 0.12, tawafRadius + 0.12, 72]} />
            <meshBasicMaterial
              color="#d4af37"
              transparent
              opacity={0.35}
            />
          </mesh>
          {/* Highlighted Yemeni Corner -> Black Stone Arc (South side) */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
            <ringGeometry
              args={[
                tawafRadius - 0.18,
                tawafRadius + 0.18,
                24,
                1,
                Math.PI * 1.25,
                Math.PI * 0.5,
              ]}
            />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.8} />
          </mesh>

          {/* Animated Pilgrim Lap Orb */}
          <group ref={pilgrimOrbRef} position={[2.44, 0.26, 2.44]}>
            <mesh>
              <sphereGeometry args={[0.22, 20, 20]} />
              <meshStandardMaterial
                color="#34d399"
                emissive="#10b981"
                emissiveIntensity={1.6}
                roughness={0.2}
              />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.22, 0]}>
              <ringGeometry args={[0.28, 0.42, 24]} />
              <meshBasicMaterial color="#6ee7b7" transparent opacity={0.75} />
            </mesh>
            {performanceMode === 'high' && (
              <pointLight color="#34d399" intensity={2.2} distance={3.5} />
            )}
          </group>
        </group>
      )}

      {/* Maqam Ibrahim Monument (+X Northeast of Kaaba) */}
      <group position={[3.6, 0, 0.4]}>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.45, 0.52, 0.16, 24]} />
          <meshStandardMaterial color="#f0e8d8" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.24, 0.28, 0.56, 20]} />
          <meshStandardMaterial
            color="#d4af37"
            metalness={0.85}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0, 0.78, 0]}>
          <sphereGeometry args={[0.25, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color="#f6d878"
            metalness={0.9}
            roughness={0.18}
          />
        </mesh>
        {currentStage === 'maqam' && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
            <ringGeometry args={[0.62, 0.82, 32]} />
            <meshBasicMaterial color="#fbbf24" transparent opacity={0.8} />
          </mesh>
        )}
      </group>

      {/* Zamzam Drinking Station indicator (active during Maqam stage) */}
      {currentStage === 'maqam' && (
        <group position={[5.1, 0, 1.8]}>
          <mesh position={[0, 0.35, 0]}>
            <cylinderGeometry args={[0.28, 0.32, 0.7, 20]} />
            <meshStandardMaterial
              color="#38bdf8"
              metalness={0.35}
              roughness={0.2}
              emissive="#0284c7"
              emissiveIntensity={0.4}
            />
          </mesh>
          <Html position={[0, 1.05, 0]} center distanceFactor={10}>
            <div className="pointer-events-none whitespace-nowrap rounded-full border border-sky-300/40 bg-slate-950/85 px-2.5 py-1 text-[11px] font-medium text-sky-200 shadow-lg backdrop-blur">
              {t(LABELS.zamzam, language)}
            </div>
          </Html>
        </group>
      )}

      {/* Landmark 3D Floating Labels */}
      {currentStage === 'tawaf' && (
        <>
          <Html position={[1.55, 1.4, 1.55]} center distanceFactor={11}>
            <div className="pointer-events-none whitespace-nowrap rounded-full border border-emerald-400/50 bg-emerald-950/85 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-200 shadow-md backdrop-blur">
              {t(LABELS.blackStone, language)} ({tawafLap}/7)
            </div>
          </Html>
          <Html position={[-1.55, 1.35, 1.55]} center distanceFactor={11}>
            <div className="pointer-events-none whitespace-nowrap rounded-full border border-amber-400/50 bg-amber-950/85 px-2.5 py-0.5 text-[10px] font-semibold text-amber-200 shadow-md backdrop-blur">
              {t(LABELS.yemeniCorner, language)}
            </div>
          </Html>
          <Html position={[0, 0.9, -2.55]} center distanceFactor={11}>
            <div className="pointer-events-none whitespace-nowrap rounded-full border border-orange-400/50 bg-stone-950/85 px-2.5 py-0.5 text-[10px] font-semibold text-orange-200 shadow-md backdrop-blur">
              {t(LABELS.hijrIsmail, language)}
            </div>
          </Html>
        </>
      )}

      {currentStage === 'maqam' && (
        <Html position={[3.6, 1.45, 0.4]} center distanceFactor={9}>
          <div className="pointer-events-none whitespace-nowrap rounded-full border border-amber-400/50 bg-stone-950/85 px-3 py-1 text-[11px] font-semibold text-amber-200 shadow-lg backdrop-blur">
            {t(LABELS.maqamIbrahim, language)}
          </div>
        </Html>
      )}
    </group>
  );
}
