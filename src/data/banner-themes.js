// Background themes for the 4:5 banner maker. Images are made by a free AI image service (Pollinations)
// the first time a theme is used, then saved in MongoDB and reused.
export const BANNER_THEMES = [
  { key: 'nabawi', label: 'মসজিদে নববী ও সোনালী গম্বুজ', prompt: 'Masjid an-Nabawi in Medina with the green dome and golden light at sunset, cinematic, no people, no text' },
  { key: 'kaaba', label: 'পবিত্র কাবা শরীফ', prompt: 'the Holy Kaaba in Masjid al-Haram Mecca at night with soft golden lights, cinematic, no text' },
  { key: 'nature', label: 'সবুজ প্রকৃতি ও রহমতের আলো', prompt: 'lush green forest with soft sun rays through trees, peaceful, cinematic, no people, no text' },
  { key: 'night', label: 'তাহাজ্জুদ ও তারকাখচিত রাতের আকাশ', prompt: 'starry night sky with a crescent moon over silhouettes of mosque minarets, deep blue, cinematic, no text' },
  { key: 'ocean', label: 'প্রশান্ত নীল সমুদ্র ও তাওবাহ', prompt: 'calm blue ocean at sunrise with gentle waves, peaceful, cinematic, no people, no text' },
  { key: 'mountains', label: 'সবরের সুউচ্চ পর্বতমালা', prompt: 'majestic green mountains with pine forest and low clouds, cinematic, no people, no text' },
];

export const findTheme = (key) => BANNER_THEMES.find((t) => t.key === key);
