'use client';

import React, { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createHaramTextures } from './proceduralTextures';
import { KaabaComplex } from './KaabaComplex';
import { MasaCorridor } from './MasaCorridor';
import { MiqatCompass } from './MiqatCompass';
import { CameraController } from './CameraController';
import { useUmrahStore } from '@/store/useUmrahStore';
import { useLocale } from '@/lib/i18n';
import type { LocaleDictionary } from '@/types/umrah';

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

interface WebGLErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

interface WebGLErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  constructor(props: WebGLErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function WebGLFallbackView({
  isDaylight,
  locale,
}: {
  isDaylight: boolean;
  locale: LocaleDictionary;
}) {
  return (
    <div
      className={`fixed inset-0 z-0 flex flex-col items-center justify-center px-6 text-center ${
        isDaylight
          ? 'bg-gradient-to-b from-[#f4ede0] via-[#eadec8] to-[#dfd0b4] text-stone-900'
          : 'bg-gradient-to-b from-[#051512] via-[#09241e] to-[#030e0c] text-amber-50'
      }`}
    >
      {/* Serene stylized Kaaba emblem */}
      <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-3xl border border-amber-400/35 bg-stone-950/90 shadow-2xl">
        <div className="relative h-14 w-14 rounded-md bg-stone-950 ring-1 ring-amber-400/50">
          <div className="absolute inset-x-0 top-3 h-2.5 bg-gradient-to-r from-amber-600 via-amber-300 to-amber-600" />
          <div className="absolute right-2.5 bottom-1.5 h-5 w-3 rounded-t-sm bg-amber-400" />
        </div>
      </div>
      <h3 className="text-sm font-bold opacity-90">
        {locale.ui.webglFallbackTitle}
      </h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed opacity-70">
        {locale.ui.webglFallbackDesc}
      </p>
    </div>
  );
}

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
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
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
  locale: LocaleDictionary;
}

function HaramSceneContent({ isDaylight, locale }: HaramSceneContentProps) {
  const currentStage = useUmrahStore((s) => s.currentStage);
  const tawafLap = useUmrahStore((s) => s.tawafLap);
  const tawafCompleted = useUmrahStore((s) => s.tawafCompleted);
  const saiLap = useUmrahStore((s) => s.saiLap);
  const saiCompleted = useUmrahStore((s) => s.saiCompleted);
  const gender = useUmrahStore((s) => s.gender);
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
        <pointLight
          position={[0, 4.5, 0]}
          color="#fbbf24"
          intensity={2.6}
          distance={12}
        />
      )}

      <KaabaComplex
        textures={textures}
        currentStage={currentStage}
        tawafLap={tawafLap}
        tawafCompleted={tawafCompleted}
        locale={locale}
        performanceMode={performanceMode}
        isDaylight={isDaylight}
      />

      <MasaCorridor
        textures={textures}
        currentStage={currentStage}
        saiLap={saiLap}
        saiCompleted={saiCompleted}
        gender={gender}
        locale={locale}
        isDaylight={isDaylight}
      />

      <MiqatCompass
        currentStage={currentStage}
        locale={locale}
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
  const { locale } = useLocale();
  const [webglLost, setWebglLost] = useState(false);
  const [webglSupported] = useState(() => isWebGLAvailable());

  const fallbackNode = (
    <WebGLFallbackView isDaylight={isDaylight} locale={locale} />
  );

  if (!webglSupported || webglLost) {
    return fallbackNode;
  }

  return (
    <WebGLErrorBoundary fallback={fallbackNode}>
      <div className="fixed inset-0 z-0 h-full w-full">
        <Canvas
          shadows={performanceMode === 'high'}
          dpr={performanceMode === 'high' ? [1, 2] : [1, 1]}
          camera={{ position: [5.4, 3.6, 5.4], fov: 46, near: 0.1, far: 100 }}
          gl={{
            antialias: performanceMode === 'high',
            powerPreference:
              performanceMode === 'high' ? 'high-performance' : 'low-power',
          }}
          onCreated={({ gl }) => {
            const canvasEl = gl.domElement;
            const handleLost = (e: Event) => {
              e.preventDefault();
              setWebglLost(true);
            };
            const handleRestored = () => {
              setWebglLost(false);
            };
            canvasEl.addEventListener('webglcontextlost', handleLost, false);
            canvasEl.addEventListener(
              'webglcontextrestored',
              handleRestored,
              false
            );
          }}
        >
          <HaramSceneContent isDaylight={isDaylight} locale={locale} />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
