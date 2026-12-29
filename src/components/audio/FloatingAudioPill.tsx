'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, Repeat, Volume2, VolumeX } from 'lucide-react';
import { useLocale } from '@/lib/i18n';
import { useAudioStore } from '@/store/useAudioStore';
import { useUmrahStore } from '@/store/useUmrahStore';

export function FloatingAudioPill({ isDaylight }: { isDaylight: boolean }) {
  const { locale } = useLocale();
  const currentStage = useUmrahStore((s) => s.currentStage);

  const isPlaying = useAudioStore((s) => s.isPlaying);
  const currentTrack = useAudioStore((s) => s.currentTrack);
  const isMuted = useAudioStore((s) => s.isMuted);
  const isLooping = useAudioStore((s) => s.isLooping);
  const audioMode = useAudioStore((s) => s.audioMode);
  const togglePlay = useAudioStore((s) => s.togglePlay);
  const toggleMute = useAudioStore((s) => s.toggleMute);
  const toggleLoop = useAudioStore((s) => s.toggleLoop);

  if (currentStage === 'welcome') return null;

  const trackTitle = currentTrack
    ? locale.audioTracks[currentTrack]
    : locale.audioTracks.talbiyah;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`pointer-events-auto flex items-center gap-2 rounded-full border px-3 py-1.5 shadow-lg backdrop-blur-md transition-colors ${
        isDaylight
          ? 'border-amber-900/15 bg-amber-50/85 text-stone-900'
          : 'border-amber-300/20 bg-emerald-950/80 text-amber-50'
      }`}
    >
      {/* Play / Pause Button */}
      <button
        type="button"
        onClick={togglePlay}
        aria-label={isPlaying ? locale.ui.pauseAudio : locale.ui.playAudio}
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500 text-stone-950 shadow-sm transition hover:bg-amber-400 active:scale-95"
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </button>

      {/* Track Title & Waveform Indicator */}
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex h-4 items-end gap-0.5">
          {[0.4, 0.9, 0.6].map((h, i) => (
            <span
              key={i}
              className={`w-0.5 rounded-full transition-all ${
                isPlaying ? 'animate-pulse bg-emerald-400' : 'bg-amber-500/40'
              }`}
              style={{
                height: isPlaying ? `${Math.round(h * 14)}px` : '5px',
                animationDelay: `${i * 150}ms`,
              }}
            />
          ))}
        </div>
        <div className="max-w-[140px] truncate text-xs font-medium">
          <span>{trackTitle}</span>
          {audioMode === 'speech' && isPlaying && (
            <span className="ms-1 text-[10px] opacity-65">
              ({locale.ui.audioModeSpeechFallback})
            </span>
          )}
        </div>
      </div>

      {/* Loop Toggle */}
      <button
        type="button"
        onClick={toggleLoop}
        aria-label={locale.ui.loopLabel}
        title={locale.ui.loopLabel}
        className={`flex h-7 w-7 items-center justify-center rounded-full transition active:scale-95 ${
          isLooping
            ? 'bg-emerald-500/25 text-emerald-400'
            : 'opacity-60 hover:opacity-100'
        }`}
      >
        <Repeat className="h-3.5 w-3.5" />
      </button>

      {/* Mute Toggle */}
      <button
        type="button"
        onClick={toggleMute}
        aria-label="Mute"
        className={`flex h-7 w-7 items-center justify-center rounded-full transition active:scale-95 ${
          isMuted ? 'bg-red-500/20 text-red-400' : 'opacity-75 hover:opacity-100'
        }`}
      >
        {isMuted ? (
          <VolumeX className="h-3.5 w-3.5" />
        ) : (
          <Volume2 className="h-3.5 w-3.5" />
        )}
      </button>
    </motion.div>
  );
}
