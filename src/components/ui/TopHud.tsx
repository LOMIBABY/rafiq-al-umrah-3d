'use client';

import React from 'react';
import {
  BatteryCharging,
  BookOpen,
  Compass,
  Eye,
  Home,
  Moon,
  Sun,
  Zap,
} from 'lucide-react';
import { STAGE_ORDER, useUmrahStore } from '@/store/useUmrahStore';
import { STAGES } from '@/data/umrahContent';
import { UI_STRINGS } from '@/data/translations';
import { formatLocalizedNumber, t } from '@/lib/i18n';
import { FloatingAudioPill } from '@/components/audio/FloatingAudioPill';

interface TopHudProps {
  isDaylight: boolean;
  makkahTime: string;
  onOpenCompanion: () => void;
}

export function TopHud({
  isDaylight,
  makkahTime,
  onOpenCompanion,
}: TopHudProps) {
  const language = useUmrahStore((s) => s.language);
  const currentStage = useUmrahStore((s) => s.currentStage);
  const themeMode = useUmrahStore((s) => s.themeMode);
  const performanceMode = useUmrahStore((s) => s.performanceMode);
  const inspectMode = useUmrahStore((s) => s.inspectMode);

  const returnToWelcome = useUmrahStore((s) => s.returnToWelcome);
  const setStage = useUmrahStore((s) => s.setStage);
  const setThemeMode = useUmrahStore((s) => s.setThemeMode);
  const setPerformanceMode = useUmrahStore((s) => s.setPerformanceMode);
  const setInspectMode = useUmrahStore((s) => s.setInspectMode);

  if (currentStage === 'welcome') return null;

  const cycleTheme = () => {
    if (themeMode === 'auto') setThemeMode('night');
    else if (themeMode === 'night') setThemeMode('day');
    else setThemeMode('auto');
  };

  const togglePerf = () => {
    setPerformanceMode(performanceMode === 'high' ? 'battery' : 'high');
  };

  const pillSurface = isDaylight
    ? 'border-amber-900/15 bg-amber-50/85 text-stone-900'
    : 'border-amber-300/20 bg-emerald-950/80 text-amber-50';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col gap-2 p-3 sm:p-4">
      <div className="mx-auto flex w-full max-w-4xl flex-wrap items-center justify-between gap-2">
        {/* Left: Home & Makkah Time */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={returnToWelcome}
            aria-label="Home"
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition active:scale-95 ${pillSurface}`}
          >
            <Home className="h-4 w-4" />
          </button>

          <div
            className={`hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md sm:flex ${pillSurface}`}
          >
            {isDaylight ? (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            ) : (
              <Moon className="h-3.5 w-3.5 text-amber-300" />
            )}
            <span>
              {t(UI_STRINGS.makkahTime, language)}: {makkahTime}
            </span>
          </div>
        </div>

        {/* Center: Floating Audio Pill */}
        <FloatingAudioPill isDaylight={isDaylight} />

        {/* Right: Inspect 3D, Theme, Battery Saver, Companion Drawer */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setInspectMode(!inspectMode)}
            title={t(UI_STRINGS.inspect3D, language)}
            className={`flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold backdrop-blur-md transition active:scale-95 ${
              inspectMode
                ? 'border-emerald-400 bg-emerald-500 text-stone-950'
                : pillSurface
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden md:inline">
              {t(UI_STRINGS.inspect3D, language)}
            </span>
          </button>

          <button
            type="button"
            onClick={cycleTheme}
            title={
              themeMode === 'auto'
                ? t(UI_STRINGS.themeAuto, language)
                : themeMode === 'day'
                ? t(UI_STRINGS.themeDay, language)
                : t(UI_STRINGS.themeNight, language)
            }
            className={`flex h-9 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold backdrop-blur-md transition active:scale-95 ${pillSurface}`}
          >
            {themeMode === 'day' ? (
              <Sun className="h-3.5 w-3.5 text-amber-500" />
            ) : themeMode === 'night' ? (
              <Moon className="h-3.5 w-3.5 text-amber-300" />
            ) : (
              <Compass className="h-3.5 w-3.5 text-emerald-400" />
            )}
            <span className="hidden lg:inline">
              {themeMode === 'auto'
                ? t(UI_STRINGS.themeAuto, language)
                : themeMode === 'day'
                ? t(UI_STRINGS.themeDay, language)
                : t(UI_STRINGS.themeNight, language)}
            </span>
          </button>

          <button
            type="button"
            onClick={togglePerf}
            title={
              performanceMode === 'battery'
                ? t(UI_STRINGS.batterySaver, language)
                : t(UI_STRINGS.highVisuals, language)
            }
            className={`flex h-9 items-center gap-1 rounded-full border px-2.5 text-xs font-semibold backdrop-blur-md transition active:scale-95 ${
              performanceMode === 'battery'
                ? 'border-amber-400 bg-amber-500/25 text-amber-300'
                : pillSurface
            }`}
          >
            {performanceMode === 'battery' ? (
              <BatteryCharging className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Zap className="h-3.5 w-3.5 text-amber-400" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCompanion}
            title={t(UI_STRINGS.companionBtn, language)}
            className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition active:scale-95 ${pillSurface}`}
          >
            <BookOpen className="h-4 w-4 text-amber-400" />
          </button>
        </div>
      </div>

      {/* Interactive 6-Stage Progress Stepper */}
      <div className="pointer-events-auto mx-auto flex w-full max-w-2xl items-center justify-between gap-1 overflow-x-auto rounded-full border border-current/10 bg-black/25 p-1 backdrop-blur-md">
        {STAGE_ORDER.map((stageId, idx) => {
          const active = currentStage === stageId;
          const stageIdx = STAGE_ORDER.indexOf(currentStage);
          const completed = stageIdx > idx;
          const stageMeta = STAGES[stageId];
          return (
            <button
              key={stageId}
              type="button"
              onClick={() => setStage(stageId)}
              title={t(stageMeta.title, language)}
              className={`flex flex-1 items-center justify-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold whitespace-nowrap transition ${
                active
                  ? 'bg-amber-500 text-stone-950 shadow'
                  : completed
                  ? 'bg-emerald-500/25 text-emerald-300'
                  : isDaylight
                  ? 'text-stone-700 hover:bg-white/40'
                  : 'text-emerald-100/70 hover:bg-white/10'
              }`}
            >
              <span>{formatLocalizedNumber(idx + 1, language)}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
