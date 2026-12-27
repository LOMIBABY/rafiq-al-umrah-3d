'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Compass, Play, RotateCcw, Sparkles, User, Users, WifiOff } from 'lucide-react';
import { LANGUAGES, formatLocalizedNumber, t } from '@/lib/i18n';
import { UI_STRINGS } from '@/data/translations';
import { STAGES } from '@/data/umrahContent';
import { useUmrahStore } from '@/store/useUmrahStore';
import { useAudioStore } from '@/store/useAudioStore';

interface WelcomeScreenProps {
  isDaylight: boolean;
  onOpenCompanion: () => void;
}

export function WelcomeScreen({
  isDaylight,
  onOpenCompanion,
}: WelcomeScreenProps) {
  const language = useUmrahStore((s) => s.language);
  const gender = useUmrahStore((s) => s.gender);
  const hasStarted = useUmrahStore((s) => s.hasStarted);
  const lastActiveStage = useUmrahStore((s) => s.lastActiveStage);
  const tawafLap = useUmrahStore((s) => s.tawafLap);
  const saiLap = useUmrahStore((s) => s.saiLap);
  const setLanguage = useUmrahStore((s) => s.setLanguage);
  const setGender = useUmrahStore((s) => s.setGender);
  const startNewUmrah = useUmrahStore((s) => s.startNewUmrah);
  const resumeUmrah = useUmrahStore((s) => s.resumeUmrah);

  const offlineStatus = useAudioStore((s) => s.offlineCachingStatus);

  const savedStageInfo =
    lastActiveStage !== 'welcome' ? STAGES[lastActiveStage] : STAGES.ihram;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Header Brand */}
      <motion.header
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="pointer-events-auto mx-auto flex w-full max-w-2xl items-center justify-between gap-3"
      >
        <div
          className={`flex items-center gap-2.5 rounded-full border px-4 py-2 backdrop-blur-md ${
            isDaylight
              ? 'border-amber-900/15 bg-amber-50/80 text-stone-900'
              : 'border-amber-300/20 bg-emerald-950/75 text-amber-50'
          }`}
        >
          <Compass className="h-5 w-5 text-amber-500" />
          <span className="text-sm font-bold tracking-wide">
            {t(UI_STRINGS.appName, language)}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenCompanion}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition active:scale-95 ${
            isDaylight
              ? 'border-amber-900/15 bg-amber-50/85 text-stone-900 hover:bg-white'
              : 'border-amber-300/20 bg-emerald-950/80 text-amber-100 hover:bg-emerald-900/80'
          }`}
        >
          <WifiOff className="h-3.5 w-3.5 text-emerald-500" />
          <span>
            {offlineStatus === 'ready'
              ? t(UI_STRINGS.offlineReady, language)
              : t(UI_STRINGS.companionBtn, language)}
          </span>
        </button>
      </motion.header>

      {/* Bottom Luxury Card over the 3D Rotating Kaaba Hero */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className={`pointer-events-auto mx-auto w-full max-w-xl rounded-3xl border p-5 shadow-2xl backdrop-blur-xl sm:p-6 ${
          isDaylight
            ? 'border-amber-900/15 bg-amber-50/90 text-stone-900'
            : 'border-amber-300/20 bg-emerald-950/85 text-amber-50'
        }`}
      >
        <div className="mb-4 text-center">
          <h1
            className={`text-2xl font-extrabold sm:text-3xl ${
              isDaylight ? 'text-emerald-950' : 'text-amber-100'
            }`}
          >
            {t(UI_STRINGS.appName, language)}
          </h1>
          <p
            className={`mt-1.5 text-xs leading-relaxed sm:text-sm ${
              isDaylight ? 'text-stone-600' : 'text-emerald-100/80'
            }`}
          >
            {t(UI_STRINGS.appTagline, language)}
          </p>
        </div>

        {/* 6-Language Selector Grid */}
        <div className="mb-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider opacity-70">
            {t(UI_STRINGS.chooseLanguage, language)}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {LANGUAGES.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`rounded-xl border px-2.5 py-2 text-center transition active:scale-95 ${
                    active
                      ? 'border-amber-400 bg-amber-500 text-stone-950 shadow-md'
                      : isDaylight
                      ? 'border-stone-300/80 bg-white/75 text-stone-800 hover:bg-white'
                      : 'border-white/10 bg-white/5 text-emerald-50 hover:bg-white/10'
                  }`}
                >
                  <div className="text-xs font-bold sm:text-sm">
                    {lang.nativeName}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Gender Selector for Accurate Fiqh Rulings */}
        <div className="mb-5">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider opacity-70">
            {t(UI_STRINGS.genderLabel, language)}
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setGender('male')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-95 ${
                gender === 'male'
                  ? 'border-emerald-400 bg-emerald-600 text-white shadow-sm'
                  : isDaylight
                  ? 'border-stone-300/80 bg-white/75 text-stone-800'
                  : 'border-white/10 bg-white/5 text-emerald-100'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>{t(UI_STRINGS.brother, language)}</span>
            </button>
            <button
              type="button"
              onClick={() => setGender('female')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition active:scale-95 ${
                gender === 'female'
                  ? 'border-emerald-400 bg-emerald-600 text-white shadow-sm'
                  : isDaylight
                  ? 'border-stone-300/80 bg-white/75 text-stone-800'
                  : 'border-white/10 bg-white/5 text-emerald-100'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>{t(UI_STRINGS.sister, language)}</span>
            </button>
          </div>
        </div>

        {/* Primary CTA + Conditional Resume Session */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={startNewUmrah}
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 px-5 py-4 text-base font-extrabold text-stone-950 shadow-lg shadow-amber-500/25 transition hover:brightness-105 active:scale-[0.98]"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>{t(UI_STRINGS.startUmrah, language)}</span>
          </button>

          {hasStarted && (
            <button
              type="button"
              onClick={resumeUmrah}
              className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs font-bold transition active:scale-[0.98] sm:text-sm ${
                isDaylight
                  ? 'border-emerald-700/25 bg-emerald-900/10 text-emerald-950 hover:bg-emerald-900/15'
                  : 'border-emerald-400/30 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25'
              }`}
            >
              <span className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-emerald-400" />
                <span>{t(UI_STRINGS.resumeSession, language)}</span>
              </span>
              <span className="flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] text-emerald-300">
                <Sparkles className="h-3 w-3" />
                {t(savedStageInfo.title, language)}
                {lastActiveStage === 'tawaf' &&
                  ` (${formatLocalizedNumber(tawafLap, language)}/7)`}
                {lastActiveStage === 'sai' &&
                  ` (${formatLocalizedNumber(saiLap, language)}/7)`}
              </span>
            </button>
          )}
        </div>
      </motion.section>
    </div>
  );
}
