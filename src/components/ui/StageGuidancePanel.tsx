'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Droplets,
  HelpCircle,
  RotateCcw,
  Share2,
  ShieldAlert,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useUmrahStore, type IhramChecklistState } from '@/store/useUmrahStore';
import { useAudioStore } from '@/store/useAudioStore';
import { AUTHENTIC_ARABIC_TEXTS, STAGE_META } from '@/data/authenticTexts';
import {
  formatLocalizedNumber,
  formatTemplate,
  triggerHaptic,
  useLocale,
} from '@/lib/i18n';
import { CitationBadge } from './CitationBadge';

interface StageGuidancePanelProps {
  isDaylight: boolean;
  onOpenProhibitions: () => void;
}

export function StageGuidancePanel({
  isDaylight,
  onOpenProhibitions,
}: StageGuidancePanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const { locale, language, dir } = useLocale();
  const currentStage = useUmrahStore((s) => s.currentStage);
  const gender = useUmrahStore((s) => s.gender);
  const ihramChecklist = useUmrahStore((s) => s.ihramChecklist);
  const tawafLap = useUmrahStore((s) => s.tawafLap);
  const tawafCompleted = useUmrahStore((s) => s.tawafCompleted);
  const showDoubtHelper = useUmrahStore((s) => s.showDoubtHelper);
  const saiLap = useUmrahStore((s) => s.saiLap);
  const saiCompleted = useUmrahStore((s) => s.saiCompleted);
  const inGreenLightsZone = useUmrahStore((s) => s.inGreenLightsZone);
  const sessionStartTime = useUmrahStore((s) => s.sessionStartTime);
  const sessionEndTime = useUmrahStore((s) => s.sessionEndTime);

  const nextStage = useUmrahStore((s) => s.nextStage);
  const prevStage = useUmrahStore((s) => s.prevStage);
  const toggleIhramItem = useUmrahStore((s) => s.toggleIhramItem);
  const incrementTawafLap = useUmrahStore((s) => s.incrementTawafLap);
  const setTawafLap = useUmrahStore((s) => s.setTawafLap);
  const setShowDoubtHelper = useUmrahStore((s) => s.setShowDoubtHelper);
  const incrementSaiLap = useUmrahStore((s) => s.incrementSaiLap);
  const setSaiLap = useUmrahStore((s) => s.setSaiLap);
  const setInGreenLightsZone = useUmrahStore((s) => s.setInGreenLightsZone);
  const resetSession = useUmrahStore((s) => s.resetSession);

  const playTrack = useAudioStore((s) => s.playTrack);

  if (currentStage === 'welcome') return null;

  const stageMeta = STAGE_META[currentStage];
  const stageLocale = locale.stages[currentStage];
  const isRtl = dir === 'rtl';

  const rulingBadgeText =
    stageMeta.ruling === 'rukn'
      ? locale.ui.rulingRukn
      : stageMeta.ruling === 'wajib'
      ? locale.ui.rulingWajib
      : locale.ui.rulingSunnah;

  const handleTawafTap = () => {
    triggerHaptic([35, 25, 35]);
    playTrack('lap_chime', false);
    incrementTawafLap();
  };

  const handleSaiTap = () => {
    triggerHaptic([35, 25, 35]);
    playTrack('lap_chime', false);
    incrementSaiLap();
  };

  const isOddSai = saiLap % 2 === 1;
  const saiDirectionLabel = formatTemplate(
    isOddSai
      ? locale.saiDirection.safaToMarwa
      : locale.saiDirection.marwaToSafa,
    formatLocalizedNumber(saiLap, language)
  );

  const elapsedMinutes =
    sessionStartTime && sessionEndTime
      ? Math.max(1, Math.round((sessionEndTime - sessionStartTime) / 60000))
      : 45;

  const handleShare = async () => {
    const shareText = `${locale.ui.taqabbalAllah} — ${locale.ui.appName}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: locale.ui.appName,
          text: shareText,
        });
        return;
      } catch {
        // User cancelled or unsupported
      }
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareText);
        setCopiedShare(true);
        window.setTimeout(() => setCopiedShare(false), 2200);
      } catch {
        // Ignore
      }
    }
  };

  const panelBg = isDaylight
    ? 'border-amber-900/15 bg-amber-50/92 text-stone-900'
    : 'border-amber-300/20 bg-emerald-950/88 text-amber-50';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center p-3 sm:p-4">
      <motion.section
        layout
        className={`pointer-events-auto w-full max-w-2xl overflow-hidden rounded-3xl border shadow-2xl backdrop-blur-xl transition-colors ${panelBg}`}
      >
        {/* Header Bar (always visible for quick minimize/expand) */}
        <div className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-2.5 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  stageMeta.ruling === 'rukn'
                    ? 'bg-amber-500 text-stone-950'
                    : stageMeta.ruling === 'wajib'
                    ? 'bg-emerald-500 text-stone-950'
                    : 'bg-sky-500/25 text-sky-300'
                }`}
              >
                {rulingBadgeText}
              </span>
              <span className="text-[11px] font-medium opacity-70">
                {stageLocale.landmarkLabel}
              </span>
            </div>
            <h2
              className={`mt-1 truncate text-base font-extrabold sm:text-lg ${
                isDaylight ? 'text-emerald-950' : 'text-amber-100'
              }`}
            >
              {stageLocale.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className="flex shrink-0 items-center gap-1 rounded-full border border-current/15 px-3 py-1.5 text-[11px] font-semibold opacity-85 transition hover:opacity-100 active:scale-95"
          >
            {collapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>{locale.ui.expandPanel}</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>{locale.ui.minimizePanel}</span>
              </>
            )}
          </button>
        </div>

        {/* Collapsible Body */}
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="max-h-[54vh] overflow-y-auto px-4 pb-4 sm:px-5"
            >
              <p className="mb-3 text-xs leading-relaxed opacity-85 sm:text-sm">
                {stageLocale.summary}
              </p>

              {/* STAGE 1: IHRAM & MIQAT */}
              {currentStage === 'ihram' && (
                <div className="space-y-3">
                  <div className="grid gap-2 sm:grid-cols-2">
                    {(
                      Object.keys(
                        locale.content.ihramChecklist
                      ) as Array<keyof IhramChecklistState>
                    ).map((key) => {
                      const checked = ihramChecklist[key];
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            triggerHaptic(18);
                            toggleIhramItem(key);
                          }}
                          className={`flex items-start gap-2.5 rounded-2xl border p-2.5 text-start text-xs font-medium transition active:scale-[0.98] ${
                            checked
                              ? 'border-emerald-400/50 bg-emerald-500/20'
                              : 'border-current/10 bg-black/10 hover:bg-black/15'
                          }`}
                        >
                          {checked ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                          ) : (
                            <Circle className="mt-0.5 h-4 w-4 shrink-0 opacity-45" />
                          )}
                          <span>{locale.content.ihramChecklist[key]}</span>
                        </button>
                      );
                    })}
                  </div>

                  <CitationBadge
                    arabicText={AUTHENTIC_ARABIC_TEXTS.talbiyah}
                    citation={locale.content.talbiyah}
                    isDaylight={isDaylight}
                    audioTrack="talbiyah"
                    audioLabel={locale.ui.playAudio}
                  />

                  <CitationBadge
                    citation={locale.content.ghuslCitation}
                    isDaylight={isDaylight}
                  />

                  <button
                    type="button"
                    onClick={onOpenProhibitions}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25 active:scale-[0.98]"
                  >
                    <ShieldAlert className="h-4 w-4" />
                    <span>{locale.ui.ihramProhibitionsBtn}</span>
                  </button>
                </div>
              )}

              {/* STAGE 2: ENTERING AL-MASJID AL-HARAM */}
              {currentStage === 'masjid' && (
                <div className="space-y-3">
                  <CitationBadge
                    arabicText={AUTHENTIC_ARABIC_TEXTS.enterMasjidDua}
                    citation={locale.content.enterMasjidDua}
                    isDaylight={isDaylight}
                    audioTrack="enter_masjid"
                    audioLabel={locale.ui.playAudio}
                  />
                </div>
              )}

              {/* STAGE 3: TAWAF (7 LAPS) */}
              {currentStage === 'tawaf' && (
                <div className="space-y-3">
                  {/* Massive Thumb-Friendly Lap Counter CTA */}
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleTawafTap}
                      disabled={tawafCompleted}
                      className={`flex flex-1 items-center justify-between rounded-2xl px-5 py-4 text-start shadow-lg transition active:scale-[0.97] ${
                        tawafCompleted
                          ? 'bg-emerald-500 text-stone-950'
                          : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-stone-950 shadow-amber-500/20'
                      }`}
                    >
                      <div>
                        <div className="text-base font-extrabold sm:text-lg">
                          {locale.ui.lapCompletedTap}
                        </div>
                        <div className="text-xs font-semibold opacity-80">
                          {tawafCompleted ? '7 / 7 ✓' : `${tawafLap} / 7`}
                        </div>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-950/15 text-xl font-black">
                        {formatLocalizedNumber(tawafLap, language)}/7
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowDoubtHelper(!showDoubtHelper)}
                      className="flex items-center justify-center gap-1.5 rounded-2xl border border-current/20 px-3.5 py-3 text-xs font-bold transition hover:bg-white/10 active:scale-95"
                    >
                      <HelpCircle className="h-4 w-4 text-amber-400" />
                      <span>{locale.ui.doubtButton}</span>
                    </button>
                  </div>

                  {/* Doubt Helper */}
                  {showDoubtHelper && (
                    <div className="rounded-2xl border border-amber-400/35 bg-amber-500/10 p-3 text-xs">
                      <p className="mb-2 leading-relaxed">
                        {locale.content.tawafAlerts.doubtRule}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setTawafLap(num)}
                            className={`h-8 w-8 rounded-lg font-bold transition ${
                              tawafLap === num
                                ? 'bg-amber-500 text-stone-950'
                                : 'bg-black/20 hover:bg-black/35'
                            }`}
                          >
                            {formatLocalizedNumber(num, language)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Contextual Sunnah Alerts */}
                  <div className="space-y-2 text-xs">
                    {gender === 'male' && tawafLap <= 3 && (
                      <div className="flex items-start gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-2.5">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                        <span>{locale.content.tawafAlerts.ramlIdtibaMale}</span>
                      </div>
                    )}
                    {(gender === 'female' || tawafLap >= 4) && (
                      <div className="flex items-start gap-2 rounded-xl border border-current/10 bg-black/10 p-2.5">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        <span>
                          {locale.content.tawafAlerts.normalPaceAlert}
                        </span>
                      </div>
                    )}

                    {/* Hydration reminder every 2 laps */}
                    {tawafLap % 2 === 0 && (
                      <div className="flex items-start gap-2 rounded-xl border border-sky-400/35 bg-sky-500/15 p-2.5">
                        <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
                        <span>{locale.ui.hydrationAlert}</span>
                      </div>
                    )}

                    <div className="flex items-start gap-2 rounded-xl border border-orange-400/35 bg-orange-500/15 p-2.5">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                      <span>
                        {locale.content.tawafAlerts.hijrIsmailReminder}
                      </span>
                    </div>
                  </div>

                  {/* Yemeni Corner to Black Stone Dua */}
                  <CitationBadge
                    arabicText={AUTHENTIC_ARABIC_TEXTS.yemeniToBlackStoneDua}
                    citation={locale.content.yemeniToBlackStoneDua}
                    isDaylight={isDaylight}
                    audioTrack="yemeni_dua"
                    audioLabel={locale.ui.playAudio}
                  />

                  <p className="rounded-xl border border-current/10 bg-black/10 p-2.5 text-[11px] leading-relaxed opacity-85">
                    {locale.content.tawafAlerts.noFixedDuaNote}
                  </p>
                </div>
              )}

              {/* STAGE 4: MAQAM IBRAHIM & ZAMZAM */}
              {currentStage === 'maqam' && (
                <div className="space-y-3">
                  <div
                    className={`rounded-2xl border p-3.5 ${
                      isDaylight
                        ? 'border-amber-900/15 bg-white/80'
                        : 'border-amber-300/15 bg-emerald-950/60'
                    }`}
                  >
                    <p
                      dir="rtl"
                      className="font-uthmani mb-2 text-center text-xl text-amber-200"
                    >
                      {AUTHENTIC_ARABIC_TEXTS.maqamVerse}
                    </p>
                    <p className="text-xs leading-relaxed opacity-85">
                      {locale.content.maqamAndZamzam.prayerNote}
                    </p>
                    <div className="mt-2 flex items-center justify-between border-t border-current/10 pt-2 text-[11px]">
                      <span className="opacity-75">
                        {locale.content.maqamAndZamzam.surahRef}
                      </span>
                      <button
                        type="button"
                        onClick={() => playTrack('maqam_ibrahim', false)}
                        className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-3 py-1 font-semibold text-amber-300 hover:bg-amber-500/30"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>{locale.ui.playAudio}</span>
                      </button>
                    </div>
                  </div>

                  <CitationBadge
                    arabicText={AUTHENTIC_ARABIC_TEXTS.zamzamHadith}
                    citation={locale.content.maqamAndZamzam.zamzamHadith}
                    isDaylight={isDaylight}
                  />
                </div>
              )}

              {/* STAGE 5: SA'I BETWEEN SAFA & MARWA */}
              {currentStage === 'sai' && (
                <div className="space-y-3">
                  {/* Live Direction Banner + Big Lap Counter */}
                  <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/15 px-4 py-2.5 text-center text-sm font-extrabold text-emerald-300">
                    {saiDirectionLabel}
                  </div>

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleSaiTap}
                      disabled={saiCompleted}
                      className={`flex flex-1 items-center justify-between rounded-2xl px-5 py-4 text-start shadow-lg transition active:scale-[0.97] ${
                        saiCompleted
                          ? 'bg-emerald-500 text-stone-950'
                          : 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-stone-950'
                      }`}
                    >
                      <div>
                        <div className="text-base font-extrabold sm:text-lg">
                          {locale.ui.lapCompletedTap}
                        </div>
                        <div className="text-xs font-semibold opacity-80">
                          {saiCompleted ? '7 / 7 ✓' : `${saiLap} / 7`}
                        </div>
                      </div>
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-950/15 text-xl font-black">
                        {formatLocalizedNumber(saiLap, language)}/7
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setInGreenLightsZone(!inGreenLightsZone)}
                      className={`rounded-2xl border px-3.5 py-3 text-xs font-bold transition active:scale-95 ${
                        inGreenLightsZone
                          ? 'border-emerald-400 bg-emerald-500 text-stone-950'
                          : 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {locale.ui.greenLightsToggle}
                    </button>
                  </div>

                  {/* Quick lap manual adjust */}
                  <div className="flex items-center justify-center gap-1.5">
                    {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setSaiLap(num)}
                        className={`h-7 w-7 rounded-lg text-xs font-bold transition ${
                          saiLap === num
                            ? 'bg-amber-500 text-stone-950'
                            : 'bg-black/20 opacity-75 hover:opacity-100'
                        }`}
                      >
                        {formatLocalizedNumber(num, language)}
                      </button>
                    ))}
                  </div>

                  {/* Green Lights Alert (Gender-aware) */}
                  <div
                    className={`rounded-xl border p-2.5 text-xs ${
                      inGreenLightsZone
                        ? 'border-emerald-400 bg-emerald-500/25 font-semibold'
                        : 'border-emerald-400/30 bg-emerald-500/10'
                    }`}
                  >
                    {gender === 'male'
                      ? locale.content.saiContent.greenLightsMaleAlert
                      : locale.content.saiContent.greenLightsFemaleAlert}
                  </div>

                  <CitationBadge
                    arabicText={AUTHENTIC_ARABIC_TEXTS.safaDua}
                    citation={locale.content.saiContent.safaDua}
                    isDaylight={isDaylight}
                    audioTrack="safa_marwa"
                    audioLabel={locale.ui.playAudio}
                  />
                </div>
              )}

              {/* STAGE 6: TAHALLUL & COMPLETION */}
              {currentStage === 'tahallul' && (
                <div className="space-y-3">
                  <div className="rounded-2xl border border-amber-400/40 bg-gradient-to-br from-amber-500/20 to-emerald-500/15 p-4 text-center">
                    <p
                      dir="rtl"
                      className="font-uthmani text-xl font-bold text-amber-200 sm:text-2xl"
                    >
                      {locale.ui.taqabbalAllah}
                    </p>
                    <p className="mt-1 text-xs opacity-80">
                      ⏱ {formatLocalizedNumber(elapsedMinutes, language)}{' '}
                      {locale.ui.minutesUnit}
                    </p>
                  </div>

                  <CitationBadge
                    arabicText={AUTHENTIC_ARABIC_TEXTS.tahallulHadith}
                    citation={locale.content.tahallulContent.citation}
                    isDaylight={isDaylight}
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleShare}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-4 py-3 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25 active:scale-95"
                    >
                      <Share2 className="h-4 w-4" />
                      <span>
                        {copiedShare ? '✓' : locale.ui.shareCompletion}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={resetSession}
                      className="flex items-center justify-center gap-2 rounded-2xl border border-current/20 bg-black/20 px-4 py-3 text-xs font-bold transition hover:bg-black/30 active:scale-95"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>{locale.ui.resetUmrah}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Bottom Stage Navigation Buttons */}
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-current/10 pt-3">
                <button
                  type="button"
                  onClick={prevStage}
                  className="inline-flex items-center gap-1.5 rounded-2xl border border-current/20 px-4 py-2.5 text-xs font-bold transition hover:bg-white/10 active:scale-95"
                >
                  {isRtl ? (
                    <ArrowRight className="h-4 w-4" />
                  ) : (
                    <ArrowLeft className="h-4 w-4" />
                  )}
                  <span>{locale.ui.previousStep}</span>
                </button>

                {currentStage !== 'tahallul' && (
                  <button
                    type="button"
                    onClick={nextStage}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-xs font-extrabold text-white shadow transition hover:bg-emerald-500 active:scale-[0.98] sm:text-sm"
                  >
                    <span>{locale.ui.nextStep}</span>
                    {isRtl ? (
                      <ArrowLeft className="h-4 w-4" />
                    ) : (
                      <ArrowRight className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.section>
    </div>
  );
}
