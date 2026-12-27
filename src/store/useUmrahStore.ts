'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  LanguageCode,
  PerformanceMode,
  PilgrimGender,
  ThemeMode,
  UmrahStageId,
} from '@/types/umrah';

export interface IhramChecklistState {
  ghusl: boolean;
  perfume: boolean;
  attire: boolean;
  intention: boolean;
}

interface UmrahState {
  language: LanguageCode;
  hasStarted: boolean;
  currentStage: UmrahStageId;
  lastActiveStage: UmrahStageId;
  gender: PilgrimGender;
  themeMode: ThemeMode;
  performanceMode: PerformanceMode;
  inspectMode: boolean;

  // Ihram checklist
  ihramChecklist: IhramChecklistState;

  // Tawaf state (1 to 7)
  tawafLap: number;
  tawafCompleted: boolean;
  tawafLapTimestamps: number[];
  showDoubtHelper: boolean;

  // Sa'i state (1 to 7)
  saiLap: number;
  saiCompleted: boolean;
  saiLapTimestamps: number[];
  inGreenLightsZone: boolean;

  // Timing
  sessionStartTime: number | null;
  sessionEndTime: number | null;

  // Actions
  setLanguage: (lang: LanguageCode) => void;
  setGender: (gender: PilgrimGender) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setPerformanceMode: (mode: PerformanceMode) => void;
  setInspectMode: (enabled: boolean) => void;
  startNewUmrah: () => void;
  resumeUmrah: () => void;
  returnToWelcome: () => void;
  setStage: (stage: UmrahStageId) => void;
  nextStage: () => void;
  prevStage: () => void;
  toggleIhramItem: (key: keyof IhramChecklistState) => void;
  incrementTawafLap: () => void;
  setTawafLap: (lap: number) => void;
  setShowDoubtHelper: (open: boolean) => void;
  incrementSaiLap: () => void;
  setSaiLap: (lap: number) => void;
  setInGreenLightsZone: (active: boolean) => void;
  resetSession: () => void;
}

export const STAGE_ORDER: UmrahStageId[] = [
  'ihram',
  'masjid',
  'tawaf',
  'maqam',
  'sai',
  'tahallul',
];

const INITIAL_CHECKLIST: IhramChecklistState = {
  ghusl: false,
  perfume: false,
  attire: false,
  intention: false,
};

