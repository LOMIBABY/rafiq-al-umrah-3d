export type CoreLanguageCode =
  | 'ar'
  | 'en'
  | 'fr'
  | 'ur'
  | 'id'
  | 'tr'
  | 'ms'
  | 'fa'
  | 'bn'
  | 'es'
  | 'de'
  | 'ru'
  | 'zh'
  | 'ha'
  | 'sw';

export type LanguageCode = CoreLanguageCode | (string & {});

export type UmrahStageId =
  | 'welcome'
  | 'ihram'
  | 'masjid'
  | 'tawaf'
  | 'maqam'
  | 'sai'
  | 'tahallul';

export type ThemeMode = 'auto' | 'night' | 'day';

export type PerformanceMode = 'high' | 'battery';

export type PilgrimGender = 'male' | 'female';

export type RulingCategory = 'rukn' | 'wajib' | 'sunnah';

export type AudioTrackId =
  | 'talbiyah'
  | 'enter_masjid'
  | 'yemeni_dua'
  | 'maqam_ibrahim'
  | 'safa_marwa'
  | 'lap_chime';

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  dir: 'rtl' | 'ltr';
}

export interface CitationLocaleEntry {
  translation: string;
  source: string;
  gradeBadge: string;
}

export interface StageLocaleEntry {
  title: string;
  subtitle: string;
  summary: string;
  landmarkLabel: string;
}

export interface LocaleDictionary {
  ui: {
    appName: string;
    appTagline: string;
    startUmrah: string;
    resumeSession: string;
    chooseLanguage: string;
    genderLabel: string;
    brother: string;
    sister: string;
    makkahTime: string;
    themeAuto: string;
    themeNight: string;
    themeDay: string;
    batterySaver: string;
    highVisuals: string;
    inspect3D: string;
    previousStep: string;
    nextStep: string;
    lapCompletedTap: string;
    doubtButton: string;
    ihramProhibitionsBtn: string;
    companionBtn: string;
    downloadOfflineAudio: string;
    offlineReady: string;
    downloading: string;
    minimizePanel: string;
    expandPanel: string;
    rulingRukn: string;
    rulingWajib: string;
    rulingSunnah: string;
    playAudio: string;
    pauseAudio: string;
    loopLabel: string;
    resetUmrah: string;
    shareCompletion: string;
    taqabbalAllah: string;
    greenLightsToggle: string;
    hydrationAlert: string;
    audioModeSpeechFallback: string;
    tabAudioPwa: string;
    tabProhibitions: string;
    tabHaramTips: string;
    volumeLabel: string;
    speedLabel: string;
    autoPlayLabel: string;
    audioFilesHeading: string;
    capacitorHeading: string;
    minutesUnit: string;
    webglFallbackTitle: string;
    webglFallbackDesc: string;
  };
  stages: Record<UmrahStageId, StageLocaleEntry>;
  landmarks: {
    blackStone: string;
    yemeniCorner: string;
    hijrIsmail: string;
    maqamIbrahim: string;
    zamzam: string;
    safa: string;
    marwa: string;
    greenZone: string;
    compassToMakkah: string;
  };
  saiDirection: {
    safaToMarwa: string;
    marwaToSafa: string;
  };
  content: {
    ihramChecklist: {
      ghusl: string;
      perfume: string;
      attire: string;
      intention: string;
    };
    talbiyah: CitationLocaleEntry;
    ghuslCitation: CitationLocaleEntry;
    enterMasjidDua: CitationLocaleEntry;
    yemeniToBlackStoneDua: CitationLocaleEntry;
    tawafAlerts: {
      ramlIdtibaMale: string;
      normalPaceAlert: string;
      hijrIsmailReminder: string;
      noFixedDuaNote: string;
      doubtRule: string;
    };
    maqamAndZamzam: {
      surahRef: string;
      prayerNote: string;
      zamzamHadith: CitationLocaleEntry;
    };
    saiContent: {
      safaDua: CitationLocaleEntry;
      greenLightsMaleAlert: string;
      greenLightsFemaleAlert: string;
    };
    tahallulContent: {
      citation: CitationLocaleEntry;
    };
    ihramProhibitions: string[];
    emergencyTips: Array<{
      title: string;
      body: string;
    }>;
  };
  audioTracks: Record<AudioTrackId, string>;
}
