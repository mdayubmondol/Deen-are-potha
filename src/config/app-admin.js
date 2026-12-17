// What Dashboard → Mobile App can show and edit. Each resource is one table of the app's MySQL database.
// This list is also the server's allow-list: a table or column that isn't here can't be read or changed
// (e.g. app users' passwords and purchase tokens are left out on purpose).
//   fields: key = column name · type = text | textarea | number | select | image · max = column size
//   list:   columns shown in the table (default: every field)

const text = (key, label, extra) => ({ key, label, type: 'text', max: 255, required: true, ...extra });
const area = (key, label, extra) => text(key, label, { type: 'textarea', ...extra });
const number = (key, label, extra) => text(key, label, { type: 'number', max: 20, ...extra });
const select = (key, label, options, extra) => text(key, label, { type: 'select', options, filter: true, ...extra });
const opts = (map) => Object.entries(map).map(([value, label]) => ({ value, label }));
const same = (values) => values.map((v) => ({ value: v, label: v }));

const DUA_TYPES = opts({
  emun: 'ঈমান (emun)',
  pobitrota: 'পবিত্রতা (pobitrota)',
  namaj: 'নামাজ (namaj)',
  ruja: 'রোজা (ruja)',
  hajj_omra: 'হজ্জ ও ওমরাহ (hajj_omra)',
  panio: 'পানাহার (panio)',
  nidra: 'নিদ্রা (nidra)',
  griho: 'গৃহ (griho)',
  paribarik: 'পারিবারিক (paribarik)',
  samajikota: 'সামাজিকতা (samajikota)',
  vromon: 'ভ্রমণ (vromon)',
  osusthota: 'অসুস্থতা (osusthota)',
  bipod_apod: 'বিপদ-আপদ (bipod_apod)',
  voiviti: 'ভয়ভীতি (voiviti)',
  mittu: 'মৃত্যু (mittu)',
});

const chapterFields = [text('Cromic_No', 'Chapter no.'), text('Chapter_name', 'Chapter name'), text('Hadish_Range', 'Hadith range')];
const chapterList = ['Chapter_name', 'Cromic_No', 'Hadish_Range'];
const duaFields = [area('Arbi_Text', 'Arabic', { rtl: true }), area('Bangla_text', 'Bangla'), text('Prove_Text', 'Source')];
const duaList = ['Bangla_text', 'Arbi_Text', 'Prove_Text'];
const hadithFields = [area('Hadis_Text', 'Hadith'), text('Hadis_Source_Prove_Text', 'Source')];

