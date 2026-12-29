'use client';

import { useEffect, useRef } from 'react';
import { AUDIO_TRACK_ASSETS, STAGE_META } from '@/data/authenticTexts';
import { useAudioStore } from '@/store/useAudioStore';
import { useUmrahStore } from '@/store/useUmrahStore';
import type { AudioTrackId } from '@/types/umrah';

function playSynthesizedLapChime(volume: number, muted: boolean): void {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.02, volume * 0.25),
      now + 0.03
    );
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    masterGain.connect(ctx.destination);

    // Warm harmonic acoustic bell (528Hz + 792Hz fifth)
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(528, now);
    osc1.connect(masterGain);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(792, now);
    osc2.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.9);
    osc2.stop(now + 0.9);

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 1050);
  } catch {
    // Graceful no-op
  }
}

export function AudioPlayer() {
  const isPlaying = useAudioStore((s) => s.isPlaying);
  const currentTrack = useAudioStore((s) => s.currentTrack);
  const volume = useAudioStore((s) => s.volume);
  const isMuted = useAudioStore((s) => s.isMuted);
  const playbackRate = useAudioStore((s) => s.playbackRate);
  const isLooping = useAudioStore((s) => s.isLooping);
  const autoPlayEnabled = useAudioStore((s) => s.autoPlayEnabled);
  const triggerNonce = useAudioStore((s) => s.triggerNonce);
  const pause = useAudioStore((s) => s.pause);
  const playTrack = useAudioStore((s) => s.playTrack);
  const setAudioMode = useAudioStore((s) => s.setAudioMode);

  const currentStage = useUmrahStore((s) => s.currentStage);

  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const activeSpeechRef = useRef<boolean>(false);
  const prevStageRef = useRef(currentStage);

  // Stop any active playback helper
  const stopAllPlayback = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    activeSpeechRef.current = false;
  };

  // Pause audio automatically when app goes to background or call arrives
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopAllPlayback();
        pause();
      }
    };
    const handlePageHide = () => {
      stopAllPlayback();
      pause();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handlePageHide);
      stopAllPlayback();
    };
  }, [pause]);

  // Sync live volume, mute, rate, and loop on HTMLAudioElement
  useEffect(() => {
    if (audioElRef.current) {
      audioElRef.current.volume = isMuted ? 0 : volume;
      audioElRef.current.muted = isMuted;
      audioElRef.current.playbackRate = playbackRate;
      audioElRef.current.loop = isLooping;
    }
  }, [volume, isMuted, playbackRate, isLooping]);

  // Smart stage-based auto-trigger (only when entering a new stage and autoPlayEnabled)
  useEffect(() => {
    if (prevStageRef.current === currentStage) return;
    prevStageRef.current = currentStage;

    if (!autoPlayEnabled) return;
    const stageMeta = STAGE_META[currentStage];
    if (stageMeta?.recommendedTrack) {
      const shouldLoop = stageMeta.recommendedTrack === 'talbiyah';
      playTrack(stageMeta.recommendedTrack, shouldLoop);
    }
  }, [currentStage, autoPlayEnabled, playTrack]);

  // Main Playback Engine: tries /public/audio/<track>.mp3 -> falls back cleanly to Web Speech API / Web Audio Synth
  useEffect(() => {
    if (!isPlaying || !currentTrack) {
      stopAllPlayback();
      return;
    }

    let cancelled = false;
    const trackMeta = AUDIO_TRACK_ASSETS[currentTrack as AudioTrackId];
    if (!trackMeta) return;

    const triggerSpeechFallback = () => {
      if (cancelled) return;
      if (currentTrack === 'lap_chime') {
        setAudioMode('synth');
        playSynthesizedLapChime(volume, isMuted);
        pause();
        return;
      }

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setAudioMode('speech');
        pause();
        return;
      }

      try {
        window.speechSynthesis.cancel();
        const speakOnce = () => {
          if (cancelled) return;
          const utterance = new SpeechSynthesisUtterance(trackMeta.speechArabic);
          utterance.lang = 'ar-SA';
          utterance.rate = playbackRate * 0.92;
          utterance.volume = isMuted ? 0 : volume;

          const voices = window.speechSynthesis.getVoices();
          const arabicVoice = voices.find((v) =>
            v.lang.toLowerCase().startsWith('ar')
          );
          if (arabicVoice) {
            utterance.voice = arabicVoice;
          }

          utterance.onend = () => {
            if (cancelled) return;
            const latestState = useAudioStore.getState();
            if (latestState.isPlaying && latestState.isLooping) {
              window.setTimeout(() => {
                if (!cancelled && useAudioStore.getState().isPlaying) {
                  speakOnce();
                }
              }, 600);
            } else {
              pause();
            }
          };

          utterance.onerror = () => {
            if (!cancelled) pause();
          };

          setAudioMode('speech');
          activeSpeechRef.current = true;
          window.speechSynthesis.speak(utterance);
        };

        speakOnce();
      } catch {
        pause();
      }
    };

    const startPlayback = async () => {
      stopAllPlayback();

      let hasLocalMp3 = false;
      if (typeof window !== 'undefined' && 'caches' in window) {
        try {
          const cached = await caches.match(trackMeta.filename);
          if (cached && cached.ok) {
            hasLocalMp3 = true;
          }
        } catch {
          // ignore cache check error
        }
      }

      if (!hasLocalMp3) {
        try {
          const res = await fetch(trackMeta.filename, { method: 'HEAD' });
          hasLocalMp3 = res.ok;
        } catch {
          hasLocalMp3 = false;
        }
      }

      if (!hasLocalMp3) {
        triggerSpeechFallback();
        return;
      }

      if (cancelled) return;

      const audio = new Audio(trackMeta.filename);
      audioElRef.current = audio;
      audio.volume = isMuted ? 0 : volume;
      audio.muted = isMuted;
      audio.playbackRate = playbackRate;
      audio.loop = isLooping;

      audio.onended = () => {
        if (!isLooping && !cancelled) {
          pause();
        }
      };
      audio.onerror = () => {
        if (!cancelled) {
          triggerSpeechFallback();
        }
      };

      try {
        setAudioMode('mp3');
        await audio.play();
      } catch {
        // Browser autoplay blocked or decode issue -> fallback cleanly without crashing
        triggerSpeechFallback();
      }
    };

    startPlayback();

    return () => {
      cancelled = true;
      stopAllPlayback();
    };
  }, [
    isPlaying,
    currentTrack,
    triggerNonce,
    isLooping,
    isMuted,
    playbackRate,
    volume,
    pause,
    setAudioMode,
  ]);

  return null;
}
