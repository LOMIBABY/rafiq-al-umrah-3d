import type { AudioTrackId, RulingCategory, UmrahStageId } from '@/types/umrah';

export interface StageMeta {
  id: UmrahStageId;
  order: number;
  ruling: RulingCategory;
  recommendedTrack?: AudioTrackId;
}

export const STAGE_META: Record<UmrahStageId, StageMeta> = {
  welcome: { id: 'welcome', order: 0, ruling: 'sunnah' },
  ihram: { id: 'ihram', order: 1, ruling: 'rukn', recommendedTrack: 'talbiyah' },
  masjid: { id: 'masjid', order: 2, ruling: 'sunnah', recommendedTrack: 'enter_masjid' },
  tawaf: { id: 'tawaf', order: 3, ruling: 'rukn', recommendedTrack: 'yemeni_dua' },
  maqam: { id: 'maqam', order: 4, ruling: 'sunnah', recommendedTrack: 'maqam_ibrahim' },
  sai: { id: 'sai', order: 5, ruling: 'rukn', recommendedTrack: 'safa_marwa' },
  tahallul: { id: 'tahallul', order: 6, ruling: 'wajib' },
};

export const AUTHENTIC_ARABIC_TEXTS = {
  talbiyah:
    'لَبَّيْكَ اللَّهُمَّ عُمْرَةً ۝ لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
  enterMasjidDua:
    'بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
  yemeniToBlackStoneDua:
    'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
  maqamVerse: 'وَاتَّخِذُوا مِن مَّقَامِ إِبْرَاهِيمَ مُصَلًّى',
  zamzamHadith: 'إِنَّهَا مُبَارَكَةٌ، إِنَّهَا طَعَامُ طُعْمٍ',
  safaVerse: 'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ',
  safaDua:
    'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ، أَنْجَزَ وَعْدَهُ، وَنَصَرَ عَبْدَهُ، وَهَزَمَ الأَحْزَابَ وَحْدَهُ',
  tahallulHadith:
    'اللَّهُمَّ اغْفِرْ لِلْمُحَلِّقِينَ ... قَالُوا: يَا رَسُولَ اللَّهِ، وَالْمُقَصِّرِينَ؟ قَالَ: وَالْمُقَصِّرِينَ',
} as const;

export interface AudioTrackAssetMeta {
  id: AudioTrackId;
  filename: string;
  speechArabic: string;
}

export const AUDIO_TRACK_ASSETS: Record<AudioTrackId, AudioTrackAssetMeta> = {
  talbiyah: {
    id: 'talbiyah',
    filename: '/audio/talbiyah.mp3',
    speechArabic:
      'لَبَّيْكَ اللَّهُمَّ عُمْرَةً، لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
  },
  enter_masjid: {
    id: 'enter_masjid',
    filename: '/audio/enter_masjid.mp3',
    speechArabic:
      'بِسْمِ اللَّهِ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى رَسُولِ اللَّهِ، اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
  },
  yemeni_dua: {
    id: 'yemeni_dua',
    filename: '/audio/yemeni_dua.mp3',
    speechArabic:
      'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
  },
  maqam_ibrahim: {
    id: 'maqam_ibrahim',
    filename: '/audio/maqam_ibrahim.mp3',
    speechArabic: 'وَاتَّخِذُوا مِن مَّقَامِ إِبْرَاهِيمَ مُصَلًّى',
  },
  safa_marwa: {
    id: 'safa_marwa',
    filename: '/audio/safa_marwa.mp3',
    speechArabic:
      'إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ، نَبْدَأُ بِمَا بَدَأَ اللَّهُ بِهِ. لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
  },
  lap_chime: {
    id: 'lap_chime',
    filename: '/audio/lap_chime.mp3',
    speechArabic: 'الله أكبر',
  },
};