export const useUmrahStore = create<UmrahState>()(
  persist(
    (set, get) => ({
      language: 'ar',
      hasStarted: false,
      currentStage: 'welcome',
      lastActiveStage: 'ihram',
      gender: 'male',
      themeMode: 'auto',
      performanceMode: 'high',
      inspectMode: false,

      ihramChecklist: { ...INITIAL_CHECKLIST },

      tawafLap: 1,
      tawafCompleted: false,
      tawafLapTimestamps: [],
      showDoubtHelper: false,

      saiLap: 1,
      saiCompleted: false,
      saiLapTimestamps: [],
      inGreenLightsZone: false,

      sessionStartTime: null,
      sessionEndTime: null,

      setLanguage: (language) => set({ language }),
      setGender: (gender) => set({ gender }),
      setThemeMode: (themeMode) => set({ themeMode }),
      setPerformanceMode: (performanceMode) => set({ performanceMode }),
      setInspectMode: (inspectMode) => set({ inspectMode }),

      startNewUmrah: () =>
        set({
          hasStarted: true,
          currentStage: 'ihram',
          lastActiveStage: 'ihram',
          ihramChecklist: { ...INITIAL_CHECKLIST },
          tawafLap: 1,
          tawafCompleted: false,
          tawafLapTimestamps: [],
          showDoubtHelper: false,
          saiLap: 1,
          saiCompleted: false,
          saiLapTimestamps: [],
          inGreenLightsZone: false,
          sessionStartTime: Date.now(),
          sessionEndTime: null,
          inspectMode: false,
        }),

      resumeUmrah: () => {
        const state = get();
        const targetStage =
          state.currentStage !== 'welcome'
            ? state.currentStage
            : state.lastActiveStage !== 'welcome'
            ? state.lastActiveStage
            : 'ihram';
        set({
          hasStarted: true,
          currentStage: targetStage,
          lastActiveStage: targetStage,
          sessionStartTime: state.sessionStartTime ?? Date.now(),
        });
      },

      returnToWelcome: () =>
        set((state) => ({
          lastActiveStage:
            state.currentStage !== 'welcome'
              ? state.currentStage
              : state.lastActiveStage,
          currentStage: 'welcome',
          inspectMode: false,
        })),

      setStage: (stage) =>
        set((state) => ({
          currentStage: stage,
          lastActiveStage: stage !== 'welcome' ? stage : state.lastActiveStage,
          hasStarted: stage !== 'welcome' ? true : state.hasStarted,
          sessionStartTime:
            stage !== 'welcome' && !state.sessionStartTime
              ? Date.now()
              : state.sessionStartTime,
          sessionEndTime:
            stage === 'tahallul' && !state.sessionEndTime
              ? Date.now()
              : state.sessionEndTime,
          inspectMode: false,
        })),

      nextStage: () => {
        const current = get().currentStage;
        if (current === 'welcome') {
          get().startNewUmrah();
          return;
        }
        const idx = STAGE_ORDER.indexOf(current);
        if (idx >= 0 && idx < STAGE_ORDER.length - 1) {
          const next = STAGE_ORDER[idx + 1];
          set((state) => ({
            currentStage: next,
            lastActiveStage: next,
            sessionEndTime:
              next === 'tahallul' ? Date.now() : state.sessionEndTime,
            inspectMode: false,
          }));
        }
      },

      prevStage: () => {
        const current = get().currentStage;
        const idx = STAGE_ORDER.indexOf(current);
        if (idx > 0) {
          const prev = STAGE_ORDER[idx - 1];
          set({
            currentStage: prev,
            lastActiveStage: prev,
            inspectMode: false,
          });
        } else if (idx === 0) {
          set({
            currentStage: 'welcome',
            lastActiveStage: 'ihram',
            inspectMode: false,
          });
        }
      },

      toggleIhramItem: (key) =>
        set((state) => ({
          ihramChecklist: {
            ...state.ihramChecklist,
            [key]: !state.ihramChecklist[key],
          },
        })),

      incrementTawafLap: () =>
        set((state) => {
          if (state.tawafCompleted) return state;
          const now = Date.now();
          if (state.tawafLap >= 7) {
            return {
              tawafLap: 7,
              tawafCompleted: true,
              tawafLapTimestamps: [...state.tawafLapTimestamps, now],
              showDoubtHelper: false,
            };
          }
          return {
            tawafLap: state.tawafLap + 1,
            tawafLapTimestamps: [...state.tawafLapTimestamps, now],
            showDoubtHelper: false,
          };
        }),

      setTawafLap: (lap) => {
        const clamped = Math.max(1, Math.min(7, lap));
        set({
          tawafLap: clamped,
          tawafCompleted: false,
          showDoubtHelper: false,
        });
      },

      setShowDoubtHelper: (showDoubtHelper) => set({ showDoubtHelper }),

      incrementSaiLap: () =>
        set((state) => {
          if (state.saiCompleted) return state;
          const now = Date.now();
          if (state.saiLap >= 7) {
            return {
              saiLap: 7,
              saiCompleted: true,
              saiLapTimestamps: [...state.saiLapTimestamps, now],
              inGreenLightsZone: false,
            };
          }
          return {
            saiLap: state.saiLap + 1,
            saiLapTimestamps: [...state.saiLapTimestamps, now],
            inGreenLightsZone: false,
          };
        }),

      setSaiLap: (lap) => {
        const clamped = Math.max(1, Math.min(7, lap));
        set({
          saiLap: clamped,
          saiCompleted: false,
        });
      },

      setInGreenLightsZone: (inGreenLightsZone) => set({ inGreenLightsZone }),

      resetSession: () =>
        set({
          hasStarted: false,
          currentStage: 'welcome',
          lastActiveStage: 'ihram',
          ihramChecklist: { ...INITIAL_CHECKLIST },
          tawafLap: 1,
          tawafCompleted: false,
          tawafLapTimestamps: [],
          showDoubtHelper: false,
          saiLap: 1,
          saiCompleted: false,
          saiLapTimestamps: [],
          inGreenLightsZone: false,
          sessionStartTime: null,
          sessionEndTime: null,
          inspectMode: false,
        }),
    }),
    {
      name: 'rafiq-al-umrah-session-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        language: state.language,
        hasStarted: state.hasStarted,
        currentStage: state.currentStage,
        lastActiveStage: state.lastActiveStage,
        gender: state.gender,
        themeMode: state.themeMode,
        performanceMode: state.performanceMode,
        ihramChecklist: state.ihramChecklist,
        tawafLap: state.tawafLap,
        tawafCompleted: state.tawafCompleted,
        tawafLapTimestamps: state.tawafLapTimestamps,
        saiLap: state.saiLap,
        saiCompleted: state.saiCompleted,
        saiLapTimestamps: state.saiLapTimestamps,
        sessionStartTime: state.sessionStartTime,
        sessionEndTime: state.sessionEndTime,
      }),
    }
  )
);