// `single`: the app shows one current row, so it can be edited but not added to or deleted
export const appResources = {
  // ----- people (own sidebar pages) -----
  users: {
    table: 'User_Database_Table',
    label: 'App Users',
    item: 'user',
    group: 'people',
    create: false,
    fields: [
      text('Name', 'Name'),
      text('Email', 'Email', { readOnly: true }),
      number('My_Quiz_Point', 'Quiz points'),
      number('Point', 'Points'),
      number('Purchase_Coin', 'Purchased coins'),
      number('W_Coin', 'W coins'),
    ],
    search: ['Name', 'Email'],
    sorts: [
      { value: '', label: 'Newest first' },
      { value: 'quiz', label: 'Most quiz points' },
      { value: 'coins', label: 'Most purchased coins' },
    ],
  },
  purchases: {
    table: 'Google_In_App_Purchases_Database',
    label: 'App Purchases',
    item: 'purchase',
    group: 'people',
    readOnly: true,
    userColumn: 'User_ID',
    fields: [
      text('productId', 'Product'),
      number('quantity', 'Qty'),
      number('How_Much_Point', 'Credits'),
      select('Status', 'Status', same(['SUCCESS', 'REFUNDED'])),
      text('purchaseDate', 'Date'),
      text('Order_Number', 'Order no.'),
    ],
    search: ['Order_Number', 'productId', 'User_ID'],
  },
  conversions: {
    table: 'Point_Convert',
    label: 'Point Conversions',
    item: 'conversion',
    group: 'people',
    readOnly: true,
    userColumn: 'User_ID',
    fields: [number('How_Much_Point', 'Points used'), number('How_Much_W_Coin', 'W coins received'), text('Date', 'Date')],
    search: ['User_ID', 'Date'],
  },
  feedback: {
    table: 'Feed_back_table',
    label: 'App Feedback',
    item: 'feedback',
    group: 'people',
    create: false,
    update: false,
    userColumn: 'User_id',
    fields: [area('Text', 'Message'), select('Type', 'Type', same(['প্রশ্ন করুন ।', 'উন্নতির পরামর্শ ।', 'বাগ রিপোর্ট করুন ।']))],
    search: ['Text'],
  },

  // ----- content (tabs on one page) -----
  quiz: {
    table: 'Quiz_Database',
    label: 'Quiz',
    item: 'question',
    fields: [
      area('Question', 'Question'),
      text('Answer_1', 'Answer 1'),
      text('Answer_2', 'Answer 2'),
      text('Answer_3', 'Answer 3'),
      text('Answer_4', 'Answer 4'),
      text('Right_answer', 'Right answer', { type: 'select', oneOf: ['Answer_1', 'Answer_2', 'Answer_3', 'Answer_4'] }),
      select('Question_Type', 'Topic', same(['কালেমা', 'নামাজ', 'রোজা', 'যাকাত', 'হজ্জ্ব', 'কোরবানি', 'আশুরা'])),
    ],
    list: ['Question', 'Right_answer', 'Question_Type'],
    flag: {
      label: 'Right answer doesn’t match',
      hint: 'The right answer isn’t exactly the same as any of the four options (often a hidden line break), so the app may mark it wrong. Open a question, check it and save to fix it.',
    },
  },
  duas: {
    table: 'Duwa',
    label: 'Duas',
    item: 'dua',
    fields: [
      text('Title', 'Title', { max: 1000 }),
      select('Type', 'Category', DUA_TYPES),
      area('Arbic_Text', 'Arabic', { max: 1000, rtl: true, required: false }),
      area('Arbic_Uccharon', 'Pronunciation', { max: 1000, required: false }),
      area('Bangla_text', 'Meaning', { max: 1000, required: false }),
      text('Source', 'Source', { max: 1000, required: false }),
    ],
    list: ['Title', 'Type', 'Source'],
  },
  'daily-duas': { table: 'Coustom_Duwa', label: 'Dua collection', item: 'dua', fields: duaFields, list: duaList },
  'today-dua': { table: 'Today_Duwa', label: 'Dua of the day', item: 'dua', single: true, fields: duaFields, list: duaList },
  'daily-hadith': { table: 'Coustom_Hadis', label: 'Hadith collection', item: 'hadith', fields: hadithFields },
  'today-hadith': { table: 'Today_Hadis', label: 'Hadith of the day', item: 'hadith', single: true, fields: hadithFields },
  'hadith-books': {
    table: 'Hadis_Name',
    label: 'Hadith books',
    item: 'book',
    fields: [text('Hadis_name', 'Name (Bangla)'), text('Hadis_name_english', 'Name (English key)'), area('Short_title', 'Description')],
  },
  'bukhari-chapters': { table: 'Sahi_bukhari', label: 'Bukhari chapters', item: 'chapter', fields: chapterFields, list: chapterList },
  'bukhari-chapters-bn': { table: 'সহিহ বুখারী', label: 'সহিহ বুখারী chapters', item: 'chapter', fields: chapterFields, list: chapterList },
  'good-deeds': { table: 'Valo_kaj_table', label: 'Good deeds', item: 'good deed', fields: [area('Valo_kaj_Text', 'Good deed')] },
  'today-deed': { table: 'TodaValo_kaj', label: 'Good deed of the day', item: 'good deed', single: true, fields: [area('Kaj', 'Good deed')] },
  'allah-names': {
    table: 'Name_OF_Allah',
    label: 'Names of Allah',
    item: 'name',
    order: 'asc',
    fields: [text('bangla_Name', 'Name (Bangla)'), text('arbi_Name', 'Name (Arabic)', { rtl: true }), area('ortho', 'Meaning')],
  },
  'islamic-names': {
    table: 'Islamic_Name',
    label: 'Islamic names',
    item: 'name',
    fields: [
      text('Name', 'Name (Bangla)'),
      select('Gender', 'Gender', same(['Male', 'Female'])),
      text('অর্থ', 'Meaning'),
      text('ইংরেজী', 'English'),
      text('আরবী', 'Arabic', { rtl: true }),
      area('নোট', 'Note', { required: false }),
    ],
    list: ['Name', 'Gender', 'অর্থ', 'ইংরেজী'],
  },
  wallpapers: {
    table: 'Islamic_wallpeper',
    label: 'Wallpapers',
    item: 'wallpaper',
    fields: [
      text('image_url', 'Image', { type: 'image' }),
      text('Image_Name', 'Name'),
      select('Type', 'Type', ['1', '2', '3', '4'].map((v) => ({ value: v, label: `Type ${v}` }))),
    ],
  },
  slider: { table: 'Slider_Wall_paper', label: 'Home slider', item: 'slide', fields: [text('Photo_Url', 'Image', { type: 'image' })] },
  videos: {
    table: 'Youtube_Video',
    label: 'YouTube videos',
    item: 'video',
    fields: [
      text('Video_Title', 'Title'),
      text('Video_ID', 'YouTube video ID'),
      text('Video_image_Link', 'Thumbnail video ID', { help: 'Existing rows use the same value as the video ID.' }),
    ],
  },
  ramadan: {
    table: 'Ramadun_table',
    label: 'Ramadan timetable',
    item: 'day',
    order: 'asc',
    fields: [
      text('Ramadan', 'Ramadan day', { help: 'Like ৩০' }),
      text('Day_bangla', 'Weekday', { help: 'Like শুক্রবার' }),
      text('Date', 'Date (Bangla)', { help: 'Like ২০ মার্চ, ২০২৬' }),
      text('Sahari_time', 'Sahri ends', { pattern: '^\\d{2}:\\d{2}$', help: 'Like 04:47' }),
      text('Iftar_time', 'Iftar', { pattern: '^\\d{2}:\\d{2}$', help: 'Like 06:16' }),
      text('english_date', 'Date (English)', { pattern: '^\\d{2}-\\d{2}-\\d{4}$', help: 'Like 20-03-2026' }),
    ],
  },
  holidays: {
    table: 'Islamic_Holiday',
    label: 'Islamic holidays',
    item: 'holiday',
    fields: [text('Holiday_name', 'Holiday'), text('Holiday_arbi_Date_Month', 'Hijri date'), text('Holiday_english_Date_Month', 'English date')],
  },
  notices: { table: 'Notice', label: 'Notices', item: 'notice', fields: [text('Title', 'Title'), area('Massage', 'Message'), text('Date_Time', 'Date / time')] },
};

