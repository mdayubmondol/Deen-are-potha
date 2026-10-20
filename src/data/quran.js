// Bangla names of the 114 surahs (index = surah number - 1)
export const SURAH_NAMES_BN = [
  'আল ফাতিহা', 'আল বাকারা', 'আল ইমরান', 'আন নিসা', 'আল মায়িদাহ', 'আল আনআম', 'আল আরাফ', 'আল আনফাল', 'আত তাওবাহ', 'ইউনুস',
  'হুদ', 'ইউসুফ', 'আর রাদ', 'ইবরাহীম', 'আল হিজর', 'আন নাহল', 'বনী ইসরাঈল', 'আল কাহফ', 'মারইয়াম', 'ত্বা-হা',
  'আল আম্বিয়া', 'আল হাজ্জ', 'আল মুমিনূন', 'আন নূর', 'আল ফুরকান', 'আশ শুআরা', 'আন নামল', 'আল কাসাস', 'আল আনকাবূত', 'আর রূম',
  'লুকমান', 'আস সাজদাহ', 'আল আহযাব', 'সাবা', 'ফাতির', 'ইয়াসীন', 'আস সাফফাত', 'সোয়াদ', 'আয যুমার', 'আল মুমিন',
  'হা-মীম সাজদাহ', 'আশ শূরা', 'আয যুখরুফ', 'আদ দুখান', 'আল জাসিয়াহ', 'আল আহকাফ', 'মুহাম্মাদ', 'আল ফাতহ', 'আল হুজুরাত', 'ক্বাফ',
  'আয যারিয়াত', 'আত তূর', 'আন নাজম', 'আল কামার', 'আর রহমান', 'আল ওয়াকিআহ', 'আল হাদীদ', 'আল মুজাদালাহ', 'আল হাশর', 'আল মুমতাহিনাহ',
  'আস সাফ', 'আল জুমুআহ', 'আল মুনাফিকূন', 'আত তাগাবুন', 'আত তালাক', 'আত তাহরীম', 'আল মুলক', 'আল কলম', 'আল হাক্কাহ', 'আল মাআরিজ',
  'নূহ', 'আল জিন', 'আল মুযযাম্মিল', 'আল মুদ্দাসসির', 'আল কিয়ামাহ', 'আদ দাহর', 'আল মুরসালাত', 'আন নাবা', 'আন নাযিআত', 'আবাসা',
  'আত তাকভীর', 'আল ইনফিতার', 'আল মুতাফফিফীন', 'আল ইনশিকাক', 'আল বুরূজ', 'আত তারিক', 'আল আলা', 'আল গাশিয়াহ', 'আল ফাজর', 'আল বালাদ',
  'আশ শামস', 'আল লাইল', 'আদ দুহা', 'আল ইনশিরাহ', 'আত তীন', 'আল আলাক', 'আল কদর', 'আল বাইয়্যিনাহ', 'আল যিলযাল', 'আল আদিয়াত',
  'আল কারিআহ', 'আত তাকাসুর', 'আল আসর', 'আল হুমাযাহ', 'আল ফীল', 'কুরাইশ', 'আল মাউন', 'আল কাওসার', 'আল কাফিরূন', 'আন নাসর',
  'আল লাহাব', 'আল ইখলাস', 'আল ফালাক', 'আন নাস',
];

export const surahNameBn = (number) => SURAH_NAMES_BN[number - 1] || '';
export const revelationBn = (type) => (type === 'Meccan' ? 'মাক্কী' : 'মাদানী');

// First and last surah of each of the 30 paras (juz)
export const JUZ_RANGES = [
  [1, 2], [2, 2], [2, 3], [3, 4], [4, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9],
  [9, 11], [11, 12], [12, 14], [15, 16], [17, 18], [18, 20], [21, 22], [23, 25], [25, 27], [27, 29],
  [29, 33], [33, 36], [36, 39], [39, 41], [41, 45], [46, 51], [51, 57], [58, 66], [67, 77], [78, 114],
];

// Reciters. `full` = has a whole-surah mp3 on the Islamic Network CDN; `everyayah` = fallback folder.
export const RECITERS = [
  { id: 'ar.alafasy', name: 'মিশারি রাশিদ আল-আফাসি', bitrate: 128, full: true, everyayah: 'Alafasy_128kbps' },
  { id: 'ar.abdurrahmaansudais', name: 'আব্দুর রহমান আস-সুদাইস', bitrate: 192, full: false, everyayah: 'Abdurrahmaan_As-Sudais_192kbps' },
  { id: 'ar.husary', name: 'মাহমুদ খলিল আল-হুসারি', bitrate: 128, full: false, everyayah: 'Husary_128kbps' },
  { id: 'ar.minshawi', name: 'মুহাম্মদ সিদ্দিক আল-মিনশাবি', bitrate: 128, full: false, everyayah: 'Minshawy_Murattal_128kbps' },
  { id: 'ar.mahermuaiqly', name: 'মাহের আল-মুয়াইকলি', bitrate: 128, full: false, everyayah: 'MaherAlMuaiqly128kbps' },
];

const pad3 = (n) => String(n).padStart(3, '0');

export const surahAudioUrl = (surah) => `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${surah}.mp3`;
export const ayahAudioUrl = (reciter, globalNumber) => `https://cdn.islamic.network/quran/audio/${reciter.bitrate}/${reciter.id}/${globalNumber}.mp3`;
export const ayahFallbackUrl = (reciter, surah, ayah) => `https://www.everyayah.com/data/${reciter.everyayah}/${pad3(surah)}${pad3(ayah)}.mp3`;
