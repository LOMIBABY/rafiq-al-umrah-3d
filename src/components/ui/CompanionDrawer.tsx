'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  DownloadCloud,
  HeartPulse,
  ShieldAlert,
  Smartphone,
  Volume2,
  X,
} from 'lucide-react';
import { useUmrahStore } from '@/store/useUmrahStore';
import { useAudioStore } from '@/store/useAudioStore';
import { AUDIO_TRACKS, AUTHENTIC_CONTENT } from '@/data/umrahContent';
import { UI_STRINGS } from '@/data/translations';
import { t } from '@/lib/i18n';
import { downloadAllAudioForOffline } from '@/lib/offlineCache';
import type { AudioTrackId } from '@/types/umrah';

export type CompanionTab = 'offline' | 'prohibitions' | 'emergency';

interface CompanionDrawerProps {
  open: boolean;
  activeTab: CompanionTab;
  onTabChange: (tab: CompanionTab) => void;
  onClose: () => void;
  isDaylight: boolean;
}

export function CompanionDrawer({
  open,
  activeTab,
  onTabChange,
  onClose,
  isDaylight,
}: CompanionDrawerProps) {
  const language = useUmrahStore((s) => s.language);

  const volume = useAudioStore((s) => s.volume);
  const playbackRate = useAudioStore((s) => s.playbackRate);
  const autoPlayEnabled = useAudioStore((s) => s.autoPlayEnabled);
  const offlineCachingStatus = useAudioStore((s) => s.offlineCachingStatus);
  const offlineCachedFiles = useAudioStore((s) => s.offlineCachedFiles);

  const setVolume = useAudioStore((s) => s.setVolume);
  const setPlaybackRate = useAudioStore((s) => s.setPlaybackRate);
  const toggleAutoPlay = useAudioStore((s) => s.toggleAutoPlay);
  const setOfflineStatus = useAudioStore((s) => s.setOfflineStatus);
  const playTrack = useAudioStore((s) => s.playTrack);

  const handleDownloadOffline = async () => {
    setOfflineStatus('caching');
    try {
      const result = await downloadAllAudioForOffline();
      setOfflineStatus(
        result.shellCached ? 'ready' : 'error',
        result.cachedCount
      );
    } catch {
      setOfflineStatus('error');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-3 backdrop-blur-sm sm:items-center">
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            className={`flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border shadow-2xl ${
              isDaylight
                ? 'border-amber-900/15 bg-amber-50 text-stone-900'
                : 'border-amber-300/20 bg-emerald-950 text-amber-50'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-current/10 px-5 py-4">
              <h3 className="text-base font-extrabold">
                {t(UI_STRINGS.companionBtn, language)}
              </h3>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-current/15 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-3 gap-1.5 border-b border-current/10 p-3">
              <button
                type="button"
                onClick={() => onTabChange('offline')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                  activeTab === 'offline'
                    ? 'bg-amber-500 text-stone-950'
                    : 'bg-black/15 opacity-75 hover:opacity-100'
                }`}
              >
                <DownloadCloud className="h-3.5 w-3.5" />
                <span>Audio & PWA</span>
              </button>
              <button
                type="button"
                onClick={() => onTabChange('prohibitions')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                  activeTab === 'prohibitions'
                    ? 'bg-amber-500 text-stone-950'
                    : 'bg-black/15 opacity-75 hover:opacity-100'
                }`}
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>{t(UI_STRINGS.ihramProhibitionsBtn, language)}</span>
              </button>
              <button
                type="button"
                onClick={() => onTabChange('emergency')}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                  activeTab === 'emergency'
                    ? 'bg-amber-500 text-stone-950'
                    : 'bg-black/15 opacity-75 hover:opacity-100'
                }`}
              >
                <HeartPulse className="h-3.5 w-3.5" />
                <span>Haram Tips</span>
              </button>
            </div>

            {/* Scrollable Tab Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs sm:text-sm">
              {activeTab === 'offline' && (
                <div className="space-y-4">
                  {/* Offline Download Button */}
                  <button
                    type="button"
                    onClick={handleDownloadOffline}
                    disabled={offlineCachingStatus === 'caching'}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-3.5 text-xs font-extrabold text-white shadow-lg transition hover:brightness-110 active:scale-[0.98] sm:text-sm"
                  >
                    {offlineCachingStatus === 'ready' ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <DownloadCloud className="h-4 w-4" />
                    )}
                    <span>
                      {offlineCachingStatus === 'caching'
                        ? '...'
                        : offlineCachingStatus === 'ready'
                        ? `${t(UI_STRINGS.offlineReady, language)} (${offlineCachedFiles}/6 MP3)`
                        : t(UI_STRINGS.downloadOfflineAudio, language)}
                    </span>
                  </button>

                  {/* Volume, Rate, Auto-Play Controls */}
                  <div className="space-y-3 rounded-2xl border border-current/10 bg-black/15 p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Volume</span>
                      <span>{Math.round(volume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => setVolume(parseFloat(e.target.value))}
                      className="w-full accent-amber-500"
                    />

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-semibold">Speed</span>
                      <span>{playbackRate.toFixed(2)}x</span>
                    </div>
                    <input
                      type="range"
                      min={0.75}
                      max={1.25}
                      step={0.05}
                      value={playbackRate}
                      onChange={(e) =>
                        setPlaybackRate(parseFloat(e.target.value))
                      }
                      className="w-full accent-amber-500"
                    />

                    <label className="flex cursor-pointer items-center justify-between pt-1">
                      <span className="font-semibold">
                        Auto-trigger stage Dua
                      </span>
                      <input
                        type="checkbox"
                        checked={autoPlayEnabled}
                        onChange={toggleAutoPlay}
                        className="h-4 w-4 accent-emerald-500"
                      />
                    </label>
                  </div>

                  {/* Exact /public/audio/ Filenames Reference */}
                  <div className="rounded-2xl border border-current/10 bg-black/15 p-3.5">
                    <p className="mb-2 font-bold text-amber-300">
                      /public/audio/ MP3 Tracks (with TTS/Synth fallback):
                    </p>
                    <div className="space-y-1.5">
                      {(Object.keys(AUDIO_TRACKS) as AudioTrackId[]).map(
                        (trackId) => {
                          const meta = AUDIO_TRACKS[trackId];
                          return (
                            <div
                              key={trackId}
                              className="flex items-center justify-between gap-2 rounded-xl bg-black/20 px-2.5 py-1.5 text-[11px]"
                            >
                              <div>
                                <code className="font-mono text-emerald-300">
                                  {meta.filename}
                                </code>
                                <div className="opacity-70">
                                  {t(meta.title, language)}
                                </div>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  playTrack(trackId, trackId === 'talbiyah')
                                }
                                className="rounded-lg bg-amber-500/20 p-1.5 text-amber-300 hover:bg-amber-500/35"
                              >
                                <Volume2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          );
                        }
                      )}
                    </div>
                  </div>

                  {/* Capacitor Native Wrapping Info */}
                  <div className="rounded-2xl border border-current/10 bg-black/15 p-3.5 text-[11px]">
                    <div className="mb-1.5 flex items-center gap-1.5 font-bold text-emerald-300">
                      <Smartphone className="h-4 w-4" />
                      <span>Capacitor iOS / Android Packaging</span>
                    </div>
                    <pre className="overflow-x-auto rounded-lg bg-black/35 p-2 font-mono text-[10px] text-amber-100">
                      {`npm install @capacitor/core @capacitor/cli
npx cap init "Rafiq Al-Umrah 3D" "com.rafiq.umrah3d"
npx cap add android && npx cap add ios`}
                    </pre>
                  </div>
                </div>
              )}

              {activeTab === 'prohibitions' && (
                <div className="space-y-2.5">
                  {AUTHENTIC_CONTENT.ihramProhibitions.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-2xl border border-amber-400/20 bg-black/15 p-3"
                    >
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                      <p className="leading-relaxed">{t(item, language)}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'emergency' && (
                <div className="space-y-3">
                  {AUTHENTIC_CONTENT.emergencyTips.map((tip, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-current/15 bg-black/15 p-3.5"
                    >
                      <h4 className="mb-1 font-bold text-amber-300">
                        {t(tip.title, language)}
                      </h4>
                      <p className="leading-relaxed opacity-85">
                        {t(tip.body, language)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