export const getAppResource = (slug) => (Object.hasOwn(appResources, slug) ? appResources[slug] : null);
export const appContent = Object.entries(appResources)
  .filter(([, r]) => r.group !== 'people')
  .map(([slug, r]) => ({ slug, label: r.label }));
export const appResourceHref = (slug) => (appResources[slug].group === 'people' ? `/dashboard/app/${slug}` : `/dashboard/app/content/${slug}`);

// What an admin may do with a resource
export const can = {
  create: (r) => !r.readOnly && r.create !== false && !r.single,
  update: (r) => !r.readOnly && r.update !== false,
  remove: (r) => !r.readOnly && !r.single,
};

// Shared by the form and the server. `values` = the complete row after the edit; `keys` = fields to check.
export function validateAppRow(resource, values, keys = resource.fields.map((f) => f.key)) {
  for (const f of resource.fields) {
    // A choice between other fields is re-checked when any of those changes
    if (!keys.includes(f.key) && !f.oneOf?.some((k) => keys.includes(k))) continue;
    const v = values[f.key] ?? '';
    const length = [...v].length;
    if (f.required && !v) return `${f.label} is required.`;
    if (length > f.max) return `${f.label} is too long (${length} of ${f.max} characters).`;
    if (!v) continue;
    if (f.type === 'number' && !/^\d+(\.\d+)?$/.test(v)) return `${f.label} must be a number, 0 or more.`;
    if (f.type === 'image' && !/^https?:\/\/\S+$/.test(v)) return `${f.label} must be a full link starting with https://`;
    if (f.pattern && !new RegExp(f.pattern).test(v)) return `${f.label} has the wrong format. ${f.help || ''}`.trim();
    if (f.options && !f.options.some((o) => o.value === v)) return `Choose a valid ${f.label.toLowerCase()}.`;
    if (f.oneOf && !f.oneOf.some((k) => values[k] === v)) return `${f.label} must be one of the answers above.`;
  }
  return '';
}
