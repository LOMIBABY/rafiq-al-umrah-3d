'use client';

import { AUDIO_TRACK_ASSETS } from '@/data/authenticTexts';
import type { AudioTrackId } from '@/types/umrah';

export const AUDIO_CACHE_NAME = 'rafiq-umrah-audio-v1';
export const SHELL_CACHE_NAME = 'rafiq-umrah-shell-v1';

export async function downloadAllAudioForOffline(): Promise<{
  cachedCount: number;
  totalCount: number;
  shellCached: boolean;
}> {
  const trackEntries = Object.values(AUDIO_TRACK_ASSETS) as Array<{
    id: AudioTrackId;
    filename: string;
  }>;

  if (typeof window === 'undefined' || !('caches' in window)) {
    return { cachedCount: 0, totalCount: trackEntries.length, shellCached: false };
  }

  let cachedCount = 0;
  try {
    const audioCache = await caches.open(AUDIO_CACHE_NAME);
    for (const track of trackEntries) {
      try {
        const res = await fetch(track.filename, { cache: 'reload' });
        if (res.ok) {
          await audioCache.put(track.filename, res);
          cachedCount += 1;
        }
      } catch {
        // Optional MP3 may not be added yet; Web Speech / Synth fallback handles it gracefully
      }
    }
  } catch {
    // Cache Storage unavailable
  }

  let shellCached = false;
  try {
    const shellCache = await caches.open(SHELL_CACHE_NAME);
    const urlsToCache = ['/', '/manifest.json'];
    for (const url of urlsToCache) {
      const res = await fetch(url);
      if (res.ok) {
        await shellCache.put(url, res);
      }
    }
    shellCached = true;
  } catch {
    shellCached = false;
  }

  return {
    cachedCount,
    totalCount: trackEntries.length,
    shellCached,
  };
}
