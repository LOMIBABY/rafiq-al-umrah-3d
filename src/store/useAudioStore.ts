'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AudioTrackId } from '@/types/umrah';

export type OfflineCachingStatus = 'idle' | 'caching' | 'ready' | 'error';
export type ActiveAudioMode = 'mp3' | 'speech' | 'synth';

interface AudioState {
  isPlaying: boolean;
  currentTrack: AudioTrackId | null;
  volume: number;
  isMuted: boolean;
  playbackRate: number;
  autoPlayEnabled: boolean;
  isLooping: boolean;
  audioMode: ActiveAudioMode;
  offlineCachingStatus: OfflineCachingStatus;
  offlineCachedFiles: number;
  triggerNonce: number;

  playTrack: (track: AudioTrackId, loop?: boolean) => void;
  pause: () => void;
  togglePlay: () => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setPlaybackRate: (rate: number) => void;
  toggleAutoPlay: () => void;
  toggleLoop: () => void;
  setAudioMode: (mode: ActiveAudioMode) => void;
  setOfflineStatus: (status: OfflineCachingStatus, cachedFiles?: number) => void;
}

export const useAudioStore = create<AudioState>()(
  persist(
    (set, get) => ({
      isPlaying: false,
      currentTrack: 'talbiyah',
      volume: 0.85,
      isMuted: false,
      playbackRate: 1.0,
      autoPlayEnabled: true,
      isLooping: false,
      audioMode: 'mp3',
      offlineCachingStatus: 'idle',
      offlineCachedFiles: 0,
      triggerNonce: 0,

      playTrack: (track, loop) =>
        set((state) => ({
          currentTrack: track,
          isPlaying: true,
          isLooping: loop !== undefined ? loop : track === 'talbiyah',
          triggerNonce: state.triggerNonce + 1,
        })),

      pause: () => set({ isPlaying: false }),

      togglePlay: () => {
        const { isPlaying, currentTrack } = get();
        if (!currentTrack) {
          set((state) => ({
            currentTrack: 'talbiyah',
            isPlaying: true,
            triggerNonce: state.triggerNonce + 1,
          }));
          return;
        }
        set((state) => ({
          isPlaying: !isPlaying,
          triggerNonce: !isPlaying ? state.triggerNonce + 1 : state.triggerNonce,
        }));
      },

      setVolume: (volume) =>
        set({ volume: Math.max(0, Math.min(1, volume)) }),

      toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

      setPlaybackRate: (rate) =>
        set({ playbackRate: Math.max(0.75, Math.min(1.5, rate)) }),

      toggleAutoPlay: () =>
        set((state) => ({ autoPlayEnabled: !state.autoPlayEnabled })),

      toggleLoop: () => set((state) => ({ isLooping: !state.isLooping })),

      setAudioMode: (audioMode) => set({ audioMode }),

      setOfflineStatus: (offlineCachingStatus, cachedFiles) =>
        set((state) => ({
          offlineCachingStatus,
          offlineCachedFiles:
            cachedFiles !== undefined ? cachedFiles : state.offlineCachedFiles,
        })),
    }),
    {
      name: 'rafiq-al-umrah-audio-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        volume: state.volume,
        isMuted: state.isMuted,
        playbackRate: state.playbackRate,
        autoPlayEnabled: state.autoPlayEnabled,
        offlineCachingStatus: state.offlineCachingStatus,
        offlineCachedFiles: state.offlineCachedFiles,
      }),
    }
  )
);
