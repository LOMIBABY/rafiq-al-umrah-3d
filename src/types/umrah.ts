export type LanguageCode = 'ar' | 'en' | 'fr' | 'ur' | 'id' | 'tr';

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

export interface LocalizedText {
  ar: string;
  en: string;
  fr: string;
  ur: string;
  id: string;
  tr: string;
}

export interface AuthenticCitation {
  arabicText?: string;
  translation: LocalizedText;
  source: LocalizedText;
  gradeBadge: LocalizedText;
}

export interface StageDefinition {
  id: UmrahStageId;
  order: number;
  ruling: RulingCategory;
  title: LocalizedText;
  subtitle: LocalizedText;
  summary: LocalizedText;
  landmarkLabel: LocalizedText;
  recommendedTrack?: AudioTrackId;
}

export interface LanguageOption {
  code: LanguageCode;
  nativeName: string;
  englishName: string;
  dir: 'rtl' | 'ltr';
}
