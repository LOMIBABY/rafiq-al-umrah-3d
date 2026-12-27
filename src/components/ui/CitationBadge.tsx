'use client';

import React from 'react';
import { BookOpenCheck, Volume2 } from 'lucide-react';
import type { AudioTrackId, AuthenticCitation, LanguageCode } from '@/types/umrah';
import { t } from '@/lib/i18n';
import { useAudioStore } from '@/store/useAudioStore';

interface CitationBadgeProps {
  citation: AuthenticCitation;
  language: LanguageCode;
  isDaylight: boolean;
  audioTrack?: AudioTrackId;
  audioLabel?: string;
}

export function CitationBadge({
  citation,
  language,
  isDaylight,
  audioTrack,
  audioLabel,
}: CitationBadgeProps) {
  const playTrack = useAudioStore((s) => s.playTrack);
  const currentTrack = useAudioStore((s) => s.currentTrack);
  const isPlaying = useAudioStore((s) => s.isPlaying);

  const isThisPlaying = isPlaying && currentTrack === audioTrack;

  return (
    <div
      className={`rounded-2xl border p-3.5 transition-colors ${
        isDaylight
          ? 'border-amber-900/15 bg-white/80 text-stone-900'
          : 'border-amber-300/15 bg-emerald-950/60 text-amber-50'
      }`}
    >
      {citation.arabicText && (
        <p
          dir="rtl"
          className={`font-uthmani mb-2.5 text-center text-lg leading-loose sm:text-xl ${
            isDaylight ? 'text-emerald-950' : 'text-amber-100'
          }`}
        >
          {citation.arabicText}
        </p>
      )}

      <p
        className={`text-xs leading-relaxed sm:text-sm ${
          isDaylight ? 'text-stone-700' : 'text-emerald-100/85'
        }`}
      >
        {t(citation.translation, language)}
      </p>

      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-current/10 pt-2">
        <div className="flex items-center gap-1.5 text-[11px] font-medium">
          <BookOpenCheck className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
          <span
            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
              isDaylight
                ? 'bg-emerald-900/10 text-emerald-800'
                : 'bg-emerald-500/20 text-emerald-300'
            }`}
          >
            {t(citation.gradeBadge, language)}
          </span>
          <span className="opacity-75">{t(citation.source, language)}</span>
        </div>

        {audioTrack && (
          <button
            type="button"
            onClick={() => playTrack(audioTrack, audioTrack === 'talbiyah')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition active:scale-95 ${
              isThisPlaying
                ? 'bg-emerald-500 text-stone-950'
                : isDaylight
                ? 'bg-amber-500/20 text-amber-900 hover:bg-amber-500/30'
                : 'bg-amber-400/20 text-amber-200 hover:bg-amber-400/30'
            }`}
          >
            <Volume2 className="h-3.5 w-3.5" />
            <span>{audioLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
