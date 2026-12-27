'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import dynamic from 'next/dynamic';
import { useUmrahStore } from '@/store/useUmrahStore';
import { getDirection, getMakkahTimeInfo } from '@/lib/i18n';
import { AudioPlayer } from '@/components/audio/AudioPlayer';
import { WelcomeScreen } from '@/components/ui/WelcomeScreen';
import { TopHud } from '@/components/ui/TopHud';
import { StageGuidancePanel } from '@/components/ui/StageGuidancePanel';
import {
  CompanionDrawer,
  type CompanionTab,
} from '@/components/ui/CompanionDrawer';

const HaramScene = dynamic(
  () =>
    import('@/components/three/HaramScene').then((mod) => ({
      default: mod.HaramScene,
    })),
  { ssr: false }
);

const emptySubscribe = () => () => {};

export function UmrahApp() {
  const language = useUmrahStore((s) => s.language);
  const currentStage = useUmrahStore((s) => s.currentStage);
  const themeMode = useUmrahStore((s) => s.themeMode);

  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [makkahClock, setMakkahClock] = useState(() => getMakkahTimeInfo());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<CompanionTab>('offline');

  // PWA Service Worker registration & Makkah clock sync
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignore registration error in restricted preview contexts
      });
    }

    const timer = window.setInterval(() => {
      setMakkahClock(getMakkahTimeInfo());
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  // Sync HTML dir & lang attributes dynamically on language switch
  useEffect(() => {
    if (!mounted) return;
    document.documentElement.lang = language;
    document.documentElement.dir = getDirection(language);
  }, [language, mounted]);

  const isDaylight =
    themeMode === 'day'
      ? true
      : themeMode === 'night'
      ? false
      : makkahClock.isDaylight;

  const openCompanionWithTab = (tab: CompanionTab) => {
    setDrawerTab(tab);
    setDrawerOpen(true);
  };

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#051512] text-amber-100">
        <div className="animate-pulse text-center">
          <div className="text-xl font-bold">رفيق العمرة ثلاثي الأبعاد</div>
          <div className="mt-1 text-xs opacity-70">Rafiq Al-Umrah 3D</div>
        </div>
      </div>
    );
  }

  return (
    <main
      dir={getDirection(language)}
      className={`relative min-h-screen w-full overflow-hidden select-none ${
        isDaylight ? 'bg-[#f4ede0] text-stone-900' : 'bg-[#051512] text-amber-50'
      }`}
    >
      {/* Headless Offline-Ready Audio & Speech Engine */}
      <AudioPlayer />

      {/* 60FPS Procedural 3D Haram & Kaaba Canvas */}
      <HaramScene isDaylight={isDaylight} />

      {/* Welcome & Language Selection Screen */}
      {currentStage === 'welcome' && (
        <WelcomeScreen
          isDaylight={isDaylight}
          onOpenCompanion={() => openCompanionWithTab('offline')}
        />
      )}

      {/* Guided Umrah HUD & Stage Controls */}
      {currentStage !== 'welcome' && (
        <>
          <TopHud
            isDaylight={isDaylight}
            makkahTime={makkahClock.formattedTime}
            onOpenCompanion={() => openCompanionWithTab('offline')}
          />
          <StageGuidancePanel
            isDaylight={isDaylight}
            onOpenProhibitions={() => openCompanionWithTab('prohibitions')}
          />
        </>
      )}

      {/* Offline Audio, Ihram Prohibitions & Practical Haram Companion Drawer */}
      <CompanionDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerOpen(false)}
        isDaylight={isDaylight}
      />
    </main>
  );
}
